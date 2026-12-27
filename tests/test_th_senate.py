import json
import pytest
from ts_monitor import th_senate as s

def row(**kw):
    return {"id":12,"interpellation_name":"Question title","interpellation_date":"2026-12-21 00:00:00",
        "answer_date":"2026-12-22 00:00:00","interpellation_type_id":1,"interpeller_name":"Senator",
        "status_name_public":"ตอบแล้ว","created_id":"internal","lawyer_name":"internal",
        "form1_3s":[{"form1_3_id":42,"form1_3_attach_name":"Question","form1_3_file_name":"Test Q.pdf"}],
        "form7s":[{"form7_id":43,"form7_attach_name":"Answer","form7_file_name":"Test A.pdf"}],**kw}

def pack(rows,total=None):
    n=len(rows) if total is None else total
    return json.dumps({"totalRecords":n,"recordsFiltered":n,"totalPage":(n+19)//20,"data":rows}).encode()

def test_public_period_window():
    raw=json.dumps([{"id":13,"start_date":"2025-09-08","end_date":"2025-12-11","created_id":12},
                    {"id":14,"start_date":"2026-03-19","end_date":None}]).encode()
    clean=s.sanitize(s.PERIODS,raw)
    assert b"created_id" not in clean
    out=s.response(s.PERIODS,clean,"2026-12-20","2026-12-26")
    assert [s.key(r[1]) for r in out if r[0]=="page"]==[(14,1,1),(14,2,1),(14,3,1)]
    assert out[-1][0]=="scope_gap"

def test_question_answer_dates_and_no_private_fields():
    u=s.query(14,1)
    clean=s.sanitize(u,pack([row()]))
    assert b"lawyer_name" not in clean and b"created_id" not in clean
    out=s.response(u,clean,"2026-12-20","2026-12-26")
    assert [(r[1],r[3]) for r in out if r[0]=="doc"]==[
        (s.ROOT+"/api/download/2/42/Test%20Q.pdf","2026-12-21"),
        (s.ROOT+"/api/download/2/43/Test%20A.pdf","2026-12-22")]
    assert len([r for r in out if r[0]=="metadata"])==2

def test_pending_no_reply_and_date_gap():
    out=s.response(s.query(14,1),pack([row(answer_date=None,form7s=[])]),"2026-12-20","2026-12-26")
    assert any(r[0]=="scope_gap" for r in out)
    assert len([r for r in out if r[0]=="doc"])==1
    out=s.response(s.query(14,1),pack([row(answer_date=None,status_name_public="pending",form1_3s=[],form7s=[])]),"2026-12-20","2026-12-26")
    assert [r[0] for r in out]==["metadata","missing"]

def test_paging_and_reject_truncation():
    rows=[row(id=i) for i in range(1,21)]
    out=s.response(s.query(14,1),pack(rows,43),"2026-12-20","2026-12-26")
    assert [s.key(r[1]) for r in out if r[0]=="page"]==[(14,1,2),(14,1,3)]
    with pytest.raises(ValueError):s.response(s.query(14,1),pack(rows[:19],43),"2026-12-20","2026-12-26")
    with pytest.raises(ValueError):s.response(s.query(14,1),pack([row(),row()]),"2026-12-20","2026-12-26")

def test_url_validation_and_related_attachment():
    assert s.key(s.query(14,1)+"&export=1") is None
    assert not s.attachment("form7s",{"form7_id":4,"form7_file_name":"../file.pdf"})
    assert not s.attachment("form7s",{"form7_id":4,"form7_file_name":"http://evil.test/file.pdf"})
    out=s.response(s.query(14,1),pack([row(attachs=[{"attach_id":99,"attach_file_name":"Other.pdf"}])]),"2026-12-20","2026-12-26")
    assert any(r[0]=="doc" and "/99/" in r[1] and r[3]=="" for r in out)

def test_metadata_only_durable_no_false_document(tmp_path):
    import sqlite3,time
    from datetime import datetime,timezone
    from ts_monitor.archive import collect_source,connect
    from ts_monitor.evidence_sources import Source
    src=Source("th","questions","Thai Senate",s.REGISTER)
    calls=[]
    def getter(url):
        calls.append(url)
        if url==s.PERIODS:
            return url,json.dumps([{"id":14,"start_date":"2026-03-19","end_date":None}]).encode(),"application/json"
        _,kind,page=s.key(url)
        item=row(id=kind,interpellation_type_id=kind,form1_3s=[],form7s=[],answer_date=None,status_name_public="pending")
        return url,pack([item]),"application/json"
    db=tmp_path/"local.db"
    connect(db).close()
    result=collect_source(src,time.monotonic()+20,db,getter=getter,cutoff=datetime(2026,12,27,tzinfo=timezone.utc))
    assert len(calls)==4 and result['documents']==0 and result['failures']==3
    with sqlite3.connect(db) as d:
        assert d.execute("select count(*) from source_candidates where state='metadata_current'").fetchone()[0]==3
        assert d.execute("select count(*) from source_candidates where state='missing_attachment'").fetchone()[0]==3
        assert d.execute("select count(*) from documents").fetchone()[0]==0
