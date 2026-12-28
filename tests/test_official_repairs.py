"""Offline regression checks for official publication lists and archived retries."""
import time
from datetime import datetime, timezone
from types import SimpleNamespace

import pytest

from ts_monitor import archive, official_records as records, weekly
from ts_monitor.evidence_sources import Source, registry

GUIDE = "https://ncpcr.gov.in/public/guidelines"
NEW = "https://ncpcr.gov.in/public/whats-new"
OREGON = "https://www.doj.state.or.us/media/news-media-releases/"
KY = "https://apps.legislature.ky.gov/publicservices/pio/release.html"
OFCOM = "https://www.ofcom.org.uk/consultations-and-statements"
TITLE = "Draft Guidelines Social Media and Gaming"
STAMP = datetime(2026, 12, 25, 1, tzinfo=timezone.utc)


def parse(url, html, **kwargs):
    return list(records.parse_page(url, html.encode(), "text/html", Source("in", "news", "X", url), **kwargs))


def test_registry_and_url_encoding():
    assert {GUIDE, NEW, KY, OREGON, OFCOM} <= {s.url for s in registry()}
    raw = "https://example.org/東京 A%20B.pdf?q=법 &id=2#page"
    encoded = "https://example.org/%E6%9D%B1%E4%BA%AC%20A%20B.pdf?q=%EB%B2%95%20&id=2"
    assert records.request_url(raw) == records.request_url(encoded) == encoded


def test_portal_dates_are_bound_to_the_right_draft():
    url = "https://ncpcr.gov.in/suggestion/"
    html = f'<tr><td><a href="{url}"><span>{TITLE}</span><span>18-12-2026</span></a></td></tr>'
    assert parse(NEW, html) == [("doc", url, TITLE, "2026-12-18", "")]
    card = '<div class="sop-card"><h3>Social Media and Gaming</h3>Last date 20.01.2027</div>'
    assert parse(url, card, detail=True, listing_title=TITLE)[0][3] == ""
    with pytest.raises(ValueError, match="unmatched_consultation"):
        parse(url, card, detail=True, listing_title="Unrelated")
    with pytest.raises(ValueError, match="index_layout_changed"):
        parse(GUIDE, "<html>new layout</html>")


def test_partial_pdf_replayed_then_aged_out(tmp_path, monkeypatch):
    source = Source("in", "guidance", "NCPCR", GUIDE)
    path = tmp_path / "db"
    db = archive.connect(path)
    pdf = "https://ncpcr.gov.in/public/viewPdf/1.pdf"
    def get(url):
        if url == GUIDE:
            html = f'<tr><td><a href="viewPdf/1.pdf">{TITLE}</a></td><td>18-12-26</td></tr>'
            return url, html.encode(), "text/html"
        assert url == pdf
        return pdf, b"%PDF", "application/pdf"

    pages = [SimpleNamespace(extract_text=lambda: "DRAFT FOR PUBLIC CONSULTATION"),
             SimpleNamespace(extract_text=lambda: ""),
             SimpleNamespace(extract_text=lambda: "Proposed safety protections for children")]
    monkeypatch.setattr(records, "PdfReader", lambda _: SimpleNamespace(pages=pages))
    monkeypatch.setattr(records,"ocr_languages",lambda: {"hin","eng"})
    def timeout(*args, **kwargs):
        raise records.subprocess.TimeoutExpired("ocr", 90)
    monkeypatch.setattr(records.subprocess, "check_output", timeout)
    archive.collect_source(source, time.monotonic()+3, path, get, cutoff=STAMP)
    item, = weekly.pending(db, set())
    assert item["priority"] == 3 and item["published"] == "2026-12-18"
    assert "[page 3]" in item["content"] and "[OCR unresolved]" in item["content"]
    assert db.execute("select error from tasks").fetchone()[0] == "partial_ocr"
    monkeypatch.setattr(records.subprocess, "check_output", lambda *a, **k: b"recovered")
    archive.collect_source(source, time.monotonic()+3, path, get, cutoff=STAMP)
    assert not db.execute("select * from tasks").fetchall()
    archive.collect_source(source, time.monotonic()+3, path, get, cutoff=STAMP.replace(day=28))
    assert db.execute("select status from sources").fetchone()[0] == "No records in window"
    assert db.execute("select count(*) from documents").fetchone()[0] == 2
    pages[:] = pages[1:2]
    monkeypatch.setattr(records.subprocess, "check_output", timeout)
    with pytest.raises(ValueError, match="unreadable_page"):
        records.pdf_text(b"%PDF", "in")


