"""Independent public OpenAustralia reproduction of Australian parliamentary Hansard.

Original publisher receives priority; this public mirror supplies available sitting
transcripts when direct official endpoints are restricted. Proof status and original
ParlInfo links are retained; mirror listing coverage is not a sitting census.
No lobbying positions, official answers or current law are inferred by this adapter.
"""
from datetime import date
import re
from urllib.parse import urlsplit,urljoin
from xml.etree import ElementTree as ET
from bs4 import BeautifulSoup

BASE='https://data.openaustralia.org.au/scrapedxml/'
HOUSE='representatives_debates'
SENATE='senate_debates'
INDEXES=(BASE+HOUSE+'/',BASE+SENATE+'/')
PATTERN=re.compile(r'/scrapedxml/(representatives_debates|senate_debates)/(\d{4}-\d{2}-\d{2})\.xml')
DAY=re.compile(r'(\d{4}-\d{2}-\d{2})\.xml')

def archive_source(url):
    return url in INDEXES

def chamber(token):
    return 'House of Representatives' if token==HOUSE else 'Senate'

def response(url,data,since=None,until=None):
    u=urlsplit(url)
    if u.scheme!='https' or u.hostname!='data.openaustralia.org.au' or u.query:return None
    if url in INDEXES:
        token=u.path.rstrip('/').split('/')[-1]; name=chamber(token)
        soup=BeautifulSoup(data,'html.parser')
        if not soup.title or 'Index of /scrapedxml/'+token not in soup.title.get_text():
            raise ValueError('index_layout_changed')
        dates=set()
        for a in soup.find_all('a',href=True):
            m=DAY.fullmatch(a['href'])
            if m:
                stamp=date.fromisoformat(m[1]).isoformat()
                dates.add(stamp)
        if not dates:raise ValueError('index_layout_changed')
        found=[]
        for stamp in sorted(dates):
            if (not since or stamp>=since) and (not until or stamp<=until):
                link=urljoin(url,stamp+'.xml');title=name+' · mirrored Hansard sitting'
                found.extend([('metadata',link,title,stamp,''),('doc',link,title,stamp,'')])
        return found or [('scope_gap',url,name+' mirror lists no in-window sitting; independent official calendar confirmation needed',since or max(dates),'')]
    m=PATTERN.fullmatch(u.path)
    if not m:return None
    token,stamp=m.groups();date.fromisoformat(stamp)
    if b'<!ENTITY' in data or b'<!DOCTYPE' in data:raise ValueError('unreadable_page')
    root=ET.fromstring(data)
    if root.tag!='debates':raise ValueError('index_layout_changed')
    name=chamber(token)
    proof=root.get('proof')=='1'
    state='provisional proof' if proof else 'mirror copy; final status unconfirmed'
    records=[f'[Independent OpenAustralia reproduction of Australian Parliament Hansard · {name} · {stamp} · {state}]']
    ids=set();speech_count=0
    for i,element in enumerate(root,1):
        key=element.get('id',''); kind=element.tag
        if key:
            if stamp not in key or key in ids:raise ValueError('publication_date_conflict')
            ids.add(key)
        original=element.get('url','')
        official=urlsplit(original)
        if original and official.hostname!='parlinfo.aph.gov.au':raise ValueError('index_layout_changed')
        text='\n'.join(' '.join(t.itertext()).strip() for t in element if ''.join(t.itertext()).strip()) if len(element) else ''.join(element.itertext()).strip()
        if kind=='speech':
            if not key or not text:raise ValueError('unreadable_page')
            speech_count+=1
            speaker=element.get('speakername') or 'Unattributed'
            records.append(f'{i}. {element.get("talktype","speech")} | {speaker} | {element.get("speakerid","")} | {element.get("time","")} | {key}\nOriginal ParlInfo: {original}\n{text}')
        else:
            # Preserve headings, divisions and bill context, not just relevant keywords.
            records.append(f'{i}. {kind} | {key}\n{text}')
    if not speech_count:raise ValueError('empty_or_unparsed')
    records.append(f'[Mirror supplied {speech_count} speech/continuation/interjection elements; {len(root)} structural elements. Not independent official sitting or answer completeness certification.]')
    return [('body',url,name+' · mirrored Hansard · '+state,stamp,'\n\n'.join(records))]
