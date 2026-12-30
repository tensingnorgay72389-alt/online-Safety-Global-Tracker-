"""Regression checks for verified TRC native HTML and JDIH first-page metadata."""
import pytest
from email.message import Message
from ts_monitor import kh_trc as t, id_formation as f, id_jdih
from ts_monitor.official_records import parse_page, index_urls
from ts_monitor.evidence_sources import Source, registry

SRC = Source("kh", "regulator_newsroom", "TRC", t.ENGLISH_SEED)
DAY = "2026-12-29"
TITLE = "សេចក្តីជូនដំណឹង សុវត្ថិភាពអនឡាញ"

def listing(items, pages=()):
    html = ["<main><ul>"]
    for ident, iso, local in items:
        html.append(f'<li><a href="/km/media/news-releases/{ident}-news-release"><article><h3>{TITLE}</h3><time datetime="{iso}T00:00:00.000Z"><p>published on:</p>{local}</time></article></a></li>')
    html.append("</ul>")
    for p in pages:
        html.append(f'<a href="/km/media/news-releases/{p}">more</a>')
    html.append("</main>")
    return "".join(html).encode()


def test_trc_identity_route_date_and_navigation():
    assert index_urls(SRC, "2026-12-23", "2026-12-30") == [t.SEED]
    rows = list(parse_page(t.SEED, listing([(24, DAY, "២៩ ធ្នូ ២០២៦"),(23,"2026-08-21","២១ សីហា ២០២៦")], [2, "/3"]),
                           "text/html", SRC, since="2026-12-23", until="2026-12-30"))
    assert [r[0] for r in rows] == ["doc","metadata","page"]
    assert rows[0][3] == DAY and rows[1][3] == "2026-08-21"
    assert rows[-1][1] == t.SEED+"/2"
    assert t.native_url(t.ENGLISH_SEED+"23-news-release") == t.SEED+"/23-news-release"
    assert t.native_url(t.ENGLISH_SEED+"2") == t.SEED+"/2"
    assert t.native_url(t.ENGLISH_SEED+"23-news-release?x=1") is None
    assert not t.key(t.SEED+"/100")
    assert not t.key(t.SEED+"/24-news-release?lang=en")
    assert not t.key("https://evil.test/km/media/news-releases/24-news-release")
    assert len([r for r in registry() if r.url in t.SEEDS]) == 1


def test_trc_detail_requires_matching_publisher_calendar_date():
    desc = "នេះជាអត្ថបទសាកល្បងសម្រាប់ការធ្វើតេស្តប៉ុណ្ណោះ " * 4
    html = f'<main><article class="prose"><h2>{TITLE}</h2><time class="dateline" datetime="{DAY}T00:00:00.000Z">២៩ ធ្នូ ២០២៦</time><p>{desc}</p><nav>navigation</nav></article></main>'.encode()
    u = t.SEED+"/24-news-release"
    r, = parse_page(u, html, "text/html", SRC, detail=True, listing_published=DAY)
    assert r[0] == "body" and r[3] == DAY and desc.strip() in r[4]
    assert "navigation" not in r[4]
    with pytest.raises(ValueError, match="publication_date_conflict"):
        list(parse_page(u, html, "text/html", SRC, detail=True, listing_published="2026-12-28"))
    with pytest.raises(ValueError, match="missing_publication_date"):
        list(parse_page(u, html, "text/html", SRC, detail=True))
    with pytest.raises(ValueError, match="publication_date_conflict"):
        list(parse_page(t.SEED, listing([(24, DAY, "២៨ ធ្នូ ២០២៦")]), "text/html", SRC))
    with pytest.raises(ValueError, match="index_layout_changed"):
        list(parse_page(t.SEED, b"<main>Loading...</main>", "text/html", SRC))


