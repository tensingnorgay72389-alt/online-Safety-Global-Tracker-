"""Resumable work queue and versioned source evidence. One writer per SQLite connection."""
import json
import re
import sqlite3
import time
from collections import defaultdict, deque
from uuid import uuid4
from concurrent.futures import ThreadPoolExecutor
from dataclasses import asdict, dataclass, field
from datetime import datetime, timedelta, timezone
from pathlib import Path
from functools import lru_cache
from threading import Lock
from urllib.parse import urlsplit

from dateutil.parser import parse

from .evidence_sources import identity
from . import evidence_ledger as ledger
from .official_records import fetch, index_urls, parse_page
from .weekly_markets import WEEKLY_LOOKBACK_DAYS, MARKETS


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


def queue_scope(kind, raw, cutoff):
    """Diagnostic classification only; does not alter publication or release gating.

    An unzoned date on either edge cannot establish exact seven-day membership.
    An undated old checkpoint is not evidence of an old publication.
    """
    if kind == "page":
        return "enumeration"
    day, state = publication(raw, cutoff)
    if state == "undated":
        return "uncertain_undated"
    stamp = parse(str(raw), default=datetime(1900, 1, 1))
    if stamp.year > 2400:
        stamp = stamp.replace(year=stamp.year - 543)
    start = cutoff - timedelta(days=WEEKLY_LOOKBACK_DAYS)
    if stamp.tzinfo is None and day in {start.date().isoformat(), cutoff.date().isoformat()}:
        return "boundary_pending"
    return {"current": "dated_current", "older": "proven_older", "deferred": "proven_future"}[state]


def connect(path=DB):
    path = Path(path)
    path.parent.mkdir(exist_ok=True, parents=True, mode=0o700)
    new = not path.exists()
    db = sqlite3.connect(path, timeout=60)
    if new:
        path.chmod(0o600)
    db.row_factory = sqlite3.Row
    db.executescript("""
    CREATE TABLE IF NOT EXISTS sources(id TEXT PRIMARY KEY, details TEXT, checked TEXT,
        complete TEXT, documents INTEGER DEFAULT 0, failures INTEGER DEFAULT 0, status TEXT);
    CREATE TABLE IF NOT EXISTS tasks(source TEXT, url TEXT, kind TEXT, title TEXT, published TEXT,
        error TEXT DEFAULT '', attempted TEXT DEFAULT '', PRIMARY KEY(source,url));
    CREATE TABLE IF NOT EXISTS source_candidates(source TEXT, url TEXT, published TEXT, title TEXT,
        first_seen TEXT, last_seen TEXT, state TEXT DEFAULT 'discovered',
        PRIMARY KEY(source,url,published));
    CREATE TABLE IF NOT EXISTS source_candidate_edges(source TEXT, parent_url TEXT, parent_published TEXT,
        child_url TEXT, child_published TEXT,
        PRIMARY KEY(source,parent_url,parent_published,child_url,child_published));
    CREATE TABLE IF NOT EXISTS documents(id TEXT PRIMARY KEY, market TEXT, url TEXT, title TEXT,
        published TEXT, observed TEXT, content TEXT, hash TEXT);
    CREATE TABLE IF NOT EXISTS session_documents(source TEXT, url TEXT, title TEXT, content TEXT, response_sha256 TEXT, attempt TEXT, observed TEXT, PRIMARY KEY(source,url,response_sha256));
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
    CREATE TABLE IF NOT EXISTS sweep_slices(sweep TEXT, source TEXT, ordinal INTEGER,
        phase TEXT, started TEXT, finished TEXT, attempted INTEGER, documents INTEGER,
        failures INTEGER, actionable INTEGER, outcome TEXT,
        PRIMARY KEY(sweep,source,ordinal));
    CREATE TABLE IF NOT EXISTS sweep_scope_pending(sweep TEXT, source TEXT, scope TEXT, queued INTEGER,
        actionable INTEGER, PRIMARY KEY(sweep,source,scope));
    CREATE TABLE IF NOT EXISTS sweep_source_forms(sweep TEXT, source TEXT, form TEXT, documents INTEGER,
        PRIMARY KEY(sweep,source,form));
    """)
    ledger.init(db)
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


