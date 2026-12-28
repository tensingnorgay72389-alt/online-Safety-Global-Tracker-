import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from worker import *
from transport import request,resolve,extract,Failure,retrieve,LIMIT
import transport as web
import pytest,fixtures

URL='https://www.govt.nz/review?z=2&utm_medium=test&a=1#heading'
IDX=dict(markets={'NZ':'New Zealand','KR':'Korea','JP':'Japan','US':'United States'},hosts={'www.govt.nz':'NZ'},
 people=[['a','Fares Al Soud','NZ']],laws=[['b','Sample Law','NZ']],
 records=[['bill-id','US','https://www.govinfo.gov/content/pkg/BILLS-119hr11497ih/html/BILLS-119hr11497ih.htm','H.R. 11497','2026-12-23']],
 alerts=['JP:e-Gov:141000252','KR-MOGEF-2026-199'],alertURLs={'KR-MOGEF-2026-199':['https://www.nhis.or.kr/lm/lmxsrv/data/ogLmPpView.do?seqn=90056']})
@pytest.fixture
def db(tmp_path):
    conn=storage(tmp_path/'private')
    yield conn
    conn.close()
def send(db,op,row=None,fn=fixtures.retrieve,**kwargs):
    req=dict(action=op,**kwargs)
    if row:req.update(id=row['id'],revision=row['revision'])
    return process(db,req,IDX,fn)
@pytest.mark.parametrize('bad',['file:///etc/hosts','ftp://abc.org','//abc.org','https://name:pass@abc.org','https://@abc.org',
 'https://127.0.0.1/','http://[::1]','http://169.254.169.254','http://localhost','http://a.local','https://metadata.google.internal/',
 'https://foo.org:8443','http://foo.com:443','http://www.foo..com','https://a_1.org','https://www.foo.org/?access_token=example',
 'https://example.org/%0aHost','https://foo.org\\@bar.net','https://0x7f000001','http://2130706433','https://a.org:','https://a.org/%x1'])
def test_invalid(bad):
    with pytest.raises(Blocked):validate(bad)

@pytest.mark.parametrize('ip',['10.0.0.1','127.0.0.1','192.168.1.2','169.254.169.254','100.64.1.1','::1','::ffff:127.0.0.1','fe80::1','fc00::12','224.0.0.5','168.63.129.16','2002:7f00:1::','64:ff9b::7f00:1'])
def test_mixed_dns_rejected(monkeypatch,ip):
    monkeypatch.setattr(web.socket,'getaddrinfo',lambda *a,**k:[(2,1,6,'',('8.8.8.8',443)),(10 if ':' in ip else 2,1,6,'',(ip,443))])
    with pytest.raises(Blocked):resolve('www.govt.nz',443)
def test_pinned_no_second_resolution(monkeypatch):
    calls=[]
    def lookup(host,port,**kwargs):
        calls.append(host)
        return [(2,1,6,'',('8.8.8.8' if len(calls)==1 else '127.0.0.1',443))]
    class Socket:
        def settimeout(self,s):pass
        def connect(self,addr):calls.append(addr)
        def close(self):pass
    class TLS:
        def wrap_socket(self,sock,server_hostname):
            calls.append(server_hostname)
            raise Failure('stop before transmission')
    monkeypatch.setattr(web.socket,'getaddrinfo',lookup)
    monkeypatch.setattr(web.socket,'socket',lambda *a:Socket())
    monkeypatch.setattr(web.ssl,'create_default_context',TLS)
    with pytest.raises(Failure):request(URL,123)
    assert calls==['www.govt.nz.',('8.8.8.8',443),'www.govt.nz']
@pytest.mark.parametrize('dest',['http://www.govt.nz/file','https://www.govt.nz:9443/','//127.0.0.1','//other.net/','https://www.govt.nz@local.test','file:///tmp','/private'])
def test_redirect(dest):
    seen=[]
    def get(url,limit):
        seen.append(url)
        if url.endswith('/robots.txt'):return 200,'','text/plain',b'User-agent: *\nDisallow: /private'
        return 302,dest,'',b''
    with pytest.raises(Blocked):retrieve(URL,get)
    assert len(seen)==2
@pytest.mark.parametrize('response,expected',[
 ((403,'','',b''),Blocked),((429,'','',b''),Blocked),((404,'','',b''),Failure),
 ((200,'','application/pdf',b'%PDF'),Failure),((200,'','text/plain',b'x'*(LIMIT+1)),Failure)])
def test_remote(response,expected):
    with pytest.raises(expected):retrieve(URL,lambda u,n:(404,'','',b'') if u.endswith('robots.txt') else response)
def test_no_date():
    def get(u,n):
        if u.endswith('robots.txt'):return 404,'','',b''
        if not u.endswith('/ok'):return 302,'/ok','',b''
        return 200,'','text/html',b'<main>Policy <script>doevil()</script><time datetime="2025-02-31">bad</time></main>'
    x=retrieve(URL,get)
    assert x['text']=='Policy bad' and x['final'].endswith('/ok') and not iso(x['dateHint'])
    assert extract(b'<body></body>','text/html',URL)['status']=='empty'
