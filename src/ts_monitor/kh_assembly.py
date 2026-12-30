"""Public Cambodian National Assembly English-language reporting archive.

The publisher uses a conventional anonymous ASP.NET read-only pagination
form. Preserve published dates separately from event dates in article text.
The view state and validation token are transient and never returned or saved.
These are published summaries, not full verbatim proceedings.
"""
from . import request_budget
from datetime import datetime
from http.cookiejar import CookieJar
import json
import re
from urllib.parse import urlencode, urljoin, urlsplit
from urllib.request import Request, build_opener, HTTPCookieProcessor
from bs4 import BeautifulSoup

ROOT = 'https://en.nac.org.kh/group-article/51'
HOSTS = {'en.nac.org.kh', 'www.en.nac.org.kh'}
MAX_PAGES = 35


def key(url):
    u = urlsplit(url)
    if (u.scheme, u.netloc, u.path, u.fragment) != ('https', 'en.nac.org.kh', '/group-article/51', ''):
        return None
    if not u.query:
        return 1
    m = re.fullmatch(r'page=([1-9][0-9]?)', u.query)
    return int(m[1]) if m and 2 <= int(m[1]) <= MAX_PAGES else None


def _date(value):
    try:
        return datetime.strptime(value.strip(), '%m/%d/%Y %I:%M:%S %p').date().isoformat()
    except (AttributeError, ValueError):
        raise ValueError('missing_publication_date') from None


def _title(node):
    return ' '.join(node.get_text(' ', strip=True).split()) if node else ''


def _article(url):
    u = urlsplit(url)
    return (u.scheme == 'https' and u.hostname in HOSTS and u.netloc == u.hostname
            and re.fullmatch(r'/article/[1-9][0-9]*', u.path) and not u.query and not u.fragment)


def article_alias(url):
    """The publisher's verified www/non-www equivalent for server errors only."""
    if not _article(url):return None
    u=urlsplit(url)
    return u._replace(netloc='www.en.nac.org.kh' if u.hostname=='en.nac.org.kh' else 'en.nac.org.kh').geturl()


def _list_html(soup, expected):
    marker = _title(soup.select_one('#ContentPlaceHolder1_lblpage'))
    m = re.fullmatch(r'ទំព័រ\s+(\d+)\s+នៃ\s+(\d+)', marker)
    if not m or int(m[1]) != expected or int(m[2]) < expected:
        raise ValueError('index_layout_changed')
    rows = []
    for title_node in soup.select('span[id^="ContentPlaceHolder1_DListEmp_TitleLabel_"]'):
        n = re.fullmatch(r'ContentPlaceHolder1_DListEmp_TitleLabel_(\d+)', title_node.get('id', ''))
        anchor = title_node.find_parent('a', href=True)
        stamp = soup.select_one(f'#ContentPlaceHolder1_DListEmp_Label9_{n[1]}') if n else None
        title = _title(title_node)
        link = urljoin(ROOT, anchor['href']) if anchor else ''
        if not title or not stamp or not _article(link):
            raise ValueError('index_layout_changed')
        rows.append({'title': title, 'url': link, 'published': _date(_title(stamp))})
    if not rows or len({r['url'] for r in rows}) != len(rows) or len(rows) > 100:
        raise ValueError('index_layout_changed')
    return rows, int(m[2])


def _next_fields(soup):
    form = soup.select_one('form#form1')
    link = soup.select_one('#ContentPlaceHolder1_lnkNext[href]')
    if not form or urljoin(ROOT, form.get('action', '')) != ROOT or not link:
        raise ValueError('index_layout_changed')
    if link['href'] != "javascript:__doPostBack('ctl00$ContentPlaceHolder1$lnkNext','')":
        raise ValueError('index_layout_changed')
    values = {}
    for node in form.select('input[name][type=hidden],input[name][type=text]'):
        name = node['name']
        # No login, unrelated form, or arbitrary user text is sent.
        if name in ('__VIEWSTATE', '__VIEWSTATEGENERATOR', '__VIEWSTATEENCRYPTED', '__EVENTVALIDATION',
                    'ctl00$ContentPlaceHolder1$txtSearch'):
            values[name] = node.get('value', '')
    if not values.get('__VIEWSTATE') or not values.get('__EVENTVALIDATION') or values.get('ctl00$ContentPlaceHolder1$txtSearch', ''):
        raise ValueError('index_layout_changed')
    for name in ('ddlSearchBy', 'ddlContID', 'ddlIndex'):
        node = form.select_one(f'#ContentPlaceHolder1_{name}')
        if node:
            option = node.select_one('option[selected]') or node.select_one('option')
            if not option or option.get('value') is None:
                raise ValueError('index_layout_changed')
            values[f'ctl00$ContentPlaceHolder1${name}'] = option['value']
    values.update(__EVENTTARGET='ctl00$ContentPlaceHolder1$lnkNext', __EVENTARGUMENT='')
    return values


