"""Synthetic offline contracts. Official replay counts are checked by intake_demo."""
from datetime import datetime, timezone
import json
from urllib.error import HTTPError

import pytest

from ts_monitor.evidence_sources import Source, registry
from ts_monitor.structural_intake import (connect, ingest, latest, manual, retrieve,
                                         scoped_plan, bundles)
from ts_monitor.segments import parse

NOW = datetime(2026,12,28,1,tzinfo=timezone.utc)
UK = Source('gb','debates','Chamber','https://example.org/sitting')
SC = Source('us-sc','legislation','Senate','https://www.scstatehouse.gov/sess127_2027-2028/spref27/pref27s0')


@pytest.fixture
def db(tmp_path):
    connection=connect(tmp_path/'case.db')
    yield connection
    connection.close()


def load(db,raw,adapter='html',source=UK,mode='historical',meta=None,**kw):
    if not isinstance(raw,bytes):
        raw=json.dumps(raw).encode()
    return ingest(db,source,raw,adapter,dict(language='en',**(meta or {})),
                  cutoff=NOW,mode=mode,**kw)


def test_structural_first_and_revisions(db):
    section=dict(Overview=dict(ExtId='root',Title='Sitting',Date='2026-12-08'),
                 Items=[],ChildDebates=[dict(Overview=dict(ExtId='A',Title='Age verification',Date='2026-12-08'),
                 Items=[dict(ItemType='Contribution',ItemId=i,MemberId=i,OrderInSection=i,
                             AttributedTo=str(i),Value=body) for i,body in enumerate(
                                 ['Prayer','Does the minister agree?', 'We will review.', 'Unrelated matter'])])])
    notes={'1':dict(speaker='1',kind='oral_question',role='legislator'),
           '2':dict(speaker='2',kind='answer',role='minister',target='1',relation='responds_to')}
    for _ in range(2):
        assert load(db,section,'hansard',annotations=notes)=='parsed'
    rows=latest(db,'historical')
    assert [x['key'] for x in rows]==['0','1','2','3']
    assert rows[1]['path']==['root','a'] and rows[1]['actor']!=rows[2]['actor']
    assert all('position_summary' not in x and not x['alert'] for x in rows)
    assert db.execute("select target from edges where relation='responds_to'").fetchone()[0]==rows[1]['entity']
    section['ChildDebates'][0]['Items'][2]['Value']='Corrected wording'
    load(db,section,'hansard',annotations=notes)
    assert db.execute('select count(*) from raw').fetchone()[0]==2
    assert db.execute('select count(*) from segments').fetchone()[0]==8
    assert len(latest(db,'historical'))==4


def test_written_overdue_and_stale_index(db):
    q=dict(id=5,uin='123',dateTabled='2026-12-09',dateForAnswer='2026-12-14',
           heading='AI chatbots',questionText='Question',askingMemberId=1,answeringMemberId=2)
    load(db,dict(value=dict(q,dateAnswered='2026-12-16',answerText='Reply')),'written')
    load(db,dict(value=q),'written')
    question,answer=latest(db,'historical')
    assert question['status']=='answered' and answer['delayed']
    assert answer['actor']!=question['actor'] and answer['date']=='2026-12-16'
    assert load(db,dict(value=dict(q,dateAnswered='2026-12-16',answerText='Truncated...')),'written')=='partial'
    assert latest(db,'historical')[0]['status']=='answered'
    assert load(db,dict(results=[],totalResults=0),'written')=='confirmed_empty'


def test_committee_and_missing_end(db):
    html=b'<h3>Monday, March 2, 2026</h3><div class="subjectofbusinesscontent"><div class="interventionBox" id="23"><div class="personSpeaking">Chair:</div>Opening</div></div>'
    assert load(db,html,'committee')=='partial'
    assert load(db,html.replace(b'Opening',b'Meeting adjourned'),'committee')=='parsed'


def test_discovery_and_status(db):
    html=b'<a href="/billsearch.php?billnumbers=66&session=127&summary=B">S.66</a>'
    assert parse(SC,html,'sc_index',{},{}).links==['https://www.scstatehouse.gov/sess127_2027-2028/bills/66']
    assert load(db,b'<html/>','sc_index',SC)=='unparsed'
    assert load(db,b'bad json','written')=='unparsed'
    assert load(db,b'',meta={'failure':'blocked'})=='blocked'
    assert {s.id for s in registry()}<=scoped_plan().keys()


