"""Job-split behaviour: sequential official fetch, pooled xAI classification, incremental writes."""

from __future__ import annotations

import json
import threading
import time
from http.client import HTTPMessage
from pathlib import Path
from urllib.error import HTTPError

import pytest

from ts_monitor.intake import bounded_classify_workers, run_intake
from ts_monitor.official_intake import PageFetch, collect_official
from ts_monitor.xai_classifier import XaiClassifier

ROOT = Path(__file__).resolve().parents[1]


def _http_error(status: int) -> HTTPError:
    return HTTPError(
        "https://api.x.ai/v1/chat/completions",
        status,
        "status",
        HTTPMessage(),
        None,
    )


def test_classify_worker_pool_stays_small(monkeypatch: pytest.MonkeyPatch):
    assert bounded_classify_workers(1) == 1
    assert bounded_classify_workers(4) == 4
    assert bounded_classify_workers(32) == 4
    monkeypatch.setenv("TS_MONITOR_CLASSIFY_WORKERS", "9")
    assert bounded_classify_workers() == 4
    monkeypatch.setenv("TS_MONITOR_CLASSIFY_WORKERS", "nope")
    assert bounded_classify_workers() == 4
    monkeypatch.setenv("TS_MONITOR_CLASSIFY_WORKERS", "2")
    assert bounded_classify_workers() == 2


def test_xai_backoff_is_only_for_http_429(monkeypatch: pytest.MonkeyPatch, capfd: pytest.CaptureFixture[str]):
    monkeypatch.setenv("XAI_API_KEY", "test-not-a-real-key")
    slept: list[float] = []
    calls = {"n": 0}

    def transport(payload: dict) -> dict:
        calls["n"] += 1
        if calls["n"] == 1:
            raise _http_error(429)
        body = {"is_regulatory": False, "reasoning": "no"}
        return {"choices": [{"message": {"content": json.dumps(body)}}]}

    classifier = XaiClassifier(transport=transport, sleeper=slept.append)
    result = classifier.classify(
        {"title": "Item", "description": "child safety", "url": "https://example.test/item", "publishedAt": ""},
        "No existing regulations in database.",
    )
    assert result is None
    assert calls["n"] == 2
    assert slept == [2]
    err = capfd.readouterr().err
    assert "xai classifier backoff http_429" in err
    assert "test-not-a-real-key" not in err

    calls["n"] = 0

    def transport_500(payload: dict) -> dict:
        calls["n"] += 1
        raise _http_error(500)

    limited = XaiClassifier(transport=transport_500, sleeper=slept.append)
    with pytest.raises(HTTPError):
        limited.complete(
            [{"role": "user", "content": "hello"}],
            "stage1_result",
            {"type": "object", "properties": {}, "required": [], "additionalProperties": False},
        )
    assert calls["n"] == 1
    assert slept == [2]


def test_official_fetch_stays_sequential_and_does_not_retry(capfd: pytest.CaptureFixture[str]):
    state = {"current": 0, "max": 0}
    calls: list[str] = []

    def getter(url: str) -> PageFetch:
        state["current"] += 1
        state["max"] = max(state["max"], state["current"])
        calls.append(url)
        time.sleep(0.02)
        assert state["current"] == 1
        state["current"] -= 1
        return PageFetch(url, 429, error="http_429")

    rows = [
        {"source_id": "a", "source_name": "A", "url": "https://example.test/a"},
        {"source_id": "b", "source_name": "B", "url": "https://example.test/b"},
        {"source_id": "c", "source_name": "C", "url": "https://example.test/c"},
    ]
    articles, errors = collect_official(rows, getter)
    assert articles == []
    assert [row["error"] for row in errors] == ["http_429", "http_429", "http_429"]
    assert calls == [row["url"] for row in rows]
    assert state["max"] == 1
    err = capfd.readouterr().err
    assert err.count("official source") == 3
    assert "official source 1/3 https://example.test/a articles=0 error=http_429" in err
    assert "T" in err and err.strip()[:4].isdigit()


