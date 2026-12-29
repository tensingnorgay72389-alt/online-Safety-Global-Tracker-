"""Official Publications Office Cellar: dated English OJ verbatim reports.

The documented public SPARQL and REST services are independent publisher
routes. OJ publication is usually months after the actual sitting; both
printed dates are retained, and the publication cannot be a new political
position or be represented as contemporary Parliament feed coverage.
"""
from datetime import date, datetime, timedelta
import json
import re
from urllib.parse import urlsplit, parse_qs, urlencode
from bs4 import BeautifulSoup

BASE = 'https://publications.europa.eu'
SEED = BASE + '/webapi/rdf/sparql'
UUID = r'[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}'
WORK = re.compile(r'/resource/cellar/('+UUID+r')')
ITEM = re.compile(r'/resource/cellar/('+UUID+r')\.\d{4}\.\d{2}/DOC_\d+')
CELEX = re.compile(r'C/(20\d{2})/(\d{5})')
TITLE = re.compile(r'Verbatim report of proceedings of (\d{1,2} [A-Za-z]+ 20\d{2})',re.I)
PREFIX = 'PREFIX cdm: <http://publications.europa.eu/ontology/cdm#>\nPREFIX xsd: <http://www.w3.org/2001/XMLSchema#>\n'

def stamp(s):
    try: return date.fromisoformat(s).isoformat()
    except (ValueError,TypeError): raise ValueError('missing_publication_date') from None

def query(since,until):
    start=stamp(since); end=(date.fromisoformat(stamp(until))+timedelta(days=1)).isoformat()
    q=PREFIX+'SELECT DISTINCT ?work ?celex ?date ?pub ?title WHERE { ?work cdm:work_has_resource-type <http://publications.europa.eu/resource/authority/resource-type/VERBATIM_REPORT>; cdm:work_date_document ?date; cdm:resource_legal_id_celex ?celex; cdm:official-journal-act_date_publication ?pub . FILTER(?pub >= "'+start+'"^^xsd:date && ?pub < "'+end+'"^^xsd:date) ?expr cdm:expression_belongs_to_work ?work; cdm:expression_uses_language <http://publications.europa.eu/resource/authority/language/ENG>; cdm:expression_title ?title . } ORDER BY ?pub ?date ?celex LIMIT 201'
    return SEED+'?'+urlencode({'query':q})

def windows(url,since,until):
    return [query(since,until)] if url==SEED else None

def fetch_headers(url):
    p=urlsplit(url)
    if p.hostname!='publications.europa.eu' or p.scheme!='https' or p.fragment:return None
    if p.path=='/webapi/rdf/sparql' and set(parse_qs(p.query))=={'query'}:
        return {'Accept':'application/sparql-results+json'}
    if WORK.fullmatch(p.path) and p.query=='language=en':
        return {'Accept':'application/xhtml+xml','Accept-Language':'eng','Accept-Max-Cs-Size':'24000000'}
    return None

def canonical(work):
    p=urlsplit(work); m=WORK.fullmatch(p.path)
    if not m or p.hostname!='publications.europa.eu' or p.scheme not in ('http','https') or p.query or p.fragment:raise ValueError('index_layout_changed')
    return BASE+p.path+'?language=en'

def label(celex,sitting,published):
    return f'European Parliament OJ verbatim report | {celex} | sitting {sitting} | published {published}'

