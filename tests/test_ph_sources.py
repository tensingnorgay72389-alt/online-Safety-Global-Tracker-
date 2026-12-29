import pytest
from bs4 import BeautifulSoup
from types import SimpleNamespace
from ts_monitor import official_records as records
from ts_monitor.ph_sources import pids_list,pids_detail,journal_header,journal_page_dates
from ts_monitor.evidence_sources import Source
from ts_monitor.segments import parse

INDEX="https://pids.gov.ph/content/public/search-contenttype?contenttype=news&category=press-releases"
DETAIL="https://pids.gov.ph/details/news/press-releases/child-safety"
HOUSE="https://docs.congress.hrep.online/legisdocs/journals_20/J14-2RS-20261123.pdf"
SENATE="https://senate.gov.ph/legacy/lis_bills/5086646727%21.pdf"

def test_pids_listing_no_topic_filter_or_false_boundary():
    html='''<div class="card-content"><div class=card-title><a href="/details/news/press-releases/child-safety">Child Safety</a></div><div class=card-date>Dec 21, 2026</div></div>
    <div class="card-content"><div class=card-title><a href="/details/news/press-releases/other">Other topic</a></div><div class=card-date>Dec 09, 2026</div></div>
    <ul class=pagination><li class=next><a href="/content/public/search-contenttype?contenttype=news&category=press-releases&page=2&per-page=15">Next</a></li></ul>'''
    soup=lambda h:BeautifulSoup(h,"html.parser")
    r=pids_list(INDEX,soup(html),"2026-12-20")
    assert [o[3] for o in r]==["2026-12-21","2026-12-09"]
    assert len(pids_list(INDEX,soup(html),"2026-12-01"))==3
    assert pids_list(INDEX,soup(html.replace("Dec 09, 2026","")),"2026-12-20")[-1][0]=="page"
    with pytest.raises(ValueError):
        pids_list(INDEX,soup(html.replace("&page=2","&page=8")),"2026-12-01")

def test_pids_detail_uses_date_published_not_body_or_related_news():
    html='<h1 class=page-title>Child safety</h1><div class=container-content>'+('Policy detail ' * 10)+'event was November 24, 2026</div><div class=sidebar-links><label>Date Published</label><div>Dec 01, 2026</div></div>'
    assert pids_detail(DETAIL,BeautifulSoup(html,"html.parser"))[0][3]=="2026-12-01"
    assert list(records.parse_page(DETAIL,html.encode(),"text/html",Source("ph","research","PIDS",DETAIL),detail=True))[0][3]=="2026-12-01"
    with pytest.raises(ValueError):
        pids_detail(DETAIL,BeautifulSoup(html.replace("Dec 01, 2026",""),"html.parser"))

def test_journal_sitting_scope_and_page_dates():
    h="[page 1]\nJournal of the House of Representatives\nMonday to Wednesday, November 23 to 25, 2026 JOURNAL NO. 14\nCALL TO ORDER\n[page 2]\nJOURNAL NO. 14 Monday to Wednesday, November 23 to 25, 2026 20th Congress Monday, November 23, 2026\nBody\n[page 3]\nWednesday, November 25, 2026\nBody"
    assert journal_header(HOUSE,h)[1]=="2026-11-25"
    assert "posting date unverified" in journal_header(HOUSE,h)[0]
    assert journal_page_dates(HOUSE,h)=={"1":"2026-11-23","2":"2026-11-23","3":"2026-11-25"}
    assert journal_header(HOUSE.replace("20261123","20261124"),h)==("","")
    senate="[page 1]\nJOURNAL Session no. 16 Monday & Tuesday 7 & 8 September 2026\n[page 2]\nPrepared by Journal Service\n[page 3]\nSESSION NO. 16 Monday and Tuesday, September 7 & 8, 2026\nCALL TO ORDER\n[page 4]\nMONDAY, SEPTEMBER 7, 2026\nBody\n[page 5]\nTUESDAY, SEPTEMBER 8, 2026\nBody"
    assert journal_header(SENATE,senate)[1]=="2026-09-08"
    assert journal_page_dates(SENATE,senate)=={"1":"","2":"","3":"2026-09-07","4":"2026-09-07","5":"2026-09-08"}

