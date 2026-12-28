"""Independent official priority-market newspaper/legislature discovery routes.

A publisher's metadata is never treated as a retrieved proceeding or position.
Actual Thai PDFs traverse the existing public publisher form adapter, not
an inferred URL or a bypass of denied access. Nepal sitemap is historical-only.
"""
from datetime import date, datetime, timezone
import json,re
from urllib.parse import urlsplit,parse_qs,urlencode
from xml.etree import ElementTree as ET
from bs4 import BeautifulSoup
from .th_house import WAREHOUSE,sitting_date

TH_BASE='https://msbis.parliament.go.th/ewtadmin/ewt/parliament_report/api_service/meeting_ss_'
TH_INDEXES=tuple(f'{TH_BASE}{kind}.php?yearno={term}' for term in (26,27) for kind in (1,2,3))
TH_LABEL={1:'minutes',2:'voting record',3:'verbatim report'}
NP_SITEMAP='https://digital.parliament.gov.np/sitemap.xml'
LA_RSS='https://na.gov.la/feed/'

def archive_source(url):
    if url in TH_INDEXES:return 'Thai House independent native full metadata index for minutes, votes and verbatim reports; separate actual PDF retrieval and coverage gaps'
    if url==NP_SITEMAP:return 'Nepal Digital Parliament independent publisher sitemap with undated detail references; Gregorian date only verified by Event JSON-LD on each detail'
    return ''

def parse_th(url,data,since=None,until=None):
    if url not in TH_INDEXES:return None
    kind=int(re.search(r'meeting_ss_(\d)',url)[1])
    raw=json.loads(data)
    if type(raw.get('total')) is not int or not isinstance(raw.get('data'),list) or raw['total']!=len(raw['data']) or not raw['data']:
        raise ValueError('index_layout_changed')
    result=[];seen=set();covered=False
    for row in raw['data']:
        title=row.get('n_topic')
        aid=row.get('attach_file_id');mid=row.get('meeting_id')
        if not isinstance(title,str) or not all(isinstance(v,str) and re.fullmatch(r'[1-9][0-9]{0,9}',v) for v in (aid,mid)) or (aid,mid) in seen:
            raise ValueError('index_layout_changed')
        seen.add((aid,mid))
        stamp=sitting_date(title)
        if not stamp:raise ValueError('missing_publication_date')
        link=WAREHOUSE+'?'+urlencode(dict(fileid=aid,mid=mid))
        title='Thai House '+TH_LABEL[kind]+' · '+title
        result.append(('metadata',link,title,stamp,''))
        if (not since or since<=stamp) and (not until or stamp<=until):
            covered=True
            result.append(('doc',link,title,stamp,''))
    if not covered:result.append(('scope_gap',url,'No in-window reports in this publisher index; no independent calendar completeness proof',since or '', ''))
    return result

def parse_np(url,data):
    if url!=NP_SITEMAP:return None
    from .np_parliament import DETAIL
    if b'<!ENTITY' in data or b'<!DOCTYPE' in data:raise ValueError('unreadable_page')
    root=ET.fromstring(data);ns='{http://www.sitemaps.org/schemas/sitemap/0.9}'
    if root.tag!=ns+'urlset':raise ValueError('index_layout_changed')
    refs=set()
    for node in root.findall(ns+'url'):
        link=node.findtext(ns+'loc',''); u=urlsplit(link)
        if u.scheme=='https' and u.hostname=='digital.parliament.gov.np' and DETAIL.fullmatch(u.path) and not u.query and not u.fragment:
            refs.add(link)
    if not refs:raise ValueError('index_layout_changed')
    return [('doc',u,'Independent publisher sitemap meeting reference; date unverified','','') for u in sorted(refs)]

def la_feed_page(url):
    """Recognize only the publisher's public paginated RSS route."""
    u=urlsplit(url)
    if (u.scheme,u.netloc,u.path,u.fragment)!=('https','na.gov.la','/feed/',''):return None
    if not u.query:return 1
    m=re.fullmatch(r'paged=([1-9][0-9]{0,2})',u.query)
    return int(m[1]) if m and 2<=int(m[1])<=100 else None


def parse_la(url,data,since=None,until=None):
    page=la_feed_page(url)
    if page is None:return None
    from .official_records import feed_publication
    if b'<!ENTITY' in data or b'<!DOCTYPE' in data:raise ValueError('unreadable_page')
    root=ET.fromstring(data);items=root.findall('./channel/item')
    if root.tag!='rss' or not items:raise ValueError('index_layout_changed')
    # Real responses expose an exact Atom self URL. A redirected first page or
    # generic HTML must never be mistaken for a successfully enumerated page.
    atom=[x.get('href') for x in root.findall('./channel/{http://www.w3.org/2005/Atom}link') if x.get('rel')=='self']
    if (page>1 or since or atom) and atom != [url]:raise ValueError('index_layout_changed')
    result=[];seen=set();dates=[]
    for row in items:
        link=row.findtext('link','');title=row.findtext('title','');u=urlsplit(link)
        stamp=feed_publication(row.findtext('pubDate',''))
        try:
            dt=datetime.fromisoformat(stamp)
            if dt.tzinfo is None:raise ValueError('missing timezone')
            pub_day=dt.astimezone(timezone.utc).date().isoformat()
        except ValueError:raise ValueError('missing_publication_date') from None
        if u.scheme!='https' or u.hostname!='na.gov.la' or link in seen or not stamp:
            raise ValueError('index_layout_changed')
        seen.add(link);dates.append(pub_day)
        if not title:
            title='Untitled official Assembly RSS article'
            if (not since or since<=pub_day) and (not until or pub_day<=until):
                result.append(('scope_gap',link+'#missing-title','Publisher RSS item has no title; body retained where available',stamp,''))
        full=row.findtext('{http://purl.org/rss/1.0/modules/content/}encoded','')
        text=BeautifulSoup(full,'html.parser').get_text('\n',strip=True)
        result.append(('metadata',link,title,stamp,''))
        if (not since or since<=pub_day) and (not until or pub_day<=until):
            if len(text)>=80:
                result.append(('body',link,title,stamp,'[Official National Assembly full RSS article; not full verbatim sitting]\n'+text))
            else:
                result.append(('doc',link,title,stamp,''))
    # The live feed contains only 20 articles per page, not necessarily a week.
    # Continue until a chronological page crosses the cutoff; do not infer
    # completeness from a short feed. This is article, not sitting coverage.
    if since and not (dates==sorted(dates,reverse=True) and min(dates)<since):
        if page>=100:
            result.append(('scope_gap',url,'Lao Assembly RSS pagination limit reached before date boundary',since,''))
        else:
            result.append(('page',LA_RSS+'?'+urlencode({'paged':page+1}),'','',''))
    return result
