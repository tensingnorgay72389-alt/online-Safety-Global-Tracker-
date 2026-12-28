"""Read-only public document retrieval. No proxy, cookie jar, shell, renderer or model."""
import http.client as http
import ipaddress as ip
import socket, ssl, time, re, json, sys
from urllib.parse import urlsplit,urlunsplit,urljoin,quote,parse_qsl,urlencode,unquote
from urllib.robotparser import RobotFileParser
from bs4 import BeautifulSoup, Comment

class Blocked(ValueError):pass
class Failure(Exception):pass
AGENT='PublicPolicyReview'
LIMIT=1_500_000
def validate(url):
    if not isinstance(url,str) or len(url)>2048 or re.search(r'[\s\\\x00-\x1f\x7f]|%(?![0-9a-fA-F]{2})|%0[ad]',url,re.I):
        raise Blocked('Malformed URL')
    try:
        p=urlsplit(url)
        host=p.hostname or ''
        port=p.port
    except ValueError:raise Blocked('Malformed address')
    if p.scheme not in ('http','https') or not host or not p.netloc.isascii() or p.netloc.endswith(':') or '@' in p.netloc or port not in (None,443 if p.scheme=='https' else 80):
        raise Blocked('Use a public HTTP or HTTPS address without login or custom port')
    labels=host.split('.')
    if len(host)>253 or len(labels)<2 or not re.fullmatch('[a-z]{2,63}',labels[-1]) or any(not re.fullmatch('[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?',l) for l in labels):
        raise Blocked('A public domain name is required')
    if labels[-1] in ('internal','local','localhost','localdomain','home','lan','arpa','onion','test','invalid','example','corp') or any(l in ('localhost','metadata','instance-data','metadata-google-internal') for l in labels):
        raise Blocked('Local or metadata address')
    if any(re.search(r'token|password|signature|credential|secret|session|(^|[-_])(key|auth|sig|code|api_?key)($|[-_])',k,re.I) for k,v in parse_qsl(p.query,keep_blank_values=True)):
        raise Blocked('Use a public link without credentials or access tokens')
    return urlunsplit((p.scheme,host,quote(p.path or '/',safe="/%:@-._~!$&'()*+,;="),quote(p.query,safe="%/?@:!$&'()*+,;=-._~"),''))

def normal(url):
    p=urlsplit(validate(url))
    fields=sorted((k,v) for k,v in parse_qsl(p.query,keep_blank_values=True) if not k.lower().startswith('utm_') and k.lower() not in ('fbclid','gclid'))
    return urlunsplit((p.scheme,p.hostname,p.path.rstrip('/'),urlencode(fields),''))
def resolve(host,port):
    # Use the absolute name to avoid resolver search domains. Never resolve again at connection time.
    answers=socket.getaddrinfo(host+'.',port,type=socket.SOCK_STREAM)
    if not answers:raise Failure('DNS returned no addresses')
    for fam,_,_,_,addr in answers:
        a=ip.ip_address(addr[0])
        if (fam not in (socket.AF_INET,socket.AF_INET6) or not a.is_global or a.is_multicast or a.is_reserved or
            a.is_unspecified or (a.version==4 and a in ip.ip_network('192.0.0.0/24')) or a.is_loopback or a.is_link_local or a.is_private or a==ip.ip_address('168.63.129.16') or
            (a.version==6 and (a.ipv4_mapped or a.sixtofour or a.teredo or a not in ip.ip_network('2000::/3') or a in ip.ip_network('2001::/23') or a in ip.ip_network('3fff::/20')))):
            raise Blocked('Non-public or special-purpose network address')
    return answers[0][0],answers[0][4]

