import json
import pytest
from bs4 import BeautifulSoup
from ts_monitor.sa_pk import listing,detail,pakistan_debate_header
from ts_monitor.game_policy import classify
from ts_monitor.weekly import PRIORITY

def b(html): return BeautifulSoup(html,"html.parser")

def test_shura_only_news_cards_publication_date_and_arrow():
    root="https://www.shura.gov.sa/wps/wcm/connect/shuraarabic/internet/News/"
    html='<div class="news-blocks-list"><div class="news-block"><div class="news-content"><div class="date">13 رجب 1448هـ الموافق 22 ديسمبر 2026م</div><h6><a href="/wps/wcm/connect/shuraarabic/internet/news/13-07-1448-01">جلسة</a></h6></div></div></div><a href="/wps/wcm/connect/shuraarabic/internet/News/?WCM_Page.x=2">&gt;</a>'
    rows=listing(root,b(html),"2026-12-19")
    assert rows[0][3]=="2026-12-22" and rows[1][0]=="page"
    row,=detail(rows[0][1],b('<main><div class="border-card"><h2>جلسة</h2><div class="news-date">13 رجب 1448هـ الموافق 22 ديسمبر 2026م</div><div class="newsStars">حماية الطفل المنصات الرقمية</div></div></main>'))
    assert row[3]=="2026-12-22" and PRIORITY.search(row[4])


def test_spa_only_public_article_fields():
    u="https://spa.gov.sa/N2761689"
    data={"props":{"pageProps":{"gcloudToken":"not-article", "newsDetails":{"uuid":"N2761689","published_at":1797858781,"title":"Council","content":"Child protection proposal"}}}}
    row,=detail(u,b('<script id="__NEXT_DATA__">'+json.dumps(data)+'</script>'))
    assert row[3]=="2026-12-21" and row[4]=="Child protection proposal"
    with pytest.raises(ValueError,match="index_layout_changed"):
        detail(u.replace("1689","0000"),b('<script id="__NEXT_DATA__">'+json.dumps(data)+'</script>'))


def test_pk_register_progress_preserved_without_misdating_old_bill():
    u="https://senate.gov.pk/en/pbs.php"
    page='''<table id="example"><tbody><tr><td>1</td><td>Child safety law</td><td>Senator</td><td>March 17, 2026</td><td>October 19, 2026</td><td>December 21, 2026</td><td></td><td>December 23, 2026</td><td></td><td>Committee reported</td><td><a href="../uploads/documents/1792477216_478.pdf">File</a></td></tr></tbody></table>'''
    rows=listing(u,b(page),"2026-12-19")
    assert [r[3] for r in rows]==["2026-12-21","2026-12-23"]
    assert all(r[0]=="body" for r in rows) and "2026-10-19" in rows[0][4] and "1792477216_478.pdf" in rows[0][4]
    assert not any(r[0]=="doc" for r in rows)


def test_pk_debate_date_and_arabic_game_cues():
    title,date=pakistan_debate_header("https://senate.gov.pk/uploads/documents/debates/1797921000_860.pdf","THE\nSENATE OF PAKISTAN\nDEBATES\nOFFICIAL REPORT\nThursday the December 18, 2026")
    assert date=="2026-12-18"
    assert "paid random rewards" in classify("تنظيم صناديق الغنائم في ألعاب الفيديو",official_action=True)
    assert "age assurance" in classify("تصنيف الألعاب الإلكترونية والتحقق من العمر",official_action=True)
    assert not classify("نتائج كرة القدم",official_action=True)

def test_senate_questions_debates_index_and_header():
    from bs4 import BeautifulSoup
    from ts_monitor.sa_pk import pakistan_senate_pdf
    table='<table id="example"><thead><tr><th>S. No.</th><th>Parliamentary Year</th><th>Session</th><th>Date</th><th>File</th></tr></thead><tbody><tr><td>1</td><td>2026</td><td>365 Session</td><td>December 24, 2026</td><td><a href="../uploads/documents/questions/1798086358_994.pdf">Question</a></td></tr></tbody></table>'
    r=listing("https://senate.gov.pk/en/questions.php",BeautifulSoup(table,"html.parser"),"2026-12-21")
    assert r[0][0]=="doc" and r[0][3]=="2026-12-24"
    body="SENATE SECRETARIAT QUESTIONS FOR ORAL ANSWERS AND THEIR REPLIES to be asked at a sitting of the Senate to be held on Thursday, the 24th December, 2026"
    assert len(pakistan_senate_pdf(r[0][1],body,r[0][2],r[0][3]))==1
    import pytest
    with pytest.raises(ValueError):pakistan_senate_pdf(r[0][1],body,r[0][2],"2026-12-23")