def test_date_window_still_keeps_undated_articles(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    regulations = (ROOT / "dashboard" / "data" / "regulations.json").read_bytes()
    markets = (ROOT / "dashboard" / "data" / "markets.json").read_bytes()
    monkeypatch.delenv("XAI_API_KEY", raising=False)
    official = [
        {"title": "Blank date", "url": "https://example.test/blank", "publishedAt": "", "description": "child"},
        {"title": "Spaces", "url": "https://example.test/spaces", "publishedAt": "   ", "description": "child"},
        {"title": "Old iso date", "url": "https://example.test/old", "publishedAt": "2020-01-01", "description": "child"},
        {"title": "New iso date", "url": "https://example.test/new", "publishedAt": "2026-11-30T01:00:00Z", "description": "child"},
        {
            "title": "Rfc date",
            "url": "https://example.test/rfc",
            "publishedAt": "Mon, 01 May 2026 00:00:00 +0000",
            "description": "child",
        },
    ]

    def fake_collect(rows, fetch=None, on_source=None):
        if on_source:
            on_source({"articles_so_far": official, "errors_so_far": []})
        return official, []

    monkeypatch.setattr("ts_monitor.intake.collect_official", fake_collect)
    monkeypatch.setattr("ts_monitor.intake.sources_to_collect", lambda inventory: [{"url": "https://example.test/a"}])
    monkeypatch.setattr("ts_monitor.intake.load_official_inventory", lambda path: object())
    monkeypatch.setattr(
        "ts_monitor.intake.fetch_gnews",
        lambda: [
            {
                "title": "GNews old",
                "url": "https://example.test/gnews-old",
                "publishedAt": "2019-05-01",
                "description": "search hit",
            },
            {
                "title": "GNews blank",
                "url": "https://example.test/gnews-blank",
                "publishedAt": "",
                "description": "search hit",
            },
        ],
    )
    seen = tmp_path / "seen.json"
    summary = run_intake(
        out_dir=tmp_path / "out",
        since="2026-11-23",
        seen_path=seen,
        skip_classify=True,
    )
    saved = json.loads((tmp_path / "out" / "signals" / "articles.json").read_text(encoding="utf-8"))
    kept = [article["url"] for article in saved["articles"]]
    assert "https://example.test/old" not in kept
    assert "https://example.test/gnews-old" not in kept
    assert kept == [
        "https://example.test/blank",
        "https://example.test/spaces",
        "https://example.test/new",
        "https://example.test/rfc",
        "https://example.test/gnews-blank",
    ]
    assert saved["partial"] is False
    assert saved["gnews_articles"] == 2
    assert "does not classify" in saved["note"]
    assert summary["unique_articles"] == 5
    assert summary["missing_publish_date"] == 3
    assert summary["non_iso_publish_date"] == 1
    assert summary["iso_publish_date"] == 1
    assert summary["classifier"] == "skipped"
    assert summary["gnews_articles"] == 2
    assert not seen.exists()
    assert (ROOT / "dashboard" / "data" / "regulations.json").read_bytes() == regulations
    assert (ROOT / "dashboard" / "data" / "markets.json").read_bytes() == markets


def test_official_errors_are_written_before_later_sources_finish(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    monkeypatch.delenv("XAI_API_KEY", raising=False)
    rows = [
        {"source_id": "a", "source_name": "A", "url": "https://example.test/a"},
        {"source_id": "b", "source_name": "B", "url": "https://example.test/b"},
    ]
    monkeypatch.setattr("ts_monitor.intake.sources_to_collect", lambda inventory: rows)
    monkeypatch.setattr("ts_monitor.intake.load_official_inventory", lambda path: object())
    out = tmp_path / "out"
    error_path = out / "signals" / "official_fetch_errors.json"
    calls: list[str] = []

    def getter(url: str) -> PageFetch:
        if url.endswith("/b"):
            stored = json.loads(error_path.read_text(encoding="utf-8"))
            assert [row["url"] for row in stored] == ["https://example.test/a"]
            articles = json.loads((out / "signals" / "articles.json").read_text(encoding="utf-8"))
            assert articles["partial"] is True
        calls.append(url)
        return PageFetch(url, 429, error="http_429")

    monkeypatch.setattr("ts_monitor.official_intake._default_fetch", getter)
    summary = run_intake(out_dir=out, since="2026-11-23", seen_path=tmp_path / "seen.json", skip_classify=True, skip_gnews=True)
    assert calls == ["https://example.test/a", "https://example.test/b"]
    final_errors = json.loads(error_path.read_text(encoding="utf-8"))
    assert [row["error"] for row in final_errors] == ["http_429", "http_429"]
    assert summary["official_errors"] == 2
    saved = json.loads((out / "signals" / "articles.json").read_text(encoding="utf-8"))
    assert saved["partial"] is False
    assert saved["articles"] == []


def test_classification_writes_the_queue_before_the_pool_finishes(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, capfd: pytest.CaptureFixture[str]
):
    regulations = (ROOT / "dashboard" / "data" / "regulations.json").read_bytes()
    monkeypatch.setenv("XAI_API_KEY", "test-not-a-real-key")
    out = tmp_path / "out"
    signals = out / "signals"
    signals.mkdir(parents=True)
    preserved = [{"url": "https://example.test/blocked", "error": "http_403", "dead": False}]
    (signals / "official_fetch_errors.json").write_text(json.dumps(preserved) + "\n", encoding="utf-8")
    article_file = tmp_path / "articles.json"
    article_file.write_text(
        json.dumps(
            {
                "official_articles": 4,
                "gnews_articles": 0,
                "official_errors": 1,
                "articles": [
                    {
                        "title": "First title",
                        "url": "https://example.test/first",
                        "description": "A minister named a duty of care",
                        "publishedAt": "",
                        "source": {"name": "Official"},
                    },
                    {
                        "title": "HOLD-ARTICLE",
                        "url": "https://example.test/hold",
                        "description": "Older page",
                        "publishedAt": "2020-01-01",
                        "source": {"name": "Official"},
                    },
                ],
            }
        ),
        encoding="utf-8",
    )
    entered_hold = threading.Event()
    inflight = {"n": 0, "max": 0}
    lock = threading.Lock()

    def transport(payload: dict) -> dict:
        with lock:
            inflight["n"] += 1
            inflight["max"] = max(inflight["max"], inflight["n"])
        try:
            user = payload["messages"][1]["content"]
            name = payload["response_format"]["json_schema"]["name"]
            if "HOLD-ARTICLE" in user:
                if name == "stage1_result":
                    entered_hold.set()
                    deadline = time.time() + 3
                    queue_path = signals / "review_queue.json"
                    while time.time() < deadline:
                        if queue_path.is_file() and "First title" in queue_path.read_text(encoding="utf-8"):
                            body = {"is_regulatory": False, "reasoning": "no"}
                            return {"choices": [{"message": {"content": json.dumps(body)}}]}
                        time.sleep(0.01)
                    raise AssertionError("review queue was not written while another article was in flight")
                raise AssertionError(name)
            if name == "stage1_result":
                assert entered_hold.wait(3)
                body = {"is_regulatory": True, "reasoning": "Official statement"}
            elif name == "stage2_result":
                body = {
                    "action_type": "existing_regulation_report",
                    "confidence": 0.4,
                    "reasoning": "Statement",
                    "regulation_name": None,
                    "jurisdiction": "au",
                    "status_change": None,
                    "summary": "A minister spoke",
                    "matched_regulation_id": None,
                }
            else:
                body = {
                    "is_signal": True,
                    "confidence": 0.9,
                    "reasoning": "Attributed minister statement",
                    "actor_name": "Example Minister",
                    "office": "Minister",
                    "actor_class": "minister",
                    "market_id": "au",
                    "specific_risk_or_mechanism": True,
                    "speaking_as_department": True,
                    "issue_or_focus": "child safety",
                    "summary": "The minister named a duty of care",
                }
            return {"choices": [{"message": {"content": json.dumps(body)}}]}
        finally:
            with lock:
                inflight["n"] -= 1

    monkeypatch.setattr("ts_monitor.intake.XaiClassifier", lambda: XaiClassifier(transport=transport))
    summary = run_intake(
        out_dir=out,
        article_file=article_file,
        seen_path=tmp_path / "seen.json",
        workers=2,
        log_every=1,
    )
    assert inflight["max"] >= 2
    assert summary["classifier"] == "xai"
    assert summary["finished"] == 2
    assert summary["partial"] is False
    assert summary["classified"] == 1
    assert summary["classify_errors"] == 0
    assert summary["signals"] == 1
    assert summary["classify_workers"] == 2
    assert summary["missing_publish_date"] == 1
    assert summary["iso_publish_date"] == 1
    assert summary["official_articles"] == 4
    queue = json.loads((signals / "review_queue.json").read_text(encoding="utf-8"))
    assert [row["title"] for row in queue["signals"]] == ["First title"]
    assert queue["review"] == []
    assert json.loads((signals / "official_fetch_errors.json").read_text(encoding="utf-8")) == preserved
    assert json.loads((signals / "classify_errors.json").read_text(encoding="utf-8")) == []
    seen = json.loads((tmp_path / "seen.json").read_text(encoding="utf-8"))
    assert set(seen["urls"]) == {"https://example.test/first", "https://example.test/hold"}
    err = capfd.readouterr().err
    assert "xai classifier 1/2" in err
    assert "xai classifier 2/2" in err
    assert "test-not-a-real-key" not in err
    assert (ROOT / "dashboard" / "data" / "regulations.json").read_bytes() == regulations
