"""Date-aware public executive press and speech archives; no paid discovery.

An index is not a full-body retrieval or completeness certificate. The PMO
recent list is explicitly bounded; no unadvertised month POST is attempted.
"""
from datetime import date, datetime, timezone, timedelta
import json
import re
from urllib.parse import urlsplit, urljoin

PK = 'https://www.pmo.gov.pk/press_releases.php'
PID = 'https://pid.gov.pk/site/press/'
ID = 'https://setkab.go.id'
ID_ARCHIVE = re.compile(r'/en/category/(news|speech-transcript)(?:/page/(\d+))?/?')
ID_SLUG = re.compile(r'/en/[a-z0-9][a-z0-9-]*/?')
PK_DETAIL = re.compile(r'pr_id=\d+')
MONTHS = 'januari februari maret april mei juni juli agustus september oktober november desember'.split()
EN = 'january february march april may june july august september october november december'.split()


def txt(node):
    return node.get_text(' ', strip=True) if node else ''


def day(value):
    value=' '.join(value.split()).casefold()
    m=re.fullmatch(r'(\d{1,2}) ([a-z]+) (\d{4})',value)
    if m:
        d,mo,y=m.groups()
    else:
        m=re.fullmatch(r'([a-z]+) (\d{1,2}), (\d{4})',value)
        if not m:return ''
        mo,d,y=m.groups()
    try:
        months=MONTHS if mo in MONTHS else EN
        return date(int(y),months.index(mo)+1,int(d)).isoformat()
    except ValueError:return ''


def _pk_link(url):
    p=urlsplit(url)
    return p.scheme=='https' and p.hostname in ('www.pmo.gov.pk','pmo.gov.pk') and p.path=='/press_release_detailes.php' and PK_DETAIL.fullmatch(p.query) and not p.fragment


def pk_listing(url,soup,since,until):
    records=[];seen=set()
    for tr in soup.select('tr'):
        cells=tr.find_all('td',recursive=False)
        if len(cells)!=2:continue
        a=cells[1].select_one('a[href]')
        target=urljoin(url,a['href']) if a else ''
        if not _pk_link(target):continue
        stamp=day(txt(cells[0]));title=txt(a)
        if not stamp or not title:raise ValueError('index_layout_changed')
        key=urlsplit(target).query
        if key in seen:raise ValueError('duplicate_index_record')
        seen.add(key);records.append(('doc',target,title,stamp,''))
    if not records:raise ValueError('index_layout_changed')
    dates=[r[3] for r in records]
    if dates!=sorted(dates,reverse=True):raise ValueError('index_layout_changed')
    # The capped recent list cannot establish any interval outside its dated span.
    if since and min(dates)>=since:
        records.append(('scope_gap',url+'#older-boundary','PMO recent list starts '+min(dates)+'; month/archive coverage unresolved',since,''))
    if until and max(dates)<until:
        records.append(('scope_gap',url+'#newer-boundary','PMO latest listed publication '+max(dates)+'; publication lag/no releases not independently verified',until,''))
    return records


def _id_link(url):
    p=urlsplit(url)
    return p.scheme=='https' and p.hostname=='setkab.go.id' and ID_SLUG.fullmatch(p.path) and not p.query and not p.fragment


def id_listing(url,soup,since,until):
    p=urlsplit(url);m=ID_ARCHIVE.fullmatch(p.path);category,num=m.groups();num=int(num or 1)
    records=[];seen=set()
    for card in soup.select('.indeks_left article.card_search, .indeks_left article.card_peraturan2'):
        a=card.select_one('a:has(h2)[href]');date_node=card.select_one('.text .date')
        if not date_node:date_node=card.select_one('.info.fl')
        value=txt(date_node)
        stamp=day(re.sub(r'^Date\s*','',value,flags=re.I));title=txt(a.select_one('h2')) if a else ''
        target=urljoin(url,a['href']) if a else ''
        if not _id_link(target) or not title or not stamp:raise ValueError('index_layout_changed')
        if target in seen:raise ValueError('duplicate_index_record')
        seen.add(target);records.append(('doc',target,title,stamp,''))
    if not records:raise ValueError('index_layout_changed')
    dates=[r[3] for r in records]
    if dates!=sorted(dates,reverse=True):raise ValueError('index_layout_changed')
    if num==1 and until and max(dates)<until:
        records.append(('scope_gap',url+'#newer-boundary','Latest '+category+' publication '+max(dates)+'; publication lag/no releases not independently verified',until,''))
    # Entire boundary day must be traversed if more records share that date.
    if not since or min(dates)>=since:
        nxt=soup.select_one('link[rel=next][href]');nav=soup.select_one('a.next.page-numbers[href]')
        if nxt or nav:
            expected=f'{ID}/en/category/{category}/page/{num+1}/'
            if any(urljoin(url,x['href'])!=expected for x in (nxt,nav) if x):raise ValueError('index_layout_changed')
            records.append(('page',expected,'','',''))
        elif since and min(dates)>since:
            records.append(('scope_gap',url+'#older-boundary','Archive exhausted before requested lower bound',since,''))
    return records


