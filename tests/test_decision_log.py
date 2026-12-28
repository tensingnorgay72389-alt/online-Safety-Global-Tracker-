"""Private disagreement reports from fixture logs. No real reviewer decisions."""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from ts_monitor.cli import main
from ts_monitor.decision_log import (
    CONFIDENCE_URGENT,
    build_disagreement_report,
    list_review_items,
    load_decision_log,
    load_queue,
)
from ts_monitor.signal_routing import CONFIDENCE_URGENT as ROUTED_URGENT

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / "tests" / "fixtures" / "decision_log"
QUEUE = FIXTURE / "queue.json"
LOG = FIXTURE / "log.json"
PROTECTED = [
    ROOT / "dashboard" / "data" / "regulations.json",
    ROOT / "dashboard" / "data" / "markets.json",
    ROOT / "dashboard" / "data" / "news_items.json",
    ROOT / "dashboard" / "data" / "jurisdictions.json",
    ROOT / "dashboard" / "data" / "service_types.json",
    ROOT / "dashboard" / "data" / "register_meta.json",
    ROOT / "dashboard" / "data" / "signals.json",
    ROOT / "dashboard" / "data" / "review_queue.json",
    ROOT / "data" / "register_snapshot.json",
]
FIXTURE_SUMMARY = [
    "Agreement is 2 of 4 decided items (50 per cent).",
    "Queued signals: 1 of 2 decided items agree.",
    "Needs a closer look: 1 of 2 decided items agree.",
    "Accepted 2. Rejected 2.",
    "1 item has no decision.",
    "2 rejected items were high confidence or urgent.",
    "1 accepted item was held for a closer look.",
    "Reasons: Already on the register 1. Not a legal or regulatory change 1. Confidence too high 1. No reason given 1.",
    "1 saved decision is not in this queue.",
]


def _assert_plain(lines: list[str]) -> None:
    for line in lines:
        assert ";" not in line
        assert "\u2014" not in line
        assert "\u2013" not in line
        assert ", and" not in line
        assert ", or" not in line


def test_urgent_threshold_matches_the_classifier():
    assert CONFIDENCE_URGENT == 0.85
    assert ROUTED_URGENT == 0.85


def test_item_identifiers_match_the_browser():
    queue = {
        "signals": [
            {"url": "https://example.test/a", "title": "A"},
            {"title": "No url", "action_type": "signal"},
        ],
        "review": [{"url": "https://example.test/a", "title": "A again"}],
    }
    assert [row["id"] for row in list_review_items(queue)] == [
        "https://example.test/a",
        "missing-url|item|1|No url|signal",
        "https://example.test/a#2",
    ]


def test_fixture_report_uses_the_queue_not_stale_log_fields():
    before = {path: path.read_bytes() for path in PROTECTED}
    report = build_disagreement_report(load_queue(QUEUE), load_decision_log(LOG), "2026-12-06T12:00:00Z")
    assert report["decided_count"] == 4
    assert report["accept_count"] == 2
    assert report["reject_count"] == 2
    assert report["undecided_count"] == 1
    assert report["log_entries_not_in_queue"] == 1
    assert report["agreement"]["overall"] == {"agreed": 2, "disagreed": 2, "decided": 4, "percent": 50}
    assert report["agreement"]["by_route"]["signals"]["agreed"] == 1
    assert report["agreement"]["by_route"]["signals"]["accept_count"] == 1
    assert report["agreement"]["by_route"]["review"]["reject_count"] == 1
    assert report["summary"] == FIXTURE_SUMMARY
    _assert_plain(report["summary"])
    rejected = report["rejected_high_confidence_or_urgent"]
    assert [row["item_id"] for row in rejected] == [
        "https://example.test/high",
        "https://example.test/urgent-review",
    ]
    assert rejected[0]["title"] == "High confidence bill"
    assert rejected[0]["confidence"] == 0.91
    assert rejected[0]["model_route"] == "signals"
    assert rejected[0]["reason_text"] is None
    assert report["accepted_review_items"][0]["title"] == "Closer look item"
    assert report["accepted_review_items"][0]["confidence"] == 0.62
    assert [row["reason_code"] for row in report["reason_breakdown"]] == [
        "already_on_the_register",
        "not_a_legal_or_regulatory_change",
        "confidence_too_high",
        None,
    ]
    assert "markets" not in report
    assert "regulations" not in report
    assert {path: path.read_bytes() for path in PROTECTED} == before


