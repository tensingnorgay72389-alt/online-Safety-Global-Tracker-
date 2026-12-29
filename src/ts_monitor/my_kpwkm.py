"""Malaysia KPWKM public documents and ministry-hosted parliamentary answers.

Repository file timestamps are discovery cues only. Parliamentary answers are
ministry-published prepared texts and not a complete verbatim Hansard corpus.
"""
from datetime import date
import json
import re
from urllib.parse import parse_qs, urlencode, urljoin, urlsplit
from bs4 import BeautifulSoup

MINISTRY='https://www.kpwkm.gov.my'
DOCS=MINISTRY+'/portal-main/documents'
TYPES={'kenyataan-media','siaran-media','teks-ucapan-menteri'}
PRESS_SEEDS={DOCS+'?type='+t for t in TYPES}
TREE='https://eparlimen.kpwkm.gov.my/arkib/arkib/cari-arkib'
TREE_HOST='eparlimen.kpwkm.gov.my'
MONTHS='JANUARI FEBRUARI MAC APRIL MEI JUN JULAI OGOS SEPTEMBER OKTOBER NOVEMBER DISEMBER'.split()
DATE_RE=r'(\d{1,2})\s+('+'|'.join(MONTHS)+r')\s+(20\d{2})'

def parse_day(value):
    m=re.search(DATE_RE,value.upper())
    if not m:return ''
    try:return date(int(m[3]),MONTHS.index(m[2])+1,int(m[1])).isoformat()
    except ValueError:raise ValueError('publication_date_conflict') from None

def query(url):
    p=urlsplit(url); q=parse_qs(p.query,keep_blank_values=True)
    if p.scheme!='https' or p.fragment or any(len(v)!=1 for v in q.values()):return None
    return {k:v[0] for k,v in q.items()}

def press_key(url):
    p=urlsplit(url);q=query(url)
    if p.netloc!=urlsplit(MINISTRY).netloc or p.path!=urlsplit(DOCS).path or q is None or q.get('type') not in TYPES:return None
    if set(q)=={'type'}:return q['type'],1
    if (set(q)=={'type','frontendpage','params','page','per-page'} and q['frontendpage']=='documents'
        and q['params']=='' and q['per-page']=='12' and re.fullmatch(r'[1-9][0-9]?',q['page'])):
        return q['type'],int(q['page'])
    return None

def press_pdf(url):
    p=urlsplit(url)
    if p.scheme=='https' and p.netloc==urlsplit(MINISTRY).netloc and not p.query and not p.fragment:
        m=re.fullmatch(r'/uploads/content-downloads/file_(20\d{6})\d{6}\.pdf',p.path)
        if m:
            try:return date(int(m[1][:4]),int(m[1][4:6]),int(m[1][6:8])).isoformat()
            except ValueError:raise ValueError('publication_date_conflict') from None
    return ''

def press_listing(url,data,since,until):
    key=press_key(url)
    if key is None:return None
    soup=BeautifulSoup(data,'html.parser'); rows=[]; seen=set(); cues=[]
    if not soup.title or 'Kementerian Pembangunan Wanita' not in soup.title.get_text(' ',strip=True):raise ValueError('index_layout_changed')
    for card in soup.select('.blog-detail.gallery-details'):
        title=card.select_one('p');links=card.select('a[href$=".pdf"]')
        if not title or len(links)!=1:raise ValueError('index_layout_changed')
        title=title.get_text(' ',strip=True);link=urljoin(url,links[0]['href']);cue=press_pdf(link)
        if not title or not cue or link in seen:raise ValueError('index_layout_changed')
        seen.add(link);cues.append(cue)
        rows.append(('metadata',link,title+' [repository upload cue]',cue,''))
        if (not since or cue>=since) and (not until or cue<=until):rows.append(('doc',link,title,cue,''))
    if not rows:raise ValueError('index_layout_changed')
    # Follow the actual next page when there are current upload cues or a
    # historical request. This is a repository list, not a publication census.
    nexts={urljoin(url,a['href']) for a in soup.select('a[href]') if a.get_text(' ',strip=True)=='»' and press_key(urljoin(url,a['href']))==(key[0],key[1]+1)}
    if len(nexts)>1:raise ValueError('index_layout_changed')
    if nexts and (not since or max(cues)>=since):rows.append(('page',nexts.pop(),'KPWKM document catalogue','',''))
    if key[1]==1:rows.append(('scope_gap',url+'#upload-date-scope','Repository filename dates are upload cues, not original publication dates; catalogue excludes unposted releases.',until or '', ''))
    return rows