def id_detail(url,soup,listing_date):
    canonical=soup.select_one('link[rel=canonical][href]')
    if not canonical or not _id_link(canonical['href']) or canonical['href'].rstrip('/')!=url.rstrip('/'):raise ValueError('index_layout_changed')
    article=soup.select_one('.container_detail article .detail')
    title=txt(article.select_one('.detail_title h1')) if article else ''
    body=article.select_one('.detail_text .reading_text') if article else None
    dates=[]
    for meta in article.select('.detail_title .info.fl') if article else []:
        for span in meta.select('span'):
            if txt(span).casefold()=='date':dates.append(day(str(span.next_sibling or '')))
    graph=soup.select_one('script.yoast-schema-graph')
    try:
        schema=[o for o in json.loads(graph.string)['@graph'] if o.get('@type')=='NewsArticle']
        if len(schema)!=1:raise ValueError()
        obj=schema[0];stamp=datetime.fromisoformat(obj['datePublished'].replace('Z','+00:00'))
        if stamp.tzinfo is None or obj['mainEntityOfPage']['@id']!=canonical['href']:raise ValueError()
        stamp=stamp.astimezone(timezone(timedelta(hours=7))).date().isoformat()
    except (TypeError,AttributeError,KeyError,ValueError):raise ValueError('index_layout_changed') from None
    if len(dates)!=1 or not dates[0] or dates[0]!=stamp or (listing_date and listing_date!=stamp):raise ValueError('publication_date_conflict')
    if not title or not body:raise ValueError('index_layout_changed')
    for tag in body.select('.detail_tag,script,style,noscript,iframe'):tag.decompose()
    content=body.get_text('\n',strip=True)
    if len(content)<60:raise ValueError('empty_or_unparsed')
    return [('body',canonical['href'],title,stamp,content)]


def parse(url,soup,detail,since,until,listing_date='',listing_title=''):
    p=urlsplit(url)
    if p.scheme!='https':return None
    if p.hostname in ('www.pmo.gov.pk','pmo.gov.pk'):
        if p.path=='/press_releases.php' and not p.query:return pk_listing(url,soup,since,until)
        if detail and _pk_link(url):return pk_detail(url,soup,listing_date,listing_title)
    if p.hostname in ('pid.gov.pk','www.pid.gov.pk'):
        if p.path.rstrip('/')=='/site/press' and not p.query:return pid_listing(url,soup,since,until)
        if _pid_link(url):return pid_detail(url,soup,since,until,listing_date,listing_title)
    if p.hostname=='www.pm.gov.au':
        if p.path=='/media':return au_listing(url,soup,since,until)
        if detail and _au_link(url):return au_detail(url,soup,listing_date)
    if p.hostname=='setkab.go.id':
        if ID_ARCHIVE.fullmatch(p.path) and not p.query:return id_listing(url,soup,since,until)
        if detail and _id_link(url):return id_detail(url,soup,listing_date)
    return None


def pk_detail(url,soup,listing_date,listing_title):
    title=txt(soup.select_one('#right-content-header #right-header-title p#right-header-text'))
    stamp=day(txt(soup.select_one('#right-header-datetime')))
    body=soup.select_one('#right-content-body')
    if not title or not stamp or not body:raise ValueError('index_layout_changed')
    if listing_date and listing_date!=stamp:raise ValueError('publication_date_conflict')
    if listing_title and re.sub(r'\W+','',listing_title).casefold()!=re.sub(r'\W+','',title).casefold():raise ValueError('publication_title_conflict')
    for tag in body.select('script,style,noscript,iframe'):tag.decompose()
    lines=[x for x in body.get_text('\n',strip=True).splitlines() if x.strip()]
    if lines and lines[0]==title:lines.pop(0)
    content='\n'.join(lines)
    if len(content)<60:raise ValueError('empty_or_unparsed')
    return [('body',url,title,stamp,content)]


AU = 'https://www.pm.gov.au/media'


def au_date(node):
    from zoneinfo import ZoneInfo
    if not node or not node.has_attr('datetime'):return ''
    printed=day(re.sub(r'^\w+day\s+','',txt(node)))
    try:
        stamp=datetime.fromisoformat(node['datetime'].replace('Z','+00:00'))
        if stamp.tzinfo is None:return ''
        machine=stamp.astimezone(ZoneInfo('Australia/Canberra')).date().isoformat()
    except ValueError:return ''
    return printed if printed==machine else ''


