import json
from urllib.error import HTTPError
from email.message import Message
from types import SimpleNamespace
from unittest.mock import Mock

import pytest
from ts_monitor.np_verbatims import catalogue, alias, attachment, key, sitting_title_date
from ts_monitor import official_records as records

NA = "https://na.parliament.gov.np/api/v1/verbatims"
HR = "https://hr.parliament.gov.np/api/v1/verbatims"
PDF = "https://na.parliament.gov.np/uploads/attachments/example.pdf"
NATIVE = "बैठक, ८ पुष २०८३ बुधवार (बैठक सङ्ख्या- ५२)"
START, END = "2026-12-21", "2026-12-28"


def row(n, stamp, name="example.pdf", title="Example proceedings", native=NATIVE):
    return dict(id=n, parliament_type="na", status=1, published_at=stamp, title=title,
                attachment_url={"attachmentName": name, "mimeType": "application/pdf"} if name else None,
                verbatim_translations=[dict(locale="np", title=native)])


def envelope(rows, *, total=None, per=20, page=1, last=1, next_url=None):
    return json.dumps({"data":dict(total=len(rows) if total is None else total, per_page=per,
                                  current_page=page, last_page=last, next_page_url=next_url,
                                  data=rows)}).encode()


def test_publication_window_and_native_title_not_sitting_date():
    rows = catalogue(NA, envelope([
        row(1, "2026-12-25"),
        row(2, "2026-12-19", "older.pdf"),
        row(3, "2026-12-28", "future.pdf"),
        row(4, "1970-01-01", "unknown.pdf", title=""),
        row(5, None, "undated-old.pdf", native="Transcript 2081"),
        row(6, "2026-12-24", None),
        row(7, None, "old-sitting.pdf", native="बैठक, १६ असोज २०८३ शुक्रवार"),
    ]), START, END)
    docs = [r for r in rows if r[0] == "doc"]
    assert len(docs) == 1 and docs[0][1] == PDF and docs[0][3] == "2026-12-25"
    assert "sitting date (not publication): 2026-12-23" in docs[0][2]
    assert NATIVE in docs[0][2]
    unknown = [r for r in rows if r[0] == "undated"]
    assert len(unknown) == 1 and unknown[0][3] == "" and NATIVE in unknown[0][2]
    missing = [r for r in rows if r[0] == "missing"]
    assert len(missing) == 1 and missing[0][3] == "2026-12-24"
    assert any(r[0] == "metadata" and r[1].endswith("/future.pdf") and r[3] == END for r in rows)
    assert any(r[0] == "metadata" and r[1].endswith("/old-sitting.pdf") and r[3] == "" for r in rows)
    assert any(r[0] == "scope_gap" and "unknown publication dates" in r[2] for r in rows)
    assert sitting_title_date(NATIVE.replace("बुधवार", "शुक्रवार")) == ""


def test_literal_pagination_never_early_stops_and_rejects_other_host():
    data = envelope([row(1, "2025-01-01")], total=2, per=1, last=2, next_url=NA+"?page=2")
    rows = catalogue(NA, data, START, END)
    assert rows[-1] == ("page", NA+"?page=2", "", "", "")
    assert not any(r[0] == "doc" for r in rows)
    bad = data.replace(b"na.parliament.gov.np", b"other.invalid")
    with pytest.raises(ValueError, match="index_layout_changed"):
        catalogue(NA, bad, START, END)
    assert key(NA+"?page=201") is None
    assert not attachment(PDF+"?x=1")
    assert not attachment(PDF.replace("example", "%2e%2e"))


@pytest.mark.parametrize("last", [0, 1])
def test_empty_house_catalogue_is_gap(last):
    # Real publisher shape on HR: last_page=0, from=1, to=0.
    raw = json.loads(envelope([], last=last))
    raw["data"].update(prev_page_url=None, **{"from": 1, "to": 0})
    out = catalogue(HR, json.dumps(raw).encode(), START, END)
    assert out[0][0] == "scope_gap"
    assert not any(r[0] == "empty" for r in out)
    with pytest.raises(ValueError, match="index_layout_changed"):
        catalogue(HR, envelope([], last=2), START, END)


def test_html_fallback_native_links_never_invent_published_date():
    html = f'''<table><tr><td>1</td><!-- <td class="convert-date">2026-12-25</td> -->
    <td><a href="{PDF}">{NATIVE}</a></td><td><a href="{PDF}">Read</a></td></tr></table>
    <a rel="next" href="?page=2">Next</a>'''.encode()
    out = catalogue(alias(NA), html, START, END)
    assert any(r[0] == "metadata" and r[1] == PDF and r[3] == "" for r in out)
    assert any(r[0] == "undated" for r in out)
    assert not any(r[0] == "doc" for r in out)
    assert ("page", alias(NA)+"?page=2", "", "", "") in out
    assert any(r[0] == "scope_gap" for r in out)


def test_pdf_body_retains_explicit_date(monkeypatch):
    src = SimpleNamespace(market="np", url=NA)
    monkeypatch.setattr(records, "pdf_text", lambda data, market: "Actual fixture text")
    body = list(records.parse_page(PDF, b"%PDF synthetic", "application/pdf", src, True,
                                   END, since=START, listing_title=NATIVE, listing_published="2026-12-25"))
    assert body == [("body", PDF, NATIVE, "2026-12-25", "Actual fixture text")]
    with pytest.raises(ValueError, match="missing_publication_date"):
        list(records.parse_page(PDF, b"%PDF synthetic", "application/pdf", src, True,
                                END, since=START, listing_title=NATIVE))


def test_fallback_only_after_transient_service_failure(monkeypatch):
    monkeypatch.setattr(records.time, "sleep", Mock())
    response = Mock()
    response.__enter__ = Mock(return_value=response)
    response.__exit__ = Mock(return_value=False)
    response.status = 200
    response.read.return_value = b"<html></html>"
    response.geturl.return_value = alias(NA)
    response.headers.get_content_type.return_value = "text/html"
    calls = Mock(side_effect=[HTTPError(NA, 503, "unavailable", Message(), None), response])
    monkeypatch.setattr(records, "urlopen", calls)
    assert records.fetch(NA) == (alias(NA), b"<html></html>", "text/html")
    assert [c.args[0].full_url for c in calls.call_args_list] == [NA, alias(NA)]
    assert [c.args[0].get_header("Accept") for c in calls.call_args_list] == ["application/json", "text/html"]
    denied = Mock(side_effect=HTTPError(NA, 403, "forbidden", Message(), None))
    monkeypatch.setattr(records, "urlopen", denied)
    with pytest.raises(HTTPError): records.fetch(NA)
    assert denied.call_count == 1
