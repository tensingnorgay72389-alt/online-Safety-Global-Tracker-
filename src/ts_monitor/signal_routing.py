"""Route classifier output into a Signals review queue.

Confidence gates may flag items for review. They must not write regulations,
market scores or any file the heatmap and database pages display.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

CONFIDENCE_SIGNALS = 0.7
CONFIDENCE_REVIEW = 0.5
CONFIDENCE_URGENT = 0.85

PROTECTED_OUTPUT_NAMES = frozenset(
    {
        "regulations.json",
        "markets.json",
        "merged.json",
        "news_items.json",
        "jurisdictions.json",
        "service_types.json",
        "register_meta.json",
        "register_snapshot.json",
    }
)

DASHBOARD_REVIEW_QUEUE_NAME = "review_queue.json"

REVIEW_QUEUE_NOTE = (
    "Review queue only. These rows are not written into regulations, "
    "market scores or the heatmap and database data."
)

# A publishable queue is the review file only. These keys belong to heatmap
# and database data, so a file that carries them is refused.
PUBLISH_FORBIDDEN_KEYS = frozenset(
    {
        "markets",
        "regulations",
        "news_items",
        "jurisdictions",
        "service_types",
        "merged",
    }
)


def assert_review_output(path: Path) -> None:
    if path.name in PROTECTED_OUTPUT_NAMES:
        raise RuntimeError(
            f"Refusing to write classifier output to {path.name}. "
            "Legislation records and market scores stay unchanged until they are approved."
        )


def route_record(record: dict[str, Any]) -> dict[str, Any] | None:
    """Return a review-queue record, or None when the item is discarded.

    An unmatched high-confidence existing_regulation_development is queued
    for review. It is not discarded and it is not applied to a regulation.
    """
    action = str(record.get("action_type") or "")
    confidence = float(record.get("confidence") or 0)
    matched = bool(str(record.get("matched_regulation_id") or "").strip())
    is_signal = bool(record.get("is_signal"))
    unmatched_development = action == "existing_regulation_development" and not matched

    if action == "not_relevant" and not is_signal:
        return None
    if confidence < CONFIDENCE_REVIEW:
        return None

    urgent = confidence >= CONFIDENCE_URGENT
    if unmatched_development:
        destination = "review"
        needs_match = True
    elif confidence >= CONFIDENCE_SIGNALS:
        destination = "signals"
        needs_match = False
    else:
        destination = "review"
        needs_match = False

    queued = dict(record)
    queued.update(
        {
            "destination": destination,
            "urgent": urgent,
            "needs_match": needs_match,
            "auto_applied": False,
            "written_to_register": False,
        }
    )
    return queued


def write_review_queue(path: Path, records: list[dict[str, Any]], *, discarded: int = 0) -> dict[str, Any]:
    assert_review_output(path)
    signals = [row for row in records if row.get("destination") == "signals"]
    review = [row for row in records if row.get("destination") == "review"]
    payload = {
        "note": REVIEW_QUEUE_NOTE,
        "signals": signals,
        "review": review,
        "urgent_count": sum(1 for row in records if row.get("urgent")),
        "discarded_count": discarded,
    }
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.parent / f"{path.name}.tmp"
    temporary.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    temporary.replace(path)
    return payload


def _require_queue_rows(rows: Any, destination: str) -> list[dict[str, Any]]:
    if not isinstance(rows, list):
        raise RuntimeError("Review queue must contain signals and review arrays.")
    checked: list[dict[str, Any]] = []
    for row in rows:
        if not isinstance(row, dict):
            raise RuntimeError("Review queue rows must be objects.")
        if row.get("destination") != destination:
            raise RuntimeError(f"A review queue row is not marked for {destination}.")
        if not isinstance(row.get("urgent"), bool):
            raise RuntimeError("Each review queue row must include an urgent flag.")
        if row.get("auto_applied") is not False or row.get("written_to_register") is not False:
            raise RuntimeError(
                "Refusing to publish a row marked as applied to regulations or the register."
            )
        checked.append(row)
    return checked


def _require_count(value: Any, *, label: str) -> int:
    if isinstance(value, bool) or not isinstance(value, int) or value < 0:
        raise RuntimeError(f"Review queue {label} must be a non-negative integer.")
    return value


def publish_review_queue(source: Path, dest: Path) -> dict[str, Any]:
    """Copy a classifier review queue into dashboard data.

    The destination file name must be ``review_queue.json``. Protected heatmap
    and database files are refused. Rows are copied and are not applied.
    """
    destination = Path(dest)
    assert_review_output(destination)
    if destination.name != DASHBOARD_REVIEW_QUEUE_NAME:
        raise RuntimeError(
            f"Refusing to publish classifier output to {destination.name}. "
            "Only review_queue.json may be published into dashboard data."
        )
    if destination.is_symlink():
        raise RuntimeError(f"Refusing to publish through a symlink at {destination}.")
    origin = Path(source)
    if not origin.is_file():
        raise RuntimeError(f"Review queue not found at {origin}.")
    payload = json.loads(origin.read_text(encoding="utf-8"))
    if not isinstance(payload, dict):
        raise RuntimeError("Review queue must be a JSON object.")
    forbidden = sorted(PUBLISH_FORBIDDEN_KEYS.intersection(payload))
    if forbidden:
        raise RuntimeError(
            "Refusing to publish a file that contains " + ", ".join(forbidden) + "."
        )
    signals = _require_queue_rows(payload.get("signals"), "signals")
    review = _require_queue_rows(payload.get("review"), "review")
    urgent = sum(1 for row in signals + review if row.get("urgent") is True)
    if "urgent_count" in payload:
        stated = _require_count(payload.get("urgent_count"), label="urgent_count")
        if stated != urgent:
            raise RuntimeError("urgent_count does not match the queued rows.")
    discarded = 0
    if "discarded_count" in payload:
        discarded = _require_count(payload.get("discarded_count"), label="discarded_count")
    note = payload.get("note")
    if not isinstance(note, str) or "not written into regulations" not in note:
        note = REVIEW_QUEUE_NOTE
    published = {
        "note": note,
        "signals": signals,
        "review": review,
        "urgent_count": urgent,
        "discarded_count": discarded,
    }
    destination.parent.mkdir(parents=True, exist_ok=True)
    temporary = destination.parent / f"{destination.name}.tmp"
    temporary.write_text(json.dumps(published, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    temporary.replace(destination)
    return published