def test_pk_actual_debate_header_with_comma_and_bidi_markers():
    from ts_monitor.sa_pk import pakistan_senate_pdf
    u='https://senate.gov.pk/uploads/documents/debates/1797921000_860.pdf'
    # Official 18 December 2026 report cover extracted with PDF bidi controls.
    header='\u202bTHE SENATE OF PAKISTAN DEBATES\u202c\nOFFICIAL REPORT\n\u202b\u202aFriday, the December 18, 2026\u202c\u202c\n(365th Session)'
    assert pakistan_debate_header(u,header)[1]=='2026-12-18'
    assert len(pakistan_senate_pdf(u,header,'Official report','2026-12-18'))==1
    with pytest.raises(ValueError,match='publication_date_conflict'):
        pakistan_senate_pdf(u,header,'Official report','2026-12-17')


def test_pk_mixed_text_and_image_reply_requires_ocr():
    from ts_monitor.sa_pk import pakistan_image_ocr_needed
    # Actual Q44251 p59: long embedded question and answer image 984x886.
    page={'/Resources':{'/XObject':{'/Im0':{'/Subtype':'/Image','/Width':984,'/Height':886}}}}
    assert pakistan_image_ocr_needed(page)
    # Small logos do not force whole-page OCR; nested scanned panels do.
    assert not pakistan_image_ocr_needed({'/Resources':{'/XObject':{'/Logo':{'/Subtype':'/Image','/Width':100,'/Height':100}}}})
    assert pakistan_image_ocr_needed({'/Resources':{'/XObject':{'/Fm0':{'/Subtype':'/Form','/Resources':page['/Resources']}}}})


def test_pk_alias_retry_only_transient_and_canonical_id(monkeypatch):
    from ts_monitor import official_records as records
    from ts_monitor.sa_pk import pakistan_senate_alias,pakistan_senate_pdf
    from urllib.error import HTTPError
    u='https://senate.gov.pk/uploads/documents/questions/1797308987_497.pdf';alt=u.replace('senate.gov.pk','www.senate.gov.pk')
    assert pakistan_senate_alias(u)==alt and pakistan_senate_alias(alt)==u
    assert not pakistan_senate_alias('https://senate.gov.pk/en/questions.php')
    calls=[]
    class Resp:
        status=200
        class headers:
            @staticmethod
            def get_content_type():return 'application/pdf'
        def __enter__(self):return self
        def __exit__(self,*args):pass
        def read(self,*args):return b'%PDF actual'
        def geturl(self):return alt
    def get(req,**kwargs):
        calls.append(req.full_url)
        if req.full_url==u:raise HTTPError(u,503,'unavailable',{},None)
        return Resp()
    monkeypatch.setattr(records,'urlopen',get);monkeypatch.setattr(records.time,'sleep',lambda n:None)
    assert records.fetch(u)==(alt,b'%PDF actual','application/pdf') and calls==[u,alt]
    body='QUESTIONS FOR ORAL ANSWERS AND THEIR REPLIES to be asked at a sitting of the Senate to be held on Tuesday, the 15th December, 2026'
    assert pakistan_senate_pdf(alt,body,'Questions','2026-12-15')[0][1]==u
    calls.clear()
    def forbidden(req,**kwargs):
        calls.append(req.full_url);raise HTTPError(u,403,'forbidden',{},None)
    monkeypatch.setattr(records,'urlopen',forbidden)
    with pytest.raises(HTTPError):records.fetch(u)
    assert calls==[u]


