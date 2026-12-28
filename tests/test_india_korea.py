import json
from urllib.parse import parse_qs,urlsplit
import pytest
from ts_monitor.evidence_sources import Source,registry
from ts_monitor.official_records import index_urls, parse_page, sansad_question_header
from ts_monitor.india_korea import LS_SESSIONS,LS_API,LS_UI,MCST

IN=Source('in','questions','Lok Sabha',LS_UI)
KR=Source('kr','news','MCST',MCST)
def parse_ls(url,payload):
    return list(parse_page(url,json.dumps(payload).encode(),'application/json',IN,
                           since='2026-12-20',until='2026-12-26'))
def test_lok_sabha_session_then_daily_unfiltered_queries():
    assert index_urls(IN,'2026-12-20','2026-12-26') == [LS_SESSIONS]
    rows=parse_ls(LS_SESSIONS,[{'loksabha':18,'sessions':[{'sessionPeriod':['21/12/2026 to 30/12/2026']}]},
                               {'loksabha':17,'sessions':[{'sessionPeriod':['01/06/2019 to 10/06/2019']}]}])
    assert len(rows)==7
    q=[parse_qs(urlsplit(r[1]).query) for r in rows]
    assert q[0]['loksabhaNo']==['17'] and q[-1]['loksabhaNo']==['18']
    assert q[0]['answerdate']==['20.12.2026'] and q[-1]['answerdate']==['26.12.2026']
    assert all('keyWord' not in row and 'ministryCode' not in row for row in q)

def make_row(n):
    return {'quesNo':n,'type':'UNSTARRED','lokNo':'18','date':'23.12.2026',
            'subjects':'Topic '+str(n),'questionsFilePath':f'https://sansad.in/getFile/lsapps/loksabhaquestions/annex/189/AU{n}_id.pdf?source=lsapps'}
def test_lok_sabha_pagination_and_bad_dates_or_incomplete_page():
    url=LS_API+'?loksabhaNo=18&pageNo=1&locale=en&pageSize=100&answerdate=23.12.2026'
    values=[make_row(n) for n in range(100)]
    payload=[{'totalRecordSize':101,'listOfQuestions':values}]
    rows=parse_ls(url,payload)
    assert len(rows)==101 and rows[-1][0]=='page'
    assert parse_qs(urlsplit(rows[-1][1]).query)['pageNo']==['2']
    assert rows[0][3]=='2026-12-23'
    assert parse_ls(url,[{'totalRecordSize':0,'listOfQuestions':[]}])[0][0]=='empty'
    values[0]['date']='22.12.2026'
    with pytest.raises(ValueError,match='index_layout_changed'):parse_ls(url,payload)
    with pytest.raises(ValueError,match='index_layout_changed'):parse_ls(url,[{'totalRecordSize':2,'listOfQuestions':[make_row(1)]}])
    no_pdf=make_row(1);no_pdf['questionsFilePath']='https://unrelated.example/file.pdf'
    assert parse_ls(url,[{'totalRecordSize':1,'listOfQuestions':[no_pdf]}])[0][0]=='undated'

def test_pdf_heading_variants():
    url=make_row(203)['questionsFilePath']
    for header in ('UNSTARRED QUESTION NO-203\nANSWERED ON-21/12/2026','STARRED QUESTION NO. *203\nANSWERED ON. 21.12.2026'):
        assert sansad_question_header(url,'[page 1]\nLOK SABHA\n'+header)[1]=='2026-12-21'

def test_mcst_pagination_and_exact_attachment_route():
    assert MCST in {s.url for s in registry()}
    html='<table><tr><td aria-label="제목"><a href="pressView.jsp?pSeq=22924">Release</a></td><td aria-label="게시일">2026.12.23.</td></tr></table><a class="page-link" href="/site/s_notice/press/pressList.jsp?pCurrentPage=2">2</a>'
    rows=list(parse_page(MCST,html.encode(),'text/html',KR,since='2026-12-20'))
    assert len(rows)==2 and rows[0][3]=='2026-12-23' and rows[1][0]=='page'
    detail="""<h3 class="view_title">Release</h3><dl class="board"><dt>게시일</dt><dd>2026.12.23.</dd><dt>본문파일</dt><dd><div class="pdf_down">report.pdf</div><div class="add_file_wrapbtn"><a onclick="file_download('report.pdf', '20261223080657592216028926_PRESS20261223080657143373.pdf', '0302000000');return false;">Download</a></div></dd></dl>"""
    url=rows[0][1]
    r=list(parse_page(url,detail.encode(),'text/html',KR,True))
    assert r[0][0]=='doc' and r[0][3]=='2026-12-23'
    assert urlsplit(r[0][1]).path.endswith('/UplDownloadFile')
    assert parse_qs(urlsplit(r[0][1]).query)['pPath']==['0302000000']
    with pytest.raises(ValueError,match='index_layout_changed'):
        list(parse_page(url,detail.replace("'report.pdf'","'..%2Freport.pdf'").encode(),'text/html',KR,True))
    assert len(list(parse_page(MCST,html.replace('2026.12.23.','2026.12.19.').encode(),'text/html',KR,since='2026-12-20')))==1

