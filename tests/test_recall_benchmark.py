import json
from pathlib import Path

from ts_monitor.archive import connect
from ts_monitor.recall_benchmark import evaluate, url_key
from ts_monitor.weekly_markets import MARKETS
from ts_monitor.paths import repo_root

C = dict(id="pos", market="NP", channel="parliament_question", title="Question",
         urls=["https://www.example.org/Q%20one?a=2&b=1#page=2"],
         event_aliases=["https://example.org/index?bill=1"], event_date="2026-12-23",
         event_type="Question", date_kind="published", text_cues=["नेपाल", "बिल"])
M = {"as_of": "2026-12-28", "method": "fixture", "cases": [C],
     "comparison_window": {"from": "2026-12-18", "through": "2026-12-24"}}
O = {"profiles": [], "items": []}


def test_public_manifest_covers_priority_markets_and_nonlegislative_channels():
    m = json.loads((repo_root()/"config/known_positive_benchmarks.json").read_text())
    ids = [x["id"] for x in m["cases"]]
    assert len(ids)==len(set(ids))
    assert {x["market"].lower() for x in m["cases"]} >= MARKETS
    assert {x["channel"] for x in m["cases"]} >= {
        "consultation", "government_response", "parliament_question", "enforcement", "legislation"}
    for row in m["cases"]:
        assert all(u.startswith("https://") and url_key(u) for u in row["urls"])


def test_url_matching_preserves_document_ids_and_query_keys():
    assert url_key("https://WWW.example.org/Q%20one?b=1&a=2&utm_source=x#page=90") == url_key(C["urls"][0])
    assert url_key("https://example.org/a%2Fb") != url_key("https://example.org/a/b")
    assert url_key("https://example.org/leg?bill=2") != url_key("https://example.org/leg?bill=1")
    assert url_key("https://example.org/%7Eabc/") == url_key("https://example.org/~abc")
    assert not url_key("file:///tmp/foo") and not url_key("https://user:pass@example.org/")


def test_old_source_reference_is_not_a_matched_knowledge_event():
    rows = [dict(market="NP", url=C["urls"][0], event="Question", published=""),
            dict(market="TH", url=C["urls"][0], event="Question", published=C["event_date"]),
            dict(market="NP", url=C["urls"][0], event="Response", published=C["event_date"])]
    current = [dict(market="NP",url=C["event_aliases"][0],kind="Question",date=C["event_date"])]
    result = evaluate(M, rows, O, [], current_events=current)
    case = result["cases"][0]
    assert case["legacy_event"]=="date_matches_type_differs"
    assert case["dashboard_event"]=="dated_event"
    assert case["corpus"]=="not_evaluated" and not result["source_corpus_evaluated"]
    assert result["comparison_window"]["cases"]==1
    assert "not established" in result["certification"]


def test_corpus_requires_document_not_index_and_checks_date_and_content(tmp_path):
    db=connect(tmp_path/"evidence.db")
    # A matching landing/index page does not demonstrate retrieval of the actual document.
    def insert(i, url, published, text):
        db.execute("INSERT INTO documents VALUES(?,?,?,?,?,?,?,?)",
                   (str(i), "np", url, "fixture", published, "2026-12-25", text, str(i)))
        db.commit()
    insert(1,C["event_aliases"][0],C["event_date"],"नेपाल बिल")
    assert evaluate(M,[],O,[],db=db)["cases"][0]["corpus"]=="not_found_in_corpus"
    insert(2,C["urls"][0],"2026-12-20","नेपाल बिल")
    assert evaluate(M,[],O,[],db=db)["cases"][0]["corpus"]=="document_date_differs"
    insert(3,C["urls"][0],C["event_date"],"नेपाल")
    assert evaluate(M,[],O,[],db=db)["cases"][0]["corpus"]=="document_text_cues_unconfirmed"
    insert(4,C["urls"][0],C["event_date"],"नेपाल बिल")
    checked=evaluate(M,[],O,[],db=db)
    assert checked["cases"][0]["corpus"]=="document_text_cues_match"
    assert "नेपाल बिल" not in str(checked)
    db.close()
