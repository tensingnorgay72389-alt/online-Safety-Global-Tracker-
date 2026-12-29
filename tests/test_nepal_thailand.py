"""Offline public-layout checks and synthetic parliamentary language controls."""
from datetime import datetime, timezone
import time

import pytest

from ts_monitor import archive, weekly, structural_intake as intake
from ts_monitor.evidence_sources import Source, registry
from ts_monitor.game_policy import classify
from ts_monitor.official_records import parse_page, thai_date
from ts_monitor.weekly_markets import MARKETS, WEEKLY_OFFICIAL_MARKET_IDS

RUN = datetime(2026, 12, 28, 1, tzinfo=timezone.utc)


def test_scope():
    assert {'np','th','au','tr'} <= MARKETS and len(MARKETS)==23
    assert len(WEEKLY_OFFICIAL_MARKET_IDS)==74
    for m in ('np','th'):
        rows = [x for x in registry() if x.market==m]
        kinds = {x.kind for x in rows}
        assert {'questions','debates','committee','consultation','ministerial_release'} <= kinds
        assert all(intake.scoped_plan()[x.id] == x for x in rows)


@pytest.mark.parametrize('market,speech,expected',[
    ('np','मन्त्रीले भिडियो गेम उद्योगको विकास नीति प्रस्तुत गर्नुभयो',True),
    ('np','अनलाइन गेममा लुट बक्स र उपभोक्ता संरक्षण',True),
    ('th','รัฐมนตรีส่งเสริมอุตสาหกรรมเกมและผู้พัฒนาเกมไทย',True),
    ('th','ร่างกฎหมายเกมออนไลน์ กล่องสุ่มและการซื้อในเกม',True),
    ('np','अनलाइन गेम जुवा क्यासिनो',False),
    ('th','คาสิโนและการพนันออนไลน์ เกมออนไลน์',False),
    ('th','ผลการแข่งขันฟุตบอล',False)])
def test_broad_before_priority(tmp_path,market,speech,expected):
    src=Source(market,'ministerial_release','Ministry','https://example.org/meeting')
    db=intake.connect(tmp_path/'segments')
    raw=('<meta charset="utf-8"><p>'+speech+'</p><p>Other business</p>').encode()
    intake.ingest(db,src,raw,'html',dict(topic='Business', date='2026-12-22'),mode='weekly',cutoff=RUN)
    assert db.execute('select count(*) from segments').fetchone()[0]==2
    item,other=intake.latest(db,'weekly')
    assert (item['priority']==3)==expected
    assert not other['game_topics']
    assert bool(classify(speech,official_action=True))==expected


@pytest.mark.parametrize('market,sentence',[('np','मन्त्रीले अनलाइन गेम नीति'),('th','แถลงนโยบายอุตสาหกรรมเกมไทย')])
def test_weekly_priority(tmp_path,market,sentence):
    src=Source(market,'questions','Chamber','https://example.org/q')
    path=tmp_path/'archive'
    db=archive.connect(path)
    def fixture(url):
        html='<meta charset="utf-8"><meta name="date" content="2026-12-21"><article>'+sentence*10+'</article>'
        return url,html.encode(),'text/html'
    archive.collect_source(src,time.monotonic()+2,path,fixture,cutoff=RUN)
    item,=weekly.pending(db,set())
    assert item['market']==market and item['priority']==3


def listings(url,html):
    source=Source('np' if '.np/' in url else 'th','consultation','Agency',url)
    return list(parse_page(url,('<meta charset="utf-8">'+html).encode(),'text/html',source,since='2026-12-21'))


def test_nta_published_column_only():
    rows=listings('https://nta.gov.np/page/consultations','''<table><tr><td>1</td><td>2083/84</td>
    <td>Draft</td><td>2026-08-19</td><td>2026-09-02</td><td><a href="/uploads/d.pdf"></a></td></tr></table>''')
    assert rows==[('doc','https://nta.gov.np/uploads/d.pdf','Draft','2026-08-19','')]
    assert archive.publication(rows[0][3],RUN)[1]=='older'


