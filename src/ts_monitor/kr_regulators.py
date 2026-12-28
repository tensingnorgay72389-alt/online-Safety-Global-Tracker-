"""Anonymous South Korean regulator boards and government press mirror.

Keep release/posting dates separate from instrument commencement or decision
dates. PIPC numbered postings are not strictly chronological (and include
pinned notices), so inspect at least one additional page of older entries.
KFTC uses an independently date-scoped official government press mirror.
"""
import re
from datetime import date, datetime
from urllib.parse import parse_qs, urlencode, urljoin, urlsplit

PIPC='https://pipc.go.kr'
BOARD='/np/cop/bbs/selectBoardList.do'
ARTICLE='/np/cop/bbs/selectBoardArticle.do'
FILES='/np/cmm/fms/FileDown.do'
# Full regulations board includes directives, rules and notices; do not count
# its notice-only filtered view as an independent source of identical records.
BOARDS=dict(BS074='C020010000',BS061='C010010000',BS216='D010020010',
            BS217='D010030000',BS258='C010040000',BS210='C020020000',
            BS261='D080020000')
KOREA='https://www.korea.kr'
KFTC_PATH='/briefing/pressReleaseList.do'
KFTC=KOREA+KFTC_PATH+'?'+urlencode(dict(repCode='C00001',repCodeType='정부부처'))
KFTC_DETAIL='/briefing/pressReleaseView.do'


def iso(value,fmt='%Y-%m-%d'):
    try:return datetime.strptime(value.strip(),fmt).date().isoformat()
    except (ValueError,AttributeError,TypeError):return ''


def text(node):
    return ' '.join(node.get_text(' ',strip=True).split()) if node else ''


def one(q,key):
    x=q.get(key,[])
    return x[0] if len(x)==1 else ''


def pipc_key(url,path):
    p=urlsplit(url)
    if p.netloc!='pipc.go.kr' or p.path!=path or p.scheme!='https':
        return None
    q=parse_qs(p.query,keep_blank_values=True)
    board,menu=one(q,'bbsId'),one(q,'mCode')
    if BOARDS.get(board)!=menu:
        return None
    allowed={'bbsId','mCode','pageIndex'} if path==BOARD else {'bbsId','mCode','nttId'}
    if set(q)-allowed or any(len(v)!=1 for v in q.values()):
        raise ValueError('index_layout_changed')
    return board,menu,q


def pipc_index(board,menu,page=1):
    q=dict(bbsId=board,mCode=menu)
    if page!=1:q['pageIndex']=str(page)
    return PIPC+BOARD+'?'+urlencode(q)


def pipc_listing(url,soup,since):
    key=pipc_key(url,BOARD)
    if key is None:return None
    board,menu,q=key
    try:page=int(one(q,'pageIndex') or '1')
    except ValueError:raise ValueError('index_layout_changed') from None
    if page<1:raise ValueError('index_layout_changed')
    table=soup.select_one('table.board')
    if not table:raise ValueError('index_layout_changed')
    page_markers=[text(n) for n in soup.select('li > strong') if text(n).isdigit()]
    if page_markers!=[str(page)]:
        raise ValueError('index_layout_changed')
    rows=[]; ids=set(); dates=[]; numbers=[]
    for tr in table.select('tbody tr'):
        tds=tr.find_all('td',recursive=False)
        if not tds:continue
        a=tr.select_one('td.boardTitle a[href]')
        if len(tds)!=6 or not a:
            raise ValueError('index_layout_changed')
        no=text(tds[0]); stamp=iso(text(tds[3]))
        dest=urljoin(url,a['href']); child=pipc_key(dest,ARTICLE)
        ident=one(child[2],'nttId') if child else ''
        if not stamp or not child or child[:2]!=(board,menu) or not re.fullmatch(r'[0-9]+',ident) or ident in ids:
            raise ValueError('index_layout_changed')
        if no!='공지':
            if not no.isdigit():raise ValueError('index_layout_changed')
            dates.append(stamp);numbers.append(int(no))
        for icon in a.select('span.new'):icon.decompose()
        title=text(a)
        if not title:raise ValueError('index_layout_changed')
        ids.add(ident)
        rows.append(('doc',PIPC+ARTICLE+'?'+urlencode(dict(bbsId=board,mCode=menu,nttId=ident)),title,stamp,''))
    if not rows or not dates or numbers!=sorted(set(numbers),reverse=True):
        raise ValueError('index_layout_changed')
    next_link=soup.select_one(f'a[href="?pageIndex={page+1}"]')
    if next_link and (page==1 or not since or max(dates)>=since):
        rows.append(('page',pipc_index(board,menu,page+1),'','',''))
    return rows