def test_pk_mixed_page_ocr_preserves_question_and_actual_reply(monkeypatch):
    from ts_monitor import official_records as records
    from types import SimpleNamespace
    class Page(dict):
        def extract_text(self):return 'Native question text and named minister title.'
    page=Page({'/Resources':{'/XObject':{'/Im0':{'/Subtype':'/Image','/Width':984,'/Height':886}}}})
    monkeypatch.setattr(records,'PdfReader',lambda _:SimpleNamespace(pages=[page]))
    monkeypatch.setattr(records,'ocr_languages',lambda:{'eng','urd'})
    monkeypatch.setattr(records.subprocess,'check_output',lambda args,**k:b'Raster' if args[0]=='pdftoppm' else b'Actual scanned ministerial reply with evidence.')
    body=records.pdf_text(b'%PDF','pk')
    assert 'Native question' in body and '[OCR supplement] Actual scanned ministerial reply' in body
    monkeypatch.setattr(records,'ocr_languages',lambda:{'eng'})
    # Preserve useful native question but mark unresolved answer. Existing
    # all-unresolved guard may reject a single-page document; two pages permit
    # partial retrieval while retaining an explicit gap.
    clean=Page({});monkeypatch.setattr(records,'PdfReader',lambda _:SimpleNamespace(pages=[clean,page]))
    body=records.pdf_text(b'%PDF','pk')
    assert '[OCR unresolved]' in body and 'Native question' in body


def test_pk_na_dynamic_public_question_selector():
    from ts_monitor.sa_pk import na_questions_listing
    root='https://www.na.gov.pk/en/questions.php'
    html='<select id="tenure_id"><option value="21">2024–2029</option></select><select id="py_id"><option value="">-- Select Year --</option><option value="74">3rd Parliamentary Year</option><option value="73">2nd Parliamentary Year</option></select><td>No Question Found</td>'
    years=na_questions_listing(root,b(html),'2024-12-28')
    assert len(years)==2 and years[0][1]=='https://www.na.gov.pk/en/includes/getpartlimentyears.php?Tenure_ID=21&ParYear_id=74'
    sessions=na_questions_listing(years[1][1],b('<option value="">Select Session</option><option value="519">24th Session</option>'),'2024-12-28')
    url=sessions[0][1];assert url.endswith('?tenureid=21&py_id=73&session_id=519')
    html='<tr><td align="left">1</td><td align="left">Thursday, 12th February, 2026</td><td align="left"><a href="../uploads/documents/questions/698d80b1b8a8b_870.pdf" target="_blank" title="962">Download</a></td></tr>'
    rows=na_questions_listing(url,b(html),'2024-12-28')
    assert rows[0][1]=='https://www.na.gov.pk/uploads/documents/questions/698d80b1b8a8b_870.pdf' and rows[0][3]=='2026-02-12'
    assert na_questions_listing(url,b('<tr><td colspan="3">No Question Found For this Session</td></tr>'),'2024-12-28')[0][0]=='empty'
    with pytest.raises(ValueError,match='index_layout_changed'):
        na_questions_listing(url,b('<p>default No Question Found</p>'),'2024-12-28')


def test_pk_na_publisher_pdf_header_and_date_conflict():
    from ts_monitor.sa_pk import na_question_pdf
    url='https://www.na.gov.pk/uploads/documents/questions/698d80b1b8a8b_870.pdf'
    body='NATIONAL ASSEMBLY SECRETARIAT\nQUESTIONS FOR ORAL ANSWERS AND THEIR REPLIES\nto be asked at a sitting of the National Assembly to be held on Thursday, the 12th February, 2026'
    rows=na_question_pdf(url,body,'Questions','2026-02-12')
    assert rows[0][3]=='2026-02-12'
    with pytest.raises(ValueError,match='publication_date_conflict'):na_question_pdf(url,body,'Questions','2026-02-13')


def test_pk_corrupt_native_text_requires_ocr_even_without_scan_image(monkeypatch):
    from ts_monitor import official_records as records
    from types import SimpleNamespace
    class Page(dict):
        def extract_text(self):return 'Visible English reference but Urdu text is corrupt '+('\ufffd'*15)
    monkeypatch.setattr(records,'PdfReader',lambda _:SimpleNamespace(pages=[Page({})]))
    monkeypatch.setattr(records,'ocr_languages',lambda:{'eng','urd'})
    monkeypatch.setattr(records.subprocess,'check_output',lambda args,**k:b'Raster' if args[0]=='pdftoppm' else b'Actual scanned usable text with named speaker.')
    assert '[OCR supplement]' in records.pdf_text(b'%PDF','pk')


