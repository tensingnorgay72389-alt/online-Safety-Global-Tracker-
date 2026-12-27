"""Public Indian parliamentary answer lists and Korean culture-ministry releases.

Enumerate without a topic filter. The Lok Sabha UI exposes anonymous JSON
queries, with DD.MM.YYYY answer-date and one-based pagination. MCST uses
public PDF downloads; its HTML release body is often only a viewer stub.
"""
from datetime import date, datetime, timedelta
import unicodedata
import json
import re
from urllib.parse import parse_qs, urlencode, urljoin, urlsplit, unquote_plus

LS_UI = 'https://sansad.in/ls/questions/questions-and-answers'
LS_SESSIONS = 'https://sansad.in/api_ls/business/getAllLoksabhaAndSession'
RS_UI = "https://sansad.in/rs/questions/questions-and-answers"
RS_SESSIONS = "https://rsdoc.nic.in/question/Get_sessionforQuestionSearch"
RS_API = "https://rsdoc.nic.in/Question/Search_Questions"
LS_API = 'https://sansad.in/api_ls/question/qetFilteredQuestionsAns'
MCST = 'https://www.mcst.go.kr/site/s_notice/press/pressList.jsp'
MCST_DOWNLOAD = 'https://www.mcst.go.kr/servlets/eduport/front/upload/UplDownloadFile'


def day(value, fmt):
    try:
        return datetime.strptime(value.strip(), fmt).date().isoformat()
    except (ValueError, TypeError, AttributeError):
        return ''


def ls_json(url, data, since, until):
    base = url.split('?', 1)[0]
    if base not in (LS_SESSIONS, LS_API):
        return None
    payload = json.loads(data)
    if not isinstance(payload, list) or not payload:
        raise ValueError('index_layout_changed')
    if base == LS_SESSIONS:
        # Use the currently listed house; include previous house for a
        # window crossing the start of a new house's first session.
        if not since or not until:
            raise ValueError('index_layout_changed')
        houses = {}
        for row in payload:
            no = row.get('loksabha')
            if type(no) is not int or not row.get('sessions'):
                raise ValueError('index_layout_changed')
            starts = []
            for session in row['sessions']:
                for period in session.get('sessionPeriod', []):
                    start = day(period.split(' to ')[0], '%d/%m/%Y')
                    if not start:
                        raise ValueError('index_layout_changed')
                    starts.append(start)
            if not starts:
                raise ValueError('index_layout_changed')
            houses[no] = min(starts)
        if not houses or min(houses.values()) > since:
            raise ValueError('index_layout_changed')
        rows = []
        cursor = date.fromisoformat(since)
        end = date.fromisoformat(until)
        while cursor <= end:
            eligible = [n for n, start in houses.items() if start <= cursor.isoformat()]
            no = max(eligible)
            params = dict(loksabhaNo=no, pageNo=1, locale='en', pageSize=100,
                          answerdate=cursor.strftime('%d.%m.%Y'))
            rows.append(('page',LS_API+'?'+urlencode(params),'','',''))
            cursor += timedelta(days=1)
        return rows
    q = parse_qs(urlsplit(url).query)
    try:
        page = int(q['pageNo'][0]); size = int(q['pageSize'][0]); house = q['loksabhaNo'][0]
        stamp = day(q['answerdate'][0], '%d.%m.%Y')
        total = payload[0]['totalRecordSize']; items = payload[0]['listOfQuestions']
    except (KeyError, IndexError, TypeError, ValueError):
        raise ValueError('index_layout_changed') from None
    if (len(payload) != 1 or type(total) is not int or total < 0 or
        not isinstance(items,list) or page < 1 or size != 100 or not stamp or
        len(items) != min(size, max(0,total-(page-1)*size))):
        raise ValueError('index_layout_changed')
    if not items:
        if total == 0 and page == 1:
            return [('empty',url,'','','')]
        raise ValueError('index_layout_changed')
    rows = []; keys = set()
    for item in items:
        no = item.get('quesNo'); typ = item.get('type')
        if (type(no) is not int or typ not in ('STARRED','UNSTARRED')
              or str(item.get('lokNo')) != house or day(item.get('date',''),'%d.%m.%Y') != stamp
              or (no,typ) in keys):
            raise ValueError('index_layout_changed')
        keys.add((no,typ))
        title = f"Lok Sabha · {typ} {no} · {' '.join((item.get('subjects') or '').split())}"
        link = item.get('questionsFilePath') or ''
        parsed = urlsplit(link)
        if (parsed.scheme == 'https' and parsed.hostname == 'sansad.in' and
            re.fullmatch(r'/getFile/lsapps/loksabhaquestions/annex/\d+/[A-Za-z0-9_.-]+\.pdf',parsed.path)
            and parse_qs(parsed.query) == {'source':['lsapps']}):
            rows.append(('doc',link,title,stamp,''))
        else:
            # A listed question with no authoritative answer file is a gap.
            rows.append(('undated',url+'#'+typ+str(no),title,'',''))
    if page * size < total:
        q['pageNo'] = [str(page+1)]
        rows.append(('page',LS_API+'?'+urlencode(q,doseq=True),'','',''))
    return rows


