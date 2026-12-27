from ts_monitor import benchmark_probe as bp
from urllib.error import HTTPError

C={"id":"q","market":"MY","channel":"parliament_question","title":"Question",
   "urls":["https://example.org/public"],"event_date":"2026-12-23","date_kind":"published","text_cues":["games","spending"]}

def test_child_one_fetch_two_checks(monkeypatch):
    calls=[]
    def fetch(url):
        calls.append(url);return url,b"<main>games spending</main>","text/html"
    monkeypatch.setattr(bp,"fetch",fetch)
    monkeypatch.setattr(bp,"parse_page",lambda *a,**k:[("body",C["urls"][0],"title","2026-12-23","games spending")])
    a=dict(C,id="a",channel="government_response",text_cues=["missing cue"])
    rows=bp.child([C,a])
    assert len(calls)==1 and len(rows)==2
    assert rows[0]["transport"]=="retrieved" and rows[0]["cue_status"]=="all_match"
    assert rows[0]["publication_date_status"]=="match"
    assert rows[1]["cue_status"]=="not_all_match"
    assert "games spending" not in str(rows)

def test_http_error_not_misclassified_empty(monkeypatch):
    def denied(url):
        raise HTTPError(url,403,"Forbidden",None,None)
    monkeypatch.setattr(bp,"fetch",denied)
    row=bp.child([C])[0]
    assert row["transport"]=="HTTP 403" and row["cue_status"]=="not_evaluated"
    assert "parser" not in row
