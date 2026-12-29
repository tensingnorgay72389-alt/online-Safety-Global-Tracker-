from types import SimpleNamespace
import pytest
from ts_monitor import th_ops

SEED = th_ops.SEED
DETAIL = SEED + "/item/15944-artificial-intelligence-2569"
PDF = th_ops.BASE + "/en/content_page/download/10320/15944/16"
TITLE = "แนวทางปัญญาประดิษฐ์"
STAMP = '<div class="field_created">16 Nov 2026<meta itemprop="dateCreated" content="2026-11-16 07:03:36"></div>'
INDEX = f'''<li class="fc_bloglist_item"><h4 class="contentheading"><a href="{DETAIL.removeprefix(th_ops.BASE)}">Truncated</a></h4>
<div class="image"><a><img alt="{TITLE}"></a></div>{STAMP}</li>
<a href="{th_ops.PATH}?start=12">Next</a>'''.encode()
ARTICLE = f'''<h1 class="contentheading">{TITLE}</h1>{STAMP}
<div class="desc-content">ประกาศ ราชกิจจานุเบกษา</div>
<button class="fcfile_downloadFile" onclick="window.open('{PDF.removeprefix(th_ops.BASE)}', '_self')">Download</button>'''.encode()
HEADER = "หน้า ๒๔\nเล่ม ๑๔๓ ตอนพิเศษ ๒๖๑ ง ราชกิจจานุเบกษา ๒ พฤศจิกายน ๒๕๖๙"

def test_index_repost_and_scope():
    rows = th_ops.parse(SEED, INDEX, "2026-11-01", "2026-11-30")
    assert rows[0][0:4] == ("metadata", DETAIL, TITLE+" [OPS archive posting date only]", "2026-11-16")
    assert rows[1][0:4] == ("doc", DETAIL, TITLE, "2026-11-16")
    assert rows[2][0:2] == ("page", SEED+"?start=12")
    assert rows[-1][0] == "scope_gap"
    assert not any(r[0]=="doc" for r in th_ops.parse(SEED,INDEX,"2026-12-22","2026-12-29"))
    with pytest.raises(ValueError,match="publication_date_conflict"):
        th_ops.parse(SEED,INDEX.replace(b"16 Nov",b"15 Nov"))

def test_attachment_has_no_repost_date_and_parent_constraint():
    assert th_ops.parse(DETAIL,ARTICLE,title=TITLE,published="2026-11-16")==[("doc",PDF,TITLE,"","")]
    with pytest.raises(ValueError,match="index_layout_changed"):
        th_ops.parse(DETAIL,ARTICLE.replace(b"/15944/16",b"/99999/16"),title=TITLE)
    with pytest.raises(ValueError,match="publication_date_conflict"):
        th_ops.parse(DETAIL,ARTICLE,title=TITLE,published="2026-11-02")
    assert th_ops.kind(PDF+"?method=view") is None
    assert th_ops.kind("https://other.org/en/content_page/download/10320/15944/16") is None

def test_original_date_and_corrupt_pdf_never_body(monkeypatch):
    monkeypatch.setattr(th_ops,"PdfReader",lambda _:SimpleNamespace(pages=[SimpleNamespace(extract_text=lambda: HEADER+"\n"+chr(15)*8+" corrupt")]))
    rows=th_ops.parse(PDF,b"%PDF-1.7",title=TITLE)
    assert rows[0][3]=="2026-11-02"
    assert [x[0] for x in rows]==["metadata","scope_gap"]
    assert all(not r[4] for r in rows)
    with pytest.raises(ValueError,match="publication_date_conflict"):
        th_ops.parse(PDF,b"%PDF-1.7",title=TITLE,published="2026-11-16")

def test_pdf_clean_and_robots(monkeypatch):
    monkeypatch.setattr(th_ops,"PdfReader",lambda _:SimpleNamespace(pages=[SimpleNamespace(extract_text=lambda: HEADER+"\n"+("เอกสารทางกฎหมาย "*10))]))
    assert th_ops.parse(PDF,b"%PDF-1.7",title=TITLE)[0][0:4]==("body",PDF,TITLE,"2026-11-02")
    from urllib.robotparser import RobotFileParser
    r=RobotFileParser();r.parse(["User-agent: *","Disallow: /en/content_page/download/"])
    monkeypatch.setattr(th_ops,"_robot",r)
    with pytest.raises(ValueError,match="robots_denied"):
        th_ops.special_fetch(PDF)
