"""UK Parliament's documented public Committees API, including actual files.

Publication timestamps are separate from hearing/letter dates. Inquiry opening
and submission deadlines are metadata, not assertions of legislative status.
Only publisher-listed PDF/HTML representations are decoded, with size checks.
"""
import base64
import binascii
import json
import re
from datetime import date, datetime
from urllib.parse import parse_qs, urlencode, urlsplit

from bs4 import BeautifulSoup

ROOT = 'https://committees-api.parliament.uk/api'
PATHS = {'Publications', 'OralEvidence', 'CommitteeBusiness'}
SEEDS = {ROOT + '/' + key for key in PATHS}
ATTRIBUTION = 'Contains Parliamentary information licensed under the Open Parliament Licence v3.0. https://www.parliament.uk/site-information/copyright/open-parliament-licence/'


def stamp(value):
    if not isinstance(value, str):
        raise ValueError('missing_publication_date')
    try:
        return datetime.fromisoformat(value).date().isoformat()
    except ValueError:
        raise ValueError('publication_date_conflict') from None


def windows(url, since, until):
    if url not in SEEDS:
        return None
    if date.fromisoformat(since) > date.fromisoformat(until):
        raise ValueError('invalid_date_window')
    business = url.endswith('/CommitteeBusiness')
    start, end = ('DateFrom', 'DateTo') if business else ('StartDate', 'EndDate')
    params = {start: since + 'T00:00:00', end: until + 'T23:59:59', 'Take': 100, 'Skip': 0}
    return [url + '?' + urlencode(params)]


def ident(value):
    if type(value) is not int or value < 1:
        raise ValueError('index_layout_changed')
    return str(value)


def preferred(files):
    if not isinstance(files, list):
        raise ValueError('index_layout_changed')
    for fmt in ('Pdf', 'OriginalFormat', 'Html'):
        for f in files:
            if f.get('fileDataFormat') != fmt:
                continue
            name = f.get('fileName') or ''
            if fmt == 'OriginalFormat' and not name.lower().endswith(('.pdf', '.html', '.htm')):
                continue
            return fmt
    return ''


def clean_html(raw):
    soup = BeautifulSoup(raw, 'html.parser')
    for element in soup.select('script,style,noscript,iframe'):
        element.decompose()
    return soup.get_text('\n', strip=True)


