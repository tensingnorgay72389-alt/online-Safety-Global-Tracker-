"""Official-first intake with GNews search as the secondary article source.

xAI classification runs after official collection and, when a key is set, GNews
collection. GNews is a news search. It is not a classifier.
Classifier output is written only to the Signals review queue. Regulations,
market scores and heatmap or database data are not updated.
"""

from __future__ import annotations

import json
import os
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from typing import Any

from ts_monitor.dedup import deduplicate, load_seen, remember, save_seen
from ts_monitor.gnews import fetch_gnews
from ts_monitor.official_intake import collect_official, log_progress, sources_to_collect
from ts_monitor.official_inventory import load_official_inventory
from ts_monitor.paths import data_dir, default_official_inventory_path, repo_root
from ts_monitor.signal_routing import route_record, write_review_queue
from ts_monitor.xai_classifier import XaiClassifier, compact_regulations

# A few dozen articles. The final article is always logged as well.
CLASSIFY_LOG_EVERY = 30
DEFAULT_CLASSIFY_WORKERS = 4
MAX_CLASSIFY_WORKERS = 4


def publish_date_counts(articles: list[dict[str, Any]]) -> dict[str, int]:
    """Count blank dates and dates the seven-day window cannot read.

    The window itself is unchanged. A blank date and a non-YYYY-MM-DD date are
    both kept. This only records how many of each reached the unique list.
    """
    missing = 0
    non_iso = 0
    iso = 0
    for article in articles:
        raw = str(article.get("publishedAt") or article.get("published_at") or "")
        if not raw.strip():
            missing += 1
        elif len(raw) >= 10 and raw[4:5] == "-" and raw[7:8] == "-":
            iso += 1
        else:
            non_iso += 1
    return {
        "missing_publish_date": missing,
        "non_iso_publish_date": non_iso,
        "iso_publish_date": iso,
    }


def bounded_classify_workers(requested: int | None = None) -> int:
    """Return a small pool size. Values above the cap are reduced, not honoured."""
    if requested is None:
        raw = os.environ.get("TS_MONITOR_CLASSIFY_WORKERS", "").strip()
        try:
            requested = int(raw) if raw else DEFAULT_CLASSIFY_WORKERS
        except ValueError:
            requested = DEFAULT_CLASSIFY_WORKERS
    return max(1, min(int(requested), MAX_CLASSIFY_WORKERS))


