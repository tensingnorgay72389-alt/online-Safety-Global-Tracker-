"""House of Commons Hansard: published catalogue and publisher-documented XML.

The Government Publications catalogue lists dates and PDF issue identifiers.
The House Open Data documentation publishes the direct XML URL template.
Use that template, not the robots-excluded PublicationSearch search endpoint.
Keep the catalogue's scope limited to the newest Parliament/session, and
validate every XML document against its own session, number and sitting date.
"""
from datetime import datetime
import re
from urllib.parse import urljoin, urlsplit
from xml.etree import ElementTree as ET
from bs4 import BeautifulSoup

LATEST='https://www.ourcommons.ca/DocumentViewer/en/house/latest/hansard'
CATALOGUE='https://publications.gc.ca/site/eng/428776/publication.html'
HOUSE='https://www.ourcommons.ca'
XML=re.compile(r'/Content/House/(\d{3,4})/Debates/(\d+)/HAN(\d+)-E\.XML')
PDF=re.compile(r'/collections/collection_\d{4}/parl/(?:x3/)?X3-(\d{3,4})-(\d+)-eng\.pdf')
TITLE=re.compile(r'Debates \(Hansard\) No\. (\d+) - ([A-Za-z]+ \d+, \d{4}) \((\d+)-(\d+)\) - House of Commons of Canada')
DATE=re.compile(r'Vol\.\s*\d+;\s*no\.\s*(\d+):\s*([A-Za-z]+);\s*([A-Za-z]+ \d+, \d{4})')

def iso(value):
    return datetime.strptime(value,'%B %d, %Y').date().isoformat()

def xml_url(session,n):
    return f'{HOUSE}/Content/House/{session}/Debates/{n}/HAN{n}-E.XML'

def xml_key(url):
    p=urlsplit(url); m=XML.fullmatch(p.path)
    if p.scheme=='https' and p.netloc=='www.ourcommons.ca' and not p.query and not p.fragment and m and m[2]==m[3]:return m[1],int(m[2])
    return None

def listing(url,raw,since,until):
    if url not in {LATEST,CATALOGUE}:return None
    soup=BeautifulSoup(raw,'html.parser')
    rows=[]
    if url==LATEST:
        m=TITLE.fullmatch(soup.title.get_text(' ',strip=True) if soup.title else '')
        if not m:raise ValueError('index_layout_changed')
        stamp=iso(m[2]); label=f'House of Commons Hansard No. {m[1]}'
        key=(m[3]+m[4],int(m[1]))
        links={urljoin(url,a['href']) for a in soup.select('a[href]') if xml_key(urljoin(url,a['href']))}
        if links!={xml_url(*key)} or not any(stamp==iso(x.get_text(' ',strip=True).split(', ',1)[1]) for x in soup.select('h3,h2') if re.fullmatch(r'[A-Za-z]+, [A-Za-z]+ \d+, \d{4}',x.get_text(' ',strip=True))):raise ValueError('index_layout_changed')
        rows=[(xml_url(*key),label,stamp)]
    else:
        if not soup.title or 'Government of Canada Publications' not in soup.title.get_text(' ',strip=True):raise ValueError('index_layout_changed')
        candidates=[]
        for a in soup.select('a[href]'):
            p=urlsplit(a['href']); m=PDF.fullmatch(p.path)
            if p.scheme=='https' and p.netloc=='publications.gc.ca' and not p.query and not p.fragment and m:
                candidates.append((m[1],int(m[2]),a))
        if not candidates:raise ValueError('index_layout_changed')
        session=max(candidates,key=lambda x:int(x[0]))[0]
        seen=set()
        for sess,n,a in candidates:
            if sess!=session:continue
            m=DATE.match(a.parent.get_text(' ',strip=True))
            if not m or int(m[1])!=n or n in seen:raise ValueError('index_layout_changed')
            stamp=iso(m[3]);
            if datetime.strptime(m[3],'%B %d, %Y').strftime('%A')!=m[2]:raise ValueError('index_layout_changed')
            seen.add(n);rows.append((xml_url(session,n),f'House of Commons Hansard No. {n}',stamp))
        if sorted(seen)!=list(range(1,max(seen)+1)):raise ValueError('index_layout_changed')
    out=[('metadata',link,title,stamp,'') for link,title,stamp in rows]
    out.extend(('doc',link,title,stamp,'') for link,title,stamp in rows if (not since or stamp>=since) and (not until or stamp<=until))
    if url==LATEST or (since and since<min(x[2] for x in rows)):
        out.append(('scope_gap',url+'#session-scope','Latest sitting only; use official dated catalogue' if url==LATEST else 'Catalogue parser covers newest session only; older session coverage requires review',until or rows[0][2],''))
    return out

def detail(url,raw,listing_published=''):
    key=xml_key(url)
    if key is None:return None
    try:root=ET.fromstring(raw)
    except ET.ParseError as e:raise ValueError('index_layout_changed') from e
    meta={e.get('Name'):''.join(e.itertext()).strip() for e in root.findall('./ExtractedInformation/ExtractedItem')}
    if root.tag!='Hansard' or root.get('{http://www.w3.org/XML/1998/namespace}lang','').upper()!='EN':raise ValueError('index_layout_changed')
    if (meta.get('ParliamentNumber','')+meta.get('SessionNumber',''),int(meta.get('MetaNumberNumber','0')))!=key:raise ValueError('index_layout_changed')
    try:
        stamp=iso(meta['HeaderDate']); assert stamp==f"{int(meta['MetaDateNumYear']):04d}-{int(meta['MetaDateNumMonth']):02d}-{int(meta['MetaDateNumDay']):02d}"
    except (ValueError,KeyError,AssertionError) as e:raise ValueError('index_layout_changed') from e
    if listing_published and stamp!=listing_published:raise ValueError('publication_date_conflict')
    body=root.find('HansardBody');lines=[];ids=set()
    if body is None:raise ValueError('index_layout_changed')
    def walk(node):
        if node.tag in {'OrderOfBusinessTitle','SubjectOfBusinessTitle','SubjectOfBusinessQualifier','Timestamp'}:
            lines.append(' '.join(''.join(node.itertext()).split()));return
        if node.tag=='Intervention':
            id_=node.get('id','');speaker=node.find('PersonSpeaking');content=node.find('Content')
            if not id_.isdigit() or id_ in ids or speaker is None or content is None:raise ValueError('index_layout_changed')
            ids.add(id_);name=' '.join(''.join(speaker.itertext()).split());paragraphs=[' '.join(''.join(p.itertext()).split()) for p in content if p.tag!='FloorLanguage']
            if not name or not any(paragraphs):raise ValueError('index_layout_changed')
            lines.append(f'[Intervention {id_}] {name}\n'+'\n'.join(paragraphs));return
        for child in node:walk(child)
    walk(body)
    if len(ids)<1:raise ValueError('empty_or_unparsed')
    return [('body',url,f'House of Commons Hansard No. {key[1]} · {stamp}',stamp,'\n\n'.join(lines))]