def test_discovered_links_retained_after_task_expires(tmp_path):
    from ts_monitor.archive import connect,enqueue,collect_source
    from datetime import datetime,timezone
    import time
    p=tmp_path/'archive.db'
    db=connect(p)
    enqueue(db,IN,'https://sansad.in/getFile/lsapps/loksabhaquestions/annex/189/AU1_a.pdf?source=lsapps','doc','Old question','2026-12-01')
    db.commit()
    # Even removing an outdated queue task cannot erase discovery evidence.
    db.execute('delete from tasks');db.commit()
    assert tuple(db.execute('select title,published,state from source_candidates').fetchone())==('Old question','2026-12-01','discovered')
    db.close()

def test_government_bill_procedural_dates_separate():
    from ts_monitor.sa_pk import listing
    from bs4 import BeautifulSoup
    url='https://www.senate.gov.pk/en/gbna.php'
    headers=['No','Title','National Assembly','Receipt','Circulation','Introduction','Report','Consideration','Transmission','Date of assent by the President','Remarks','PDF']
    fields=['1','Test bill','December 17, 2026','December 18, 2026','December 23, 2026','','','','','','','<a href="../uploads/documents/1798007345_268.pdf">PDF</a>']
    html='<table id="example"><thead><tr>'+''.join('<th>'+v+'</th>' for v in headers)+'</tr></thead><tbody><tr>'+''.join('<td>'+v+'</td>' for v in fields)+'</tr></tbody></table>'
    rows=listing(url,BeautifulSoup(html,'html.parser'),'2026-12-20')
    assert len(rows)==1 and rows[0][0]=='body' and rows[0][3]=='2026-12-23'
    assert 'National Assembly passage: 2026-12-17' in rows[0][4]


def test_online_money_gaming_title_is_priority_not_general_sport():
    from ts_monitor.game_policy import classify
    assert 'real-money games' in classify('Online Money Gaming',official_action=True)
    assert classify('Gaming and monetisation',official_action=True)
    assert not classify('Commonwealth Games',official_action=True)


def test_rajya_sabha_latest_and_previous_unfiltered_public_queries():
    from ts_monitor.india_korea import RS_UI, RS_SESSIONS, RS_API, rs_query, rs_json
    source=Source('in','questions','Rajya Sabha',RS_UI)
    assert index_urls(source,'2026-12-20','2026-12-27') == [RS_SESSIONS]
    records=[{'ssn_no':n,'sessiondate':None} for n in [270,272,271]]
    rows=rs_json(RS_SESSIONS,json.dumps(records).encode(),'2026-12-20','2026-12-27')
    assert rows==[('page',rs_query(n,'2026-12-20','2026-12-27'),'','','') for n in [272,271]]
    q=parse_qs(urlsplit(rows[0][1]).query)
    assert q=={'whereclause':["ses_no=272 and (CONVERT(datetime, adate, 103) <= CONVERT(datetime, '27/12/2026', 103)) and (CONVERT(datetime, adate, 103) >= CONVERT(datetime, '20/12/2026', 103))"]}
    assert rows[0][1].startswith(RS_API+'?')
    for invalid in ('272 OR 1=1',True,1):
        with pytest.raises(ValueError,match='index_layout_changed'):rs_query(invalid,'2026-12-20','2026-12-27')
    with pytest.raises(ValueError,match='index_layout_changed'):rs_query(272,'2026-12-01','2026-12-27')


def make_rs(n=472, ident=329190, *, session=272):
    return {'qslno':ident,'qno':float(n),'qtype':'UNSTARRED   ','qtitle':'NCPCR consultation on online safety of children',
            'ses_no':session,'ans_date':'23.12.2026','adate':'2026-12-23T00:00:00','status':'Answered  ',
            'files':f'https://sansad.in/getFile/annex/{session}/AU{n}_HljUyO.pdf?source=pqars'}


def test_rajya_sabha_all_records_and_missing_pdf_distinct_from_known_date():
    from ts_monitor.india_korea import RS_UI, rs_query
    source=Source('in','questions','Rajya Sabha',RS_UI)
    url=rs_query(272,'2026-12-20','2026-12-27')
    def parse(values):
        return list(parse_page(url,json.dumps(values).encode(),'application/json',source,since='2026-12-20',until='2026-12-27'))
    q=make_rs()
    unrelated=make_rs(333,329191);unrelated['qtitle']='Non-technology question'
    missing=make_rs(444,329192);missing['files']='https://untrusted.example/a.pdf'
    rows=parse([q,unrelated,missing])
    assert [x[0] for x in rows]==['doc','doc','missing']
    assert all(x[3]=='2026-12-23' for x in rows)
    assert rows[2][1].endswith('#question-329192')
    assert parse([])==[('empty',url,'','','')]
    assert len(parse([q,q]))==1
    bad=make_rs(session=271)
    with pytest.raises(ValueError,match='index_layout_changed'):parse([bad])
    bad=make_rs();bad['adate']='2026-12-24T00:00:00'
    with pytest.raises(ValueError,match='index_layout_changed'):parse([bad])
    bad=make_rs();bad['qtitle']='conflicting repeated identity'
    with pytest.raises(ValueError,match='index_layout_changed'):parse([q,bad])
    bad=make_rs();bad['files']='https://sansad.in/getFile/annex/272/AU473_HljUyO.pdf?source=pqars'
    assert parse([bad])[0][0]=='missing'
    with pytest.raises(ValueError,match='index_layout_changed'):
        list(parse_page(url+'&irrelevant=true',json.dumps([q]).encode(),'application/json',source,
                       since='2026-12-20',until='2026-12-27'))


