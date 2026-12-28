"""One-off nonpriority-market source inventory and bounded public acquisition.

Separate from weekly and two-year political collection. This is a baseline
source census, not a legal classifier, not full-text or enforcement certification,
and never updates the public register. Raw data is private and resumable.
"""
from __future__ import annotations
import argparse, collections, csv, dataclasses, datetime, hashlib, json, os, pathlib, re, subprocess, tempfile, time
from urllib.parse import urlsplit, urlunsplit, urljoin
from html.parser import HTMLParser
from urllib.request import Request, urlopen, HTTPRedirectHandler, build_opener
from urllib.error import HTTPError, URLError
from concurrent.futures import ThreadPoolExecutor, as_completed
from threading import Lock
from bs4 import BeautifulSoup
import yaml
from .paths import repo_root
from .weekly_markets import MARKETS

ROOT=repo_root()
PRIVATE=ROOT/'out/private/global-baseline'
MAX_BYTES=12_000_000
SOCIAL={'twitter.com','x.com','linkedin.com','facebook.com','youtube.com','instagram.com','tiktok.com'}
CHANNEL_ORDER={'legislation':0,'official-legislation':0,'law':0,'gazette':0,'regulations':0,'bills':1,'consultations':1,'enforcement':1,'drafts':1,'legislature-bills':1,'newsroom':2,'regulator_newsroom':2,'news':3,'press':3,'home':4,'debates':5}
# Broad multilingual discovery is a shortlist, not a legal applicability decision.
LEXICAL=re.compile(r'online safety|child online|social media|social network|video games?|loot box|online gaming|artificial intelligence|chatbot|age assurance|age verif|online harms|intermediar|takedown|platform regulation|plateforme numérique|réseaux sociaux|jeux vidéo|intelligence artificielle|protection des mineurs|contenus? illicites?|cybercriminalité|transactions électroniques|hébergeur|redes sociales|videojuegos|inteligencia artificial|seguridad en línea|protección de menores|cajas de botín|intermediarios|redes sociais|jogos eletrônicos|jogos electrónicos|inteligência artificial|proteção de menores|plataformas digitais|künstliche intelligenz|soziale medien|jugendschutz|altersverifikation|videospiele|sosyal medya|yapay zekâ|социальн\w+ сет|искусственн\w+ интеллект|видеоигр|وسائل التواصل|الذكاء الاصطناعي|الألعاب الإلكترونية|حماية الأطفال|オンライン安全|ソーシャルメディア|人工知能|온라인 안전|인공지능|온라인 게임|安全上网|网络游戏|人工智能|社交媒體',re.I)

@dataclasses.dataclass(frozen=True)
class Route:
    market:str
    kind:str
    institution:str
    url:str
    origin:str
    @property
    def id(self):
        return hashlib.sha256((self.market+'\0'+self.url).encode()).hexdigest()[:32]


def public(url):
    try:
        p=urlsplit(url)
        if p.scheme not in ('https','http') or p.username or p.password or not p.hostname or p.port not in (None,80,443):return ''
        host=p.hostname.lower()
        if '.' not in host or host.endswith(('.local','.internal','.localhost')) or re.fullmatch(r'[\d.:]+',host) or any(host==s or host.endswith('.'+s) for s in SOCIAL):return ''
        if re.search(r'(?:^|&)(?:token|api[_-]?key|access[_-]?key|password|signature)=',p.query,re.I):return ''
        return urlunsplit((p.scheme,p.netloc,p.path or '/',p.query,''))
    except (ValueError,TypeError):return ''


def plan(root=ROOT):
    markets={x['id']:x['country'] for x in json.loads((root/'dashboard/data/markets.json').read_text())['markets']}
    remaining={k:v for k,v in markets.items() if k.lower() not in MARKETS}
    routes={}
    def add(m,kind,name,url,origin):
        m=str(m or '').upper();u=public(url or '')
        if m not in remaining or not u:return
        r=Route(m,str(kind or 'home'),str(name or m),u,origin)
        key=(m,u)
        if key not in routes or CHANNEL_ORDER.get(r.kind,3)<CHANNEL_ORDER.get(routes[key].kind,3):routes[key]=r
    for r in json.loads((root/'data/official_sources.json').read_text())['sources']:
        if r.get('poll') is not False and str(r.get('poll')).upper()!='FALSE':
            add(r.get('market_id'),r.get('endpoint_kind'),r.get('source_name'),r.get('url'),'official inventory')
    for r in yaml.safe_load((root/'config/sources.yaml').read_text())['sources']:
        if r.get('official'):add(r.get('jurisdiction'),r.get('role'),r.get('name'),r.get('url'),'official catalogue')
    for r in yaml.safe_load((root/'config/regulators.yaml').read_text())['bodies']:
        for t in r.get('scrape_targets',[]):
            if t.get('official'):add(r.get('jurisdiction'),t.get('role'),t.get('name'),t.get('url'),'regulator catalogue')
    for x in json.loads((root/'dashboard/data/regulations.json').read_text())['regulations']:
        add(x.get('jurisdiction_id'),'legislation',x.get('name'),x.get('source_url'),'existing register primary anchor')
    with (root/'config/global_baseline_sources.tsv').open() as f:
        for r in csv.DictReader(f,delimiter='\t'):add(r['market'],r['kind'],r['institution'],r['url'],'baseline discovery')
    grouped=collections.defaultdict(list)
    for r in routes.values():grouped[r.market].append(r)
    for g in grouped.values():g.sort(key=lambda r:(CHANNEL_ORDER.get(r.kind,3),r.url))
    # Fair market-first scheduling before deeper catalogue routes.
    ordered=[]
    while any(grouped.values()):
        for m in sorted(grouped):
            if grouped[m]:ordered.append(grouped[m].pop(0))
    covered={r.market for r in ordered}
    return {'markets':remaining,'routes':ordered,'no_configured_routes':sorted(set(remaining)-covered)}


