from ts_monitor.provider_review import *
import sqlite3
def fixture(text):
    return dict(relevant=True,market="GB",sectors=["Video games"],issues=["loot boxes"],status="proposal",obligations=[],risk_tiers="",stakeholder_summary="",government_response="",political_positions=[],evidence=[text],needs_review=True)
def test_mock_cap_cache_and_private():
    db=sqlite3.connect(":memory:");init(db)
    s=PublicSegment("one","https://example.org/test","Game consultation","public","official")
    calls=[]
    def mock(p,t):calls.append(t);return fixture(t)
    p=Provider("mock","test","mock")
    assert classify(db,"r",s,HERMES,100000,mock)["status"]=="pending"
    assert classify(db,"r",PublicSegment("private",s.source,s.text),p,100000,mock)["status"]=="pending"
    assert classify(db,"r",s,p,0,mock)["status"]=="pending"
    first=classify(db,"r",s,p,100000,mock)
    assert first["status"]=="review" and first["actual_microdollars"]==0
    assert classify(db,"r",s,p,0,mock)["status"]=="cached"
    assert calls==[s.text]
    changed=PublicSegment("two",s.source,"Game consultation changed","public","official")
    assert classify(db,"r",changed,p,first["estimated_microdollars"],mock)["status"]=="pending"
    assert calls==[s.text]
def test_invalid_result_held_and_not_retried():
    db=sqlite3.connect(":memory:");init(db)
    p=Provider("mock","test","mock")
    s=PublicSegment("one","https://example.org/test","Game consultation","public","official")
    def invalid(prompt,text):return {**fixture(text),"government_response":"invented", "evidence":["not in source"]}
    assert classify(db,"r",s,p,100000,invalid)["reason"]=="mock validation failed; review required"
    assert classify(db,"r",s,p,100000,invalid)["reason"]=="claim already reserved; reconcile"
def test_no_live_modes_and_estimate():
    import pytest
    with pytest.raises(ValueError): Provider("x","foo","live")
    assert EXAMPLE_FLASH_OFFPEAK.ceiling_microdollars(10_000_000,750_000)==1_950_000


def test_issue_level_positions_and_question_gate():
    from ts_monitor.provider_review import _validated
    import pytest
    text="Member A asked the Minister to explain loot box safeguards. Minister B replied that consultation was open."
    question=dict(actor="Member A",role="Legislator",instrument="",proposition="Loot box safeguards",issues=["Loot boxes","Age controls"],speech_function="question",stance="unclassified",requested_action="Explain safeguards",addressee="Minister",rationale="",evidence_span="Member A asked the Minister to explain loot box safeguards.",response_span="Minister B replied that consultation was open.")
    record={**fixture(text),"stakeholder_summary":"Asked about safeguards.","government_response":"Consultation open.","political_positions":[question]}
    assert _validated(record,text)["political_positions"][0]["issues"]==["Loot boxes","Age controls"]
    with pytest.raises(ValueError):_validated({**record,"political_positions":[{**question,"stance":"supportive"}]},text)
    with pytest.raises(ValueError):_validated({**record,"political_positions":[{**question,"response_span":"Unstated promised ban"}]},text)
    with pytest.raises(ValueError):_validated({**record,"political_positions":[{**question,"response_span":""}]},text)
    with pytest.raises(ValueError):_validated({**record,"political_positions":[]},text)
