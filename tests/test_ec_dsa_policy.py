from ts_monitor.ec_dsa_policy import parse, BOARD, DSCS, ENFORCEMENT, BASE
def test_board_metadata_and_publication_date_not_conflated():
    body=b'<main><h3>21st DSA Board meeting held on 19 November 2026</h3><ul><li><a href="/en/news/press-statement">Press statement</a></li><li><a href="https://ec.europa.eu/newsroom/dae/redirection/document/12345">Minutes</a></li></ul><h3>20th DSA Board meeting held on 24 September 2026</h3><ul><li><a href="/en/news/older">Press statement</a></li></ul></main>'
    rows=parse(BOARD,BOARD,body,"2026-11-16","2026-11-23")
    assert len(rows)==4
    assert rows[0][0]=="metadata" and rows[0][3]=="2026-11-19"
    assert rows[1][0]=="doc" and rows[1][1]==BASE+"/en/news/press-statement" and rows[1][3]==""
    assert rows[2][0]=="metadata" and rows[2][3]=="2026-09-24"
    assert rows[3][0]=="scope_gap"
    assert not any("redirection/document" in r[1] for r in rows)
def test_dsc_is_member_state_metadata_not_provider_enforcement():
    body=b'<main><li class="ecl-timeline__item"><div class="ecl-timeline__label">01 October 2026</div><div class="ecl-timeline__content">Additional letter of formal notice (Bulgaria)</div></li></main>'
    rows=parse(DSCS,DSCS,body,"2026-12-22","2026-12-29")
    assert rows[0][0]=="metadata" and rows[0][3]=="2026-10-01"
    assert "not a platform case" in rows[0][2]
    assert rows[-1][0]=="scope_gap"
def test_enforcement_is_undated_general_information():
    rows=parse(ENFORCEMENT,ENFORCEMENT,b"<main>Enforcement procedure Commission's enforcement powers Non-compliance decision</main>","2026-12-22","2026-12-29")
    assert len(rows)==1 and rows[0][0]=="scope_gap"
