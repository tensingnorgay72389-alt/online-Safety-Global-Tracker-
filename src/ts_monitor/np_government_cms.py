"""Nepal's official publisher CMS: date-bearing cards/tables and literal PDF links."""
import re
from urllib.parse import urljoin, urlsplit, parse_qs
from bs4 import BeautifulSoup

SEEDS = {
    *('https://moic.gov.np/category/' + p + '/' for p in ('239','240','242','243','highlights-content')),
    'https://lawcommission.gov.np/category/nepal-act-volume/',
    'https://www.opmcm.gov.np/category/cabinet-decision/',
    'https://opmcm.gov.np/category/press-release/',
}
MARKER = ' | official publisher posting date; legal or meeting date requires independent confirmation'

def host(url):
    return (urlsplit(url).hostname or '').removeprefix('www.')

def is_source(url):
    return url.rstrip('/') + '/' in SEEDS

def posting_date(value):
    from .official_records import ministry_date
    value = value.replace('कात्तिक','कार्तिक').replace('पौष','पुष').replace('वैशाख','बैशाख').replace('मङ्सिर','मंसिर')
    # Table header explicitly labels this field publication date and time.
    match = re.match(r'^(\S+)\s+(\d{1,2}),\s*(\d{4}),', value)
    if match:
        value = f'{match[2]} {match[1]} {match[3]}'
    return ministry_date(value)

def attachment(url):
    p = urlsplit(url)
    return (p.scheme == 'https' and p.netloc in ('giwmscdnone.gov.np','giwmscdntwo.gov.np')
            and not p.query and not p.fragment
            and bool(re.fullmatch(r'/media/pdf_upload/[A-Za-z0-9_%().,~-]+\.[Pp][Dd][Ff]',p.path))
            and not re.search(r'%(?:2f|5c|2e|00)|\.\.',p.path,re.I))

def detail_link(url, seed):
    p=urlsplit(url)
    return p.scheme=='https' and host(url)==host(seed) and not p.query and not p.fragment and bool(re.fullmatch(r'/content/\d+/[^/]+/?',p.path))

def listing(url,soup,since,until,seed):
    if host(url)!=host(seed):
        raise ValueError('index_layout_changed')
    records={}
    def add(a,title,stamp):
        if not a or not title:
            raise ValueError('index_layout_changed')
        link=urljoin(url,a['href'].strip())
        if not detail_link(link,seed):
            raise ValueError('index_layout_changed')
        records[link]=(title,posting_date(stamp))
    for tr in soup.select('.detail__page-inner .org-table-wrapper table tbody tr'):
        cells=tr.find_all('td',recursive=False)
        if len(cells)!=5:
            raise ValueError('index_layout_changed')
        add(cells[4].select_one('a.info__link[href]'),cells[1].get_text(' ',strip=True),cells[2].get_text(' ',strip=True))
    if not records:
        for card in soup.select('.detail__page-inner .category-1-grid .grid__card, .category-1-grid .grid__card'):
            if card.find_parent(class_='detail__related-news'):
                continue
            a=card.select_one('.card__title a[href]')
            field=card.select_one('.post__meta .post__date')
            if a:
                add(a,a.get_text(' ',strip=True),field.get_text(' ',strip=True) if field else '')
    if not records:
        raise ValueError('index_layout_changed')
    out=[]
    for link,(title,stamp) in records.items():
        out.append(('metadata',link,title+MARKER,stamp,''))
        if stamp and (not since or stamp>=since) and (not until or stamp<=until):
            out.append(('doc',link,title+MARKER,stamp,''))
        elif not stamp:
            out.append(('undated',link,title+MARKER,'',''))
    # Don't equate unknown archival dates with complete coverage.
    p=urlsplit(url)
    page=parse_qs(p.query).get('page',['1'])[0]
    if not page.isdecimal():
        raise ValueError('index_layout_changed')
    upcoming=str(int(page)+1)
    if any(not d or not since or d>=since for _,d in records.values()):
        for a in soup.select('.pagination a[href]'):
            target=urlsplit(urljoin(url,a['href'].strip()))
            if target.netloc==p.netloc and target.path==p.path and parse_qs(target.query)=={'page':[upcoming]}:
                out.append(('page',target.geturl(),'','',''))
                break
    out.append(('scope_gap',url+'#document-date-scope','Publisher posting dates only; original documents and legal or meeting dates require verification',since or '',''))
    return out

def detail(url,soup,listed,prior,seed):
    if not detail_link(url,seed):
        raise ValueError('index_layout_changed')
    main=soup.select_one('.detail__page-inner')
    if not main:
        raise ValueError('index_layout_changed')
    h=main.select_one('h1.news__title')
    field=main.select_one('.post__meta .meta.date')
    if not h or not field:
        raise ValueError('index_layout_changed')
    title=h.get_text(' ',strip=True)
    stamp=posting_date(field.get_text(' ',strip=True))
    if listed and stamp!=listed:
        raise ValueError('publication_date_conflict')
    if not stamp:
        return [('undated',url,title+MARKER,'','')]
    label=title+MARKER
    out=[('metadata',url,label,stamp,'')]
    desc=main.select_one('.details__desc')
    body=desc.get_text('\n',strip=True) if desc else ''
    if len(body)>35:
        out.append(('body',url,label,stamp,body))
    files=set()
    for script in soup.select('script:not([src])'):
        for link in re.findall(r"""\bvar\s+pdf\s*=\s*['"]([^'"]+)['"]""",script.get_text()):
            if attachment(link):
                files.add(link)
    for a in main.select('.details__desc a[href]'):
        link=urljoin(url,a['href'].strip())
        if attachment(link):
            files.add(link)
    for link in sorted(files):
        out.append(('doc',link,label,stamp,''))
    if not files and len(body)<=35:
        out.append(('missing',url+'#original-attachment',label,stamp,''))
    return out

def response(url,data,source,detail_page,since,until,title,stamp,pdf_text):
    if not is_source(source.url):
        return None
    if attachment(url):
        if not data.startswith(b'%PDF') or not title.endswith(MARKER) or not stamp:
            raise ValueError('missing_original_document')
        body=pdf_text(data,source.market)
        nep=len(re.findall(r'[\u0900-\u097f]',body))
        legacy=len(re.findall(r'[\u0100-\u024f]',body))
        if nep>=50 and legacy>=10 and legacy/nep>=.015:
            body='[OCR unresolved] Legacy font mapping; Nepali OCR/manual review required.\n'+body
        return [('body',url,title,stamp,'Official publisher posting date, not enactment or meeting date.\n'+body)]
    soup=BeautifulSoup(data,'html.parser')
    return detail(url,soup,stamp,title,source.url) if detail_page else listing(url,soup,since,until,source.url)
