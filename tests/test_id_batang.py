from ts_monitor.id_batang import SEED,parse
import pytest
URL="https://berita.batangkab.go.id/detail/16605/pp-tunas"
TITLE="PP TUNAS"
INDEX=f'<a class="cnw-news-item-title" href="{URL}">{TITLE}</a>'.encode()
ARTICLE=f'''<meta property="article:published_time" content="2026-12-29">
<div class="col-md-8"><div><h3 class="color-navy font-rubik">{TITLE}</h3>
<div class="meta"><small>Selasa, 29 Desember 2026</small></div></div>
<div class="font-inter fs-14 text-justify text-color-dark"><p>{"Public body of the ministerial article. "*10}</p></div>
<footer>not body</footer></div>'''.encode()
def test_listing_is_undated_and_scope_limited():
    rows=parse(SEED,INDEX,"2026-12-22","2026-12-28")
    assert rows[0]==("doc",URL,TITLE,"","")
    assert rows[1][0]=="scope_gap"
    with pytest.raises(ValueError,match="index_layout_changed"):
        parse(SEED,INDEX.replace(URL.encode(),b"https://example.org/detail/1/test"))
def test_republication_date_and_body():
    row=parse(URL,ARTICLE,title=TITLE)[0]
    assert row[:4]==("body",URL,TITLE,"2026-12-29")
    assert "not body" not in row[-1]
    with pytest.raises(ValueError,match="publication_date_conflict"):
        parse(URL,ARTICLE.replace(b'content="2026-12-29"',b'content="2026-12-28"'))
    assert parse("https://example.org/detail/16605/pp-tunas",ARTICLE) is None
def test_batang_robots_denied(monkeypatch):
    from ts_monitor import id_batang
    from urllib.robotparser import RobotFileParser
    r=RobotFileParser(); r.parse(["User-agent: *","Disallow: /detail/"])
    monkeypatch.setattr(id_batang,"_robot",r)
    with pytest.raises(ValueError,match="robots_denied"):
        id_batang.special_fetch(URL)
