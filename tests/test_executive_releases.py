import json
import pytest
from bs4 import BeautifulSoup
from ts_monitor.executive_releases import PK, ID, parse
from ts_monitor.historical_politics import archive_indexed


def soup(s):return BeautifulSoup(s,'html.parser')


def test_pk_index_dated_rows_and_boundaries_not_nav():
    src=soup('''<a href="press_release_detailes.php?pr_id=123">Navigation</a><table>
    <tr><td>December 28, 2026</td><td><a href="press_release_detailes.php?pr_id=7705">Valid title</a></td></tr>
    <tr><td>December 25, 2026</td><td><a href="press_release_detailes.php?pr_id=7704">Second title</a></td></tr>
    </table><form action="press_releaseGetByMonth.php" method="post"><select name="year"><option>2025</option></select></form>''')
    rows=parse(PK,src,False,'2026-12-21','2026-12-27')
    assert [x[0] for x in rows]==['doc','doc','scope_gap']
    assert rows[1][3]=='2026-12-25'
    assert 'month/archive coverage unresolved' in rows[2][2]
    assert archive_indexed(PK)
    assert any(r[0]=='scope_gap' for r in parse(PK,src,False,'2026-12-25','2026-12-27'))
    with pytest.raises(ValueError,match='index_layout_changed'):
        parse(PK,soup('<h1>Unavailable</h1>'),False,'2026-12-21','2026-12-27')


def test_pk_detail_scoped_date_conflict():
    u='https://www.pmo.gov.pk/press_release_detailes.php?pr_id=7704'
    html='''<nav>Not a statement</nav><div id="right-content-header"><div id="right-header-title"><p id="right-header-text">A government release</p></div><div id="right-header-datetime">December 25, 2026</div></div><div id="right-content-body"><p id="r-content-p"><p>A government release</p><p>Official statement contains substantive sentences about a public consultation and safety safeguards.</p></div><footer>Ignore footer</footer>'''
    rows=parse(u,soup(html),True,'2026-12-21','2026-12-27','2026-12-25','A government release')
    assert rows[0][:4]==('body',u,'A government release','2026-12-25')
    assert 'Official statement' in rows[0][4] and 'Ignore footer' not in rows[0][4]
    with pytest.raises(ValueError,match='publication_date_conflict'):
        parse(u,soup(html),True,'2026-12-21','2026-12-27','2026-12-24')


def index(category='news',date='21 Desember 2026',nexturl=None):
    nexturl=nexturl or f'{ID}/en/category/{category}/page/2/'
    return soup(f'<link rel="next" href="{nexturl}"><div class="indeks_left"><article class="card_search"><div class="text"><div class="date">23 Desember 2026</div><a href="{ID}/en/first/"><h2>First</h2></a></div></article><article class="card_peraturan2"><a href="{ID}/en/second/"><h2>Second</h2></a><div class="info fl"><span>Date</span> {date}</div></article></div><a href="{ID}/en/sidebar/">Sidebar</a>')


def test_id_pagination_include_entire_boundary_day_and_mark_latest_gap():
    u=ID+'/en/category/news/'
    rows=parse(u,index(),False,'2026-12-21','2026-12-27')
    assert [r[0] for r in rows]==['doc','doc','scope_gap','page']
    assert rows[-1][1]==u+'page/2/'
    assert [r[0] for r in parse(u,index(),False,'2026-12-22','2026-12-27')]==['doc','doc','scope_gap']
    with pytest.raises(ValueError,match='index_layout_changed'):
        parse(u,index(nexturl='https://elsewhere.invalid/page/2'),False,'2026-12-21','2026-12-27')
    assert 'speech archive' in archive_indexed(ID+'/en/category/speech-transcript/')


def test_id_detail_canonical_and_local_publication_not_modified():
    u=ID+'/en/first/'
    graph=json.dumps({'@graph':[{'@type':'NewsArticle','mainEntityOfPage':{'@id':u},'datePublished':'2026-12-20T20:00:00Z','dateModified':'2026-12-25T20:00:00Z'}]})
    body=f'<link rel="canonical" href="{u}"><script class="yoast-schema-graph">{graph}</script><div class="container_detail"><article><div class="detail"><div class="detail_title"><h1>First</h1><div class="info fl"><span>By</span> Office <span>Date</span> 21 Desember 2026</div></div><div class="detail_text"><div class="reading_text"><p>This is a substantive official description of a new regulatory initiative and implementation policy.</p><div class="detail_tag">Unrelated tag</div></div></div></div></article></div><footer>Ignore footer</footer>'
    rows=parse(u,soup(body),True,'2026-12-21','2026-12-27','2026-12-21')
    assert rows[0][:4]==('body',u,'First','2026-12-21')
    assert 'substantive official' in rows[0][4] and 'Unrelated tag' not in rows[0][4]
    with pytest.raises(ValueError,match='publication_date_conflict'):
        parse(u,soup(body),True,'2026-12-21','2026-12-27','2026-12-25')