def pipc_detail(url,soup):
    key=pipc_key(url,ARTICLE)
    if key is None:return None
    board,menu,q=key
    if not one(q,'nttId').isdigit():raise ValueError('index_layout_changed')
    table=soup.select_one('table.tbView'); main=table.select_one('td.tbl_cnts') if table else None
    if not main:raise ValueError('index_layout_changed')
    fields={text(th):th.find_next_sibling('td') for th in table.select('th')}
    stamp=iso(text(fields.get('작성일')))
    title=text(fields.get('제목'))
    if not stamp or not title:raise ValueError('index_layout_changed')
    body=text(main); docs=[]; excluded=set(); pdf_names=set(); links=set()
    for a in table.select('div.download a[onclick]'):
        match=re.fullmatch(r"javascript:fn_egov_downFile\('(FILE_[0-9]+)','([0-9]+)','([a-z0-9]+)'\)",a['onclick'])
        name=(a.get('alt') or '').strip()
        if not match or not name or not name.lower().endswith('.'+match[3]):
            raise ValueError('index_layout_changed')
        ident,seq,ext=match.groups()
        stem=name.rsplit('.',1)[0]
        if ext!='pdf':
            excluded.add(stem);continue
        pdf_names.add(stem)
        link=PIPC+FILES+'?'+urlencode(dict(atchFileId=ident,fileSn=seq,fileExtsn='pdf',cnvCnt=''))
        if link in links:raise ValueError('index_layout_changed')
        links.add(link);docs.append(('doc',link,title+' · '+name,stamp,''))
    # Explicitly preserve unmatched HWP-only documents as uncollected; do not
    # retrieve arbitrary executable files or count HTML as complete attachment.
    for i,name in enumerate(sorted(excluded-pdf_names)):
        docs.append(('missing',url+'#unsupported-attachment-'+str(i+1),title+' · '+name,stamp,''))
    if not body and not docs:raise ValueError('index_layout_changed')
    return ([('body',url,title,stamp,body)] if body else [])+docs


def kftc_windows(url,since,until):
    if url!=KFTC:return None
    if iso(since)!=since or iso(until)!=until or not 0<=(date.fromisoformat(until)-date.fromisoformat(since)).days<=7:
        raise ValueError('index_layout_changed')
    return [KFTC+'&'+urlencode(dict(startDate=since,endDate=until,pageIndex='1'))]


