import json
import pytest
from bs4 import BeautifulSoup
from ts_monitor.ae_kh_la import listing,detail,uae_windows,uae_public_records,uae_list_key


def b(s):
    return BeautifulSoup(s,"html.parser")


def test_uae_annual_register_all_years_and_safe_pagination():
    root="https://uaelegislation.gov.ae/en/legislations"
    assert uae_windows(root,"2026-12-28","2027-01-04")==[root+"?year=2027&page=1",root+"?year=2026&page=1"]
    u=root+"?year=2026&page=1"
    payload={"year":2026,"page":1,"pages":2,"total":2,"records":[{"url":root+"/4506","title":"Child access regulation"}]}
    rows=uae_public_records(u,json.dumps(payload).encode())
    assert rows[0][:4]==("doc",root+"/4506","Child access regulation","")
    assert rows[-1][1]==root+"?year=2026&page=2"
    assert uae_list_key(u+"&_token=unsafe") is None
    payload["records"][0]["url"]="https://example.com/en/legislations/4506"
    with pytest.raises(ValueError,match="index_layout_changed"):
        uae_public_records(u,json.dumps(payload).encode())


def test_uae_gazette_metadata_not_issued_date():
    u="https://uaelegislation.gov.ae/en/legislations/4506"
    html='<h2>Law</h2><div class="content_"><div class="name_">Issued Date</div><h4>17 Jun 2026</h4></div><div class="content_"><div class="name_">Official Gazette Date</div><h4>29 Jun 2026</h4></div><div class="content_"><div class="name_">Effective Date</div><h4>30 Jun 2026</h4></div><a href="'+u+'/download">EN</a>'
    rows=detail(u,b(html))
    assert rows[0][3]=="2026-06-29" and "30 Jun 2026" in rows[0][4]
    assert rows[1][:4]==("doc",u+"/download","Law · signed legislative text","2026-06-29")


def test_nma_limited_news_marks_client_rendered_archive_unresolved():
    root="https://www.nma.gov.ae/en/media-hub/news"
    tail="/en/media/news/24/12/2026/event-rules"
    html='<main><ul data-icms-list-content><li><div><span>Thursday, 24 December 2026</span><h3><a href="en/media/news/24/12/2026/event-rules">Rules</a></h3></div></li></ul><ul data-icms-list-content></ul></main>'
    rows=listing(root,b(html),"2026-12-20")
    assert rows[0][1]=="https://www.nma.gov.ae"+tail
    assert rows[0][3]=="2026-12-24" and rows[1][0]=="undated"
    article='<main><div><h1>Rules</h1><div class="text-secondary-600">Thursday, 24 December 2026</div><div class="col-span-2"><div class="mt-5"><p>Child consent.</p></div></div></div></main>'
    row,=detail(rows[0][1],b(article))
    assert row[3]=="2026-12-24" and row[4]=="Child consent."


def test_akp_publication_separate_from_news_dateline():
    root="https://akp.gov.kh/index.php/post/category/7"
    html='<article class="news-card"><div class="news-card-body"><h3><a href="/index.php/post/detail/123">Test</a></h3><p>AKP Phnom Penh, December 24, 2026 — Test</p></div></article><a href="?page=2">Next</a>'
    rows=listing(root,b(html),"2026-12-20")
    assert rows[0][3]=="2026-12-24" and rows[1][1]==root+"?page=2"
    article='<meta property="article:published_time" content="2026-12-25T01:30:00+07:00"><h1 class="article-title">Test</h1><div class="article-body"><p>Actual news.</p></div>'
    row,=detail(rows[0][1],b(article))
    assert row[3]=="2026-12-25" and row[4]=="Actual news."


def test_kpl_explicit_paging_and_date_formats():
    root="https://kpl.gov.la/En/News.aspx?cat=9&page=1"
    html='<script>var total = 20; var catID = "9"; var pageIndex = 1; var pageSize = 10; var hrefTextPrefix = "news.aspx?cat=";</script><ul class="news-story"><li><h3><a href="detail.aspx?id=112">Test</a></h3><p class="uk-text-muted">12/24/2026 8:42 AM</p></li></ul>'
    rows=listing(root,b(html),"2026-12-20")
    assert rows[0][3]=="2026-12-24" and rows[1][1].endswith("cat=9&page=2")
    row,=detail(rows[0][1],b('<div class="post-top-entry"><h1>Test</h1><span class="post-time">24/12/2026 9:00</span></div><div class="post-ct-entry">Article</div>'))
    assert row[3]=="2026-12-24"
    with pytest.raises(ValueError,match="index_layout_changed"):
        listing(root.replace("cat=9","cat=10"),b(html),None)


def test_lao_trade_portal_creation_not_legal_issue_date():
    root="https://www.laotradeportal.gov.la/en-gb/legal-document/index"
    rows=listing(root,b('<table id="datatable_search_legal"><tbody><tr><td>1</td><td><a href="/en-gb/site/display/123">Law</a></td><td>Law</td><td>Agency</td><td>Assembly</td><td>2025-06-25</td><td>2026-12-21</td></tr></tbody></table>'),"2026-12-20")
    assert rows[0][3]=="2026-12-21" and "issue date 2025-06-25" in rows[0][2]
    rs=detail(rows[0][1],b('<title>Law</title><table class="table"><tbody><tr><td><a href="/upload/files/law.pdf">Signed document</a></td></tr></tbody></table>'),rows[0][2])
    assert rs[1][3]=="2026-12-21" and "not official publication" in rs[0][4]