def request(url,limit):
    p=urlsplit(validate(url))
    port=443 if p.scheme=='https' else 80
    family,address=resolve(p.hostname,port)
    conn=http.HTTPConnection(p.hostname,port,timeout=4)
    sock=socket.socket(family,socket.SOCK_STREAM)
    try:
        sock.settimeout(4)
        sock.connect(address)
        if p.scheme=='https':
            sock=ssl.create_default_context().wrap_socket(sock,server_hostname=p.hostname)
        conn.sock=sock
        # Send exactly one request on the pinned socket. Preserve Host and TLS SNI.
        conn.auto_open=False
        conn.request('GET',p.path+('?'+p.query if p.query else ''),headers={'Host':p.hostname,'User-Agent':AGENT+'/1.0','Accept':'text/html,text/plain,application/pdf','Accept-Encoding':'identity','Connection':'close'})
        r=conn.getresponse()
        with r:
            if r.status!=200:return r.status,r.getheader('Location',''),'',b''
            if r.getheader('Content-Encoding','identity').lower()!='identity':raise Failure('Unsupported encoding')
            mime=r.headers.get_content_type()
            if not r.getheader('Content-Type') or mime not in ('text/plain','text/html','application/xhtml+xml','application/pdf'):
                raise Failure('Unsupported content type')
            if r.length is not None and r.length>limit:raise Failure('Response too large')
            raw=r.read(limit+1)
            if len(raw)>limit:raise Failure('Response too large')
            if r.length:raise Failure('Incomplete response')
            if b'\x00' in raw and mime!='application/pdf':
                # Some Federal Register HTML pages have isolated nulls in the printed text.
                if mime!='text/html' or raw.count(b'\x00')>8 or not raw.lstrip().lower().startswith((b'<html',b'<!doctype html')):
                    raise Failure('Binary document')
            return 200,'',mime,raw
    finally:
        sock.close()
        conn.close()

def retrieve(url,get=request):
    seen=set()
    url=validate(url)
    root=urlsplit(url).hostname
    rules=None
    for hop in range(4):
        if url in seen:raise Blocked('Redirect loop')
        seen.add(url)
        p=urlsplit(url)
        if rules is None:
            status,_,mime,raw=get(urljoin(url,'/robots.txt'),256000)
            if status not in (200,404,410):raise Blocked('Robots rules unavailable')
            rules=RobotFileParser()
            if status==200 and mime!='text/plain':raise Blocked('Invalid robots content')
            rules.parse(raw.decode('utf8','replace').splitlines())
        if not rules.can_fetch(AGENT,url):raise Blocked('Robots restriction')
        delay=rules.crawl_delay(AGENT) or 1
        rate=rules.request_rate(AGENT)
        if rate:delay=max(delay,rate.seconds/max(rate.requests,1))
        if delay>4:raise Blocked('Source requires a longer crawl interval')
        if get is request:time.sleep(delay)
        status,loc,mime,raw=get(url,LIMIT)
        if status in (301,302,303,307,308):
            if not loc or hop==3 or re.search(r'[\x00-\x20\\]',loc):raise Blocked('Invalid or excessive redirects')
            nxt=validate(urljoin(url,loc))
            dest=urlsplit(nxt)
            if dest.hostname!=root or (p.scheme=='https' and dest.scheme!='https'):raise Blocked('Cross-host or insecure redirect')
            if p.scheme!=dest.scheme:rules=None
            url=nxt
            continue
        if status in (401,403,429):raise Blocked('HTTP '+str(status))
        if status!=200:raise Failure('HTTP '+str(status))
        if mime not in ('text/html','text/plain','application/xhtml+xml','application/pdf') or len(raw)>LIMIT:raise Failure('Unsupported or oversized document')
        return extract(raw,mime,url)

