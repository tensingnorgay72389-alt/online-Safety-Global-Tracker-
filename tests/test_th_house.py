from datetime import datetime,timezone
import json
import pytest
from bs4 import BeautifulSoup
from ts_monitor import th_house as h
from ts_monitor.official_records import parse_page
from ts_monitor.evidence_sources import Source

def mock_script(category, term="0"):
    p=h.params(category,term)
    names={"langid":"langid", "catid":"catid","tag":"tagnews","pub_date":"datenews","pagesize":"itemsPerPage",
           "pagenews":"pagenews","stylenews":"stylenews","langcode":"langcode","portal":"portal","showpage":"showpage",
           "yearno":"yearNO","meettype":"meetType","startdate_news":"startdate_news"}
    return ("<script>let allData123 = [];\n"+"".join(f"let {var}123 = '{p[k]}';\n" for k,var in names.items())+
            f'$.ajax({{url: "{h.LOADER}?page=" + page, method:"POST"}})</script>')

def rows(cat,data,term="0"):
    url=h.loader_url(cat,term)
    return h.response(url,json.dumps(data,ensure_ascii=False).encode())

def test_parent_full_answer_families():
    payload="".join(f'<input value="อ่านทั้งหมด" onclick="location.href=\'{u}\'">' for u in h.CATEGORIES.values())
    result=h.listing(h.ANSWERS,BeautifulSoup(payload,"html.parser"))
    assert [r[1] for r in result]==list(h.CATEGORIES.values())
    with pytest.raises(ValueError,match="index_layout_changed"):
        h.listing(h.ANSWERS,BeautifulSoup("", "html.parser"))
    for k,u in h.CATEGORIES.items():
        assert h.listing(u,BeautifulSoup(mock_script(k),"html.parser"))[0][1]==h.loader_url(k)
    assert h.listing(h.DEBATES,BeautifulSoup(mock_script(7,"27"),"html.parser"))[0][1]==h.loader_url(7,"27")

def test_date_from_meeting_not_dynamic_publish_date():
    data={"total":1,"arrdata":[{"NewsID":"4724","Title":"รายงานการประชุม วันศุกร์ที่ 29 พฤษภาคม 2569 เวลา 10.32", "link":h.WAREHOUSE+"?fileid=12256","PublishDate":"2026-12-28"}]}
    item,=rows(7,data,"27")
    assert item[3]=="2026-05-29"
    assert h.report_key(item[1])=={"aid":"12256","mid":"4724"}
    assert h.sitting_date("วันศุกร์ที่ ๒๙ พฤษภาคม พุทธศักราช ๒๕๖๙")=="2026-05-29"

def test_posted_date_distinguished_from_gazette():
    data={"total":1,"arrdata":[{"NewsID":"1","Title":"กระทู้ถามที่ 095 ร. (ราชกิจจานุเบกษา วันที่ 18 พฤศจิกายน 2569)","link":"/assets/portals/1/fileups/82/files/คำตอบ 095 ร.pdf","PublishDate":"2026-12-24"}]}
    item,=rows(55,data)
    assert item[3]=="2026-12-24" and "18 พฤศจิกายน" in item[2]
    assert h.safe_question_url("https://evil.test/assets/portals/1/fileups/82/x.pdf")==""
    assert h.safe_question_url("/assets/portals/1/fileups/82/%2e%2e/x.pdf")==""
    with pytest.raises(ValueError,match="index_layout_changed"):
        rows(55,{**data,"total":2})

def test_special_posts_strict_read_route():
    class Fake:
        headers={}
        def __enter__(self):return self
        def __exit__(self,*args):pass
        def geturl(self):return self.url
        def read(self,n):return self.body
    def op(req,timeout):
        f=Fake();f.url=req.full_url
        assert req.get_method()=="POST"
        if f.url==h.LOADER+"?page=1":
            assert b"catid=55" in req.data
            f.body=b'{"total":0,"arrdata":[]}'
        else:
            assert req.full_url==h.WAREHOUSE and req.data==b"aid=12256&mid=4724"
            f.body=b"%PDF-test"
        return f
    assert h.special_fetch(h.loader_url(55),op)[2]=="application/json"
    key=h.WAREHOUSE+"?fileid=12256&mid=4724"
    assert h.special_fetch(key,op)==(key,b"%PDF-test","application/pdf")
    assert h.special_fetch(h.loader_url(55)+"&tag=anything",op) is None
    assert h.special_fetch(h.WAREHOUSE+"?fileid=12256&mid=outside",op) is None

def test_parse_json_and_html_discovery():
    src=Source("th","questions","Thai House",h.ANSWERS)
    payload=mock_script(55).encode()
    r=list(parse_page(h.CATEGORIES[55],payload,"text/html",src))
    assert r==[("page",h.loader_url(55),"","","")]
    assert list(parse_page(h.loader_url(55),b'{"total":0,"arrdata":[]}',"application/json",src))==[("empty",h.loader_url(55),"","","")]

