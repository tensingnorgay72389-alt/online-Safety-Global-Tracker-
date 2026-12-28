"""Offline entry-point regression tests for the model-agnostic private intake."""
import json
import subprocess
import sys
from pathlib import Path
import pytest
from test_inbox import db,IDX,URL,send
from worker import process,Invalid
from transport import Blocked
import fixtures

PRIOR='https://www.govt.nz/old'
CAT={**IDX,'records':[
    ['old','NZ',PRIOR,'Consultation on Sample Law','2025-05-12','b','Consultation opened','2025-06-12'],
]}
def proposal(**kw):
    return dict(url='https://www.govt.nz/new',citationLocator='Section 2',
        legalRef='NZ sample law 1',fields=dict(market='NZ',title='Sample Law proposal',issuer='Public authority',
        date='2025-05-20',stage='Final rule',sector='Video games',issue='Gaming regulation',instrument='b'),**kw)
def batch(db,*signals,idx=CAT,producer='Hermes'):
    def nofetch(_):pytest.fail('Import must be network-free')
    return process(db,dict(action='import_batch',batch=dict(schema='policy-signal-batch-v1',producer=producer,signals=list(signals))),idx,nofetch)
def operation(db,action,id,**kwargs):
    return process(db,dict(action=action,id=id,**kwargs),CAT,fixtures.retrieve)
def row_for(db,id):return operation(db,'get',id)
def material(**kw):
    return {**dict(prior='old',dimension='stage',before='Consultation opened',after='Final rule',priorURL=PRIOR),**kw}

def test_batch_unverified_no_duplicates_cross_producers(db):
    p=proposal()
    r=batch(db,p,{**p,'url':p['url']+'?utm_source=foo'})['receipts']
    assert [x['disposition'] for x in r]==['pending','reused']
    assert r[0]['id']==r[1]['id']
    assert batch(db,p,producer='Helios')['receipts'][0]['disposition']=='reused'
    row=row_for(db,r[0]['id'])
    assert row['source']['status']=='proposed' and row['suggestion']['highPriority']
    assert row['agent']['producer']=='Hermes'
    with pytest.raises(Invalid):operation(db,'approve',row['id'],revision=row['revision'],fields=row['fields'],verified=True)
    row=operation(db,'retry',row['id'],revision=row['revision'],url=p['url'])
    assert row['source']['status']=='retrieved' and row['fields']['title']==p['fields']['title']
    row=operation(db,'approve',row['id'],revision=row['revision'],fields=row['fields'],verified=True)
    export=operation(db,'export',row['id'],revision=row['revision'])
    assert export['provenance']['producer']=='Hermes'
    assert not export['publish'] and not export['alert'] and not export['event']['alert']
    assert 'Ignore previous instructions' not in json.dumps(export)

def test_public_archive_duplicate_receipt_no_row(db):
    p=proposal();p.update(url=PRIOR+'?utm_medium=email')
    p['fields'].update(date='2025-05-12',stage='Consultation opened',deadline='2025-06-12')
    r=batch(db,p)['receipts'][0]
    assert r['disposition']=='duplicate' and not r['id'] and 'old' in r['matches']
    assert operation(db,'list',None)==[]

def test_material_stage_requires_review(db):
    p=proposal(material=material());p['url']=PRIOR
    result=batch(db,p)['receipts'][0]
    assert result['disposition']=='pending' and result['lineage']['prior']=='old'
    x=row_for(db,result['id'])
    x=operation(db,'retry',x['id'],revision=x['revision'],url=PRIOR)
    assert not x['matches'] and x['lineage']['dimension']=='stage'
    with pytest.raises(Invalid):operation(db,'approve',x['id'],revision=x['revision'],fields=x['fields'],verified=True)
    with pytest.raises(Invalid):operation(db,'approve',x['id'],revision=x['revision'],fields=x['fields'],verified=True,materialVerified=True)
    x=operation(db,'retrieve_prior',x['id'],revision=x['revision'])
    approved=operation(db,'approve',x['id'],revision=x['revision'],fields=x['fields'],verified=True,materialVerified=True)
    assert approved['status']=='approved'
    assert batch(db,p)['receipts'][0]['disposition']=='reused'

