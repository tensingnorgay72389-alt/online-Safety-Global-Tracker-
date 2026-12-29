import json
import pytest
from ts_monitor import ph_quezon as q
from ts_monitor.evidence_sources import Source
from ts_monitor.official_records import parse_page,index_urls


def payload(rows,n=None,pages=None,page=1):
    n=len(rows) if n is None else n
    return json.dumps({"data":rows,"totalCount":n,"totalPages":(n+49)//50 if pages is None else pages,"currentPage":page}).encode()


def row(title="Digital child safety",date="December 29, 2026 02:35 pm",file="da_001.pdf"):
    return {"communicationTitle":"DA 001","communicationDescription":title,"uploadedFiles":"uploads/official-website/communications/"+file,"dateAdded":date}


def test_week_catalog_and_original_document_posting_date(monkeypatch):
    from ts_monitor import official_records as rec
    src=Source("ph","ministerial_release","Quezon",q.ADVISORY)
    u,=index_urls(src,"2026-12-23","2026-12-29")
    assert q.key(u)==(q.ADVISORY,1)
    rows=list(parse_page(u,payload([row(),row("Financial report",file="da_002.pdf"),row("Minecraft",date="December 20, 2026 02:35 pm",file="da_003.pdf")]),"application/json",src,since="2026-12-23",until="2026-12-29"))
    assert [x[0] for x in rows]==["doc","metadata","metadata","scope_gap"]
    assert rows[0][3]=="2026-12-29" and q.attachment(rows[0][1])
    monkeypatch.setattr(rec,"pdf_text",lambda *a:"[page 1]\nPrinted Dec 22, 2026")
    detail,=parse_page(rows[0][1],b"%PDF","application/pdf",src,detail=True,listing_title=rows[0][2],listing_published=rows[0][3])
    assert detail[3]=="2026-12-29" and "repository posting date, not signing or commencement" in detail[4]
    assert not q.attachment("https://evil.test/storage/uploads/official-website/communications/a.pdf")
    assert not q.file_url("uploads/official-website/communications/../a.pdf")
    assert not q.key(u+"&searchBy=anything")


def test_empty_and_bounded_pagination():
    u=q.page_url(q.MEMO)
    assert q.rows(u,payload([]))[0]==("empty",u,"","","")
    assert q.rows(u,payload([]))[-1][0]=="scope_gap"
    full=[row(file=f"dm_{i}.pdf") for i in range(50)]
    result=q.rows(u,payload(full,n=101))
    assert result[-1][0]=="page" and result[-1][1]==q.page_url(q.MEMO,2)
    result=q.rows(q.page_url(q.MEMO,4),payload(full,n=251,page=4))
    assert result[-1][0]=="scope_gap"
    with pytest.raises(ValueError,match="index_layout_changed"):
        q.rows(u,payload(full,n=2))
    with pytest.raises(ValueError,match="index_layout_changed"):
        q.rows(u,payload([row(date="invalid")]))


def test_anonymous_publisher_form_and_no_session_metadata_in_visible_result():
    from email.message import Message
    from urllib.parse import parse_qs
    class R:
        def __init__(self,url,body,content_type="text/html"):
            self.url=url;self.body=body;self.headers=Message();self.headers["Content-Type"]=content_type
        def __enter__(self):return self
        def __exit__(self,*args):pass
        def geturl(self):return self.url
        def read(self,*args):return self.body
    observed=[]
    form=b'<meta name="csrf-token" content="fake-csrf"><input id="pageToken" value="fake-page"><input id="uid" value="fake-uid"><script src="/assets/js/client-applications/officialweb-client/communication-data.js?v=1"></script>All content is in the public domain unless otherwise stated'
    def op(req,timeout):
        observed.append(req.full_url)
        if req.full_url.endswith("/robots.txt"):return R(req.full_url,b"User-agent: *\nDisallow:\n","text/plain")
        if req.full_url==q.MEMO:return R(req.full_url,form)
        assert req.full_url==q.ENDPOINT and req.get_method()=="POST"
        data=parse_qs(req.data.decode(),keep_blank_values=True)
        assert data["_token"]==["fake-csrf"] and data["period"]==["week"] and data["searchBy"]==[""]
        return R(req.full_url,payload([row()]),"application/json")
    url,data,mime=q.special_fetch(q.page_url(q.MEMO),op)
    assert observed==[q.ROOT+"/robots.txt",q.MEMO,q.ENDPOINT]
    assert "fake-csrf" not in data.decode() and mime=="application/json"
    def blocked(req,timeout):return R(req.full_url,b"User-agent: *\nDisallow: /\n","text/plain")
    with pytest.raises(ValueError,match="public_endpoint_robots_denied"):
        q.special_fetch(q.page_url(q.MEMO),blocked)
