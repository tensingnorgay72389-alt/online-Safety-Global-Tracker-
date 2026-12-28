from datetime import datetime, timezone
from ts_monitor.archive import collect, connect, round_robin_sources
from ts_monitor.evidence_sources import Source
from ts_monitor.sweep_report import report

NOW = datetime(2026, 12, 27, tzinfo=timezone.utc)
ROWS = [Source('np', 'debate', 'House', 'https://example.org/1'),
        Source('np', 'debate', 'House', 'https://example.org/2'),
        Source('np', 'gazette', 'Gazette', 'https://example.org/3'),
        Source('th', 'debate', 'House', 'https://example.org/4')]


def test_market_and_channel_round_robin():
    assert list(round_robin_sources(ROWS)) == [ROWS[0], ROWS[3], ROWS[2], ROWS[1]]


def test_deadline_does_not_inherit_previous_success(tmp_path):
    path = tmp_path / 'ledger.db'
    def mock(*args, **kwargs):
        return dict(attempted=1, documents=2, failures=0, queued=0, undated=0, outcome='Collected')
    first = collect(ROWS, 20, path, cutoff=NOW, collector=mock)
    with connect(path) as db:
        before = report(db, first)
        assert before['totals']['routes_with_documents'] == 4
    second = collect(ROWS, 0, path, cutoff=NOW, collector=mock)
    with connect(path) as db:
        outcome = report(db, second)
        assert outcome['totals']['configured'] == 4
        assert outcome['totals']['not_started'] == 4
        assert outcome['totals']['routes_with_documents'] == 0
        assert outcome['totals']['attempted_routes'] == 0
        assert 'not established' in outcome['certification']


def test_errors_empty_no_request_and_unresolved_are_separate(tmp_path):
    path = tmp_path / 'ledger.db'
    def mock(source, *args, **kwargs):
        if source == ROWS[0]:
            raise TimeoutError('secret')
        if source == ROWS[1]:
            return dict(attempted=1, documents=0, failures=0, queued=0, undated=0, outcome='Confirmed empty result')
        if source == ROWS[2]:
            return dict(attempted=2, documents=1, failures=1, queued=3, undated=1, outcome='Partial')
        return dict(attempted=0, documents=0, failures=0, queued=1, undated=0, outcome='Partial')
    run = collect(ROWS, 30, path, cutoff=NOW, collector=mock)
    with connect(path) as db:
        outcome = report(db, run)
        t = outcome['totals']
        assert t['configured'] == 4 and t['failed'] == 1
        assert t['explicit_empty'] == 1 and t['no_request'] == 1
        assert t['routes_with_pending'] == 2 and t['routes_with_failures'] == 2
        assert t['attempted_routes'] == 2 and t['routes_with_documents'] == 1
        assert 'secret' not in str(outcome)
