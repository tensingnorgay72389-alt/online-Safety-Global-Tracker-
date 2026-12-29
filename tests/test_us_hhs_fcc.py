import pytest
from ts_monitor.us_hhs_fcc import HHS_SEED,FCC_SEED,HHS,FCC,hhs_rows,fcc_rows
from ts_monitor import us_hhs_fcc as mod

URL=HHS+"/press-room/test-child-safety.html"
TITLE="Child safety announcement"
FEED=f'<rss><channel><title>Latest News</title><description>HHS News releases</description><item><title>{TITLE}</title><link>{URL}</link><guid>{URL}</guid><pubDate>Mon, 21 Dec 2026 09:00:00 -0500</pubDate></item></channel></rss>'.encode()
ARTICLE=f'<html><head><meta property="article:published_time" content="2026-12-21"></head><main><h1>{TITLE}</h1><div class="news-header"><time datetime="2026-12-21T14:00:00Z">December 21, 2026</time></div><div class="field__item margin-bottom-2">{"Actual text of this public release. "*9}</div></main><footer>Do not include footer</footer></html>'.encode()
def test_hhs_feed_confirms_original():
    assert [r[0] for r in hhs_rows(HHS_SEED,FEED,'2026-12-21','2026-12-28')]==['metadata','doc']
    assert [r[0] for r in hhs_rows(HHS_SEED,FEED,'2026-12-22','2026-12-28')]==['metadata']
    row=hhs_rows(URL,ARTICLE,title=TITLE,published='2026-12-21')[0]
    assert row[:4]==('body',URL,TITLE,'2026-12-21')
    assert 'footer' not in row[-1]
    with pytest.raises(ValueError,match='publication_date_conflict'):
        hhs_rows(URL,ARTICLE,published='2026-12-22')
    with pytest.raises(ValueError,match='index_layout_changed'):
        hhs_rows(HHS_SEED,FEED.replace(URL.encode(),b'https://example.com/test'))
def test_fcc_ingest_does_not_publish_issue():
    pkg='GPO-FCC-Rcd-V41No5';meta=FCC+'/metadata/pkg/'+pkg+'/mods.xml';pdf=FCC+'/content/pkg/'+pkg+'/pdf/'+pkg+'.pdf'
    feed=f'<rss><channel><title>FCC Record - New items on GovInfo</title><item><guid>{pkg}</guid><title>FCC Record: June 2026</title><link>{FCC}/app/details/{pkg}</link><description><![CDATA[<a href="{meta}">MODS</a><a href="{pdf}">PDF</a>]]></description><pubDate>Mon, 21 Dec 2026 09:00:00 +0000</pubDate></item></channel></rss>'.encode()
    data=f'<mods xmlns="http://www.loc.gov/mods/v3"><recordInfo><recordIdentifier>{pkg}</recordIdentifier></recordInfo><titleInfo><title>FCC Record: June 2026</title></titleInfo><location><url>{pdf}</url></location><originInfo><dateIssued>2026-06-23</dateIssued></originInfo></mods>'.encode()
    assert [r[0] for r in fcc_rows(FCC_SEED,feed,'2026-12-21','2026-12-28')]==['metadata','doc','scope_gap']
    assert fcc_rows(meta,data,'2026-12-21','2026-12-28')[0][:2]==('metadata',pdf)
    assert fcc_rows(meta,data,'2026-12-21','2026-12-28')[0][3]=='2026-06-23'
    assert [r[0] for r in fcc_rows(meta,data,'2026-06-20','2026-06-28')]==['metadata','scope_gap']
def test_hhs_robots_blocks_without_fetch(monkeypatch):
    from urllib.robotparser import RobotFileParser
    r=RobotFileParser()
    r.parse(['User-agent: *','Disallow: /press-room/','Crawl-delay: 10'])
    monkeypatch.setattr(mod,'_robot',r)
    with pytest.raises(ValueError,match='robots_denied'):
        mod.hhs_fetch(URL)