def special_fetch(url):
    wanted = key(url)
    if wanted is None:
        return None
    opener = build_opener(HTTPCookieProcessor(CookieJar()))
    h = {'User-Agent': 'OnlineSafetyPolicyMonitor/1.0 (weekly research)'}
    def get(request):
        with opener.open(request, timeout=request_budget.timeout(18)) as response:
            if response.geturl() != ROOT:
                raise ValueError('index_layout_changed')
            b = response.read(2_000_001)
            if len(b) > 2_000_000:
                raise ValueError('large_file')
            return BeautifulSoup(b, 'html.parser')
    soup = get(Request(ROOT, headers=h))
    seen = set()
    import time
    for page in range(1, wanted+1):
        rows, total = _list_html(soup, page)
        ids = {x['url'] for x in rows}
        if ids & seen:
            raise ValueError('index_layout_changed')
        seen.update(ids)
        if page == wanted:
            raw = {'page': page, 'total_pages': total, 'records': rows}
            return url, json.dumps(raw, ensure_ascii=False).encode(), 'application/json'
        if page >= total:
            raise ValueError('index_layout_changed')
        # Replay the publisher's public Next action at a limited rate. Tokens
        # are current anonymous form state, never a stored credential.
        data = urlencode(_next_fields(soup)).encode()
        request_budget.sleep(1.1)
        soup = get(Request(ROOT, data=data, method='POST', headers={**h,
                           'Content-Type':'application/x-www-form-urlencoded','Referer':ROOT}))


def listing(url, data, since, until):
    page = key(url)
    if page is None:
        return None
    obj = json.loads(data)
    if obj.get('page') != page or type(obj.get('total_pages')) is not int or obj['total_pages'] < page:
        raise ValueError('index_layout_changed')
    out = []; dates = []; seen = set()
    for row in obj.get('records', []):
        link = row.get('url', ''); date = row.get('published', ''); title = row.get('title', '')
        if not _article(link) or not title or link in seen or not re.fullmatch(r'\d{4}-\d{2}-\d{2}', date):
            raise ValueError('index_layout_changed')
        datetime.strptime(date, '%Y-%m-%d');seen.add(link);dates.append(date)
        out.append(('metadata', link, title, date, ''))
        if (not since or date >= since) and (not until or date <= until):
            out.append(('doc', link, title, date, ''))
    if not dates:
        raise ValueError('index_layout_changed')
    crossed = bool(since and dates==sorted(dates,reverse=True) and min(dates)<since)
    if since and not crossed and page < obj['total_pages']:
        if page >= MAX_PAGES:
            out.append(('scope_gap',url,'Cambodian Assembly public reporting pagination limit; date boundary not reached',since,''))
        else:
            out.append(('page',ROOT+f'?page={page+1}','','',''))
    return out


def detail(url, soup, listing_published='', listing_title=''):
    if not _article(url):
        return None
    title = _title(soup.select_one('#ContentPlaceHolder1_DataList5_TitleLabel_0'))
    published = _date(_title(soup.select_one('#ContentPlaceHolder1_DataList5_AddDateLabel_0')))
    node = soup.select_one('#ContentPlaceHolder1_DataList5_FullTextLabel_0')
    if not title or not node or (listing_title and title != ' '.join(listing_title.split())) or (listing_published and published != listing_published):
        raise ValueError('index_layout_changed')
    body = node.get_text('\n',strip=True)
    if len(body) < 80:
        raise ValueError('empty_or_unparsed')
    return [('body',url,title,published,'[Official Assembly published report; event date is distinct from publication date; not verbatim proceedings]\n'+body)]
