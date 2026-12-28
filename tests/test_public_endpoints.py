import hashlib
import json
from datetime import datetime, timezone
from dataclasses import asdict
from urllib.error import HTTPError

import pytest

from ts_monitor import archive, official_records, evidence_sources
from ts_monitor import kh_pru as pru
from ts_monitor import public_endpoints as public

RUN=datetime(2026,12,30,10,5,tzinfo=timezone.utc)
TERMS=b"Fixture terms permit metadata collection."
ROBOTS=b"User-agent: *\nAllow: /\n"
AD=b'<html><head><link rel="https://api.w.org/" href="https://pressocm.gov.kh/wp-json/"><link rel="alternate" type="application/rss+xml" href="https://pressocm.gov.kh/feed"></head><body></body></html>'

def approve(root,endpoint=public.PRU_WP,**overrides):
    path=root/public.POLICY_FILE
    path.parent.mkdir(parents=True,exist_ok=True)
    row=dict(approved=True,retention="metadata_only",advertising_page=endpoint.advertising_page,
             advertised_url=endpoint.advertised_url,basis="reviewed_publisher_terms_allow_automated_metadata",
             terms_url=endpoint.origin+"/terms-fixture",terms_sha256=hashlib.sha256(TERMS).hexdigest(),
             reviewed_at=datetime.now(timezone.utc).date().isoformat())
    row.update(overrides)
    path.write_text(json.dumps({endpoint.url:row}))
    path.chmod(0o600)
    return path

def post(ident=129718, stamp="2026-12-25T07:30:00", **overrides):
    row=dict(id=ident,date_gmt=stamp,link=f"https://pressocm.gov.kh/archives/{ident}",
             title={"rendered":"Cabinet decision · fixture"},status="publish",content={"protected":False})
    row.update(overrides)
    return row

