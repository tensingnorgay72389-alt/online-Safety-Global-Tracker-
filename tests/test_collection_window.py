"""Offline checks for weekly collection, including retries from older checkpoints."""
from datetime import datetime, timedelta, timezone
from urllib.parse import parse_qs, urlsplit
import time

import pytest

from ts_monitor import archive, weekly
from ts_monitor.evidence_sources import Source
from ts_monitor.official_records import index_url

RUN = datetime(2027, 1, 4, 1, tzinfo=timezone.utc)
SOURCE = Source("gb", "news", "Example", "https://example.org/index")


@pytest.mark.parametrize(("raw", "expected"), [
    ("2026-12-28T00:59:59Z", "older"),
    ("2026-12-28T01:00:00Z", "current"),
    ("2026-12-28T08:59:59+08:00", "older"),
    ("2026-12-27T20:00:00-05:00", "current"),
    ("2027-01-04T00:59:59Z", "current"),
    ("2027-01-04T01:00:00Z", "deferred"),
    ("2027-01-07T05:20:00Z", "deferred"),
    ("2026-12-27", "older"),
    ("2026-12-28", "current"),
    ("2027-01-03", "current"),
    ("2027-01-04", "deferred"),
    ("2027-01-04 00:05", "deferred"),
    ("2026-12", "undated"),
    ("2026", "undated"),
    ("2026-02-30", "undated"),
    ("not supplied", "undated"),
    ("", "undated"),
    (None, "undated"),
])
def test_boundary(raw, expected):
    assert archive.publication(raw, RUN)[1] == expected


def page(url, stamp="", text="article", modified=""):
    meta = f'<meta name="date" content="{stamp}">' if stamp else ""
    if modified:
        meta += f'<meta property="article:modified_time" content="{modified}">'
    return url, (meta + "<article>" + text * 100 + "</article>").encode(), "text/html"


def test_retry_detail_age_pagination_and_preservation(tmp_path):
    path = tmp_path / "archive.db"
    db = archive.connect(path)
    prior = archive.save(db, SOURCE, "https://example.org/prior", "Prior", "2025-12-10", "Prior")
    archive.enqueue(db, SOURCE, "https://example.org/expired", "doc", "Old", "2026-10-01")
    archive.enqueue(db, SOURCE, "https://example.org/retry", "doc", "Retry", "2026-12-31")
    db.commit()
    calls = []
    def get(url):
        name = urlsplit(url).path.strip("/")
        calls.append(name)
        if name == "index":
            return url, b'''<main><a href="/unknown">unknown</a>
              <a href="/modified">revision</a><a href="/late">late upload</a>
              <a href="/run-day">today</a><a rel="next" href="/next">next</a></main>''', "text/html"
        if name == "next":
            return page(url, "2027-01-02", "next")
        if name == "modified":
            return page(url, "2025-01-01", "revision", "2027-01-01")
        if name == "late":
            return page(url, "2026-11-10", "late")
        if name == "run-day":
            return page(url, "2027-01-04", "date only")
        return page(url, text=name)

    for _ in range(2):
        archive.collect_source(SOURCE, time.monotonic()+3, path, get, cutoff=RUN)
    assert "expired" not in calls
    assert db.execute("SELECT COUNT(*) FROM documents").fetchone()[0] == 4
    assert db.execute("SELECT COUNT(*) FROM passages").fetchone()[0] == 4
    assert db.execute("SELECT content FROM documents WHERE id=?", (prior,)).fetchone()[0] == "Prior"
    assert {r[0] for r in db.execute("SELECT reason FROM date_checks")} == {"older","undated","deferred"}
    assert db.execute("SELECT COUNT(*) FROM tasks WHERE url LIKE '%run-day'").fetchone()[0] == 1
    archive.collect_source(SOURCE, time.monotonic()+3, path, get, cutoff=RUN + timedelta(days=7))
    assert db.execute("SELECT COUNT(*) FROM documents WHERE published='2027-01-04'").fetchone()[0] == 1
    assert db.execute("SELECT COUNT(*) FROM documents").fetchone()[0] == 5


