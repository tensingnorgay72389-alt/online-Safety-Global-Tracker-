"""Invocation-specific source coverage metrics. Private offline report, never certification."""
from collections import Counter, defaultdict
from pathlib import Path
import argparse
import json
import sqlite3

from .collection_gate import evaluate as evaluate_collection


def report(db, run=None, *, expected_sources=None):
    db.row_factory = sqlite3.Row
    if not all(db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?", (t,)).fetchone()
               for t in ("sweeps", "sweep_sources")):
        return {"status": "legacy archive; no invocation ledger", "certification": "not established",
                "markets": {}, "release_gate": evaluate_collection(db, run, expected_sources=expected_sources)}
    selected = db.execute("SELECT * FROM sweeps WHERE id=?", (run,)).fetchone() if run else db.execute(
        "SELECT * FROM sweeps ORDER BY started DESC LIMIT 1").fetchone()
    if selected is None:
        return {"status": "no recorded sweep", "certification": "not established", "markets": {},
                "release_gate": evaluate_collection(db, run, expected_sources=expected_sources)}
    groups = defaultdict(lambda: defaultdict(Counter))
    totals = Counter()
    for row in db.execute("SELECT * FROM sweep_sources WHERE sweep=?", (selected["id"],)):
        metrics = Counter(configured=1)
        state = row["state"]
        metrics[state] += 1
        metrics["attempted_routes"] += int(row["attempted"] > 0)
        metrics["routes_with_documents"] += int(row["documents"] > 0)
        metrics["routes_with_failures"] += int(row["failures"] > 0 or state == "failed")
        metrics["routes_with_pending"] += int(row["queued"] > 0 or row["undated"] > 0)
        metrics["requests"] += row["attempted"]
        metrics["documents"] += row["documents"]
        metrics["queued"] += row["queued"]
        metrics["undated"] += row["undated"]
        if row["outcome"] == "Confirmed empty result" and state == "observed":
            metrics["explicit_empty"] += 1
        groups[row["market"]][row["channel"]].update(metrics)
        totals.update(metrics)
    # Optional slice ledger exists on newer archives. Never infer a completed
    # or fully drained source from the fact that the overall scheduler ended.
    slices = None
    if db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='sweep_slices'").fetchone():
        slices = {}
        for phase,count,requests,docs,failures in db.execute(
                "SELECT phase,count(*),sum(attempted),sum(documents),sum(failures) FROM sweep_slices WHERE sweep=? GROUP BY phase",
                (selected["id"],)):
            slices[phase] = dict(slices=count,requests=requests,documents=docs,failures=failures)
        pending = db.execute("""SELECT COALESCE(sum(s.actionable),0) FROM sweep_slices s
            WHERE s.sweep=? AND s.ordinal=(SELECT max(t.ordinal) FROM sweep_slices t
            WHERE t.sweep=s.sweep AND t.source=s.source)""",(selected["id"],)).fetchone()[0]
        totals["actionable_queue"] = pending
    forms = None
    if db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='sweep_source_forms'").fetchone():
        forms = dict(db.execute("SELECT form,sum(documents) FROM sweep_source_forms WHERE sweep=? GROUP BY form",
                                (selected["id"],)).fetchall())
    leads = None
    if db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='source_candidates'").fetchone():
        leads = dict(db.execute("SELECT state,count(*) FROM source_candidates GROUP BY state").fetchall())
    scopes = None
    if db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='sweep_scope_pending'").fetchone():
        scopes = {scope: dict(queued=queued, actionable=actionable)
                  for scope, queued, actionable in db.execute(
                      "SELECT scope,sum(queued),sum(actionable) FROM sweep_scope_pending WHERE sweep=? GROUP BY scope",
                      (selected["id"],))}
    return {
        "pending_task_scope_diagnostics": scopes,
        "release_gate": evaluate_collection(db, selected["id"], expected_sources=expected_sources),
        "candidate_inventory_all_dates": leads,
        "slice_metrics": slices,
        "document_capture_forms": forms,
        "sweep": selected["id"], "cutoff": selected["cutoff"], "status": selected["status"],
        "certification": "not established by source counts; independent recall and legal review required",
        "totals": dict(totals), "markets": {m: {k: dict(v) for k, v in channels.items()} for m, channels in groups.items()}
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("database", type=Path)
    parser.add_argument("--run")
    parser.add_argument("--expect-current-registry", action="store_true",
                        help="Also compare against the current configured weekly registry")
    args = parser.parse_args()
    # Analytics is read-only; no collection, publication or mutation.
    uri = args.database.resolve().as_uri() + "?mode=ro"
    with sqlite3.connect(uri, uri=True) as db:
        if not db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='sweeps'").fetchone():
            print(json.dumps({"status": "legacy archive; no invocation ledger", "certification": "not established",
                              "release_gate": evaluate_collection(db, args.run)}))
            return
        expected = None
        if args.expect_current_registry:
            from .evidence_sources import registry
            expected = registry()
        print(json.dumps(report(db, args.run, expected_sources=expected), ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
