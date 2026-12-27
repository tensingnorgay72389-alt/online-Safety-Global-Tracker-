import time
from datetime import datetime, timezone
from collections import Counter
from urllib.parse import urlsplit
from ts_monitor.archive import collect,connect,collect_source,SourceProgress
from ts_monitor.evidence_sources import Source
from ts_monitor.sweep_report import report

RUN=datetime(2026,12,27,tzinfo=timezone.utc)
A=Source('np','news','First','https://alpha.example/index')
B=Source('th','news','Second','https://beta.example/index')

def fake_get(calls, pause=.055):
    def get(url):
        calls.append(url);time.sleep(pause)
        if url.endswith('/fail'):
            raise TimeoutError('private error')
        if url.endswith('/index'):
            base=url.rsplit('/',1)[0]
            items=[(f'{base}/a','22 Dec 2026'),(f'{base}/b','23 Dec 2026'),
                   (f'{base}/fail','24 Dec 2026'),(f'{base}/future','27 Dec 2026')]
            return url, ('<rss><channel>'+''.join(f'<item><title>Topic {i}</title><link>{link}</link><pubDate>{d}</pubDate></item>' for i,(link,d) in enumerate(items))+'</channel></rss>').encode(),'application/rss+xml'
        return url, b'<article>'+b'example content '*40+b'</article>', 'text/html'
    return get

def test_fair_continuation_preserves_distinct_counts_and_never_reseeds(tmp_path):
    path=tmp_path/'db'
    calls=[]
    run=collect([A,B],8,path,cutoff=RUN,workers=1,first_slice=.035,continuation_slice=.095,getter=fake_get(calls))
    # Neither first-passed route gets a follow-up before both indexes are attempted.
    assert calls[:2]==[A.url,B.url]
    assert max(Counter(calls).values())==1
    assert all(not url.endswith('/future') for url in calls)
    with connect(path) as db:
        health=report(db,run)
        t=health['totals']
        assert t['configured']==2 and t['attempted_routes']==2
        assert t['requests']==8 and t['documents']==4 and t['routes_with_failures']==2
        assert t['actionable_queue']==0 and t['queued']==4 # failed + deferred remain explicit
        assert health['slice_metrics']['discovery']['slices']==2
        assert health['slice_metrics']['drain']['requests']==6
        assert health['slice_metrics']['drain']['documents']==4
        assert health['document_capture_forms']=={'detail_body':4}
        assert dict(db.execute("SELECT state,count(*) FROM source_candidates GROUP BY state").fetchall())=={'deferred':2,'failed':2,'retrieved':4}
        assert 'private error' not in str(health)

def test_same_progress_keeps_old_empty_and_failures_but_fresh_sweep_retries(tmp_path):
    path=tmp_path/'db';connect(path).close()
    calls=[]
    progress=SourceProgress()
    get=fake_get(calls,.04)
    first=collect_source(A,time.monotonic()+.025,path,get,cutoff=RUN,progress=progress)
    assert first['attempted']==1 and first['actionable']>0
    last=collect_source(A,time.monotonic()+2,path,get,cutoff=RUN,progress=progress)
    assert last['attempted']==4 and last['documents']==2 and last['failures']==1 and last['actionable']==0
    assert calls.count(A.url)==1
    assert calls.count('https://alpha.example/fail')==1
    # A new invocation can retry a failed target; no new sweep inherits old counts.
    result=collect_source(A,time.monotonic()+2,path,get,cutoff=RUN)
    assert result['attempted']==4 and result['documents']==2 and result['failures']==1
    assert calls.count(A.url)==2 and calls.count('https://alpha.example/fail')==2


def test_attachment_parent_only_resolves_if_every_link_retrieved(tmp_path, monkeypatch):
    import ts_monitor.archive as a
    path=tmp_path/'db';connect(path).close()
    # Simulate an index, then source article with two linked source files.
    base='https://alpha.example'
    def parsed(url,data,mime,source,detail,*args,**kwargs):
        if url==A.url:return [('doc',base+'/article','Release','2026-12-22','')]
        if url.endswith('/article'):return [('doc',base+'/file1','PDF 1','2026-12-22',''),('doc',base+'/file2','PDF 2','2026-12-22','')]
        return [('body',url,'Full document','2026-12-22','Actual evidence')]
    monkeypatch.setattr(a,'parse_page',parsed)
    calls=[]
    def get(url):
        calls.append(url)
        if url.endswith('/file2'):raise TimeoutError()
        return url,b'page','text/html'
    collect_source(A,time.monotonic()+2,path,get,cutoff=RUN)
    with connect(path) as db:
        assert db.execute("SELECT state FROM source_candidates WHERE url LIKE '%/article'").fetchone()[0]=='attachment_pending'
        assert db.execute("SELECT state FROM source_candidates WHERE url LIKE '%/file2'").fetchone()[0]=='failed'
    # A new sweep retries the unresolved child; completed parent can become resolved.
    collect_source(A,time.monotonic()+2,path,lambda url:(url,b'page','text/html'),cutoff=RUN)
    with connect(path) as db:
        assert db.execute("SELECT state FROM source_candidates WHERE url LIKE '%/article'").fetchone()[0]=='retrieved_via_attachment'


