"""Private weekly disagreement report.

Reads a decision log and a review queue. Does not commit, publish or edit
regulations, market scores, the queue or the log.
"""

from __future__ import annotations

import json
import math
import re
from pathlib import Path
from typing import Any

from ts_monitor.signal_routing import (
    CONFIDENCE_URGENT,
    PROTECTED_OUTPUT_NAMES,
    PUBLISH_FORBIDDEN_KEYS,
)

DECISION_LOG_SCHEMA = "global-trust-and-safety-dashboard.decision-log"
LEGACY_APPROVALS_SCHEMA = "global-trust-and-safety-dashboard.review-approvals"
DISAGREEMENT_REPORT_SCHEMA = "global-trust-and-safety-dashboard.disagreement-report"
DISAGREEMENT_REPORT_VERSION = 1

DISAGREEMENT_REPORT_NOTE = (
    "Private comparison of decisions with the model routes in the current review queue. "
    "This report is not written to the public site, regulations or market scores."
)
AGREEMENT_DEFINITION = (
    "A decision agrees with the model when a queued signal is accepted or when an item "
    "that needs a closer look is rejected. Any other decision disagrees. Items with no "
    "decision are left out of the rate."
)

REASON_OPTIONS = (
    ("wrong_jurisdiction", "Wrong jurisdiction"),
    ("already_on_the_register", "Already on the register"),
    ("not_a_legal_or_regulatory_change", "Not a legal or regulatory change"),
    ("confidence_too_high", "Confidence too high"),
    ("confidence_too_low", "Confidence too low"),
    ("wrong_instrument_type_or_status", "Wrong instrument type or status"),
    ("duplicate_or_not_new", "Duplicate or not new"),
    ("other", "Other"),
)
REASON_CODES = {code for code, _label in REASON_OPTIONS}
REASON_LABELS = dict(REASON_OPTIONS)
REASON_TEXT_LIMIT = 500
NO_REASON_LABEL = "No reason given"

REFUSED_REPORT_NAMES = PROTECTED_OUTPUT_NAMES | {"signals.json", "review_queue.json"}
KNOWN_LOG_SCHEMAS = {DECISION_LOG_SCHEMA, LEGACY_APPROVALS_SCHEMA}


def plain_text(value: object) -> str:
    text = "" if value is None else str(value)
    text = text.replace("\u2014", " - ").replace("\u2013", " - ")
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"&nbsp;", " ", text, flags=re.IGNORECASE)
    text = re.sub(r"&amp;", "&", text, flags=re.IGNORECASE)
    text = re.sub(r"&lt;", "<", text, flags=re.IGNORECASE)
    text = re.sub(r"&gt;", ">", text, flags=re.IGNORECASE)
    text = re.sub(r"&#39;|&apos;", "'", text, flags=re.IGNORECASE)
    text = re.sub(r"&quot;", '"', text, flags=re.IGNORECASE)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def review_item_key(item: dict[str, Any], index: int) -> str:
    url = str(item.get("url") or "").strip()
    if url:
        return url
    return "|".join(
        [
            "missing-url",
            str(item.get("destination") or "item"),
            str(index),
            str(item.get("title") or ""),
            str(item.get("action_type") or ""),
        ]
    )


def list_review_items(queue: dict[str, Any]) -> list[dict[str, Any]]:
    seen: dict[str, int] = {}
    rows: list[dict[str, Any]] = []

    def push(item: dict[str, Any], index: int, bucket: str) -> None:
        item_id = review_item_key(item, index)
        count = seen.get(item_id, 0)
        seen[item_id] = count + 1
        if count > 0:
            item_id = f"{item_id}#{count + 1}"
        rows.append({"item": item, "id": item_id, "bucket": bucket})

    for label, bucket in (("signals", "signals"), ("review", "review")):
        rows_in_bucket = queue.get(bucket)
        if not isinstance(rows_in_bucket, list):
            raise RuntimeError("Review queue must contain signals and review arrays.")
        for index, item in enumerate(rows_in_bucket):
            if not isinstance(item, dict):
                raise RuntimeError("Review queue rows must be objects.")
            push(item, index, label)
    return rows


def _canonical_decision(value: object) -> str:
    if value in ("accept", "approved"):
        return "accept"
    if value in ("reject", "rejected"):
        return "reject"
    raise RuntimeError("A decision log entry must be accept or reject.")


def _clean_reason_text(value: str) -> str:
    text = value.replace("\u2014", " - ").replace("\u2013", " - ")
    text = re.sub(r"\s+", " ", text).strip()
    return text[:REASON_TEXT_LIMIT]


