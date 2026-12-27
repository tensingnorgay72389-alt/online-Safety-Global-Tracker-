"""Resumable work queue and versioned source evidence. One writer per SQLite connection."""
import json
import re
import sqlite3
import time
from collections import defaultdict, deque
from uuid import uuid4
from concurrent.futures import ThreadPoolExecutor
from dataclasses import asdict
from datetime import datetime, timedelta, timezone
from pathlib import Path
from threading import Lock
from urllib.parse import urlsplit

from dateutil.parser import parse

from .evidence_sources import identity
from .official_records import fetch, index_urls, parse_page
from .weekly_markets import WEEKLY_LOOKBACK_DAYS


DB = Path("out/private/evidence.db")
# Freeze one UTC cutoff for the CLI invocation, including all worker threads.
RUN_AT = datetime.now(timezone.utc)
TODAY = RUN_AT.date().isoformat()


def publication(value, cutoff):
    """Return UTC day and disposition. Never substitute the fetch date."""
    raw = str(value or "").strip()
    if not raw or not re.search(r"(?<![0-9])[0-9]{4}(?![0-9])", raw):
        return "", "undated"
    try:
        stamp = parse(raw, default=datetime(1900, 1, 1))
        # Partial dates must not inherit an invented month or day.
        if parse(raw, default=datetime(1901, 2, 2)) != stamp:
            return "", "undated"
        if stamp.year > 2400:
            stamp = stamp.replace(year=stamp.year - 543)
    except (ValueError, OverflowError):
        return "", "undated"
    start = cutoff - timedelta(days=WEEKLY_LOOKBACK_DAYS)
    if stamp.tzinfo is not None:
        stamp = stamp.astimezone(timezone.utc)
        point, lo, hi = stamp, start, cutoff
    else:
        # Without a zone, apply only the publisher's calendar date.
        point, lo, hi = stamp.date(), start.date(), cutoff.date()
    status = "older" if point < lo else "deferred" if point >= hi else "current"
    return stamp.date().isoformat(), status


def connect(path=DB):
    path.parent.mkdir(exist_ok=True, parents=True)
    db = sqlite3.connect(path, timeout=60)
    db.row_factory = sqlite3.Row
    db.executescript("""
    CREATE TABLE IF NOT EXISTS sources(id TEXT PRIMARY KEY, details TEXT, checked TEXT,
        complete TEXT, documents INTEGER DEFAULT 0, failures INTEGER DEFAULT 0, status TEXT);
    CREATE TABLE IF NOT EXISTS tasks(source TEXT, url TEXT, kind TEXT, title TEXT, published TEXT,
        error TEXT DEFAULT '', attempted TEXT DEFAULT '', PRIMARY KEY(source,url));
    CREATE TABLE IF NOT EXISTS source_candidates(source TEXT, url TEXT, published TEXT, title TEXT,
        first_seen TEXT, last_seen TEXT, state TEXT DEFAULT 'discovered',
        PRIMARY KEY(source,url,published));
    CREATE TABLE IF NOT EXISTS documents(id TEXT PRIMARY KEY, market TEXT, url TEXT, title TEXT,
        published TEXT, observed TEXT, content TEXT, hash TEXT);
    CREATE TABLE IF NOT EXISTS origins(document TEXT, source TEXT, PRIMARY KEY(document,source));
    CREATE TABLE IF NOT EXISTS passages(id TEXT PRIMARY KEY, market TEXT, content TEXT, result TEXT,
        error TEXT DEFAULT '', processed TEXT, model TEXT);
    CREATE TABLE IF NOT EXISTS evidence(document TEXT, passage TEXT, position INTEGER,
        PRIMARY KEY(document,position));
    CREATE INDEX IF NOT EXISTS passage_index ON evidence(passage);
    CREATE TABLE IF NOT EXISTS runs(day TEXT, source TEXT, status TEXT, documents INTEGER, failures INTEGER);
    CREATE TABLE IF NOT EXISTS date_checks(source TEXT, url TEXT, published TEXT, reason TEXT,
        checked TEXT, PRIMARY KEY(source,url));
    CREATE TABLE IF NOT EXISTS imports(name TEXT PRIMARY KEY);
    CREATE TABLE IF NOT EXISTS sweeps(id TEXT PRIMARY KEY, cutoff TEXT, started TEXT,
        finished TEXT, status TEXT);
    CREATE TABLE IF NOT EXISTS sweep_sources(sweep TEXT, source TEXT, market TEXT, channel TEXT,
        state TEXT DEFAULT 'not_started', started TEXT, finished TEXT, attempted INTEGER DEFAULT 0,
        documents INTEGER DEFAULT 0, failures INTEGER DEFAULT 0, queued INTEGER DEFAULT 0,
        undated INTEGER DEFAULT 0, outcome TEXT, PRIMARY KEY(sweep,source));
    """)
    return db


