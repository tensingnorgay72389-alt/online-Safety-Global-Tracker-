from bs4 import BeautifulSoup
import pytest
from ts_monitor.tr_parliament import index,detail
from ts_monitor.evidence_sources import Source
from ts_monitor.official_records import parse_page

BASE="https://www.uab.gov.tr/haberler"
def soup(s):return BeautifulSoup(s,"html.parser")
def cards(entries,nextpage=2):
    html='<div class="last-one-news"><a href="/haberler/featured/"><div class="date">28 Aralık 2026</div></a></div><div class="news-list">'
    for slug,title,stamp in entries:
        html+=f'<div class="news-box"><a href="/haberler/{slug}/"><div class="title">{title}</div><div class="date">{stamp}</div></a></div>'
    html+='</div><div class="pagination"><a href="/haberler/?page=136">136</a>'
    if nextpage:html+=f'<a title="İleri" href="/haberler/?page={nextpage}">İleri</a>'
    return html+'</div>'

def test_exact_cutoff_and_native_dates_through_dispatch():
    html=cards([("first","First","24 Aralık 2026"),("second","Second","22 Aralık 2026")])
    r=list(parse_page(BASE,html.encode(),"text/html",Source("tr","ministerial_release","UAB",BASE),since="2026-12-22",until="2026-12-28"))
    assert [x[0] for x in r]==["doc","doc","page"]
    assert r[0][3]=="2026-12-24"
    assert r[-1][1]==BASE+"/?page=2"
    assert not any("featured" in x[1] for x in r)

def test_proven_cutoff_stops_and_no_far_page():
    r=index(BASE+"/?page=2",soup(cards([("oldfirst","Old","16 Aralık 2026"),("oldlast","Old","07 Aralık 2026")],3)),"2026-12-22","2026-12-28")
    assert [x[0] for x in r]==["metadata","metadata"]

def test_missing_date_and_nonchronological_not_false_completion():
    r=index(BASE,soup(cards([("a","A","17 Aralık 2026"),("b","B",""),("c","C","24 Aralık 2026")])),"2026-12-22","2026-12-28")
    assert {x[0] for x in r}=={"metadata","undated","doc","page","scope_gap"}

def test_future_entries_do_not_stop_historical_page_navigation():
    r=index(BASE,soup(cards([("a","A","24 Aralık 2026")])),"2025-11-20","2025-11-30")
    assert [x[0] for x in r]==["metadata","page"]

def test_no_next_before_cutoff_marks_gap():
    r=index(BASE,soup(cards([("a","A","24 Aralık 2026")],None)),"2026-12-22","2026-12-28")
    assert [x[0] for x in r]==["doc","scope_gap"]

def test_no_unlisted_or_cross_origin_navigation():
    html=cards([("a","A","24 Aralık 2026")],3)
    with pytest.raises(ValueError,match="index_layout_changed"):index(BASE,soup(html),"2026-12-22","2026-12-28")
    assert index("https://example.com/haberler",soup(html),"2026-12-22","2026-12-28") is None

def test_duplicate_conflicting_date_rejected():
    html=cards([("a","A","24 Aralık 2026"),("a","A","23 Aralık 2026")])
    with pytest.raises(ValueError,match="publication_date_conflict"):index(BASE,soup(html),"2026-12-22","2026-12-28")

def test_detail_source_title_date_not_nav_and_conflict():
    html='<div class="text-content">Navigation text outside news.</div><div class="text-content"><div class="date">28 Kasım 2025</div><h1>Child safety statement</h1><p>'+('Actual ministerial statement. '*10)+'</p></div>'
    r=detail(BASE+"/child-statement/",soup(html),"Index title","2025-11-28")
    assert r[0][0]=="body" and r[0][3]=="2025-11-28"
    assert r[0][2].endswith("Child safety statement")
    assert "Navigation" not in r[0][4]
    with pytest.raises(ValueError,match="publication_date_conflict"):detail(BASE+"/child-statement/",soup(html),"Index title","2025-11-29")
    with pytest.raises(ValueError,match="index_layout_changed"):detail(BASE+"/child-statement/",soup("<p>Shell</p>"),"","")

def test_index_layout_change_and_last_page_boundary():
    with pytest.raises(ValueError,match="index_layout_changed"):index(BASE,soup("<p>Shell</p>"),"2026-12-22","2026-12-28")
