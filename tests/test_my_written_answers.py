import ssl
import time
from datetime import datetime, timezone
from types import SimpleNamespace
from urllib.error import HTTPError, URLError

import pytest

from ts_monitor import my_written_answers as my
from ts_monitor.archive import connect, collect_source
from ts_monitor.evidence_sources import Source, registry
from ts_monitor.official_records import parse_page

DR, DN = my.SOURCES
DR_PDF = my.ROOT + "/files/jindex/pdf/JBDR0510202608122026.pdf"
DN_PDF = my.ROOT + "/files/jindex/pdf/BKLDN-22122026-NOT%20COMPLETE.pdf"
START, END = "2026-12-23", "2026-12-30"

def native_listing(chamber):
    name = "JBDR0510202608122026.pdf" if chamber == "DR" else "BKLDN-22122026-NOT COMPLETE.pdf"
    day = 8 if chamber == "DR" else 22
    return ("<div><a href=\"javascript:loadResult('/files/jindex/pdf/"+name+"','"+name+"');\">"+str(day)+" Disember 2026</a></div>").encode()

def mock_pdf(monkeypatch, chamber):
    bounds = "5 OKTOBER HINGGA 8 DISEMBER 2026" if chamber == "DR" else "30 NOVEMBER HINGGA 22 DISEMBER 2026"
    h = "PEMBERITAHUAN PERTANYAAN DEWAN RAKYAT" if chamber == "DR" else "PEMBERITAHUAN PERTANYAAN BUKAN LISAN DEWAN NEGARA"
    texts = [bounds+"\nSOALAN NO. 1 HINGGA 3",h+"\nNO SOALAN : 1\nSOALAN\nQuestion\nJAWAPAN\nOriginal ministerial response", "",h+"\nNO SOALAN : 3"]
    monkeypatch.setattr(my, "PdfReader", lambda stream: SimpleNamespace(pages=[SimpleNamespace(extract_text=lambda t=t:t) for t in texts]))

@pytest.mark.parametrize("seed,chamber,pdf", [(DR,"DR",DR_PDF),(DN,"DN",DN_PDF)])
def test_native_session_catalogue_and_body(monkeypatch,seed,chamber,pdf):
    source=Source("my","questions","Parliament",seed)
    assert source.id in {s.id for s in registry()}
    rows=list(parse_page(seed,native_listing(chamber),"text/html",source,since=START,until=END))
    assert rows[0][0:2]==("doc",pdf) and rows[0][3]==""
    assert rows[1][0]=="scope_gap"
    mock_pdf(monkeypatch,chamber)
    body=list(parse_page(pdf,b"%PDF test","application/pdf",source,detail=True,since=START,until=END,listing_title=rows[0][2]))
    assert body[0][3]=="" and "missing header IDs [2]" in body[0][4] and "1 pages without native text" in body[0][4]
    assert "Original ministerial response" in body[0][4]
    assert body[1][0]=="scope_gap"
    if chamber=="DN": assert "NOT COMPLETE" in body[0][2]
    with pytest.raises(ValueError,match="publication_date_conflict"):
        list(parse_page(pdf,b"%PDF test","application/pdf",source,detail=True,since=START,until=END,listing_title="catalogue session-end label 2026-12-24"))
    with pytest.raises(ValueError,match="index_layout_changed"):
        my.listing(seed,b"<a href='https://external.test/document.pdf'>8 Disember 2026</a>",START,END)

def test_weekly_collector_preserves_session_text_without_event_date(monkeypatch,tmp_path):
    mock_pdf(monkeypatch,"DN")
    source=Source("my","questions","Parliament",DN)
    dbpath=tmp_path/"session.db"
    connect(dbpath).close()
    def getter(url):
        return (url,native_listing("DN"),"text/html") if url==DN else (url,b"%PDF fixture", "application/pdf")
    collect_source(source,time.monotonic()+10,dbpath,getter=getter,cutoff=datetime(2026,12,30,15,30,tzinfo=timezone.utc))
    db=connect(dbpath)
    assert db.execute("select count(*) from session_documents").fetchone()[0]==1
    assert db.execute("select count(*) from documents").fetchone()[0]==0
    assert db.execute("select count(*) from passages").fetchone()[0]==0
    assert db.execute("select count(*) from date_checks where reason='scope_gap'").fetchone()[0]==2
    assert db.execute("select count(*) from evidence_attempts where status='parsed'").fetchone()[0]==2
    assert db.execute("select state from source_candidates where url=?",(DN_PDF,)).fetchone()[0]=="attachment_or_date_pending"
    db.close()

def test_no_tls_bypass_or_http_error_fallback(monkeypatch):
    monkeypatch.setattr(my.sys,"platform","darwin")
    def bad(*a,**kw): raise URLError(ssl.SSLCertVerificationError("cert"))
    monkeypatch.setattr(my,"urlopen",bad)
    monkeypatch.setattr(my,"_system_curl",lambda url,cap:b"<html>Verified OS trust</html>")
    assert my.special_fetch(DR)[1].startswith(b"<html>")
    def denied(*a,**kw):raise HTTPError(DR,403,"Forbidden",{},None)
    monkeypatch.setattr(my,"urlopen",denied)
    with pytest.raises(HTTPError):my.special_fetch(DR)
    monkeypatch.setattr(my,"urlopen",bad)
    monkeypatch.setattr(my.sys,"platform","linux")
    with pytest.raises(URLError):my.special_fetch(DR)
    assert my.special_fetch("https://other.test/path") is None