def _write_json(path: Path, payload: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.parent / f"{path.name}.tmp"
    temporary.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    temporary.replace(path)


def _dated_on_or_after(article: dict[str, Any], since: str | None) -> bool:
    if not since:
        return True
    raw = str(article.get("publishedAt") or article.get("published_at") or "")
    if len(raw) >= 10 and raw[4:5] == "-" and raw[7:8] == "-":
        return raw[:10] >= since
    return True


def _load_article_payload(path: Path) -> tuple[list[dict[str, Any]], dict[str, Any]]:
    raw = json.loads(path.read_text(encoding="utf-8"))
    if isinstance(raw, dict):
        articles = list(raw.get("articles") or raw.get("items") or [])
        return articles, raw
    return list(raw), {}


def _regulations_path() -> Path:
    return repo_root() / "dashboard" / "data" / "regulations.json"


def _collection_payload(
    articles: list[dict[str, Any]],
    *,
    since: str | None,
    official_count: int,
    gnews_count: int,
    official_error_count: int,
    partial: bool,
    unique_articles: int | None,
) -> dict[str, Any]:
    payload: dict[str, Any] = {
        "note": (
            "Collected articles for a later xAI classification step. "
            "GNews search only adds articles. It does not classify them."
        ),
        "since": since,
        "official_articles": official_count,
        "gnews_articles": gnews_count,
        "unique_articles": unique_articles,
        "official_errors": official_error_count,
        "partial": partial,
        "articles": articles,
    }
    payload.update(publish_date_counts(articles))
    return payload


def _summary_payload(
    *,
    official_count: int,
    gnews_count: int,
    unique_articles: int,
    official_error_count: int,
    date_counts: dict[str, int],
    classified: int,
    signals: int,
    review: int,
    discarded: int,
    classify_errors: int,
    finished: int,
    partial: bool,
    workers: int | None,
    classifier_name: str,
    since: str | None,
    queue_path: Path,
) -> dict[str, Any]:
    return {
        "official_articles": official_count,
        "gnews_articles": gnews_count,
        "unique_articles": unique_articles,
        "official_errors": official_error_count,
        "missing_publish_date": date_counts["missing_publish_date"],
        "non_iso_publish_date": date_counts["non_iso_publish_date"],
        "iso_publish_date": date_counts["iso_publish_date"],
        "classified": classified,
        "signals": signals,
        "review": review,
        "discarded": discarded,
        "classify_errors": classify_errors,
        "finished": finished,
        "partial": partial,
        "classify_workers": workers,
        "classifier": classifier_name,
        "since": since,
        "queue": str(queue_path),
    }


def _error_record(article: dict[str, Any], exc: BaseException) -> dict[str, Any]:
    record = {
        "url": str(article.get("url") or ""),
        "error": type(exc).__name__,
    }
    status = getattr(exc, "code", None)
    if isinstance(status, int):
        record["status"] = status
    return record


def _classify_articles(
    articles: list[dict[str, Any]],
    *,
    classifier: XaiClassifier,
    out_dir: Path,
    seen: dict[str, Any],
    seen_file: Path,
    since: str | None,
    official_count: int,
    gnews_count: int,
    official_error_count: int,
    date_counts: dict[str, int],
    workers: int,
    log_every: int,
) -> dict[str, Any]:
    """Classify with a small pool and rewrite the queue as each article finishes."""
    signals_dir = out_dir / "signals"
    queue_path = signals_dir / "review_queue.json"
    summary_path = signals_dir / "summary.json"
    classify_error_path = signals_dir / "classify_errors.json"
    seen_copy_path = signals_dir / "seen_urls.json"
    context = compact_regulations(_regulations_path())
    total = len(articles)
    finished: dict[int, dict[str, Any]] = {}
    log_progress(f"xai classifier starting articles={total} workers={workers}")
    if total:
        write_review_queue(queue_path, [], discarded=0)
        _write_json(classify_error_path, [])
        _write_json(
            summary_path,
            _summary_payload(
                official_count=official_count,
                gnews_count=gnews_count,
                unique_articles=total,
                official_error_count=official_error_count,
                date_counts=date_counts,
                classified=0,
                signals=0,
                review=0,
                discarded=0,
                classify_errors=0,
                finished=0,
                partial=True,
                workers=workers,
                classifier_name="xai",
                since=since,
                queue_path=queue_path,
            ),
        )

    def checkpoint(count: int) -> dict[str, Any]:
        ordered = [finished[index] for index in sorted(finished)]
        classified_records = [item["record"] for item in ordered if item.get("record")]
        error_rows = [item["error"] for item in ordered if item.get("error")]
        routed = []
        discarded = 0
        for record in classified_records:
            decision = route_record(record)
            if decision is None:
                discarded += 1
            else:
                routed.append(decision)
        payload = write_review_queue(queue_path, routed, discarded=discarded)
        _write_json(classify_error_path, error_rows)
        updated = remember(seen, [item["article"] for item in ordered])
        save_seen(seen_file, updated)
        save_seen(seen_copy_path, updated)
        summary = _summary_payload(
            official_count=official_count,
            gnews_count=gnews_count,
            unique_articles=total,
            official_error_count=official_error_count,
            date_counts=date_counts,
            classified=len(classified_records),
            signals=len(payload["signals"]),
            review=len(payload["review"]),
            discarded=discarded,
            classify_errors=len(error_rows),
            finished=count,
            partial=count < total,
            workers=workers,
            classifier_name="xai",
            since=since,
            queue_path=queue_path,
        )
        _write_json(summary_path, summary)
        return summary

    def attempt(index: int, article: dict[str, Any]) -> tuple[int, dict[str, Any]]:
        try:
            record = classifier.classify(article, context)
        except Exception as exc:
            return index, {"article": article, "record": None, "error": _error_record(article, exc)}
        return index, {"article": article, "record": record, "error": None}

    if total == 0:
        summary = checkpoint(0)
        log_progress("xai classifier 0/0 classified=0 errors=0")
        return summary

    summary: dict[str, Any] = {}
    with ThreadPoolExecutor(max_workers=workers) as pool:
        futures = [pool.submit(attempt, index, article) for index, article in enumerate(articles)]
        for count, future in enumerate(as_completed(futures), start=1):
            index, outcome = future.result()
            finished[index] = outcome
            summary = checkpoint(count)
            if count % log_every == 0 or count == total:
                log_progress(
                    f"xai classifier {count}/{total} classified={summary['classified']} "
                    f"errors={summary['classify_errors']}"
                )
    return summary


def run_intake(
    *,
    out_dir: Path,
    since: str | None = None,
    seen_path: Path | None = None,
    article_file: Path | None = None,
    skip_official: bool = False,
    skip_gnews: bool = False,
    skip_classify: bool = False,
    inventory_path: Path | None = None,
    workers: int | None = None,
    log_every: int | None = None,
) -> dict[str, Any]:
    seen_file = seen_path or (data_dir() / "seen_urls.json")
    seen = load_seen(seen_file)
    signals_dir = out_dir / "signals"
    signals_dir.mkdir(parents=True, exist_ok=True)
    error_path = signals_dir / "official_fetch_errors.json"
    articles_path = signals_dir / "articles.json"
    summary_path = signals_dir / "summary.json"
    queue_path = signals_dir / "review_queue.json"
    official_errors: list[dict[str, Any]] = []
    official_count = 0
    gnews_count = 0
    official_error_count = 0

    if article_file is not None:
        articles, collection_meta = _load_article_payload(article_file)
        official_count = int(collection_meta.get("official_articles") or 0)
        gnews_count = int(collection_meta.get("gnews_articles") or 0)
        official_error_count = int(collection_meta.get("official_errors") or 0)
    else:
        official_articles: list[dict[str, Any]] = []
        if not skip_official:
            inventory = load_official_inventory(inventory_path or default_official_inventory_path())
            rows = sources_to_collect(inventory)

            def on_source(event: dict[str, Any]) -> None:
                so_far = list(event["articles_so_far"])
                errors_so_far = list(event["errors_so_far"])
                _write_json(error_path, errors_so_far)
                _write_json(
                    articles_path,
                    _collection_payload(
                        so_far,
                        since=since,
                        official_count=len(so_far),
                        gnews_count=0,
                        official_error_count=len(errors_so_far),
                        partial=True,
                        unique_articles=None,
                    ),
                )

            official_articles, official_errors = collect_official(rows, on_source=on_source)
            official_count = len(official_articles)
            official_error_count = len(official_errors)
            _write_json(error_path, official_errors)
        gnews_articles: list[dict[str, Any]] = []
        if not skip_gnews:
            gnews_articles = fetch_gnews()
            gnews_count = len(gnews_articles)
            log_progress(f"gnews search articles={gnews_count}")
        articles = [
            article
            for article in deduplicate(official_articles + gnews_articles, seen)
            if _dated_on_or_after(article, since)
        ]
        _write_json(
            articles_path,
            _collection_payload(
                articles,
                since=since,
                official_count=official_count,
                gnews_count=gnews_count,
                official_error_count=official_error_count,
                partial=False,
                unique_articles=len(articles),
            ),
        )

    date_counts = publish_date_counts(articles)
    log_progress(
        f"intake unique_articles={len(articles)} "
        f"missing_publish_date={date_counts['missing_publish_date']} "
        f"non_iso_publish_date={date_counts['non_iso_publish_date']}"
    )

    classifier = XaiClassifier()
    if skip_classify or not classifier.available():
        if not skip_classify:
            log_progress("xai classifier skipped because XAI_API_KEY is not set")
        summary = _summary_payload(
            official_count=official_count,
            gnews_count=gnews_count,
            unique_articles=len(articles),
            official_error_count=official_error_count,
            date_counts=date_counts,
            classified=0,
            signals=0,
            review=0,
            discarded=0,
            classify_errors=0,
            finished=0,
            partial=False,
            workers=None,
            classifier_name="skipped",
            since=since,
            queue_path=queue_path,
        )
        write_review_queue(queue_path, [], discarded=0)
        _write_json(summary_path, summary)
        return summary

    pool = bounded_classify_workers(workers)
    every = CLASSIFY_LOG_EVERY if log_every is None else max(1, int(log_every))
    return _classify_articles(
        articles,
        classifier=classifier,
        out_dir=out_dir,
        seen=seen,
        seen_file=seen_file,
        since=since,
        official_count=official_count,
        gnews_count=gnews_count,
        official_error_count=official_error_count,
        date_counts=date_counts,
        workers=pool,
        log_every=every,
    )