def save(db, source, url, title, published, content, *, attempt=None,
         raw_published=None, extraction_status="extracted_text", quality=None,
         text_policy=None, retrieved_at=None):
    digest = identity(content)
    key = identity(source.market, url, digest, published)
    inserted = db.execute("INSERT OR IGNORE INTO documents VALUES (?,?,?,?,?,?,?,?)",
                          (key, source.market, url, title, published, retrieved_at[:10] if retrieved_at else TODAY, content, digest))
    db.execute("INSERT OR IGNORE INTO origins VALUES (?,?)", (key, source.id))
    if inserted.rowcount:
        for offset, part in chunks(content):
            pid = identity(source.market, title, part)
            db.execute("INSERT OR IGNORE INTO passages(id,market,content) VALUES (?,?,?)",
                       (pid, source.market, part))
            db.execute("INSERT INTO evidence VALUES (?,?,?)", (key, pid, offset))
    ledger.observe(db, source, key, url, raw_published if raw_published is not None else published,
                   content, attempt=attempt, extraction_status=extraction_status, quality=quality,
                   text_policy=text_policy, retrieved_at=retrieved_at)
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


def polite_fetch(url, *, deadline=None):
    host = urlsplit(url).hostname
    with host_lock:
        slot = max(slots.get(host, 0), time.monotonic())
        if deadline is not None and slot >= deadline:
            raise TimeoutError("route_deadline")
        slots[host] = slot + 1
    delay = max(0, slot - time.monotonic())
    if delay:
        time.sleep(delay)
    return fetch(url, deadline=deadline)


@dataclass
class SourceProgress:
    """One route's in-memory state for *one* sweep, across bounded slices.

    Cumulative sets keep requests and document IDs distinct; an error or a
    deferred item is attempted at most once in the same sweep. A fresh sweep
    has a fresh key and can retry failed/deferred items.
    """
    run: str = field(default_factory=lambda: uuid4().hex)
    sweep: str | None = None
    seeded: bool = False
    visited: set = field(default_factory=set)
    # Current sweep seeds and target links discovered through a current index.
    # Older pending tasks remain durable and selectable after fresh discovery.
    seeds: set = field(default_factory=set)
    fresh_tasks: set = field(default_factory=set)
    documents: set = field(default_factory=set)
    forms: dict = field(default_factory=dict)
    errors: list = field(default_factory=list)
    outside: bool = False
    empty: bool = False
    page_streak: int = 0