def test_feed_queue_revision_replaces_stale_date(tmp_path):
    path = tmp_path / "archive.db"
    db = archive.connect(path)
    archive.enqueue(db, SOURCE, "https://example.org/current", "doc", "Old", "2025-01-01")
    db.commit()
    def get(url):
        if url == SOURCE.url:
            return url, b"""<rss><channel>
            <item><title>Fresh</title><link>https://example.org/current</link>
            <pubDate>Wed, 30 Dec 2026 03:00:00 +0000</pubDate></item>
            <item><title>Old</title><link>https://example.org/old</link>
            <pubDate>Sun, 27 Dec 2026 03:00:00 +0000</pubDate></item>
            </channel></rss>""", "application/rss+xml"
        assert url.endswith("/current")
        return page(url)
    archive.collect_source(SOURCE, time.monotonic()+3, path, get, cutoff=RUN)
    assert [tuple(r) for r in db.execute("SELECT title,published FROM documents")] == [
        ("Fresh","2026-12-30")]


def test_old_completion_not_used_as_lower_bound(tmp_path):
    source = Source("jp","debates","Diet","https://kokkai.ndl.go.jp/api/meeting")
    path = tmp_path / "archive.db"
    db = archive.connect(path)
    db.execute("INSERT INTO sources(id,complete) VALUES(?,?)", (source.id,"2024-01-01"))
    db.commit()
    urls = []
    def get(url):
        urls.append(url)
        return url, b'{"meetingRecord":[]}', "application/json"
    archive.collect_source(source, time.monotonic()+1, path, get, cutoff=RUN)
    query = parse_qs(urlsplit(urls[0]).query)
    assert query["from"] == ["2026-12-28"] and query["until"] == ["2027-01-04"]
    federal = Source("us","rules","FR","https://www.federalregister.gov/api/v1/documents.json")
    query = parse_qs(urlsplit(index_url(federal, "2026-12-28", "2027-01-04")).query)
    assert query["conditions[publication_date][lte]"] == ["2027-01-04"]


def test_news_window_uses_same_cutoff(tmp_path, monkeypatch):
    db = archive.connect(tmp_path/"news.db")
    monkeypatch.setattr(weekly, "RUN_AT", RUN)
    calls = []
    def news(**bounds):
        calls.append(bounds)
        return [dict(title="Singapore digital policy", description="test", source={"name":"Test"},
                     url=f"https://example.org/{i}",publishedAt=stamp)
                for i,stamp in enumerate(["", "2026-12-27", "2027-01-03", "2027-02-10"])]
    monkeypatch.setattr(weekly, "fetch_gnews", news)
    weekly.news(db)
    assert calls == [dict(since="2026-12-28T01:00:00Z",until="2027-01-04T01:00:00Z")]
    assert [r[0] for r in db.execute("SELECT published FROM documents")] == ["2027-01-03"]


def test_index_deadline_does_not_date_story_and_detail_can_supply_date(tmp_path):
    path = tmp_path / "archive.db"
    db = archive.connect(path)
    def get(url):
        if url == SOURCE.url:
            return url, b'''<main>
             <article><a href="/a">Unverified</a>Closing date <time datetime="2026-12-31">31 Dec</time></article>
             <article><a href="/b">Verified</a></article></main>''', "text/html"
        if url.endswith("/b"):
            return url, b'<article><time datetime="2027-01-02">2 Jan</time>' + b'policy '*22+b'</article>', 'text/html'
        return page(url)
    archive.collect_source(SOURCE, time.monotonic()+2, path, get, cutoff=RUN)
    assert [tuple(r) for r in db.execute("SELECT url,published FROM documents")] == [
        ("https://example.org/b","2027-01-02")]


def test_recovery_archive_and_source_identities_persist(tmp_path):
    path = tmp_path / "archive.db"
    db = archive.connect(path)
    archive.save(db, SOURCE, SOURCE.url, "Old", "2025-03-02", "Preserved text")
    db.commit()
    prior = dict(db.execute("SELECT * FROM passages").fetchone())
    for _ in range(2):
        archive.collect_source(SOURCE, time.monotonic()+1, path,
                               lambda url: page(url,"2027-01-03"), cutoff=RUN)
    assert db.execute("SELECT COUNT(*) FROM passages").fetchone()[0] == 2
    assert dict(db.execute("SELECT * FROM passages WHERE id=?", (prior["id"],)).fetchone()) == prior