def test_invalid_count_or_duplicates():
    r={"NewsID":"1","Title":"question","link":"/assets/portals/1/fileups/82/files/x.pdf","PublishDate":"2026-12-24"}
    with pytest.raises(ValueError,match="index_layout_changed"):
        rows(55,{"total":2,"arrdata":[r,r]})

def test_old_sitting_metadata_is_retained_but_current_coverage_not_certified(tmp_path):
    from ts_monitor import archive
    import time
    src=Source("th","debates","Thai House",h.DEBATES)
    index=h.loader_url(7,"27")
    payload={"total":1,"arrdata":[{"NewsID":"4724","Title":"รายงานการประชุม วันศุกร์ที่ 29 พฤษภาคม 2569", "link":h.WAREHOUSE+"?fileid=12256","PublishDate":"2026-12-28"}]}
    def getter(u):
        if u==h.DEBATES:return u,mock_script(7,"27").encode(),"text/html"
        assert u==index
        return u,json.dumps(payload,ensure_ascii=False).encode(),"application/json"
    path=tmp_path/"audit.db";db=archive.connect(path);db.close()
    r=archive.collect_source(src,time.monotonic()+10,path,getter,cutoff=datetime(2026,12,27,22,tzinfo=timezone.utc))
    assert r["documents"]==0 and r["attempted"]==2 and "scope gaps" in r["outcome"]
    db=archive.connect(path)
    assert tuple(db.execute("select published,state from source_candidates where state='older'").fetchone())==("2026-05-29","older")
    db.close()

def test_legacy_thai_glyphs_require_ocr(monkeypatch):
    from ts_monitor import official_records as rec
    from types import SimpleNamespace
    broken="\x0f\x19\x1b\x0f" * 20 + "ข่าว"
    monkeypatch.setattr(rec,"PdfReader",lambda *_: SimpleNamespace(pages=[SimpleNamespace(extract_text=lambda:broken)]))
    monkeypatch.setattr(rec,"ocr_languages",lambda:{"tha","eng"})
    commands=[]
    def fake(cmd,**kw):
        commands.append(cmd)
        return "สภาผู้แทนราษฎร คำตอบเรื่องการป้องกันภัยออนไลน์".encode() if cmd[0]=="tesseract" else b"image"
    monkeypatch.setattr(rec.subprocess,"check_output",fake)
    assert "[OCR]" in rec.pdf_text(b"%PDF","th")
    assert [c[0] for c in commands]==["pdftoppm","tesseract"]
    monkeypatch.setattr(rec,"ocr_languages",lambda:{"eng"})
    with pytest.raises(ValueError,match="unreadable_page"):
        rec.pdf_text(b"%PDF","th")


def test_older_report_catalogue_preserves_distinct_pdf_parts():
    title="รายงานการประชุม วันพุธที่ 29 ตุลาคม 2568"
    values=[{"NewsID":4700,"Title":title,"link":h.WAREHOUSE+"?fileid="+str(x)} for x in (11964,11965)]
    payload=json.dumps({"total":2,"arrdata":values},ensure_ascii=False)
    rows=h.response(h.loader_url(7,"26"),payload,"2024-12-28")
    assert len(rows)==2 and rows[0][1]!=rows[1][1] and all(r[3]=="2025-10-29" for r in rows)
    assert h.windows(h.DEBATES,"2024-12-28","2026-12-27")==[h.loader_url(7,"26"),h.loader_url(7,"27")]
    with pytest.raises(ValueError,match="index_layout_changed"):
        h.response(h.loader_url(7,"26"),json.dumps({"total":2,"arrdata":[values[0],values[0]]}))


def test_oral_agenda_catalogue_and_document_are_not_actual_reply():
    from bs4 import BeautifulSoup
    url=h.ROOT+"/view/1/รายละเอียด/ระเบียบวาระกระทู้ถามสดด้วยวาจา ชุดที่ 27/14204/TH-TH"
    title="ระเบียบวาระกระทู้ถามสดด้วยวาจา ในวันพฤหัสบดีที่ 23 เมษายน 2569"
    payload=json.dumps({"total":1,"arrdata":[{"NewsID":"14204","Title":title,"link":url}]},ensure_ascii=False)
    row=h.response(h.loader_url(53),payload)[0]
    assert row[:2]==("doc",url) and row[3]=="2026-04-23" and "not actual question/reply" in row[2]
    detail=h.oral_detail(url,BeautifulSoup('<a href="/assets/portals/1/fileups/82/files/23042569.pdf">ดาวน์โหลดกระทู้ถามสดด้วยวาจา</a>',"html.parser"),row[2],row[3])
    assert [r[0] for r in detail]==["metadata","scope_gap","doc"]
    assert detail[-1][1].endswith("23042569.pdf")
    assert h.windows(h.ORAL,"2026-12-21","2026-12-27")==[h.loader_url(53)]


