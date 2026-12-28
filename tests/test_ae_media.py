from bs4 import BeautifulSoup
import pytest
from ts_monitor.ae_media import ROOT, listing, detail
from ts_monitor.official_records import parse_page
from ts_monitor.evidence_sources import Source, registry

SRC = Source('ae','news','Emirates Today Arabic newspaper (secondary reporting)',ROOT)
P='https://www.emaratalyoum.com'
U=P+'/local-section/other/URHDYCGVFJDCBN6BK6PP5SF25Q/'
NS='http://www.sitemaps.org/schemas/sitemap/0.9'

def test_archive_shards_and_missing_day():
    data=f'<sitemapindex xmlns="{NS}"><sitemap><loc>{P}/arc/outboundfeeds/sitemap/latest/?outputType=xml</loc></sitemap><sitemap><loc>{P}/arc/outboundfeeds/sitemap2/2026-12-26/?outputType=xml</loc></sitemap><sitemap><loc>{P}/arc/outboundfeeds/sitemap3/2026-12-25/?outputType=xml</loc></sitemap></sitemapindex>'.encode()
    rows=list(parse_page(ROOT,data,'application/xml',SRC,since='2026-12-25',until='2026-12-28'))
    assert len(rows)==4 and rows[0][0]=='page'
    assert rows[1][1].endswith('sitemap3/2026-12-25/?outputType=xml')
    assert rows[2][1].endswith('sitemap2/2026-12-26/?outputType=xml')
    assert rows[3][0]=='scope_gap' and rows[3][3]=='2026-12-27'
    assert SRC in registry()

def test_sitemap_lastmod_not_publication_and_real_body():
    data=f'<urlset xmlns="{NS}"><url><loc>{U}</loc><lastmod>2026-12-26T21:23:00Z</lastmod></url></urlset>'.encode()
    index=P+'/arc/outboundfeeds/sitemap2/2026-12-26/?outputType=xml'
    assert listing(index,data,'2026-12-21','2026-12-28')==[('doc',U,'','','')]
    html=f'<meta property="og:url" content="{U}"><meta property="article:published_time" content="2026-12-25T21:00:00Z"><article><h1>Child safety</h1><p>{"Public media reports a member’s position, not confirmation of legislation. "*3}</p></article>'
    result=detail(U,BeautifulSoup(html,'html.parser'))[0]
    assert result[3]=='2026-12-25T21:00:00Z' and result[4].startswith('[Secondary media reporting;')
    with pytest.raises(ValueError):detail(U,BeautifulSoup('<article><h1>Child safety</h1></article>','html.parser'))
