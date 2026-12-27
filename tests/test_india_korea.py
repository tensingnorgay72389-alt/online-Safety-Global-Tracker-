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
