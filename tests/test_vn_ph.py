import gzip
import pytest
from ts_monitor.game_policy import classify,CUES
from ts_monitor.official_records import parse_page
from ts_monitor.evidence_sources import Source


def parse(url,doc,detail=False):
    return list(parse_page(url,gzip.compress(('<meta charset=utf-8>'+doc).encode()),'text/html',
                           Source('vn','consultation','Test',url),detail=detail))


def test_compression_and_original_date():
    row,=parse('https://game.gov.vn/tin-tuc/sample','''<meta property="article:modified_time" content="2026-12-27">
    <meta property="article:published_time" content="2026-05-02">
    <article><h1>G1</h1><p>04/11/2022</p></article>''',True)
    assert row[3]=='2026-05-02' and '2022' in row[4]


def test_ministry_feedback_not_draft():
    row,=parse('https://mst.gov.vn/van-ban-phap-luat/y-kien-nguoi-dan.htm','''
    <div class="box-lyk"><div class="row"><div class="nd"><p class="name">Bản tổng hợp góp ý Dự thảo</p>
    <p class="time">22/12/2026 - 22/01/2027</p></div>
    <div class="view"><a href="/van-ban-phap-luat/du-thao/1.htm">Details</a></div></div></div>''')
    assert row[3]==''


def test_challenge_and_blank():
    with pytest.raises(ValueError,match="interstitial"):
        parse("https://quochoi.vn/",'<script>document.cookie="example"</script>')
    with pytest.raises(ValueError,match="index_layout_changed"):
        parse("https://privacy.gov.ph/news-2/",'<a href="/news-2/page/2/">2</a>')


@pytest.mark.parametrize('text,topic',[
 ('Vật phẩm ngẫu nhiên trong trò chơi điện tử','paid random rewards'),
 ('Thời gian chơi game','playtime and curfews'),
 ('Pagbili sa loob ng video game','microtransactions and monetisation'),
 ('Phát triển thể thao điện tử','esports'),
 ('Xử phạt công ty phát hành game G1','enforcement review'),
 ('Cấp phép trò chơi điện tử','licensing')])
def test_priority(text,topic):
    assert topic in classify(text,official_action=True)
    assert not any(cue.search('') for cue in CUES.values())


@pytest.mark.parametrize('text',['Kết quả bóng đá','Cá cược bóng đá','Sòng bạc trực tuyến','Sugal sa casino','Resulta ng laro ng basketball'])
def test_noise(text):
    assert not classify(text,official_action=True)

def test_gazette_uses_publication_date_and_official_file():
    root='https://congbao.chinhphu.vn/cong-bao.htm'
    index='''<a href="/cong-bao/cong-bao-x.htm">Công báo số 661 ngày 26/12/2026</a>
       <a href="/cong-bao/cong-bao-y.htm">Công báo số 659-VBHN ngày 25/12/2026</a>
       <div class="page__pagination" data-pagging="/cong-bao/trang-{0}.htm"></div>'''
    rows=list(parse_page(root,index.encode(),'text/html',Source('vn','gazette','Gazette',root),False,since='2026-12-19'))
    assert [(x[0],x[3]) for x in rows]==[("page","2026-12-26"),("page","2026-12-25"),("page","")]
    assert rows[-1][1].endswith('/cong-bao/trang-2.htm')
    issue=rows[0][1]
    row,=parse(issue,'''<title>Công báo số 661 ngày 26/12/2026</title>
       <a class="linkvb" href="/van-ban/law/72075.htm">Law</a>
       <a href="/van-ban/unrelated/999.htm">Navigation</a>''')
    assert row[1].endswith('/law/72075.htm') and row[3]=='2026-12-26'
    body='''<div class="box-section--main"><span class="text">Ban hành: 01/12/2026 <span>- Hiệu lực: 01/03/2027</span></span>
       <h1 class="title">Law</h1><a class="itemtep active" data-href="https://congbaocdn.chinhphu.vn/a.pdf" data-tepid="72075" title="Công báo số 661 ngày 2026-12-26">661</a></div>'''
    rows=parse(row[1],body,True)
    assert [(x[0],x[3]) for x in rows]==[("body","2026-12-26"),("doc","2026-12-26")]
    assert rows[1][1]=='https://congbaocdn.chinhphu.vn/a.pdf'
    assert '01/03/2027' in rows[0][4]
    with pytest.raises(ValueError,match='index_layout_changed'):
        parse(row[1],body.replace('congbaocdn.chinhphu.vn','evil.test'),True)