def rs_query(session, since, until):
    """Reproduce the public modern-session UI search, not an arbitrary expression.

    Only validated integer session and canonical date inputs are allowed. The
    publisher expects these literal date predicates; no user/title text is sent.
    """
    if type(session) is not int or not 174 <= session <= 999:
        raise ValueError('index_layout_changed')
    try:
        start, end = date.fromisoformat(since), date.fromisoformat(until)
        if start.isoformat() != since or end.isoformat() != until or not 0 <= (end-start).days <= 7:
            raise ValueError
    except (ValueError, TypeError):
        raise ValueError('index_layout_changed') from None
    where = (f"ses_no={session} and (CONVERT(datetime, adate, 103) <= CONVERT(datetime, '{end:%d/%m/%Y}', 103))"
             f" and (CONVERT(datetime, adate, 103) >= CONVERT(datetime, '{start:%d/%m/%Y}', 103))")
    return RS_API + '?' + urlencode({'whereclause':where})


def rs_json(url, data, since, until):
    base = url.split('?', 1)[0]
    if base not in (RS_SESSIONS, RS_API):
        return None
    payload = json.loads(data)
    if not isinstance(payload, list):
        raise ValueError('index_layout_changed')
    if base == RS_SESSIONS:
        # The anonymous session catalogue has no reliable session dates. We
        # search the two newest listed sessions for a rolling-week crossing;
        # this is a scoped search, not assurance about all earlier sessions.
        if not payload:
            raise ValueError('index_layout_changed')
        sessions = []
        for row in payload:
            session = row.get('ssn_no') if isinstance(row,dict) else None
            if type(session) is not int or not 174 <= session <= 999 or session in sessions:
                raise ValueError('index_layout_changed')
            sessions.append(session)
        return [('page',rs_query(session,since,until),'','','') for session in sorted(sessions,reverse=True)[:2]]

    # Confirm a documented, locally generated exact query before trusting any
    # returned dates/identities. Reject additional predicates and redirects.
    query = parse_qs(urlsplit(url).query,keep_blank_values=True)
    clauses = query.get('whereclause',[])
    found = re.match(r'ses_no=(\d+) ',clauses[0]) if len(clauses)==1 else None
    if not found or set(query)!={'whereclause'}:
        raise ValueError('index_layout_changed')
    session = int(found[1])
    expected = parse_qs(urlsplit(rs_query(session,since,until)).query)
    if query != expected:
        raise ValueError('index_layout_changed')
    if not payload:
        return [('empty',url,'','','')]
    rows=[]; identities={}; links=set()
    for item in payload:
        if not isinstance(item,dict):
            raise ValueError('index_layout_changed')
        no=item.get('qno'); ident=item.get('qslno')
        typ=str(item.get('qtype') or '').strip()
        stamp=day(item.get('ans_date',''),'%d.%m.%Y')
        adate=item.get('adate')
        title=item.get('qtitle')
        if (type(no) not in (int,float) or not 1<=no<=99999 or int(no)!=no
            or type(ident) is not int or ident<=0 or typ not in ('STARRED','UNSTARRED')
            or item.get('ses_no')!=session or not stamp or not since<=stamp<=until
            or not isinstance(adate,str) or adate!=stamp+'T00:00:00'
            or not isinstance(title,str) or not title.strip()):
            raise ValueError('index_layout_changed')
        no=int(no)
        # Retain every indexed question regardless of relevance or ministry.
        # A repeated identical identity can represent multiple co-sponsors;
        # the official answer PDF preserves their full names.
        link=item.get('files') or ''
        if not isinstance(link,str):
            raise ValueError('index_layout_changed')
        identity=(no,typ,stamp,link,title)
        if ident in identities:
            if identities[ident]!=identity:
                raise ValueError('index_layout_changed')
            continue
        identities[ident]=identity
        label=f"Rajya Sabha · {typ} {no} · {' '.join(title.split())}"
        parts=urlsplit(link)
        expected_prefix='AS' if typ=='STARRED' else 'AU'
        match=re.fullmatch(r'/getFile/annex/'+str(session)+r'/'+expected_prefix+r'(\d+)_[A-Za-z0-9_.-]+\.pdf',parts.path)
        if (parts.scheme=='https' and parts.netloc=='sansad.in' and not parts.fragment
            and match and int(match[1])==no and parse_qs(parts.query)=={'source':['pqars']}
            and parts.query=='source=pqars'):
            if link in links:
                raise ValueError('index_layout_changed')
            links.add(link)
            rows.append(('doc',link,label,stamp,''))
        else:
            # Known indexed question without a validated source document. Do
            # not manufacture a PDF URL or mislabel the known date as unknown.
            rows.append(('missing',url+'#question-'+str(ident),label,stamp,''))
    return rows