def test_trc_pager_gap_and_no_external_links():
    html = listing([(24, DAY, "២៩ ធ្នូ ២០២៦")], [11])
    rows = list(parse_page(t.SEED+"/10", html, "text/html", SRC, since="2026-12-23"))
    assert rows[-1][0] == "scope_gap"
    with pytest.raises(ValueError, match="index_layout_changed"):
        list(parse_page(t.SEED, listing([(24, DAY, "២៩ ធ្នូ ២០២៦")], [3]), "text/html", SRC))
    with pytest.raises(ValueError, match="index_layout_changed"):
        list(parse_page(t.SEED, listing([(24, DAY, "២៩ ធ្នូ ២០២៦"),(24,DAY,"២៩ ធ្នូ ២០២៦")]), "text/html", SRC))


def test_trc_fetch_robot_scope(monkeypatch):
    class R:
        def __init__(self,u,data,mime):
            self.u=u;self.data=data;self.headers=Message();self.headers["Content-Type"]=mime
        def geturl(self):return self.u
        def read(self,*args):return self.data
        def __enter__(self):return self
        def __exit__(self,*args):pass
    class O:
        def __init__(self,allowed):
            self.allowed=allowed;self.calls=[]
        def open(self,request,timeout):
            u=request.full_url;self.calls.append(u)
            if u.endswith("/robots.txt"):
                return R(u,b"User-agent: *\nAllow: /\n" if self.allowed else b"User-agent: *\nDisallow: /\n","text/plain")
            return R(u,b"<main>fixture</main>","text/html")
    monkeypatch.setattr(t,"_robot",None);monkeypatch.setattr(t,"_last",None)
    monkeypatch.setattr(t.request_budget,"sleep",lambda *a:None)
    allowed=O(True);monkeypatch.setattr(t,"build_opener",lambda *a:allowed)
    assert t.special_fetch(t.SEED)[1]==b"<main>fixture</main>"
    assert allowed.calls==[t.ROOT+"/robots.txt",t.SEED]
    assert t.special_fetch(t.ENGLISH_SEED+"23-news-release")[0]==t.SEED+"/23-news-release"
    assert allowed.calls[-1]==t.SEED+"/23-news-release"
    with pytest.raises(ValueError,match="public_endpoint_unverified"):
        t.special_fetch(t.SEED+"/99")
    monkeypatch.setattr(t,"_robot",None);monkeypatch.setattr(t,"_last",None)
    blocked=O(False);monkeypatch.setattr(t,"build_opener",lambda *a:blocked)
    with pytest.raises(ValueError, match="robots_denied"):
        t.special_fetch(t.SEED)
    assert blocked.calls==[t.ROOT+"/robots.txt"]


def formation(n=23,year="2026"):
    return f'<div>Menampilkan 1 - 1 dari {n} dokumen</div><table><tbody><tr><td>1</td><td>Uji Publik Rancangan Uji</td><td>{year}</td><td>Kementerian</td><td><a href="/dokumen-pembentukan-puu/detail/122">Detail</a></td></tr></tbody></table>'.encode()


def test_formation_metadata_and_gap_not_certified():
    for seed in f.SEEDS:
        src = Source("id","consultation","JDIH",seed)
        rows = list(parse_page(seed,formation(),"text/html",src,since="2026-12-23"))
        assert [r[0] for r in rows] == ["metadata","scope_gap"]
        assert rows[0][3] == "" and "year 2026" in rows[0][2] and rows[1][3]=="2026-12-23"
        assert "1 of 23" in rows[1][2]
        assert seed in id_jdih.SEEDS
        assert len([s for s in registry() if s.url==seed])==1
        with pytest.raises(ValueError,match="public_endpoint_unverified"):
            list(parse_page(seed+"?page=2",formation(),"text/html",src))
        with pytest.raises(ValueError,match="index_layout_changed"):
            list(parse_page(seed,formation(year="unknown"),"text/html",src))
        with pytest.raises(ValueError,match="robots_denied"):
            id_jdih.special_fetch(seed+"?page=2")