def test_vanban_legal_pdf_from_scoped_detail():
    url='https://vanban.chinhphu.vn/?docid=217549&orggroupid=2&pageid=27160'
    rows=parse(url,'''<div class="Detail"><div class="Title">Decree</div><table><tr><td>Ngày ban hành</td><td>02-04-2026</td></tr></table><a href="https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/4/116-ndcp.signed.pdf">PDF</a></div><a href="https://datafiles.chinhphu.vn/unrelated.pdf">Related</a>''',True)
    assert len(rows)==2 and rows[1][0]=='doc' and rows[1][3]=='2026-04-02'
    assert '116-ndcp.signed.pdf' in rows[1][1]

def test_missing_ocr_language_not_silent_english(monkeypatch):
    from types import SimpleNamespace
    from ts_monitor import official_records as r
    monkeypatch.setattr(r,'ocr_languages',lambda: {'eng'})
    monkeypatch.setattr(r,'PdfReader',lambda _:SimpleNamespace(pages=[SimpleNamespace(extract_text=lambda:'')] ))
    def no_call(*a,**k):raise AssertionError('must not silently OCR in English')
    monkeypatch.setattr(r.subprocess,'check_output',no_call)
    with pytest.raises(ValueError,match='unreadable_page'):
        r.pdf_text(b'%PDF','vn')

def test_opc_two_digit_rfc_date_becomes_exact_date():
    from datetime import datetime,timezone
    from ts_monitor.official_records import feed_publication
    from ts_monitor.archive import publication
    value=feed_publication('Wed, 09 Dec 26 00:00:00 -0500')
    assert value=='2026-12-09T00:00:00-05:00'
    assert publication(value,datetime(2026,12,12,tzinfo=timezone.utc))==('2026-12-09','current')
    assert feed_publication('Dec 2026')=='Dec 2026'

def test_canada_archived_release_not_related_article():
    url="https://www.canada.ca/en/news/archive/2011/12/sample.html"
    html="""<main><h1>Reporting</h1><div class="mwsbodytext text parbase section">News Release</div><aside><div class="mwsbodytext text parbase section"><p><strong>TORONTO, December 8, 2011</strong> – The minister confirmed that the legislation came into force, with reporting requirements on covered service providers.</p></div></aside><article>Related keyword widget</article></main>"""
    row,=parse(url,html,True)
    assert row[3]=="2011-12-08" and "came into force" in row[4] and "Related keyword" not in row[4]


def test_game_portal_registered_and_undated_feature_preserved():
    from ts_monitor.evidence_sources import registry
    root='https://game.gov.vn/tin-tuc'
    assert any(s.market=='vn' and s.url==root for s in registry())
    fixture='<main><a href="/tin-tuc/feature"><h3>Undated feature</h3></a><a href="/tin-tuc/old" class="group py-5"><h3>Old news</h3><span>01/11/2026</span></a><a href="/tin-tuc?page=3">3</a><aside><a href="/tin-tuc/related"><h3>Related</h3></a></aside></main>'
    rows=list(parse_page(root+'?page=2',fixture.encode(),'text/html',Source('vn','regulator','Game',root),False,since='2026-12-20'))
    assert [(r[1].rsplit('/',1)[-1],r[3]) for r in rows]==[('feature',''),('old','2026-11-01')]
    newer=fixture.replace('01/11/2026','21/12/2026')
    rows=list(parse_page(root+'?page=2',newer.encode(),'text/html',Source('vn','regulator','Game',root),False,since='2026-12-20'))
    assert rows[-1][0]=='page' and rows[-1][1].endswith('?page=3')

def test_npc_archive_and_publication_not_last_edit():
    base='https://privacy.gov.ph/category/news-and-events/press-releases/'
    html='''<div class="page-content"><ul class="list-unstyled"><li><h2><a rel="bookmark" href="/first/">Platform notice</a></h2><time datetime="2026-12-22" pubdate>December 22</time></li><li><h2><a rel="bookmark" href="/old/">Old</a></h2><time datetime="2026-12-10" pubdate>Dec 10</time></li></ul></div><a class="next page-numbers" href="/category/news-and-events/press-releases/page/2/">next</a>'''
    rows=parse(base,html)
    assert len(rows)==3 and rows[0][3]=='2026-12-22' and rows[-1][0]=='page'
    rows=list(parse_page(base,html.encode(),'text/html',Source('ph','news','NPC',base),False,since='2026-12-19'))
    assert len(rows)==2 and all(x[0]=='doc' for x in rows)
    row,=parse('https://privacy.gov.ph/first/','''<div class="singlepage"><div class="content"><h2 class="heading">Notice</h2><p class="news_date"><time datetime="2026-Sep-Wed" pubdate>September 23, 2026 10:07 AM Last Edit: December 25th, 2026</time></p><p>Actual notice text.</p></div></div>''',True)
    assert row[3]=='2026-09-23' and 'Actual notice text' in row[4] and 'Last Edit' not in row[4]


