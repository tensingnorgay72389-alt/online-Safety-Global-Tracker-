"""Known-positive evidence benchmark, not a certification or automatic live scrape.

A separate curated primary-source list tests published-record presence and, when
a local authorised corpus is supplied, actual document evidence. Historical
register presence never counts as collector retrieval. A shared URL is not a
matched dated event unless jurisdiction, date and event type match.
"""
from collections import Counter, defaultdict
from pathlib import Path
from urllib.parse import urlsplit, quote, parse_qsl, urlencode
import argparse
import json
import re
import sqlite3
import unicodedata

from .paths import repo_root

ROOT = repo_root()
UNRESERVED = frozenset("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~")
TRACKING = {"fbclid", "gclid", "trk", "_ga", "mc_cid", "mc_eid"}


def url_key(url):
    if not isinstance(url, str):
        return ""
    try:
        p = urlsplit(url.strip())
        if p.scheme not in {"http", "https"} or not p.hostname or p.username or p.password:
            return ""
        host = p.hostname.lower().removeprefix("www.")
        if p.port and p.port not in (80, 443):
            host += ":" + str(p.port)
        path = quote(p.path or "/", safe="/%:@!$&'()*+,;=-._~")
        # Decode equivalent unreserved characters; do not collapse encoded slash.
        path = re.sub(r"%([0-9a-fA-F]{2})",
                      lambda m: chr(int(m[1], 16)) if chr(int(m[1], 16)) in UNRESERVED else m[0].upper(), path)
        query = urlencode(sorted((k, v) for k, v in parse_qsl(p.query, keep_blank_values=True)
                                 if not k.lower().startswith("utm_") and k.lower() not in TRACKING))
        return host + (path.rstrip("/") or "/") + ("?" + query if query else "")
    except ValueError:
        return ""


def market_key(v):
    return str(v or "").upper().replace("_", "-")


def evidence_keys(case, *, events=False):
    return {url_key(x) for x in case["urls"] + (case.get("event_aliases", []) if events else [])} - {""}


def norm(text):
    return " ".join(unicodedata.normalize("NFKC", str(text or "")).casefold().split())


def event_status(case, rows, *, historic=False):
    target = evidence_keys(case, events=True)
    found = [r for r in rows if market_key(r.get("market")) == case["market"]
             and url_key(r.get("url")) in target]
    if not found:
        return "no_matching_url"
    if not case.get("event_date"):
        return "source_url_only"
    dates = [r for r in found if r.get("date" if historic else "published") == case["event_date"]]
    kinds = {norm(case.get("event_type"))}
    # A written answer is often labelled a Response, but not a generic ministerial statement.
    if "response" in kinds:
        kinds.add("government response")
    if any(norm(r.get("kind" if historic else "event")) in kinds for r in dates):
        return "dated_event"
    if dates:
        return "date_matches_type_differs"
    if any(not r.get("date" if historic else "published") for r in found):
        return "url_date_missing"
    return "url_other_date"


def register_status(case, canonical, historical, summaries):
    """Presence in instrument inventory / independent reviewed source, not crawl recall."""
    target = evidence_keys(case, events=True)
    found = []
    for r in canonical:
        if market_key(r.get("jurisdiction_id")) != case["market"]:
            continue
        if url_key(r.get("source_url")) in target or any(
                url_key(m.get("source_url")) in target for m in r.get("milestones", [])):
            found.append("canonical")
            break
    if any(market_key(r.get("market")) == case["market"] and
           any(url_key(u) in target for u in r.get("sources", [])) for r in historical):
        found.append("historical_candidate")
    jurisdiction = {r["id"]: market_key(r.get("jurisdiction_id")) for r in canonical}
    jurisdiction.update({r["id"]: market_key(r.get("market")) for r in historical})
    if any(jurisdiction.get(r.get("id")) == case["market"] and
           any(url_key(u) in target for u in r.get("urls", [])) for r in summaries):
        found.append("expanded_review")
    return found


def corpus_index(db, cases):
    """Only read metadata for scoped markets; read content only for matched URLs."""
    index = defaultdict(list)
    markets = sorted({c["market"] for c in cases})
    wanted = {(c["market"], u) for c in cases for u in evidence_keys(c)}
    placeholders = ",".join("?" for _ in markets)
    if not markets:
        return index
    db.row_factory = sqlite3.Row
    for row in db.execute(f"SELECT id, market, url, published FROM documents WHERE upper(market) IN ({placeholders})", markets):
        key = (market_key(row["market"]), url_key(row["url"]))
        if key in wanted:
            index[key].append(dict(row))
    return index