def kftc_listing(url,soup,since,until):
    p=urlsplit(url)
    if p.netloc!='www.korea.kr' or p.scheme!='https' or p.path!=KFTC_PATH:return None
    q=parse_qs(p.query,keep_blank_values=True)
    if (set(q)!={'repCode','repCodeType','startDate','endDate','pageIndex'} or
        any(len(v)!=1 for v in q.values()) or one(q,'repCode')!='C00001' or one(q,'repCodeType')!='정부부처'
        or one(q,'startDate')!=since or one(q,'endDate')!=until):
        raise ValueError('index_layout_changed')
    try:page=int(one(q,'pageIndex'))
    except ValueError:raise ValueError('index_layout_changed') from None
    if page<1:raise ValueError('index_layout_changed')
    for k in q:
        x=soup.select_one('input#'+k)
        if not x or x.get('value')!=q[k][0]:raise ValueError('index_layout_changed')
    keyword=soup.select_one('input#srchWord')
    total=soup.select_one('.result > strong')
    if not keyword or keyword.get('value')!='' or not total or not re.fullmatch(r'[\d,]+',text(total)):
        raise ValueError('index_layout_changed')
    n=int(text(total).replace(',',''))
    cards=soup.select('.list_type > ul > li > a[href*="pressReleaseView"]')
    if len(cards)!=min(20,max(0,n-(page-1)*20)):
        raise ValueError('index_layout_changed')
    if n==0 and page==1:return [('empty',url,'','','')]
    if not cards:raise ValueError('index_layout_changed')
    rows=[]; seen=set()
    for c in cards:
        link=urlsplit(urljoin(url,c['href']))
        params=parse_qs(link.query)
        ident=one(params,'newsId')
        fields=c.select('.source > span')
        stamp=iso(text(fields[0])) if len(fields)==2 else ''
        title=text(c.select_one('strong'))
        if (link.netloc!='www.korea.kr' or link.path!=KFTC_DETAIL or link.scheme!='https' or
            one(params,'repCode')!='C00001' or not re.fullmatch(r'\d+',ident) or ident in seen or
            not title or not stamp or not since<=stamp<=until or text(fields[1])!='공정거래위원회'):
            raise ValueError('index_layout_changed')
        seen.add(ident);rows.append(('doc',KOREA+KFTC_DETAIL+'?newsId='+ident,title,stamp,''))
    if page*20<n:
        q['pageIndex']=[str(page+1)]
        rows.append(('page',KOREA+KFTC_PATH+'?'+urlencode(q,doseq=True),'','',''))
    return rows


def kftc_detail(url,soup):
    p=urlsplit(url)
    if p.netloc!='www.korea.kr' or p.path!=KFTC_DETAIL or p.scheme!='https':return None
    if not re.fullmatch(r'newsId=\d+',p.query):raise ValueError('index_layout_changed')
    title=text(soup.select_one('.view_title h1'))
    info=soup.select_one('.article_head .info')
    stamp=iso(text(info.select_one('span')),'%Y.%m.%d') if info else ''
    agency=info.select_one('a[href="/news/ministryNewsList.do?repCode=C00001"]') if info else None
    main=soup.select_one('.article_body .view_cont')
    if not title or not stamp or not agency or not main:raise ValueError('index_layout_changed')
    rows=[]; links=set(); other=set(); pdf=set()
    for a in soup.select('.article_head .filedown p > span:first-child > a[href]'):
        name=text(a)
        if not name or '.' not in name:raise ValueError('index_layout_changed')
        stem,ext=name.rsplit('.',1)
        if ext.lower()!='pdf':other.add(stem);continue
        pdf.add(stem)
        link=urlsplit(urljoin(url,a['href']))
        if (link.scheme!='https' or link.netloc!='www.korea.kr' or link.path!='/common/download.do' or
            not re.fullmatch(r'fileId=\d+&tblKey=GMN',link.query) or link.geturl() in links):
            raise ValueError('index_layout_changed')
        links.add(link.geturl());rows.append(('doc',link.geturl(),title+' · '+name,stamp,''))
    for i,stem in enumerate(sorted(other-pdf)):
        rows.append(('missing',url+'#unsupported-attachment-'+str(i+1),title+' · '+stem,stamp,''))
    # Reproduced official press releases often render only an iframe and a
    # source attribution. Do not save that stub as the actual document.
    for tag in main.select('p.remark'):tag.decompose()
    body=text(main)
    if body:rows.insert(0,('body',url,title,stamp,body))
    if not rows:raise ValueError('index_layout_changed')
    return rows

GRAC='https://item.grac.or.kr'
GRAC_API=GRAC+'/api/public'
GRAC_NOTICE=GRAC+'/notice'
GRAC_ARCHIVE=GRAC+'/archive'
HEX32=re.compile(r'[0-9A-Fa-f]{32}')