def test_rajya_sabha_pdf_heading_spacing_and_ordinal_date():
    url=make_rs()['files']
    for date in ('23.12.2026','23RD DECEMBER, 2026','23 December 2026'):
        title,stamp=sansad_question_header(url,f'[page 1]\nRAJYASABHA\nUNSTARRED QUESTION NO 472\nTO BE ANSWERED ON {date}')
        assert stamp=='2026-12-23' and title.startswith('Rajya Sabha · question 472')


def test_rajya_sabha_missing_attachment_is_durable_and_never_fetched(tmp_path):
    from ts_monitor.archive import collect_source,connect
    from ts_monitor.india_korea import RS_UI,RS_SESSIONS,rs_query
    from datetime import datetime,timezone
    import time
    source=Source('in','questions','Rajya Sabha',RS_UI)
    def getter(url):
        if url==RS_SESSIONS:
            value=[{'ssn_no':272,'sessiondate':None}]
        else:
            assert url==rs_query(272,'2026-12-20','2026-12-27')
            row=make_rs();row['files']=None;value=[row]
        return url,json.dumps(value).encode(),'application/json'
    p=tmp_path/'archive.db'
    connect(p).close()
    result=collect_source(source,time.monotonic()+10,p,getter=getter,cutoff=datetime(2026,12,27,tzinfo=timezone.utc))
    assert result['attempted']==2 and result['documents']==0 and result['failures']==1
    assert result['undated']==0 and result['queued']==0 and 'missing attachments' in result['outcome']
    with connect(p) as db:
        assert tuple(db.execute('select published,state from source_candidates').fetchone())==('2026-12-23','missing_attachment')


def test_rajya_sabha_printed_date_conflict_not_ingested_from_listing(monkeypatch,tmp_path):
    from ts_monitor.archive import collect_source,connect
    from ts_monitor.india_korea import RS_UI,RS_SESSIONS,rs_query
    import ts_monitor.archive as archive
    from datetime import datetime,timezone
    import time
    source=Source('in','questions','Rajya Sabha',RS_UI)
    q=make_rs(224)
    printed='RAJYA SABHA\nUNSTARRED QUESTION NO. 224\nANSWERED ON TUESDAY, DECEMBER 22, 2025/ PAUSHA 01, 1948 (SAKA)'
    assert sansad_question_header(q['files'],printed)[1]=='2025-12-22'
    q['ans_date']='22.12.2026';q['adate']='2026-12-22T00:00:00'
    orig=archive.parse_page
    def parser(url,*args,**kwargs):
        if url==q['files']:
            return [('body',url,'Actual answer','2025-12-22',printed)]
        return orig(url,*args,**kwargs)
    monkeypatch.setattr(archive,'parse_page',parser)
    def getter(url):
        if url==RS_SESSIONS:
            return url,json.dumps([{'ssn_no':272}]).encode(),'application/json'
        if url==rs_query(272,'2026-12-20','2026-12-27'):
            return url,json.dumps([q]).encode(),'application/json'
        assert url==q['files']
        return url,b'%PDF','application/pdf'
    p=tmp_path/'archive.db';connect(p).close()
    result=collect_source(source,time.monotonic()+10,p,getter=getter,cutoff=datetime(2026,12,27,tzinfo=timezone.utc))
    assert result['documents']==0 and result['queued']==1 and result['failures']==1
    with connect(p) as db:
        assert tuple(db.execute('select published,state from source_candidates').fetchone())==('2026-12-22','date_conflict')
        assert tuple(db.execute('select published,reason from date_checks').fetchone())==('2025-12-22','publication_date_conflict')
        assert not db.execute('select * from documents').fetchone()


def test_sansad_heading_the_and_number_variants():
    url=make_rs(390)['files']
    assert sansad_question_header(url,'RAJYA SABHA\nUNSTARRED QUESTION NO. 390\nTO BE ANSWERED ON THE 23RD DECEMBER, 2026/ PAUSHA 2, 1948 (SAKA)')[1]=='2026-12-23'
    assert sansad_question_header(url,'RAJYA SABHA\nUNSTARRED QUESTION NUMBER: 390\nTO BE ANSWERED ON 23.12.2026')[1]=='2026-12-23'