def corpus_status(db, index, case):
    if db is None:
        return "not_evaluated"
    rows = [r for u in evidence_keys(case) for r in index.get((case["market"], u), [])]
    if not rows:
        return "not_found_in_corpus"
    expected = [norm(x) for x in case.get("text_cues", [])]
    outcomes = []
    for r in rows:
        if case.get("date_kind") == "published" and case.get("event_date") and r["published"] != case["event_date"]:
            outcomes.append("document_date_differs")
            continue
        body = db.execute("SELECT content FROM documents WHERE id=?", (r["id"],)).fetchone()
        content = norm(body[0] if body else "")
        if not content:
            outcomes.append("empty_content")
        elif not expected:
            outcomes.append("document_present_unchecked_text")
        elif all(cue in content for cue in expected):
            outcomes.append("document_text_cues_match")
        else:
            outcomes.append("document_text_cues_unconfirmed")
    order = ["document_text_cues_match", "document_present_unchecked_text",
             "document_text_cues_unconfirmed", "empty_content", "document_date_differs"]
    return next(status for status in order if status in outcomes)


def evaluate(manifest, archive, overlay, canonical, summaries=(), db=None, current_events=None):
    cases = manifest["cases"]
    if len({c["id"] for c in cases}) != len(cases):
        raise ValueError("duplicate benchmark identifiers")
    if any(not evidence_keys(c) or c["market"] != market_key(c["market"]) for c in cases):
        raise ValueError("invalid benchmark market or public URL")
    index = corpus_index(db, cases) if db is not None else {}
    results = []
    for c in cases:
        legacy = event_status(c, archive)
        curated = event_status(c, overlay["items"], historic=True)
        dashboard = event_status(c, current_events if current_events is not None else overlay["items"], historic=True)
        records = register_status(c, canonical, overlay["profiles"], summaries)
        raw = corpus_status(db, index, c)
        results.append({"id": c["id"], "market": c["market"], "channel": c["channel"],
                        "title": c["title"], "url": c["urls"][0], "event_date": c.get("event_date", ""),
                        "date_kind": c.get("date_kind", "event"),
                        "legacy_event": legacy, "reviewed_event": curated, "dashboard_event": dashboard, "inventory": records,
                        "corpus": raw})
    def counts(rows):
        return {"cases": len(rows), "legacy_events": dict(Counter(r["legacy_event"] for r in rows)),
                "reviewed_events": dict(Counter(r["reviewed_event"] for r in rows)),
                "dashboard_events": dict(Counter(r["dashboard_event"] for r in rows)),
                "inventory_with_source": sum(bool(r["inventory"]) for r in rows),
                "any_dashboard_reference": sum(r["dashboard_event"] != "no_matching_url" or bool(r["inventory"]) for r in rows),
                "corpus": dict(Counter(r["corpus"] for r in rows))}
    markets = {m:counts([r for r in results if r["market"]==m]) for m in sorted({r["market"] for r in results})}
    channels = {m:counts([r for r in results if r["channel"]==m]) for m in sorted({r["channel"] for r in results})}
    window = manifest.get("comparison_window", {})
    in_window = [r for r in results if r["event_date"] and window.get("from", "9999") <= r["event_date"] <= window.get("through", "")]
    return {"as_of": manifest["as_of"], "method": manifest["method"],
            "certification": "not established; nonrepresentative known-positive checks",
            "source_corpus_evaluated": db is not None, "dashboard_model_evaluated": current_events is not None, "summary": counts(results),
            "comparison_window": {**window, **counts(in_window)},
            "markets": markets, "channels": channels, "cases": results}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--manifest", type=Path, default=ROOT/"config/known_positive_benchmarks.json")
    parser.add_argument("--archive", type=Path, default=ROOT/"dashboard/data/weekly.json")
    parser.add_argument("--overlay", type=Path, default=ROOT/"dashboard/src/explore/reviewedHistory.json")
    parser.add_argument("--register", type=Path, default=ROOT/"dashboard/data/regulations.json")
    parser.add_argument("--summaries", type=Path, help="Optional generated public detailed-summary source list")
    parser.add_argument("--current-events", type=Path, help="Optional complete public dashboard timeline metadata")
    parser.add_argument("--archive-db", type=Path, help="Optional authorised local evidence corpus; private output only")
    args = parser.parse_args()
    read = lambda p: json.loads(p.read_text())
    archive = read(args.archive)["events"]
    overlay = read(args.overlay)
    canonical = read(args.register)["regulations"]
    summaries = read(args.summaries) if args.summaries else []
    db = None
    try:
        if args.archive_db:
            db = sqlite3.connect(args.archive_db.resolve().as_uri() + "?mode=ro", uri=True)
        result = evaluate(read(args.manifest), archive, overlay, canonical, summaries, db,
                          current_events=read(args.current_events) if args.current_events else None)
        print(json.dumps(result, ensure_ascii=False, indent=2))
    finally:
        if db is not None:
            db.close()


if __name__ == "__main__":
    main()
