from ts_monitor.global_baseline import plan, public, summary
from ts_monitor.weekly_markets import MARKETS

def test_baseline_scope_partition(tmp_path,monkeypatch):
    p=plan()
    assert len(p['markets'])==138
    assert not {m.lower() for m in p['markets']} & set(MARKETS)
    assert set(p['markets'])=={r.market for r in p['routes']}|set(p['no_configured_routes'])
    ids=[r.id for r in p['routes']]
    assert len(ids)==len(set(ids))
    first=len(set(r.market for r in p['routes']))
    assert len({r.market for r in p['routes'][:first]})==first
    from ts_monitor import global_baseline as gb
    monkeypatch.setattr(gb,'ROOT',tmp_path)
    s=summary(p,tmp_path/'private')
    assert s['attempted_routes']==0 and s['certified_markets']==0

def test_public_urls_reject_sensitive_routes():
    for url in ['file:///etc/passwd','https://user:pw@example.org','https://x.com/a','https://a.local/x','https://127.0.0.1','https://a.org/?api_key=abc']:
        assert not public(url)
    assert public('https://official.gov/docs#page=3') == 'https://official.gov/docs'


def test_export_and_resume_only_public_metadata(tmp_path,monkeypatch):
    import json
    from ts_monitor import global_baseline as gb
    monkeypatch.setattr(gb,'ROOT',tmp_path)
    (tmp_path/'data').mkdir()
    private=tmp_path/'private'
    private.mkdir()
    route=gb.Route('ZA','legislation','Public official body','https://official.gov/docs','catalogue')
    bad={'id':'bad','url':'https://official.gov/a?token=private'}
    row={'market':'ZA','url':route.url,'id':route.id,'status':'pdf_text','checked':'2026-12-28T04:00:00Z','bytes':100,'title':'PRIVATE TITLE','raw':'PRIVATE BODY','final_url':'https://internal.invalid/'}
    (private/'route-audit.jsonl').write_text(json.dumps(row)+'\n'+json.dumps(bad)+'\n')
    output=tmp_path/'data/global_baseline_route_audit.jsonl'
    gb.export_ledger(private,output)
    text=output.read_text()
    assert 'PRIVATE' not in text and 'internal.invalid' not in text and 'token=' not in text
    assert json.loads(text)['id']==route.id
    assert gb.bootstrap(tmp_path/'new-private').read_text()==text
    assert gb.summary({'markets':{'ZA':'South Africa'},'routes':[route],'no_configured_routes':[]},tmp_path/'new-private')['attempted_routes']==1