@pytest.mark.parametrize('stamp,count',[('2026-12-21T01:00:00Z',1),('2026-12-21T00:59:59Z',0),
    ('2026-12-28T01:00:00Z',0),('2026-12-28',0),('2026-12-21',1),('',0)])
def test_private_window(db,stamp,count):
    load(db,b'<p>Social media and gaming platforms, AI companion and AI</p>',mode='weekly',meta={'date':stamp})
    assert len(latest(db,'weekly'))==count
    assert db.execute('select count(*) from segments').fetchone()[0]==1


def test_manual_all_markets_and_bundle(db):
    other=Source('nz','consultation','Agency','https://example.org/record')
    with pytest.raises(ValueError):
        load(db,b'body',source=other,mode='weekly')
    key=manual(db,'NZ',other.url+'/?utm_source=mail')
    manual(db,'nz',other.url)
    manual(db,'nz',note='A manual lead')
    assert db.execute('select count(*) from inbox').fetchone()[0]==2
    load(db,b'<p>Social media</p><p>Video games and AI companions</p>',source=other,
         mode='manual',meta={'consultation':'C1'})
    rows=latest(db,'manual')
    assert rows[0]['document']==key
    group,=bundles(rows)
    assert not group['alert'] and {'video games','AI companions','social media'}<=set(group['sectors'])


def test_access_control_and_status():
    def robots(u):
        assert u.endswith('robots.txt')
        return u,b'User-agent: *\nDisallow: /','text/plain'
    assert retrieve(UK,robots)[1]['failure']=='blocked'
    def denied(u):
        raise HTTPError(u,403,'denied',{},None)
    assert retrieve(UK,denied)[1]['failure']=='blocked'


def test_generic_statement_fallback_and_enforcement(db):
    source=Source('in','ministerial_statement','Ministry','https://example.org/ministry')
    assert load(db,b'<html><article><p>Reviewed statement</p></article></html>','mygov',source)=='partial'
    row,=latest(db,'historical')
    assert row['route']=='political intelligence' and row['date_state']=='undated'
    assert load(db,b'<html><title>Access denied</title></html>','html',source)=='blocked'


def test_bills_consultations_and_pagination(db):
    html=b'<main>127th Session S. 66 STATUS INFORMATION Prefiled in the Senate on December 15, 2026</main>'
    assert load(db,html,'sc',SC)=='parsed'
    row,=latest(db,'historical')
    assert row['date']=='2026-12-15' and row['stage']=='prefiled'
    load(db,b'<html><title>AI consultation</title><main>24/12/2026 - 31/01/2027</main></html>','mygov')
    assert latest(db,'historical')[-1]['deadline']=='2027-01-31'


def test_japan_and_brazil(db):
    jp=Source('jp','committee','Chamber','https://example.org/jp')
    payload=dict(numberOfRecords=2,nextRecordPosition=2,meetingRecord=[dict(issueID='n',nameOfMeeting='Panel',
        date='2026-12-08',speechRecord=[dict(speechID='n1',speechOrder=1,speaker='Witness',speech='Opening',
                                          speechURL='https://example.org/1')])])
    assert load(db,payload,'kokkai',jp)=='partial'
    assert latest(db,'historical')[0]['speaker']=='Witness'
    br=Source('br','legislation','Chamber','https://example.org/br')
    payload=dict(dados=[dict(id=123,uri='https://example.org/bill',siglaTipo='PL',dataApresentacao='2026-12-08')],
                 links=[dict(rel='next',href='https://example.org/next')])
    assert load(db,payload,'camara',br)=='partial'
    assert latest(db,'historical')[-1]['instrument']=='123'


def test_explicit_hold_and_correction(db):
    q=dict(id=6,uin='124',dateTabled='2026-12-09',dateForAnswer='2026-12-14',
           questionText='Question',askingMemberId=1,answeringMemberId=2,heading='Topic',
           answerIsHolding=True,dateAnswered='2026-12-15',answerText='Will respond later')
    load(db,dict(value=q),'written')
    assert latest(db,'historical')[0]['status']=='deferred'
    q.update(answerIsHolding=False,answerIsCorrection=True,dateAnswered='2026-12-16',answerText='Corrected')
    load(db,dict(value=q),'written')
    question,answer=latest(db,'historical')
    assert question['status']=='answered' and answer['kind']=='correction'