class PublicRedirect(HTTPRedirectHandler):
    def redirect_request(self,req,fp,code,msg,headers,newurl):
        if not public(newurl):raise ValueError('unsafe_redirect')
        return super().redirect_request(req,fp,code,msg,headers,newurl)


def capture(r:Route,raw_dir:pathlib.Path,opener=None):
    stamp=datetime.datetime.now(datetime.timezone.utc).isoformat()
    result={**dataclasses.asdict(r),'id':r.id,'checked':stamp,'status':'failed','http_status':None,'bytes':0,'text_chars':0,'candidate_links':0}
    opener=opener or build_opener(PublicRedirect())
    try:
        # Standard public read only; no login, private endpoints or access workaround.
        with opener.open(Request(r.url,headers={'User-Agent':'PublicPolicyBaseline/1.0','Accept':'text/html,application/pdf,application/json,*/*;q=0.8'}),timeout=15) as resp:
            result.update(http_status=resp.status,final_url=resp.geturl())
            if not public(resp.geturl()):raise ValueError('unsafe_redirect')
            b=resp.read(MAX_BYTES+1);result['bytes']=len(b)
            if len(b)>MAX_BYTES:result.update(status='oversize');return result
            h=hashlib.sha256(b).hexdigest();result['sha256']=h
            (raw_dir/h).write_bytes(b)
            if b.startswith(b'%PDF'):
                with tempfile.NamedTemporaryFile(suffix='.pdf') as f:
                    f.write(b);f.flush()
                    run=subprocess.run(['pdftotext','-layout',f.name,'-'],capture_output=True,timeout=35)
                if run.returncode:result.update(status='pdf_unparsed');return result
                txt=run.stdout.decode('utf8','replace')
                result['pdf_pages_extracted']=len([p for p in txt.split('\f') if p.strip()])
                result['status']='pdf_text' if len(txt.strip())>=120 else 'pdf_scanned_or_unparsed'
            else:
                s=BeautifulSoup(b,'html.parser')
                for e in s.select('script,style,nav,footer,noscript'):e.decompose()
                txt=s.get_text(' ',strip=True)
                if s.title:result['title']=s.title.get_text(' ',strip=True)[:200]
                same_host=urlsplit(resp.geturl()).hostname
                links=[]
                for a in s.select('a[href]'):
                    href=public(urljoin(resp.geturl(),a['href']))
                    if href and urlsplit(href).hostname==same_host and LEXICAL.search(a.get_text(' ',strip=True)+' '+href):
                        links.append(href)
                result['candidate_links']=len(set(links))
                result['status']='html_retrieved' if len(txt)>=120 else 'empty_or_interstitial'
            result['text_chars']=len(txt);result['lexical_hits']=len(list(LEXICAL.finditer(txt)))
            if re.search(r'verify (?:that )?you are human|checking your browser|access denied|captcha',txt[:3000],re.I):result['status']='interstitial'
            # Acquisition is not a determination of laws, actual policy relevance,
            # source completeness, legal status or qualifying enforcement.
            return result
    except HTTPError as e:result.update(status='http_error',http_status=e.code)
    except (URLError,TimeoutError,OSError,ValueError,subprocess.SubprocessError) as e:result.update(status='failed',error=type(e).__name__)
    return result


def bootstrap(folder):
    '''Resume public route outcomes even if private raw evidence is unavailable.'''
    folder.mkdir(mode=0o700,parents=True,exist_ok=True)
    ledger=folder/'route-audit.jsonl'
    published=ROOT/'data/global_baseline_route_audit.jsonl'
    if not ledger.exists() and published.exists():
        ledger.write_text(published.read_text())
    return ledger

def export_ledger(folder,target):
    '''Export only public route IDs/outcomes; never downloaded bodies or extracted text.'''
    ledger=bootstrap(folder)
    fields=('market','kind','institution','url','origin','id','checked','status','http_status','bytes','text_chars','candidate_links','pdf_pages_extracted','sha256')
    rows={}
    if ledger.exists():
        for line in ledger.read_text().splitlines():
            r=json.loads(line)
            if public(r.get('url','')):rows[r['id']]={k:r[k] for k in fields if k in r}
    target.write_text(''.join(json.dumps(r,ensure_ascii=False)+'\n' for r in rows.values()))

