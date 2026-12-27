from ts_monitor import benchmark_probe as bp
from urllib.error import HTTPError

C={"id":"q","market":"MY","channel":"parliament_question","title":"Question",
   "urls":["https://example.org/public"],"event_date":"2026-12-23","date_kind":"published","text_cues":["games","spending"]}

def test_child_one_fetch_two_checks(monkeypatch):
    calls=[]
    def fetch(url):
        calls.append(url);return url,b"<main>games spending</main>","text/html"
    monkeypatch.setattr(bp,"fetch",fetch)
    monkeypatch.setattr(bp,"parse_page",lambda *a,**k:[("body",C["urls"][0],"title","2026-12-23","games spending")])
    a=dict(C,id="a",channel="government_response",text_cues=["missing cue"])
    rows=bp.child([C,a])
    assert len(calls)==1 and len(rows)==2
    assert rows[0]["transport"]=="retrieved" and rows[0]["cue_status"]=="all_match"
    assert rows[0]["publication_date_status"]=="match"
    assert rows[1]["cue_status"]=="not_all_match"
    assert "games spending" not in str(rows)

def test_http_error_not_misclassified_empty(monkeypatch):
    def denied(url):
        raise HTTPError(url,403,"Forbidden",None,None)
    monkeypatch.setattr(bp,"fetch",denied)
    row=bp.child([C])[0]
    assert row["transport"]=="HTTP 403" and row["cue_status"]=="not_evaluated"
    assert "parser" not in row

def test_sample_ocr_is_bounded_and_partial(monkeypatch):
    from pypdf import PdfWriter, PdfReader
    import io
    w=PdfWriter()
    for i in range(3):w.add_blank_page(100,100)
    b=io.BytesIO();w.write(b)
    monkeypatch.setattr(bp,"PDF_PAGE_CAP",2)
    monkeypatch.setattr(bp,"fetch",lambda u:(u,b.getvalue(),"application/pdf"))
    def sample(data,market):
        assert len(PdfReader(io.BytesIO(data)).pages)==2
        assert market=="my"
        return "[OCR] games spending"
    monkeypatch.setattr(bp,"pdf_text",sample)
    row,=bp.child([C])
    assert row["pdf_pages"]==3 and row["sample_pages"]==2
    assert row["parser"]=="partial_pdf_sample" and row["cue_status"]=="all_match"