def test_ofcom_updated_and_attachment_dates():
    html = '''<section class="search-results-block"><a href="/case"><h3 class="info-card-header">
      Review</h3>Published: 10 December 2026 Last updated: 21 December 2026
      Consultation closes: 27 January 2027</a></section>'''
    assert parse(OFCOM, html)[0][3] == "2026-12-21"
    body = '''<meta property="article:published_time" content="2026-12-10"><main>
      <div class="col-12">Last updated: 21 December 2026</div>
      <a href="/a.pdf">Draft • PDF • 10 December 2026</a>
      Consultation on children using social media.<a href="/b.pdf">Unknown PDF</a></main>'''
    rows = parse(OFCOM + "/case", body, detail=True)
    assert [(r[0],r[3]) for r in rows] == [
        ("body","2026-12-21"), ("doc","2026-12-10"), ("undated","")]


def test_state_lists_and_pagination():
    release = '''<div class="blog-post"><a name="abc"></a><h2 class="blog-post-title">News</h2>
    <p class="blog-post-meta">December 21st, 2026</p>Details</div>'''
    assert parse(KY, release)[0][1:4] == (KY+"#abc", "News", "2026-12-21")
    index = '''<div class="results-item"><h3><a href="/news">Settlement</a></h3>
    <p class="posted-in">Posted in News on December 22, 2026</p></div>
    <a href="?sf_paged=2">Prior News »</a>'''
    assert parse(OREGON, index, since="2026-12-18")[1][0] == "page"
    assert len(parse(OREGON, index, since="2026-12-23")) == 1


@pytest.mark.parametrize("url,data,mime,status,failures", [
    ("https://www.wyoleg.gov/", b"<app-root></app-root>", "text/html", "javascript_required", 1),
    ("https://example.org/", b"<html></html>", "text/html", "empty_or_unparsed", 1),
    ("https://www.federalregister.gov/api/v1/documents.json",
     b'{"count":0,"results":[]}', "application/json", "Confirmed empty result", 0),
])
def test_empty_and_failures(tmp_path, url, data, mime, status, failures):
    source = Source("us", "rules", "Source", url)
    path = tmp_path / "db"
    db = archive.connect(path)
    archive.collect_source(source, time.monotonic()+3, path, lambda u:(u,data,mime), cutoff=STAMP)
    row = db.execute("select * from sources").fetchone()
    assert status in row["status"] and row["failures"] == failures


def test_weekly_commands_isolated(tmp_path, monkeypatch):
    """Exercise the Actions CLI, encrypted handoff and public validation without network."""
    import json
    import sys

    source = next(s for s in registry() if s.url == GUIDE)
    monkeypatch.chdir(tmp_path)
    monkeypatch.setattr(weekly, "FEED", tmp_path / "feed.json")
    monkeypatch.setattr(weekly, "QUEUE", tmp_path / "queue.json")
    monkeypatch.setattr(weekly, "registry", lambda: [source])
    monkeypatch.setattr(weekly, "news", lambda db: None)
    monkeypatch.setattr(weekly, "TODAY", STAMP.date().isoformat())
    monkeypatch.setattr(archive, "TODAY", weekly.TODAY)
    monkeypatch.setenv("TRACKER_ARCHIVE_KEY", weekly.Fernet.generate_key().decode())
    weekly.write(weekly.FEED, {"events": [], "reviewed": []})
    weekly.write(weekly.QUEUE, {"signals": [], "review": []})

    def cached(url):
        if url == GUIDE:
            html = f'<tr><td><a href="viewPdf/1.pdf">{TITLE}</a></td><td>18-12-26</td></tr>'
            return url, html.encode(), "text/html"
        assert url.endswith("/viewPdf/1.pdf")
        return url, b"%PDF", "application/pdf"

    monkeypatch.setattr(records, "pdf_text", lambda data, market: "[page 1] DRAFT FOR PUBLIC CONSULTATION")
    monkeypatch.setattr(archive.collect_source, "__defaults__", (archive.DB, cached))
    monkeypatch.setattr(weekly, "collect", lambda sources: archive.collect(sources, cutoff=STAMP))
    for command in ("crawl", "prepare", "export"):
        monkeypatch.setattr(sys, "argv", ["weekly", command])
        weekly.main()
        if command == "prepare":
            item = json.loads((weekly.PRIVATE / "pending.jsonl").read_text())
            event = dict(role="Institution", event="Consultation", topic="Social media",
                         stage="Draft", summary="Consultation on protective measures.",
                         deadline="2027-01-20", quote="DRAFT FOR PUBLIC CONSULTATION")
            weekly.write(weekly.PRIVATE / "decisions.json",
                         [dict(id=item["id"], disposition="relevant", events=[event])])
    entry, = json.loads(weekly.FEED.read_text())["events"]
    assert (entry["published"], entry["deadline"]) == ("2026-12-18", "2027-01-20")
