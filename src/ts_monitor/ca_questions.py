"""Canadian House written questions: public activity-window search and responses.

The ordinary GET search page can ignore date filters in its initial markup.
The public UI submits a read-only JSON search using a fresh anonymous cookie
and form token. Pending questions can be returned regardless of date, so only
explicit asked/answered/withdrawn dates qualify. Expected reply date is never
a publication date. Response preview text is loaded as a public NDJSON stream.
"""
from . import request_budget
from datetime import datetime,date
from http.cookiejar import CookieJar
import json
import re
from urllib.parse import parse_qs,urlencode,urljoin,urlsplit
from urllib.request import Request,build_opener,HTTPCookieProcessor
from bs4 import BeautifulSoup

ROOT='https://www.ourcommons.ca/written-questions/'
INDEX=ROOT+'questions'
QUESTION=re.compile(r'^/written-questions/\d+-\d+/q-\d+$')
RESPONSE=re.compile(r'^/written-questions/(\d+-\d+)/q-(\d+)/(\d+)$')
AGENT={'User-Agent':'OnlineSafetyPolicyMonitor/1.0 (weekly research)'}


def day(value):
    try:return datetime.strptime(value.strip(),'%B %d, %Y').date().isoformat()
    except (AttributeError,ValueError):return ''


def windows(url,since,until):
    if url==INDEX:
        return [INDEX+'?'+urlencode(dict(activityFrom=since,activityTo=until,page=1))]
    return None


def key(url):
    p=urlsplit(url)
    if p.scheme!='https' or p.hostname!='www.ourcommons.ca' or p.path!='/written-questions/questions':
        return None
    q=parse_qs(p.query)
    if set(q)!={'activityFrom','activityTo','page'} or any(len(x)!=1 for x in q.values()):return None
    try:
        lo=date.fromisoformat(q['activityFrom'][0]);hi=date.fromisoformat(q['activityTo'][0]);page=int(q['page'][0])
        if hi<lo or (hi-lo).days>31 or page<1 or page>10000:return None
    except ValueError:return None
    return lo.isoformat(),hi.isoformat(),page


def read(op,url,headers=None,data=None):
    with op.open(Request(url,headers={**AGENT,**(headers or {})},data=data),timeout=request_budget.timeout(20)) as r:
        if r.headers.get('X-Sections-Missing-Html'):
            try:missing=json.loads(r.headers['X-Sections-Missing-Html'])
            except ValueError:raise ValueError('partial_question_answer') from None
            if missing:raise ValueError('partial_question_answer')
        body=r.read(24_000_001)
        if len(body)>24_000_000:raise ValueError('large_file')
        if urlsplit(r.geturl()).hostname!='www.ourcommons.ca':raise ValueError('interstitial')
        return body,r.headers.get_content_type()


def token(soup):
    field=soup.select_one('meta[name=request-verification-token]')
    if not field or not field.get('content'):raise ValueError('index_layout_changed')
    return field['content']


def special_fetch(url):
    window=key(url);p=urlsplit(url)
    match=RESPONSE.fullmatch(p.path) if p.scheme=='https' and p.hostname=='www.ourcommons.ca' and not p.query else None
    if not window and not match:return None
    op=build_opener(HTTPCookieProcessor(CookieJar()))
    if window:
        bootstrap,_=read(op,INDEX)
        soup=BeautifulSoup(bootstrap,'html.parser')
        session=soup.select_one('input[name=parlsession]')
        if not session or not re.fullmatch(r'\d+-\d+',session.get('value','')):raise ValueError('index_layout_changed')
        payload=dict(parlsession=session['value'],status='all',askedby='',fromdate=window[0],todate=window[1],
                     responsefrom='',politicalaff='',advancedview='',sortby='most-recent',view='tile',page=window[2])
        data,_=read(op,ROOT+'search-results',{'Content-Type':'application/json','RequestVerificationToken':token(soup),'Referer':INDEX},json.dumps(payload).encode())
        return url,data,'text/html'
    bootstrap,_=read(op,url)
    soup=BeautifulSoup(bootstrap,'html.parser')
    stream,_=read(op,url+'/ajax/file-content?section=&showQuestion=true',{'RequestVerificationToken':token(soup),'Referer':url})
    fragments=[];keys=set()
    for line in stream.splitlines():
        if not line.strip():continue
        row=json.loads(line)
        k=row.get('key');html=row.get('content')
        if not isinstance(k,str) or not isinstance(html,str) or k in keys or not re.fullmatch(r'[a-zA-Z0-9_.-]+',k):
            raise ValueError('partial_question_answer')
        keys.add(k)
        frag=BeautifulSoup(html,'html.parser')
        if frag.select_one('.lazy-fragment,[data-fragment-key],[data-fragment-url]'):
            raise ValueError('partial_question_answer')
        fragments.append((k,frag))
    if not fragments or fragments[0][0]!='main':raise ValueError('partial_question_answer')
    main=fragments[0][1]
    field=main.select_one('#tabled-date')
    stamp=day(field.get_text(' ',strip=True)) if field else ''
    if not stamp or not re.search(r'\bQ-'+match[2]+r'\b',main.get_text(' ',strip=True)):
        raise ValueError('partial_question_answer')
    # Retain only the published question, answer, and tables, not page app state.
    body='\n\n'.join('['+k+']\n'+f.get_text('\n',strip=True) for k,f in fragments)
    if len(body)<150 or not main.select_one('.response:not(.coverpage)'):
        raise ValueError('partial_question_answer')
    data=json.dumps(dict(title='House of Commons · Q-'+match[2]+' · tabled response',date=stamp,text=body)).encode()
    return url,data,'application/json'


