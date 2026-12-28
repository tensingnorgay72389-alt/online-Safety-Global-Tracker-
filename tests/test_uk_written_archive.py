import json
from ts_monitor.official_records import api_records, index_url, parse_page
from ts_monitor.evidence_sources import Source
import pytest

BASE="https://questions-statements-api.parliament.uk/api/writtenquestions/questions"
Q=dict(id=123,uin="ABC1",dateTabled="2026-12-03",dateAnswered="2026-12-22",
       questionText="Question about game spending",answerText="<p>Actual government answer</p>",
       askingMember={"name":"Member A"},answeringMember={"name":"Minister B"},
       answeringBodyName="Department",heading="Gaming")

def test_answer_window_has_older_question_context_and_separate_dates():
    s=Source("gb","questions","Parliament",BASE+"?answeredWhenFrom=")
    url=index_url(s,"2026-12-18","2026-12-25")
    assert "answeredWhenFrom=2026-12-18" in url and "answeredWhenTo=2026-12-25" in url
    rows=list(api_records(url,json.dumps({"results":[{"value":Q}],"totalResults":2})))
    assert len(rows)==3
    assert rows[0][3]=="2026-12-03" and rows[1][3]=="2026-12-22"
    assert rows[0][1].endswith("#question") and rows[1][1].endswith("#answer")
    assert "Member A" in rows[1][4] and "Minister B" in rows[1][4] and Q["questionText"] in rows[1][4]
    assert "skip=1" in rows[2][1] and rows[2][0]=="page"

def test_partial_listing_fetch_detail_and_no_false_answer():
    s=Source("gb","questions","Parliament",BASE+"?answeredWhenFrom=")
    url=index_url(s,"2026-12-18","2026-12-25")
    partial=dict(Q,answerText="Truncated...")
    rows=list(api_records(url,json.dumps({"results":[{"value":partial}],"totalResults":1})))
    assert rows[0][0]=="doc" and rows[0][1].endswith("/123?expandMember=true") and rows[0][3]=="2026-12-22"
    with pytest.raises(ValueError,match="partial_question_answer"):
        list(api_records(BASE+"/123",json.dumps({"value":partial})))

def test_corrected_answer_and_holding_reply_preserve_attribution():
    q=dict(Q,originalAnswerText="Earlier answer",dateAnswerCorrected="2026-12-24",
           answerIsCorrection=True,correctingMemberId=42,correctingMember={"name":"Minister C"})
    rows=list(api_records(BASE+"/123",json.dumps({"value":q})))
    assert [r[3] for r in rows]==["2026-12-03","2026-12-22","2026-12-24"]
    assert "Minister C" in rows[2][4] and "Earlier answer" in rows[1][4]
    q=dict(Q,answerIsHolding=True)
    rows=list(api_records(BASE+"/123",json.dumps({"value":q})))
    assert "Holding reply" in rows[1][4]

def test_government_header_dates_not_borrowed_from_body():
    url="https://www.mddi.gov.sg/newsroom/question/"
    html=b'<main><h1>Gaming question</h1><p class="prose-label-sm-medium text-base-content">5 May 2026</p><article>Question and reply about online games and safety. Later meeting will take place on 6 June 2027, not the answer date.</article></main>'
    rows=list(parse_page(url,html,"text/html",Source("sg","questions","MDDI",url),True))
    assert rows[0][3]=="2026-05-05"
    url="https://www.govinfo.gov/content/pkg/FR-2025-04-22/html/2025-05904.htm"
    rows=list(parse_page(url,b'<main><h1>Official rule</h1><article>Government official rule text about child privacy and online service obligations, with future compliance dates.</article></main>',
                         "text/html",Source("us","regulator","GovInfo",url),True))
    assert rows[0][3]=="2025-04-22"

def test_written_statement_full_text_and_independent_date():
    base="https://questions-statements-api.parliament.uk/api/writtenstatements/statements"
    url=index_url(Source("gb","statements","Parliament",base),"2026-12-18","2026-12-25")
    assert "madeWhenFrom=2026-12-18" in url
    v={"id":123,"uin":"HCWS10","dateMade":"2026-12-22","member":{"name":"Minister C"},
       "memberRole":"Secretary of State","answeringBodyName":"Department","title":"Gaming safety","text":"<p>Written ministerial statement content.</p>"}
    rows=list(api_records(url,json.dumps({"results":[{"value":v}],"totalResults":1})))
    assert rows[0][1].endswith("/2026-12-22/HCWS10") and rows[0][3]=="2026-12-22"
    assert "Minister C" in rows[0][4]
    assert list(api_records(url,json.dumps({"results":[],"totalResults":0})))[0][0]=="empty"

def test_structured_list_paginates_before_truncated_details(tmp_path):
    from datetime import datetime,timezone
    import time
    from ts_monitor.archive import collect_source,connect
    source=Source("gb","questions","Parliament",BASE+"?answeredWhenFrom=")
    path=tmp_path/"evidence.db"
    connect(path).close()
    cutoff=datetime(2026,12,25,tzinfo=timezone.utc)
    calls=[]
    def fetch(url):
        calls.append(url)
        if "/123?" in url:
            payload={"value":Q}
        elif "skip=1" in url:
            payload={"results":[{"value":dict(Q,id=124,uin="ABC2")}],"totalResults":2}
        else:
            payload={"results":[{"value":dict(Q,answerText="Truncated...")}],"totalResults":2}
        return url,json.dumps(payload).encode(),"application/json"
    collect_source(source,time.monotonic()+10,path,fetch,cutoff=cutoff)
    assert "skip=0" in calls[0] and "skip=1" in calls[1] and "/123?" in calls[2]
    with connect(path) as db:
        rows=list(db.execute("select published,content from documents"))
        assert len(rows)==2 and all(r["published"]=="2026-12-22" for r in rows)
        assert all("Question about game spending" in r["content"] for r in rows)
