"""Public DSpace REST API of the Parliament of India digital library.

The collection contains Lok Sabha committee reports (including reports laid in
both chambers), not a census of Rajya Sabha committee hearings. Sort by actual
issue date; accession timestamps do not establish a new policy development.
Documentation: https://github.com/DSpace/RestContract/blob/main/search-endpoint.md
"""
import json
import re
from datetime import date
from urllib.parse import parse_qs, urlencode, urlsplit

BASE = 'https://elibrary.sansad.in/server/api'
COLLECTION = '571cd23f-4973-410f-a639-dabb4cbd805b'
SEARCH = BASE + '/discover/search/objects'
SEED = SEARCH + '?scope=' + COLLECTION
UUID = r'[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}'


def is_source(url):
    return url == SEED


def windows(url, since, until):
    if not is_source(url):
        return None
    a, b = date.fromisoformat(since), date.fromisoformat(until)
    if b < a:
        raise ValueError('invalid_date_window')
    # The publisher sorts by issued date. Use finite year filters when
    # backtracking, not accession dates or the unsupported exact-date facet.
    params = {'scope': COLLECTION, 'dsoType': 'item', 'sort': 'dc.date.issued,DESC','size': 10, 'page': 0}
    if (b-a).days > 8:
        return [SEARCH+'?'+urlencode(dict(params, **{'f.dateIssued': f'{y},equals'})) for y in range(b.year, a.year-1, -1)]
    return [SEARCH+'?'+urlencode(params)]


def link(expected, actual):
    if actual != expected:
        raise ValueError('index_layout_changed')
    return actual


def exact_id(value):
    if not isinstance(value,str) or not re.fullmatch(UUID,value):
        raise ValueError('index_layout_changed')
    return value


def stamp(meta):
    dates = meta.get('dc.date.issued') or []
    vals = {d.get('value') for d in dates if isinstance(d,dict)}
    if len(vals)!=1:
        return ''
    value=next(iter(vals))
    if not isinstance(value,str) or not re.fullmatch(r'\d{4}-\d{2}-\d{2}',value):
        return ''
    try:
        return date.fromisoformat(value).isoformat()
    except ValueError:
        return ''


def response(url, data, since=None, until=None, listing_title='', listing_published='', extract=None):
    p=urlsplit(url)
    if p.scheme!='https' or p.hostname!='elibrary.sansad.in' or p.port is not None:
        return None
    if p.path == '/server/api/discover/search/objects':
        q=parse_qs(p.query)
        if q.get('scope')!=[COLLECTION] or q.get('sort')!=['dc.date.issued,DESC']:
            return None
        obj=json.loads(data)
        page=obj['_embedded']['searchResult']['page']
        rows=obj['_embedded']['searchResult'].get('_embedded',{}).get('objects',[])
        requested_page=int(q.get('page',['0'])[0])
        if page.get('number')!=requested_page or page.get('size')!=int(q.get('size',['10'])[0]) or not isinstance(rows,list):
            raise ValueError('index_layout_changed')
        total=page.get('totalElements'); pages=page.get('totalPages')
        if type(total)!=int or type(pages)!=int or len(rows)>page['size'] or (not rows and total>requested_page*page['size']):
            raise ValueError('index_layout_changed')
        result=[]; seen=set(); days=[]
        for row in rows:
            item=row['_embedded']['indexableObject']
            key=exact_id(item.get('uuid'))
            if key in seen or item.get('withdrawn') or item.get('discoverable') is False:
                raise ValueError('index_layout_changed')
            seen.add(key)
            canonical=BASE+'/core/items/'+key
            link(canonical,row['_links']['indexableObject']['href'])
            title=str(item.get('name') or '').strip()
            if not title:
                raise ValueError('index_layout_changed')
            day=stamp(item.get('metadata',{}))
            if not day:
                result.append(('undated',canonical,title,'',''))
                continue
            days.append(day)
            result.append(('metadata',canonical,title,day,''))
            if (not since or day>=since) and (not until or day<=until):
                bundles=link(canonical+'/bundles',item['_links']['bundles']['href'])
                result.append(('doc',bundles,title,day,''))
        if days!=sorted(days,reverse=True):
            raise ValueError('index_layout_changed')
        # Stop only once the complete sorted page is older than the window.
        if requested_page+1<pages and (len(days)!=len(rows) or not days or not since or max(days)>=since):
            params={k:v[0] for k,v in q.items()}
            params['page']=requested_page+1
            result.append(('page',SEARCH+'?'+urlencode(params),'','',''))
        if not result:
            return [('scope_gap',url,'No publisher committee items returned; archive completeness not certified.',since or '','')]
        return result
    m=re.fullmatch(r'/server/api/core/items/('+UUID+r')/bundles',p.path)
    n=re.fullmatch(r'/server/api/core/bundles/('+UUID+r')/bitstreams',p.path)
    f=re.fullmatch(r'/server/api/core/bitstreams/('+UUID+r')/content',p.path)
    if not (m or n or f):
        return None
    if not listing_title or not listing_published:
        raise ValueError('missing_publication_date')
    if f:
        if not data.startswith(b'%PDF'):
            raise ValueError('unreadable_page')
        if extract is None:
            from .official_records import pdf_text
            extract=lambda blob:pdf_text(blob,'in')
        body=extract(data)
        if len(body.strip())<50:
            raise ValueError('unreadable_page')
        return [('body',url,listing_title,listing_published,body)]
    obj=json.loads(data); page=obj.get('page',{})
    rows=obj.get('_embedded',{}).get('bundles' if m else 'bitstreams',[])
    # Do not silently omit extra pages of a bundle. Flag unexpected layouts.
    if not isinstance(rows,list) or page.get('totalPages',0)>1 or page.get('totalElements')!=len(rows):
        raise ValueError('index_layout_changed')
    out=[]
    for row in rows:
        key=exact_id(row.get('uuid'))
        if m and row.get('name')=='ORIGINAL':
            target=link(BASE+'/core/bundles/'+key+'/bitstreams',row['_links']['bitstreams']['href'])
            out.append(('doc',target,listing_title,listing_published,''))
        elif n and row.get('bundleName')=='ORIGINAL' and str(row.get('name','')).lower().endswith('.pdf'):
            target=link(BASE+'/core/bitstreams/'+key+'/content',row['_links']['content']['href'])
            out.append(('doc',target,listing_title,listing_published,''))
    return out or [('scope_gap',url,'Publisher original PDF unavailable: '+listing_title,listing_published,'')]
