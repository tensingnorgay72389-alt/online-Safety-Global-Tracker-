from ts_monitor.ca_senate import ROOT,listing,detail
from ts_monitor.evidence_sources import Source,registry
from ts_monitor.official_records import parse_page
from bs4 import BeautifulSoup
import pytest

BASE=ROOT+'/en/in-the-chamber/debates/'
PATH='/en/content/sen/chamber/451/debates/'
def index_html(latest='116db_2026-12-16-e'):
    return f'''<title>Debates of the Senate (Hansard) - 45-1</title><a href="{PATH}{latest}">latest</a>
    <table class="sc-in-the-chamber-calendar-table"><tr><th>2026</th><th>Days</th></tr>
    <tr><td>December</td><td>
    <div class="sc-in-the-chamber-calendar-table-day"><a href="/en\\content\\sen\\chamber\\451\\debates\\115db_2026-12-15-e" title="December 15 2026">15</a></div>
    <div class="sc-in-the-chamber-calendar-table-day"><a href="/en\\content\\sen\\chamber\\451\\debates\\116db_2026-12-16-e" title="December 16 2026">16</a></div>
    </td></tr></table>'''
def test_official_calendar_exact_links_and_scoped_empty():
    source=Source('ca','debates','Senate',BASE)
    assert BASE in {x.url for x in registry()}
    h=index_html().encode()
    rows=list(parse_page(BASE,h,'text/html',source,since='2026-12-15',until='2026-12-17'))
    assert [(r[0],r[3]) for r in rows]==[('doc','2026-12-15'),('doc','2026-12-16')]
    assert rows[-1][1]==ROOT+PATH+'116db_2026-12-16-e'
    assert list(parse_page(BASE,h,'text/html',source,since='2026-12-20',until='2026-12-27'))[0][0]=='empty'
    assert [r[0] for r in parse_page(BASE,h,'text/html',source,since='2026-12-14',until='2026-12-16')]==['doc','doc','scope_gap']
    assert list(parse_page(BASE,h,'text/html',source,since='2026-12-27',until='2027-01-03'))[0][0]=='scope_gap'
    with pytest.raises(ValueError,match='index_layout_changed'):
        list(parse_page(BASE,index_html('117db_2026-12-17-e').encode(),'text/html',source,since='2026-12-20',until='2026-12-27'))
    with pytest.raises(ValueError,match='index_layout_changed'):
        list(parse_page(BASE,h.replace(b'December 15 2026',b'December 14 2026'),'text/html',source,since='2026-12-14',until='2026-12-27'))


def test_chamber_full_document_and_agenda_caveat():
    for section,code,title in [('debates','db','Debates'),('journals','jr','Journals'),('orderpaper','op','Order Paper and Notice Paper')]:
        url=f'{ROOT}/en/content/sen/chamber/451/{section}/116{code}_2026-12-16-e'
        html=f'''<title>{title}, Issue 116 (December 16, 2026)</title><nav>unrelated</nav>
      <div class="progress_html_page content-viewer-document"><h2>Issue 116</h2>
      <h2>Wednesday, December 16, 2026</h2><p>Senator A: {'full statement '*30}</p>
      <p>Senator B: actual response.</p><script>not text</script></div>'''
        rows=detail(url,BeautifulSoup(html,'html.parser'))
        assert rows[0][3]=='2026-12-16'
        assert 'Senator A' in rows[0][4] and 'Senator B' in rows[0][4] and 'not text' not in rows[0][4] and 'unrelated' not in rows[0][4]
        if section=='orderpaper':assert 'do not treat listing or future agenda' in rows[0][4]
        if section=='journals':assert 'not a verbatim debate' in rows[0][4]
        with pytest.raises(ValueError,match='index_layout_changed'):
            detail(url,BeautifulSoup(html.replace('December 16, 2026','December 17, 2026'),'html.parser'))