def _clean_reason(entry: dict[str, Any]) -> tuple[str | None, str | None]:
    code = entry.get("reason_code")
    if code is None or code == "":
        return None, None
    if not isinstance(code, str) or code not in REASON_CODES:
        raise RuntimeError("A decision log entry has an unknown reason code.")
    if code != "other":
        return code, None
    raw = entry.get("reason_text")
    if not isinstance(raw, str):
        return "other", None
    text = _clean_reason_text(raw)
    return "other", text or None


def load_queue(path: Path) -> dict[str, Any]:
    payload = json.loads(Path(path).read_text(encoding="utf-8"))
    if not isinstance(payload, dict):
        raise RuntimeError("Review queue must be a JSON object.")
    forbidden = sorted(PUBLISH_FORBIDDEN_KEYS.intersection(payload))
    if forbidden:
        raise RuntimeError("Refusing to read a file that contains " + ", ".join(forbidden) + ".")
    if not isinstance(payload.get("signals"), list) or not isinstance(payload.get("review"), list):
        raise RuntimeError("Review queue must contain signals and review arrays.")
    return payload


def load_decision_log(path: Path) -> dict[str, dict[str, Any]]:
    payload = json.loads(Path(path).read_text(encoding="utf-8"))
    if isinstance(payload, dict):
        forbidden = sorted(PUBLISH_FORBIDDEN_KEYS.intersection(payload))
        if forbidden:
            raise RuntimeError(
                "Refusing to read a decision log that contains " + ", ".join(forbidden) + "."
            )
        schema = payload.get("schema")
        if schema is not None and schema not in KNOWN_LOG_SCHEMAS:
            raise RuntimeError("Decision log schema is not recognised.")
        rows = payload.get("decisions")
    elif isinstance(payload, list):
        rows = payload
    else:
        rows = None
    if not isinstance(rows, list):
        raise RuntimeError("Decision log must contain a decisions array.")

    chosen: dict[str, dict[str, Any]] = {}
    for row in rows:
        if not isinstance(row, dict):
            raise RuntimeError("Each decision log entry must be an object.")
        raw_id = row.get("item_id")
        if not isinstance(raw_id, str) or not raw_id.strip():
            raw_id = row.get("id")
        if not isinstance(raw_id, str) or not raw_id.strip():
            raise RuntimeError("Each decision log entry needs an item identifier.")
        decided_at = row.get("decided_at")
        if not isinstance(decided_at, str) or not decided_at.strip():
            raise RuntimeError("Each decision log entry needs a timestamp.")
        reason_code, reason_text = _clean_reason(row)
        entry = {
            "decision": _canonical_decision(row.get("decision")),
            "decided_at": decided_at,
            "reason_code": reason_code,
            "reason_text": reason_text,
        }
        current = chosen.get(raw_id)
        if current is None or decided_at >= current["decided_at"]:
            chosen[raw_id] = entry
    return chosen


def _finite(value: object) -> float | None:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return None
    if not math.isfinite(value):
        return None
    return float(value)


def _text_or_none(value: object) -> str | None:
    if not isinstance(value, str):
        return None
    text = value.strip()
    return text or None


