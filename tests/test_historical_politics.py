from datetime import date,timedelta
from pathlib import Path
import json
import os
import pytest
from ts_monitor import historical_politics as h
from ts_monitor.evidence_sources import Source
from ts_monitor.weekly_markets import weekly_since,WEEKLY_LOOKBACK_DAYS
from ts_monitor.india_korea import LS_UI,LS_SESSIONS,RS_UI
from urllib.parse import parse_qs,urlsplit

UK=Source('gb','debates','Hansard','https://hansard-api.parliament.uk/search/debates.json')
JP=Source('jp','debates','Diet','https://kokkai.ndl.go.jp/api/meeting')
NP=Source('np','questions','Parliament','https://na.parliament.gov.np/np/videos')
LS=Source('in','questions','Lok Sabha',LS_UI)
RS=Source('in','questions','Rajya Sabha',RS_UI)
OFF=Source('bd','debates','Outside priority','https://example.org/public')
SPAN=h.period('2024-12-28','2025-01-10')

def test_exact_two_year_windows_and_unchanged_weekly():
    p=h.period('2024-12-28','2026-12-27')
    ws=list(h.windows(p))
    assert len(ws)==105 and ws[0].start==h.START and ws[-1].end==h.END
    assert sum((w.end-w.start).days for w in ws)==730
    assert all(a.end==b.start for a,b in zip(ws,ws[1:]))
    assert all((w.end-w.start).days<=7 for w in ws)
    assert WEEKLY_LOOKBACK_DAYS==7 and weekly_since(date(2026,12,28))=='2026-12-21'
    with pytest.raises(ValueError):h.period('2024-12-27','2026-12-27')
    with pytest.raises(ValueError):h.period('2024-12-28','2026-12-28')
    with pytest.raises(ValueError):h.period('2025-01-10','2024-12-28')

def test_plan_scope_and_capabilities():
    p=h.plan([UK,JP,NP,LS,RS,OFF],SPAN)
    assert {r['market'] for r in p['routes']}=={'gb','jp','np','in'}
    assert p['route_counts']=={'date-addressable':2,'index-only':1,'session-routed':1,'session-limited':1}
    assert len(p['jobs'])==8 and p['actual_fetches']==p['complete_certifications']==0
    assert not p['alert'] and not p['publish']
    assert len(h.plan([NP],SPAN,sample_index=True)['jobs'])==1
    assert len(h.plan([RS],SPAN,sample_index=True)['jobs'])==2

@pytest.fixture
def db(tmp_path):
    c=h.connect(tmp_path/'private'/'history.db')
    yield c
    c.close()

def test_native_hansard_uk_complete_turns_resume_and_review(db):
    p=h.plan([UK],SPAN)
    calls=[]
    link='https://hansard-api.parliament.uk/debates/debate/FIXTURE.json'
    def getter(url):
        calls.append(url)
        if '/search/' in url:
            q=parse_qs(urlsplit(url).query)
            assert q['startDate'][0] in ('2024-12-28','2025-01-04')
            out={'Results':[{'DebateSectionExtId':'FIXTURE','Title':'A debate','SittingDate':'2025-01-04'}],'TotalResultCount':1}
        else:
            assert url==link
            out={'Overview':{'Title':'An ordinary debate','Date':'2025-01-04'},
                 'Items':[{'ItemId':11,'AttributedTo':'Named member A','Value':'<p>General regional bus service.</p>'},
                          {'ItemId':12,'AttributedTo':'Named member B','Value':'<p>Urgent video game loot boxes regulation and social media age verification.</p>'},
                          {'ItemId':13,'AttributedTo':'Named member C','Value':'<p>General local economic update.</p>'}]}
        return url,json.dumps(out).encode(),'application/json'
    first=h.run_batch(db,p,1,30,getter=getter)
    assert first['attempted_this_batch']==1 and first['tasks']['pending']>=1
    later=h.run_batch(db,p,20,30,getter=getter)
    assert later['tasks'].get('pending',0)==0 and later['unique_evidence']==3
    assert db.execute('SELECT COUNT(*) FROM raw').fetchone()[0]==2
    allbody=[r[0] for r in db.execute('SELECT body FROM evidence')]
    assert any('Named member A' in x for x in allbody) and any('Named member C' in x for x in allbody)
    review=h.review_rows(db)
    assert len(review)==1 and 'Named member B' in review[0]['passage']
    assert review[0]['historical_not_new'] and review[0]['review_required'] and not review[0]['alert'] and not review[0]['publish']
    h.record_review(db,review[0]['id'],'confirmed')
    assert h.review_rows(db)==[]
    count=len(calls)
    h.run_batch(db,p,10,30,getter=getter)
    assert len(calls)==count

def test_out_of_window_context_and_identical_body_cross_window(db):
    p=h.plan([JP],SPAN)
    content='AI child safety and social media'
    def getter(url):
        return url,b'{}','application/json'
    def parser(url,data,mime,source,detail,until,**kw):
        yield 'body','https://kokkai.ndl.go.jp/speech/1','Same speech','2025-01-04',content
        yield 'body','https://kokkai.ndl.go.jp/speech/2','Older speech','2024-12-27',content
        yield 'body','https://kokkai.ndl.go.jp/speech/3','Unknown date','',content
        yield 'scope_gap',url+'#gap','Missing sitting',kw['since'],''
    r=h.run_batch(db,p,10,30,getter=getter,parser=parser)
    assert r['unique_evidence']==3
    assert r['date_states']=={'in-window':1,'outside-window':3,'undated':2}
    assert r['jobs']['drained_with_explicit_gaps']==2
    assert len(h.review_rows(db))==1 and h.review_rows(db)[0]['published']=='2025-01-04'
    assert db.execute('SELECT COUNT(*) FROM occurrence').fetchone()[0]==6

