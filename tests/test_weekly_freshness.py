"""Offline regressions for the weekly collection and review scheduler."""
from datetime import datetime, timezone
from urllib.parse import parse_qs, urlsplit
import json

from ts_monitor import archive, weekly
from ts_monitor.evidence_sources import Source

RUN = datetime(2026, 12, 30, 10, 5, tzinfo=timezone.utc)


def test_all_current_native_seeds_precede_old_unattempted_pages(tmp_path, monkeypatch):
    """An eight-date native gazette, with 3 pages left in the prior checkpoint."""
    src = Source('mx', 'gazette', 'DOF', 'https://dof.gob.mx/index.php?edicion=MAT')
    seeds = archive.index_urls(src, '2026-12-23', '2026-12-30')
    assert len(seeds) == 8
    old = archive.index_urls(src, '2026-12-16', '2026-12-22')[:3]
    path = tmp_path / 'ledger.db'
    with archive.connect(path) as db:
        for url in old:
            archive.enqueue(db, src, url, 'page')
    calls = []
    clock = [0.]
    monkeypatch.setattr(archive.time, 'monotonic', lambda: clock[0])
    def getter(url):
        calls.append(url)
        clock[0] += 1
        return url, b'fixture', 'text/html'
    monkeypatch.setattr(archive, 'parse_page', lambda url,*a,**kw:[('empty',url,'','','')])
    progress = archive.SourceProgress()
    result = archive.collect_source(src, 8, path, getter, cutoff=RUN, progress=progress)
    assert set(calls) == set(seeds)
    assert result['actionable'] == len(old)
    with archive.connect(path) as db:
        assert {row['url'] for row in db.execute('SELECT url FROM tasks')} == set(old)
    archive.collect_source(src, 20, path, getter, cutoff=RUN, progress=progress)
    assert calls[8:] == old  # no deletion, no repeated seed requests


def test_fresh_detail_discovery_precedes_historical_unknown_work(tmp_path, monkeypatch):
    src = Source('gb','questions','Written questions',
                 'https://questions-statements-api.parliament.uk/api/writtenquestions/questions')
    path = tmp_path/'ledger.db'
    with archive.connect(path) as db:
        archive.enqueue(db, src, 'https://old.example/old-index', 'page')
        archive.enqueue(db, src, 'https://old.example/undated', 'doc')
    seeds = archive.index_urls(src, '2026-12-23','2026-12-30')
    latest = 'https://new.example/current-details'
    clock = [0.]
    calls = []
    monkeypatch.setattr(archive.time,'monotonic',lambda:clock[0])
    def getter(url):
        calls.append(url)
        clock[0] += 1.
        return url,b'fixture','text/html'
    def parse(url,*a,**kw):
        if url in seeds:
            return [('doc',latest,'Current reply','2026-12-29','')]
        if url == latest:
            return [('body',url,'Current reply','2026-12-29','Full answer')]
        return [('empty',url,'','','')]
    monkeypatch.setattr(archive,'parse_page',parse)
    progress = archive.SourceProgress()
    result = archive.collect_source(src,2,path,getter,cutoff=RUN,progress=progress)
    assert calls == [seeds[0], latest]
    assert result['documents'] == 1 and result['actionable'] == 2
    archive.collect_source(src,10,path,getter,cutoff=RUN,progress=progress)
    assert calls[2:] == ['https://old.example/old-index','https://old.example/undated']


def test_review_queue_uses_sweep_window_and_best_primary_origin(tmp_path):
    path = tmp_path / 'ledger.db'
    first = Source('gb','news','Official ministry','https://gov.example/root')
    secondary = Source('gb','news','Secondary outlet','https://news.example/root')
    with archive.connect(path) as db:
        db.execute("INSERT INTO sweeps VALUES('trial',?,?,?,'finished')",
                   (RUN.isoformat(), RUN.isoformat(), RUN.isoformat()))
        for source, status in ((first,'Collected'),(secondary,'Secondary lead')):
            db.execute("INSERT INTO sources(id,details,status) VALUES(?,?,?)",
                       (source.id, json.dumps(vars(source)),status))
        archive.save(db, first, 'https://gov.example/historical', 'Video games bill', '2025-05-01','Historical games regulation')
        archive.save(db, secondary, 'https://news.example/article', 'Social media regulations','2026-12-29','New social media regulation')
        archive.save(db, first, 'https://gov.example/current', 'Social media regulations','2026-12-29','New social media regulation')
        archive.save(db, first, 'https://gov.example/older', 'Social media regulations','2025-12-29','New social media regulation')
        archive.save(db, first, 'https://gov.example/routine', 'Routine announcement','2026-12-28','Routine news')
        rows=list(weekly.pending(db,set()))
        assert [r['url'] for r in rows]==['https://gov.example/current','https://gov.example/routine','https://gov.example/historical']
        assert [r['intake_window'] for r in rows]==['current','current','backlog']
        assert rows[0]['priority'] > rows[1]['priority']
        assert rows[2]['priority'] > rows[1]['priority']
        assert db.execute('SELECT COUNT(*) FROM documents').fetchone()[0]==5
        assert len(list(weekly.pending(db,{rows[0]['id']})))==2


def test_official_news_route_evidence_is_not_secondary(tmp_path, monkeypatch):
    src = Source('gb','news','Ministry newsroom','https://gov.example/root')
    path = tmp_path/'ledger.db'
    archive.connect(path).close()
    monkeypatch.setattr(archive,'parse_page',lambda *a,**kw:[('body','https://gov.example/current','Official statement','2026-12-29','Full statement')])
    archive.collect_source(src,archive.time.monotonic()+2,path,
                           lambda url:(url,b'fixture','text/html'),cutoff=RUN)
    with archive.connect(path) as db:
        assert tuple(db.execute('SELECT source_quality,text_policy FROM evidence_observations').fetchone())==(
            'official_route_unverified_completeness','public_source_extraction')
