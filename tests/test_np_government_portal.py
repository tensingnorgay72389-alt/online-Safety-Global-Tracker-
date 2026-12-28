import json
from types import SimpleNamespace
from unittest.mock import Mock
import pytest
from ts_monitor.np_government_portal import SEED,feed,feed_key,pdf_body
from ts_monitor.official_records import parse_page
ID="12345678-1234-1234-1234-123456789abc"
ID2="22345678-1234-1234-1234-123456789abc"
A="92345678-1234-1234-1234-123456789abc"
START,END="2026-12-21","2026-12-28"

def row(rid=ID, date="2026-12-23T09:12:13.001Z",**extra):
    return dict(id=rid,title="Minister's official update",content="Published statement in full.",createdAt=date,updatedAt=date,status="APPROVED",author=dict(name="Uploader",department="Ministry"),comments=[{"body":"private commenter or unrelated opinion"}],attachments=[],**extra)

def env(items,next=None):
    return json.dumps(dict(items=items,nextCursor=next)).encode()

def test_current_body_uses_public_post_timestamp_and_ignores_comments():
    r=row()
    r["attachments"]=[dict(id=A,filename="bill.pdf",mimeType="application/pdf",size=123)]
    records=feed(SEED,env([r],ID),START,END)
    body=[x for x in records if x[0]=="body"][0]
    assert body[1]=="https://nepal.gov.np/updates/"+ID and body[3]==r["createdAt"]
    assert "Published statement in full" in body[4] and "Uploader" not in body[4] and "commenter" not in body[4]
    assert any(x[0]=="doc" and x[1]==SEED+"/"+ID+"/attachments/"+A for x in records)
    assert records[-1]==("page",SEED+"?cursor="+ID,"","","")
    assert feed_key(SEED+"?cursor="+ID)==ID

def test_old_boundary_stops_cursor_and_preserves_metadata_not_body():
    out=feed(SEED,env([row(),row(ID2,date="2026-12-20T12:00:00Z")],ID2),START,END)
    assert len([x for x in out if x[0]=="body"])==1 and len([x for x in out if x[0]=="metadata"])==2
    assert out[-1][0]=="scope_gap"
    assert not any(x[0]=="page" for x in out)

def test_future_not_imported_and_edited_not_new_post():
    future=row(date="2026-12-28T06:00:00Z")
    old=row(ID2,date="2026-12-20T03:01:00Z");old["updatedAt"]="2026-12-25T08:00:00Z"
    out=feed(SEED,env([future,old],None),START,END)
    assert not any(x[0]=="body" for x in out)

def test_invalid_timestamp_status_sort_and_cursor_fail_closed():
    r=row();r["status"]="DRAFT"
    with pytest.raises(ValueError):
        feed(SEED,env([r]),START,END)
    with pytest.raises(ValueError):
        feed(SEED,env([row()],ID2),START,END)
    with pytest.raises(ValueError):
        feed(SEED,env([row(date="2026-12-20T01:00:00Z"),row(ID2)]),START,END)
    with pytest.raises(ValueError):
        feed(SEED,env([row(date="2026-12-23")]),START,END)

def test_public_pdf_only_and_dispatch():
    extractor=Mock(return_value="Original body")
    link=SEED+"/"+ID+"/attachments/"+A
    out=pdf_body(link,b"%PDF sample","Document (portal post timestamp)","2026-12-23T01:00:00Z",extractor)
    assert out[0][0]=="body" and "not the document's independently verified issue date" in out[0][4]
    with pytest.raises(ValueError):
        pdf_body(link,b"<html>not PDF","Example","2026-12-23T01:00:00Z",extractor)
    s=SimpleNamespace(market="np",url=SEED)
    rows=list(parse_page(SEED,env([row()]),"application/json",s,False,END,since=START))
    assert any(r[0]=="body" for r in rows)