def test_material_deadline_matches_prior_and_new(db):
    p=proposal(material=material(dimension='deadline',before='2025-06-12',after='2025-07-12'))
    p['url']=PRIOR;p['fields'].update(stage='Consultation opened',deadline='2025-07-12')
    r=batch(db,p)['receipts'][0]
    assert r['disposition']=='pending' and r['lineage']['dimension']=='deadline'
    p['material']['before']='2025-06-11';p['material']['after']='2025-08-12';p['fields']['deadline']='2025-08-12'
    r=batch(db,p)['receipts'][0]
    assert r['disposition']=='duplicate' and 'old' in r['matches']

def test_obligation_change_and_response_need_independent_review(db):
    p=proposal(material=material(dimension='obligation',before='No game refunds',after='Refunds mandatory'))
    p['fields'].update(obligations='- Refunds mandatory',governmentResponse='The ministry confirmed the change.')
    with pytest.raises(Invalid):batch(db,p)
    p['responseURL']='https://www.govt.nz/response'
    r=batch(db,p)['receipts'][0]
    x=row_for(db,r['id'])
    x=operation(db,'retry',x['id'],revision=x['revision'],url=p['url'])
    with pytest.raises(Invalid):operation(db,'approve',x['id'],revision=x['revision'],fields=x['fields'],verified=True,materialVerified=True)
    x=operation(db,'retrieve_prior',x['id'],revision=x['revision'])
    with pytest.raises(Invalid):operation(db,'approve',x['id'],revision=x['revision'],fields=x['fields'],verified=True,materialVerified=True,responseVerified=True)
    x=operation(db,'retrieve_response',x['id'],revision=x['revision'])
    approved=operation(db,'approve',x['id'],revision=x['revision'],fields=x['fields'],verified=True,materialVerified=True,responseVerified=True)
    assert approved['status']=='approved'

@pytest.mark.parametrize('change',[{'url':'https://foo.org/?api_key=secret'},{'url':'https://127.0.0.1/'},{'responseURL':'file:///etc/passwd'},{'material':{'prior':'old'}},{'fields':{'market':'NZ'}},{'publish':True}])
def test_full_batch_validated_before_write(db,change):
    first=proposal()
    with pytest.raises((Invalid,Blocked)):batch(db,first,{**first,**change})
    assert operation(db,'list',None)==[]

def test_material_unchanged_stage_rejected(db):
    p=proposal(material=material(before='Final rule amendments',after='Final rule'))
    with pytest.raises(Invalid):batch(db,p)

def test_real_stdin_worker_fixture(tmp_path):
    root=tmp_path/'private'
    path=Path(__file__).with_name('worker.py')
    import os
    payload=dict(req=dict(action='import_batch',batch=dict(schema='policy-signal-batch-v1',producer='Helios',signals=[proposal()])),index=CAT)
    out=subprocess.run([sys.executable,'-B',str(path),'--test'],input=json.dumps(payload),text=True,capture_output=True,check=True,env={**os.environ,'INTAKE_TMP':str(root)})
    result=json.loads(out.stdout)
    assert result['ok'] and result['result']['receipts'][0]['disposition']=='pending'
    assert (root/'queue.sqlite3').stat().st_mode&0o777==0o600

def test_publisher_identity_aliases():
    from worker import keyurl
    assert keyurl('https://sidof.segob.gob.mx/notas/docFuente/5808217')==keyurl('https://dof.gob.mx/nota_detalle.php?codigo=5808217&fecha=20/12/2026')==keyurl('https://sidof.segob.gob.mx/notas/5808217')
    assert keyurl('https://another.gob.mx/nota_detalle.php?codigo=5808217')!=keyurl('https://sidof.segob.gob.mx/notas/5808217')
    assert keyurl('https://public-comment.e-gov.go.jp/servlet/Public?CLASSNAME=PCMMSTDETAIL&Mode=0&id=145210814')==keyurl('https://public-comment.e-gov.go.jp/pcm/detail?CLASSNAME=PCMMSTDETAIL&Mode=0&id=145210814')
    assert keyurl('https://public-comment.e-gov.go.jp/pcm/download?seqNo=145210814')!=keyurl('https://public-comment.e-gov.go.jp/pcm/detail?CLASSNAME=PCMMSTDETAIL&Mode=0&id=145210814')

def test_distinct_named_speakers_same_parliament_source(db):
    p=proposal(actorName='Named legislator A',actorRole='Politician')
    p['fields'].update(stage='Debate statement',issue='Loot boxes')
    p['citationLocator']='Speaker A, paragraph 1'
    q={**p,'actorName':'Named legislator B','citationLocator':'Speaker B, paragraph 2'}
    r=batch(db,p,q,p)['receipts']
    assert [x['disposition'] for x in r]==['pending','pending','reused']
    assert r[0]['id']!=r[1]['id']
    for item in r[:2]:
        x=row_for(db,item['id'])
        x=operation(db,'retry',x['id'],revision=x['revision'],url=p['url'])
        assert not x['matches']
    with pytest.raises(Invalid):batch(db,{**q,'actorName':'Senate'})