def _decisions(tmp_path: Path, payload: dict) -> dict:
    path = tmp_path / "decision-log.json"
    path.write_text(json.dumps(payload), encoding="utf-8")
    return load_decision_log(path)


def test_borderline_confidence_and_empty_queue_wording(tmp_path: Path):
    queue = {
        "signals": [{
            "title": "Borderline",
            "url": "https://example.test/edge",
            "confidence": 0.85,
            "urgent": False,
            "destination": "signals",
        }],
        "review": [],
        "discarded_count": 0,
    }
    decisions = _decisions(tmp_path, {
        "decisions": [{
            "item_id": "https://example.test/edge",
            "decision": "reject",
            "decided_at": "2026-12-06T11:00:00Z",
            "reason_code": "confidence_too_high",
            "reason_text": "ignored",
        }]
    })
    report = build_disagreement_report(queue, decisions, "2026-12-06T12:00:00Z")
    assert len(report["rejected_high_confidence_or_urgent"]) == 1
    assert report["rejected_high_confidence_or_urgent"][0]["reason_text"] is None
    assert report["summary"] == [
        "Agreement is 0 of 1 decided item (0 per cent).",
        "Queued signals: 0 of 1 decided item agrees.",
        "Needs a closer look: no decided item.",
        "Accepted 0. Rejected 1.",
        "Every queued item has a decision.",
        "1 rejected item was high confidence or urgent.",
        "No accepted item was held for a closer look.",
        "Reasons: Confidence too high 1.",
    ]
    empty = build_disagreement_report(
        {"signals": [], "review": [], "discarded_count": 0},
        {},
        "2026-12-06T12:00:00Z",
    )
    assert empty["summary"][0] == "No decision in this queue yet, so there is no agreement rate."
    assert empty["summary"][4] == "The review queue has no items."
    assert empty["agreement"]["overall"]["percent"] is None


def test_legacy_approvals_file_counts_as_accept(tmp_path: Path):
    queue = {
        "signals": [{"title": "One", "url": "https://example.test/one", "confidence": 0.8, "urgent": False}],
        "review": [],
        "discarded_count": 0,
    }
    log = tmp_path / "review-approvals.json"
    log.write_text(json.dumps({
        "schema": "global-trust-and-safety-dashboard.review-approvals",
        "decisions": [{
            "id": "https://example.test/one",
            "decision": "approved",
            "decided_at": "2026-12-06T00:00:00Z",
            "bucket": "signals",
        }],
    }), encoding="utf-8")
    report = build_disagreement_report(queue, load_decision_log(log), "2026-12-06T12:00:00Z")
    assert report["summary"][0] == "Agreement is 1 of 1 decided item (100 per cent)."
    assert report["accept_count"] == 1
    assert report["agreement"]["by_route"]["signals"]["agreed"] == 1


def test_later_timestamp_wins_when_the_log_repeats_an_item(tmp_path: Path):
    decisions = _decisions(tmp_path, {
        "schema": "global-trust-and-safety-dashboard.decision-log",
        "decisions": [
            {"item_id": "https://example.test/a", "decision": "accept", "decided_at": "2026-12-06T10:00:00Z"},
            {"item_id": "https://example.test/a", "decision": "reject", "decided_at": "2026-12-06T11:00:00Z", "reason_code": "other", "reason_text": "  Not new.  "},
        ],
    })
    assert decisions["https://example.test/a"]["decision"] == "reject"
    assert decisions["https://example.test/a"]["reason_text"] == "Not new."