def test_ph_legacy_control_glyphs_ocr(monkeypatch):
    pages=[SimpleNamespace(extract_text=lambda:"Normal English text for the full page."),
           SimpleNamespace(extract_text=lambda:"corrupted\x03\x0f\x13\x11 text " * 20)]
    monkeypatch.setattr(records,"PdfReader",lambda _:SimpleNamespace(pages=pages))
    monkeypatch.setattr(records,"ocr_languages",lambda:{"eng"})
    monkeypatch.setattr(records.subprocess,"check_output",lambda *a,**k:b"Recovered text from page")
    text=records.pdf_text(b"%PDF","ph")
    assert "[page 1]\nNormal English" in text and "[page 2]\n[OCR] Recovered" in text


def test_lawphil_mirror_staleness_and_calendar_rollover():
    from ts_monitor.ph_sources import lawphil_list,lawphil_windows,lawphil_detail
    index="https://lawphil.net/executive/execord/eo2026/eo2026.html"
    html='<tr class=xy><td><a xref="eo_124_2026.html">Executive Order No. 124</a><br>September 8, 2026</td><td>Education programme</td><td><a href="eo_124_2026.pdf">PDF</a></td></tr>'
    rows=lawphil_list(index,BeautifulSoup(html,"html.parser"),"2026-12-20")
    assert rows[0][1].endswith("eo_124_2026.pdf") and rows[0][3]=="2026-09-08"
    assert rows[-1][0]=="scope_gap" and rows[-1][3]=="2026-12-20"
    assert lawphil_windows(index,"2026-12-28","2027-01-04")==["https://lawphil.net/executive/execord/eo2027/eo2027.html",index]
    detail="https://lawphil.net/executive/execord/eo2026/eo_131_2026.html"
    r=lawphil_detail(detail,BeautifulSoup("<blockquote>[ EXECUTIVE ORDER NO. 131, November 12, 2026 ] AI governance.</blockquote>","html.parser"))
    assert r[0][3]=="2026-11-12"

def test_npc_native_list_staleness_and_pagination():
    from ts_monitor.ph_sources import npc_listing
    root="https://privacy.gov.ph/category/press-statement/"
    html='<ul><li><h2><a rel="bookmark" href="/child-safety/">Child safety</a></h2><time datetime="2026-11-06">November 6, 2026</time></li></ul><a href="/category/press-statement/page/2/">Next »</a>'
    rows=npc_listing(root,BeautifulSoup(html,"html.parser"),"2026-12-22")
    assert rows[0][3]=="2026-11-06" and rows[-1][0]=="scope_gap"
    rows=npc_listing(root,BeautifulSoup(html,"html.parser"),"2026-09-01")
    assert rows[-1][0]=="page" and rows[-1][1].endswith("/page/2/")
    with pytest.raises(ValueError):
        npc_listing(root,BeautifulSoup(html.replace("page/2","page/7"),"html.parser"),"2026-09-01")

def test_npc_detail_printed_publication_not_malformed_datetime_or_edit():
    from ts_monitor.ph_sources import npc_detail
    url="https://privacy.gov.ph/child-safety/"
    html='<div class="singlepage"><div class="content"><h2 class="heading">Child safety</h2><p class="news_date"><time datetime="2026-Sep-Wed">September 23, 2026 10:07 AM Last Edit: December 11th, 2026</time></p><p>'+ "Child privacy safeguards "*9 +'</p></div></div>'
    row=npc_detail(url,BeautifulSoup(html,"html.parser"))[0]
    assert row[3]=="2026-09-23" and row[2]=="Child safety" and "Last Edit" not in row[4]
    assert list(records.parse_page(url,html.encode(),"text/html",Source("ph","regulator_newsroom","NPC",url),detail=True))[0][3]=="2026-09-23"
    with pytest.raises(ValueError):
        npc_detail(url,BeautifulSoup(html.replace("September 23, 2026",""),"html.parser"))
