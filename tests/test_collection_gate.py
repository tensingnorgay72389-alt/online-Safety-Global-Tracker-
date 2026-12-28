from datetime import datetime, timezone
import json
import sqlite3

import pytest

from ts_monitor.archive import connect, save
from ts_monitor.collection_gate import evaluate
from ts_monitor.evidence_sources import Source
from ts_monitor.sweep_report import report
from ts_monitor import weekly

A = Source("id", "debate", "DPR", "https://example.org/debates")
B = Source("ph", "questions", "House", "https://example.org/questions")
C = Source("th", "gazette", "Gazette", "https://example.org/gazette")
D = Source("np", "consultations", "Ministry", "https://example.org/consultations")
E = Source("in", "debate", "House", "https://example.org/house")
F = Source("kr", "regulator", "Regulator", "https://example.org/regulator")


def sweep(db, name, cutoff, *, status="finished", started=None):
    db.execute("INSERT INTO sweeps VALUES(?,?,?,?,?)",
               (name, cutoff, started or cutoff, cutoff if status=="finished" else None, status))


def route(db, sweep_id, s, *, state="observed", attempted=1, docs=1, failures=0,
          queued=0, undated=0, outcome="Collected", forms=None, actionable=None,
          slice_failures=0):
    db.execute("""INSERT INTO sweep_sources(sweep,source,market,channel,state,attempted,documents,
               failures,queued,undated,outcome) VALUES(?,?,?,?,?,?,?,?,?,?,?)""",
               (sweep_id,s.id,s.market,s.kind,state,attempted,docs,failures,queued,undated,outcome))
    for form, count in ({"detail_body":docs} if forms is None and docs else forms or {}).items():
        db.execute("INSERT INTO sweep_source_forms VALUES(?,?,?,?)", (sweep_id,s.id,form,count))
    if actionable is not None or slice_failures:
        db.execute("INSERT INTO sweep_slices VALUES(?,?,?,?,?,?,?,?,?,?,?)",
                   (sweep_id,s.id,1,"discovery","a","b",attempted,docs,slice_failures,actionable,outcome))


def by_source(gate):
    return {row["source"]:row for row in gate["route_issues"]}


def test_legacy_and_empty_ledger_hold(tmp_path):
    with sqlite3.connect(":memory:") as db:
        gate=evaluate(db)
        assert gate["issues"]==["missing_invocation_ledger"]
        assert report(db)["release_gate"]==gate
    with connect(tmp_path/"archive.db") as db:
        assert evaluate(db)["issues"]==["no_recorded_sweep"]
        sweep(db,"one","2026-12-27T00:00:00+00:00")
        assert "empty_route_ledger" in evaluate(db)["issues"]
        assert "missing_requested_sweep" in evaluate(db,"missing")["issues"]


def test_observed_empty_distinguishes_zero_bodies_and_never_zero_signals(tmp_path):
    with connect(tmp_path/"archive.db") as db:
        sweep(db,"one","2026-12-27T00:00:00+00:00")
        route(db,"one",A,docs=0,outcome="Confirmed empty result")
        route(db,"one",B,docs=0,outcome="No records in window")
        route(db,"one",C,docs=2,forms={"pdf_text":2})
        gate=evaluate(db,expected_sources=[A,B,C])
        assert gate["local_export_ready"]
        assert gate["coverage_metrics"]["reported_window_empty"]==2
        assert gate["coverage_metrics"]["route_document_occurrences"]==2
        assert gate["coverage_metrics"]["body_capture_observed"]==1
        for name in ("automatic_alert_allowed","automatic_publication_allowed","zero_signal_claim_allowed"):
            assert gate[name] is False
        assert "not established" in gate["certification"]
        assert report(db)["release_gate"]["status"]=="ready_for_local_export_review"


