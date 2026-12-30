from ts_monitor.ec_leadership_index import parse,BASE
def test_leadership_card_metadata_not_article_body():
    src=BASE+"/about/organisation/president_en"
    rows=parse(src,b'<main><div class="ecl-content-block"><time datetime="2026-12-25T12:00:00Z">25 December 2026</time><h3 class="ecl-content-block__title"><a href="https://ec.europa.eu/commission/presscorner/detail/en/statement_26_2927">Statement</a></h3></div></main>',"2026-12-23","2026-12-29")
    assert rows[0][0]=="metadata" and rows[0][3]=="2026-12-25"
    assert rows[-1][0]=="scope_gap"
