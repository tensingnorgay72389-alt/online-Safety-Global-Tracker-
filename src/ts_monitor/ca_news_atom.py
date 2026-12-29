"""Canada.ca published organization/person news feeds and original article dates.

An Atom updated time identifies a discovery window, not an article's original
publication date. A native article must provide its own dated NewsArticle record.
"""
import json
import re
from datetime import date, datetime
from urllib.parse import parse_qs, urlsplit
from xml.etree import ElementTree as ET

from bs4 import BeautifulSoup

PREFIX = 'https://api.io.canada.ca/io-server/gc/news/en/v2?'
SEEDS = {
    PREFIX+'atomtitle=Canadian+Radio-television+and+Telecommunications+Commission&dept=canadianradiotelevisionandtelecommunicationscommission&format=atom&orderBy=desc&pick=50&publishedDate%3E=2021-07-23&sort=publishedDate',
    PREFIX+'atomtitle=Canadian+Heritage&dept=canadianheritage&format=atom&orderBy=desc&pick=50&publishedDate%3E=2021-07-23&sort=publishedDate',
    PREFIX+'atomtitle=Hon.+Evan+Solomon&format=atom&minister=honevansolomon&orderBy=desc&pick=100&publishedDate%3E=2021-10-25&sort=publishedDate',
    PREFIX+'atomtitle=Department+of+Justice+Canada&dept=departmentjustice&format=atom&orderBy=desc&pick=50&publishedDate%3E=2021-07-23&sort=publishedDate',
}
ATOM = '{http://www.w3.org/2005/Atom}'
ARTICLE = re.compile(r'/en/[^/]+/news/20\d{2}/(?:0[1-9]|1[0-2])/[^/]+\.html')
MONTHS = 'January February March April May June July August September October November December'.split()
DATELINE = re.compile(r'\b('+'|'.join(MONTHS)+r') (\d{1,2}), (20\d{2})\b')

def feed(url, raw, since=None, until=None):
    if url not in SEEDS:
        return None
    try:
        root = ET.fromstring(raw)
    except ET.ParseError as e:
        raise ValueError('index_layout_changed') from e
    query = parse_qs(urlsplit(url).query)
    if root.tag != ATOM+'feed' or (root.findtext(ATOM+'title') or '').strip() != query['atomtitle'][0]:
        raise ValueError('index_layout_changed')
    # The provider currently returns a localhost alias for the self link.
    # Validate only the echoed query; never request the self link.
    self_links = [x.get('href','') for x in root.findall(ATOM+'link') if x.get('rel') == 'self']
    if len(self_links)!=1 or parse_qs(urlsplit(self_links[0]).query)!=query:
        raise ValueError('index_layout_changed')
    entries=root.findall(ATOM+'entry')
    if not entries:
        return [('scope_gap',url+'#empty-feed','Canada.ca Atom feed returned no entries',until or '', '')]
    cap=int(query['pick'][0])
    if len(entries)>cap:
        raise ValueError('index_layout_changed')
    result,dates,seen=[],[],set()
    for item in entries:
        title=(item.findtext(ATOM+'title') or '').strip()
        links=[x.get('href','') for x in item.findall(ATOM+'link') if x.get('rel','alternate')=='alternate']
        if len(links)!=1:
            raise ValueError('index_layout_changed')
        link=links[0];p=urlsplit(link)
        if (not title or link!=item.findtext(ATOM+'id') or p.scheme!='https' or p.hostname!='www.canada.ca'
            or p.query or p.fragment or not ARTICLE.fullmatch(p.path) or link in seen):
            raise ValueError('index_layout_changed')
        try:
            stamp=datetime.fromisoformat(item.findtext(ATOM+'updated') or '')
            if stamp.tzinfo is None: raise ValueError()
            day=stamp.date().isoformat()
        except ValueError:
            raise ValueError('missing_publication_date') from None
        seen.add(link);dates.append(day)
        result.append(('metadata',link,title+' [feed update cue]',day,''))
        if (not since or day>=since) and (not until or day<=until):
            result.append(('doc',link,title,day,''))
    if len(entries)==cap and since and min(dates)>=since:
        result.append(('scope_gap',url+'#possible-feed-cap','Canada.ca news feed may truncate the requested discovery window',until or '', ''))
    return result

def article(url, raw, listing_title=''):
    p=urlsplit(url)
    if p.scheme!='https' or p.hostname!='www.canada.ca' or not ARTICLE.fullmatch(p.path):
        return None
    soup=BeautifulSoup(raw,'html.parser')
    container=soup.select_one('#news-release-container')
    if container is None:
        return None
    title_node=container.select_one('h1')
    sections=container.select('.cmp-text')
    if not title_node or not sections:
        raise ValueError('index_layout_changed')
    title=title_node.get_text(' ',strip=True)
    if listing_title and title != listing_title:
        raise ValueError('index_layout_changed')
    dates=set()
    for script in soup.select('script[type="application/ld+json"]'):
        try:
            obj=json.loads(script.string or '')
        except (ValueError,TypeError):
            continue
        if isinstance(obj,dict) and obj.get('@type')=='NewsArticle' and obj.get('headline')==title:
            try:
                dates.add(datetime.fromisoformat(obj['datePublished']).date().isoformat())
            except (ValueError,TypeError,KeyError):
                raise ValueError('missing_publication_date') from None
    first=sections[0].find('p')
    printed=DATELINE.search(first.get_text(' ',strip=True)) if first else None
    if printed:
        m,d,y=printed.groups()
        try: dates.add(date(int(y),MONTHS.index(m)+1,int(d)).isoformat())
        except ValueError: raise ValueError('missing_publication_date') from None
    if len(dates)!=1:
        raise ValueError('conflicting_publication_date' if dates else 'missing_publication_date')
    body='\n'.join([title,*[section.get_text('\n',strip=True) for section in sections]])
    if len(body)<200:
        raise ValueError('index_layout_changed')
    return [('body',url,title,dates.pop(),body)]
