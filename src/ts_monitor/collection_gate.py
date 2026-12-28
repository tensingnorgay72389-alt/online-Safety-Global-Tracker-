"""Private, invocation-specific acquisition gate; no recall certification.

The gate deliberately distinguishes collection from substantive classification.
It reads existing ledgers only, performs no collection, and authorizes neither
public release nor notifications. Counts are route-document occurrences: one
evidence document may have more than one origin.
"""
from collections import Counter, defaultdict
from datetime import datetime, timezone, timedelta
import sqlite3

from .weekly_markets import WEEKLY_LOOKBACK_DAYS

KNOWN_FORMS = frozenset({"listing_body", "detail_body", "image_ocr", "pdf_partial", "pdf_text"})
BODY_FORMS = frozenset({"detail_body", "pdf_text"})
EMPTY_OUTCOMES = frozenset({"Confirmed empty result", "No records in window"})


def _table(db, name):
    return bool(db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?", (name,)).fetchone())


def _stamp(value):
    try:
        stamp = datetime.fromisoformat(str(value).replace("Z", "+00:00"))
        return stamp.astimezone(timezone.utc) if stamp.tzinfo is not None else None
    except (TypeError, ValueError):
        return None


def _rows(db, run):
    forms = defaultdict(Counter)
    if _table(db, "sweep_source_forms"):
        for source, form, count in db.execute(
                "SELECT source,form,documents FROM sweep_source_forms WHERE sweep=?", (run,)):
            forms[source][form] += count
    actionable = {}
    slice_failures = Counter()
    if _table(db, "sweep_slices"):
        for source, pending in db.execute("""SELECT s.source,s.actionable FROM sweep_slices s
            WHERE s.sweep=? AND s.ordinal=(SELECT max(t.ordinal) FROM sweep_slices t
            WHERE t.sweep=s.sweep AND t.source=s.source)""", (run,)):
            actionable[source] = pending
        for source, failures in db.execute(
                "SELECT source,sum(failures) FROM sweep_slices WHERE sweep=? GROUP BY source", (run,)):
            slice_failures[source] = failures or 0
    result = {}
    for row in db.execute("SELECT * FROM sweep_sources WHERE sweep=?", (run,)):
        route = dict(row)
        sid = route["source"]
        route["forms"] = dict(forms[sid])
        route["actionable"] = actionable.get(sid)
        route["slice_failures"] = slice_failures[sid]
        result[sid] = route
    return result


def _assess(row):
    """Independent flags preserve failures even if some usable bodies arrived."""
    flags = []
    state = row["state"]
    attempt = row["attempted"] or 0
    docs = row["documents"] or 0
    outcome = row["outcome"] or ""
    forms = row["forms"]
    if state == "not_started":
        flags.append("not_started")
    elif state == "started":
        flags.append("unfinished_route")
    if state == "failed" or row["failures"] or row["slice_failures"]:
        flags.append("request_or_route_failure")
    if not attempt and state != "not_started":
        flags.append("no_recorded_request")
    if state not in {"observed", "not_started", "no_request", "failed", "started"}:
        flags.append("unknown_route_state")
    if row["queued"]:
        flags.append("queued_records")
    if row["actionable"]:
        flags.append("unattempted_queue")
    if row["undated"]:
        flags.append("undated_records")
    if "missing attachments" in outcome:
        flags.append("missing_attachment")
    if "source scope gaps" in outcome:
        flags.append("source_scope_gap")
    if outcome.startswith("Partial"):
        flags.append("partial_route")
    if outcome.startswith("Check"):
        flags.append("unverified_result")
    if forms.get("pdf_partial", 0):
        flags.append("partial_pdf")
    if forms.get("image_ocr", 0):
        flags.append("ocr_body_needs_review")
    if forms.get("listing_body", 0):
        flags.append("listing_capture_needs_review")
    if docs != sum(forms.values()) or set(forms) - KNOWN_FORMS:
        flags.append("capture_form_unverified")
    if any((row[k] or 0) < 0 for k in ("attempted","documents","failures","queued","undated")) or any(v < 0 for v in forms.values()):
        flags.append("invalid_ledger_counts")
    if docs:
        if not sum(forms.get(f, 0) for f in BODY_FORMS):
            flags.append("no_detail_or_pdf_body")
        if not attempt:
            flags.append("inconsistent_document_count")
        if outcome != "Collected" and not flags:
            flags.append("unverified_result")
    elif state == "observed" and attempt and outcome not in EMPTY_OUTCOMES:
        flags.append("zero_documents_not_verified_empty")
    status = ("unresolved" if flags else
              "reported_window_empty" if not docs and outcome in EMPTY_OUTCOMES else
              "body_capture_observed" if docs else "unresolved")
    return status, flags


def evaluate(db, run=None, *, expected_sources=None):
    """Assess a single sweep and compare the closest earlier finished cutoff.

    expected_sources supplies the exact present registry (Source objects).
    Prior routes absent from the new registry are flagged for explicit human
    review, not silently inferred as retired. Replays at the same cutoff are
    not used as weekly regression baselines. No history or ledger is mutated.
    """
    db.row_factory = sqlite3.Row
    result = dict(status="hold", certification="not established", sweep=None,
                  cutoff=None, coverage_metrics={}, markets={}, issues=[], route_issues=[],
                  baseline=None, regressions=[], zero_signal_claim_allowed=False,
                  automatic_publication_allowed=False, automatic_alert_allowed=False,
                  manual_verified_positive_review_allowed=True, local_export_ready=False)
    if not all(_table(db, t) for t in ("sweeps", "sweep_sources")):
        result["issues"].append("missing_invocation_ledger")
        return result
    selected = db.execute("SELECT * FROM sweeps WHERE id=?", (run,)).fetchone() if run else db.execute(
        "SELECT * FROM sweeps ORDER BY started DESC,id DESC LIMIT 1").fetchone()
    if selected is None:
        result["issues"].append("missing_requested_sweep" if run else "no_recorded_sweep")
        return result
    run = selected["id"]
    result.update(sweep=run, cutoff=selected["cutoff"])
    if selected["status"] != "finished":
        result["issues"].append("sweep_not_finished")
    if not _stamp(selected["cutoff"]):
        result["issues"].append("invalid_cutoff")
    routes = _rows(db, run)
    if not routes:
        result["issues"].append("empty_route_ledger")
    expected = None if expected_sources is None else {s.id: s for s in expected_sources}
    if expected is not None:
        for sid, source in sorted(expected.items()):
            if sid not in routes:
                result["route_issues"].append(dict(source=sid, market=source.market, channel=source.kind,
                                                   flags=["expected_route_missing_from_ledger"], status="unresolved"))
        for sid in sorted(set(routes) - set(expected)):
            result["route_issues"].append(dict(source=sid, market=routes[sid]["market"],
                                               channel=routes[sid]["channel"],
                                               flags=["unexpected_route_in_ledger"], status="unresolved"))
    totals = Counter()
    markets = defaultdict(Counter)
    assessed = {}
    for sid, row in sorted(routes.items()):
        status, flags = _assess(row)
        assessed[sid] = (status, flags)
        counts = Counter(configured=1, attempted_routes=int(bool(row["attempted"])),
                         routes_with_documents=int(bool(row["documents"])),
                         route_document_occurrences=row["documents"] or 0,
                         requests=row["attempted"] or 0,
                         raw_failure_count=max(row["failures"] or 0, row["slice_failures"] or 0),
                         queued_records=row["queued"] or 0, undated_records=row["undated"] or 0)
        counts[status] += 1
        for flag in flags:
            counts["flag_" + flag] += 1
        for form, count in row["forms"].items():
            # Unknown form names must not become arbitrary report keys.
            counts["form_" + (form if form in KNOWN_FORMS else "unknown")] += count
        totals.update(counts)
        markets[row["market"]].update(counts)
        if status == "unresolved":
            result["route_issues"].append(dict(source=sid, market=row["market"], channel=row["channel"],
                status=status, flags=flags, attempted=row["attempted"], documents=row["documents"],
                failures=max(row["failures"] or 0,row["slice_failures"] or 0),
                queued=row["queued"], undated=row["undated"], forms=row["forms"]))
    if expected is not None:
        totals["expected_configured"] = len(expected)
        totals["expected_missing"] = len(set(expected) - set(routes))
    result["coverage_metrics"] = dict(totals)
    result["markets"] = {k:dict(v) for k,v in sorted(markets.items())}

    cutoff = _stamp(selected["cutoff"])
    prior = None
    for candidate in db.execute("SELECT * FROM sweeps WHERE status='finished' AND id<>?", (run,)):
        point = _stamp(candidate["cutoff"])
        if cutoff and point and point < cutoff:
            key = (point, str(candidate["started"] or ""), candidate["id"])
            if prior is None or key > prior[0]:
                prior = (key, candidate)
    if prior is not None:
        (_, previous) = prior
        gap = cutoff - _stamp(previous["cutoff"])
        result["baseline"] = dict(sweep=previous["id"], cutoff=previous["cutoff"],
                                   interval_hours=gap.total_seconds()/3600)
        if gap > timedelta(days=WEEKLY_LOOKBACK_DAYS):
            result["issues"].append("uncovered_interval_between_cutoffs")
        old_routes = _rows(db, previous["id"])
        for sid, old in sorted(old_routes.items()):
            old_status, _ = _assess(old)
            new = routes.get(sid)
            flags = []
            if new is None:
                flags.append("previous_route_removed_or_missing")
            else:
                new_status, _ = assessed[sid]
                if old_status != "unresolved" and new_status == "unresolved":
                    flags.append("previously_observed_route_now_unresolved")
                old_bodies = sum(old["forms"].get(f, 0) for f in BODY_FORMS)
                new_bodies = sum(new["forms"].get(f, 0) for f in BODY_FORMS)
                if old_bodies and new["documents"] and not new_bodies:
                    flags.append("detail_or_pdf_capture_lost")
                # Lulls can be real; a volume drop is a review trigger only,
                # not proof of collector failure or missing legislation.
                if old_status != "unresolved" and old["documents"] >= 5 and (
                        new["documents"] * 5 <= old["documents"]):
                    flags.append("material_document_volume_drop")
            if flags:
                result["regressions"].append(dict(source=sid, market=old["market"], channel=old["channel"],
                    previous_documents=old["documents"], current_documents=new["documents"] if new else None,
                    flags=flags))
    else:
        result["baseline"] = {"status":"no preceding distinct finished cutoff"}
    if not result["issues"] and not result["route_issues"] and not result["regressions"]:
        result.update(status="ready_for_local_export_review", local_export_ready=True)
    result["certification"] = ("not established: route acquisition and bounded empty results do not "
                               "prove source completeness, policy recall, or absence of developments")
    return result