def press_body(url,body,title,cue):
    if not press_pdf(url) or not title or not body:raise ValueError('index_layout_changed')
    # Exact dateline or explicit standalone signature date. Calendar text in
    # the middle of the announcement cannot supply a publication date.
    datelines=set()
    prepared_speech=title.upper().startswith('TEKS UCAPAN')
    if prepared_speech:
        # A ministerial speech cover supplies the scheduled event date,
        # separately from a printed 'Kemas kini' preparation revision date.
        cover=re.search(r'(?im)^\s*('+DATE_RE+r')\s*\([A-Z]+\)\s*[|│]',body[:1000])
        if not cover:raise ValueError('missing_publication_date')
        datelines.add(parse_day(cover[1]))
    for m in re.finditer(r'(?im)^\s*[A-Z][A-Z .’\-]{2,60},\s*('+DATE_RE+r')\s*[-–—]',body[:2400]):
        datelines.add(parse_day(m[1]))
    for m in re.finditer(r'(?im)^\s*('+DATE_RE+r')\s*$',body[-1800:]):
        datelines.add(parse_day(m[1]))
    datelines.discard('')
    if len(datelines)!=1:raise ValueError('publication_date_conflict' if datelines else 'missing_publication_date')
    stamp=datelines.pop()
    if stamp>press_pdf(url):raise ValueError('publication_date_conflict')
    return [('body',url,title,stamp,('[Prepared ministerial speech; event date on cover.]\n' if prepared_speech else '')+body)]

def tree_key(url):
    p=urlsplit(url);q=query(url)
    if p.netloc!=TREE_HOST or p.path!=urlsplit(TREE).path or q is None:return None
    if q.get('ajax')!='1' or q.get('dewan') not in {'RAK','NEG'}:return None
    node=q.get('node'); basic={'ajax','dewan','node'}
    if node=='parlimen' and set(q)==basic|{'parlimen'} and re.fullmatch(r'1[5-9]',q['parlimen']):return q
    if node=='penggal' and set(q)==basic|{'parlimen','penggal'} and re.fullmatch(r'1[5-9]',q['parlimen']) and re.fullmatch(r'[1-9]',q['penggal']):return q
    if node in {'mesyuarat','tarikh','ahli'} and set(q)==basic|{'kod'}|({'tarikh'} if node!='mesyuarat' else set())|({'ahli'} if node=='ahli' else set()):
        if not re.fullmatch(r'\d{10}',q['kod']):return None
        if node!='mesyuarat':
            try:date.fromisoformat(q['tarikh'])
            except ValueError:return None
        if node=='ahli' and not re.fullmatch(r'\d{10}',q['ahli']):return None
        return q
    return None

def address(dewan,node,**params):
    url=TREE+'?'+urlencode({'ajax':'1','dewan':dewan,'node':node,**params})
    if tree_key(url) is None:raise ValueError('index_layout_changed')
    return url

def fetch_headers(url):
    if tree_key(url) is not None:return {'Accept':'application/json','X-Requested-With':'XMLHttpRequest','Referer':TREE}
    return None

def tree_pdf(url):
    p=urlsplit(url); q=query(url)
    return p.netloc==TREE_HOST and p.path=='/arkib/arkib/pdf' and q is not None and set(q)=={'id'} and re.fullmatch(r'[1-9]\d{0,9}',q['id']) is not None

