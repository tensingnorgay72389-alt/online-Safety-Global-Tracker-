"""UAE Ministry of Federal National Council Affairs public session records.

The session directory is rendered by the publisher's browser application.
The ministry publishes the exact dated detail URLs in its ordinary sitemap,
and the original detail pages expose server-rendered agenda and question
tables. A question heading is not a transcript or a government reply.
"""
from datetime import date
import re
from urllib.parse import quote, unquote, urlsplit
from xml.etree import ElementTree as ET
from bs4 import BeautifulSoup

HOST = 'www.mfnca.gov.ae'
BASE = '/ar/areas-of-focus/coordination-between-gov-and-fnc/government-council-sessions'
ROOT = 'https://' + HOST + BASE
SITEMAP = 'https://' + HOST + '/sitemap.xml'
NS = 'http://www.sitemaps.org/schemas/sitemap/0.9'
MONTHS = dict(zip('يناير فبراير مارس أبريل مايو يونيو يوليو أغسطس سبتمبر أكتوبر نوفمبر ديسمبر'.split(),range(1,13)))

def key(url):
    p = urlsplit(url)
    m = re.fullmatch(re.escape(BASE)+r'/(\d{1,2})/(\d{1,2})/(20\d{2})/([^/]+)',unquote(p.path))
    if p.scheme not in ('http','https') or p.netloc != HOST or p.query or p.fragment or not m:
        return None
    try:
        day = date(int(m[3]),int(m[2]),int(m[1])).isoformat()
    except ValueError:
        return None
    # This exact publisher advertises HTTP sitemap links; its HTTPS detail
    # pages were independently verified. Normalize only that official host.
    return 'https://'+HOST+quote(unquote(p.path),safe='/:-'),day

def listing(url,data,since,until):
    if url != SITEMAP:
        return None
    root = ET.fromstring(data)
    if root.tag != '{'+NS+'}urlset':
        raise ValueError('index_layout_changed')
    refs = {}
    for node in root.findall('./{'+NS+'}url/{'+NS+'}loc'):
        k = key(node.text or '')
        if k:
            refs[k[0]]=k[1]
    if not refs:
        raise ValueError('index_layout_changed')
    rows = []
    for link,day in sorted(refs.items(),key=lambda x:(x[1],x[0]),reverse=True):
        rows.append(('metadata',link,'Published ministry Council session reference',day,''))
        if (not since or day>=since) and (not until or day<=until):
            rows.append(('doc',link,'',day,''))
    return rows

def _text(node):
    return ' '.join(node.get_text(' ',strip=True).split()) if node else ''

def _day(s):
    m = re.fullmatch(r'[^,]+,\s*(\d{1,2})\s+([^\s]+)\s+(20\d{2})',s)
    if not m or m[2] not in MONTHS:
        raise ValueError('missing_publication_date')
    return date(int(m[3]),MONTHS[m[2]],int(m[1])).isoformat()

def detail(url,soup,listed=''):
    k=key(url)
    if not k:
        return None
    canonical, expected=k
    title=_text(soup.select_one('.sub-page-main-title h1'))
    main=soup.select_one('[data-two-cols-content]')
    if not title or not main or 'المجلس الوطني' not in title:
        raise ValueError('index_layout_changed')
    day=_day(_text(main.select_one('p.text-secondary-500')))
    if day != expected or (listed and day != listed[:10]):
        raise ValueError('publication_date_conflict')
    tags=[_text(x) for x in main.select('.aegov-btn.btn-soft')]
    headings={'ممثلو الحكومة','الأسئلة','الموضوعات العامة','مشروعات القوانين'}
    sections=[]
    for section in main.select('section:has(> h3)'):
        heading=_text(section.select_one('h3'))
        if heading not in headings:
            continue
        if heading=='ممثلو الحكومة':
            body='\n'.join(_text(x) for x in section.select('div.grid > div') if _text(x))
            if not body:
                body=_text(section)
        else:
            table=section.select_one('table')
            if not table:
                raise ValueError('index_layout_changed')
            body='\n'.join(' | '.join(_text(c) for c in row.select('th,td')) for row in table.select('tr'))
        sections.append(heading+'\n'+body)
    if len(sections)<2 or not any(x.startswith('الأسئلة\n') or x.startswith('الموضوعات العامة\n') or x.startswith('مشروعات القوانين\n') for x in sections):
        raise ValueError('empty_or_unparsed')
    body='[Official ministry session agenda, question headings and government attendance; the record date is the sitting date. Not full debate text. Do not infer a government reply, statement, or position from attendance or a question addressee.]\n'+title+'\n'+' | '.join(tags)+'\n'+'\n\n'.join(sections)
    return [('body',canonical,title,day,body)]