def grac_list_url(board,page=1,pin=False):
    base=GRAC_API+'/bord/'+board+'/contents'
    if pin:return base+'?p_ntc_scope=only'
    q=dict(page=page,size=10)
    if board=='1':q['p_ntc_scope']='exclude'
    return base+'/page?'+urlencode(q)


def grac_windows(url):
    if url==GRAC_NOTICE:return [grac_list_url('1',pin=True),grac_list_url('1')]
    if url==GRAC_ARCHIVE:return [grac_list_url('2')]
    return None


def grac_json(url,data,since,listing_title='',listing_published=''):
    """Public notice/archive APIs used by the published redress-centre UI.

    Read only published board fields. No individual complaints, application
    records, credentials, user details, or non-GET routes are collected.
    Response success and explicit totals are mandatory: the UI itself may
    display empty on network failure.
    """
    import json
    from bs4 import BeautifulSoup
    p=urlsplit(url)
    if p.scheme!='https' or p.netloc!='item.grac.or.kr':return None
    board_match=re.fullmatch(r'/api/public/bord/([12])/contents(?:/(page|[0-9A-Fa-f]{32}))?',p.path)
    group_match=re.fullmatch(r'/api/public/comm/files/group/([0-9A-Fa-f]{32})',p.path)
    if not board_match and not group_match:return None
    payload=json.loads(data)
    if not isinstance(payload,dict) or payload.get('success') is not True:
        raise ValueError('index_layout_changed')
    values=payload.get('data')
    if group_match:
        if p.query or not listing_published or not isinstance(values,list) or not values or payload.get('totalCount')!=len(values):
            raise ValueError('index_layout_changed')
        rows=[]; names=set(); other=set(); ids=set()
        for v in values:
            if not isinstance(v,dict):raise ValueError('index_layout_changed')
            ident=v.get('file_no'); name=v.get('orgnl_file_nm')
            if (not isinstance(ident,str) or not HEX32.fullmatch(ident) or ident in ids or
                not isinstance(name,str) or not name or '.' not in name or v.get('file_group_no')!=group_match[1]
                or v.get('use_yn')!='Y' or v.get('del_yn')!='N'):
                raise ValueError('index_layout_changed')
            ids.add(ident);stem,ext=name.rsplit('.',1)
            if ext.lower()!='pdf':other.add(stem);continue
            names.add(stem)
            rows.append(('doc',GRAC_API+'/comm/files/'+ident+'/download?type=download',listing_title+' · '+name,listing_published,''))
        for i,name in enumerate(sorted(other-names)):
            rows.append(('missing',url+'#unsupported-attachment-'+str(i+1),listing_title+' · '+name,listing_published,''))
        return rows
    board,mode=board_match.groups()
    def row(v):
        if not isinstance(v,dict):raise ValueError('index_layout_changed')
        pid=v.get('pst_no'); title=v.get('ttl'); stamp=iso(v.get('frst_reg_dt2'))
        if (not isinstance(pid,str) or not HEX32.fullmatch(pid) or not isinstance(title,str) or not title.strip() or
            not stamp or v.get('bbs_no')!=board or v.get('use_yn')!='Y' or v.get('del_yn')!='N'
            or v.get('pwd_yn')!='N' or v.get('secu_yn') not in (None,'N') or v.get('wrt_rsvt_yn')!='N'):
            raise ValueError('index_layout_changed')
        return pid,title,stamp
    if mode not in (None,'page'):
        if p.query:raise ValueError('index_layout_changed')
        pid,title,stamp=row(values)
        if pid!=mode:raise ValueError('index_layout_changed')
        body=values.get('pst_cn') or ''
        if not isinstance(body,str):raise ValueError('index_layout_changed')
        body=text(BeautifulSoup(body,'html.parser'))
        # Keep canonical public human-readable notice link in actual document.
        view=GRAC+('/notice/' if board=='1' else '/archive/')+pid
        rows=[('body',view,title,stamp,body)] if body else []
        count=values.get('file_cnt'); group=values.get('file_group_no')
        if type(count) is not int or count<0:raise ValueError('index_layout_changed')
        if count:
            if not isinstance(group,str) or not HEX32.fullmatch(group):raise ValueError('index_layout_changed')
            rows.append(('doc',GRAC_API+'/comm/files/group/'+group,title,stamp,''))
        if not rows:raise ValueError('index_layout_changed')
        return rows
    q=parse_qs(p.query)
    pin=mode is None
    page=1
    if pin:
        if board!='1' or q!={'p_ntc_scope':['only']}:raise ValueError('index_layout_changed')
    else:
        try:page=int(one(q,'page'))
        except ValueError:raise ValueError('index_layout_changed') from None
        expected=parse_qs(urlsplit(grac_list_url(board,page)).query)
        if q!=expected or page<1:raise ValueError('index_layout_changed')
    n=payload.get('totalCount')
    if type(n) is not int or n<0 or not isinstance(values,list) or len(values)!=(n if pin else min(10,max(0,n-(page-1)*10))):
        raise ValueError('index_layout_changed')
    if not values:
        if n==0 and page==1:return [('empty',url,'','','')]
        raise ValueError('index_layout_changed')
    rows=[];ids=set();dates=[]
    for v in values:
        pid,title,stamp=row(v)
        if pid in ids:raise ValueError('index_layout_changed')
        ids.add(pid);dates.append(stamp)
        rows.append(('doc',GRAC_API+'/bord/'+board+'/contents/'+pid,title,stamp,''))
    # The public lists are small; enumerate all pages for complete metadata.
    if not pin and page*10<n:rows.append(('page',grac_list_url(board,page+1),'','',''))
    return rows