def test_command_writes_a_private_report_and_leaves_sources_untouched(tmp_path: Path, capsys):
    before = {path: path.read_bytes() for path in PROTECTED}
    queue_bytes = QUEUE.read_bytes()
    log_bytes = LOG.read_bytes()
    dest = tmp_path / "out" / "private" / "disagreement-report.json"
    assert main([
        "disagreement-report",
        "--queue",
        str(QUEUE),
        "--log",
        str(LOG),
        "--out",
        str(dest),
        "--generated-at",
        "2026-12-06T12:00:00Z",
    ]) == 0
    message = capsys.readouterr().out
    assert "was not published" in message
    written = json.loads(dest.read_text(encoding="utf-8"))
    assert written["summary"] == FIXTURE_SUMMARY
    assert QUEUE.read_bytes() == queue_bytes
    assert LOG.read_bytes() == log_bytes
    assert {path: path.read_bytes() for path in PROTECTED} == before
    assert not (ROOT / "dashboard" / "data" / "disagreement-report.json").exists()
    assert not (ROOT / "dashboard" / "data" / "review-decision-log.json").exists()


def test_command_prints_json_without_writing(capsys):
    before = {path: path.read_bytes() for path in PROTECTED}
    assert main([
        "disagreement-report",
        "--queue",
        str(QUEUE),
        "--log",
        str(LOG),
        "--generated-at",
        "2026-12-06T12:00:00Z",
    ]) == 0
    report = json.loads(capsys.readouterr().out)
    assert report["decided_count"] == 4
    assert {path: path.read_bytes() for path in PROTECTED} == before


def test_command_refuses_public_and_protected_destinations(tmp_path: Path, capsys):
    before = {path: path.read_bytes() for path in PROTECTED}
    queue_bytes = QUEUE.read_bytes()
    log_bytes = LOG.read_bytes()
    refused = [
        tmp_path / "dashboard" / "data" / "notes.json",
        tmp_path / "signals.json",
        tmp_path / "review_queue.json",
        tmp_path / "regulations.json",
        tmp_path / "markets.json",
        tmp_path / "merged.json",
        LOG,
        QUEUE,
    ]
    link = tmp_path / "linked.json"
    link.symlink_to(tmp_path / "target.json")
    refused.append(link)
    for dest in refused:
        assert main([
            "disagreement-report",
            "--queue",
            str(QUEUE),
            "--log",
            str(LOG),
            "--out",
            str(dest),
        ]) == 1
        assert "Refusing" in capsys.readouterr().err
    assert QUEUE.read_bytes() == queue_bytes
    assert LOG.read_bytes() == log_bytes
    assert {path: path.read_bytes() for path in PROTECTED} == before
    assert not (tmp_path / "dashboard" / "data" / "notes.json").exists()


def test_private_files_are_gitignored_and_the_command_does_not_shell_out():
    ignore = (ROOT / ".gitignore").read_text(encoding="utf-8")
    for name in ("review-decision-log.json", "review-approvals.json", "disagreement-report.json", "out/private/"):
        assert name in ignore
    source = (ROOT / "src" / "ts_monitor" / "decision_log.py").read_text(encoding="utf-8")
    assert "subprocess" not in source
    assert "git " not in source
    assert "os.system" not in source
    workflow = (ROOT / ".github" / "workflows" / "monitor.yml").read_text(encoding="utf-8")
    scripts = json.loads((ROOT / "dashboard" / "package.json").read_text(encoding="utf-8"))["scripts"]
    assert "npm test" in workflow and "npm run test:review" in scripts["test"]
    assert "scripts/decision-log.test.ts" in scripts["test:review"]
    assert "contents: write" not in workflow
    assert "git add ." not in workflow
    assert "git add -A" not in workflow


def test_score_files_are_refused(tmp_path: Path):
    scored = tmp_path / "scored.json"
    scored.write_text(json.dumps({"markets": [], "signals": [], "review": []}), encoding="utf-8")
    with pytest.raises(RuntimeError, match="markets"):
        load_queue(scored)
    log = tmp_path / "log.json"
    log.write_text(json.dumps({"regulations": [], "decisions": []}), encoding="utf-8")
    with pytest.raises(RuntimeError, match="regulations"):
        load_decision_log(log)