def tree_listing(url,data,since,until,listing_title):
    if url==TREE:
        soup=BeautifulSoup(data,'html.parser');rows=[]
        for e in soup.select('[data-node="parlimen"]'):
            term=e.get('data-parlimen','');dewan=e.get('data-dewan','')
            if re.fullmatch(r'1[5-9]',term):rows.append(('page',address(dewan,'parlimen',parlimen=term),'KPWKM parliamentary answer archive','',''))
        if not rows or {tree_key(r[1])['dewan'] for r in rows}!={'RAK','NEG'}:raise ValueError('index_layout_changed')
        rows.append(('scope_gap',url+'#ministry-only','KPWKM prepared answers only; other ministries and verbatim Hansard require separate sources.',until or '', ''))
        return rows
    q=tree_key(url)
    if q is None:return None
    try:obj=json.loads(data)
    except (ValueError,TypeError):raise ValueError('index_layout_changed') from None
    if not isinstance(obj,dict) or obj.get('ok') is not True or not isinstance(obj.get('items'),list):raise ValueError('index_layout_changed')
    rows=[];items=obj['items'];node=q['node'];dewan=q['dewan']
    if not items:return [('scope_gap',url,'Publisher returned no records at this archive level; no complete sitting coverage established.',until or '', '')]
    for item in items:
        expected={'parlimen':'penggal','penggal':'mesyuarat','mesyuarat':'tarikh','tarikh':'ahli','ahli':'pdf'}[node]
        if item.get('type')!=expected or not item.get('label') or item.get('hasChildren')!=(expected!='pdf'):raise ValueError('index_layout_changed')
        label=item['label'];kind='page';stamp=''
        if node=='parlimen':
            if str(item['parlimen'])!=q['parlimen']:raise ValueError('index_layout_changed')
            target=address(dewan,'penggal',parlimen=q['parlimen'],penggal=item['penggal'])
        elif node=='penggal':
            year=re.fullmatch(r'Mesyuarat \d+ \((20\d{2})\)',label)
            if not year:raise ValueError('index_layout_changed')
            if (since and year[1]<since[:4]) or (until and year[1]>until[:4]):continue
            target=address(dewan,'mesyuarat',kod=item['kod'])
        elif node=='mesyuarat':
            if item['kod']!=q['kod']:raise ValueError('index_layout_changed')
            stamp=item['tarikh']
            if parse_day(label)!=stamp:raise ValueError('publication_date_conflict')
            target=address(dewan,'tarikh',kod=q['kod'],tarikh=stamp)
            if (since and stamp<since) or (until and stamp>until):kind='metadata'
        elif node=='tarikh':
            if item['kod']!=q['kod'] or item['tarikh']!=q['tarikh']:raise ValueError('publication_date_conflict')
            stamp=q['tarikh'];target=address(dewan,'ahli',kod=q['kod'],tarikh=stamp,ahli=item['ahli'])
        else:
            target=urljoin(TREE,item['pdf_url']);stamp=q['tarikh']
            if not tree_pdf(target) or not listing_title:raise ValueError('index_layout_changed')
            label=f'KPWKM {dewan} prepared question and answer | {listing_title}';kind='doc'
        rows.append((kind,target,label,stamp,''))
    if len({r[1] for r in rows})!=len(rows):raise ValueError('index_layout_changed')
    return rows or [('scope_gap',url,'No matching dated archive records; completeness remains unverified.',until or '', '')]

def answer_body(url,body,title,stamp):
    if not tree_pdf(url) or not title or not stamp:raise ValueError('index_layout_changed')
    header=body[:1800];match=re.search(r'(?im)^\s*TARIKH\s*:\s*('+DATE_RE+r')',header)
    if not match or parse_day(match[1])!=stamp:raise ValueError('publication_date_conflict')
    if not re.search(r'(?i)NO\s*SOALAN\s*:\s*\d+',header) or not re.search(r'(?im)^\s*SOALAN\s*$',body) or not re.search(r'(?im)^\s*JAWAPAN\s*$',body):raise ValueError('index_layout_changed')
    expected='DEWAN RAKYAT' if 'KPWKM RAK ' in title else 'DEWAN NEGARA' if 'KPWKM NEG ' in title else ''
    if not expected or expected not in header.upper():raise ValueError('index_layout_changed')
    name=re.search(r'(?im)^\s*DARIPADA\s*:\s*([^\n\[]+)',header)
    if not name or ' | ' not in title:raise ValueError('index_layout_changed')
    def name_tokens(value):
        return set(re.findall(r'[a-z]+',value.lower()))-{'yb','datuk','dato','dr','hj','hajjah','hajah','haji','puan','tuan','seri','sri','wira','ts','bin','binti','mohd'}
    indexed=name_tokens(title.split(' | ',1)[1]); printed=name_tokens(name[1])
    if not indexed or len(indexed & printed)<min(3,len(indexed)):
        raise ValueError('speaker_mismatch')
    return [('body',url,title,stamp,'[Ministry-published prepared question and answer; not proof of the verbatim delivered reply.]\n'+body)]

def response(url,data,source,detail,title,published,pdf_text,since,until):
    if source.url in PRESS_SEEDS:
        result=press_listing(url,data,since,until)
        if result is not None:return result
        if not detail or not data.startswith(b'%PDF'):raise ValueError('index_layout_changed')
        return press_body(url,pdf_text(data,source.market),title,published)
    if source.url==TREE:
        result=tree_listing(url,data,since,until,title)
        if result is not None:return result
        if not detail or not data.startswith(b'%PDF'):raise ValueError('index_layout_changed')
        return answer_body(url,pdf_text(data,source.market),title,published)
    return None