def mcst_listing(url,soup,since):
    if url.split('?',1)[0] != MCST:
        return None
    rows=[]; dates=[]; links=set()
    for tr in soup.select('tr'):
        field=tr.select_one('td[aria-label="게시일"]')
        if not field:continue
        a=tr.select_one('td[aria-label="제목"] a[href]')
        stamp=day(field.get_text(strip=True),'%Y.%m.%d.')
        if not a or not stamp:raise ValueError('index_layout_changed')
        link=urljoin(url,a['href']); parts=urlsplit(link)
        if (parts.hostname!='www.mcst.go.kr' or parts.path!='/site/s_notice/press/pressView.jsp'
            or not re.fullmatch(r'pSeq=\d+',parts.query) or link in links):
            raise ValueError('index_layout_changed')
        links.add(link);dates.append(stamp)
        rows.append(('doc',link,a.get_text(' ',strip=True),stamp,''))
    if not rows or dates!=sorted(dates,reverse=True):
        raise ValueError('index_layout_changed')
    page=int(parse_qs(urlsplit(url).query).get('pCurrentPage',['1'])[0])
    if not since or dates[-1]>=since:
        for a in soup.select('a.page-link[href]'):
            dest=urljoin(url,a['href'])
            if dest==MCST+'?pCurrentPage='+str(page+1):
                rows.append(('page',dest,'','',''));break
    return rows


def mcst_detail(url,soup):
    p=urlsplit(url)
    if p.hostname!='www.mcst.go.kr' or p.path!='/site/s_notice/press/pressView.jsp':
        return None
    heading=soup.select_one('h3.view_title')
    board=soup.select_one('dl.board')
    if not heading or not board:raise ValueError('index_layout_changed')
    fields={dt.get_text(' ',strip=True):dt.find_next_sibling('dd') for dt in board.select('dt')}
    stamp=day(fields['게시일'].get_text(strip=True),'%Y.%m.%d.') if fields.get('게시일') else ''
    if not stamp:raise ValueError('index_layout_changed')
    title=heading.get_text(' ',strip=True)
    rows=[]
    for a in board.select('.pdf_down + .add_file_wrapbtn a[onclick]'):
        m=re.fullmatch(r"file_download\('([^']+)',\s*'([^']+)',\s*'([^']+)'\);return false;",a['onclick'])
        if not m:continue
        name,saved,menu=m.groups()
        decoded=unquote_plus(name)
        if (not re.fullmatch(r'[A-Za-z0-9.+_%()\-]+',name) or len(decoded)>500
             or not decoded.lower().endswith('.pdf') or any(c in decoded for c in '/\\?#&')
             or any(unicodedata.category(c).startswith('C') for c in decoded)
             or not re.fullmatch(r'[0-9]+_PRESS[0-9]+\.pdf',saved)
             or menu!='0302000000'):
            raise ValueError('index_layout_changed')
        # Exact public link format in the ministry's common_function.js.
        link=MCST_DOWNLOAD+'?pFileName='+name+'&pRealName='+saved+'&pPath='+menu+'&pFlag='
        rows.append(('doc',link,title+' · '+decoded,stamp,''))
    if rows:return rows
    # Do not treat the presentation stub / viewer link as a full release.
    raise ValueError('index_layout_changed')
