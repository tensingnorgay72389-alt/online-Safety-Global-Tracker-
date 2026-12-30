from datetime import datetime, timezone
from email.message import Message
from urllib.error import HTTPError
import time

import pytest

from ts_monitor import archive, official_records, request_budget
from ts_monitor.evidence_sources import Source
from ts_monitor.sweep_report import report

RUN = datetime(2026, 12, 30, 12, 16, tzinfo=timezone.utc)
SOURCE = Source("au", "debates", "House", "https://example.org/index")


@pytest.mark.parametrize("kind, raw, scope", [
    ("page", "", "enumeration"),
    ("doc", "2026-12-23", "boundary_pending"),
    ("doc", "2026-12-30", "boundary_pending"),
    ("doc", "2026-12-30 09:30", "boundary_pending"),
    ("doc", "2026-12-30T09:30:00+08:00", "dated_current"),
    ("doc", "2026-12-23T12:15:59Z", "proven_older"),
    ("doc", "2026-12-30T12:16:00Z", "proven_future"),
    ("doc", "", "uncertain_undated"),
])
def test_scope_diagnostics(kind, raw, scope):
    assert archive.queue_scope(kind, raw, RUN) == scope


def test_durable_current_precedes_new_undated(tmp_path, monkeypatch):
    path = tmp_path / "archive.db"
    with archive.connect(path) as db:
        archive.enqueue(db, SOURCE, "https://example.org/durable", "doc", "prior lead", "2026-12-28")
        archive.enqueue(db, SOURCE, "https://example.org/future", "doc", "future lead", "2026-12-31")
    calls = []
    def get(url):
        calls.append(url)
        return url, b"some body", "text/html"
    def parse(url, *_args, **_kwargs):
        if url == SOURCE.url:
            return [("doc", "https://example.org/new-unknown", "unknown", "", ""),
                    ("doc", "https://example.org/new-dated", "current", "2026-12-29", ""),
                    ("doc", "https://example.org/boundary", "cutoff day", "2026-12-30", "")]
        return [("body", url, "body", "2026-12-29", "Original source evidence")]
    monkeypatch.setattr(archive, "parse_page", parse)
    sweep = archive.collect([SOURCE], 5, path, cutoff=RUN, workers=1, getter=get)
    assert calls == [SOURCE.url, "https://example.org/new-dated", "https://example.org/durable", "https://example.org/new-unknown"]
    with archive.connect(path) as db:
        health = report(db, sweep)
        assert health["pending_task_scope_diagnostics"] == {
            "boundary_pending": {"queued": 1, "actionable": 0},
            "proven_future": {"queued": 1, "actionable": 0},
        }
        assert health["totals"]["configured"] == 1
        # Existing gate remains in force, including date-boundary gaps.
        assert health["release_gate"]["status"] == "hold"


def test_national_priority_preserves_market_channel_fairness():
    state = Source("us-ca", "debates", "A", "https://example.org/state")
    au1 = SOURCE
    au2 = Source("au", "regulator", "B", "https://example.org/reg")
    sg1 = Source("sg", "debates", "C", "https://example.org/sg")
    assert list(archive.priority_round_robin([state, au1, au2, sg1])) == [au1, sg1, au2, state]


def test_retry_after_respects_deadline(monkeypatch):
    # No network: inspect the actual native generic fetch path with a clock.
    clock = [100.0]
    calls = []
    sleeps = []
    monkeypatch.setattr(request_budget.time, "monotonic", lambda: clock[0])
    def sleep(delay):
        sleeps.append(delay)
        clock[0] += delay
    monkeypatch.setattr(request_budget.time, "sleep", sleep)
    def open_(req, *, timeout):
        calls.append(timeout)
        headers = Message()
        headers["Retry-After"] = "10"
        raise HTTPError(req.full_url, 503, "Unavailable", headers, None)
    monkeypatch.setattr(official_records, "urlopen", open_)
    with pytest.raises(TimeoutError, match="route_deadline"):
        official_records.fetch("https://example.org/article", deadline=105.0)
    assert calls == [5.0]
    assert sleeps == []
    assert request_budget.timeout(18) == 18  # context reset on failure


def test_generic_retry_recovery_and_denial(monkeypatch):
    clock = [100.0]
    calls = []
    monkeypatch.setattr(request_budget.time, "monotonic", lambda: clock[0])
    monkeypatch.setattr(request_budget.time, "sleep", lambda delay: clock.__setitem__(0, clock[0] + delay))
    class Response:
        status = 200
        headers = Message()
        def __enter__(self): return self
        def __exit__(self, *args): pass
        def read(self, _limit): return b"original body"
        def geturl(self): return "https://example.org/article"
    def open_(req, *, timeout):
        calls.append(timeout)
        if len(calls) == 1:
            raise HTTPError(req.full_url, 503, "Unavailable", Message(), None)
        return Response()
    monkeypatch.setattr(official_records, "urlopen", open_)
    assert official_records.fetch("https://example.org/article", deadline=105.0)[1] == b"original body"
    assert calls == [5.0, 3.0]
    def denied(req, *, timeout):
        calls.append(timeout)
        raise HTTPError(req.full_url, 403, "Forbidden", Message(), None)
    monkeypatch.setattr(official_records, "urlopen", denied)
    with pytest.raises(HTTPError) as error:
        official_records.fetch("https://example.org/article", deadline=105.0)
    assert error.value.code == 403 and calls == [5.0, 3.0, 3.0]
