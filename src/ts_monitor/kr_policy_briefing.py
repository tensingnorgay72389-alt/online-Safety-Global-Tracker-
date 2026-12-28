"""Public Korea Policy Briefing lists; strict dated index and actual-body gates.

Separate from the KFTC-specific adapter. Date fields identify publication
or, for speech records, the explicitly designated speech date. Public HTML
GET and listed PDF links only. No iframe guessing or retired RSS service.
"""
from datetime import date, datetime
import re
from urllib.parse import parse_qs, urlencode, urljoin, urlsplit

HOST = 'https://www.korea.kr'
PRESS = HOST + '/briefing/pressReleaseList.do'
SPEECH = HOST + '/briefing/speechList.do'
PRESIDENT = HOST + '/briefing/presidentList.do'
# The cabinet list is currently missing known entries from its own homepage;
# retain it as an explicit coverage gap in audit, not a certified source.
ROOTS = {PRESS: 'pressReleaseView', SPEECH: 'speechView', PRESIDENT: 'presidentView'}
FAIL = 'index_layout_changed'


def text(node):
    return ' '.join(node.stripped_strings) if node is not None else ''


def iso(value):
    try:
        return datetime.strptime(value, '%Y.%m.%d').date().isoformat()
    except ValueError:
        raise ValueError(FAIL) from None


def windows(root, since, until):
    if root not in ROOTS:
        return None
    if date.fromisoformat(since) > date.fromisoformat(until):
        raise ValueError(FAIL)
    return [root+'?'+urlencode(dict(startDate=since,endDate=until,pageIndex=1))]


def route(root, href):
    p = urlsplit(urljoin(root, href or ''))
    args = parse_qs(p.query)
    ident = args.get('newsId', [])
    if (p.scheme != 'https' or p.netloc != 'www.korea.kr'
        or p.path != '/briefing/'+ROOTS[root]+'.do'
        or p.fragment or len(ident)!=1 or not re.fullmatch(r'\d+', ident[0])):
        raise ValueError(FAIL)
    return HOST+p.path+'?newsId='+ident[0]


def tagged(title, issuer):
    if not title or not issuer:
        raise ValueError(FAIL)
    return title+' · '+issuer


def listing(root, url, soup, since, until):
    if root not in ROOTS:
        return None
    p=urlsplit(url)
    if HOST+p.path != root or p.netloc != 'www.korea.kr' or p.scheme!='https':
        raise ValueError(FAIL)
    q=parse_qs(p.query,keep_blank_values=True)
    if set(q)!={'startDate','endDate','pageIndex'} or any(len(v)!=1 for v in q.values()):
        raise ValueError(FAIL)
    if q['startDate']!=[since] or q['endDate']!=[until]:
        raise ValueError(FAIL)
    try: page=int(q['pageIndex'][0])
    except ValueError: raise ValueError(FAIL) from None
    if page<1: raise ValueError(FAIL)
    for k,v in q.items():
        el=soup.select_one('input#'+k)
        if el is None or el.get('value') != v[0]:raise ValueError(FAIL)
    for k in (('repCode','repCodeType','srchWord') if root in (PRESS,SPEECH) else ('srchType','srchWord')):
        el=soup.select_one('input#'+k)
        if el is None or el.get('value')!='':raise ValueError(FAIL)
    count=text(soup.select_one('.result > strong')).replace(',','')
    if not count.isdecimal():raise ValueError(FAIL)
    total=int(count)
    cards=soup.select('.list_type > ul > li > a[href*="pressReleaseView"]') if root==PRESS else soup.select('table.table_list tbody tr')
    # Press page size 20; speech/president list page size thirty, except
    # rendered President headline cards are counted separately below.
    size=20 if root==PRESS else 30
    if len(cards)!=min(size,max(0,total-(page-1)*size)):
        # An empty date result may be an explicitly reported no-record table row.
        if total==0 and len(cards)==1 and '등록된' in text(cards[0]) and not cards[0].select_one('a'):
            cards=[]
        else: raise ValueError(FAIL)
    rows=[]; seen=set()
    def append(a, title, issuer, stamp, feature=False):
        u=route(root,a.get('href'))
        stamp=iso(stamp)
        # Featured cards may be pinned and outside the selected date window.
        if feature and not since<=stamp<=until: return
        if not since<=stamp<=until:raise ValueError(FAIL)
        if u in seen:
            if feature:return
            raise ValueError(FAIL)
        seen.add(u)
        rows.append(('doc',u,tagged(title,issuer),stamp,''))
    for c in cards:
        if root==PRESS:
            fields=c.select('.source > span')
            if len(fields)!=2:raise ValueError(FAIL)
            append(c,text(c.select_one('strong')),text(fields[1]),text(fields[0]))
        elif root==SPEECH:
            cells=c.select('td')
            if len(cells)!=3 or cells[1].select_one('a') is None:raise ValueError(FAIL)
            append(cells[1].select_one('a'),text(cells[1]),text(cells[0]),text(cells[2]))
        else:
            cells=c.select('td')
            if len(cells)!=2 or cells[0].select_one('a') is None:raise ValueError(FAIL)
            append(cells[0].select_one('a'),text(cells[0]),'청와대',text(cells[1]))
    if root==PRESIDENT:
        for a in soup.select('.list_type > ul > li > a[href*="presidentView"]'):
            fields=a.select('.source > span')
            if len(fields)!=2 or text(fields[1])!='청와대':raise ValueError(FAIL)
            append(a,text(a.select_one('strong')),text(fields[1]),text(fields[0]),True)
    if not rows and total==0 and page==1:return [('empty',url,'','','')]
    if page*size<total:
        q['pageIndex']=[str(page+1)]
        rows.append(('page',root+'?'+urlencode(q,doseq=True),'','',''))
    return rows


