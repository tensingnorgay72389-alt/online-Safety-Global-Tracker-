"""Nepal Youth and Sports rules catalogue: undated official PDF references.

The legacy ministry landing page does not display publication dates or document
bodies. Record only publisher-provided references. Do not schedule attachment
retrieval from separate storage hosts whose public access has not been verified.
"""
import re
from urllib.parse import urlsplit, unquote
from bs4 import BeautifulSoup

SEED = 'https://moys.gov.np/pages/rules-policy/'
HOSTS = {'giwmscdnone.gov.np', 'giwmscdntwo.gov.np'}


def listing(url, data, since=None):
    if url != SEED:
        raise ValueError('index_layout_changed')
    soup = BeautifulSoup(data, 'html.parser')
    sections = soup.select('.old__pmList')
    if len(sections) != 1:
        raise ValueError('index_layout_changed')
    refs = {}
    for a in sections[0].select('a[href]'):
        link = a['href'].strip()
        title = a.get_text(' ', strip=True)
        p = urlsplit(link)
        decoded = unquote(p.path)
        if (p.scheme != 'https' or p.netloc not in HOSTS or p.query or p.fragment
                or not re.fullmatch(r'/media/files/[^/\\]+\.[Pp][Dd][Ff]', decoded)
                or '..' in decoded or re.search(r'[\x00-\x1f]', decoded) or not title):
            raise ValueError('index_layout_changed')
        if link in refs and refs[link] != title:
            raise ValueError('index_layout_changed')
        refs[link] = title
    if not refs:
        raise ValueError('index_layout_changed')
    rows = []
    for link,title in refs.items():
        label = title + ' | official catalogue reference; document and publication date unverified'
        rows.append(('metadata',link,label,'',''))
        rows.append(('undated',link,label,'',''))
    rows.append(('scope_gap',SEED+'#document-date-scope',
                 'Undated catalogue only; linked original PDF bodies require separately verified public access and dates',
                 since or '', ''))
    return rows
