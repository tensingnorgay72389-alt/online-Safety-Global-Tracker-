"""Emirates Today public Arabic newspaper archive, secondary reporting only.

The publisher's sitemap index lists the real dated daily routes (including
changing sitemap2/sitemap3 shards). The daily entries expose last-modified,
not publication dates. Preserve discovery, then verify actual article text
and its published timestamp. No subscription, paid search or search endpoint.
"""
from datetime import date, datetime, timedelta
import re
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET
from bs4 import BeautifulSoup

HOST = 'www.emaratalyoum.com'
ROOT = 'https://' + HOST + '/arc/outboundfeeds/sitemap-index/?outputType=xml'
NS = 'http://www.sitemaps.org/schemas/sitemap/0.9'
DAY = re.compile(r'/arc/outboundfeeds/sitemap(?:[1-9]\d*)?/(latest|\d{4}-\d{2}-\d{2})/')
ARTICLE = re.compile(r'/(?:local-section|politics|business|sports|life|opinion|technology|wires)(?:/[^/]+)*/(?:[A-Z0-9]{26}/|\d{4}-\d{2}-\d{2}-1\.\d+)')

def safe(url):
    p = urlsplit(url)
    return p.scheme == 'https' and p.netloc == HOST and not p.fragment

def sitemap_day(url):
    p = urlsplit(url)
    m = DAY.fullmatch(p.path)
    return m[1] if safe(url) and p.query == 'outputType=xml' and m else None

def article_url(url):
    p = urlsplit(url)
    return safe(url) and not p.query and bool(ARTICLE.fullmatch(p.path))

def listing(url, data, since, until):
    if url != ROOT and sitemap_day(url) is None:
        return None
    root = ET.fromstring(data)
    if url == ROOT:
        if root.tag != '{'+NS+'}sitemapindex' or not since or not until:
            raise ValueError('index_layout_changed')
        days = {}
        for el in root.findall('./{'+NS+'}sitemap/{'+NS+'}loc'):
            link = el.text or ''
            key = sitemap_day(link)
            if key and (key == 'latest' or since <= key <= until):
                if key in days and days[key] != link:
                    raise ValueError('index_layout_changed')
                days[key] = link
        out = [('page', days['latest'], '', '', '')] if 'latest' in days else [
            ('scope_gap', url, 'Latest media sitemap unavailable', until, '')]
        d = date.fromisoformat(since)
        end = date.fromisoformat(until)
        while d < end:
            k = d.isoformat()
            if k in days:
                out.append(('page', days[k], '', '', ''))
            else:
                out.append(('scope_gap', url, 'Daily media sitemap not listed: '+k, k, ''))
            d += timedelta(days=1)
        return out
    if root.tag != '{'+NS+'}urlset':
        raise ValueError('index_layout_changed')
    out = []
    seen = set()
    for el in root.findall('./{'+NS+'}url/{'+NS+'}loc'):
        link = el.text or ''
        if safe(link) and urlsplit(link).path.startswith(('/hotline/', '/caricature/')):
            # Individual humanitarian appeals and cartoons are outside policy news scope.
            continue
        if not article_url(link):
            # Unexpected section/URL must not masquerade as full coverage.
            out.append(('scope_gap', url, 'Unrecognized publisher article link', until or '', ''))
            continue
        if link not in seen:
            seen.add(link)
            out.append(('doc', link, '', '', ''))
    if not seen:
        raise ValueError('empty_or_unparsed')
    return out

def detail(url, soup):
    if not article_url(url):
        return None
    title = soup.select_one('article h1') or soup.select_one('h1')
    body = soup.select_one('article')
    canonical = soup.select_one('meta[property="og:url"]')
    published = soup.select('meta[property="article:published_time"]')
    if not title or not body or not canonical or canonical.get('content','').rstrip('/') != url.rstrip('/') or len(published) != 1:
        raise ValueError('index_layout_changed')
    # Only store a source-confirmed original publication time, not lastmod.
    stamp = published[0].get('content','')
    dt = datetime.fromisoformat(stamp.replace('Z','+00:00'))
    if dt.tzinfo is None:
        raise ValueError('missing_publication_date')
    heading = title.get_text(' ',strip=True)
    text = '\n'.join(p.get_text(' ',strip=True) for p in body.select('p') if p.get_text(' ',strip=True))
    if not heading or len(text) < 80:
        raise ValueError('unreadable_page')
    return [('body', canonical['content'], heading, stamp,
             '[Secondary media reporting; verify legal status and any government response against the original source.]\n'+text)]
