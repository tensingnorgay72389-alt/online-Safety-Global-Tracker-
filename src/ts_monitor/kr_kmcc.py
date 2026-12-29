"""Parse public Korean and English KMCC release boards.

Use publisher posting dates and canonical anonymous URLs rather than transient
session identifiers in links. The original event date remains in the body.
"""
from datetime import date
from urllib.parse import parse_qs, urlencode, urlsplit
import re

BASE='https://www.kmcc.go.kr'
BOARDS={'1113':('A05030000','K05030000'),'1058':('E04010000','E04010000')}
KOREAN=BASE+'/user.do?boardId=1113&page=A05030000&dc=K05030000'
ENGLISH=BASE+'/user.do?boardId=1058&page=E04010000&dc=E04010000'


def value(q,key):
    vals=q.get(key,[])
    return vals[0] if len(vals)==1 else ''


def txt(node):
    return ' '.join(node.get_text(' ',strip=True).split()) if node else ''


def stamp(node):
    try:
        t=txt(node)
        return date.fromisoformat(t).isoformat() if re.fullmatch(r'\d{4}-\d{2}-\d{2}',t) else ''
    except ValueError:return ''


def key(url):
    p=urlsplit(url)
    if p.hostname!='www.kmcc.go.kr' or p.scheme!='https' or p.path!='/user.do':return None
    q=parse_qs(p.query,keep_blank_values=True);board=value(q,'boardId')
    if board not in BOARDS or value(q,'page')!=BOARDS[board][0]:return None
    return board,q


def article(board,ident):
    return BASE+'/user.do?'+urlencode(dict(boardId=board,boardSeq=ident,mode='view',page=BOARDS[board][0]))


def list_url(board,page):
    return BASE+'/user.do?'+urlencode(dict(boardId=board,page=BOARDS[board][0],dc=BOARDS[board][1],cp=page))


def listing(url,soup,since):
    k=key(url)
    if k is None:return None
    board,q=k
    if value(q,'mode')=='view':return None
    if value(q,'searchVal') or value(q,'searchKey') not in ('','ALL'):raise ValueError('index_layout_changed')
    try:page=int(value(q,'cp') or '1')
    except ValueError:raise ValueError('index_layout_changed') from None
    selector='table.table_style01.mTxs' if board=='1113' else 'table.table-s'
    table=soup.select_one(selector)
    active=[txt(a) for a in soup.select('a.on[title="선택됨"]') if txt(a).isdigit()]
    if not table or active!=[str(page)]:raise ValueError('index_layout_changed')
    rows=[];ids=set();dates=[]
    for tr in table.select('tbody tr'):
        cells=tr.find_all('td',recursive=False)
        if not cells:continue
        if len(cells)!=(7 if board=='1113' else 4):raise ValueError('index_layout_changed')
        a=cells[1].select_one('a[href*="boardSeq="]')
        if not a:raise ValueError('index_layout_changed')
        p=urlsplit(a['href']);params=parse_qs(p.query)
        ident=value(params,'boardSeq');day=stamp(cells[5 if board=='1113' else 2]);title=txt(a)
        if (p.hostname not in (None,'www.kmcc.go.kr') or not p.path.startswith('/user.do') or
            value(params,'boardId')!=board or value(params,'page')!=BOARDS[board][0] or
            not ident.isdigit() or ident in ids or not day or not title):raise ValueError('index_layout_changed')
        ids.add(ident);dates.append(day);rows.append(('doc',article(board,ident),title,day,''))
    if not rows or dates!=sorted(dates,reverse=True):raise ValueError('index_layout_changed')
    next_page=any(txt(a)==str(page+1) and value(parse_qs(urlsplit(a.get('href','')).query),'cp')==str(page+1)
                  for a in soup.select('a[href*="cp="]'))
    if next_page and (page==1 or not since or min(dates)>=since):
        rows.append(('page',list_url(board,page+1),'','',''))
    return rows


def detail(url,soup):
    k=key(url)
    if k is None:return None
    board,q=k
    if value(q,'mode')!='view' or not value(q,'boardSeq').isdigit():raise ValueError('index_layout_changed')
    if board=='1113':
        table=soup.select_one('table.table_style01.bor.mTl')
        if not table:raise ValueError('index_layout_changed')
        fields={txt(th):th.find_next_sibling('td') for th in table.select('th')}
        title=txt(fields.get('제목'));day=stamp(fields.get('등록일'));main=table.select_one('td.table_con')
    else:
        table=soup.select_one('table.table-s')
        if not table:raise ValueError('index_layout_changed')
        trs=table.select('tr')
        if len(trs)<3:raise ValueError('index_layout_changed')
        ths=trs[0].find_all('th',recursive=False);tds=trs[1].find_all('td',recursive=False)
        title=txt(ths[1]) if len(ths)==2 and txt(ths[0])=='Title' else ''
        day=stamp(tds[1]) if len(tds)==4 and txt(tds[0])=='Date' else ''
        main=trs[2].select_one('td[colspan="4"]')
    body=txt(main)
    if not title or not day or len(body)<80:raise ValueError('index_layout_changed')
    rows=[('body',article(board,value(q,'boardSeq')),title,day,body)]
    pdf={};other=set()
    for a in table.select('a[href*="fileSeq="]'):
        name=txt(a)
        if not re.search(r'\.(?:pdf|hwp|hwpx|docx)$',name,re.I):continue
        p=urlsplit(a['href']);ident=value(parse_qs(p.query),'fileSeq')
        if p.hostname not in (None,'www.kmcc.go.kr') or not p.path.startswith('/download.do') or not ident.isdigit():
            raise ValueError('index_layout_changed')
        stem,ext=name.rsplit('.',1)
        if ext.lower()=='pdf':pdf[stem]=(ident,name)
        else:other.add(stem)
    for ident,name in pdf.values():rows.append(('doc',BASE+'/download.do?fileSeq='+ident,title+' · '+name,day,''))
    for i,stem in enumerate(sorted(other-pdf.keys()),1):
        rows.append(('missing',url+'#unsupported-attachment-'+str(i),title+' · '+stem,day,''))
    return rows
