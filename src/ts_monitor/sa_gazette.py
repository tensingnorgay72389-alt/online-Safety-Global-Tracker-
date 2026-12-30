"""Umm Al-Qura official Gazette HTML decisions and exact published dates.

The publisher's public HTML catalogue has six dated decision cards per page.
Only its native ``pgno`` links are followed; its robots-excluded PDF-download
and CDN routes are deliberately neither enumerated nor fetched. Gazette dates
are publication dates, not automatically enactment or commencement dates.
"""
from datetime import datetime
import re
from urllib.parse import urlsplit,parse_qs,urljoin
from bs4 import BeautifulSoup

SEED='https://www.uqn.gov.sa/decisions'
HOST='www.uqn.gov.sa'
DOC=re.compile(r'/decisions-and-regulations/(?:[a-z-]+/)?\d+')
DATE=re.compile(r'\d{4}-\d{1,2}-\d{1,2}\s+الموافق\s+(\d{2}-\d{2}-\d{4})')

def page_key(url):
    p=urlsplit(url)
    if p.scheme!='https' or p.netloc!=HOST or p.path.lower()!='/decisions' or p.fragment:return None
    if not p.query:return 1
    m=re.fullmatch(r'pgno=([1-9]\d*)',p.query)
    return int(m[1]) if m else None

def document(url):
    p=urlsplit(url)
    if p.scheme!='https' or p.netloc!=HOST or p.fragment:return False
    return bool((DOC.fullmatch(p.path) and not p.query) or (p.path=='/details' and re.fullmatch(r'p=\d+',p.query)))

def printed_date(node):
    m=DATE.fullmatch(' '.join(node.get_text(' ',strip=True).split()) if node else '')
    if not m:raise ValueError('missing_publication_date')
    try:return datetime.strptime(m[1],'%d-%m-%Y').date().isoformat()
    except ValueError as e:raise ValueError('missing_publication_date') from e

def listing(url,raw,since,until):
    k=page_key(url)
    if k is None:return None
    soup=BeautifulSoup(raw,'html.parser')
    widget=soup.select('.ummalqura-section-pagination')
    if len(widget)!=1:raise ValueError('index_layout_changed')
    cards=widget[0].select('.one-article')
    if not 1<=len(cards)<=6:raise ValueError('index_layout_changed')
    active=widget[0].select_one('.pager [aria-current=page]')
    if not active or active.get_text(' ',strip=True)!=str(k):raise ValueError('index_layout_changed')
    seen=set();dates=[];rows=[]
    for card in cards:
        a=card.select_one('.article-title a[href]');d=card.select_one('.article-date');stamp=printed_date(d)
        link=urljoin(url,a['href']) if a else '';title=' '.join(a.get_text(' ',strip=True).split()) if a else ''
        if not title or not document(link) or link in seen or dates and stamp>dates[-1]:raise ValueError('index_layout_changed')
        seen.add(link);dates.append(stamp);rows.append(('metadata',link,title,stamp,''))
        if (not since or stamp>=since) and (not until or stamp<=until):rows.append(('doc',link,title,stamp,''))
    next_a=widget[0].select_one('.pager a[aria-label="Next »"]')
    if next_a and (not since or dates[-1]>=since):
        nxt=urljoin(url,next_a.get('href',''))
        if page_key(nxt)!=k+1:raise ValueError('index_layout_changed')
        rows.append(('page',nxt,'','',''))
    return rows

def detail(url,raw,listing_published=''):
    if not document(url):return None
    soup=BeautifulSoup(raw,'html.parser');canon=soup.select_one('link[rel=canonical]')
    if not canon or canon.get('href')!=url:raise ValueError('index_layout_changed')
    title=soup.select('h1.article-title');body=soup.select('#article-content');date_nodes=soup.select('.date-item')
    if len(title)!=1 or len(body)!=1 or len(date_nodes)!=1:raise ValueError('index_layout_changed')
    stamp=printed_date(date_nodes[0]);meta=soup.select_one('meta[name=datePublished]');meta2=soup.select_one('meta[property="article:published_time"]')
    if not meta or not meta2 or meta.get('content','')[:10]!=stamp or meta2.get('content','')[:10]!=stamp:raise ValueError('publication_date_conflict')
    if listing_published and stamp!=listing_published:raise ValueError('publication_date_conflict')
    content=body[0].get_text('\n',strip=True);head=title[0].get_text(' ',strip=True)
    if len(content)<100 or not head:raise ValueError('empty_or_unparsed')
    return [('body',url,head,stamp,content)]