def chunks(text, length=6000):
    start = 0
    while start < len(text):
        end = min(start + length, len(text))
        if end < len(text):
            boundary = text.rfind("\n", start + length // 2, end)
            if boundary > start:
                end = boundary
        yield start, text[start:end]
        if end == len(text):
            return
        start = end - 300


def save(db, source, url, title, published, content):
    digest = identity(content)
    key = identity(source.market, url, digest, published)
    inserted = db.execute("INSERT OR IGNORE INTO documents VALUES (?,?,?,?,?,?,?,?)",
                          (key, source.market, url, title, published, TODAY, content, digest))
    db.execute("INSERT OR IGNORE INTO origins VALUES (?,?)", (key, source.id))
    if inserted.rowcount:
        for offset, part in chunks(content):
            pid = identity(source.market, title, part)
            db.execute("INSERT OR IGNORE INTO passages(id,market,content) VALUES (?,?,?)",
                       (pid, source.market, part))
            db.execute("INSERT INTO evidence VALUES (?,?,?)", (key, pid, offset))
    return key


def enqueue(db, source, url, kind, title="", published=""):
    if urlsplit(url).scheme in ("https", "http"):
        if kind == "doc":
            # Preserve index evidence even after a deferred/expired task is
            # removed. These are discovery leads, never full-text documents.
            db.execute("""INSERT INTO source_candidates(source,url,published,title,first_seen,last_seen)
                          VALUES(?,?,?,?,?,?)
                          ON CONFLICT(source,url,published) DO UPDATE SET
                          title=excluded.title,last_seen=excluded.last_seen""",
                       (source.id,url,published or "",title,TODAY,TODAY))
        # A newly dated listing can supersede a stale retry for the same URL.
        db.execute("""INSERT INTO tasks(source,url,kind,title,published) VALUES(?,?,?,?,?)
                   ON CONFLICT(source,url) DO UPDATE SET title=excluded.title,
                   published=excluded.published, attempted='', error=''
                   WHERE tasks.kind='doc' AND excluded.published<>''
                   AND tasks.published<>excluded.published""",
                   (source.id, url, kind, title, published or ""))


host_lock = Lock()
slots = {}


def polite_fetch(url):
    host = urlsplit(url).hostname
    with host_lock:
        slot = max(slots.get(host, 0), time.monotonic())
        slots[host] = slot + 1
    time.sleep(max(0, slot - time.monotonic()))
    return fetch(url)


def collect_source(source, deadline, path=DB, getter=polite_fetch, *, cutoff=RUN_AT):
    db = sqlite3.connect(path, timeout=60)
    db.row_factory = sqlite3.Row
    today = cutoff.date().isoformat()
    since = (cutoff.date() - timedelta(days=WEEKLY_LOOKBACK_DAYS)).isoformat()
    indexes = index_urls(source, since, today)
    index = indexes[0]
    run = str(time.time_ns())
    with db:
        db.execute("""INSERT INTO sources(id,details,status) VALUES(?,?,'Pending')
                   ON CONFLICT(id) DO UPDATE SET details=excluded.details, status='Pending'""",
                   (source.id, json.dumps(asdict(source))))
        for page in indexes:
            enqueue(db, source, page, "page")
            db.execute("UPDATE tasks SET kind='page' WHERE source=? AND url=?", (source.id,page))
    # High-priority title hints affect retrieval order only. All entries are
    # queued, and lower-priority/unknown titles remain explicit pending work.
    from .game_policy import classify as game_topics
    def retrieval_priority(title):
        title = title or ''
        if game_topics(title,official_action=True):
            return 2
        if re.search(r"social media|digital platforms?|online safety|child(?:ren)?(?:'s)? (?:privacy|personal data|safety)|student privacy|data protection|deepfake|(?:artificial intelligence|ai[- ]generated|ai companion)|misinformation|cyber(?:security|crime| safety)|온라인|인공지능|딥페이크|청소년|디지털|아동",title,re.I):
            return 1
        return 0
    db.create_function('retrieval_priority',1,retrieval_priority,deterministic=True)
    visited = set()
    documents = set()
    errors = []
    outside = empty = False

    def candidate(url, published, state):
        db.execute("UPDATE source_candidates SET state=?,last_seen=? WHERE source=? AND url=? AND published=?",
                   (state,today,source.id,url,published or ""))

    def note(link, raw, reason):
        db.execute("INSERT OR REPLACE INTO date_checks VALUES(?,?,?,?,?)",
                   (source.id, link, raw or "", reason, today))

    # A structured parliamentary list can enumerate hundreds of dates in one
    # page. Enumerate its pagination before draining truncated-detail tasks,
    # avoiding a single large first answer page starving the remaining indexes.
    prefer_pages = "/written-questions/questions" in source.url or "/ls/questions/questions-and-answers" in source.url or "mcst.go.kr/site/s_notice/press/" in source.url or "questions-statements-api.parliament.uk" in source.url or len(indexes)>1 or "congbao.chinhphu.vn/cong-bao.htm" in source.url
    while time.monotonic() < deadline:
        task = db.execute("""SELECT * FROM tasks WHERE source=? AND attempted<>?
                          ORDER BY (url=?) DESC, CASE WHEN ? THEN (kind='page') ELSE 0 END DESC,
                          (kind='doc' AND published<>'') DESC, (kind='page') DESC,
                          CASE WHEN ? AND kind='doc' THEN retrieval_priority(title) ELSE 0 END DESC,
                          attempted, rowid LIMIT 1""",
                          (source.id, run, index, prefer_pages, '/written-questions/questions' in source.url or '/ls/questions/' in source.url or 'mcst.go.kr/site/s_notice/press/' in source.url)).fetchone()
        if not task:
            break
        url = task["url"]
        if task["kind"] == "doc":
            _, state = publication(task["published"], cutoff)
            if state in {"older", "deferred"}:
                with db:
                    note(url, task["published"], state)
                    candidate(url,task["published"],state)
                    if state == "deferred":
                        db.execute("UPDATE tasks SET attempted=? WHERE source=? AND url=?",
                                   (run, source.id, url))
                    else:
                        db.execute("DELETE FROM tasks WHERE source=? AND url=?", (source.id, url))
                continue
        visited.add(url)
        try:
            final, data, mime = getter(url)
            records = list(parse_page(final, data, mime, source, task["kind"] == "doc", today,
                                      since=since, listing_title=task["title"]))
            if not records:
                raise ValueError("empty_or_unparsed")
            with db:
                db.execute("DELETE FROM tasks WHERE source=? AND url=?", (source.id, url))
                for kind, link, title, published, body in records:
                    if kind == "empty":
                        empty = True
                    elif kind == "undated":
                        note(link, "", "undated")
                    elif kind == "body":
                        raw = published or task["published"]
                        timestamp, state = publication(raw, cutoff)
                        if state != "current":
                            outside |= state == "older"
                            note(link, raw, state)
                            if state == "deferred" and task["kind"] == "doc":
                                enqueue(db, source, url, "doc", task["title"], raw)
                                db.execute("UPDATE tasks SET attempted=? WHERE source=? AND url=?",
                                           (run, source.id, url))
                            continue
                        db.execute("DELETE FROM date_checks WHERE source=? AND url=?", (source.id,link))
                        documents.add(save(db, source, link, title or task["title"] or source.institution,
                                           timestamp, body))
                    elif link not in visited:
                        # Follow undated indexes/details to discover a verifiable date.
                        if kind == "page" or publication(published, cutoff)[1] != "older":
                            enqueue(db, source, link, kind, title, published)
                        else:
                            outside = True
                if task["kind"] == "doc":
                    candidate(url,task["published"],"retrieved" if any(
                        r[0]=="body" and publication(r[3] or task["published"],cutoff)[1]=="current"
                        for r in records) else "attachment_or_date_pending")
                if data.startswith(b"%PDF") and any("[OCR unresolved]" in row[4] for row in records):
                    errors.append("partial_ocr")
                    candidate(url,task["published"],"partial_ocr")
                    db.execute("INSERT OR REPLACE INTO tasks VALUES(?,?,?,?,?,?,?)",
                               (source.id, url, task["kind"], task["title"], task["published"],
                                "partial_ocr", run))
        except Exception as exc:
            code = getattr(exc, "code", None)
            label = f"HTTP {code}" if code else type(exc).__name__
            if type(exc) is ValueError and str(exc) in {"empty_or_unparsed","unreadable_page","large_file",
                                                     "unsupported_api","interstitial","index_layout_changed","javascript_required",
                                                     "unmatched_consultation","partial_question_answer"}:
                label = str(exc)
            errors.append(label)
            with db:
                if task["kind"] == "doc":
                    candidate(url,task["published"],"failed")
                db.execute("UPDATE tasks SET error=?,attempted=? WHERE source=? AND url=?",
                           (label, run, source.id, url))
    remaining = db.execute("SELECT count(*) FROM tasks WHERE source=?", (source.id,)).fetchone()[0]
    dated = db.execute("""SELECT max(d.published) FROM documents d JOIN origins o ON d.id=o.document
                       WHERE o.source=? AND d.published<=?""",(source.id,today)).fetchone()[0]
    status = "Collected" if documents else "Check empty source"
    if not documents and (outside or empty):
        status = "No records in window" if outside else "Confirmed empty result"
    if documents and (not dated or dated < since):
        status = "Check freshness"
    if remaining:
        status = f"Partial · {remaining} queued" + (f" · {errors[0]}" if errors else "")
        untouched = db.execute("SELECT count(*) FROM tasks WHERE source=? AND attempted<>?",
                               (source.id, run)).fetchone()[0]
        if untouched:
            status += f" · {untouched} unattempted"
    undated = db.execute("SELECT COUNT(*) FROM date_checks WHERE source=? AND checked=? AND reason='undated'",
                         (source.id, today)).fetchone()[0]
    if undated:
        if not remaining and not documents:
            status = "Check dates"
        status += f" · {undated} undated"
    with db:
        db.execute("""UPDATE sources SET checked=?,documents=?,failures=?,status=?,
                   complete=CASE WHEN ? THEN ? ELSE complete END WHERE id=?""",
                   (today, len(documents), len(errors), status, status == "Collected", today, source.id))
        db.execute("INSERT INTO runs VALUES(?,?,?,?,?)", (today, source.id, status, len(documents), len(errors)))
    db.close()
    return dict(attempted=len(visited), documents=len(documents), failures=len(errors),
                queued=remaining, undated=undated, outcome=status)


def round_robin_sources(sources):
    """Interleave markets and channels: a huge jurisdiction must not consume the first pass."""
    groups = defaultdict(lambda: defaultdict(deque))
    for source in sources:
        groups[source.market][source.kind].append(source)
    # Rotate within each market rather than grouping all legislative indexes first.
    markets = deque(groups)
    channels = {market: deque(by_kind) for market, by_kind in groups.items()}
    while markets:
        market = markets.popleft()
        channel = channels[market].popleft()
        rows = groups[market][channel]
        yield rows.popleft()
        if rows:
            channels[market].append(channel)
        if channels[market]:
            markets.append(market)


def collect(sources, seconds=7200, path=DB, *, cutoff=RUN_AT, collector=None):
    """Record every configured source in an invocation ledger before attempting any.

    Historical successes never substitute for this run's observations; deadline
    skips remain not_started, and an interrupted run cannot look complete.
    """
    collector = collector or collect_source
    sources = list({s.id: s for s in sources}.values())
    run = uuid4().hex
    now = lambda: datetime.now(timezone.utc).isoformat()
    deadline = time.monotonic() + seconds
    with connect(path) as db:
        db.execute("INSERT INTO sweeps VALUES(?,?,?,NULL,'running')",
                   (run, cutoff.isoformat(), now()))
        db.executemany("INSERT INTO sweep_sources(sweep,source,market,channel) VALUES(?,?,?,?)",
                       ((run, s.id, s.market, s.kind) for s in sources))
    db.close()

    def work(source):
        if time.monotonic() >= deadline:
            return
        db = sqlite3.connect(path, timeout=60)
        try:
            with db:
                db.execute("UPDATE sweep_sources SET state='started',started=? WHERE sweep=? AND source=?",
                           (now(), run, source.id))
            try:
                result = collector(source, min(deadline, time.monotonic() + 85), path, cutoff=cutoff)
            except Exception as exc:
                # Persist type only. Do not expose private request bodies or credentials.
                with db:
                    db.execute("UPDATE sweep_sources SET state='failed',finished=?,outcome=? WHERE sweep=? AND source=?",
                               (now(), type(exc).__name__, run, source.id))
                return
            with db:
                db.execute("""UPDATE sweep_sources SET state=?,finished=?,attempted=?,documents=?,
                              failures=?,queued=?,undated=?,outcome=? WHERE sweep=? AND source=?""",
                           ('observed' if result['attempted'] else 'no_request', now(),
                            result['attempted'], result['documents'], result['failures'],
                            result['queued'], result['undated'], result['outcome'], run, source.id))
        finally:
            db.close()

    # Round-robin across markets, then channel kinds, with bounded source slots.
    with ThreadPoolExecutor(max_workers=10) as pool:
        list(pool.map(work, round_robin_sources(sources)))
    with sqlite3.connect(path, timeout=60) as db:
        db.execute("UPDATE sweeps SET status='finished',finished=? WHERE id=?", (now(), run))
    db.close()
    return run
