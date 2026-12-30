from datetime import datetime, timezone
from html import escape
import json

import pytest

from ts_monitor import archive
from ts_monitor.evidence_sources import Source, registry
from ts_monitor.official_records import index_urls, parse_page
from ts_monitor.tr_pk_native import TR_DATA, TR_NEWS, APP_URDU, MAX_APP_PAGES

TR = Source("tr", "regulator", "Cybersecurity Presidency news and consultations", TR_NEWS)
APP = Source("pk", "newsroom", "APP Urdu state news agency", APP_URDU)
START = "2026-12-23"
END = "2026-12-30"


def tr_json(*rows):
    return json.dumps({"allNews": {"news": rows}}, ensure_ascii=False).encode()


def tr_item(stamp="18.11.2026", shown="18 Kasım 2026", slug="denetim-yonetmeligi"):
    return dict(slug=slug, title="Denetim Yönetmeliği Taslağı", date=shown, listDate=stamp,
        content='<p>Denetim süreçlerinin planlanması ve yürütülmesine ilişkin esaslar ilgili paydaşların görüşüne açılmıştır.</p><a href="https://cdn.siberguvenlik.gov.tr/public/news/denetim_yonetmeligi_taslagi.pdf">Taslak</a><a href="https://outside.example/unsafe.pdf">other</a>')


def rss(*items):
    return ('<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel>'
            '<title>Associated Press of Pakistan</title><language>ur</language><link>https://urdu.app.com.pk/urdu</link>'
            + "".join(items) + '</channel></rss>').encode()


def app_item(where=850710, dt="Wed, 30 Dec 2026 14:28:10 +0000", body=None):
    content = body if body is not None else '<p>وزارت نے قومی سائبر سکیورٹی اقدامات اور مصنوعی ذہانت سے منسلک خطرات کے حوالے سے بیان جاری کیا۔ یہ کارروائی نئی قانون سازی نہیں ہے۔</p>'
    return f'<item><guid>https://urdu.app.com.pk/urdu/?p={where}</guid><link>https://urdu.app.com.pk/urdu/news-{where}/</link><title>مصنوعی ذہانت اور سائبر سکیورٹی</title><pubDate>{escape(dt)}</pubDate><description>Short summary, not full body.</description><content:encoded>{escape(content)}</content:encoded></item>'


def test_tr_preserves_source_identity_and_real_native_dates():
    assert index_urls(TR, START, END) == [TR_DATA]
    assert [s.url for s in registry()].count(TR_NEWS) == 1
    assert [s.url for s in registry()].count(APP_URDU) == 1
    old = list(parse_page(TR_DATA, tr_json(tr_item()), "application/json", TR, since=START))
    assert old[0][:4] == ("body", TR_NEWS + "/detay/denetim-yonetmeligi", "Denetim Yönetmeliği Taslağı", "2026-11-18")
    assert len(old) == 1
    current = list(parse_page(TR_DATA, tr_json(tr_item("24.12.2026", "24 Aralık 2026")), "application/json", TR, since=START))
    assert len(current) == 2 and current[1][0] == "doc" and current[1][3] == "2026-12-24"
    with pytest.raises(ValueError, match="publication_date_conflict"):
        list(parse_page(TR_DATA, tr_json(tr_item("24.12.2026", "23 Aralık 2026")), "application/json", TR))
    with pytest.raises(ValueError, match="index_layout_changed"):
        list(parse_page(TR_NEWS, b"<html>JS shell</html>", "text/html", TR))