def test_pk_debate_ordinal_actual_cover_and_unresolved_real_conflict():
    u='https://senate.gov.pk/uploads/documents/debates/1793784334_576.pdf'
    from ts_monitor.sa_pk import pakistan_senate_pdf
    base='THE SENATE OF PAKISTAN DEBATES OFFICIAL REPORT\n'
    assert pakistan_debate_header(u,base+'Friday, the 17th January, 2025')[1]=='2025-01-17'
    assert pakistan_debate_header(u,base+'Friday, the May \u065516, 2025')[1]=='2025-05-16'
    # Official October30 catalogue cover actually prints October03; never
    # silently rewrite inconsistent body or infer date from filename.
    with pytest.raises(ValueError,match='publication_date_conflict'):
        pakistan_senate_pdf(u,base+'Friday the October 03, 2026','Official debate','2026-10-30')


def test_pk_scanned_legacy_mislinked_1992_sitting_rejected():
    from ts_monitor.sa_pk import pakistan_senate_pdf
    u='https://senate.gov.pk/uploads/documents/debates/1797921000_860.pdf'
    header='[OCR] SENATE OF PAKISTAN\nSENATE DEBATES\nTuesday, February 25, 1992\nThe Senate of Pakistan met in the Senate Hall (Parliament House) Islamabad.'
    assert pakistan_debate_header(u,header)[1]=='1992-02-25'
    with pytest.raises(ValueError,match='publication_date_conflict'):
        pakistan_senate_pdf(u,header,'Official debate','2025-02-25')


def test_pk_na_debate_joint_budget_session_and_sitting_date():
    from ts_monitor.sa_pk import na_questions_listing, na_debate_pdf
    year_url = "https://www.na.gov.pk/en/includes/getpartlimentyears.php?Tenure_ID=21&ParYear_id=74"
    options = b('<option value="520">6th Joint Sitting</option><option value="524">28th Session (Budget Session)</option><option value="528">31st Session</option>')
    rows = na_questions_listing(year_url, options, '2026-12-20', debates=True)
    assert len(rows) == 3 and rows[2][1].endswith('/getdebates.php?tenureid=21&py_id=74&select_session=528')
    table = b('<tr><td>1</td><td>Tuesday, 1st December, 2026</td><td><a href="../uploads/documents/6b1f933aef4b9_144.pdf">Download</a></td></tr>')
    docs = na_questions_listing(rows[2][1], table, '2026-12-01', debates=True)
    header = 'NATIONAL ASSEMBLY OF PAKISTAN\nTuesday, the 1st December, 2026'
    assert docs[0][0] == 'doc' and docs[0][3] == '2026-12-01'
    body = na_debate_pdf(docs[0][1], header, docs[0][2], docs[0][3])
    assert body[0][0] == 'body' and body[0][3] == '2026-12-01'
    with pytest.raises(ValueError, match='publication_date_conflict'):
        na_debate_pdf(docs[0][1], header.replace('1st December','2nd December'), docs[0][2], docs[0][3])


def test_pk_native_urdu_quality_ocr_bounded_and_no_duplicate(monkeypatch):
    from ts_monitor import official_records as records
    healthy='پاکستان کی حکومت شہریوں کے تحفظ اور ڈیجیٹل خدمات کو بہتر بنانے کے لیے ذمہ دارانہ اصلاحات متعارف کروا رہی ہے۔ '*20
    fragmented='پا ک اس ت ا ن حک و مت کے ذری ع ے ڈی ج ٹ ل ر ی گو لی شن '*20
    assert not records.pakistan_native_urdu_fragmented(healthy)
    assert records.pakistan_native_urdu_fragmented(fragmented)
    class Page:
        def __init__(self,value): self.value=value
        def extract_text(self): return self.value
    from ts_monitor import sa_pk
    monkeypatch.setattr(sa_pk,'pakistan_image_ocr_needed',lambda page: False)
    monkeypatch.setattr(records,'PdfReader',lambda x:type('Reader',(),{'pages':[Page(healthy)]+[Page(fragmented) for _ in range(6)]})())
    monkeypatch.setattr(records,'ocr_languages',lambda:{'eng','urd'})
    calls=[]
    def runner(args, **kwargs):
        calls.append((args[0],kwargs['timeout']))
        return b'Raster' if args[0]=='pdftoppm' else healthy.encode()
    monkeypatch.setattr(records.subprocess,'check_output',runner)
    body=records.pdf_text(b'%PDF','pk')
    assert body.count('[OCR]')==3 and body.count('[OCR unresolved]')==3
    assert calls==[('pdftoppm',20),('tesseract',35)]*3
    assert body.count(fragmented.strip())==3
