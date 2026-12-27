from datetime import timedelta
import json
import time

from cryptography.fernet import Fernet
import pytest

from ts_monitor.archive import collect, collect_source, connect, save, chunks
from ts_monitor.evidence_sources import Source, registry, people
from ts_monitor.official_records import parse_page, day, index_url, api_records
from ts_monitor.weekly_markets import WEEKLY_OFFICIAL_MARKET_IDS
from ts_monitor import weekly

STAMP = (weekly.RUN_AT.date() - timedelta(days=1)).isoformat()
SOURCE = Source("sg", "debates", "House", "https://example.org/index")


def test_live_scope_and_offices():
    sources = registry()
    assert {s.market for s in sources} == WEEKLY_OFFICIAL_MARKET_IDS
    assert len({s.id for s in sources}) == len(sources)
    assert WEEKLY_OFFICIAL_MARKET_IDS == {p["market"] for p in people()}
    assert any("whitehouse.gov/briefings" in s.url for s in sources)
    assert any("ftc.gov/legal-library/browse/cases" in s.url for s in sources)
    assert all("api.congress.gov/" not in s.url for s in sources)


def test_native_language_pagination_and_revisions(tmp_path):
    db = connect(tmp_path / "test.db")
    content = "質問と答弁" * 50
    page = '<main>' + ''.join(f'<a href="/{i}">資料</a>' for i in range(9)) + '<a rel="next" href="/older">次へ</a></main>'
    calls = []
    def get(url):
        calls.append(url)
        html = page if url == SOURCE.url else '<article>' + content + '</article>'
        return url, (f'<meta charset="UTF-8"><meta name="date" content="{STAMP}">' + html).encode(), "text/html"
    collect_source(SOURCE, time.monotonic()+5, tmp_path / "test.db", get)
    assert len(set(calls)) == 11
    # The older index has no link label, the nine detail pages share one title.
    assert db.execute("select count(*) from documents").fetchone()[0] == 10
    assert db.execute("select count(*) from passages").fetchone()[0] == 2
    first = save(db, SOURCE, calls[1], "Title", "", "old")
    revision = save(db, SOURCE, calls[1], "Title", "", "new")
    assert first != revision
    assert revision == save(db, SOURCE, calls[1], "Title", "", "new")
    assert day("Wed, 23 Dec 2026 06:34:00 +0000") == "2026-12-23"
    assert day("unknown") == ""


def test_recovery_and_quote_validation(tmp_path, monkeypatch):
    db = connect(tmp_path/"test.db")
    def fail(url):
        raise TimeoutError()
    collect_source(SOURCE,time.monotonic()+1,tmp_path/"test.db", fail)
    assert db.execute("select error from tasks").fetchone()[0] == "TimeoutError"
    assert db.execute("select complete from sources").fetchone()[0] is None
    save(db,SOURCE,SOURCE.url,"Hearing","", "Actual words from a speaker")
    db.commit()
    item = next(weekly.pending(db,set()))
    event = dict(role="Legislator",event="Question",quote="Actual words",summary="Question",topic="Safety")
    weekly.validate(item,event)
    with pytest.raises(ValueError):
        weekly.validate(item, dict(event,quote="invented"))
    monkeypatch.setattr(weekly,"FEED",tmp_path/"weekly.json")
    monkeypatch.setattr(weekly,"QUEUE",tmp_path/"review.json")
    weekly.write(weekly.FEED,dict(reviewed=[],events=[]))
    weekly.write(weekly.QUEUE,dict(review=[],signals=[]))
    weekly.export(db,[dict(id=item["id"],disposition="uncertain",events=[event])])
    weekly.export(db,[])
    assert len(json.loads(weekly.QUEUE.read_text())["review"]) == 1
    assert json.loads(weekly.FEED.read_text())["pending"] == 0


def test_hansard_and_govinfo():
    base = "https://hansard-api.parliament.uk/search/debates.json?take=1&skip=0"
    data = {"Results":[dict(DebateSectionExtId="abc",Title="Discussion",SittingDate="2026-12-01")],
            "TotalResultCount":2}
    doc, following = api_records(base,json.dumps(data))
    assert following[1].endswith("skip=1")
    debate = dict(Overview=dict(Title="Discussion",Date="2026-12-01"),
                  Items=[dict(Value="<p>Thank you.</p>",AttributedTo="MP",ItemId=12)])
    turn = next(api_records(doc[1],json.dumps(debate)))
    assert turn[-1] == "MP\nThank you."
    rss = b"""<rss><channel><item><title>Bill</title><link>https://www.govinfo.gov/app/details/a</link>
    <description>&lt;a href="https://www.govinfo.gov/a.htm"&gt;TEXT&lt;/a&gt;</description>
    </item></channel></rss>"""
    assert next(parse_page("https://www.govinfo.gov/rss/bills.xml",rss,"text/xml",SOURCE))[1].endswith("a.htm")


@pytest.fixture
def checkpoint_feed(tmp_path, monkeypatch):
    feed = tmp_path / "weekly.json"
    feed.write_text(json.dumps({"archive": False}))
    monkeypatch.setattr(weekly, "FEED", feed)
    monkeypatch.setattr(weekly, "BUNDLE", tmp_path / "state.enc")
    monkeypatch.setattr(weekly, "DB", tmp_path / "state.db")
    monkeypatch.setattr(weekly, "PRIVATE", tmp_path)
    return feed


def test_missing_expected_checkpoint_stops_before_collection(checkpoint_feed, monkeypatch):
    checkpoint_feed.write_text(json.dumps({"archive": True}))
    monkeypatch.setattr(weekly, "registry", lambda: pytest.fail("unexpected collection"))
    with pytest.raises(RuntimeError, match="Previous encrypted evidence missing"):
        weekly.crawl()
    assert not weekly.DB.exists()
    assert not weekly.BUNDLE.exists()
    assert json.loads(checkpoint_feed.read_text()) == {"archive": True}


def test_encrypted_checkpoint_roundtrip(tmp_path, monkeypatch, checkpoint_feed):
    monkeypatch.setenv("TRACKER_ARCHIVE_KEY",Fernet.generate_key().decode())
    monkeypatch.setattr(weekly,"registry",lambda:[SOURCE])
    monkeypatch.setattr(weekly,"news",lambda db:None)
    monkeypatch.setattr(weekly,"connect",lambda:connect(weekly.DB))
    def fake(sources):
        def collector(source, deadline, path, *, cutoff):
            return collect_source(source, deadline, path,
                       lambda url:(url,f'<meta name="date" content="{STAMP}"><article>'.encode()+b"private body "*30+b"</article>","text/html"), cutoff=cutoff)
        return collect(sources, seconds=5, path=weekly.DB, collector=collector)
    monkeypatch.setattr(weekly,"collect",fake)
    weekly.crawl()
    assert b"private body" not in weekly.BUNDLE.read_bytes()
    weekly.unpack()
    assert connect(weekly.DB).execute("select count(*) from documents").fetchone()[0] == 1
