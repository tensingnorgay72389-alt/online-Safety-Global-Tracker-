import pytest
from ts_monitor.ec_digital_news import parse, SEED

def test_pinned_dates_and_no_query_pagination():
    def card(slug, stamp):
        return f'<article><div class="ecl-content-block"><div class="ecl-content-block__primary-meta-item">News article</div><div class="ecl-content-block__primary-meta-item">{stamp}</div><h2 class="ecl-content-block__title"><a href="/en/news/{slug}">{slug}</a></h2></div></article>'
    data = ('<main>'+card('old-pinned','02 December 2026')+card('new','23 December 2026')+card('another','18 December 2026')+'<a href="?page=1">Next</a></main>').encode()
    rows = parse(SEED,data,"2026-12-20","2026-12-28")
    assert rows[0] == ("doc",SEED+"/new","new","2026-12-23","")
    assert rows[1][0]=="scope_gap" and len(rows)==2
    assert parse(SEED+"?page=1",data) is None

def test_article_publication_not_meeting_or_update_date():
    data=b'<h1 class="ecl-page-header__title">Sample</h1><ul><li class="ecl-page-header__meta-item">NEWS ARTICLE</li><li class="ecl-page-header__meta-item">Publication 18 December 2026</li></ul><main><article><div class="cnt-teaser">Teaser</div><div class="cnt-main-body">Meeting 17 December '+b'body '*40+b'</div><div>Last update 19 December 2026</div></article></main>'
    row=parse(SEED+"/sample",data,listing_published="2026-12-18")[0]
    assert row[3]=="2026-12-18" and "Meeting 17 December" in row[4] and "Last update" not in row[4]
    with pytest.raises(ValueError):parse(SEED+"/sample",data,listing_published="2026-12-17")
    with pytest.raises(ValueError):parse(SEED,b'<html>empty</html>')
