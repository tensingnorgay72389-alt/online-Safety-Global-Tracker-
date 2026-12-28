from ts_monitor.global_baseline import plan, public, summary
from ts_monitor.weekly_markets import MARKETS

def test_baseline_scope_partition(tmp_path):
    p=plan()
    assert len(p['markets'])==138
    assert not {m.lower() for m in p['markets']} & set(MARKETS)
    assert set(p['markets'])=={r.market for r in p['routes']}|set(p['no_configured_routes'])
    ids=[r.id for r in p['routes']]
    assert len(ids)==len(set(ids))
    first=len(set(r.market for r in p['routes']))
    assert len({r.market for r in p['routes'][:first]})==first
    s=summary(p,tmp_path)
    assert s['attempted_routes']==0 and s['certified_markets']==0

def test_public_urls_reject_sensitive_routes():
    for url in ['file:///etc/passwd','https://user:pw@example.org','https://x.com/a','https://a.local/x','https://127.0.0.1','https://a.org/?api_key=abc']:
        assert not public(url)
    assert public('https://official.gov/docs#page=3') == 'https://official.gov/docs'
