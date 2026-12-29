import base64
import json
import pytest

from ts_monitor.uk_committees import ROOT, response, windows
from ts_monitor.official_records import index_urls, parse_page
from ts_monitor.evidence_sources import Source

def enc(obj):return json.dumps(obj).encode()

def test_date_windows_and_opaque_doc_ids():
    seed=ROOT+'/Publications'
    source=Source('gb','committee','Committee publications',seed)
    url=index_urls(source,'2026-12-21','2026-12-28')[0]
    assert 'StartDate=2026-12-21T00%3A00%3A00' in url
    assert 'EndDate=2026-12-28T23%3A59%3A59' in url
    row={'id':56495,'publicationStartDate':'2026-12-22T18:45:00','description':'Letter to ministers','committee':{'name':'Justice and Home Affairs Committee'},'documents':[{'documentId':319051,'files':[{'fileDataFormat':'OriginalFormat','fileName':'letter.pdf'}]}]}
    obj={'items':[row],'totalResults':2,'itemsPerPage':100}
    rows=list(parse_page(url,enc(obj),'application/json',source,since='2026-12-21',until='2026-12-28'))
    assert rows[0][0]=='metadata'
    assert rows[1][1]==ROOT+'/Publications/56495/Document/319051/OriginalFormat'
    assert rows[1][3]=='2026-12-22'
    assert rows[2][0]=='page' and 'Skip=1' in rows[2][1]
    with pytest.raises(ValueError):
        response(url,enc({**obj,'items':[dict(row,publicationStartDate='2026-12-20T23:59:00')]}))
    with pytest.raises(ValueError):
        response(url,enc({**obj,'items':[row,row]}))
    assert response(url,enc({'items':[],'totalResults':0,'itemsPerPage':100}))[0][0]=='scope_gap'

def test_oral_date_distinct_and_decoded_original():
    seed=ROOT+'/OralEvidence'
    url=windows(seed,'2026-12-21','2026-12-28')[0]
    row={'id':18529,'meetingDate':'2026-12-16T00:00:00','publicationDate':'2026-12-21T10:29:46','committeeBusinesses':[{'title':'Work of NESO'}],'committees':[{'name':'Energy Security'}],'document':{'files':[{'fileDataFormat':'OriginalFormat','fileName':'evidence.docx'},{'fileDataFormat':'Pdf','fileName':'evidence.pdf'}]}}
    r=response(url,enc({'items':[row],'totalResults':1,'itemsPerPage':100}))
    assert len(r)==2 and r[1][3]=='2026-12-21'
    assert 'heard 2026-12-16, published 2026-12-21' in r[1][2] and r[1][1].endswith('/Pdf')
    b=b'%PDF-1.7\nfixture';obj={'data':base64.b64encode(b).decode(),'fileSize':len(b),'fileDataFormat':'Pdf'}
    body=response(r[1][1],enc(obj),listing_title=r[1][2],listing_published=r[1][3],extract=lambda raw:'Full published transcript including named witness questions and answers.' if raw==b else '')
    assert body[0][0]=='body' and 'Open Parliament Licence' in body[0][4]
    with pytest.raises(ValueError):
        response(r[1][1],enc({**obj,'fileSize':1}),listing_title=r[1][2],listing_published=r[1][3],extract=lambda x:'wrong')

def test_business_detail_opening_and_submission_deadline():
    url=ROOT+'/CommitteeBusiness/9955'
    obj={'id':9955,'openDate':'2026-07-27T00:00:00','title':'Online Safety Act','scope':'<p>Consider implementation and enforcement</p>','openSubmissionPeriods':[],'closedSubmissionPeriods':[{'submissionType':'WrittenEvidence','startDate':'2026-07-27T10:00:00','endDate':'2026-09-21T16:00:00'}]}
    r=response(url,enc(obj),listing_published='2026-07-27')
    assert r[0][3]=='2026-07-27' and '2026-09-21T16:00:00' in r[0][4]
    with pytest.raises(ValueError):response(url,enc(obj),listing_published='2026-07-28')

def test_historical_capability():
    from ts_monitor.historical_politics import capability
    assert capability(Source('gb','debates','Committee oral evidence',ROOT+'/OralEvidence'))[0]=='archive-indexed'