def test_partial_failed_unattempted_undated_and_scope_not_hidden_by_docs(tmp_path):
    with connect(tmp_path/"archive.db") as db:
        sweep(db,"one","2026-12-27T00:00:00+00:00")
        route(db,"one",A,docs=3,failures=1,queued=2,undated=1,actionable=1,
              outcome="Partial · 2 queued · 1 missing attachments · 1 source scope gaps",
              forms={"detail_body":2,"pdf_partial":1})
        route(db,"one",B,state="not_started",attempted=0,docs=0,outcome="")
        route(db,"one",C,state="failed",attempted=1,docs=0,failures=0,slice_failures=1,outcome="TimeoutError")
        route(db,"one",D,state="no_request",attempted=0,docs=0,queued=1,outcome="Partial")
        route(db,"one",E,docs=0,outcome="Check empty source")
        route(db,"one",F,docs=0,outcome="Confirmed empty result",undated=2)
        gate=evaluate(db)
        issues=by_source(gate)
        assert gate["status"]=="hold" and not gate["local_export_ready"]
        assert gate["coverage_metrics"]["routes_with_documents"]==1
        assert gate["coverage_metrics"]["unresolved"]==6
        assert gate["coverage_metrics"].get("reported_window_empty",0)==0
        assert set(issues[A.id]["flags"]) >= {
            "request_or_route_failure","queued_records","undated_records","unattempted_queue",
            "missing_attachment","source_scope_gap","partial_route","partial_pdf"}
        assert issues[B.id]["flags"]==["not_started"]
        assert "request_or_route_failure" in issues[C.id]["flags"]
        assert "no_recorded_request" in issues[D.id]["flags"]
        assert "zero_documents_not_verified_empty" in issues[E.id]["flags"]
        assert "undated_records" in issues[F.id]["flags"]


def test_listing_and_missing_forms_are_not_actual_detail_coverage(tmp_path):
    with connect(tmp_path/"archive.db") as db:
        sweep(db,"one","2026-12-27T00:00:00+00:00")
        route(db,"one",A,docs=4,forms={"listing_body":3,"detail_body":1})
        route(db,"one",B,docs=2,forms={})
        route(db,"one",C,docs=1,forms={"image_ocr":1})
        gate=evaluate(db)
        assert gate["coverage_metrics"]["form_listing_body"]==3
        assert gate["coverage_metrics"]["form_detail_body"]==1
        assert gate["coverage_metrics"]["form_image_ocr"]==1
        issues=by_source(gate)
        assert "listing_capture_needs_review" in issues[A.id]["flags"]
        assert "capture_form_unverified" in issues[B.id]["flags"]
        assert "ocr_body_needs_review" in issues[C.id]["flags"]


def test_same_cutoff_retry_not_baseline_and_material_regression(tmp_path):
    with connect(tmp_path/"archive.db") as db:
        sweep(db,"last","2026-12-20T00:00:00+00:00")
        route(db,"last",A,docs=10,forms={"pdf_text":10})
        route(db,"last",B,docs=1)
        route(db,"last",C,docs=2)
        sweep(db,"retry","2026-12-27T00:00:00+00:00",started="2026-12-27T00:01:00+00:00")
        route(db,"retry",A,docs=100)
        sweep(db,"now","2026-12-27T00:00:00+00:00",started="2026-12-27T00:02:00+00:00")
        route(db,"now",A,docs=1,forms={"listing_body":1})
        route(db,"now",B,docs=0,outcome="Confirmed empty result")
        gate=evaluate(db,"now",expected_sources=[A,B,C,D])
        assert gate["baseline"]["sweep"]=="last"
        assert gate["baseline"]["interval_hours"]==168
        assert gate["coverage_metrics"]["expected_missing"]==2
        regressions={r["source"]:r for r in gate["regressions"]}
        assert set(regressions[A.id]["flags"])=={
          "previously_observed_route_now_unresolved","detail_or_pdf_capture_lost","material_document_volume_drop"}
        assert "previous_route_removed_or_missing" in regressions[C.id]["flags"]
        assert B.id not in regressions # bounded empty after one record is allowed
        assert gate["status"]=="hold"


def test_missed_week_gap_and_unfinished_invocation_hold(tmp_path):
    with connect(tmp_path/"archive.db") as db:
        sweep(db,"first","2026-12-06T00:00:00+00:00")
        route(db,"first",A)
        sweep(db,"next","2026-12-27T00:00:00+00:00",status="running")
        route(db,"next",A)
        gate=evaluate(db,"next")
        assert set(gate["issues"])=={"uncovered_interval_between_cutoffs","sweep_not_finished"}
        assert not gate["local_export_ready"]
        assert gate["baseline"]["interval_hours"]==504


