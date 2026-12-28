from bs4 import BeautifulSoup
import pytest
from ts_monitor.tr_parliament import index, detail, pdf_record, day

ROOT="https://www.tbmm.gov.tr"
CDN="https://cdn.tbmm.gov.tr"
def html(x):return BeautifulSoup(x,"html.parser")

def test_term_selection_and_exact_dates():
    root=html('<a href="/Tutanaklar/DoneminTutanakMetinleri?Donem=28&amp;YasamaYili=5">5. Yasama Yılı</a><a href="/Tutanaklar/DoneminTutanakMetinleri?Donem=28&amp;YasamaYili=4">4. Yasama Yılı</a>')
    r=index(ROOT+"/Tutanaklar/TutanakMetinleri",root,"2026-12-21","2026-12-27")
    assert len(r)==1 and r[0][1].endswith("YasamaYili=5")
    rows=html('<div class="tbmm-div-list"><table><tr><td><a href="/Tutanaklar/Tutanak?Id=aa">41. Birleşim</a></td><td>23 Aralık 2026 Çarşamba</td><td>Ham</td></tr><tr><td><a href="/Tutanaklar/Tutanak?Id=bb">39. Birleşim</a></td><td>20 Aralık 2026</td><td>Ham</td></tr></table></div>')
    r=index(ROOT+"/Tutanaklar/DoneminTutanakMetinleri?Donem=28&YasamaYili=5",rows,"2026-12-21","2026-12-27")
    assert [x[0] for x in r]==["doc","metadata"]
    assert r[0][3]=="2026-12-23"
    assert day("31 Şubat 2026")==""

def test_attachments_and_date_conflict():
    a=CDN+"/TbmmWeb/Tutanak/28/5/41/Ham/abc.html"
    p=CDN+"/TbmmWeb/Tutanak/28/5/41/Ham/abc.pdf"
    s=html(f'<div class="tbmm-div-list tutanaklar"><a href="{a}">HTML</a><embed src="{p}#page=1"></div>')
    r=detail(ROOT+"/Tutanaklar/Tutanak?Id=aa",s,"TBMM","2026-12-23")
    assert r==[("doc",a,"TBMM","2026-12-23","")]
    s=html("<body><p>23 Aralık 2026 Çarşamba</p><p>Türkiye Büyük Millet Meclisi</p><p>"+ "Konuşmacı açıklaması. "*40+"</p></body>")
    assert detail(a,s,"TBMM","2026-12-23")[0][3]=="2026-12-23"
    with pytest.raises(ValueError,match="publication_date_conflict"):
        detail(a,s,"TBMM","2026-12-24")

def test_committee_pdf_and_date():
    s=html('<div class="tbmm-div-list"><b>DİJİTAL MECRALAR KOMİSYONU</b><table><tr><td><a href="/Tutanaklar/TutanakGoster/5399">22/04/2026<br>TARİHLİ TOPLANTI</a></td><td>Agenda only</td></tr></table></div>')
    u=ROOT+"/Tutanaklar/KomisyonTutanaklariDonemTutanaklari?Kodu=37&DonemKodu=28&YasamaYili=4"
    rows=index(u,s,"2026-04-21","2026-04-27")
    assert rows[0][0]=="doc" and rows[0][3]=="2026-04-22"
    assert pdf_record(rows[0][1],"TÜRKİYE BÜYÜK MİLLET MECLİSİ\n22 Nisan 2026 Çarşamba\nFull transcript",rows[0][2],rows[0][3])[0][0]=="body"
    with pytest.raises(ValueError,match="publication_date_conflict"):
        pdf_record(rows[0][1],"23 Nisan 2026",rows[0][2],rows[0][3])

def test_incoming_only_register_not_original():
    u=ROOT+"/Gundem/GelenKagitlarListe"
    dest=ROOT+"/Gundem/GelenKagitDetay/598960b2-17bc-44bd-8311-01a29c9ab2be"
    rows=html(f'<div class="tbmm-div-list"><table><tr><td><a href="{dest}">56. GELEN KAĞIT</a></td><td>22/12/2026</td><td>SALI</td></tr></table></div>')
    r=index(u,rows,"2026-12-21","2026-12-27")
    assert r[0][0]=="doc" and r[0][3]=="2026-12-22"
    report=html("<h1>GELEN KAĞITLAR</h1><p>22.12.2026 Salı</p><p>"+("Yazılı soru önergesi. "*9)+"</p>")
    r=detail(dest,report,"Incoming report","2026-12-22")
    assert r[0][0]=="body" and "Clerk summaries" in r[0][4] and r[1][0]=="scope_gap"

