"""Publish the classifier review queue into dashboard data, and nowhere else."""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from ts_monitor.cli import main
from ts_monitor.signal_routing import (
    DASHBOARD_REVIEW_QUEUE_NAME,
    PROTECTED_OUTPUT_NAMES,
    REVIEW_QUEUE_NOTE,
    publish_review_queue,
    route_record,
    write_review_queue,
)

ROOT = Path(__file__).resolve().parents[1]
QUEUE = ROOT / "dashboard" / "data" / "review_queue.json"
PROTECTED_PATHS = [
    ROOT / "dashboard" / "data" / "regulations.json",
    ROOT / "dashboard" / "data" / "markets.json",
    ROOT / "dashboard" / "data" / "news_items.json",
    ROOT / "dashboard" / "data" / "jurisdictions.json",
    ROOT / "dashboard" / "data" / "service_types.json",
    ROOT / "dashboard" / "data" / "register_meta.json",
    ROOT / "dashboard" / "data" / "signals.json",
    ROOT / "data" / "register_snapshot.json",
]
DECEMBER_URL = (
    "https://digital-strategy.ec.europa.eu/en/consultations/"
    "call-evidence-digital-services-act-evaluation"
)


def _queue_row(**overrides: object) -> dict:
    row = {
        "title": "Queued item",
        "url": "https://example.test/item",
        "action_type": "signal",
        "confidence": 0.9,
        "destination": "signals",
        "urgent": True,
        "needs_match": False,
        "auto_applied": False,
        "written_to_register": False,
        "summary": "A minister named a duty of care.",
    }
    row.update(overrides)
    return row


def _payload(*rows: dict, discarded: int = 0) -> dict:
    signals = [row for row in rows if row["destination"] == "signals"]
    review = [row for row in rows if row["destination"] == "review"]
    return {
        "note": REVIEW_QUEUE_NOTE,
        "signals": signals,
        "review": review,
        "urgent_count": sum(1 for row in rows if row["urgent"]),
        "discarded_count": discarded,
    }


def test_6_december_classify_fixture():
    payload = json.loads((ROOT / "tests/fixtures/december_queue.json").read_text(encoding="utf-8"))
    assert set(payload) == {"note", "signals", "review", "urgent_count", "discarded_count"}
    assert payload["note"] == REVIEW_QUEUE_NOTE
    assert len(payload["signals"]) == 116
    assert len(payload["review"]) == 67
    assert payload["urgent_count"] == 18
    assert payload["discarded_count"] == 61
    assert payload["urgent_count"] == sum(1 for row in payload["signals"] + payload["review"] if row["urgent"] is True)
    assert all(row["destination"] == "signals" for row in payload["signals"])
    assert all(row["destination"] == "review" for row in payload["review"])
    assert all(row["auto_applied"] is False and row["written_to_register"] is False for row in payload["signals"] + payload["review"])
    assert sum(1 for row in payload["review"] if row["needs_match"] is True) == 2
    assert any(row["url"] == DECEMBER_URL for row in payload["signals"])
    for name in ("markets", "regulations", "news_items", "jurisdictions", "service_types"):
        assert name not in payload


def test_publish_copies_only_the_review_queue(tmp_path: Path):
    before = {path: path.read_bytes() for path in PROTECTED_PATHS}
    source = tmp_path / "out" / "review_queue.json"
    write_review_queue(source, [_queue_row(), _queue_row(url="https://example.test/look", destination="review", confidence=0.6, urgent=False)], discarded=3)
    dest = tmp_path / "dashboard" / "data" / DASHBOARD_REVIEW_QUEUE_NAME
    published = publish_review_queue(source, dest)
    assert published["urgent_count"] == 1
    assert published["discarded_count"] == 3
    assert len(published["signals"]) == 1
    assert len(published["review"]) == 1
    assert published["signals"][0]["auto_applied"] is False
    assert json.loads(dest.read_text(encoding="utf-8")) == published
    assert source.read_bytes() == dest.read_bytes() or source.read_text(encoding="utf-8") == dest.read_text(encoding="utf-8")
    assert {path: path.read_bytes() for path in PROTECTED_PATHS} == before
    assert not (tmp_path / "dashboard" / "data" / "regulations.json").exists()


def test_publish_round_trips_the_committed_queue_without_touching_protected_files(tmp_path: Path):
    before = {path: path.read_bytes() for path in PROTECTED_PATHS}
    original = QUEUE.read_bytes()
    dest = tmp_path / DASHBOARD_REVIEW_QUEUE_NAME
    publish_review_queue(QUEUE, dest)
    assert dest.read_bytes() == original
    assert QUEUE.read_bytes() == original
    assert {path: path.read_bytes() for path in PROTECTED_PATHS} == before


def test_publish_refuses_protected_names_and_applied_rows(tmp_path: Path):
    source = tmp_path / "incoming" / "review_queue.json"
    source.parent.mkdir()
    source.write_text(json.dumps(_payload(_queue_row())), encoding="utf-8")
    for name in PROTECTED_OUTPUT_NAMES:
        with pytest.raises(RuntimeError):
            publish_review_queue(source, tmp_path / name)
    with pytest.raises(RuntimeError):
        publish_review_queue(source, tmp_path / "signals.json")

    applied = _payload(_queue_row(auto_applied=True))
    applied_path = tmp_path / "applied.json"
    applied_path.write_text(json.dumps(applied), encoding="utf-8")
    with pytest.raises(RuntimeError):
        publish_review_queue(applied_path, tmp_path / "nested" / DASHBOARD_REVIEW_QUEUE_NAME)

    scored = {"markets": [], "signals": [], "review": [], "urgent_count": 0, "discarded_count": 0}
    scored_path = tmp_path / "scored.json"
    scored_path.write_text(json.dumps(scored), encoding="utf-8")
    with pytest.raises(RuntimeError, match="markets"):
        publish_review_queue(scored_path, tmp_path / "elsewhere" / DASHBOARD_REVIEW_QUEUE_NAME)

    link = tmp_path / DASHBOARD_REVIEW_QUEUE_NAME
    link.symlink_to(source)
    with pytest.raises(RuntimeError, match="symlink"):
        publish_review_queue(source, link)


def test_confidence_gate_still_discards_low_confidence_items(tmp_path: Path):
    assert route_record({"action_type": "signal", "confidence": 0.49, "is_signal": True}) is None
    queued = route_record({"action_type": "signal", "confidence": 0.91, "is_signal": True, "title": "Kept"})
    assert queued is not None and queued["destination"] == "signals" and queued["written_to_register"] is False
    payload = write_review_queue(tmp_path / "review_queue.json", [queued], discarded=1)
    assert payload["discarded_count"] == 1
    assert "regulations" in payload["note"]


def test_publish_command_reports_success_and_refuses_a_protected_dest(tmp_path: Path, capsys):
    source = tmp_path / "review_queue.json"
    write_review_queue(source, [_queue_row(urgent=False, confidence=0.8)], discarded=0)
    dest = tmp_path / "dashboard" / "data" / DASHBOARD_REVIEW_QUEUE_NAME
    assert main(["publish-review-queue", "--source", str(source), "--dest", str(dest)]) == 0
    message = capsys.readouterr().out
    assert "1 queued signal" in message
    assert "were not changed" in message
    assert main(["publish-review-queue", "--source", str(source), "--dest", str(tmp_path / "regulations.json")]) == 1
    assert "Refusing" in capsys.readouterr().err