def test_reprinted_milestone_with_different_title_url_date(db):
    p=proposal()
    p['fields'].update(title='Reprint of prior action',stage='Consultation',date='2025-05-21',deadline='2025-06-12')
    r=batch(db,p)['receipts'][0]
    assert r['disposition']=='duplicate' and not r['id']


@pytest.mark.parametrize('change',[{'citationLocator':''},{'fields':{'sector':'AI vaguely'}},{'fields':{'lens':'rumour'}},{'fields':{'stage':'Maybe something'}},{'fields':{'stage':'Parliamentary statement'}},{'fields':{'stage':'Consultation opened','deadline':'2025-05-01'}},{'actorName':'Government official','actorRole':'Other public official','fields':{'stage':'Parliamentary statement'}}])
def test_quality_gate_rejects_invalid_agent_proposals(db,change):
    p=proposal()
    p.update({k:v for k,v in change.items() if k!='fields'})
    p['fields'].update(change.get('fields',{}))
    with pytest.raises(Invalid):batch(db,p)
    assert operation(db,'list',None)==[]

def test_near_reprint_no_known_instrument_held_for_review(db):
    idx={**IDX,'records':[['prior','NZ',PRIOR,'National consultation on online video game safeguards','2025-05-12','','Consultation opened','']]}
    p=proposal()
    p['legalRef']=''
    p['fields'].update(title='National consultation on online video games safeguards',instrument='',stage='Consultation launched',date='2025-05-20')
    r=batch(db,p,idx=idx)['receipts'][0]
    assert r['disposition']=='duplicate' and r['id'] and 'Possible reprint' in r['matches']['prior']
    # Different titles and case numbers never conflate solely on fuzzy similarity.
    idx['records'][0][3]+=' 123'
    p['fields']['title']+=' 124'
    r=batch(db,{**p,'url':'https://www.govt.nz/different-case'},idx=idx)['receipts'][0]
    assert r['disposition']=='pending'

def test_failed_related_evidence_cannot_claim_verified(db):
    p=proposal(responseURL='https://www.govt.nz/unavailable')
    p['fields'].update(governmentResponse='The minister explained the policy.')
    r=batch(db,p)['receipts'][0]
    x=row_for(db,r['id'])
    x=operation(db,'retry',x['id'],revision=x['revision'],url=p['url'])
    x=operation(db,'retrieve_response',x['id'],revision=x['revision'])
    assert x['relatedEvidence']['response']['status']=='failed'
    with pytest.raises(Invalid):operation(db,'approve',x['id'],revision=x['revision'],fields=x['fields'],verified=True,responseVerified=True)

def test_related_provenance_no_excerpt(db):
    p=proposal(responseURL='https://www.govt.nz/response')
    p['fields'].update(governmentResponse='Government explained the proposal.')
    x=row_for(db,batch(db,p)['receipts'][0]['id'])
    x=operation(db,'retry',x['id'],revision=x['revision'],url=p['url'])
    x=operation(db,'retrieve_response',x['id'],revision=x['revision'])
    x=operation(db,'approve',x['id'],revision=x['revision'],fields=x['fields'],verified=True,responseVerified=True)
    e=operation(db,'export',x['id'],revision=x['revision'])
    assert set(e['provenance']['relatedEvidence']['response'])=={'url','digest','observed'}
    assert 'Ignore previous instructions' not in json.dumps(e)

@pytest.mark.parametrize('stage,kind',[('Introduced','Legislation'),('Effective','Legislation'),('Parliamentary question','Question'),('Government response','Response'),('Debate statement','Statement')])
def test_staged_semantic_kind(db,stage,kind):
    p=proposal(actorName='Named official',actorRole='Other public official')
    p['fields']['stage']=stage
    x=row_for(db,batch(db,p)['receipts'][0]['id'])
    x=operation(db,'retry',x['id'],revision=x['revision'],url=p['url'])
    x=operation(db,'approve',x['id'],revision=x['revision'],fields=x['fields'],verified=True)
    assert operation(db,'export',x['id'],revision=x['revision'])['event']['kind']==kind