def test_app_full_native_body_and_timezone_preserved():
    payload = rss(app_item())
    rows = list(parse_page(APP_URDU, payload, "application/rss+xml", APP, since=START))
    assert rows[0][0:2] == ("body", "https://urdu.app.com.pk/urdu/?p=850710")
    assert rows[0][3] == "2026-12-30T14:28:10+00:00"
    assert "not original government release" in rows[0][4] and "Short summary" not in rows[0][4]
    assert rows[1][0:2] == ("page", APP_URDU + "?paged=2")
    assert rows[2][0] == "scope_gap"
    old = rss(app_item(800000, "Tue, 22 Dec 2026 14:28:10 +0000")).replace(b"Associated Press of Pakistan", "صفحہ 3 – Associated Press of Pakistan".encode())
    rows = list(parse_page(APP_URDU + "?paged=3", old, "application/rss+xml", APP, since=START))
    assert len(rows) == 1 and rows[0][3].startswith("2026-12-22")
    cap = list(parse_page(APP_URDU + f"?paged={MAX_APP_PAGES}", payload, "application/rss+xml", APP, since=START))
    assert cap[-1][0] == "scope_gap"
    with pytest.raises(ValueError, match="index_layout_changed"):
        list(parse_page(APP_URDU + "?paged=1&bad=1", payload, "application/rss+xml", APP))
    with pytest.raises(ValueError, match="publication_date_conflict"):
        list(parse_page(APP_URDU, rss(app_item(dt="30 Dec 2026 14:28:10")), "application/rss+xml", APP))
    missing = list(parse_page(APP_URDU, rss(app_item(body="")), "application/rss+xml", APP))
    assert missing[0][0] == "missing"
    no_title = rss(app_item()).replace("مصنوعی ذہانت اور سائبر سکیورٹی".encode(), b"")
    rows = list(parse_page(APP_URDU, no_title, "application/rss+xml", APP, since=START))
    assert rows[0][0] == "scope_gap" and rows[1][0] == "body" and "publisher title missing" in rows[1][2]
    assert rows[2][0] == "page"


def test_archive_collect_actual_entrypoint_dedup_and_window(tmp_path):
    cutoff = datetime(2026, 12, 30, 12, 16, tzinfo=timezone.utc)
    rows = {
        TR_DATA: tr_json(tr_item()),
        APP_URDU: rss(app_item(), app_item(850703, "Tue, 29 Dec 2026 13:10:00 +0000")),
        APP_URDU + "?paged=2": rss(app_item(850703, "Tue, 29 Dec 2026 13:10:00 +0000"), app_item(848800, "Wed, 23 Dec 2026 13:40:20 +0000"), app_item(848000, "Tue, 22 Dec 2026 10:00:00 +0000")),
    }
    def getter(url):
        return url, rows[url], "application/json" if url == TR_DATA else "application/rss+xml"
    dbpath = tmp_path / "native.db"
    archive.collect([TR, APP], 10, dbpath, cutoff=cutoff, workers=1, getter=getter)
    with archive.connect(dbpath) as db:
        assert db.execute("SELECT count(*) FROM documents").fetchone()[0] == 2
        assert db.execute("SELECT count(*) FROM documents WHERE url LIKE '%850710%'").fetchone()[0] == 0
        vals = db.execute("SELECT status FROM sources WHERE id=?", (TR.id,)).fetchone()
        assert "No records in window" in vals[0]
        assert db.execute("SELECT count(*) FROM date_checks WHERE source=? AND reason='undated'", (APP.id,)).fetchone()[0] == 1
        assert "undated" in db.execute("SELECT status FROM sources WHERE id=?", (APP.id,)).fetchone()[0]


def test_tr_legacy_checkpoint_fetch_uses_public_cdn(monkeypatch):
    from email.message import Message
    from ts_monitor import official_records
    class Result:
        headers = Message()
        status = 200
        def __enter__(self): return self
        def __exit__(self, *_): pass
        def read(self, _): return tr_json(tr_item())
        def geturl(self): return TR_DATA
    def get(req, *, timeout):
        assert req.full_url == TR_DATA
        assert req.get_header("Accept") == "application/json"
        return Result()
    monkeypatch.setattr(official_records, "urlopen", get)
    final, data, mime = official_records.fetch(TR_NEWS)
    assert final == TR_DATA and data == tr_json(tr_item())
