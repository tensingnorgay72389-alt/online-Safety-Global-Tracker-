"""Malaysia AGC Act 866 publisher timeline: exact gazette dates and embedded original files."""
import re
from datetime import datetime
from urllib.parse import urlsplit, urljoin, parse_qs, quote, unquote
from bs4 import BeautifulSoup

BASE='https://lom.agc.gov.my'
SEED=BASE+'/act-detail.php?a=YWN0PTg2NiZsYW5nPUJJ'
def is_source(url):return url==SEED
def normalized_path(url):
    p=urlsplit(url)
    if p.scheme!='https' or p.netloc!='lom.agc.gov.my' or p.query or p.fragment:
        raise ValueError('index_layout_changed')
    path=unquote(p.path)
    if not re.fullmatch(r'/ilims/upload/portal/akta/(?:outputp|outputaktap)/[0-9]+(?:_BI)?/[A-Za-z0-9 ._-]+\.pdf',path,re.I):
        raise ValueError('index_layout_changed')
    return p._replace(path=quote(path,safe='/')).geturl()
def stamp(raw):
    try:return datetime.strptime(raw,'%d/%m/%Y').date().isoformat()
    except ValueError:raise ValueError('publication_date_conflict')
def listing(data,since,until):
    soup=BeautifulSoup(data,'html.parser')
    title=soup.title.get_text(' ',strip=True) if soup.title else ''
    if 'Malaysia Federal Legislation' not in title or 'ONLINE SAFETY ACT 2025' not in soup.get_text(' ',strip=True):
        raise ValueError('index_layout_changed')
    rows=[];seen=set()
    for li in soup.select('section.cd-horizontal-timeline .events-content li[data-date]'):
        p=li.select_one('p');fr=li.select_one('iframe[data-src]')
        if not p or not fr:raise ValueError('index_layout_changed')
        field=p.get_text(' ',strip=True)
        match=re.search(r'Publication Date:\s*(\d{2}/\d{2}/\d{4})',field)
        if not match:raise ValueError('publication_date_conflict')
        day=stamp(match[1])
        # data-date denotes an internal timeline display/sort date, not the Gazette date.
        pu=re.search(r'P\.U\. No\.:\s*P\.U\. \(([AB])\) (\d+)/(\d{4})',field)
        label=f'P.U. ({pu[1]}) {pu[2]}/{pu[3]}' if pu else 'Online Safety Act 2025 (Act 866)'
        viewer=urljoin(BASE+'/',fr['data-src']);u=urlsplit(viewer)
        params=parse_qs(u.query)
        if u.netloc!='lom.agc.gov.my' or u.path!='/pdfjs/web/viewer.html' or len(params.get('file',[]))!=1:
            raise ValueError('index_layout_changed')
        link=normalized_path(urljoin(viewer,params['file'][0]))
        if link in seen:raise ValueError('index_layout_changed')
        seen.add(link)
        if (not pu and 'outputaktap' not in link) or (pu and 'outputp/' not in link):
            raise ValueError('index_layout_changed')
        title=label+' | official AGC Gazette publication date '+day
        rows.append(('metadata',link,title,day,''))
        if (not since or day>=since) and (not until or day<=until):
            rows.append(('doc',link,title,day,''))
    if not rows or not any(row[2].startswith('Online Safety Act 2025') for row in rows):
        raise ValueError('index_layout_changed')
    return rows
def response(url,data,source,detail,title,published,pdf_text,since,until):
    if not is_source(source.url):return None
    if url==SEED and not detail:return listing(data,since,until)
    normalized_path(url)
    if not data.startswith(b'%PDF') or not title or not published:
        raise ValueError('missing_original_document')
    body=pdf_text(data,source.market)
    # Publication date from the AGC index must be corroborated by Gazette cover.
    # Original samples express English date in text, with PDF extraction case differences.
    d=datetime.fromisoformat(published); english=d.strftime('%B').upper()
    formats=[rf'(?<!\d){d.day}\s+{english}\s+{d.year}(?!\d)',rf'(?<!\d){d.day:02d}\s+{english}\s+{d.year}(?!\d)']
    cover=body[:2500].upper()
    if not any(re.search(f,cover) for f in formats):
        # Parent act has a statutory publication statement rather than separate PU cover.
        if not re.search(rf'(?<!\d){d.day}\s+{english}\s*,?\s*{d.year}(?!\d)',cover):
            raise ValueError('publication_date_conflict')
    pu=re.match(r'P\.U\. \(([AB])\) (\d+)/',title)
    if pu and not re.search(r'P\.U\.\s*\('+pu[1]+r'\)\s*'+pu[2]+r'\b',cover):
        raise ValueError('index_layout_changed')
    return [('body',url,title,published,body)]