def collect_source(source, deadline, path=DB, getter=polite_fetch, *, cutoff=RUN_AT, progress=None):
    db = sqlite3.connect(path, timeout=60)
    db.row_factory = sqlite3.Row
    today = cutoff.date().isoformat()
    since = (cutoff.date() - timedelta(days=WEEKLY_LOOKBACK_DAYS)).isoformat()
    indexes = index_urls(source, since, today)
    index = indexes[0]
    progress = progress if progress is not None else SourceProgress()
    run = progress.run
    if not progress.seeded:
        with db:
            db.execute("""INSERT INTO sources(id,details,status) VALUES(?,?,'Pending')
                       ON CONFLICT(id) DO UPDATE SET details=excluded.details, status='Pending'""",
                       (source.id, json.dumps(asdict(source))))
            progress.seeds.update(indexes)
            progress.fresh_tasks.update(indexes)
            for page in indexes:
                enqueue(db, source, page, "page")
                db.execute("UPDATE tasks SET kind='page' WHERE source=? AND url=?", (source.id,page))
        progress.seeded = True
    # High-priority title hints affect retrieval order only. All entries are
    # queued, and lower-priority/unknown titles remain explicit pending work.
    from .game_policy import classify as game_topics
    def retrieval_priority(title):
        title = title or ''
        if game_topics(title,official_action=True):
            return 2
        if re.search(r"social media|digital platforms?|online safety|child(?:ren)?(?:'s)? (?:privacy|personal data|safety)|student privacy|data protection|deepfake|(?:artificial intelligence|ai[- ]generated|ai companion)|misinformation|cyber(?:security|crime| safety)|온라인|인공지능|딥페이크|청소년|디지털|아동|ＳＮＳ|SNS|青少年|子ども|こどもの生命|人工知能|生成ＡＩ|生成AI|デジタルプラットフォーム|インターネット|消せない広告|偽情報|誹謗中傷|知的財産|情報流通|個人情報|デジタルガバナンス|inteligencia artificial|plataformas? digitales|redes sociales|seguridad (?:en l[ií]nea|digital)|protecci[oó]n de datos|derechos? de autor|violencia digital|niñas,? niños|adolescentes|ciberseguridad|comercio electr[oó]nico",title,re.I):
            return 1
        return 0
    db.create_function('retrieval_priority',1,retrieval_priority,deterministic=True)
    # These sets evolve during each slice, so do not declare their functions
    # deterministic. Register on every continuation connection.
    db.create_function('current_seed',1,lambda url:int(url in progress.seeds))
    db.create_function('fresh_task',1,lambda url:int(url in progress.fresh_tasks))
    # Cache parsing only within a single fixed-cutoff route slice.
    scope = lru_cache(maxsize=4096)(lambda kind, published: queue_scope(kind, published, cutoff))
    db.create_function('task_scope',2,scope,deterministic=True)
    visited = progress.visited
    documents = progress.documents
    errors = progress.errors

    def candidate(url, published, state):
        db.execute("UPDATE source_candidates SET state=?,last_seen=? WHERE source=? AND url=? AND published=?",
                   (state,today,source.id,url,published or ""))

    def note(link, raw, reason):
        db.execute("INSERT OR REPLACE INTO date_checks VALUES(?,?,?,?,?)",
                   (source.id, link, raw or "", reason, today))

    # A structured parliamentary list can enumerate hundreds of dates in one
    # page. Enumerate its pagination before draining truncated-detail tasks,
    # avoiding a single large first answer page starving the remaining indexes.
    prefer_pages = "elibrary.sansad.in/server/api/discover/search/objects" in source.url or "committees-api.parliament.uk" in source.url or "lis.senate.go.th/link_menu051.php" in source.url or "/written-questions/questions" in source.url or "/ls/questions/questions-and-answers" in source.url or "/rs/questions/questions-and-answers" in source.url or "กระทู้ถามที่ตอบในราชกิจจานุเบกษา" in source.url or "mcst.go.kr/site/s_notice/press/" in source.url or "pipc.go.kr/np/default/agenda.do" in source.url or "pipc.go.kr/np/cop/bbs/" in source.url or "korea.kr/briefing/pressReleaseList.do" in source.url or "questions-statements-api.parliament.uk" in source.url or "itdb_shitsumon.nsf" in source.url.lower() or "/kousei/syuisyo/" in source.url or "itdb_kouhou.nsf" in source.url.lower() or "public-comment.e-gov.go.jp/pcm/list" in source.url or len(indexes)>1 or "congbao.chinhphu.vn/cong-bao.htm" in source.url
    while time.monotonic() < deadline:
        task = db.execute("""SELECT * FROM tasks WHERE source=? AND attempted<>?
                          ORDER BY (url=?) DESC, current_seed(url) DESC,
                          CASE WHEN ? THEN (kind='page' AND fresh_task(url)) ELSE 0 END DESC,
                          CASE task_scope(kind,published)
                            WHEN 'dated_current' THEN 5
                            WHEN 'boundary_pending' THEN 4
                            WHEN 'enumeration' THEN 3
                            WHEN 'uncertain_undated' THEN 2
                            ELSE 1 END DESC,
                          fresh_task(url) DESC,
                          CASE WHEN ? AND kind='doc' THEN retrieval_priority(title) ELSE 0 END DESC,
                          attempted, rowid LIMIT 1""",
                          (source.id, run, index, prefer_pages and progress.page_streak < 2, 'lis.senate.go.th/link_menu051.php' in source.url or '/written-questions/questions' in source.url or '/ls/questions/' in source.url or '/rs/questions/' in source.url or 'mcst.go.kr/site/s_notice/press/' in source.url or 'pipc.go.kr/np/cop/bbs/' in source.url or 'korea.kr/briefing/pressReleaseList.do' in source.url or 'itdb_shitsumon.nsf' in source.url.lower() or '/kousei/syuisyo/' in source.url or 'public-comment.e-gov.go.jp/pcm/list' in source.url or 'sidof.segob.gob.mx/dof/sidof/notas' in source.url)).fetchone()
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
        progress.page_streak = progress.page_streak + 1 if task["kind"] == "page" else 0
        visited.add(url)
        with db:
            attempt = ledger.start_attempt(db, source, url, task["kind"], progress.sweep or run)
        final, data, mime = "", None, ""
        try:
            final, data, mime = getter(url, deadline=deadline) if getter is polite_fetch else getter(url)
            records = list(parse_page(final, data, mime, source, task["kind"] == "doc", today,
                                      since=since, listing_title=task["title"], listing_published=task["published"]))
            if not records:
                raise ValueError("empty_or_unparsed")
            # Indian question indexes and official answer headers both purport
            # to date the same sitting. A conflicting printed year/date is
            # not a verified current or historical development. Keep the lead
            # and exact conflicting date for manual review; never silently
            # resolve the discrepancy by preferring the convenient date.
            final_url=urlsplit(final)
            indian_answer=("/questions/questions-and-answers" in source.url
                and urlsplit(source.url).hostname=="sansad.in" and final_url.hostname=="sansad.in"
                and re.match(r"/getFile/(?:lsapps/)?(?:loksabhaquestions/annex/|annex/)\d+/",final_url.path,re.I))
            korean_detail=((final_url.hostname=="pipc.go.kr" and final_url.path=="/np/cop/bbs/selectBoardArticle.do")
                or (source.url.startswith("https://www.korea.kr/briefing/pressReleaseList.do") and final_url.hostname=="www.korea.kr" and final_url.path=="/briefing/pressReleaseView.do")
                or (final_url.hostname=="item.grac.or.kr" and re.fullmatch(r"/api/public/bord/[12]/contents/[0-9A-Fa-f]{32}",final_url.path)))
            pids_detail=(final_url.hostname in ("pids.gov.ph","www.pids.gov.ph") and final_url.path.startswith("/details/news/press-releases/"))
            if task["kind"]=="doc" and (indian_answer or korean_detail or pids_detail):
                listed, listed_state = publication(task["published"],cutoff)
                comparable={"body","doc","missing"} if korean_detail else {"body"}
                printed = {publication(r[3],cutoff)[0] for r in records if r[0] in comparable and r[3]}
                printed.discard("")
                if listed and printed and printed!={listed}:
                    errors.append("publication_date_conflict")
                    with db:
                        ledger.finish_attempt(db, attempt, "date_conflict", url=final, mime=mime, data=data, error="publication_date_conflict")
                        note(url,"; ".join(sorted(printed)),"publication_date_conflict")
                        candidate(url,task["published"],"date_conflict")
                        db.execute("UPDATE tasks SET error=?,attempted=? WHERE source=? AND url=?",
                                   ("publication_date_conflict",run,source.id,url))
                    continue
            with db:
                db.execute("DELETE FROM tasks WHERE source=? AND url=?", (source.id, url))
                for kind, link, title, published, body in records:
                    if kind == "empty":
                        progress.empty = True
                    elif kind == "metadata":
                        _, state = publication(published, cutoff)
                        db.execute("""INSERT INTO source_candidates(source,url,published,title,first_seen,last_seen,state)
                            VALUES(?,?,?,?,?,?,?) ON CONFLICT(source,url,published) DO UPDATE SET
                            title=excluded.title,last_seen=excluded.last_seen,state=excluded.state""",
                            (source.id,link,published or "",title,today,today,"metadata_"+state))
                        progress.outside |= state=="older"
                    elif kind == "undated":
                        note(link, "", "undated")
                    elif kind in {"missing","scope_gap"}:
                        _, state = publication(published, cutoff)
                        if state == "older":
                            progress.outside = True
                        else:
                            # A dated index lead with no trustworthy attachment
                            # is unresolved evidence, not a missing date or a
                            # fetched document. Never request its marker URL.
                            reason = "missing_attachment" if kind=="missing" else "scope_gap"
                            status = reason if state=="current" else state
                            db.execute("""INSERT INTO source_candidates(source,url,published,title,first_seen,last_seen,state)
                              VALUES(?,?,?,?,?,?,?) ON CONFLICT(source,url,published) DO UPDATE SET
                              title=excluded.title,last_seen=excluded.last_seen,state=excluded.state""",
                              (source.id,link,published or "",title,today,today,status))
                            note(link,published,status)
                            if state=="current":
                                errors.append(reason)
                    elif kind == "body":
                        raw = published or task["published"]
                        timestamp, state = publication(raw, cutoff)
                        if state == "undated" and source.market == "my":
                            from .my_written_answers import SOURCES as MY_WRITTEN, bundle_chamber
                            if source.url in MY_WRITTEN and bundle_chamber(link) == MY_WRITTEN[source.url]:
                                # Private session text, never a weekly dated event or classifier lead.
                                import hashlib
                                db.execute("INSERT OR IGNORE INTO session_documents VALUES(?,?,?,?,?,?,?)",
                                           (source.id,link,title,body,hashlib.sha256(data).hexdigest(),attempt,today))
                        if state != "current":
                            progress.outside |= state == "older"
                            note(link, raw, state)
                            if state == "deferred" and task["kind"] == "doc":
                                enqueue(db, source, url, "doc", task["title"], raw)
                                db.execute("UPDATE tasks SET attempted=? WHERE source=? AND url=?",
                                           (run, source.id, url))
                            continue
                        db.execute("DELETE FROM date_checks WHERE source=? AND url=?", (source.id,link))
                        if data.startswith(b"%PDF") or mime == "application/pdf" or (urlsplit(final).hostname=="hansard-api.parliament.uk" and urlsplit(final).path=="/pdfs/pdf.json" and body.startswith("[Original official daily/committee PDF]")):
                            form = 'pdf_partial' if '[OCR unresolved]' in body else 'pdf_text'
                        elif body.startswith('[OCR image] '):
                            form = 'image_ocr'
                        else:
                            from .np_broadcaster import key as radio_bulk_key
                            from .tr_pk_native import full_body_url as tr_pk_body
                            form = 'detail_body' if task["kind"] == "doc" or radio_bulk_key(final) is not None or tr_pk_body(final, source) or (final_url.hostname in ('pid.gov.pk','www.pid.gov.pk') and re.fullmatch(r'/site/press_detail/\d+',final_url.path)) else 'listing_body'
                        doc_id = save(db, source, link, title or task["title"] or source.institution,
                                      timestamp, body, attempt=attempt, raw_published=raw, extraction_status=form,
                                      # This collector only polls the official route inventory.
                                      # "news" is also an official release channel, not the
                                      # GNews secondary discovery classification.
                                      quality="official_route_unverified_completeness",
                                      text_policy="public_source_extraction")
                        documents.add(doc_id)
                        # Distinguish listing summaries from retrieved content. A
                        # detail body can still be partial; this is not full-text certification.
                        ranks = {'listing_body':0,'detail_body':1,'image_ocr':2,'pdf_partial':2,'pdf_text':3}
                        prior_form = progress.forms.get(doc_id)
                        if prior_form is None or ranks[form] > ranks[prior_form]:
                            progress.forms[doc_id] = form
                    elif link not in visited:
                        # Follow undated indexes/details to discover a verifiable date.
                        if kind == "page" or publication(published, cutoff)[1] != "older":
                            # Only rediscovery from a fresh parent promotes a
                            # previously queued link into the current-priority lane.
                            if url in progress.fresh_tasks:
                                progress.fresh_tasks.add(link)
                            enqueue(db, source, link, kind, title, published)
                        else:
                            progress.outside = True
                            # Preserve the actual Thai House census in the durable
                            # metadata ledger, even though older documents are not
                            # part of the current seven-day download queue.
                            from .th_house import urlbase, DEBATES, ANSWERS
                            from .th_senate import is_source as thai_senate_source
                            if kind=="doc" and (urlbase(source.url) in (DEBATES, ANSWERS) or thai_senate_source(source.url)):
                                db.execute("""INSERT INTO source_candidates(source,url,published,title,first_seen,last_seen,state)
                                    VALUES(?,?,?,?,?,?,?) ON CONFLICT(source,url,published) DO UPDATE SET
                                    title=excluded.title,last_seen=excluded.last_seen""",
                                    (source.id,link,published or "",title,today,today,"older"))
                if task["kind"] == "doc":
                    # Preserve the parent-to-file relationship; a vendor article
                    # may legitimately contain only a linked PDF. Once every
                    # selected attachment is retrieved, the parent need not
                    # appear as a false outstanding content gap.
                    db.execute("DELETE FROM source_candidate_edges WHERE source=? AND parent_url=? AND parent_published=?",
                               (source.id,url,task["published"] or ""))
                    children = {(r[1],r[3] or "") for r in records
                                if r[0]=="doc" and r[1]!=url and publication(r[3],cutoff)[1]!="older"}
                    db.executemany("INSERT OR IGNORE INTO source_candidate_edges VALUES(?,?,?,?,?)",
                        ((source.id,url,task["published"] or "",child,stamp) for child,stamp in children))
                    body_states = {publication(r[3] or task["published"],cutoff)[1] for r in records if r[0]=="body"}
                    current_body = "current" in body_states
                    # An unknown attachment date without a link remains a gap.
                    if current_body:
                        candidate(url,task["published"],"retrieved")
                    elif children and not any(r[0] in {"undated","missing","scope_gap"} for r in records):
                        candidate(url,task["published"],"attachment_pending")
                    elif body_states in ({"older"}, {"deferred"}) and all(
                        r[0] in {"body","doc","missing"} and publication(r[3] or task["published"],cutoff)[1] in body_states
                        for r in records):
                        candidate(url,task["published"],next(iter(body_states)))
                    elif (source.url == "https://www.govinfo.gov/rss/crpt.xml"
                          and re.fullmatch(r"/metadata/pkg/CRPT-\d{1,3}(?:hrpt|srpt|erpt)\d+(?:-pt\d+)?/mods\.xml", final_url.path)
                          and records and all(r[0] in {"metadata","doc"} and publication(r[3],cutoff)[1]=="older" for r in records)):
                        # RSS ingestion is not the committee report's issue date.
                        # An older original discovered now is historical metadata,
                        # not a failed current-window body or a new development.
                        candidate(url,task["published"],"older")
                    elif source.market in {"jp","mx"} and any(r[0]=="metadata" for r in records) and not any(r[0] in {"undated","missing","scope_gap"} for r in records):
                        candidate(url,task["published"],"metadata_retrieved")
                    else:
                        candidate(url,task["published"],"attachment_or_date_pending")
                partial = data.startswith(b"%PDF") and any("[OCR unresolved]" in row[4] for row in records)
                ledger.finish_attempt(db, attempt, "partial_extraction" if partial else "parsed",
                                      url=final, mime=mime, data=data, error="partial_ocr" if partial else "")
                if partial:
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
                                                     "unmatched_consultation","partial_question_answer","publication_date_conflict",
                                                     "public_endpoint_not_approved","public_endpoint_unverified",
                                                     "public_endpoint_robots_unverified","public_endpoint_robots_denied",
                                                     "public_endpoint_terms_changed","public_endpoint_not_advertised"}:
                label = str(exc)
            errors.append(label)
            with db:
                ledger.finish_attempt(db, attempt, "failed", url=final, mime=mime, data=data, error=label)
                if task["kind"] == "doc":
                    candidate(url,task["published"],"failed")
                db.execute("UPDATE tasks SET error=?,attempted=? WHERE source=? AND url=?",
                           (label, run, source.id, url))
    with db:
        # Resolve known attachment trees only when every linked child has been
        # retrieved. Do not upgrade partial OCR, failed or unlinked leads.
        while db.execute("""UPDATE source_candidates AS parent SET state='retrieved_via_attachment'
             WHERE parent.source=? AND parent.state='attachment_pending'
             AND EXISTS(SELECT 1 FROM source_candidate_edges e WHERE e.source=parent.source
                        AND e.parent_url=parent.url AND e.parent_published=parent.published)
             AND NOT EXISTS(SELECT 1 FROM source_candidate_edges e
                  LEFT JOIN source_candidates c ON c.source=e.source AND c.url=e.child_url AND c.published=e.child_published
                  WHERE e.source=parent.source AND e.parent_url=parent.url AND e.parent_published=parent.published
                  AND (c.state IS NULL OR c.state NOT IN ('retrieved','retrieved_via_attachment')))""",
             (source.id,)).rowcount:
            pass
    remaining = db.execute("SELECT count(*) FROM tasks WHERE source=?", (source.id,)).fetchone()[0]
    dated = db.execute("""SELECT max(d.published) FROM documents d JOIN origins o ON d.id=o.document
                       WHERE o.source=? AND d.published<=?""",(source.id,today)).fetchone()[0]
    status = "Collected" if documents else "Check empty source"
    if not documents and (progress.outside or progress.empty):
        status = "No records in window" if progress.outside else "Confirmed empty result"
    if documents and (not dated or dated < since):
        status = "Check freshness"
    untouched = db.execute("SELECT count(*) FROM tasks WHERE source=? AND attempted<>?",
                           (source.id, run)).fetchone()[0]
    if remaining:
        status = f"Partial · {remaining} queued" + (f" · {errors[0]}" if errors else "")
        if untouched:
            status += f" · {untouched} unattempted"
    undated = db.execute("SELECT COUNT(*) FROM date_checks WHERE source=? AND checked=? AND reason='undated'",
                         (source.id, today)).fetchone()[0]
    missing = db.execute("SELECT COUNT(*) FROM date_checks WHERE source=? AND checked=? AND reason='missing_attachment'",
                         (source.id, today)).fetchone()[0]
    if missing:
        if not remaining:
            status = "Partial"
        status += f" · {missing} missing attachments"
    gaps = db.execute("SELECT COUNT(*) FROM date_checks WHERE source=? AND checked=? AND reason='scope_gap'",
                      (source.id, today)).fetchone()[0]
    if gaps:
        if not remaining and not missing:
            status = "Partial"
        status += f" · {gaps} source scope gaps"
    if undated:
        if not remaining and not documents and (not gaps or not db.execute("SELECT 1 FROM session_documents WHERE source=? LIMIT 1", (source.id,)).fetchone()):
            status = "Check dates"
        status += f" · {undated} undated"
    with db:
        db.execute("""UPDATE sources SET checked=?,documents=?,failures=?,status=?,
                   complete=CASE WHEN ? THEN ? ELSE complete END WHERE id=?""",
                   (today, len(documents), len(errors), status, status == "Collected", today, source.id))
        db.execute("INSERT INTO runs VALUES(?,?,?,?,?)", (today, source.id, status, len(documents), len(errors)))
    # Diagnostic snapshot: cumulative pending tasks, not a completeness certificate.
    # Never use first_seen as a proxy for publication date or weaken the gate.
    if progress.sweep:
        with db:
            db.execute("DELETE FROM sweep_scope_pending WHERE sweep=? AND source=?", (progress.sweep, source.id))
            db.execute("""INSERT INTO sweep_scope_pending
                SELECT ?,source,task_scope(kind,published),count(*),sum(attempted<>?)
                FROM tasks WHERE source=? GROUP BY source,task_scope(kind,published)""",
                (progress.sweep, run, source.id))
    db.close()
    return dict(attempted=len(visited), documents=len(documents), failures=len(errors),
                queued=remaining, undated=undated, actionable=untouched, outcome=status)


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


