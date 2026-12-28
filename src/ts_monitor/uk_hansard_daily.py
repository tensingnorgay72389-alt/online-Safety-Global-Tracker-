"""Public Hansard API complete daily reports and separate committee-PDF census.

Open API /swagger/docs/v1 documents calendar, pdfsforday and pdfs/pdf;
the ordinary browser PDF route can deny direct access, while the API
returns the actual official bytes in a typed public JSON representation.
"""
import base64
import binascii
import json
import re
from datetime import date
from urllib.parse import parse_qs,urlencode,urlsplit
BASE='https://hansard-api.parliament.uk'
CAL=BASE+'/overview/calendar.json'
PDFS=BASE+'/overview/pdfsforday.json'
PDF=BASE+'/pdfs/pdf.json'
HOUSES={'Commons','Lords'}
GUID=re.compile(r'[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}')
def stamp(raw):
    if not isinstance(raw,str) or not re.fullmatch(r'\d{4}-\d{2}-\d{2}(?:T00:00:00)?',raw):
        raise ValueError('index_layout_changed')
    return date.fromisoformat(raw[:10]).isoformat()
def query(url):
    p=urlsplit(url)
    if p.scheme!='https' or p.hostname!='hansard-api.parliament.uk' or p.path not in ('/overview/calendar.json','/overview/pdfsforday.json','/pdfs/pdf.json'):
        return None
    q=parse_qs(p.query)
    house=q.get('house',[''])[0]
    if house not in HOUSES:raise ValueError('index_layout_changed')
    return p.path,q,house
def is_source(url):
    return url in (CAL+'?house=Commons',CAL+'?house=Lords')
def windows(url,since,until):
    if not is_source(url):return None
    house=query(url)[2];cursor=date.fromisoformat(since).replace(day=1);end=date.fromisoformat(until)
    out=[]
    while cursor<=end:
        out.append(CAL+'?'+urlencode(dict(year=cursor.year,month=cursor.month,house=house)))
        cursor=date(cursor.year+(cursor.month==12),1 if cursor.month==12 else cursor.month+1,1)
    return out
def pdf_url(day,house,section=''):
    q=dict(date=day,house=house)
    if section:q['sectionExternalId']=section
    return PDF+'?'+urlencode(q)
def applicable(url):
    return query(url) is not None
def response(url,data,since=None,until=None,extract=None):
    v=query(url)
    if v is None:return None
    path,q,house=v;j=json.loads(data)
    if path=='/overview/calendar.json':
        if not isinstance(j,list):raise ValueError('index_layout_changed')
        year=int(q['year'][0]);month=int(q['month'][0])
        out=[];seen=set()
        for r in j:
            day=stamp(r.get('ItemDate'))
            if r.get('House')!=house or day[:7]!=f'{year:04}-{month:02}' or day in seen:raise ValueError('index_layout_changed')
            seen.add(day)
            ref=PDFS+'?'+urlencode(dict(date=day,house=house))
            out.append(('metadata',ref,house+' publisher calendar sitting',day,''))
            if (not since or since<=day) and (not until or day<=until):
                out.append(('doc',ref,house+' daily and distinct committee PDF index',day,''))
        if not out:
            # An empty publisher calendar is not proof no sitting/activity.
            return [('scope_gap',url,house+' no published calendar entries; independent sitting confirmation needed',since or '', '')]
        return out
    day=stamp(q['date'][0])
    if path=='/overview/pdfsforday.json':
        if not isinstance(j,list):raise ValueError('index_layout_changed')
        out=[];seen=set();whole=0
        for r in j:
            if r.get('House')!=house or stamp(r.get('SittingDate'))!=day:raise ValueError('publication_date_conflict')
            section=r.get('SectionExternalId') or '';separate=r.get('IsDebateSectionPdf')
            if type(separate) is not bool or (separate and not GUID.fullmatch(section)) or (not separate and section) or section in seen:raise ValueError('index_layout_changed')
            seen.add(section);whole+=not separate
            size=r.get('PdfSize')
            if not isinstance(size,(int,float)) or size<=0:raise ValueError('index_layout_changed')
            title=(r.get('Title') or 'Whole-day official report')
            link=pdf_url(day,house,section)
            out.append(('doc',link,house+' · '+title,day,''))
        if whole!=1:out.append(('scope_gap',url,house+' complete daily report missing from PDF index',day,''))
        return out
    if not isinstance(j,dict) or j.get('House')!=house or stamp(j.get('SittingDate'))!=day:raise ValueError('publication_date_conflict')
    section=q.get('sectionExternalId',[''])[0]
    if bool(section)!=j.get('IsDebateSectionPdf') or (section and not GUID.fullmatch(section)):raise ValueError('index_layout_changed')
    try:b=base64.b64decode(j['Data'],validate=True)
    except (KeyError,TypeError,binascii.Error):raise ValueError('unreadable_page') from None
    if not b.startswith(b'%PDF') or len(b)!=int(j.get('Size',0)):raise ValueError('unreadable_page')
    if extract is None:
        from .official_records import pdf_text
        extract=lambda raw:pdf_text(raw,'gb')
    text=extract(b)
    title=house+' · '+(j.get('Title') or 'Whole-day official report')
    return [('body',url,title,day,'[Original official daily/committee PDF]\n'+text)]
