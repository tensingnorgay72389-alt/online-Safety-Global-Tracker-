"""Resumable work queue and versioned source evidence. One writer per SQLite connection."""
import json
import sqlite3
import time
from concurrent.futures import ThreadPoolExecutor
from dataclasses import asdict
from datetime import date, timedelta
from pathlib import Path
from threading import Lock
from urllib.parse import urlsplit

from .evidence_sources import identity
from .official_records import day, fetch, index_url, parse_page


DB = Path("out/private/evidence.db")
TODAY = date.today().isoformat()


def connect(path=DB):
    path.parent.mkdir(exist_ok=True, parents=True)
    db = sqlite3.connect(path, timeout=60)
    db.row_factory = sqlite3.Row
    db.executescript("""
    CREATE TABLE IF NOT EXISTS sources(id TEXT PRIMARY KEY, details TEXT, checked TEXT,
        complete TEXT, documents INTEGER DEFAULT 0, failures INTEGER DEFAULT 0, status TEXT);
    CREATE TABLE IF NOT EXISTS tasks(source TEXT, url TEXT, kind TEXT, title TEXT, published TEXT,
        error TEXT DEFAULT '', attempted TEXT DEFAULT '', PRIMARY KEY(source,url));
    CREATE TABLE IF NOT EXISTS documents(id TEXT PRIMARY KEY, market TEXT, url TEXT, title TEXT,
        published TEXT, observed TEXT, content TEXT, hash TEXT);
    CREATE TABLE IF NOT EXISTS origins(document TEXT, source TEXT, PRIMARY KEY(document,source));
    CREATE TABLE IF NOT EXISTS passages(id TEXT PRIMARY KEY, market TEXT, content TEXT, result TEXT,
        error TEXT DEFAULT '', processed TEXT, model TEXT);
    CREATE TABLE IF NOT EXISTS evidence(document TEXT, passage TEXT, position INTEGER,
        PRIMARY KEY(document,position));
    CREATE INDEX IF NOT EXISTS passage_index ON evidence(passage);
    CREATE TABLE IF NOT EXISTS runs(day TEXT, source TEXT, status TEXT, documents INTEGER, failures INTEGER);
    CREATE TABLE IF NOT EXISTS imports(name TEXT PRIMARY KEY);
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
        db.execute("INSERT OR IGNORE INTO tasks(source,url,kind,title,published) VALUES(?,?,?,?,?)",
                   (source.id, url, kind, title, published))


def restore_intake(db, sources, paths):
    lookup = {s.url:s for s in sources}
    for path in paths:
        if db.execute("SELECT 1 FROM imports WHERE name=?", (str(path),)).fetchone():
            continue
        for row in json.loads(path.read_text())["articles"]:
            source = lookup.get(row.get("inventory_url"))
            if source and row.get("url"):
                enqueue(db, source, row["url"], "doc", row["title"], row.get("publishedAt", ""))
        db.execute("INSERT INTO imports VALUES (?)", (str(path),))
        db.commit()


host_lock = Lock()
slots = {}


def polite_fetch(url):
    host = urlsplit(url).hostname
    with host_lock:
        slot = max(slots.get(host, 0), time.monotonic())
        slots[host] = slot + 1
    time.sleep(max(0, slot - time.monotonic()))
    return fetch(url)


def collect_source(source, deadline, path=DB, getter=polite_fetch):
    db = sqlite3.connect(path, timeout=60)
    db.row_factory = sqlite3.Row
    previous = db.execute("SELECT complete FROM sources WHERE id=?", (source.id,)).fetchone()
    since = (date.fromisoformat(previous[0]) - timedelta(days=14) if previous and previous[0]
             else date.today() - timedelta(days=90)).isoformat()
    index = index_url(source, since)
    run = str(time.time_ns())
    with db:
        db.execute("""INSERT INTO sources(id,details,status) VALUES(?,?,'Pending')
                   ON CONFLICT(id) DO UPDATE SET details=excluded.details, status='Pending'""",
                   (source.id, json.dumps(asdict(source))))
        enqueue(db, source, index, "page")
        db.execute("UPDATE tasks SET kind='page' WHERE source=? AND url=?", (source.id,index))
    visited = set()
    documents = set()
    errors = []
    while time.monotonic() < deadline:
        task = db.execute("""SELECT * FROM tasks WHERE source=? AND attempted<>?
                          ORDER BY (url=?) DESC, (kind='page') DESC, attempted, rowid LIMIT 1""",
                          (source.id, run, index)).fetchone()
        if not task:
            break
        url = task["url"]
        visited.add(url)
        try:
            final, data, mime = getter(url)
            records = list(parse_page(final, data, mime, source, task["kind"] == "doc"))
            if not records:
                raise ValueError("empty_or_unparsed")
            with db:
                for kind, link, title, published, body in records:
                    if kind == "body":
                        timestamp = day(published or task["published"])
                        if timestamp and timestamp < since and task["kind"] == "page":
                            continue
                        documents.add(save(db, source, link, title or task["title"] or source.institution,
                                           timestamp, body))
                    elif link not in visited and (not day(published) or day(published) >= since):
                        enqueue(db, source, link, kind, title, published)
                db.execute("DELETE FROM tasks WHERE source=? AND url=?", (source.id, url))
        except Exception as exc:
            code = getattr(exc, "code", None)
            label = f"HTTP {code}" if code else type(exc).__name__
            if type(exc) is ValueError and str(exc) in {"empty_or_unparsed","unreadable_page","large_file",
                                                     "unsupported_api","interstitial"}:
                label = str(exc)
            errors.append(label)
            with db:
                db.execute("UPDATE tasks SET error=?,attempted=? WHERE source=? AND url=?",
                           (label, run, source.id, url))
    remaining = db.execute("SELECT count(*) FROM tasks WHERE source=?", (source.id,)).fetchone()[0]
    dated = db.execute("""SELECT max(d.published) FROM documents d JOIN origins o ON d.id=o.document
                       WHERE o.source=? AND d.published<=?""",(source.id,TODAY)).fetchone()[0]
    status = "Collected" if documents else "Check empty source"
    if documents and (not dated or dated < since):
        status = "Check freshness"
    if remaining:
        status = f"Partial · {remaining} queued" + (f" · {errors[0]}" if errors else "")
    with db:
        db.execute("""UPDATE sources SET checked=?,documents=?,failures=?,status=?,
                   complete=CASE WHEN ? THEN ? ELSE complete END WHERE id=?""",
                   (TODAY, len(documents), len(errors), status, status == "Collected", TODAY, source.id))
        db.execute("INSERT INTO runs VALUES(?,?,?,?,?)", (TODAY, source.id, status, len(documents), len(errors)))
    db.close()


def collect(sources, seconds=7200, path=DB):
    deadline = time.monotonic() + seconds
    # Round-robin time slices prevent one large index from starving the rest.
    with ThreadPoolExecutor(max_workers=10) as pool:
        def work(source):
            if time.monotonic() < deadline:
                collect_source(source, min(deadline, time.monotonic() + 85), path)
        list(pool.map(work, sources))