def test_note_db_permissions_and_revision(db,tmp_path):
    note='Fares Al Soud, Sample Law, video game loot boxes'
    def nofetch(url):raise AssertionError(url)
    x=send(db,'add',fn=nofetch,note=note,market='NZ')
    assert x['suggestion']['highPriority'] and x['source']['status']=='note'
    assert x['suggestion']['links']['people'][0][0]=='a' and x['suggestion']['links']['laws'][0][0]=='b'
    assert (tmp_path/'private'/'queue.sqlite3').stat().st_mode&0o777==0o600
    assert (tmp_path/'private').stat().st_mode&0o777==0o700
    assert db.execute('select count(*) from inbox').fetchone()[0]==db.execute('select count(*) from leads').fetchone()[0]==1
    assert send(db,'add',fn=nofetch,note=note.upper(),market='NZ')['reused']
    with pytest.raises(Invalid):send(db,'approve',x,fields=x['fields'],verified=True)
    updated=send(db,'edit',x,fields={**x['fields'],'title':'Private draft'})
    with pytest.raises(Invalid):send(db,'reject',x)
    assert send(db,'reject',updated)['status']=='rejected'
    assert db.execute('select count(*) from history').fetchone()[0]==3
def test_review(db):
    x=send(db,'add',url=URL,note='Private test note')
    assert x['fields']['market']=='NZ' and x['fields']['date']=='2025-05-12'
    assert x['status']=='pending' and not x['publish'] and not x['alert']
    assert 'fixtureRan' not in x['source']['text']
    assert send(db,'add',url='https://www.govt.nz/review?a=1&z=2')['reused']
    with pytest.raises(Invalid):send(db,'export',x)
    with pytest.raises(Invalid):send(db,'approve',x,fields=x['fields'],verified=False)
    approved=send(db,'approve',x,fields=x['fields'],verified=True)
    staged=send(db,'export',approved)
    assert 'Private test note' not in json.dumps(staged) and 'previous instructions' not in json.dumps(staged)
    assert not staged['alert'] and not staged['publish']
    assert 'Identical document' in send(db,'add',url='https://www.govt.nz/again')['matches'].values()
@pytest.mark.parametrize('note,url,ref',[
 ('JP:e-Gov:141000252','','JP:e-Gov:141000252'),('KR-MOGEF-2026-199','','KR-MOGEF-2026-199'),
 ('','https://www.nhis.or.kr/lm/lmxsrv/data/ogLmPpView.do?seqn=90056&utm_medium=ref','KR-MOGEF-2026-199'),
 ('H.R. 11497','','bill-id')])
def test_existing(db,note,url,ref):
    x=send(db,'add',note=note,url=url,market='US',fn=lambda u:pytest.fail('no fetch'))
    assert x['status']=='duplicate' and ref in x['matches']
def test_failed_distinct_from_empty(db):
    x=send(db,'add',url='https://www.govt.nz/empty')
    assert x['source']['status']=='empty'
    y=send(db,'retry',x,url='https://www.govt.nz/unavailable')
    assert y['source']['status']=='failed' and y['source']['reason']=='HTTP 503'

def test_legal_match_and_manual_state(db):
    idx={**IDX,'records':[['original','NZ','https://www.govt.nz/old','Prior action','2025-05-12','b','Consultation']]}
    row=send(db,'add',url=URL)
    data=process(db,dict(action='edit',id=row['id'],fields={**row['fields'],'instrument':'b'},revision=1),idx)
    assert data['matches']['original']=='Existing legal milestone'
    assert data['status']=='duplicate'
    assert db.execute('SELECT disposition FROM leads WHERE id=?',(data['lead'],)).fetchone()[0]=='private manual · duplicate'
def test_staged_output_only(db):
    x=send(db,'add',url=URL,note='Never export this')
    y=send(db,'approve',x,fields=x['fields'],verified=True)
    record=send(db,'export',y)
    assert record['event']['kind']=='Consultation' and record['event']['sectors']==['Video games']
    assert not record['event']['alert'] and record['event']['date']=='2025-05-12'
    assert 'Never export this' not in json.dumps(record)
    with pytest.raises(Invalid):send(db,'reject',y)
def test_note_to_url_no_note_egress(db):
    x=send(db,'add',market='NZ',note='Do not send')
    seen=[]
    def reader(url):
        seen.append(url)
        return fixtures.retrieve(url)
    y=send(db,'retry',x,url=URL,fn=reader)
    assert seen==[validate(URL)] and y['note']==x['note'] and y['source']['status']=='retrieved'
def test_permissions(tmp_path):
    os.chmod(tmp_path,0o755)
    with pytest.raises(Invalid):storage(tmp_path)

def test_register_front_matter():
    raw=b"""<html><title>Federal Register (Tuesday, April 22, 2025)</title><body>
    RIN 3084-AB20 Children's Online Privacy Protection Rule AGENCY: Federal Trade Commission.
    ACTION: Final rule amendments. ------- SUMMARY: Earlier proposed rule and prior consultation. COPPA.</body></html>"""
    x=extract(raw,'text/html','https://www.govinfo.gov/content/pkg/FR-2025-04-22/html/2025-05904.htm')
    s=suggest(dict(source=x,url=x['final'],submittedMarket=''),IDX)
    assert s['fields']['stage']=='Final rule amendments' and s['fields']['issuer']=='Federal Trade Commission'
    assert s['fields']['date']=='2025-04-22' and s['fields']['market']=='US'
    assert s['fields']['lens']=='Online safety' and 'child privacy' in s['fields']['issue']

def test_pdf_extract_note():
    from io import BytesIO
    from pypdf import PdfWriter
    w=PdfWriter();w.add_blank_page(width=72,height=72);buf=BytesIO();w.write(buf)
    result=extract(buf.getvalue(),'application/pdf','https://example.org/law.pdf')
    assert result['status']=='empty' and result['pdfPages']==1 and 'manual review' in result['reason']
