import pytest
from bs4 import BeautifulSoup
from ts_monitor import official_records as r
from ts_monitor.evidence_sources import Source
PDF="https://sansad.in/getFile/annex/269/AU2227_m880Zr.pdf?source=pqars"
Q="GOVERNMENT OF INDIA\nRAJYA SABHA\nUNSTARRED QUESTION No-2227\nANSWERED ON- 18/12/2025\nThe Act published on 22.08.2025"
DOF="https://dof.gob.mx/nota_detalle.php?codigo=5801237&fecha=14/10/2026"
@pytest.mark.parametrize("heading,date",[(Q,"2025-12-18"),
 ("LOK SABHA\nUNSTARRED QUESTION NO. 4191\nTO BE ANSWERED ON 18.03.2026","2026-03-18"),
 ("RAJYA SABHA\nUNSTARRED QUESTION. NO. 2466\nTO BE ANSWERED ON: 21.03.2025","2025-03-21")])
def test_answer_date_from_header(heading,date):
    title,stamp=r.sansad_question_header(PDF,heading)
    assert stamp==date and "answer date "+date in title

def test_sansad_no_body_date_or_unrelated_host():
    assert r.sansad_question_header(PDF,"RAJYA SABHA\nUNSTARRED QUESTION No-2\nStatute published 2026-10-01")==("","")
    assert r.sansad_question_header("https://example.org/x.pdf",Q)==("","")
    assert r.sansad_question_header(PDF,Q+"\nANSWERED ON- 19/12/2025")==("","")

def test_sansad_keeps_whole_document(monkeypatch):
    body=Q+"\nQuestion and answer remain intact."
    monkeypatch.setattr(r,"pdf_text",lambda data,market:body)
    row,=r.parse_page(PDF,b"%PDF","application/pdf",Source("in","questions","Parliament",PDF),True)
    assert row[3]=="2025-12-18" and row[4]==body

def test_sansad_empty_js_index_is_not_navigation_or_empty():
    url="https://sansad.in/ls/questions/questions-and-answers"
    with pytest.raises(ValueError,match="javascript_required"):
        list(r.parse_page(url,b'<main><a href="/ls/screen-reader-access">Help</a></main>',"text/html",Source("in","questions","Parliament",url)))

def test_dof_verified_issue_header():
    html='<b>DOF: 14/10/2026</b><p>Deadline 13/11/2026</p>'
    assert r.dof_publication(DOF,BeautifulSoup(html,"html.parser"))=="2026-10-14"
    assert r.dof_publication(DOF,BeautifulSoup('<p>DOF: 14/10/2026</p>',"html.parser"))==""
    assert r.dof_publication(DOF,BeautifulSoup(html+'<b>DOF: 13/10/2026</b>',"html.parser"))==""

def test_dof_both_editions_are_independent_date_pages():
    url="https://dof.gob.mx/index.php?edicion=VES"
    source=Source("mx","gazette","DOF",url)
    pages=r.index_urls(source,"2026-12-20","2026-12-22")
    assert len(pages)==3 and "day=22&" in pages[0] and "day=20&" in pages[-1] and all("edicion=VES" in x for x in pages)
    assert r.index_urls(Source("in","questions","Parliament",PDF),"2026-12-20","2026-12-22")==[PDF]

def test_dof_index_keeps_all_documents_and_confirms_only_explicit_empty():
    index="https://dof.gob.mx/index.php?day=14&month=10&year=2026&edicion=VES"
    html='<span>Fecha: 14/10/2026 - Edición Vespertina</span><a href="/nota_detalle.php?codigo=5801237&fecha=14/10/2026">Child safety</a><a href="/nota_detalle.php?codigo=5801238&fecha=14/10/2026">Fishing</a><a href="/nota_detalle.php?codigo=9&fecha=13/10/2026">Wrong date</a>'
    rows=r.dof_index(index,BeautifulSoup(html,"html.parser"))
    assert len(rows)==2 and all(x[0]=="doc" and x[3]=="2026-10-14" for x in rows)
    assert r.dof_index(index,BeautifulSoup("<div>No hay datos para la fecha seleccionada</div>","html.parser"))[0][0]=="empty"
    for bad in [html.replace("Vespertina","Matutina"),"<div>Not available</div>",html.replace("14/10/2026 -","13/10/2026 -")]:
        with pytest.raises(ValueError,match="index_layout_changed"):
            r.dof_index(index,BeautifulSoup(bad,"html.parser"))

def test_depa_click_destinations_and_labelled_local_dates():
    url="https://depa.or.th/th/all-news/news"
    html="""<div class="card-block" onclick="window.location.href='https://depa.or.th/th/article-view/20261106_01'"><div class="card-content">Game industry bill</div><div class="icon-text"><img alt="icon calendar">06 พ.ย. 2026</div></div>"""
    rows=r.depa_news(url,BeautifulSoup(html,"html.parser"),"2026-11-07")
    assert rows==[("doc","https://depa.or.th/th/article-view/20261106_01","Game industry bill","2026-11-06","")]
    assert r.depa_news(url,BeautifulSoup(html.replace("2026</div>","2569</div>"),"html.parser"),"2026-11-01")[0][3]=="2026-11-06"
    assert r.depa_news(url,BeautifulSoup(html,"html.parser"),"2026-11-01")[-1][0]=="undated"
    with pytest.raises(ValueError,match="index_layout_changed"):
        r.depa_news(url,BeautifulSoup(html.replace("depa.or.th/th/article-view","evil.test/th/article-view"),"html.parser"))

def test_dof_failed_first_day_does_not_prevent_remaining_days(tmp_path):
    import time
    from datetime import datetime, timezone
    from urllib.error import HTTPError
    from ts_monitor import archive
    url="https://dof.gob.mx/index.php?edicion=VES"
    source=Source("mx","gazette","DOF",url)
    attempted=[]
    def get(u):
        attempted.append(u)
        if "day=22&" in u:
            raise HTTPError(u,503,"Unavailable",{},None)
        return u,b"<div>No hay datos para la fecha seleccionada</div>","text/html"
    path=tmp_path/"db"
    archive.connect(path).close()
    archive.collect_source(source,time.monotonic()+3,path,get,cutoff=datetime(2026,12,22,12,tzinfo=timezone.utc))
    assert len(attempted)==8 and any("day=15&" in u for u in attempted)
    db=archive.connect(path)
    remaining=db.execute("select url,error from tasks").fetchall()
    assert len(remaining)==1 and "day=22&" in remaining[0][0] and remaining[0][1]=="HTTP 503"
