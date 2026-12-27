"""Public Press Council Nepal monthly publication archive.
The public REST API returns 401; use the normal public HTML archive instead.
"""
import calendar
import json
import re
from datetime import date
from urllib.parse import urljoin,urlsplit

HOST='www.presscouncilnepal.gov.np'
ROOT='https://'+HOST+'/np/'
MONTH=re.compile(r'/np/(\d{4})/(\d{2})/(?:page/(\d+)/)?')
ARTICLE=re.compile(r'/np/(\d{4})/(\d{2})/(\d{2})/(\d+)/')

def parts(url):
    u=urlsplit(url)
    if u.scheme!='https' or u.netloc!=HOST or u.query or u.fragment:return None
    return u

def windows(url,since,until):
    if url!=ROOT:return None
    a,b=map(date.fromisoformat,(since,until))
    y,m=b.year,b.month;result=[]
    while (y,m)>=(a.year,a.month):
        result.append(ROOT+f'{y:04d}/{m:02d}/')
        y,m=(y-1,12) if m==1 else (y,m-1)
    return result

def archive_key(url):
    u=parts(url);m=MONTH.fullmatch(u.path) if u else None
    if not m:return None
    y,n,p=map(int,(m[1],m[2],m[3] or '1'))
    if not 1<=n<=12 or p<1:return None
    return y,n,p

def article_stamp(url):
    u=parts(url);m=ARTICLE.fullmatch(u.path) if u else None
    if not m:return ''
    try:return date(*map(int,m.groups()[:3])).isoformat()
    except ValueError:return ''

def month_url(y,m,p):
    return ROOT+f'{y:04d}/{m:02d}/'+(f'page/{p}/' if p>1 else '')

def listing(url,soup):
    key=archive_key(url)
    if not key:return None
    y,m,p=key
    title=soup.title.get_text(' ',strip=True) if soup.title else ''
    if not title.startswith(calendar.month_name[m]+' « '+str(y)+' «'):
        raise ValueError('index_layout_changed')
    rows=[];seen=set()
    for card in soup.select('.news-wrapper .news-details .news-description'):
        a=card.select_one('h4.the-title a[href]');d=card.select_one('.entry-date')
        if not a or not d or not d.get_text(' ',strip=True):raise ValueError('index_layout_changed')
        dest=urljoin(url,a['href']);stamp=article_stamp(dest);heading=a.get_text(' ',strip=True)
        if not stamp or stamp[:7]!=f'{y:04d}-{m:02d}' or dest in seen or not heading:
            raise ValueError('index_layout_changed')
        seen.add(dest);rows.append(('doc',dest,heading,stamp,''))
    if not rows:raise ValueError('index_layout_changed')
    nav=soup.select_one('ul.pagination')
    if nav:
        nexts=[a for a in nav.select('a[href]') if 'Next Page' in a.get_text(' ',strip=True)]
        prevs=[a for a in nav.select('a[href]') if 'Previous Page' in a.get_text(' ',strip=True)]
        if len(nexts)>1 or len(prevs)>1 or bool(prevs)!=(p>1):raise ValueError('index_layout_changed')
        if prevs and urljoin(url,prevs[0]['href'])!=month_url(y,m,p-1):raise ValueError('index_layout_changed')
        if nexts:
            dest=urljoin(url,nexts[0]['href'])
            if dest!=month_url(y,m,p+1):raise ValueError('index_layout_changed')
            rows.append(('page',dest,'','',''))
    elif p>1:raise ValueError('index_layout_changed')
    return rows

def attachment_url(base,link,extension):
    u=urlsplit(urljoin(base,link))
    if u.netloc!=HOST or u.scheme not in ('http','https') or u.query or not u.path.startswith('/np/wp-content/uploads/'):
        return None
    if not re.search(extension,u.path,re.I):return None
    return u._replace(scheme='https',fragment='').geturl()

def detail(url,soup):
    stamp=article_stamp(url)
    if not stamp:return None
    main=soup.select_one('.single-news-content')
    canon=soup.select_one('link[rel=canonical][href]')
    if not main or not canon or canon['href']!=url:raise ValueError('index_layout_changed')
    h=main.select_one('h3.entry-title');d=main.select_one('.entry-date');body=main.select_one('.entry-content')
    if not h or not d or not d.get_text(' ',strip=True) or not body:raise ValueError('index_layout_changed')
    heading=h.get_text(' ',strip=True)
    if not heading:raise ValueError('index_layout_changed')
    rows=[];pdfs=set()
    for a in body.select('a[href]'):
        pdf=attachment_url(url,a['href'],r'\.pdf$')
        if pdf:pdfs.add(pdf)
    for tag in body.select('[data-flipbook-options]'):
        try:opt=json.loads(tag['data-flipbook-options']);pdf=attachment_url(url,opt['pdfUrl'],r'\.pdf$')
        except (ValueError,KeyError,TypeError):raise ValueError('index_layout_changed') from None
        if not pdf:raise ValueError('index_layout_changed')
        pdfs.add(pdf)
    for pdf in sorted(pdfs):rows.append(('doc',pdf,heading+' · public document',stamp,''))
    for tag in body.select('script,style,noscript'):tag.decompose()
    text=body.get_text('\n',strip=True)
    if text and text not in (heading,heading+'\nDownload\nView','Download\nView'):
        rows.insert(0,('body',url,heading,stamp,text))
    elif not pdfs:
        images={attachment_url(url,a['src'],r'\.(?:jpe?g|png)$') for a in body.select('img[src]')}
        images.discard(None)
        if images:
            # Only primary image-only notices inside the article, not menu or thumbnail imagery.
            for image in sorted(images):
                rows.append(('doc',image,heading+' · public image notice',stamp,''))
        else:rows.append(('scope_gap',url+'#text-unavailable',heading+' · no article text or public PDF',stamp,''))
    return rows


def image_notice(url):
    # A normal public, same-publisher image URL discovered in the notice body.
    return bool(attachment_url(ROOT,url,r'\.(?:jpe?g|png)$'))