def discover_candidates(folder,routes):
    '''Replay only locally retained official HTML. Candidates require review;
    do not auto-fetch or claim downstream source coverage.'''
    ledger=bootstrap(folder)
    if not ledger.exists():return []
    approved={(r.market,r.url) for r in routes}
    result={}
    for line in ledger.read_text().splitlines():
        r=json.loads(line)
        if r.get('status')!='html_retrieved' or not r.get('sha256'):continue
        raw=folder/'raw'/r['sha256']
        if not raw.is_file():continue  # durable metadata is not a saved body
        u=public(r.get('final_url') or r['url'])
        if not u:continue
        h=urlsplit(u).hostname
        # Bound replay cost and parse only anchor links, without constructing
        # a complete DOM for potentially multi-megabyte government indexes.
        class Anchors(HTMLParser):
            def __init__(self):
                super().__init__(convert_charrefs=True);self.href=None;self.parts=[];self.links=[]
            def handle_starttag(self,tag,attrs):
                if tag=='a':self.href=dict(attrs).get('href');self.parts=[]
            def handle_data(self,data):
                if self.href:self.parts.append(data)
            def handle_endtag(self,tag):
                if tag=='a' and self.href:
                    self.links.append((self.href,' '.join(' '.join(self.parts).split())))
                    self.href=None;self.parts=[]
        a=Anchors()
        with raw.open('rb') as f:a.feed(f.read(3_000_000).decode('utf8','replace'))
        for href,title in a.links:
            target=public(urljoin(u,href))
            if not target or urlsplit(target).hostname!=h or target==u or not LEXICAL.search(title+' '+target):continue
            key=(r['market'],target)
            if key in approved:continue
            result.setdefault(key,{'market':r['market'],'url':target,'parent':r['url'],'title':title[:200],'origin_route_id':r['id'],'status':'unreviewed candidate link'})
    return sorted(result.values(),key=lambda x:(x['market'],x['url']))


def batch(routes,folder,limit=80,workers=5):
    folder.mkdir(mode=0o700,parents=True,exist_ok=True);raw=folder/'raw';raw.mkdir(mode=0o700,exist_ok=True)
    ledger=bootstrap(folder)
    done=set()
    if ledger.exists():
        for line in ledger.read_text().splitlines():done.add(json.loads(line)['id'])
    pending=[r for r in routes if r.id not in done][:limit]
    locks=collections.defaultdict(Lock)
    def run(r):
        with locks[urlsplit(r.url).hostname]:
            try:return capture(r,raw)
            finally:time.sleep(0.5)
    with ThreadPoolExecutor(max_workers=workers) as e:
        with ledger.open('a') as f:
            for future in as_completed([e.submit(run,r) for r in pending]):
                result=future.result();f.write(json.dumps(result,ensure_ascii=False)+'\n');f.flush()
                print(result['market'],result['status'],result['http_status'],result['bytes'],flush=True)
    return len(pending)


def summary(plan,folder):
    ledger=bootstrap(folder)
    rows=[json.loads(s) for s in ledger.read_text().splitlines()] if ledger.exists() else []
    routes=plan['routes']
    by=collections.defaultdict(collections.Counter)
    for r in routes:by[r.market]['configured']+=1
    route_ids={r.id for r in routes}
    rows=list({r['id']:r for r in rows if r['id'] in route_ids}.values())
    for r in rows:by[r['market']]['attempted']+=1;by[r['market']][r['status']]+=1
    return {'market_count':len(plan['markets']),'configured_routes':len(routes),'market_routes_missing':plan['no_configured_routes'],'attempted_routes':len(rows),'acquisition_status':dict(collections.Counter(r['status'] for r in rows)),'markets':{m:dict(by[m]) for m in plan['markets']},'certified_markets':0,'note':'Bounded source acquisition only; HTML retrieval is not legislation body certification, and absent results do not establish absence of laws.'}


def main(argv=None):
    ap=argparse.ArgumentParser(description=__doc__);ap.add_argument('--execute',action='store_true');ap.add_argument('--requests',type=int,default=80);ap.add_argument('--market',action='append');ap.add_argument('--status',action='store_true');ap.add_argument('--export-route-audit',action='store_true');ap.add_argument('--discover-candidates',action='store_true');args=ap.parse_args(argv)
    if not 1<=args.requests<=150:ap.error('requests must be 1–150')
    p=plan()
    if args.execute:batch([r for r in p['routes'] if not args.market or r.market in args.market],PRIVATE,args.requests)
    if args.discover_candidates:
        candidates=discover_candidates(PRIVATE,p['routes'])
        (PRIVATE/'candidate-links.json').write_text(json.dumps(candidates,ensure_ascii=False,indent=2))
        print('Private candidate links: '+str(len(candidates)))
    if args.export_route_audit:export_ledger(PRIVATE,ROOT/'data/global_baseline_route_audit.jsonl')
    print(json.dumps(summary(p,PRIVATE),indent=2))
if __name__=='__main__':main()
