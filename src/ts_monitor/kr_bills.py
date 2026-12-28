"""Korean government legislative-status mirror: introduction and progression.

The portal's visible date controls display hyphens, but actual query
parameters require compact YYYYMMDD. Separate listing windows are necessary
to discover older bills that progress, not only recent introductions.
"""
from datetime import date
import re
from urllib.parse import parse_qs, urljoin, urlsplit, urlencode

HOST='opinion.lawmaking.go.kr'
INDEX='/gcom/nsmLmSts/out'
DETAIL=re.compile(r'^/gcom/nsmLmSts/out/(\d{7})/detailRP$')


def day(value):
    m=re.search(r'(20\d{2})\.\s*(\d{1,2})\.\s*(\d{1,2})\.',value)
    if not m:return ''
    try:return date(int(m[1]),int(m[2]),int(m[3])).isoformat()
    except ValueError:return ''


def windows(url,since,until):
    u=urlsplit(url)
    if u.hostname!=HOST or u.path.rstrip('/')!=INDEX:return None
    start,end=since.replace('-',''),until.replace('-','')
    return [u._replace(query=urlencode({a:start,b:end,'pageSize':100})).geturl()
            for a,b in [('searchStDtNew','searchEdDtNew'),('stDt','edDt')]]


def listing(url,soup):
    u=urlsplit(url)
    if u.hostname!=HOST or u.path.rstrip('/')!=INDEX:return None
    q=parse_qs(u.query)
    progress='stDt' in q
    rows=[]
    for tr in soup.select('tr'):
        a=tr.select_one('a[href*="/detailRP"]')
        cells=tr.select('td')
        if not a or len(cells)<6:continue
        link=urljoin(url,a['href'])
        t=urlsplit(link)
        if t.hostname!=HOST or not DETAIL.fullmatch(t.path):continue
        stamp=day(cells[3 if progress else 1].get_text(' ',strip=True))
        if not stamp: raise ValueError('index_layout_changed')
        # A defective filter can return a plausible but wrong list. Validate
        # every returned date against the requested window.
        lo=q.get('stDt' if progress else 'searchStDtNew',[''])[0]
        hi=q.get('edDt' if progress else 'searchEdDtNew',[''])[0]
        compact=stamp.replace('-','')
        if (lo and compact<lo) or (hi and compact>hi):
            raise ValueError('index_layout_changed')
        rows.append(('doc',link,a.get_text(' ',strip=True),stamp,''))
    if not rows:
        # Date controls submit compact dates; hyphenated dates erroneously
        # returned zero despite independently known positive records. Never
        # mark an unsupported empty query as verified empty.
        controls=[q.get(k,[''])[0] for k in ('stDt','edDt') if progress] if progress else [q.get(k,[''])[0] for k in ('searchStDtNew','searchEdDtNew')]
        if all(re.fullmatch(r'\d{8}',x) for x in controls) and '해당 목록이 없습니다' in soup.get_text(' ',strip=True):
            return [('empty',url,'','','')]
        raise ValueError('index_layout_changed')
    page=int(q.get('pageIndex',['1'])[0])
    for a in soup.select('.pagination a[href]'):
        link=urljoin(url,a['href'])
        t=urlsplit(link)
        target=parse_qs(t.query)
        if t.hostname==HOST and t.path.rstrip('/')==INDEX and target.get('pageIndex')==[str(page+1)]:
            # Reject links that would silently drop the date filter.
            if any(target.get(k)!=v for k,v in q.items() if k not in {'pageIndex','blockStartPage'}):
                raise ValueError('index_layout_changed')
            rows.append(('page',link,'','',''))
            break
    return rows


def detail(url,soup):
    u=urlsplit(url)
    if u.hostname!=HOST or not DETAIL.fullmatch(u.path):return None
    heading=soup.select_one('h2.subjectHead_tit')
    tables=soup.select('#containerWrap table')
    basic=next((t for t in tables if t.caption and '입법 기본정보' in t.caption.get_text(' ',strip=True)),None)
    progress=next((t for t in tables if t.caption and '국회진행상황' in t.caption.get_text(' ',strip=True)),None)
    if not heading or not basic:raise ValueError('index_layout_changed')
    fields={tr.th.get_text(' ',strip=True):tr.td for tr in basic.select('tr') if tr.th and tr.td}
    intro=fields.get('발의정보')
    rationale=fields.get('제안이유 및 주요내용')
    if not intro or not rationale:raise ValueError('index_layout_changed')
    stamp=day(intro.get_text(' ',strip=True))
    title=heading.get_text(' ',strip=True)+' · '+DETAIL.fullmatch(u.path)[1]
    body=intro.get_text(' ',strip=True)+'\n'+rationale.get_text('\n',strip=True)
    rows=[('body',url,title+' · 발의',stamp,body)]
    if progress:
        for tr in progress.select('tr'):
            if not tr.th or not tr.td:continue
            stage=tr.th.get_text(' ',strip=True)
            info=tr.td.get_text('\n',strip=True)
            dates={}
            for node in tr.select('li[data-event-name],.nsmCnt li'):
                text=node.get_text(' ',strip=True)
                d=day(text)
                if d: dates.setdefault(d,[]).append(text)
            for d,labels in dates.items():
                stage_label=' / '.join(labels)
                rows.append(('body',url,title+' · '+stage+' · '+stage_label,d,body+'\n국회진행상황\n'+info))
    return rows
