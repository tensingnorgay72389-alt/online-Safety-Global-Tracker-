from bs4 import BeautifulSoup
import pytest
from ts_monitor.id_dpr import ALT, CANON, parse, archive_source
from ts_monitor.historical_politics import archive_indexed


def soup(text):
    return BeautifulSoup(text,"html.parser")


def page(path="/news/category/komisi-x", number=1, total=2, datepath="2026/12/23", stamp="2026-12-23T19:32:00.000Z", printed="24 Desember 2026", nextpath=None):
    nxt=f'<a href="{nextpath or path+"?page="+str(number+1)}">Selanjutnya</a>' if number<total else ""
    return soup(f'<link rel="canonical" href="{CANON+path}"><article><a href="/news/{datepath}/example"><h2>Report on gaming</h2><time datetime="{stamp}">{printed}</time></a></article><nav>Halaman {number} dari {total} {nxt}</nav>')


def test_public_alternate_listing_and_wib_boundary():
    path="/news/category/komisi-x"
    rows=parse(ALT+path,page(),False,"2026-12-21","2026-12-27")
    assert rows==[("doc",ALT+"/news/2026/12/23/example","Report on gaming","2026-12-24",""),("page",ALT+path+"?page=2","","","")]
    assert archive_source(ALT+"/news")
    assert "not full verbatim" in archive_indexed(ALT+"/news")


def test_page_bounds_and_pagination():
    path="/news/category/komisi-x"
    rows=parse(ALT+path,page(),False,"2026-12-25","2026-12-27")
    assert len(rows)==1  # entire page dated before requested lower bound
    with pytest.raises(ValueError,match="index_layout_changed"):
        parse(ALT+path+"?page=2",page(),False,"2024-12-28","2026-12-27")
    with pytest.raises(ValueError,match="index_layout_changed"):
        parse(ALT+path,page(nextpath="https://example.com"+path+"?page=2"),False,"2024-12-28","2026-12-27")


def body(stamp="2026-12-23T19:32:00.000Z", printed="24 Desember 2026"):
    p="/news/2026/12/23/example"
    return soup(f'<link rel="canonical" href="{CANON+p}"><meta property="og:url" content="{CANON+p}"><meta property="article:published_time" content="{stamp}"><article lang="id"><h1>Example</h1><time datetime="{stamp}">{printed}</time><div class="prose"><p>This is a synthetic report on an identified parliamentarian and a public policy proposal, not a verbatim transcript.</p></div></article>'),p


def test_article_canonical_and_actual_body():
    doc,p=body()
    rows=parse(ALT+p,doc,True,"2026-12-21","2026-12-27","2026-12-24")
    assert rows[0][:4]==("body",CANON+p,"Example","2026-12-24")
    assert "synthetic report" in rows[0][4]
    with pytest.raises(ValueError,match="publication_date_conflict"):
        parse(ALT+p,doc,True,"2026-12-21","2026-12-27","2026-12-23")


def test_bad_listing_date_remains_undated_not_invented():
    rows=parse(ALT+"/news/category/komisi-x",page(printed="25 Desember 2026"),False,"2026-12-26","2026-12-27")
    assert rows[0][3]==""
    assert rows[1][0]=="page"


def test_public_streamed_article_slots_and_multiple_content_blocks():
    p="/news/2026/12/23/example"
    html=f'<link rel="canonical" href="{CANON+p}"><meta property="og:url" content="{CANON+p}"><meta property="article:published_time" content="2026-12-23T19:32:00Z">'
    html+='<article lang="id"><template id="P:2"></template><template id="P:3"></template><template id="P:7"></template></article>'
    html+='<div hidden id="S:2"><h1>Example</h1></div><script>$RS("S:2","P:2")</script>'
    html+='<div hidden id="S:3"><time datetime="2026-12-23T19:32:00Z">24 Desember 2026</time></div><script>$RS("S:3","P:3")</script>'
    html+='<div hidden id="S:7"><div class="prose">First synthetic discussion paragraph on public oversight of games.</div><div class="prose">Second substantive paragraph after a publisher page separator.</div></div><script>$RS("S:7","P:7")</script>'
    html+='<div class="prose">Unrelated sidebar</div>'
    rows=parse(ALT+p,soup(html),True,"2026-12-21","2026-12-27","2026-12-24")
    assert "First synthetic" in rows[0][4] and "Second substantive" in rows[0][4] and "Unrelated sidebar" not in rows[0][4]