def test_moic_no_invented_date():
    rows=listings('https://moic.gov.np/category/243/','''<div class="category-1-grid"><div class="grid__card"><h3 class="card__title">
      <a href="/content/13259/draft/">मस्यौदा</a></h3>८ पुष, २०८३</div></div>
      <div class="pagination"><a href="?page=2">२</a><a href="https://example.org/?page=2">2</a></div>''')
    assert [x[0] for x in rows]==['metadata','undated','page','scope_gap']
    assert rows[0][3]=='' and rows[2][1]=='https://moic.gov.np/category/243/?page=2'


def test_section77_and_mdes():
    assert thai_date('๓๑/๑๒/๒๕๖๙')=='2026-12-31'
    assert not thai_date('31/02/2569')
    assert not thai_date('2569')
    entry,=listings('https://www.parliament.go.th/section77/','''<a href="survey_detail.php?id=661">
    <h1>ร่างพระราชบัญญัติ</h1>รับฟังตั้งแต่ วันที่ 21 ธันวาคม 2569 ถึงวันที่ 4 มกราคม 2570</a>''')
    assert entry[3]=='2026-12-21'
    url='https://www.mdes.go.th/news/119'
    rows=listings(url,'''<div class="card-news"><div class="card-title-news">
    <a href="/news/detail/1">ข่าว</a></div><div class="date-news">25/12/2569</div></div>
    <a href="?page=2">2</a><a href="?page=114">114</a>''')
    assert len(rows)==2 and rows[0][3]=='2026-12-25' and rows[1][1]==url+'?page=2'
    with pytest.raises(ValueError,match='javascript_required'):
        listings('https://www.parliament.go.th/view/1/agenda/TH-TH',
                 '<div class="tabnewsdata"><div class="imageload"></div></div>')


def test_consultation_open_close_separate(tmp_path):
    source=Source('th','consultation','House','https://www.parliament.go.th/section77/survey_detail.php?id=661')
    body=('<meta charset="utf-8"><main><div class="title">ร่างพระราชบัญญัติ</div>'
          '<p>รับฟังตั้งแต่วันที่ 21 ธันวาคม 2569 ถึงวันที่ 4 มกราคม 2570</p>'
          '<p>ร่างพระราชบัญญัติแก้ไขเพิ่มเติมประมวลกฎหมายอาญา</p></main>').encode()
    db=intake.connect(tmp_path/'local')
    intake.ingest(db,source,body,'index',dict(detail_page=True),mode='weekly',cutoff=RUN)
    item,=intake.latest(db,'weekly')
    assert (item['date'],item['deadline'])==('2026-12-21','2027-01-04')
    assert not item['alert']


def test_news_leads_local_names(monkeypatch,tmp_path):
    db=archive.connect(tmp_path/'news')
    monkeypatch.setattr(weekly,'RUN_AT',RUN)
    monkeypatch.setattr(weekly,'fetch_gnews',lambda **kw:[
        {'title':name,'description':'Public consultation','publishedAt':'2026-12-25T01:00:00Z',
         'url':'https://example.org/'+code,'source':{'name':'Example'}}
        for name,code in [('नेपाल','np'),('ประเทศไทย','th')]])
    weekly.news(db)
    assert {x['market'] for x in weekly.pending(db,set())}=={'np','th'}


def test_game_connected_gambling_keeps_game_scope():
    assert 'paid random rewards' in classify('กำกับดูแลกล่องสุ่มในวิดีโอเกมและการพนันออนไลน์',official_action=True)
    assert 'paid random rewards' in classify('भिडियो गेम लुट बक्स जुवा नियमन',official_action=True)


def test_ministry_time_and_related_cards():
    from ts_monitor.official_records import ministry_date
    html = """<div class="category-1-grid"><div class="grid__card"><h3 class="card__title"><a href="/content/13258/notice">Consult</a></h3>
    <div class="post__meta"><div class="post__date">८ पुष, २०८३</div></div></div></div>"""
    url = "https://moic.gov.np/category/243/"
    related = '<div class="detail__related-news">'+html.replace("13258","12345")+'</div>'
    assert [(row[1],row[3]) for row in listings(url,html+related) if row[0]=="doc"]==[(url.split("category")[0]+"content/13258/notice","2026-12-23")]
    assert ministry_date("२९ मंसिर, २०८३")=="2026-12-15"
    assert ministry_date("१ पुष, २०८३")=="2026-12-16"
    assert ministry_date("३० पुष, २०८३")=="2027-01-14"
    for unknown in ("३० मंसिर, २०८३","८ पुष, २०८४","१७ फागुन, २०८३","deadline ८ पुष, २०८३"):
        assert not ministry_date(unknown)