def page_data(posts,total=None,pages=None):
    n=len(posts) if total is None else total
    return json.dumps(dict(total=n,pages=(n+pru.PAGE_SIZE-1)//pru.PAGE_SIZE if pages is None else pages,posts=posts)).encode()

def fixture_transport(calls,*,robots=ROBOTS,ad=AD,terms=TERMS,endpoint=public.PRU_WP, content=None):
    def get(url,accept):
        calls.append(url)
        if url.endswith("/robots.txt"):
            return robots,{"Content-Type":"text/plain"}
        if url.endswith("/terms-fixture"):
            return terms,{"Content-Type":"text/plain"}
        if url==endpoint.advertising_page:
            return ad,{"Content-Type":"text/html"}
        raw=content if content is not None else json.dumps([post()]).encode()
        return raw,{"Content-Type":"application/json" if endpoint.kind=="wordpress" else "application/rss+xml",
                    "X-WP-Total":"1","X-WP-TotalPages":"1"}
    return get

@pytest.fixture
def no_delay(monkeypatch):
    monkeypatch.setattr(public.time,"sleep",lambda *_:None)

def test_no_opt_in_default_and_exact_route_only(tmp_path,monkeypatch):
    monkeypatch.setattr(evidence_sources,"ROOT",tmp_path)
    assert public.opted_in(tmp_path)==[]
    assert public.endpoint_for_url("https://pressocm.gov.kh/wp-json/wp/v2/posts?context=edit")==public.PRU_WP
    url=pru.page_url("2026-12-23","2026-12-30")
    assert pru.key(url)==("2026-12-23","2026-12-30",1)
    assert pru.key(url+"&context=edit") is None
    with pytest.raises(ValueError, match="not_approved"):
        public.PolicyGate().get(tmp_path,public.PRU_WP,url,get=lambda *_:pytest.fail("network on no approval"))
    with pytest.raises(ValueError, match="unverified"):
        pru.fetch(tmp_path,"https://pressocm.gov.kh/wp-json/wp/v2/posts?context=edit")

@pytest.mark.parametrize("override",[
    {"approved":False},{"retention":"full_text"},{"terms_url":"https://other.example/terms"},
    {"terms_sha256":"bad"},{"reviewed_at":"2020-01-01"},{"basis":"public_means_allowed"}])
def test_bad_approval_stays_disabled(tmp_path,override):
    approve(tmp_path,**override)
    assert not public.opted_in(tmp_path)

@pytest.mark.parametrize("kwargs,error",[
    ({"robots":b"User-agent: *\nAllow: /\nDisallow: /wp-json/"},"robots_denied"),
    ({"robots":b"User-agent: *\nDisallow: /*?*"},"robots_unverified"),
    ({"robots":b"<html>interstitial</html>"},"robots_unverified"),
    ({"terms":b"changed"},"terms_changed"),
    ({"ad":b"<html><head></head></html>"},"not_advertised"),
])
def test_gate_refusal_never_calls_endpoint(tmp_path,no_delay,kwargs,error):
    approve(tmp_path)
    calls=[]; url=pru.page_url("2026-12-23","2026-12-30")
    with pytest.raises(ValueError,match=error):
        public.PolicyGate().get(tmp_path,public.PRU_WP,url,get=fixture_transport(calls,**kwargs))
    assert url not in calls

def test_gate_caches_policy_and_stops_on_rate_limit(tmp_path,no_delay):
    approve(tmp_path)
    gate=public.PolicyGate(); calls=[]
    url=pru.page_url("2026-12-23","2026-12-30")
    get=fixture_transport(calls)
    gate.get(tmp_path,public.PRU_WP,url,get=get)
    second=pru.page_url("2026-12-23","2026-12-30",2)
    def limited(u,a):
        calls.append(u)
        raise HTTPError(u,429,"Rate limit",None,None)
    with pytest.raises(HTTPError):
        gate.get(tmp_path,public.PRU_WP,second,get=limited)
    assert calls==[public.PRU_WP.origin+"/robots.txt",public.PRU_WP.origin+"/terms-fixture",
                   public.PRU_WP.advertising_page,url,second]

def test_exact_metadata_pagination_and_known_positive():
    url=pru.page_url("2026-12-23","2026-12-30")
    assert pru.rows(url,page_data([post()]))[0]==(
        "metadata","https://pressocm.gov.kh/archives/129718","Cabinet decision · fixture","2026-12-25T07:30:00Z","")
    assert pru.rows(url,page_data([post()]))[1][0]=="scope_gap"
    posts=[post(129700+i) for i in range(pru.PAGE_SIZE)]
    assert pru.rows(url,page_data(posts,total=51))[-1]==(
        "page",pru.page_url("2026-12-23","2026-12-30",2),"","","")
    outside=post(stamp="2026-12-22T23:00:00")
    assert not any(r[0]=="metadata" for r in pru.rows(url,page_data([outside])))

@pytest.mark.parametrize("row",[
    post(content={"protected":True}),post(status="private"),
    post(link="https://other.example/archives/129718"),
    post(link="https://pressocm.gov.kh/archives/1"),
    post(stamp="2026-06-25T07:30:00"),
    post(content={"protected":False,"rendered":"unexpected article body"}),
])
def test_parser_fail_closed(row):
    with pytest.raises(ValueError,match="index_layout_changed"):
        pru.rows(pru.page_url("2026-12-23","2026-12-30"),page_data([row]))

def test_real_archive_entry_metadata_not_body_and_actual_wire_digest(tmp_path,monkeypatch,no_delay):
    approve(tmp_path)
    calls=[]; gate=public.PolicyGate()
    raw=json.dumps([post()],ensure_ascii=False).encode()
    get=fixture_transport(calls,content=raw)
    class Adapter:
        def get(self,root,endpoint,url):return gate.get(root,endpoint,url,get=get)
    monkeypatch.setattr(pru,"GATE",Adapter())
    # The actual scheduler -> official_records.parse_page path. The GET
    # transport is a replay; no external requests.
    source=evidence_sources.Source("kh","publisher_metadata",public.PRU_WP.institution,public.PRU_WP.url)
    path=tmp_path/"ledger.db"; archive.connect(path).close()
    result=archive.collect_source(source,archive.time.monotonic()+10,path,
        getter=lambda u:pru.fetch(tmp_path,u,gate=Adapter()),cutoff=RUN)
    assert result["documents"]==0 and result["failures"]==1
    with archive.connect(path) as db:
        assert db.execute("SELECT COUNT(*) FROM documents").fetchone()[0]==0
        assert db.execute("SELECT COUNT(*) FROM evidence_claim_links").fetchone()[0]==0
        candidates={r["url"]:r["state"] for r in db.execute("SELECT * FROM source_candidates")}
        assert candidates["https://pressocm.gov.kh/archives/129718"]=="metadata_current"
        assert candidates["https://pressocm.gov.kh/archives/129718#body-unverified"]=="scope_gap"
        row=db.execute("SELECT response_sha256,response_bytes FROM evidence_attempts").fetchone()
        assert tuple(row)==(hashlib.sha256(raw).hexdigest(),len(raw))

def test_rss_strips_protected_content_and_no_horizon_certification(tmp_path,no_delay):
    endpoint=public.PRU_RSS
    approve(tmp_path,endpoint)
    content=b'<rss><channel><item><title>Official release</title><link>https://pressocm.gov.kh/archives/129718</link><pubDate>Fri, 25 Dec 2026 15:00:00 +0700</pubDate><description>Do not retain me</description></item></channel></rss>'
    gate=public.PolicyGate(); calls=[]
    replay=fixture_transport(calls,endpoint=endpoint,content=content)
    class Adapter:
        def get(self,root,endpoint,url):return gate.get(root,endpoint,url,get=replay)
    _,sanitized,mime=pru.fetch(tmp_path,endpoint.url,gate=Adapter())
    assert b"Do not retain" not in sanitized
    rows=pru.rows(endpoint.url,sanitized)
    assert rows[0][0]=="metadata" and rows[-1][1].endswith("#feed-horizon-unverified")
    assert not any(row[0]=="body" or row[0]=="doc" for row in rows)


def test_registry_preserves_original_route_and_opt_in_is_additive(monkeypatch):
    baseline=evidence_sources.registry()
    original="https://pressocm.gov.kh/en/archives/category/general-news"
    assert any(s.url==original for s in baseline)
    monkeypatch.setattr(public,"opted_in",lambda root:[public.PRU_WP,public.PRU_RSS])
    expanded=evidence_sources.registry()
    assert len(expanded)==len(baseline)+2
    assert set(s.id for s in baseline).issubset(s.id for s in expanded)
    assert {s.url for s in expanded if s.kind=="publisher_metadata"}=={
        public.PRU_WP.url,public.PRU_RSS.url}


def test_approval_file_must_be_private(tmp_path):
    path=approve(tmp_path)
    path.chmod(0o644)
    assert not public.opted_in(tmp_path)


def test_nonredirecting_transport():
    assert public.NoRedirect().redirect_request(None,None,None,None,None,None) is None
