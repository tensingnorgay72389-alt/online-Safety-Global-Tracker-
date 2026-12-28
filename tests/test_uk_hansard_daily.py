import base64,json
import pytest
from ts_monitor.uk_hansard_daily import *
from ts_monitor.evidence_sources import Source
from ts_monitor.historical_politics import capability
def enc(j):return json.dumps(j).encode()

def test_monthly_calendar_only_queues_listed_sittings():
    url=CAL+'?year=2026&month=12&house=Commons'
    rows=response(url,enc([{'House':'Commons','ItemDate':'2026-12-01T00:00:00'},{'House':'Commons','ItemDate':'2026-12-16T00:00:00'}]),'2026-12-14','2026-12-20')
    assert [r[3] for r in rows if r[0]=='metadata']==['2026-12-01','2026-12-16']
    assert [r[3] for r in rows if r[0]=='doc']==['2026-12-16']
    assert response(url,enc([]),'2026-12-14','2026-12-20')[0][0]=='scope_gap'
    with pytest.raises(ValueError):response(url,enc([{'House':'Lords','ItemDate':'2026-12-01T00:00:00'}]))
    s=CAL+'?house=Commons'
    assert len(windows(s,'2024-12-28','2026-12-27'))==25
    assert capability(Source('gb','debates','Commons',s))[0]=='archive-indexed'

def test_whole_day_and_separate_committee_census():
    u=PDFS+'?date=2026-12-01&house=Commons'
    common={'House':'Commons','SittingDate':'2026-12-01T00:00:00','PdfSize':1000}
    whole={**common,'IsDebateSectionPdf':False,'SectionExternalId':None,'Title':None}
    key='a4579016-d6f9-4003-88c3-f1261b8c44ee'
    committee={**common,'IsDebateSectionPdf':True,'SectionExternalId':key,'Title':'Bill committee'}
    rows=response(u,enc([whole,committee]))
    assert len(rows)==2 and all(r[0]=='doc' for r in rows)
    assert rows[0][1]==pdf_url('2026-12-01','Commons')
    assert key in rows[1][1]
    assert response(u,enc([committee]))[-1][0]=='scope_gap'
    with pytest.raises(ValueError): response(u,enc([whole,whole]))

def test_original_pdf_validates_identity_size_and_type():
    u=pdf_url('2026-12-01','Commons')
    b=b'%PDF-1.6\nfixture text';j={'House':'Commons','SittingDate':'2026-12-01T00:00:00','IsDebateSectionPdf':False,'Size':len(b),'Title':None,'Data':base64.b64encode(b).decode()}
    r=response(u,enc(j),extract=lambda raw: 'All complete native speaker text.' if raw==b else '')
    assert r[0][0]=='body' and r[0][3]=='2026-12-01' and 'All complete native speaker text.' in r[0][4]
    for k,v in [('House','Lords'),('Size',1),('SittingDate','2026-12-02'),('Data','not PDF')]:
        with pytest.raises(ValueError):response(u,enc({**j,k:v}),extract=lambda raw:'x')