def label_fields(container):
    out={}
    for n in container.select('.label'):
        v=n.find_next_sibling(class_='value')
        if v:out[n.get_text(' ',strip=True)]=v.get_text(' ',strip=True)
    return out


def listing(url,soup):
    window=key(url)
    if window is None:return None
    lo,hi,page=window
    cards=soup.select('a.question-tile-container[href]')
    counter=soup.select_one('.search-results-bar .count-message [aria-hidden=true]')
    bar=soup.select_one('.search-results-bar')
    if not cards:
        if bar and bar.get('data-has-results')=='false' and 'no results' in soup.get_text(' ',strip=True).lower():return [('empty',url,'','','')]
        raise ValueError('index_layout_changed')
    m=re.fullmatch(r'Results ([\d,]+)-([\d,]+) of ([\d,]+)',counter.get_text(' ',strip=True) if counter else '')
    if not m:raise ValueError('index_layout_changed')
    start,end,total=(int(x.replace(',','')) for x in m.groups())
    if start!=(page-1)*20+1 or end!=min(page*20,total) or len(cards)!=end-start+1:raise ValueError('index_layout_changed')
    rows=[];seen=set()
    for c in cards:
        link=urljoin(url,c['href']);p=urlsplit(link)
        if p.hostname!='www.ourcommons.ca' or not QUESTION.fullmatch(p.path) or link in seen:raise ValueError('index_layout_changed')
        seen.add(link);fields=label_fields(c)
        asked=day(fields.get('Date asked',''))
        if not asked:raise ValueError('index_layout_changed')
        changes=[asked]
        for k in ('Answered','Withdrawn'):
            if k in fields:
                d=day(fields[k])
                if not d:raise ValueError('index_layout_changed')
                changes.append(d)
        selected=[x for x in changes if lo<=x<=hi]
        if selected:
            title=c.select_one('.question-text')
            rows.append(('doc',link,title.get_text(' ',strip=True) if title else p.path,max(selected),''))
    if end<total:
        next_url=INDEX+'?'+urlencode(dict(activityFrom=lo,activityTo=hi,page=page+1))
        rows.append(('page',next_url,'','',''))
    elif not rows:
        rows.append(('empty',url,'','',''))
    return rows


def detail(url,soup):
    p=urlsplit(url)
    if p.hostname!='www.ourcommons.ca' or not QUESTION.fullmatch(p.path):return None
    fields=label_fields(soup)
    stamp=day(fields.get('Date asked',''))
    text=soup.select_one('.question-text .text')
    if not stamp or not text:raise ValueError('index_layout_changed')
    for ellipsis in text.select('.ellipsis'):ellipsis.decompose()
    question=text.get_text('',strip=False).strip()
    title='House of Commons · '+p.path.split('/')[-1].upper()
    body='Asked by '+fields.get('Asked by','')+'\nQuestion\n'+question
    rows=[('body',url,title+' · question',stamp,body)]
    if fields.get('Withdrawn'):
        d=day(fields['Withdrawn'])
        if not d:raise ValueError('index_layout_changed')
        rows.append(('body',url,title+' · withdrawn',d,body+'\nWithdrawn on '+d))
    tabs=soup.select('#response-tabs button[data-government-response-id]')
    for tab in tabs:
        id=tab['data-government-response-id'];field=tab.select_one('.response-date')
        d=day(field.get_text(' ',strip=True)) if field else ''
        if not re.fullmatch(r'\d+',id) or not d:raise ValueError('partial_question_answer')
        rows.append(('doc',url.rstrip('/')+'/'+id,title+' · government response',d,''))
    if fields.get('Answered') and not tabs:raise ValueError('partial_question_answer')
    return rows


def response(url,data):
    p=urlsplit(url)
    if p.hostname!='www.ourcommons.ca' or not RESPONSE.fullmatch(p.path):return None
    row=json.loads(data)
    if set(row)!={'title','date','text'} or not row['text'] or not row['date']:
        raise ValueError('partial_question_answer')
    return [('body',url,row['title'],row['date'],row['text'])]