def catalogue(url,raw,since,until):
    if urlsplit(url).path!='/webapi/rdf/sparql':return None
    try: j=json.loads(raw); bindings=j['results']['bindings']
    except (KeyError,TypeError,ValueError):raise ValueError('index_layout_changed') from None
    if set(j.get('head',{}).get('vars',[]))!={'work','celex','date','pub','title'} or not isinstance(bindings,list):raise ValueError('index_layout_changed')
    if len(bindings)>=201:return [('scope_gap',url,'Official Journal verbatim publication query reached cap',until,'')]
    seen=set();out=[]
    for b in bindings:
        try: d={k:b[k]['value'] for k in ('work','celex','date','pub','title')}
        except (KeyError,TypeError):raise ValueError('index_layout_changed') from None
        c=d['celex']; sitting=stamp(d['date']);published=stamp(d['pub']);m=TITLE.fullmatch(d['title']); work=canonical(d['work'])
        if (not CELEX.fullmatch(c) or published<sitting or work in seen or not since<=published<=until):raise ValueError('publication_date_conflict')
        seen.add(work)
        if not m:
            # The publisher's VERBATIM_REPORT concept can include a minutes-only
            # work (C/2026/06142). Retain the metadata, never mislabel it as a transcript.
            out.append(('metadata',work,d['title'],published,''))
            out.append(('scope_gap',work,'Publisher verbatim resource type has a nonverbatim title: '+d['title'],published,''))
            continue
        if datetime.strptime(m[1],'%d %B %Y').date().isoformat()!=sitting:raise ValueError('publication_date_conflict')
        t=label(c,sitting,published)
        out.extend([('metadata',work,t,published,''),('doc',work,t,published,'')])
    if not out:return [('scope_gap',url,'No new OJ verbatim publications in this window; newer sittings may be unpublished',until,'')]
    return out

def inspect(raw):
    soup=BeautifulSoup(raw,'html.parser')
    hdr=soup.select_one('.oj-hd-date'); lang=soup.select_one('.oj-hd-lg'); title=soup.select_one('.eli-main-title .oj-doc-ti'); number=soup.select_one('.eli-main-title .oj-no-doc-c'); root=soup.select_one('.eli-container')
    if not all((hdr,lang,title,number,root)) or lang.get_text(strip=True)!='EN':raise ValueError('index_layout_changed')
    try: published=datetime.strptime(hdr.get_text(strip=True),'%d.%m.%Y').date().isoformat()
    except ValueError:raise ValueError('missing_publication_date') from None
    m=TITLE.search(' '.join(title.stripped_strings)); n=re.fullmatch(r'\(C/(20\d{2})/(\d+)\)',number.get_text(strip=True))
    if not m or not n:raise ValueError('index_layout_changed')
    sitting=datetime.strptime(m[1].title(),'%d %B %Y').date().isoformat(); celex=f'C/{n[1]}/{int(n[2]):05d}'
    if sitting>published:raise ValueError('publication_date_conflict')
    active=False;lines=[];sections=[];turns=0
    for p in root.find_all('p',recursive=False):
        t=' '.join(p.stripped_strings);c=p.get('class',[])
        if not active:
            if TITLE.fullmatch(t):active=True
            else:continue
        if not t:continue
        lines.append(t)
        if 'oj-ti-grseq-1' in c and re.match(r'\d+\.\s',t):sections.append((p.get('id',''),t))
        first=p.find('span',class_='oj-bold',recursive=False)
        if 'oj-normal' in c and first and t.startswith(first.get_text(' ',strip=True)) and re.search(r'\s[–—]\s',t[:240]):turns+=1
    if not active or len(lines)<3 or len('\n'.join(lines))<100 or not sections:raise ValueError('empty_or_unparsed')
    return celex,sitting,published,lines,sections,turns

def parse(url,raw,since,until,listing_title='',listing_published=''):
    p=urlsplit(url)
    if p.hostname!='publications.europa.eu':return None
    if p.path=='/webapi/rdf/sparql':return catalogue(url,raw,since,until)
    m=ITEM.fullmatch(p.path) or WORK.fullmatch(p.path)
    if not m:return None
    c,s,pub,lines,sections,turns=inspect(raw)
    if listing_title!=label(c,s,pub) or listing_published!=pub:raise ValueError('publication_date_conflict')
    link='https://op.europa.eu/en/publication-detail/-/publication/'+m[1]+'/language-en'
    # EU Official Journal source attribution, dates and record identity are kept.
    # No new position is inferred from the publication date.
    body=f'European Parliament | Official Journal {c} | Sitting date {s} | OJ publication date {pub} | Historical transcript; not a new political statement. Source: European Union Official Journal.\n'+'\n'.join(lines)
    return [('body',link,listing_title,pub,body)]
