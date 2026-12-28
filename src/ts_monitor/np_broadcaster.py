"""Public, date-scoped Radio Nepal publication API (Nepali and English).

The issuer's own WordPress archive returns complete rendered public article
content and explicit pagination headers. This is a supplementary discovery
channel, not authority for enactment or legal effect. No topic filter,
authentication, private posts or individual user data.
"""
import json
import re
from datetime import date, datetime, timedelta
from urllib.parse import parse_qs, urlencode, urljoin, urlsplit

from bs4 import BeautifulSoup

ROOT='https://radionepalonline.com'
API_PATHS=('/wp-json/wp/v2/posts','/en/wp-json/wp/v2/posts')
FIELDS='id,date,link,title,content,status'
PAGE_SIZE=100


def key(url):
    p=urlsplit(url)
    if p.scheme!='https' or p.netloc!='radionepalonline.com' or p.path not in API_PATHS or p.fragment:
        return None
    q=parse_qs(p.query,keep_blank_values=True)
    expected={'after','before','per_page','page','orderby','order','status','_fields'}
    if set(q)!=expected or any(len(v)!=1 for v in q.values()):
        return None
    q={k:v[0] for k,v in q.items()}
    stamp=q['after'][:10]
    try:
        if date.fromisoformat(stamp).isoformat()!=stamp:return None
        page=int(q['page'])
    except ValueError:return None
    if (q['after']!=stamp+'T00:00:00' or q['before']!=stamp+'T23:59:59'
        or q['per_page']!=str(PAGE_SIZE) or q['page']!=str(page) or page<1
        or q['orderby']!='id' or q['order']!='asc' or q['status']!='publish'
        or q['_fields']!=FIELDS):
        return None
    return p.path,stamp,page


def page_url(path,stamp,page=1):
    return ROOT+path+'?'+urlencode({'after':stamp+'T00:00:00','before':stamp+'T23:59:59',
        'per_page':PAGE_SIZE,'page':page,'orderby':'id','order':'asc','status':'publish','_fields':FIELDS})


def windows(url,since,until):
    if url not in {ROOT+p for p in API_PATHS}:return None
    path=urlsplit(url).path
    start,end=map(date.fromisoformat,(since,until))
    return [page_url(path,(end-timedelta(days=i)).isoformat()) for i in range((end-start).days+1)]


def envelope(url,raw,headers):
    """Only for validated date-scoped requests; preserve total headers so a
    short/empty page cannot silently certify a partial or ignored query."""
    if key(url) is None:raise ValueError('index_layout_changed')
    totals=[headers.get(x,'') for x in ('X-WP-Total','X-WP-TotalPages')]
    if not all(isinstance(n,str) and re.fullmatch(r'\d+',n) for n in totals):
        raise ValueError('index_layout_changed')
    data=json.loads(raw)
    return json.dumps({'total':int(totals[0]),'pages':int(totals[1]),'posts':data},
                      ensure_ascii=False).encode()


def content_rows(url,data):
    args=key(url)
    if args is None:
        if urlsplit(url).hostname=='radionepalonline.com' and urlsplit(url).path in API_PATHS:
            raise ValueError('index_layout_changed')
        return None
    path,stamp,page=args
    doc=json.loads(data)
    if not isinstance(doc,dict):raise ValueError('index_layout_changed')
    total,pages,posts=(doc.get(k) for k in ('total','pages','posts'))
    if (type(total) is not int or type(pages) is not int or total<0 or pages!=(total+PAGE_SIZE-1)//PAGE_SIZE
        or not isinstance(posts,list) or (page>max(1,pages))
        or len(posts)!=min(PAGE_SIZE,max(0,total-(page-1)*PAGE_SIZE))):
        raise ValueError('index_layout_changed')
    if not total:return [('empty',url,'','','')]
    rows=[]; previous=0
    prefix='/en/' if path.startswith('/en/') else '/'
    for value in posts:
        if not isinstance(value,dict):raise ValueError('index_layout_changed')
        ident=value.get('id'); when=value.get('date'); link=value.get('link')
        title=value.get('title'); content=value.get('content')
        if (type(ident) is not int or ident<=previous or not isinstance(when,str)
            or not re.fullmatch(r'\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d',when) or when[:10]!=stamp
            or not isinstance(link,str) or link!=ROOT+prefix+stamp.replace('-','/')+'/'+str(ident)+'.html'
            or value.get('status')!='publish' or not isinstance(title,dict) or not isinstance(title.get('rendered'),str)
            or not isinstance(content,dict) or content.get('protected') is not False
            or not isinstance(content.get('rendered'),str)):
            raise ValueError('index_layout_changed')
        datetime.fromisoformat(when)
        previous=ident
        heading=BeautifulSoup(title['rendered'],'html.parser').get_text(' ',strip=True)
        soup=BeautifulSoup(content['rendered'],'html.parser')
        for tag in soup.select('script,style,noscript'):tag.decompose()
        body=soup.get_text('\n',strip=True)
        if not heading:raise ValueError('index_layout_changed')
        if body:
            rows.append(('body',link,heading,when,body))
        else:
            rows.append(('scope_gap',link+'#text-unavailable',heading+' · article text unavailable (may be audio/video)',when,''))
        seen=set()
        for a in soup.select('a[href]'):
            dest=urlsplit(urljoin(link,a['href']))
            if (dest.scheme=='https' and dest.netloc=='radionepalonline.com'
                and re.match(r'^/(?:en/)?wp-content/uploads/',dest.path)
                and dest.path.lower().endswith('.pdf')):
                pdf=dest._replace(fragment='').geturl()
                if pdf not in seen:
                    seen.add(pdf)
                    rows.append(('doc',pdf,heading+' · linked source PDF',when,''))
    if page<pages:rows.append(('page',page_url(path,stamp,page+1),'','',''))
    return rows
