"""Official Senate chamber calendars and full documents (Canada).

The English calendars publish every issue title/date, including the current
session's future order papers. Backslashes in calendar hrefs are publisher
path separators, not arbitrary navigation. No topic filter is applied.
"""
from datetime import date, datetime
import re
from urllib.parse import urljoin,urlsplit

ROOT='https://sencanada.ca'
CALENDARS={
    '/en/in-the-chamber/debates':('debates','db','Senate debate'),
    '/en/in-the-chamber/journals':('journals','jr','Senate journal'),
    '/en/in-the-chamber/order-papers-notice-papers':('orderpaper','op','Senate order paper'),
}
DOC=re.compile(r'^/en/content/sen/chamber/(\d{3,4})/(debates|journals|orderpaper)/(\d{3,4})(db|jr|op)_(\d{4}-\d{2}-\d{2})-e/?$')
CODES={'debates':'db','journals':'jr','orderpaper':'op'}


def document_link(url,href):
    # Only literal relative publisher paths (possibly Windows separators)
    # or exact same-site HTTP(S) absolute values are accepted.
    if not isinstance(href,str) or not href:
        return None
    fixed=href.replace('\\','/')
    if not (fixed.startswith('/en/content/sen/chamber/') or fixed.startswith(ROOT+'/en/content/sen/chamber/')):
        return None
    dest=urljoin(url,fixed)
    p=urlsplit(dest)
    m=DOC.fullmatch(p.path)
    if p.scheme!='https' or p.netloc!='sencanada.ca' or p.query or p.fragment or not m or CODES[m[2]]!=m[4]:
        return None
    return dest,m


def listing(url,soup,since,until):
    p=urlsplit(url)
    if p.hostname!='sencanada.ca':
        return None
    path=p.path.rstrip('/')
    # The public site sometimes resolves the current calendar to /45-1.
    calendar=re.sub(r'/\d{2}-\d+$','',path)
    if calendar not in CALENDARS:
        return None
    section,code,label=CALENDARS[calendar]
    if not since or not until or not soup.title:
        raise ValueError('index_layout_changed')
    try:
        first,last=date.fromisoformat(since),date.fromisoformat(until)
    except ValueError:
        raise ValueError('index_layout_changed') from None
    session=re.search(r' - (\d{2})-(\d+)$',soup.title.get_text(' ',strip=True))
    tables=soup.select('table.sc-in-the-chamber-calendar-table')
    if not session or len(tables)!=1 or first>last:
        raise ValueError('index_layout_changed')
    session_id=session[1]+session[2]
    table=tables[0]
    years={int(h.get_text(strip=True)) for h in table.select('th') if re.fullmatch(r'\d{4}',h.get_text(strip=True))}
    rows={}
    for a in table.select('.sc-in-the-chamber-calendar-table-day a[href]'):
        pair=document_link(url,a['href'])
        if not pair:
            raise ValueError('index_layout_changed')
        dest,m=pair
        try:
            stamp=datetime.strptime(a.get('title',''),'%B %d %Y').date()
        except ValueError:
            raise ValueError('index_layout_changed') from None
        if (m[1]!=session_id or m[2]!=section or m[4]!=code or m[5]!=stamp.isoformat()
            or stamp.year not in years or str(stamp.day)!=a.get_text(strip=True) or dest in rows):
            raise ValueError('index_layout_changed')
        rows[dest]=stamp
    if not rows:
        raise ValueError('index_layout_changed')
    # Verify the latest-document link independently against the calendar;
    # a partial/mismatching list cannot yield an explicit empty observation.
    lead=[]
    for a in soup.select('a[href]'):
        if table in a.parents:
            continue
        pair=document_link(url,a['href'])
        if pair and pair[1][1]==session_id and pair[1][2]==section:
            lead.append(pair[0])
    latest=max(rows,key=rows.get)
    if latest not in lead:
        raise ValueError('index_layout_changed')
    result=[('doc',link,f'{label} · {stamp.isoformat()}',stamp.isoformat(),'') for link,stamp in rows.items() if first<=stamp<=last]
    # If the window crosses an unpublished year / prior session, retain
    # existing dates and flag the uncovered calendar interval separately.
    if first<min(rows.values()) or any(y not in years for y in range(first.year,last.year+1)):
        result.append(('scope_gap',url+'#calendar-boundary','Previous session or year calendar requires review',since,''))
    if not result:
        result=[('empty',url,'No documents listed in this session calendar for requested dates','','')]
    return result


def detail(url,soup):
    p=urlsplit(url)
    m=DOC.fullmatch(p.path)
    if p.hostname!='sencanada.ca' or not m:
        return None
    if CODES[m[2]]!=m[4] or not soup.title:
        raise ValueError('index_layout_changed')
    title=soup.title.get_text(' ',strip=True)
    dt=date.fromisoformat(m[5])
    header=date.strftime(dt,'%B %d, %Y').replace(' 0',' ')
    pages=soup.select('.progress_html_page.content-viewer-document')
    if (not pages or not re.search(r'Issue\s+0*'+str(int(m[3]))+r'\b',title)
        or header not in title
        or not any(header in h.get_text(' ',strip=True) for h in pages[0].select('h2,h3')[:8])):
        raise ValueError('index_layout_changed')
    for page in pages:
        for widget in page.select('script,style,nav,.pagination'):
            widget.decompose()
    text='\n'.join(page.get_text('\n',strip=True) for page in pages)
    if len(text)<250:
        raise ValueError('empty_or_unparsed')
    if m[2]=='orderpaper':
        text=('Source type: agenda and notice paper. Unanswered written questions may repeat. '
              'Use explicit first-appearance/action dates; do not treat listing or future agenda '
              'as completed legislative action or an actual government response.\n'+text)
    elif m[2]=='journals':
        text='Source type: official procedural journal; not a verbatim debate.\n'+text
    return [('body',url,title,dt.isoformat(),text)]
