from xml.etree import ElementTree as ET

import pytest

from ts_monitor.ca_news_atom import SEEDS, feed, article
from ts_monitor.evidence_sources import Source, registry
from ts_monitor.official_records import parse_page

URL=next(u for u in SEEDS if 'canadianheritage' in u)
DETAIL='https://www.canada.ca/en/canadian-heritage/news/2026/10/child-safety.html'
TITLE='Protecting children online'

def fixture(updated='2026-12-24T12:00:00-05:00', link=DETAIL):
    ns='http://www.w3.org/2005/Atom'
    r=ET.Element('{'+ns+'}feed')
    ET.SubElement(r,'{'+ns+'}title').text='Canadian Heritage'
    ET.SubElement(r,'{'+ns+'}link',rel='self',href=URL.replace('https://api.io.canada.ca','http://localhost:8181'))
    e=ET.SubElement(r,'{'+ns+'}entry')
    for tag,value in [('title',TITLE),('id',link),('updated',updated)]:
        ET.SubElement(e,'{'+ns+'}'+tag).text=value
    ET.SubElement(e,'{'+ns+'}link',href=link)
    return ET.tostring(r)

def html(published='2026-10-01T14:00:00',dateline='October 1, 2026'):
    return f'''<script type="application/ld+json">{{"@type":"NewsArticle","headline":"{TITLE}","datePublished":"{published}","dateModified":"2026-12-24"}}</script>
    <div id="news-release-container"><h1>{TITLE}</h1><div class="cmp-text"><p>OTTAWA, {dateline}</p><p>{'Synthetic example text. '*20}</p></div><h2>Contacts</h2><p>Exclude contact widgets.</p></div>'''.encode()

def test_atom_discovery_not_publication_and_current_source_registry():
    s=Source('ca','ministerial_release','example',URL)
    rows=list(parse_page(URL,fixture(),'application/atom+xml',s,since='2026-12-22',until='2026-12-28'))
    assert [r[0] for r in rows]==['metadata','doc']
    assert rows[0][2].endswith('[feed update cue]') and rows[0][3]=='2026-12-24'
    actual=list(parse_page(DETAIL,html(),'text/html',s,detail=True,listing_title=TITLE,listing_published='2026-12-24'))
    assert actual[0][3]=='2026-10-01' and 'Exclude contact' not in actual[0][4]
    assert SEEDS <= {x.url for x in registry()}

def test_reject_redirect_and_conflicting_dates():
    with pytest.raises(ValueError): feed(URL,fixture(link='https://example.com/en/department/news/2026/10/example.html'))
    with pytest.raises(ValueError): feed(URL,fixture(updated='2026-12-24'))
    with pytest.raises(ValueError,match='conflicting_publication_date'): article(DETAIL,html(dateline='October 2, 2026'))
    with pytest.raises(ValueError): article(DETAIL,html(),listing_title='Other headline')