def _au_link(url):
    p=urlsplit(url)
    return p.scheme=='https' and p.hostname=='www.pm.gov.au' and re.fullmatch(r'/media/[a-z0-9][a-z0-9-]*',p.path) and not p.query and not p.fragment


def au_listing(url,soup,since,until):
    p=urlsplit(url)
    if p.query and not re.fullmatch(r'page=\d+',p.query):raise ValueError('index_layout_changed')
    num=int(p.query.split('=')[-1]) if p.query else 0
    records=[];seen=set()
    for card in soup.select('.view-db-media-items .media-item-container'):
        a=card.select_one('.card-title a[href]');stamp=au_date(card.select_one('time[datetime]'))
        link=urljoin(url,a['href']) if a else ''
        if not _au_link(link) or not stamp or not txt(a):raise ValueError('index_layout_changed')
        if link in seen:raise ValueError('duplicate_index_record')
        seen.add(link);records.append(('doc',link,txt(a),stamp,''))
    if not records:raise ValueError('index_layout_changed')
    dates=[r[3] for r in records]
    if dates!=sorted(dates,reverse=True):raise ValueError('index_layout_changed')
    if num==0 and until and max(dates)<until:
        records.append(('scope_gap',url+'#newer-boundary','Latest PM media release '+max(dates)+'; publication lag/no releases not independently verified',until,''))
    if not since or min(dates)>=since:
        nxt=soup.select_one('.pager__item--next a[rel=next][href]')
        if nxt:
            link=urljoin(url,nxt['href']);expected=AU+'?page='+str(num+1)
            if link!=expected:raise ValueError('index_layout_changed')
            records.append(('page',link,'','',''))
        elif since and min(dates)>since:
            records.append(('scope_gap',url+'#older-boundary','Archive exhausted before requested lower bound',since,''))
    return records


def au_detail(url,soup,listing_date):
    canonical=soup.select_one('link[rel=canonical][href]')
    title=txt(soup.select_one('h1.title'));stamp=au_date(soup.select_one('.field--name-field-date time[datetime]'))
    body=soup.select_one('article.node--type-media-item .field--name-body')
    if not canonical or canonical['href']!=url or not title or not body:raise ValueError('index_layout_changed')
    if not stamp or (listing_date and stamp!=listing_date):raise ValueError('publication_date_conflict')
    content=body.get_text('\n',strip=True)
    if len(content)<60:raise ValueError('empty_or_unparsed')
    return [('body',url,title,stamp,content)]


TH_PRD = 'https://thailand.prd.go.th/en/content/category/xml/id/49'


def th_prd_response(url,data,since,until):
    """Public RSS publisher full bodies; never infer unlisted older records."""
    if url!=TH_PRD:return None
    from xml.etree import ElementTree as ET
    from email.utils import parsedate_to_datetime
    from bs4 import BeautifulSoup
    try:root=ET.fromstring(data)
    except ET.ParseError:raise ValueError('index_layout_changed') from None
    channel=root.find('channel')
    if root.tag!='rss' or channel is None:raise ValueError('index_layout_changed')
    rows=[];seen=set();dates=[]
    for item in channel.findall('item'):
        title=(item.findtext('title') or '').strip();link=(item.findtext('link') or '').strip()
        target=urlsplit(link)
        if not title or target.scheme!='https' or target.hostname!='thailand.prd.go.th' or not re.fullmatch(r'/en/content/category/detail/id/49/iid/\d+',target.path) or target.query or target.fragment:raise ValueError('index_layout_changed')
        try:
            dt=parsedate_to_datetime(item.findtext('pubDate') or '')
            if dt.tzinfo is None:raise ValueError()
            stamp=dt.astimezone(timezone(timedelta(hours=7))).date().isoformat()
        except (TypeError,ValueError,OverflowError):raise ValueError('missing_publication_date') from None
        if link in seen:raise ValueError('duplicate_index_record')
        seen.add(link);dates.append(stamp)
        body=BeautifulSoup(item.findtext('description') or '','html.parser')
        for tag in body.select('script,style,noscript,iframe'):tag.decompose()
        content=body.get_text('\n',strip=True)
        if len(content)<60:rows.append(('scope_gap',link+'#rss-body','Publisher RSS article body absent or too short: '+title,stamp,''))
        else:rows.append(('body',link,title,stamp,content))
    if not rows:raise ValueError('index_layout_changed')
    if dates!=sorted(dates,reverse=True):raise ValueError('index_layout_changed')
    if since and min(dates)>=since:
        rows.append(('scope_gap',url+'#older-boundary','RSS recent list begins '+min(dates)+'; older publication coverage not verified',since,''))
    if until and max(dates)<until:
        rows.append(('scope_gap',url+'#newer-boundary','Latest RSS publication '+max(dates)+'; publication lag/no releases not independently verified',until,''))
    return rows


