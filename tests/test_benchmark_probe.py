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


def test_pdf_anchors_share_fetch_not_cues_and_bound_pages(monkeypatch):
    import io
    from pypdf import PdfWriter
    from pypdf._page import PageObject
    w=PdfWriter()
    for _ in range(8): w.add_blank_page(100,100)
    b=io.BytesIO();w.write(b)
    calls=[]
    monkeypatch.setattr(bp,"fetch",lambda u:(calls.append(u) or u,b.getvalue(),"application/pdf"))
    texts=iter(["first evidence on page 5", "second evidence on page 8"])
    monkeypatch.setattr(PageObject,"extract_text",lambda self:next(texts))
    monkeypatch.setattr(bp,"PDF_PAGE_CAP",2)
    cases=[dict(C,id="page5",urls=[C["urls"][0]+"#page=5"],text_cues=["second evidence"]),
           dict(C,id="page8",urls=[C["urls"][0]+"#page=8"],text_cues=["second evidence"]),
           dict(C,id="bad",urls=[C["urls"][0]+"#page=9"])]
    rows=bp.child(cases)
    assert len(calls)==1
    assert rows[0]["sample_page_numbers"]==[5,8]
    assert rows[0]["cue_status"]=="not_all_match"
    assert rows[1]["anchor_page"]==8 and rows[1]["cue_status"]=="all_match"
    assert rows[1]["url"].endswith("#page=8") and rows[1]["parser"]=="partial_pdf_anchor"
    assert rows[2]["anchor_extraction"]=="out_of_range" and rows[2]["cue_status"]=="not_evaluated"


def test_forced_anchor_ocr_failure_does_not_count_native(monkeypatch):
    import io
    from pypdf import PdfWriter
    from pypdf._page import PageObject
    w=PdfWriter();w.add_blank_page(100,100)
    b=io.BytesIO();w.write(b)
    monkeypatch.setattr(bp,"fetch", lambda u:(u,b.getvalue(),"application/pdf"))
    monkeypatch.setattr(PageObject,"extract_text",lambda self:"unreliable native games spending")
    def failed(data, market, *, force_ocr):
        assert force_ocr
        raise ValueError("unreadable_page")
    monkeypatch.setattr(bp,"pdf_text",failed)
    row,=bp.child([dict(C,urls=[C["urls"][0]+"#page=1"],anchor_ocr=True)])
    assert row["anchor_extraction"]=="ocr_unresolved"
    assert row["cue_status"]=="not_evaluated"


def test_pdf_page_anchor_redirect_to_html_is_not_page_evidence(monkeypatch):
    monkeypatch.setattr(bp,"fetch",lambda u:(u,b"<main>games spending</main>","text/html"))
    row,=bp.child([dict(C,urls=[C["urls"][0]+"#page=77"])])
    assert row["anchor_extraction"]=="not_pdf"
    assert row["cue_status"]=="not_evaluated"