def test_failed_retry_and_no_archive_pruning(db):
    p=h.plan([JP],SPAN)
    def fail(_):raise ValueError('fixture_failure')
    r=h.run_batch(db,p,1,10,getter=fail)
    assert r['tasks']['failed']==1
    def getter(url):return url,b'payload','application/json'
    def parser(url,data,mime,source,detail,until,**kw):
        yield 'body','https://kokkai.ndl.go.jp/speech/4','Priority','2025-01-04','AI and video games'
    r=h.run_batch(db,p,10,30,getter=getter,parser=parser,retry_failed=True)
    assert not r['tasks'].get('failed') and r['unique_evidence']==1
    assert db.execute('SELECT COUNT(*) FROM fetches WHERE state="failed"').fetchone()[0]==1

def test_lok_sabha_literal_dates_and_caching(db):
    p=h.plan([LS],SPAN)
    data=[{'loksabha':18,'sessions':[{'sessionNo':3,'sessionPeriod':['01/01/2025 to 06/01/2025'],'dates':['02/01/2025','07/01/2025']}]}]
    calls=[]
    def getter(url):
        calls.append(url)
        if url==LS_SESSIONS:return url,json.dumps(data).encode(),'application/json'
        return url,b'payload','application/json'
    def parser(url,data,mime,source,detail,until,**kw):
        yield 'empty',url,'','',''
    r=h.run_batch(db,p,20,30,getter=getter,parser=parser)
    assert calls.count(LS_SESSIONS)==1
    assert sorted(parse_qs(urlsplit(x).query)['answerdate'][0] for x in calls if x!=LS_SESSIONS)==['02.01.2025','07.01.2025']
    assert r['lead_kinds']['scope_gap']>=1
    assert db.execute('SELECT COUNT(*) FROM fetches WHERE detail="reused_catalogue_snapshot"').fetchone()[0]==1

def test_private_permissions(db,tmp_path):
    assert os.stat(tmp_path/'private').st_mode&0o777==0o700
    assert os.stat(tmp_path/'private'/'history.db').st_mode&0o777==0o600
    bad=tmp_path/'bad';bad.mkdir(mode=0o755);bad.chmod(0o755)
    with pytest.raises(ValueError):h.connect(bad/'db')

def test_public_link():
    assert h.public_link('https://kokkai.ndl.go.jp/api/meeting')
    for x in ('http://127.0.0.1/','https://a.local/','https://foo.org/?api_key=a','https://name:pass@foo.org/','file:///etc/passwd'):
        assert not h.public_link(x)

def test_rajya_sabha_only_verified_resume_windows():
    from ts_monitor.india_korea import RS_SESSIONS
    data=json.dumps([{'ssn_no':i} for i in range(267,273)]).encode()
    old=h.rs_historical_catalogue(RS_SESSIONS,data,h.period('2025-03-10','2025-03-16'))
    assert [k for k,*_ in old]==['metadata','page']
    assert 'Session_267' in old[0][1]
    assert 'ses_no=267' in parse_qs(urlsplit(old[1][1]).query)['whereclause'][0]
    gap=h.rs_historical_catalogue(RS_SESSIONS,data,h.period('2026-12-21','2026-12-27'))
    assert [k for k,*_ in gap]==['scope_gap']

def test_archive_indexed_one_census_job_and_native_gap():
    s=Source('my','debates','Hansard','https://hansard.parlimen.gov.my/katalog/dewan-rakyat')
    p=h.plan([s],h.period('2024-12-28','2026-12-27'))
    assert p['route_counts']=={'archive-indexed':1}
    assert len(p['jobs'])==1 and p['jobs'][0]['mode']=='archive-indexed'

def test_late_reply_discovers_old_attachment_in_other_slice(db):
    p=h.plan([JP],SPAN)
    doc='https://kokkai.ndl.go.jp/speech/old'
    def getter(url):return url,b'payload','application/json'
    def parser(url,data,mime,source,detail,until,**kw):
        if detail:
            yield 'body',doc,'Question about AI','2024-12-30','Named member asked about AI and social media'
        elif kw['since']=='2025-01-04':
            yield 'doc',doc,'Prior question','2024-12-30',''
            yield 'body','https://kokkai.ndl.go.jp/speech/later','Late answer','2025-01-04','Minister confirmed online safety policy'
        else:
            yield 'empty',url,'','',''
    result=h.run_batch(db,p,20,30,getter=getter,parser=parser)
    assert result['unique_evidence']==2
    assert {r['published'] for r in h.review_rows(db)}=={'2024-12-30','2025-01-04'}
    assert db.execute("SELECT start FROM jobs j JOIN tasks t ON j.id=t.job WHERE t.url=?",(doc,)).fetchone()[0]=='2024-12-28'