def _pid_link(url):
    p=urlsplit(url)
    return p.scheme=='https' and p.hostname in ('pid.gov.pk','www.pid.gov.pk') and bool(re.fullmatch(r'/site/press_detail/\d+',p.path)) and not p.query and not p.fragment


def _pid_canonical(url):return urlsplit(url)._replace(netloc='pid.gov.pk').geturl()


def pid_listing(url,soup,since,until):
    records=[];seen=set()
    for box in soup.select('.panel-body.list-group'):
        links=box.select('a.custom-list-group-item[href]')
        if not links:continue
        if len(links)!=2:raise ValueError('index_layout_changed')
        target=urljoin(url,links[0]['href'])
        if not _pid_link(target) or _pid_canonical(target)!=_pid_canonical(urljoin(url,links[1]['href'])):raise ValueError('index_layout_changed')
        stamp=txt(links[1]);title=txt(links[0])
        if not re.fullmatch(r'\d{4}-\d\d-\d\d,\s*\d\d:\d\d:\d\d',stamp) or not title:raise ValueError('index_layout_changed')
        stamp=datetime.strptime(stamp,'%Y-%m-%d, %H:%M:%S').date().isoformat()
        target=_pid_canonical(target)
        if target in seen:raise ValueError('duplicate_index_record')
        seen.add(target);records.append(('doc',target,title,stamp,''))
    if not records:raise ValueError('index_layout_changed')
    if [r[3] for r in records]!=sorted((r[3] for r in records),reverse=True):raise ValueError('index_layout_changed')
    # Capped recent list. Previous article navigation is advertised on each
    # body; the window is not certified just from these eight cards.
    if since and min(r[3] for r in records)>=since:
        records.append(('scope_gap',url+'#capped-index','PID latest-list boundary; traverse actual predecessor links for older dates',since,''))
    return records


def pid_detail(url,soup,since,until,listing_date='',listing_title=''):
    hs=soup.select('h2.photo_h2');bs=soup.select('p.photo_p')
    if len(hs)!=1 or len(bs)!=1:raise ValueError('index_layout_changed')
    lines=[' '.join(x.split()) for x in hs[0].get_text('\n',strip=True).splitlines() if x.strip()]
    stamps=[];embargo=[];title=[]
    for line in lines:
        # Distinguish a dated statement from website timestamp. Some releases
        # are embargoed to a later date, e.g. Dec26 printed, Dec27 earliest public.
        m=re.fullmatch(r'[A-Za-z][A-Za-z .,-]*:\s*([A-Za-z]+ \d{1,2}, \d{4})',line)
        if m and day(m[1]):stamps.append(day(m[1]));continue
        if re.match(r'(?i)embargoed',line):
            for token in re.findall(r'(?i)\d{1,2} [A-Za-z]+ \d{4}|[A-Za-z]+ \d{1,2}, \d{4}',line):
                if day(token):embargo.append(day(token))
            if not embargo:raise ValueError('missing_publication_date')
            continue
        if not re.fullmatch(r'PR No\.?\s*\d+',line,re.I):title.append(line)
    if len(set(stamps))!=1:raise ValueError('missing_publication_date')
    dateline=stamps[0]
    release=max([dateline,*embargo])
    # Listing date is actual publisher upload date; detail header provides
    # statement date. Do not silently overwrite either or treat a date printed
    # before an embargo as confirmed public release.
    if listing_date and listing_date<release:
        raise ValueError('publication_date_conflict')
    stamp=listing_date or release
    body=bs[0]
    for tag in body.select('script,style,noscript,iframe'):tag.decompose()
    content=body.get_text('\n',strip=True)
    if len(content)<60:raise ValueError('empty_or_unparsed')
    heading=' '.join(title) or listing_title or 'PID press release '+urlsplit(url).path.rsplit('/',1)[-1]
    metadata=f'[Official statement dated {dateline}; '+(f'archive publication date {listing_date}' if listing_date else 'archive publication timestamp not independently verified')+(' ; embargo release not before '+max(embargo) if embargo else '')+']\n'
    out=[('body',_pid_canonical(url),heading,stamp,metadata+content)]
    if not listing_date:
        out.append(('scope_gap',_pid_canonical(url)+'#publication','Official statement date established; archive publication timestamp unresolved',stamp,''))
    # Previous link is normal publisher navigation, never guessed numerical IDs.
    # Use page kind, not attached document: this is adjacent content, not a child attachment.
    if not since or stamp>=since:
        prev=soup.select_one('a.single_previous[href]')
        if prev:
            target=urljoin(url,prev['href'])
            if not _pid_link(target) or _pid_canonical(target)==_pid_canonical(url):raise ValueError('index_layout_changed')
            out.append(('page',_pid_canonical(target),'','',''))
        elif since:
            out.append(('scope_gap',url+'#previous','PID predecessor link missing before lower date boundary',stamp,''))
    return out