def detail(root,url,soup,listing_title='',listing_published=''):
    if root not in ROOTS:return None
    path=urlsplit(url).path
    if path!='/briefing/'+ROOTS[root]+'.do':return None
    if route(root,url)!=url:raise ValueError(FAIL)
    title=text(soup.select_one('.view_title h1'))
    info=soup.select_one('.article_head .info')
    fields=info.select(':scope > span') if info else []
    if len(fields)!=2:raise ValueError(FAIL)
    if root==SPEECH:
        actor, stamp=text(fields[0]),text(fields[1])
        if not actor.startswith('연설자 : ') or not stamp.startswith('연설일 : '):raise ValueError(FAIL)
        issuer=actor.removeprefix('연설자 : '); stamp=iso(stamp.removeprefix('연설일 : '))
    elif root==PRESS:
        stamp=iso(text(fields[0])); a=fields[1].select_one('a.gotosite')
        if a is None or not re.fullmatch(r'/news/ministryNewsList\.do\?repCode=[A-Z]\d+',a.get('href','')):raise ValueError(FAIL)
        for t in a.select('.tooltip'): t.decompose()
        issuer=text(a)
    else:
        stamp=iso(text(fields[0])); issuer=text(fields[1])
        if issuer!='청와대':raise ValueError(FAIL)
    title=tagged(title,issuer)
    if listing_published and listing_published!=stamp:raise ValueError('publication_date_conflict')
    if listing_title and listing_title!=title:raise ValueError(FAIL)
    main=soup.select_one('.article_body .view_cont')
    if main is None:raise ValueError(FAIL)
    docs=[]; names=set(); unsupported=set(); pdf_stems=set()
    for a in soup.select('.article_head .filedown p > span:first-child > a[href]'):
        name=text(a)
        if '.' not in name:raise ValueError(FAIL)
        stem,ext=name.rsplit('.',1)
        if ext.lower()!='pdf':unsupported.add(stem);continue
        p=urlsplit(urljoin(url,a['href']))
        if p.scheme!='https' or p.netloc!='www.korea.kr' or p.path!='/common/download.do' or not re.fullmatch(r'fileId=\d+&tblKey=GMN',p.query) or p.geturl() in names:
            raise ValueError(FAIL)
        names.add(p.geturl());pdf_stems.add(stem);docs.append(('doc',p.geturl(),title+' · '+name,stamp,''))
    for i,stem in enumerate(sorted(unsupported-pdf_stems)):
        docs.append(('missing',url+'#unsupported-attachment-'+str(i+1),title+' · '+stem,stamp,''))
    # Iframe source rendering and source attribution are not the release.
    for tag in main.select('p.remark, iframe, script, style'):tag.decompose()
    body=text(main)
    if len(body)>=50:
        docs.insert(0,('body',url,title,stamp,body))
    if not any(r[0] in ('body','doc') for r in docs):raise ValueError('unreadable_page')
    return docs
