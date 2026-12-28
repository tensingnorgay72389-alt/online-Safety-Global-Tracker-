from bs4 import BeautifulSoup
import pytest
from ts_monitor.np_public_news import ROOT, listing, detail, key, page_url

BASE=ROOT+"/categories/nation"
ARTICLE=ROOT+"/news/12345"

def card(day="Mon, 28 December 2026", href=ARTICLE):
    return f'<div class="blog-box-layout11"><ul class="entry-meta"><li><i class="fa-calendar-alt"></i>{day}</li></ul><h2 class="item-title"><a href="{href}">Published heading</a></h2><p>Teaser only</p></div>'
def soup(html):return BeautifulSoup(html,"html.parser")
def archive(html):return soup('<div id="scrolling-pagination">'+html+'</div>')

def test_archive_page_and_explicit_dates():
    assert key(page_url(BASE,2))==(BASE,2)
    rows=listing(BASE,archive(card()),"2026-12-21")
    assert rows==[("doc",ARTICLE,"Published heading","2026-12-28",""),("page",BASE+"?page=2","","","")]
    assert listing(BASE,archive(card("Sun, 20 December 2026")),"2026-12-21")==[("doc",ARTICLE,"Published heading","2026-12-20","")]
    assert listing(BASE,archive(""),"2026-12-21")[0][0]=="scope_gap"
    with pytest.raises(ValueError,match="index_layout_changed"):
        listing(BASE,archive(card()+card()),"2026-12-21")

def test_actual_article_requires_body_date_consistency():
    h='<h1 class="single-top-title">Published heading</h1><div class="rising-single-box-one"><div class="blog-details meta"><span><i class="fa-calendar-alt"></i>Mon, 28 December 2026</span></div><div class="blog-details"><p>'+('Synthetic article reporting narrative. '*4)+'</p></div></div>'
    row=detail(ARTICLE,soup(h),"2026-12-28")[0]
    assert row[0]=="body" and "not original PMO" in row[4]
    with pytest.raises(ValueError,match="publication_date_conflict"):
        detail(ARTICLE,soup(h),"2026-12-27")
    with pytest.raises(ValueError,match="index_layout_changed"):
        detail(ARTICLE,soup('<h1 class="single-top-title">Heading</h1>'))