AGENDA=PIPC+'/np/default/agenda.do?mCode=E030010000'


def agenda_windows(url,since,until):
    from datetime import timedelta
    if url!=AGENDA:return None
    # Decisions are indexed by meeting/decision date, but publication can
    # occur weeks later. Only details posted in the actual weekly window are
    # ingested. Bound discovery of older decision metadata at 45 prior days.
    start=(date.fromisoformat(until)-timedelta(days=45)).strftime('%Y%m%d')
    return [AGENDA+'&'+urlencode(dict(fromDt=start,toDt=until.replace('-',''),page=1))]


def agenda_listing(url,soup,since,until):
    p=urlsplit(url)
    if p.scheme!='https' or p.netloc!='pipc.go.kr' or p.path!='/np/default/agenda.do':return None
    q=parse_qs(p.query)
    if 'op' in q:return None
    expect=parse_qs(urlsplit(agenda_windows(AGENDA,since,until)[0]).query)
    try:page=int(one(q,'page'))
    except ValueError:raise ValueError('index_layout_changed') from None
    expect['page']=[str(page)]
    if page<1 or q!=expect:raise ValueError('index_layout_changed')
    table=soup.select_one('table.board')
    if not table:raise ValueError('index_layout_changed')
    for key in ('fromDt','toDt'):
        node=soup.select_one('input[name="'+key+'"]')
        if not node or node.get('value')!=one(q,key):raise ValueError('index_layout_changed')
    rows=[];ids=set();nums=[];dates=[]
    for a in table.select('td.boardTitle a[href]'):
        cells=a.find_parent('tr').find_all('td',recursive=False)
        child=urlsplit(urljoin(url,a['href']))
        cp=parse_qs(child.query)
        ident=one(cp,'idxId'); stamp=iso(text(cells[3])) if len(cells)==6 else ''
        num=text(cells[0]) if len(cells)==6 else ''
        if (child.netloc!='pipc.go.kr' or child.path!='/np/default/agenda.do' or one(cp,'op')!='view'
            or one(cp,'mCode')!='E030010000' or not re.fullmatch(r'20\d{2}-\d+',ident)
            or ident in ids or not stamp or not one(q,'fromDt')<=stamp.replace('-','')<=one(q,'toDt')
            or not num.isdigit() or not text(a)):
            raise ValueError('index_layout_changed')
        ids.add(ident);nums.append(int(num));dates.append(stamp)
        rows.append(('doc',AGENDA+'&'+urlencode(dict(idxId=ident,op='view')),text(a)+' · decision '+stamp,'',''))
    if not rows:
        # Compact date filter tested; empty only with explicit table marker.
        if not any(z in text(table) for z in ('등록된 게시물이 없습니다','검색된 자료가 없습니다','조회된 데이터가 없습니다')):
            raise ValueError('index_layout_changed')
    else:
        mark=soup.select_one('a.focus > b')
        if not mark or text(mark)!=str(page) or nums!=sorted(set(nums),reverse=True) or dates!=sorted(dates,reverse=True):
            raise ValueError('index_layout_changed')
    # Do not reproduce any server-issued session ID in pagination URLs.
    nq={**q,'page':[str(page+1)]}
    next_exists=False
    for a in soup.select('a[href]'):
        link=urlsplit(urljoin(url,a['href']))
        if (link.scheme=='https' and link.netloc=='pipc.go.kr' and link.path.split(';',1)[0]==p.path
            and parse_qs(link.query)==nq):
            next_exists=True;break
    if next_exists:
        rows.append(('page',PIPC+p.path+'?'+urlencode(nq,doseq=True),'','',''))
    else:
        # A delayed publication from a decision outside the 45-day metadata
        # range might be missed; explicit scope gap instead of certification.
        rows.append(('scope_gap',url+'#decision-date-boundary','Decision-date index only: delayed postings older than 45 days not enumerated',since,''))
    return rows


