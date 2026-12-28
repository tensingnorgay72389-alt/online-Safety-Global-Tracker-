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