def test_direct_question_attachment_dates():
    u=ROOT+"/Denetim/Yazili-Soru-Onergesi-Detay/6b55e817-71d7-466d-8aa0-019c46c1a95a"
    q=CDN+"/KKBSPublicFile/D28/Y4/T7/WebOnergeMetni/a0b4627c-c7a6-442d-aa7e-b3a20b023a11.pdf"
    a=CDN+"/KKBSPublicFile/D28/Y4/T7/WebOnergeMetni/eb218a49-eb60-479f-a930-db782fb290ee.pdf"
    s=html(f'''<table><tr><td>Başkanlığa Geliş Tarihi</td><td>06.02.2026</td></tr><tr><td>Esas Numarası</td><td>7 / 40220</td></tr><tr><td>Önergenin Sahibi</td><td>Rıdvan UZ</td></tr><tr><td>Önergenin Muhatabı</td><td>Abdulkadir URALOĞLU</td></tr><tr><td>Cevap Bildiriliş Tarihi</td><td>07.04.2026</td></tr><tr><td><a href="{q}">Yazılı Soru Önergesinin Metni</a></td></tr><tr><td><a href="{a}">Süresi Geçtikten Sonra Gelen Cevap</a></td></tr></table>''')
    r=detail(u,s,"","")
    assert [x[3] for x in r]==["2026-02-06","2026-04-07"]
    assert r[1][1]==a and "government response" in r[1][2]
    # Signed response date differs from formal notification date.
    assert pdf_record(a,"01 Nisan 2026",r[1][2],r[1][3])[0][3]=="2026-04-07"

def test_direct_bill_referral_distinct_from_filing():
    u=ROOT+"/Yasama/KanunTeklifi/86c97923-604b-4d80-b075-01a29905d622"
    doc=CDN+"/KKBSPublicFile/D28/Y5/T2/WebOnergeMetni/9900dfcb-45bb-4af9-a0e4-8f7d2dbb95bd.pdf"
    s=html(f'''<table><tr><td>Başkanlığa Geliş Tarihi</td><td>21/12/2026</td></tr><tr><td>Esas Numarası</td><td>2 / 4182</td></tr><tr><td>Teklifin Başlığı</td><td>Example AI bill</td></tr><tr><td><a href="{doc}">Kanun Teklifinin Metni</a></td></tr><tr><td>Esas Komisyon</td><td>DİJİTAL MECRALAR KOMİSYONU</td><td>24/12/2026</td><td></td><td>Komisyonda</td><td></td></tr><tr><td>Tali Komisyon</td><td>ADALET KOMİSYONU</td><td>24/12/2026</td><td></td><td>Komisyonda</td><td></td></tr></table>''')
    r=detail(u,s,"","")
    assert r[0][1]==doc and r[0][3]=="2026-12-21"
    assert r[1][0]=="body" and r[1][1]==u and r[1][3]=="2026-12-24"
    assert "ADALET" in r[1][4] and "not debate or enacted law" in r[1][4]

def test_gazette_daily_seeds_exact_issue_and_article():
    from ts_monitor.tr_parliament import gazette_windows
    url="https://www.resmigazete.gov.tr"
    seeds=gazette_windows(url+"/arsiv","2026-12-21","2026-12-27")
    assert len(seeds)==7 and seeds[0].endswith("2026-12-27") and seeds[-1].endswith("2026-12-21")
    article=url+"/eskiler/2026/12/20261226-3.htm"
    pdf=url+"/eskiler/2026/12/20261226-1.pdf"
    s=html(f'<div class="preview-title">26 Aralık 2026 Tarihli ve 33472 Sayılı Resmî Gazete</div><div class="fihrist-item"><a href="{article}">–– Yönetmelik</a></div><div class="fihrist-item"><a href="{pdf}">–– Karar</a></div><div class="fihrist-item"><a href="/ilanlar/eskiilanlar/2026/12/20261226-2.htm">Notice</a></div>')
    r=index(url+"/fihrist?tarih=2026-12-26",s,"2026-12-21","2026-12-27")
    assert len(r)==2 and all(x[3]=="2026-12-26" for x in r)
    with pytest.raises(ValueError,match="publication_date_conflict"):
        index(url+"/fihrist?tarih=2026-12-25",s,"2026-12-21","2026-12-27")
    d=html("<body><p>26 Aralık 2026 CUMARTESİ</p><p>Resmî Gazete Sayı : 33472</p><p>"+("MADDE 1. İçerik. "*20)+"</p></body>")
    assert detail(article,d,"Instrument","2026-12-26")[0][3]=="2026-12-26"
    assert pdf_record(pdf,"26 Aralık 2026 Resmî Gazete\nFull document","Decision","2026-12-26")[0][3]=="2026-12-26"
def test_direct_bill_records_new_committee_decision_without_redating_filing():
    u=ROOT+"/Yasama/KanunTeklifi/86c97923-604b-4d80-b075-01a29905d622"
    doc=CDN+"/KKBSPublicFile/D28/Y5/T2/WebOnergeMetni/9900dfcb-45bb-4af9-a0e4-8f7d2dbb95bd.pdf"
    s=html(f'<table><tr><td>Başkanlığa Geliş Tarihi</td><td>21/12/2026</td></tr><tr><td>Esas Numarası</td><td>2 / 4182</td></tr><tr><td><a href="{doc}">Kanun Teklifinin Metni</a></td></tr><tr><td>Esas Komisyon</td><td>Digital Media</td><td>24/12/2026</td><td>27/12/2026</td><td>Accepted by committee</td><td>26/12/2026</td></tr></table>')
    records=detail(u,s,"","")
    assert [r[3] for r in records]==["2026-12-21","2026-12-24","2026-12-26","2026-12-27"]
    assert records[2][2].endswith("recorded committee action")
    assert "not proof of enactment" in records[2][4]