def test_etda_scope_short_buddhist_date_and_mdes_notice_panel():
    from ts_monitor.official_records import parse_page
    base='https://www.etda.or.th'
    index=base+'/th/newsevents/pr-news/Digital-Platform-Services.aspx'
    detail=base+'/th/pr-news/DPS/fee-guide.aspx'
    src=Source('th','regulator','ETDA',index)
    html=f"""<div class="box-thumbnail2f"><div class="box-article-des2f">
    <div class="title2f"><a href="{detail}">fee guidance</a></div></div>
    <ul class="list-inline"><li>22 ธ.ค. 69</li></ul></div>
    <a href="{index}?page=2">next</a>""".encode()
    rows=list(parse_page(index,html,'text/html',src,False,since='2026-12-20'))
    assert rows==[('doc',detail,'fee guidance','2026-12-22',''),('page',index+'?page=2','','','')]
    body=b'<form><div class="content-editor"><div class="detail-asset"><li class="date">'+ '22 ธ.ค. 69'.encode()+b'</li></div><h3>Fee guide</h3><p>Primary body</p></div><aside>Unrelated</aside></form>'
    rows=list(parse_page(detail,body,'text/html',src,True,since='2026-12-20'))
    assert rows[0][3]=='2026-12-22' and 'Primary body' in rows[0][4] and 'Unrelated' not in rows[0][4]
    index='https://www.mdes.go.th/law'
    src=Source('th','consultation','MDES',index)
    html=b'<div id="panel-118"><div class="act5"><a href="https://www.mdes.go.th/law/detail/11871">notice</a></div></div><a href="https://www.mdes.go.th/law/detail/22">unrelated</a>'
    assert list(parse_page(index,html,'text/html',src,False,since='2026-12-20'))==[('doc','https://www.mdes.go.th/law/detail/11871','notice','','')]


def test_mdes_pdf_uses_only_labelled_consultation_opening(monkeypatch):
    import ts_monitor.official_records as o
    url='https://www.mdes.go.th/law/detail/11871'
    src=Source('th','consultation','MDES',url)
    notice='ระยะเวลาการรับฟังความคิดเห็น \nตั้งแต่วันที่ ๓๐ พฤศจิกายน ๒๕๖๙ ถึงวันที่ ๒๙ ธันวาคม ๒๕๖๙'
    old_law='ประเมินผลกฎหมาย ตั้งแต่วันที่ ๑๗ มีนาคม ๒๕๖๖ ถึงวันที่ ๓๑ ธันวาคม ๒๕๖๘'
    monkeypatch.setattr(o,'pdf_text',lambda *_: old_law+'\n'+notice)
    assert list(o.parse_page(url,b'%PDF','application/pdf',src,True))[0][3]=='2026-11-30'
    monkeypatch.setattr(o,'pdf_text',lambda *_: old_law)
    assert list(o.parse_page(url,b'%PDF','application/pdf',src,True))[0][3]==''


def test_detail_older_date_not_counted_as_missing_attachment(tmp_path,monkeypatch):
    import ts_monitor.archive as a
    path=tmp_path/'db'
    connect(path).close()
    def parse(url,*args,**kwargs):
        if url==A.url:return [('doc','https://alpha.example/historical','Old record','','')]
        return [('body',url,'Actual dated historical record','2026-11-30','source body')]
    monkeypatch.setattr(a,'parse_page',parse)
    collect_source(A,time.monotonic()+2,path,lambda url:(url,b'page','text/html'),cutoff=RUN)
    with connect(path) as db:
        assert db.execute("SELECT state FROM source_candidates").fetchone()[0]=='older'
        assert db.execute("SELECT count(*) FROM documents").fetchone()[0]==0
