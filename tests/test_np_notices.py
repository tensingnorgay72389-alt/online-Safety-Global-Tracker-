from bs4 import BeautifulSoup
import pytest
from ts_monitor.np_notices import listing, detail, pdf_body, title_date, body_date, MARKER, QA_HR
from ts_monitor.official_records import parse_page
from types import SimpleNamespace
HR="https://hr.parliament.gov.np"
SEED=HR+"/np/parliamentary-notices"
LINK=HR+"/np/notices/1797932740"
PDF=HR+"/uploads/attachments/tlqztygakgpdls5v.pdf"
TITLE="दैनिक कार्यसूची २०८३-०९-०८"
DATE="2026-12-23"
LABEL=TITLE+MARKER+DATE

def tab(*pairs):
    return BeautifulSoup('<table class="table table-bordered"><tbody>'+''.join(f'<tr><td>{i}.</td><td><a href="{link}">{title}</a></td><td><a href="{link}">View</a></td></tr>' for i,(link,title) in enumerate(pairs,1))+'</tbody></table>','html.parser')

def page(link=PDF, viewer=PDF,title=TITLE):
    return BeautifulSoup(f'<section class="single-post"><div class="single-bill-view"><h1>{title}</h1><iframe src="https://docs.google.com/viewer?url={viewer}&amp;embedded=true"></iframe><a href="{link}">Download</a></div></section>','html.parser')

def test_notice_catalog_is_not_publication_or_coverage_proof():
    rows=listing(SEED,tab((LINK,TITLE+" (New)"),(HR+"/np/notices/1798432975","सम्भावित दैनिक कार्यसूची २०८३-०९-१४"),(HR+"/np/notices/1790933961","सूचनापत्र २०८३-०६-१६")),"2026-12-21","2026-12-28")
    assert [r for r in rows if r[0]=="doc"]==[("doc",LINK,LABEL,DATE,"")]
    assert len([r for r in rows if r[0]=="metadata"])==3
    assert all(r[3]=="" for r in rows if r[0]=="metadata")
    assert rows[-1][0]=="scope_gap"

def test_exact_direct_pdf_link_and_mismatches_fail_closed():
    assert detail(LINK,page(),DATE,LABEL)==[("doc",PDF,LABEL,DATE,"")]
    with pytest.raises(ValueError,match="index_layout_changed"):
        detail(LINK,page(viewer=HR+"/uploads/attachments/other.pdf"),DATE,LABEL)
    with pytest.raises(ValueError,match="publication_date_conflict"):
        detail(LINK,page(),"2026-12-24",LABEL)

def test_qna_reports_never_invent_date_or_repeat_historical_pdf_download():
    pdf=HR+"/uploads/attachments/dhiumyioosmoiogw.pdf"
    rows=listing(QA_HR,tab((pdf,"प्रतिनिधि सभाको दोस्रो अधिवेशनमा टेबल भएका प्रश्नोत्तर, २०८३")),"2026-12-21","2026-12-28")
    assert len(rows)==2 and rows[0][0]=="metadata" and rows[0][3]==""
    assert rows[1][0]=="scope_gap"

def test_pdf_date_verified_and_legacy_glyph_marker():
    text="सङ्घीय संसद्\n२०8३ पुष 8 गते, बुधवार\n"+"सामाजिक सञ्जालको प्रयोग " * 20+" ĤǓतǓनǓध " * 20
    row=pdf_body(PDF,text,DATE,LABEL)[0]
    assert row[0]=="body" and row[3]==DATE
    assert "[OCR unresolved]" in row[4] and "not publication" in row[4]
    assert body_date("२०८३ साल असोज १6 गते")== "2026-10-02"
    assert title_date("२०८४-०९-०८")== ""
    with pytest.raises(ValueError,match="publication_date_conflict"):
        pdf_body(PDF,text.replace("पुष 8", "पुष 9"),DATE,LABEL)

def test_dispatch():
    s=SimpleNamespace(market="np",url=SEED)
    rows=list(parse_page(SEED,str(tab((LINK,TITLE))).encode(),"text/html",s,False,"2026-12-28",since="2026-12-21"))
    assert any(r[0]=="doc" and r[1]==LINK for r in rows)