def test_au_archive_dispatch_and_local_date():
    from ts_monitor.official_records import parse_page
    from ts_monitor.evidence_sources import Source
    from ts_monitor.executive_releases import AU
    # Timestamp is UTC previous date; official displayed date is Canberra.
    index='''<div class="view-db-media-items"><div class="media-item-container"><h3 class="card-title"><a href="/media/first">First</a></h3><time datetime="2026-12-20T21:00:00Z">Monday 21 December 2026</time></div></div><li class="pager__item--next"><a href="?page=1" rel="next">Next</a></li>'''
    source=Source('au','ministerial_release','PM media',AU)
    rows=list(parse_page(AU,index.encode(),'text/html',source,since='2026-12-21',until='2026-12-27'))
    assert rows[0][:4]==('doc',AU+'/first','First','2026-12-21')
    assert rows[-1][0]=='page'
    article=f'<link rel="canonical" href="{AU}/first"><h1 class="title">First</h1><div class="field--name-field-date"><time datetime="2026-12-20T21:00:00Z">Monday 21 December 2026</time></div><article class="node--type-media-item"><div class="field--name-body">Substantive official statement contains the actual proposal and remarks from named government ministers.</div></article>'
    body=list(parse_page(AU+'/first',article.encode(),'text/html',source,detail=True,listing_published='2026-12-21'))
    assert body[0][3]=='2026-12-21'


def test_th_prd_public_feed_full_bodies_and_missing_window():
    from ts_monitor.official_records import parse_page
    from ts_monitor.evidence_sources import Source
    from ts_monitor.executive_releases import TH_PRD
    html='''<rss version="2.0"><channel><title>Official PRD feed</title><item><title>First</title><link>https://thailand.prd.go.th/en/content/category/detail/id/49/iid/1234</link><pubDate>Mon, 28 Dec 2026 09:00:00 +0700</pubDate><description><![CDATA[<p>Official substantive news body about a government consultation and updates to public safety regulations.</p>]]></description></item><item><title>Older</title><link>https://thailand.prd.go.th/en/content/category/detail/id/49/iid/1233</link><pubDate>Thu, 19 Nov 2026 09:00:00 +0700</pubDate><description><![CDATA[<p>Older substantive release shows the archive crosses the date boundary.</p>]]></description></item></channel></rss>'''
    src=Source('th','ministerial_release','PRD',TH_PRD)
    rows=list(parse_page(TH_PRD,html.encode(),'application/rss+xml',src,since='2026-12-22',until='2026-12-28'))
    assert len(rows)==2 and rows[0][:4]==('body','https://thailand.prd.go.th/en/content/category/detail/id/49/iid/1234','First','2026-12-28')
    assert 'Official substantive news body' in rows[0][4]
    rows=list(parse_page(TH_PRD,html.encode(),'application/rss+xml',src,since='2026-11-01',until='2026-12-29'))
    assert [r[0] for r in rows]==['body','body','scope_gap','scope_gap']
    with pytest.raises(ValueError,match='index_layout_changed'):
        list(parse_page(TH_PRD,b'<html>blocked</html>','text/html',src,since='2026-12-22',until='2026-12-28'))


def test_pid_listing_and_embargo_predecessor_are_explicit():
    from bs4 import BeautifulSoup
    from ts_monitor.executive_releases import pid_listing,pid_detail
    root='https://pid.gov.pk/site/press/'
    target='https://pid.gov.pk/site/press_detail/35441'
    soup=BeautifulSoup(f'<div class="panel-body list-group"><a class="custom-list-group-item" href="{target}">Official statement</a><a class="custom-list-group-item" href="{target}">2026-12-27, 16:47:53</a></div>','html.parser')
    rows=pid_listing(root,soup,'2026-12-21','2026-12-28')
    assert rows[0][0]=='doc' and rows[0][3]=='2026-12-27'
    assert rows[1][0]=='scope_gap'
    detail=BeautifulSoup('<h2 class="photo_h2">Embargoed Not to be published before 27 December 2026.<br>PR No. 392<br>Public statement from minister<br>Islamabad: December 26, 2026</h2><p class="photo_p">A substantive official public statement that is long enough to pass content validation.</p><a class="single_previous" href="https://pid.gov.pk/site/press_detail/35440">Previous</a>','html.parser')
    result=pid_detail(target,detail,'2026-12-21','2026-12-28')
    assert result[0][0]=='body' and result[0][3]=='2026-12-27'
    assert 'dated 2026-12-26' in result[0][4]
    assert any(r[0]=='scope_gap' for r in result)
    assert any(r[0]=='page' and r[1].endswith('/35440') for r in result)
