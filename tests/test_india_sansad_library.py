import json
import pytest
from urllib.parse import parse_qs,urlsplit
from ts_monitor.india_sansad_library import BASE,COLLECTION,SEARCH,SEED,response,windows
from ts_monitor.official_records import index_urls,parse_page
from ts_monitor.evidence_sources import Source
from ts_monitor.historical_politics import capability

UID='11111111-1111-4111-8111-111111111111'
BID='22222222-2222-4222-8222-222222222222'
FID='33333333-3333-4333-8333-333333333333'
ITEM=BASE+'/core/items/'+UID
BUNDLE=BASE+'/core/bundles/'+BID
FILE=BASE+'/core/bitstreams/'+FID+'/content'
SOURCE=Source('in','committee','Official committee reports',SEED)
def enc(x):return json.dumps(x).encode()
def hit(issued='2026-12-24',uid=UID):
    url=BASE+'/core/items/'+uid
    return {'_links':{'indexableObject':{'href':url}},'_embedded':{'indexableObject':{'uuid':uid,'name':'Original report','withdrawn':False,'discoverable':True,'metadata':{'dc.date.issued':[{'value':issued}],'dc.date.accessioned':[{'value':'2026-12-28'}]},'_links':{'bundles':{'href':url+'/bundles'}}}}}
def index(rows,total=1,pages=1):
    return {'_embedded':{'searchResult':{'page':{'number':0,'size':10,'totalElements':total,'totalPages':pages},'_embedded':{'objects':rows}}}}
def test_index_and_older_cutoff():
    url=index_urls(SOURCE,'2026-12-21','2026-12-28')[0]
    assert parse_qs(urlsplit(url).query)['scope']==[COLLECTION]
    r=list(parse_page(url,enc(index([hit()])), 'application/hal+json',SOURCE,since='2026-12-21',until='2026-12-28'))
    assert r==[('metadata',ITEM,'Original report','2026-12-24',''),('doc',ITEM+'/bundles','Original report','2026-12-24','')]
    old=response(url,enc(index([hit('2026-12-03')],13447,1345)),since='2026-12-21',until='2026-12-28')
    assert len(old)==1 and old[0][0]=='metadata'
    more=response(url,enc(index([hit()],11,2)),since='2026-12-21',until='2026-12-28')
    assert more[-1][0]=='page' and 'page=1' in more[-1][1]
    assert response(url,enc(index([hit('2026')])))[0][0]=='undated'
    with pytest.raises(ValueError):response(url,enc(index([hit(),hit()],2,1)))

def test_bundle_chain_original_only_and_body():
    bundles={'page':{'totalPages':1,'totalElements':2},'_embedded':{'bundles':[{'uuid':BID,'name':'ORIGINAL','_links':{'bitstreams':{'href':BUNDLE+'/bitstreams'}}},{'uuid':UID,'name':'TEXT'}]}}
    r=response(ITEM+'/bundles',enc(bundles),listing_title='Original report',listing_published='2026-12-24')
    assert r==[('doc',BUNDLE+'/bitstreams','Original report','2026-12-24','')]
    files={'page':{'totalPages':1,'totalElements':1},'_embedded':{'bitstreams':[{'uuid':FID,'bundleName':'ORIGINAL','name':'report.pdf','_links':{'content':{'href':FILE}}}]}}
    r=response(BUNDLE+'/bitstreams',enc(files),listing_title='Original report',listing_published='2026-12-24')
    assert r[0][1]==FILE
    result=response(FILE,b'%PDF-1.7',listing_title='Original report',listing_published='2026-12-24',extract=lambda b:'Full actual report including government evidence and committee recommendations.')
    assert result[0][0]=='body' and result[0][3]=='2026-12-24'
    files['_embedded']['bitstreams'][0]['_links']['content']['href']='https://example.com/document.pdf'
    with pytest.raises(ValueError):response(BUNDLE+'/bitstreams',enc(files),listing_title='Original report',listing_published='2026-12-24')

def test_historical():
    assert capability(SOURCE)[0]=='archive-indexed'
    seeds=windows(SEED,'2024-12-29','2026-12-28')
    assert len(seeds)==3
    assert parse_qs(urlsplit(seeds[0]).query)['f.dateIssued']==['2026,equals']