def response(url, data, since=None, until=None, listing_title='', listing_published='', extract=None):
    p = urlsplit(url)
    if p.scheme != 'https' or p.hostname != 'committees-api.parliament.uk':
        return None
    m = re.fullmatch(r'/api/(Publications|OralEvidence|CommitteeBusiness)(?:/(\d+)(?:/Document(?:/(\d+))?/(Pdf|OriginalFormat|Html))?)?', p.path)
    if not m:
        return None
    kind, item_id, document_id, fmt = m.groups()
    obj = json.loads(data)
    if fmt:
        if not listing_title or not listing_published or obj.get('fileDataFormat') != fmt:
            raise ValueError('index_layout_changed')
        try:
            raw = base64.b64decode(obj['data'], validate=True)
        except (KeyError, ValueError, TypeError, binascii.Error):
            raise ValueError('unreadable_page') from None
        if len(raw) != obj.get('fileSize') or len(raw) > 24_000_000:
            raise ValueError('unreadable_page')
        if raw.startswith(b'%PDF'):
            if extract is None:
                from .official_records import pdf_text
                extract = lambda blob: pdf_text(blob, 'gb')
            text = extract(raw)
        elif fmt == 'Html' or (fmt == 'OriginalFormat' and str(obj.get('fileName')).lower().endswith(('.html', '.htm'))):
            text = clean_html(raw)
        else:
            raise ValueError('unreadable_page')
        if len(text.strip()) < 50:
            raise ValueError('unreadable_page')
        return [('body', url, listing_title, stamp(listing_published), text + '\n' + ATTRIBUTION)]
    if item_id:
        if kind != 'CommitteeBusiness' or ident(obj.get('id')) != item_id:
            raise ValueError('index_layout_changed')
        day = stamp(obj.get('openDate'))
        if listing_published and day != stamp(listing_published):
            raise ValueError('publication_date_conflict')
        text = clean_html(obj.get('scope') or '')
        periods = []
        for field in ('openSubmissionPeriods', 'closedSubmissionPeriods'):
            for period in obj.get(field, []):
                periods.append(f"{field}: {period.get('submissionType')} | opens {period.get('startDate')} | closes {period.get('endDate')}")
        if not text.strip():
            return [('scope_gap', url, listing_title or obj.get('title') or 'Committee business', day, '')]
        body = 'Committee business opening date: '+day+'\n'+text+'\n'+'\n'.join(periods)+'\n'+ATTRIBUTION
        return [('body', url, listing_title or obj.get('title'), day, body)]
    rows, total = obj.get('items'), obj.get('totalResults')
    q = parse_qs(p.query)
    if not isinstance(rows, list) or type(total) is not int or total < 0 or type(obj.get('itemsPerPage')) is not int:
        raise ValueError('index_layout_changed')
    skip = int(q.get('Skip', ['0'])[0])
    take = int(q.get('Take', ['100'])[0])
    if len(rows) > take or skip + len(rows) > total or (not rows and total > skip):
        raise ValueError('index_layout_changed')
    out, seen = [], set()
    for row in rows:
        key = ident(row.get('id'))
        if key in seen:
            raise ValueError('index_layout_changed')
        seen.add(key)
        root = ROOT + '/' + kind + '/' + key
        if kind == 'Publications':
            day = stamp(row.get('publicationStartDate'))
            title = (row.get('description') or '').strip()
            committee = row.get('committee') or {}
            title = 'Committee publication · ' + str(committee.get('name') or '') + ' · ' + title
            docs = row.get('documents')
            if not isinstance(docs, list):
                raise ValueError('index_layout_changed')
            links = []
            for doc in docs:
                did = ident(doc.get('documentId'))
                fmt = preferred(doc.get('files'))
                if fmt:
                    links.append(root + '/Document/' + did + '/' + fmt)
        elif kind == 'OralEvidence':
            day = stamp(row.get('publicationDate'))
            meeting = stamp(row.get('meetingDate'))
            topics = '; '.join(str(b.get('title') or '') for b in row.get('committeeBusinesses', []))
            committees = '; '.join(str(c.get('name') or '') for c in row.get('committees', []))
            title = f'Committee oral evidence · {committees} · {topics} · heard {meeting}, published {day}'
            doc = row.get('document') or {}
            fmt = preferred(doc.get('files') or [])
            links = [root + '/Document/' + fmt] if fmt else []
        else:
            day = stamp(row.get('openDate'))
            title = 'Committee inquiry or business · ' + str(row.get('title') or '')
            links = [root]
        start = q.get('DateFrom' if kind == 'CommitteeBusiness' else 'StartDate', [since or ''])[0][:10]
        end = q.get('DateTo' if kind == 'CommitteeBusiness' else 'EndDate', [until or ''])[0][:10]
        if (start and day < start) or (end and day > end):
            raise ValueError('publication_date_conflict')
        out.append(('metadata', root, title, day, ''))
        if not links:
            out.append(('scope_gap',root+'#document-unavailable',title+' · no supported public document representation',day,''))
        else:
            for link in links:
                out.append(('doc', link, title, day, ''))
    next_skip = skip + len(rows)
    if next_skip < total:
        params = {k: v[0] for k,v in q.items()}
        params['Skip'] = next_skip
        out.append(('page', p._replace(query=urlencode(params)).geturl(), '', '', ''))
    if not rows and total == 0:
        out.append(('scope_gap',url,'No in-window committee records returned; publication delay and older inquiries remain separate.',since or '', ''))
    return out