def agenda_detail(url,soup):
    p=urlsplit(url)
    if p.scheme!='https' or p.netloc!='pipc.go.kr' or p.path!='/np/default/agenda.do':return None
    q=parse_qs(p.query)
    if set(q)!={'mCode','idxId','op'} or one(q,'mCode')!='E030010000' or one(q,'op')!='view' or not re.fullmatch(r'20\d{2}-\d+',one(q,'idxId')):
        raise ValueError('index_layout_changed')
    table=soup.select_one('table.tbView')
    if not table:raise ValueError('index_layout_changed')
    fields={text(th):th.find_next_sibling('td') for th in table.select('th')}
    title=text(fields.get('제목'))
    stamp=iso(text(fields.get('작성일')),'%Y.%m.%d')
    decided=iso(text(fields.get('의결일')),'%Y.%m.%d')
    number=text(fields.get('의안번호'))
    if not title or not stamp or not decided or stamp<decided:raise ValueError('index_layout_changed')
    heading='Decision date: '+decided+' · Publication date: '+stamp+' · Decision no.: '+(number or 'not populated in detail header')
    body=text(table.select_one('td.tbl_cnts'))
    rows=[('body',url,title,stamp,heading+'\n'+body)]
    count=soup.select_one('form[name=fileList] input[name=cnvCnt]')
    available=count and count.get('value','').isdigit()
    docs=[]; names=set(); other=set(); links=set()
    for a in table.select('div.download a[onclick]'):
        m=re.fullmatch(r"javascript:fn_egov_downFileCnv\('(CYLFILE_[0-9]+)','([0-9]+)','([a-z0-9]+)'\)",a['onclick'])
        name=(a.get('alt') or '').strip()
        if not available or not m or not name.lower().endswith('.'+m[3]):raise ValueError('index_layout_changed')
        f,seq,ext=m.groups()
        stem=name.rsplit('.',1)[0]
        if ext!='pdf':other.add(stem);continue
        names.add(stem)
        link=PIPC+FILES+'?'+urlencode(dict(atchFileId=f,fileSn=seq,fileExtsn='pdf',cnvCnt=count['value']))
        if link in links:raise ValueError('index_layout_changed')
        links.add(link);docs.append(('doc',link,title+' · '+name,stamp,''))
    for i,name in enumerate(sorted(other-names)):
        docs.append(('missing',url+'#unsupported-attachment-'+str(i+1),title+' · '+name,stamp,''))
    if not docs:
        docs.append(('missing',url+'#decision-text',title+' · full public decision text not attached',stamp,''))
    return rows+docs
