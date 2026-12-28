from ts_monitor.priority_alternatives import TH_INDEXES,parse_th,parse_np,parse_la,NP_SITEMAP,LA_RSS
from ts_monitor.th_house import report_key
from ts_monitor.official_inventory import row_on_weekly_poll
from ts_monitor.historical_politics import capability
from ts_monitor.evidence_sources import Source
import json

def test_native_thai_reports_are_date_indexed_not_body_credit():
    url=TH_INDEXES[-1]
    raw=json.dumps({'total':1,'data':[{'n_topic':'รายงานการประชุม วันศุกร์ที่ ๒๙ พฤษภาคม ๒๕๖๙','attach_file_id':'12256','meeting_id':'4724'}]},ensure_ascii=False).encode()
    records=parse_th(url,raw,'2026-05-29','2026-05-29')
    assert [x[0] for x in records]==['metadata','doc']
    assert report_key(records[1][1])=={'aid':'12256','mid':'4724'}
    assert records[1][3]=='2026-05-29'
    assert parse_th(url,raw,'2026-12-20','2026-12-27')[-1][0]=='scope_gap'
    assert capability(Source('th','debates','Thai government',url))[0]=='archive-indexed'

def test_nepal_sitemap_only_known_same_host_details_and_no_guessed_dates():
    data=b'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://digital.parliament.gov.np/baithak-detail/c08a3165-2f6e-453f-8331-b176f089aedf</loc></url><url><loc>https://external.test/baithak-detail/c08a3165-2f6e-453f-8331-b176f089aedf</loc></url></urlset>'
    records=parse_np(NP_SITEMAP,data)
    assert len(records)==1 and records[0][0]=='doc' and not records[0][3]

def test_laos_full_rss_article_distinguished_from_transcript():
    text='Relevant official release body '*9
    raw=f'<rss xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel><item><title>Official news</title><link>https://na.gov.la/news</link><pubDate>Sun, 27 Dec 2026 04:51:42 +0000</pubDate><content:encoded><![CDATA[<p>{text}</p>]]></content:encoded></item></channel></rss>'.encode()
    records=parse_la(LA_RSS,raw)
    assert [x[0] for x in records]==['metadata','body']
    assert 'not full verbatim sitting' in records[1][4]

def test_spa_automated_poll_disallowed_without_permission():
    assert not row_on_weekly_poll({'market_id':'sa','url':'https://spa.gov.sa/en','poll':True})
    assert row_on_weekly_poll({'market_id':'sa','url':'https://www.shura.gov.sa/','poll':True})