def test_npc_issuances_scope_and_unknown_date():
    root='https://privacy.gov.ph/pips-and-pics/advisories-circulars/'
    docs='''<div class="elementor-widget-text-editor"><ul><li><p><strong>NPC Advisory No. 2024-03:</strong><a href="/wp-content/uploads/2025/02/child.pdf">Child transparency</a></p></li><li><p><strong>NPC Circular 2026-01:</strong><a href="https://elsewhere.test/file.pdf">Off-site</a></p></li></ul></div><nav><li>NPC Advisory No. 2026-02:<a href="/wp-content/uploads/a.pdf">Menu</a></li></nav>'''
    row,=parse(root,docs)
    assert row[1].endswith('/2025/02/child.pdf') and row[3]==''

def test_komdigi_legal_upload_and_signed_record_separate():
    root='https://jdih.komdigi.go.id/produk_hukum/kategori'
    doc='https://jdih.komdigi.go.id/produk_hukum/view/id/985/t/law'
    rows=parse(root,'''<div class="card-produk-hukum"><a href="/produk_hukum/view/id/985/t/law">Reg 15</a><p class="desc">Game standards</p><p class="date">Diunggah pada Kamis, 03 Desember 2026</p></div><ul class="pagination"><li><a aria-label="Next »" href="?page=2">next</a></li></ul>''')
    assert rows[0][1]==doc and rows[0][3]=='2026-12-03' and 'uploaded' in rows[0][2]
    assert rows[-1][0]=='page'
    rows=parse(doc,'''<section class="detail-produk-hukum-v2"><div class="main-content"><div class="row align-items-start"><div>Judul<br/><span>Reg 15</span></div><div>Tanggal Penetapan<br/><span>20-10-2025</span></div><div>Tanggal Pengundangan<br/><span>22-10-2025</span></div></div><a href="/produk_hukum/unduh/id/999/t/other">Wrong file</a><a href="/produk_hukum/unduh/id/985/t/law">PDF</a></div></section>''',True)
    assert rows[0][0]=='metadata' and rows[0][3]=='2025-10-22' and 'promulgation' in rows[0][2]
    assert rows[1][0]=='scope_gap' and 'legal-text' in rows[1][1]
    assert not any('/unduh/' in r[1] for r in rows)


def test_komdigi_annual_inventory_scope():
    root='https://jdih.komdigi.go.id/produk_hukum/inventarisasi'
    rows=list(parse_page(root,b'<a href="/produk_hukum/inventarisasi/2025">2025</a><a href="/produk_hukum/inventarisasi/2026">2026</a><a href="/produk_hukum/inventarisasi/2027">2027</a>','text/html',Source('id','gazette','JDIH',root),False,since='2026-12-19'))
    assert [r[1].rsplit('/',1)[1] for r in rows]==['2026','2027'] and all(r[0]=='page' for r in rows)
    row,=parse(root+'/2026','''<table class="table-bordered table-striped"><tbody><tr><td>1</td><td>Ministerial decision</td><td>140 Tahun 2026</td><td>17-03-2026</td><td></td><td>High-risk designations <a href="/produk_hukum/view/id/1008/t/law">Detail Produk</a></td></tr></tbody></table>''')
    assert row[3]=='2026-03-17' and 'High-risk' in row[2]


def test_npc_pdf_explicit_issuer_header_only():
    from ts_monitor.vn_ph import npc_pdf_header
    url='https://privacy.gov.ph/wp-content/uploads/2025/02/file.pdf'
    body='Republic of the Philippines\nNATIONAL PRIVACY COMMISSION\nNPC Advisory No. 2024 – 03\nDATE : 17 December 2024\nSUBJECT : CHILD TRANSPARENCY\n\nWHEREAS...\n04 March 2024'
    title,stamp=npc_pdf_header(url,body)
    assert stamp=='2024-12-17' and 'CHILD TRANSPARENCY' in title
    assert npc_pdf_header(url,body.replace('DATE : 17 December 2024','Other date'))==('','')
    assert npc_pdf_header('https://elsewhere.test/file.pdf',body)==('','')