def test_attachment_is_only_a_validated_lead():
    from bs4 import BeautifulSoup
    from ts_monitor.official_records import ministry_attachment
    url = "https://giwmscdnone.gov.np/media/pdf_upload/draft%20paper.pdf"
    def lead(link):
        return ministry_attachment(BeautifulSoup(f"<script>var pdf = '{link}';</script>","html.parser"))
    assert lead(url)==url
    assert not lead(url.replace(".np/",".np.invalid/"))
    assert not lead(url.replace("draft","%2e%2e%2f"))


def test_senate_links_dates_and_next():
    root = "https://www.senate.go.th"
    url = root + "/view/419/commission-news/TH-TH/"
    detail = root + "/view/419/news-details/ข่าวสารคณะกรรมาธิการ/238/TH-TH"
    html = f"""<li class="list-news"><a href="javascript:;" onclick="javascript:addclick_new('{detail}','238','','419');">Meeting</a>
      <p><em class="fa-calendar"></em>วันที่ 17 ธันวาคม 2569 4</p></li>"""
    page = root + "/news_module/loaddata/42/419/1?catid=2&page42=2"
    assert listings(url, '<div id="myDataContent42">'+html+html.replace(root,"https://bad.invalid")+
                    '</div><a href="/?&page42=2">2</a>')==[("doc",detail,"Meeting","2026-12-17",""),("page",page,"","","")]
    assert listings(page,html)[0][1]==detail
    with pytest.raises(ValueError):
        listings(page,html.replace("'238'","'123'"))
    body = b'<div class="blog_wrap single_wrap"><div class="title"><h3>Report</h3></div><div class="post_meta"><span><i class="fa-calendar"></i>17/12/2569</span></div>Text</div><a href="/privacy.pdf">Policy</a>'
    row,=parse_page(detail,body,'text/html',Source('th','committee','Senate',url),detail=True)
    assert row[3]=='2026-12-17' and 'Policy' not in row[4]


def test_digital_parliament_calendar_api_and_bill_separation():
    import json
    host = "https://digital.parliament.gov.np"
    link = host + "/baithak-detail/09358eb9-feb4-42b0-a271-3f0f2853d3b5"
    html = f"""<div class="cal-sep-v2">पुष २०८३</div><a class="cal-row-v2" href="{link}">
    <span class="cal-row-v2__badge-day">८</span><div class="cal-row-v2__name">House</div></a>"""
    first, page = listings(host+'/baithak',html+'<button id="baithakLoadMoreBtn" data-next-page="2"></button>')
    assert first[3]=='2026-12-23'
    src=Source('np','debates','Parliament',host+'/baithak')
    def replay(n):
        return list(parse_page(page[1],json.dumps(dict(html=html,hasMore=True,nextPage=n)).encode(),'application/json',src))
    assert replay(3)[-1][1].endswith('?page=3')
    with pytest.raises(ValueError):
        replay(2)
    bill = link.replace('baithak-detail','bills')
    with pytest.raises(ValueError):
        listings(host+'/bills',f'<a class="bills-demo-card" href="{bill}">Bill २०८३ पुष ८</a>')
    registered = listings(host+'/bills',f'<a class="bills-demo-card" href="{bill}"><h2 class="bills-demo-card-title">Bill</h2><dl><dt>दर्ता मिति</dt><dd>२०८३ पुष ८ गते</dd></dl></a>')
    assert registered[0][3]=='2026-12-23' and registered[1][3]==''

@pytest.mark.parametrize("category", ("119", "3"))
def test_mdes_bare_domain_follows_current_news(category):
    url=f"https://mdes.go.th/news/{category}"
    rows=listings(url,'''<div class="card-news"><div class="card-title-news">
    <a href="/news/detail/11774">เกม</a></div><div class="date-news">25/12/2569</div></div>
    <a href="?page=2">2</a><a href="?page=115">115</a>''')
    assert [r[0] for r in rows]==["doc", "page"]
    assert rows[0][1]=="https://mdes.go.th/news/detail/11774"
    assert rows[0][3]=="2026-12-25" and rows[1][1]==url+"?page=2"