def test_legacy_thai_pdf_glyphs_and_sara_am_are_normalized():
    # Example fragments extracted from the public Thai Gazette minutes.
    assert h.normalize_thai_text("สภาผู\uf70bแทนราษฎร  ป\uf702ที่ ๑\nกระทู\uf70bถาม") == "สภาผู้แทนราษฎร  ปีที่ ๑\nกระทู้ถาม"
    assert h.normalize_thai_text("สําคัญ ดําเนินการ น้ํา") == "สำคัญ ดำเนินการ น้ำ"
    assert h.normalize_thai_text("ญ\uf710\uf714 \uf700 \uf70f \uf718 \ue000") == "ญั้ ฐ ญ ุ \ue000"
    assert h.normalize_thai_text(h.normalize_thai_text("สภาผู\uf70bแทนราษฎร")) == "สภาผู้แทนราษฎร"

def test_tp_public_news_reporting_not_verbatim():
    from bs4 import BeautifulSoup
    from ts_monitor.th_house import tp_news, TP_NEWS
    listing=BeautifulSoup('<a href="/news/36662"><h4>Question</h4><p><span class="truncate">26 พ.ย. 2569</span></p></a><a href="/news/37000"><h4>Other</h4><p><span class="truncate">5 นาทีที่แล้ว</span></p></a>',"html.parser")
    rows=tp_news(TP_NEWS,listing)
    assert rows[0][3]=='2026-11-26' and rows[1][3]=='' and rows[-1][0]=='scope_gap'
    article=BeautifulSoup('<h1>Question</h1><span>26 พ.ย. 2569 14:43 น.</span><article class="font-sarabun"><p>'+'actual article content '*10+'</p></article>',"html.parser")
    body=tp_news(TP_NEWS+'/36662',article,True,'2026-11-26')[0]
    assert body[0]=='body' and 'not verbatim' in body[4]


def test_gazette_legacy_native_header_outranks_ocr_numbers(monkeypatch):
    from ts_monitor import official_records as rec
    from types import SimpleNamespace
    native="\x0f\x19\x1b\x0f"*25+"\nหน้า  ๑๔\nเล่ม   ๑๔๓ ตอนพิเศษ   ๑๗๖    ง ราชกิจจานุเบกษา ๑๗   กรกฎาคม   ๒๕๖๙"
    ocr="ประกาศกระทรวงดิจิทัลเพื่อเศรษฐกิจและสังคม ข้อมูลคอมพิวเตอร์ วันที่ 18 กรกฎาคม 2569"
    monkeypatch.setattr(rec,"PdfReader",lambda *_:SimpleNamespace(pages=[SimpleNamespace(extract_text=lambda:native)]))
    monkeypatch.setattr(rec,"ocr_languages",lambda:{"tha","eng"})
    def fake(cmd,**kw):
        if cmd[0]=="pdftoppm":
            assert cmd[cmd.index("-r")+1]=="250"
            return b"image"
        return ocr.encode()
    monkeypatch.setattr(rec.subprocess,"check_output",fake)
    u="https://ratchakitcha.soc.go.th/documents/120935.pdf"
    src=Source("th","legislation","Royal Gazette",u)
    row,=rec.parse_page(u,b"%PDF","application/pdf",src)
    assert row[3]=="2026-07-17"
    assert "[Native Gazette header]" in row[4] and "[OCR unresolved]" in row[4]
    assert ocr in row[4]
    with pytest.raises(ValueError,match="publication_date_conflict"):
        list(rec.parse_page(u,b"%PDF","application/pdf",src,listing_published="2026-07-18"))
    assert not rec.thai_gazette_native_publication("[OCR] "+ocr)
    other=row[4].replace("๑๗   กรกฎาคม","๑๘   กรกฎาคม")
    with pytest.raises(ValueError,match="publication_date_conflict"):
        rec.thai_gazette_native_publication(row[4]+"\n"+other)


def test_obec_executive_archive_dates_are_from_article():
    from ts_monitor import th_obec as o
    u="https://www.obec.go.th/%e0%b8%81/"
    src=Source("th","ministerial_release","OBEC",o.CATEGORY)
    html=f'<div class="category1__post"><a class="text-decoration-none" href="{u}">Child safety</a></div>'
    rows=list(parse_page(o.CATEGORY,html.encode(),"text/html",src))
    assert rows[0]==("doc",u,"Child safety","","") and rows[1][0]=="scope_gap"
    detail='<h1 class="article__title">Title</h1><div class="articleextension__detail"><div class="item"><i class="icofont-clock-time"></i>18 พ.ย. 2026</div></div><div class="articlecontent__body">'+"หลักฐานความปลอดภัยของเด็ก "*12+'</div>'
    row,=parse_page(u,detail.encode(),"text/html",src,detail=True)
    assert row[0]=="body" and row[3]=="2026-11-18"
    with pytest.raises(ValueError,match="publication_date_conflict"):
        list(parse_page(u,detail.encode(),"text/html",src,detail=True,listing_published="2026-11-17"))
    assert not o.safe_article("https://evil.test/%e0%b8%81/")
    assert not o.safe_article("https://www.obec.go.th/category/%e0%b8%81/")