def _percent(agreed: int, decided: int) -> int | None:
    if decided == 0:
        return None
    return (agreed * 100 + decided // 2) // decided


def _rate_block(agreed: int, decided: int) -> dict[str, Any]:
    return {
        "agreed": agreed,
        "disagreed": decided - agreed,
        "decided": decided,
        "percent": _percent(agreed, decided),
    }


def _agrees(route: str, decision: str) -> bool:
    return (route == "signals" and decision == "accept") or (route == "review" and decision == "reject")


def _by_time(row: dict[str, Any]) -> tuple[str, str]:
    return (row["decided_at"], row["item_id"])


def _headline(block: dict[str, Any]) -> str:
    if block["decided"] == 0 or block["percent"] is None:
        return "No decision in this queue yet, so there is no agreement rate."
    noun = "decided item" if block["decided"] == 1 else "decided items"
    return f"Agreement is {block['agreed']} of {block['decided']} {noun} ({block['percent']} per cent)."


def _route_line(label: str, block: dict[str, Any]) -> str:
    if block["decided"] == 0:
        return f"{label}: no decided item."
    noun = "decided item" if block["decided"] == 1 else "decided items"
    verb = "agrees" if block["decided"] == 1 else "agree"
    return f"{label}: {block['agreed']} of {block['decided']} {noun} {verb}."


def _undecided_line(queue_total: int, count: int) -> str:
    if queue_total == 0:
        return "The review queue has no items."
    if count == 0:
        return "Every queued item has a decision."
    if count == 1:
        return "1 item has no decision."
    return f"{count} items have no decision."


def _rejected_line(count: int) -> str:
    if count == 0:
        return "No rejected item was high confidence or urgent."
    if count == 1:
        return "1 rejected item was high confidence or urgent."
    return f"{count} rejected items were high confidence or urgent."


def _accepted_review_line(count: int) -> str:
    if count == 0:
        return "No accepted item was held for a closer look."
    if count == 1:
        return "1 accepted item was held for a closer look."
    return f"{count} accepted items were held for a closer look."


def _reason_line(rows: list[dict[str, Any]]) -> str:
    if not rows:
        return "No reason was recorded."
    parts = [f"{row['label']} {row['count']}." for row in rows]
    return "Reasons: " + " ".join(parts)


def _not_in_queue_line(count: int) -> str | None:
    if count == 0:
        return None
    if count == 1:
        return "1 saved decision is not in this queue."
    return f"{count} saved decisions are not in this queue."


def _summary(report: dict[str, Any]) -> list[str]:
    lines = [
        _headline(report["agreement"]["overall"]),
        _route_line("Queued signals", report["agreement"]["by_route"]["signals"]),
        _route_line("Needs a closer look", report["agreement"]["by_route"]["review"]),
        f"Accepted {report['accept_count']}. Rejected {report['reject_count']}.",
        _undecided_line(report["queue"]["total"], report["undecided_count"]),
        _rejected_line(len(report["rejected_high_confidence_or_urgent"])),
        _accepted_review_line(len(report["accepted_review_items"])),
        _reason_line(report["reason_breakdown"]),
    ]
    older = _not_in_queue_line(report["log_entries_not_in_queue"])
    if older:
        lines.append(older)
    return lines


def _classification(item: dict[str, Any], bucket: str) -> dict[str, Any]:
    confidence = _finite(item.get("confidence"))
    urgent = item.get("urgent") is True
    return {
        "confidence": confidence,
        "urgent": urgent,
        "title": plain_text(item.get("title") or ""),
        "url": str(item.get("url") or "").strip(),
        "high_or_urgent": urgent or (confidence is not None and confidence >= CONFIDENCE_URGENT),
    }


def build_disagreement_report(
    queue: dict[str, Any],
    decisions: dict[str, dict[str, Any]],
    generated_at: str,
) -> dict[str, Any]:
    items = list_review_items(queue)
    known = {row["id"] for row in items}
    not_in_queue = sum(1 for item_id in decisions if item_id not in known)
    matched: list[dict[str, Any]] = []
    for row in items:
        stored = decisions.get(row["id"])
        if stored is None:
            continue
        fields = _classification(row["item"], row["bucket"])
        matched.append(
            {
                "row": row,
                "stored": stored,
                "fields": fields,
                "agrees": _agrees(row["bucket"], stored["decision"]),
            }
        )

    by_route: dict[str, dict[str, Any]] = {}
    for route in ("signals", "review"):
        rows = [entry for entry in matched if entry["row"]["bucket"] == route]
        agreed = sum(1 for entry in rows if entry["agrees"])
        block = _rate_block(agreed, len(rows))
        block["accept_count"] = sum(1 for entry in rows if entry["stored"]["decision"] == "accept")
        block["reject_count"] = sum(1 for entry in rows if entry["stored"]["decision"] == "reject")
        by_route[route] = block

    agreed = sum(1 for entry in matched if entry["agrees"])
    reason_counts: dict[str | None, int] = {}
    for entry in matched:
        code = entry["stored"]["reason_code"]
        reason_counts[code] = reason_counts.get(code, 0) + 1
    breakdown: list[dict[str, Any]] = []
    for code, label in REASON_OPTIONS:
        count = reason_counts.get(code, 0)
        if count:
            breakdown.append({"reason_code": code, "label": label, "count": count})
    missing = reason_counts.get(None, 0)
    if missing:
        breakdown.append({"reason_code": None, "label": NO_REASON_LABEL, "count": missing})

    def report_item(entry: dict[str, Any]) -> dict[str, Any]:
        return {
            "item_id": entry["row"]["id"],
            "title": entry["fields"]["title"],
            "url": entry["fields"]["url"],
            "model_route": entry["row"]["bucket"],
            "confidence": entry["fields"]["confidence"],
            "urgent": entry["fields"]["urgent"],
            "decision": entry["stored"]["decision"],
            "reason_code": entry["stored"]["reason_code"],
            "reason_text": entry["stored"]["reason_text"],
            "decided_at": entry["stored"]["decided_at"],
        }

    rejected = sorted(
        (
            report_item(entry)
            for entry in matched
            if entry["stored"]["decision"] == "reject" and entry["fields"]["high_or_urgent"]
        ),
        key=_by_time,
    )
    accepted_review = sorted(
        (
            report_item(entry)
            for entry in matched
            if entry["row"]["bucket"] == "review" and entry["stored"]["decision"] == "accept"
        ),
        key=_by_time,
    )
    discarded = queue.get("discarded_count")
    if isinstance(discarded, bool) or not isinstance(discarded, int) or discarded < 0:
        discarded = 0
    urgent_count = sum(1 for row in items if row["item"].get("urgent") is True)
    report: dict[str, Any] = {
        "schema": DISAGREEMENT_REPORT_SCHEMA,
        "schema_version": DISAGREEMENT_REPORT_VERSION,
        "generated_at": generated_at,
        "note": DISAGREEMENT_REPORT_NOTE,
        "agreement_definition": AGREEMENT_DEFINITION,
        "queue": {
            "signals": len(queue.get("signals") or []),
            "review": len(queue.get("review") or []),
            "total": len(items),
            "urgent_count": urgent_count,
            "discarded_count": discarded,
        },
        "decided_count": len(matched),
        "accept_count": sum(1 for entry in matched if entry["stored"]["decision"] == "accept"),
        "reject_count": sum(1 for entry in matched if entry["stored"]["decision"] == "reject"),
        "undecided_count": len(items) - len(matched),
        "agreement": {
            "overall": _rate_block(agreed, len(matched)),
            "by_route": {"signals": by_route["signals"], "review": by_route["review"]},
        },
        "rejected_high_confidence_or_urgent": rejected,
        "accepted_review_items": accepted_review,
        "reason_breakdown": breakdown,
        "log_entries_not_in_queue": not_in_queue,
    }
    report["summary"] = _summary(report)
    return report


def _under_dashboard_data(path: Path) -> bool:
    parts = path.parts
    return any(part == "dashboard" and index + 1 < len(parts) and parts[index + 1] == "data" for index, part in enumerate(parts))


def assert_private_report_destination(dest: Path, queue_path: Path, log_path: Path) -> None:
    candidates = [Path(dest)]
    try:
        candidates.append(Path(dest).resolve())
    except OSError:
        pass
    for candidate in candidates:
        if candidate.name in REFUSED_REPORT_NAMES:
            raise RuntimeError(f"Refusing to write a disagreement report to {candidate.name}.")
        if _under_dashboard_data(candidate):
            raise RuntimeError("Refusing to write a disagreement report into dashboard data.")
    if Path(dest).is_symlink():
        raise RuntimeError("Refusing to write a disagreement report through a symlink.")
    resolved_sources = []
    for source in (queue_path, log_path):
        try:
            resolved_sources.append(Path(source).resolve())
        except OSError:
            resolved_sources.append(Path(source))
    try:
        dest_resolved = Path(dest).resolve()
    except OSError:
        dest_resolved = Path(dest)
    if dest_resolved in resolved_sources:
        raise RuntimeError("Refusing to overwrite the review queue or the decision log.")


def write_disagreement_report(
    queue_path: Path,
    log_path: Path,
    dest: Path | None,
    generated_at: str,
) -> dict[str, Any]:
    queue_file = Path(queue_path)
    log_file = Path(log_path)
    if not queue_file.is_file():
        raise RuntimeError(f"Review queue not found at {queue_file}.")
    if not log_file.is_file():
        raise RuntimeError(f"Decision log not found at {log_file}.")
    queue_bytes = queue_file.read_bytes()
    log_bytes = log_file.read_bytes()
    report = build_disagreement_report(load_queue(queue_file), load_decision_log(log_file), generated_at)
    if queue_file.read_bytes() != queue_bytes or log_file.read_bytes() != log_bytes:
        raise RuntimeError("Refusing to continue because a source file changed.")
    if dest is None:
        return report
    assert_private_report_destination(dest, queue_file, log_file)
    destination = Path(dest)
    destination.parent.mkdir(parents=True, exist_ok=True)
    temporary = destination.parent / f"{destination.name}.tmp"
    temporary.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    temporary.replace(destination)
    if queue_file.read_bytes() != queue_bytes or log_file.read_bytes() != log_bytes:
        raise RuntimeError("Refusing to continue because a source file changed.")
    return report
