import pytest
from ts_monitor.official_records import index_urls,parse_page
from ts_monitor.evidence_sources import Source,registry
URL='https://opinion.lawmaking.go.kr/gcom/nsmLmSts/out'
S=Source('kr','bills','Ministry of Government Legislation',URL)

def test_actual_date_query_and_independent_modes():
    a,b=index_urls(S,'2026-12-20','2026-12-26')
    assert 'searchStDtNew=20261220' in a and 'stDt=20261220' in b
    assert URL in {s.url for s in registry()}
    html='<table><tr><td><a href="/gcom/nsmLmSts/out/2224274/detailRP">Bill</a></td><td>2026. 9. 30.</td><td>Committee</td><td>회부 2026. 12. 24.</td><td></td><td>2224274</td></tr></table>'
    assert list(parse_page(b,html.encode(),'text/html',S))[0][3]=='2026-12-24'
    with pytest.raises(ValueError,match='index_layout_changed'):
        list(parse_page(a,html.encode(),'text/html',S))
    with pytest.raises(ValueError,match='index_layout_changed'):
        list(parse_page(URL+'?stDt=2026-12-20&edDt=2026-12-26',b'<p>'+ '해당 목록이 없습니다'.encode()+b'</p>','text/html',S))

def test_detail_introduction_and_progress_separate():
    html='''<div id="containerWrap"><h2 class="subjectHead_tit">Bill</h2>
    <table><caption>입법 기본정보</caption><tr><th>발의정보</th><td>김남국, 2026. 9. 30.</td></tr><tr><th>제안이유 및 주요내용</th><td>Proposal summary</td></tr></table>
    <table><caption>국회진행상황</caption><tr><th>소관위 심사</th><td><div class="nsmCnt"><li data-event-name="rslRsltNm">회부 2026. 10. 1.</li><li data-event-name="rslRsltNm">상정 2026. 11. 13.</li></div></td></tr></table></div>'''
    rows=list(parse_page(URL+'/2221679/detailRP',html.encode(),'text/html',S,True))
    assert [r[3] for r in rows]==['2026-09-30','2026-10-01','2026-11-13']
    assert all('Proposal summary' in r[4] for r in rows)