def priority_round_robin(sources):
    """National priority markets receive the first slice before state routes.

    Every configured route remains in the ledger and in its round; priority
    changes order only, retaining market/channel fairness within each tier.
    """
    sources = list(sources)
    for priority in (True, False):
        yield from round_robin_sources(s for s in sources if (s.market in MARKETS) == priority)


def collect(sources, seconds=7200, path=DB, *, cutoff=RUN_AT, collector=None,
            workers=10, first_slice=45, continuation_slice=85, getter=None):
    """Run a bounded fair discovery pass, then drain pending routes in rounds.

    Each native route receives a shorter first slice before any continuation,
    so a high-volume parliament cannot monopolise other markets' discovery.
    Follow-ups reuse its sweep state, never seed the index again and never
    re-request failed/deferred/already seen links in this sweep. Each slice is
    logged separately while sweep_sources stores cumulative distinct metrics.
    The optional custom collector remains a one-pass test/extension interface.
    """
    native = collector is None
    collector = collector or collect_source
    if workers < 1 or first_slice <= 0 or continuation_slice <= 0:
        raise ValueError("invalid_sweep_budget")
    sources = list({s.id: s for s in sources}.values())
    ordered = list(priority_round_robin(sources))
    run = uuid4().hex
    now = lambda: datetime.now(timezone.utc).isoformat()
    deadline = time.monotonic() + seconds
    with connect(path) as db:
        db.execute("INSERT INTO sweeps VALUES(?,?,?,NULL,'running')",
                   (run, cutoff.isoformat(), now()))
        db.executemany("INSERT INTO sweep_sources(sweep,source,market,channel) VALUES(?,?,?,?)",
                       ((run, s.id, s.market, s.kind) for s in sources))
    db.close()
    progress = {s.id: SourceProgress(sweep=run) for s in sources} if native else {}
    previous = {}

    def work(source, ordinal, phase):
        if time.monotonic() >= deadline:
            return source, None, False
        db = sqlite3.connect(path, timeout=60)
        started = now()
        prior = previous.get(source.id, {})
        try:
            with db:
                db.execute("UPDATE sweep_sources SET state='started',started=COALESCE(started,?) WHERE sweep=? AND source=?",
                           (started, run, source.id))
            try:
                slot = first_slice if phase == 'discovery' else continuation_slice
                kwargs = dict(cutoff=cutoff)
                if native:
                    kwargs['progress'] = progress[source.id]
                    if getter is not None:kwargs['getter']=getter
                result = collector(source, min(deadline, time.monotonic() + slot), path, **kwargs)
            except Exception as exc:
                # Persist type only. Prior completed slice metrics remain visible.
                with db:
                    db.execute("UPDATE sweep_sources SET state='failed',finished=?,outcome=? WHERE sweep=? AND source=?",
                               (now(), type(exc).__name__, run, source.id))
                    actionable = db.execute("SELECT count(*) FROM tasks WHERE source=? AND attempted<>?",
                        (source.id,progress[source.id].run)).fetchone()[0] if native else None
                    db.execute("INSERT INTO sweep_slices VALUES(?,?,?,?,?,?,?,?,?,?,?)",
                               (run,source.id,ordinal,phase,started,now(),0,0,1,actionable,type(exc).__name__))
                return source, None, False
            with db:
                db.execute("""UPDATE sweep_sources SET state=?,finished=?,attempted=?,documents=?,
                              failures=?,queued=?,undated=?,outcome=? WHERE sweep=? AND source=?""",
                           ('observed' if result['attempted'] else 'no_request', now(),
                            result['attempted'], result['documents'], result['failures'],
                            result['queued'], result['undated'], result['outcome'], run, source.id))
                db.execute("INSERT INTO sweep_slices VALUES(?,?,?,?,?,?,?,?,?,?,?)",
                           (run,source.id,ordinal,phase,started,now(),
                            result['attempted']-prior.get('attempted',0),
                            result['documents']-prior.get('documents',0),
                            result['failures']-prior.get('failures',0),
                            result.get('actionable',0),result['outcome']))
                if native:
                    from collections import Counter
                    db.execute("DELETE FROM sweep_source_forms WHERE sweep=? AND source=?",(run,source.id))
                    db.executemany("INSERT INTO sweep_source_forms VALUES(?,?,?,?)",
                        ((run,source.id,form,count) for form,count in Counter(progress[source.id].forms.values()).items()))
            changed = (result['attempted'] > prior.get('attempted',0) or
                       result['documents'] > prior.get('documents',0) or
                       result['queued'] != prior.get('queued',-1))
            return source, result, changed
        finally:
            db.close()

    # At most one slice per route in each round. All discovery slices finish
    # before any repeat, including routes of lower-priority markets.
    with ThreadPoolExecutor(max_workers=workers) as pool:
        batch = ordered
        ordinal = 1
        while batch and time.monotonic() < deadline:
            phase = 'discovery' if ordinal == 1 else 'drain'
            results = list(pool.map(lambda s: work(s, ordinal, phase), batch))
            pending = []
            changed = False
            for source, result, moved in results:
                if result is None:continue
                previous[source.id] = result
                changed |= moved
                if native and result.get('actionable',0)>0:
                    pending.append(source)
            if not native or not changed:break
            # Preserve original market/channel rotation on each continuation.
            batch = list(priority_round_robin(pending))
            ordinal += 1
    with sqlite3.connect(path, timeout=60) as db:
        db.execute("UPDATE sweeps SET status='finished',finished=? WHERE id=?", (now(), run))
    db.close()
    return run