def test_partial_preflight_manual_positive_only_and_preserves_prior_history(tmp_path, monkeypatch):
    with connect(tmp_path/"archive.db") as db:
        sweep(db,"one","2026-12-27T00:00:00+00:00")
        route(db,"one",A,state="failed",attempted=1,docs=0,failures=1,outcome="TimeoutError")
        route(db,"one",B,docs=1)
        db.execute("INSERT INTO sources(id,details) VALUES(?,?)", (B.id,json.dumps(vars(B))))
        doc_id=save(db,B,B.url,"Official child safety proposal","2026-12-26","Official exact wording for verified proposal")
        db.commit()
        old={"id":"existing-reviewed","published":"2025-01-01","observed":"2025-01-01"}
        monkeypatch.setattr(weekly,"FEED",tmp_path/"weekly.json")
        monkeypatch.setattr(weekly,"QUEUE",tmp_path/"review.json")
        monkeypatch.setattr(weekly,"BUNDLE",tmp_path/"state.enc")
        monkeypatch.setattr(weekly,"registry",lambda:[A,B])
        weekly.write(weekly.FEED,dict(reviewed=["old-passage"],events=[old],archive=True))
        weekly.write(weekly.QUEUE,dict(review=[],signals=[]))
        before=weekly.FEED.read_bytes()
        pid=next(weekly.pending(db,{"old-passage"}))["id"]
        positive=[dict(id=pid,disposition="relevant",events=[
            dict(role="Legislator",event="Legislation",quote="Official exact wording",topic="Child safety",
                 summary="Proposed child safety legislation",actor="Named legislator")])]
        with pytest.raises(RuntimeError,match="quality gate holds"):
            weekly.export_preflight(db,positive,expected_sources=[A,B])
        with pytest.raises(RuntimeError,match="zero-positive"):
            weekly.export_preflight(db,[],allow_partial_review=True,expected_sources=[A,B])
        with pytest.raises(RuntimeError,match="uncertain"):
            weekly.export_preflight(db,positive+[dict(disposition="uncertain")],
                                    allow_partial_review=True,expected_sources=[A,B])
        assert weekly.FEED.read_bytes()==before
        gate=weekly.export_preflight(db,positive,allow_partial_review=True,expected_sources=[A,B])
        weekly.export(db,positive,collection_gate=gate)
        data=json.loads(weekly.FEED.read_text())
        assert {r["id"] for r in data["events"]} >= {"existing-reviewed"}
        assert len(data["events"])==2 and set(data["reviewed"])=={"old-passage",pid}
        assert data["archive"] is True
        assert data["collection_quality"]["status"].startswith("partial collection")
        assert data["collection_quality"]["collection_complete"] is False
        assert not data["collection_quality"]["zero_signal_claim_allowed"]
        assert db.execute("SELECT count(*) FROM documents WHERE id=?",(doc_id,)).fetchone()[0]==1


def test_partial_export_duplicate_positive_does_not_advance_public_feed(tmp_path, monkeypatch):
    with connect(tmp_path/"archive.db") as db:
        sweep(db,"one","2026-12-27T00:00:00+00:00")
        route(db,"one",A,state="failed",attempted=1,docs=0,failures=1,outcome="TimeoutError")
        db.execute("INSERT INTO sources(id,details) VALUES(?,?)", (B.id,json.dumps(vars(B))))
        save(db,B,B.url,"Official proposal","2026-12-26","Original words repeated in another source passage")
        db.commit()
        monkeypatch.setattr(weekly,"FEED",tmp_path/"weekly.json")
        monkeypatch.setattr(weekly,"QUEUE",tmp_path/"review.json")
        monkeypatch.setattr(weekly,"BUNDLE",tmp_path/"state.enc")
        item=next(weekly.pending(db,set()))
        evt=dict(role="Legislator",event="Legislation",quote="Original words",topic="Child safety",
                 summary="Verified legislation",actor="Named legislator")
        # Exact event identity already exists despite a different passage ID.
        eid=weekly.identity(item["market"],item["url"],evt["event"],evt["actor"],evt["quote"])
        weekly.write(weekly.FEED,dict(reviewed=[],events=[dict(id=eid,published="2026-12-26",observed="2026-12-26")]))
        weekly.write(weekly.QUEUE,dict(review=[],signals=[]))
        before=(weekly.FEED.read_bytes(),weekly.QUEUE.read_bytes())
        decisions=[dict(id=item["id"],disposition="relevant",events=[evt])]
        gate=weekly.export_preflight(db,decisions,allow_partial_review=True)
        with pytest.raises(RuntimeError,match="no distinct verified positive"):
            weekly.export(db,decisions,collection_gate=gate)
        assert (weekly.FEED.read_bytes(),weekly.QUEUE.read_bytes())==before
