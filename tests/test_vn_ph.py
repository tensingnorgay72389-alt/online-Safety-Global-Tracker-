import gzip
import pytest
from ts_monitor.game_policy import classify,CUES
from ts_monitor.official_records import parse_page
from ts_monitor.evidence_sources import Source


def parse(url,doc,detail=False):
    return list(parse_page(url,gzip.compress(('<meta charset=utf-8>'+doc).encode()),'text/html',
                           Source('vn','consultation','Test',url),detail=detail))


def test_compression_and_original_date():
    row,=parse('https://game.gov.vn/tin-tuc/sample','''<meta property="article:modified_time" content="2026-12-27">
    <meta property="article:published_time" content="2026-05-02">
    <article><h1>G1</h1><p>04/11/2022</p></article>''',True)
    assert row[3]=='2026-05-02' and '2022' in row[4]


def test_ministry_feedback_not_draft():
    row,=parse('https://mst.gov.vn/van-ban-phap-luat/y-kien-nguoi-dan.htm','''
    <div class="box-lyk"><div class="row"><div class="nd"><p class="name">Bản tổng hợp góp ý Dự thảo</p>
    <p class="time">22/12/2026 - 22/01/2027</p></div>
    <div class="view"><a href="/van-ban-phap-luat/du-thao/1.htm">Details</a></div></div></div>''')
    assert row[3]==''


def test_challenge_and_blank():
    with pytest.raises(ValueError,match="interstitial"):
        parse("https://quochoi.vn/",'<script>document.cookie="example"</script>')
    with pytest.raises(ValueError,match="index_layout_changed"):
        parse("https://privacy.gov.ph/news-2/",'<a href="/news-2/page/2/">2</a>')


@pytest.mark.parametrize('text,topic',[
 ('Vật phẩm ngẫu nhiên trong trò chơi điện tử','paid random rewards'),
 ('Thời gian chơi game','playtime and curfews'),
 ('Pagbili sa loob ng video game','microtransactions and monetisation'),
 ('Phát triển thể thao điện tử','esports'),
 ('Xử phạt công ty phát hành game G1','enforcement review'),
 ('Cấp phép trò chơi điện tử','licensing')])
def test_priority(text,topic):
    assert topic in classify(text,official_action=True)
    assert not any(cue.search('') for cue in CUES.values())


@pytest.mark.parametrize('text',['Kết quả bóng đá','Cá cược bóng đá','Sòng bạc trực tuyến','Sugal sa casino','Resulta ng laro ng basketball'])
def test_noise(text):
    assert not classify(text,official_action=True)