def extract(raw,mime,url):
    import hashlib
    result=dict(final=url,digest=hashlib.sha256(raw).hexdigest(),title='',publisher='',dateHint='',dateSource='',mime=mime)
    if mime=='application/pdf':
        from io import BytesIO
        from pypdf import PdfReader
        if not raw.startswith(b'%PDF-') or len(raw)>LIMIT:raise Failure('Invalid or oversized PDF')
        try:
            doc=PdfReader(BytesIO(raw),strict=True)
            if doc.is_encrypted:raise Failure('Encrypted PDF unsupported')
            page_count=len(doc.pages)
            if page_count>25:raise Failure('PDF exceeds 25-page review limit')
            parts=[]
            for page in doc.pages:
                parts.append(page.extract_text() or '')
                if sum(map(len,parts))>22000:break
            text=' '.join(parts)
            result['title']=''
            result['pdfPages']=page_count
            result['dateSource']='No verified PDF action date; check source'
        except Failure:raise
        except Exception:raise Failure('PDF text extraction failed')
    elif mime=='text/plain':text=raw.decode('utf8','replace')
    else:
        soup=BeautifulSoup(raw.replace(b'\x00',b' '),'html.parser')
        for tag in soup.select('style,script,iframe,object,svg,form,noscript,template,[hidden],[aria-hidden=true]'):tag.decompose()
        for part in soup.find_all(string=lambda x:isinstance(x,Comment)):part.extract()
        def attr(selector,name='content'):
            tag=soup.select_one(selector)
            return str(tag.get(name,'')).strip()[:240] if tag else ''
        title=soup.select_one('h1') or soup.title
        result['title']=title.get_text(' ',strip=True)[:240] if title else ''
        result['publisher']=attr('meta[property="og:site_name"],meta[name="publisher"]')
        for selector,field in [('meta[property="article:published_time"],meta[name="datePublished"],meta[name="DC.date.issued"]','content'),('article time[datetime],main time[datetime]','datetime')]:
            value=attr(selector,field)
            if value:
                result.update(dateHint=value[:10],dateSource='publication metadata' if field=='content' else 'page time element · verify meaning')
                break
        text=(soup.select_one('article') or soup.select_one('main') or soup.body or soup).get_text(' ',strip=True)
    text=' '.join(text.split())
    if urlsplit(url).hostname=='www.govinfo.gov' and '/FR-' in url and not result['dateHint']:
        from datetime import datetime
        m=re.search(r'Federal Register.{0,110}?([A-Z][a-z]+ [0-9]{1,2}, [0-9]{4})',result['title']+' '+text[:350])
        if m:
            try:result.update(dateHint=datetime.strptime(m[1],'%B %d, %Y').date().isoformat(),dateSource='Federal Register issue date · check effective date separately')
            except ValueError:pass
    if urlsplit(url).hostname=='www.govinfo.gov' and '/FR-' in url:
        # Front matter outranks references to prior proposals in a final rule.
        head=text[:5500]
        body=re.search(r'\bAGENCY:\s*(.{1,200}?)\s+ACTION:\s*(.{1,160}?)(?=\s+(?:-{3,}|SUMMARY:|DATES:))',head)
        if body:
            result.update(publisher=body[1].rstrip('.'),actionLabel=body[2].rstrip('.'))
            title=re.search(r'RIN [A-Za-z0-9-]+ (.{5,210}?) AGENCY:',head)
            if title:result['title']=title[1]
    if re.search('verify you are human|just a moment[.]{3}|captcha challenge|access denied',result['title']+' '+text[:160],re.I):raise Blocked('Access challenge')
    result.update(status='retrieved' if text else 'empty',text=text[:22000],truncated=len(text)>22000)
    if mime=='application/pdf' and not text:result['reason']='No extractable PDF text; scanned PDF requires manual review or offline OCR'
    return result

if __name__=='__main__':
    # Subprocess timeout is also enforced by the worker. Bound memory/CPU on Linux.
    if sys.platform.startswith('linux'):
        import resource
        resource.setrlimit(resource.RLIMIT_AS,(512*1024*1024,512*1024*1024))
        resource.setrlimit(resource.RLIMIT_CPU,(12,12))
    try:res=retrieve(sys.stdin.read())
    except Blocked as e:res=dict(status='blocked',reason=str(e))
    except Failure as e:res=dict(status='failed',reason=str(e))
    except Exception as e:res=dict(status='failed',reason=type(e).__name__)
    print(json.dumps(res))
