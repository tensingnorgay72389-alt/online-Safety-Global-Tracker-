import pytest
from ts_monitor.evidence_sources import Source,registry
from ts_monitor.official_records import index_urls,parse_page
from ts_monitor.kr_regulators import PIPC,ARTICLE,BOARDS,pipc_index,KFTC,KOREA,KFTC_DETAIL

START,END='2026-12-20','2026-12-27'
NEWS=pipc_index('BS074',BOARDS['BS074'])
SRC=Source('kr','regulator','PIPC',NEWS)
FTC=Source('kr','regulator','KFTC',KFTC)


def parse(src,url,html,detail=False):
    return list(parse_page(url,html.encode(),'text/html',src,detail,END,since=START))


def pipc_table(rows,page=1,more=True):
    return '<table class="board"><tbody>'+''.join(
        f'<tr><td>{no}</td><td class="boardTitle"><a href="{ARTICLE}?bbsId=BS074&amp;mCode=C020010000&amp;nttId={i}">Title {i}<span class="new">N</span></a></td><td>Unit</td><td>{stamp}</td><td></td><td>1</td></tr>'
        for no,i,stamp in rows)+f'</tbody></table><li><strong>{page}</strong></li>'+(
        f'<a href="?pageIndex={page+1}">{page+1}</a>' if more else '')


def test_routes_registered_and_pagination_not_silently_truncated():
    urls={s.url for s in registry()}
    assert KFTC in urls
    assert all(pipc_index(k,v) in urls for k,v in BOARDS.items())
    html=pipc_table([('공지',1,'2024-01-01'),('90',8,'2026-12-21'),('89',7,'2026-12-18'),('88',6,'2026-12-22')])
    records=parse(SRC,NEWS,html)
    assert records[1][2]=='Title 8' and records[3][3]=='2026-12-22'
    assert records[-1]==('page',NEWS+'&pageIndex=2','','','')
    # Observed numbered order may differ from date order; do not stop at first
    # older row, or let a pinned old post make the entire page seem outdated.
    one_old=pipc_table([('88',6,'2026-12-19')])
    assert parse(SRC,NEWS,one_old)[-1][0]=='page'
    two_old=pipc_table([('87',5,'2026-12-15'),('86',4,'2026-12-16')],page=2)
    assert all(r[0]=='doc' for r in parse(SRC,NEWS+'&pageIndex=2',two_old))
    with pytest.raises(ValueError,match='index_layout_changed'):
        parse(SRC,NEWS+'&pageIndex=2',one_old) # ignored page request
    with pytest.raises(ValueError,match='index_layout_changed'):
        parse(SRC,NEWS,html.replace('nttId=8','nttId=7'))
    with pytest.raises(ValueError,match='index_layout_changed'):
        parse(SRC,NEWS,html.replace('2026-12-21','unknown'))


def test_pipc_pdf_attachments_and_missing_nonpdf():
    url=NEWS.replace('selectBoardList','selectBoardArticle')+'&nttId=12760'
    def a(name,file,seq,ext):
        return f'<div class="download"><a alt="{name}" onclick="javascript:fn_egov_downFile(\'{file}\',\'{seq}\',\'{ext}\')">Download</a></div>'
    html='<table class="tbView"><tr><th>제목</th><td>Proposed plan</td></tr><tr><th>작성일</th><td>2026-12-24</td></tr><tr><td class="tbl_cnts">Full release body</td></tr><tr><td>'+a('plan.hwpx','FILE_123','0','hwpx')+a('plan.pdf','FILE_123','1','pdf')+a('appendix.pdf','FILE_123','2','pdf')+a('standalone.hwp','FILE_123','3','hwp')+'</td></tr></table>'
    rows=parse(SRC,url,html,True)
    assert [r[0] for r in rows]==['body','doc','doc','missing']
    assert rows[1][1]==PIPC+'/np/cmm/fms/FileDown.do?atchFileId=FILE_123&fileSn=1&fileExtsn=pdf&cnvCnt='
    assert rows[1][3]=='2026-12-24' and rows[2][2].endswith('appendix.pdf')
    with pytest.raises(ValueError,match='index_layout_changed'):
        parse(SRC,url,html.replace('FILE_123','FILE_bad'),True)


def ftc_index(n=1,start=START,end=END,rows=True,page=1):
    base=''.join(f'<input id="{k}" value="{v}">' for k,v in dict(repCode='C00001',repCodeType='정부부처',startDate=start,endDate=end,pageIndex=page,srchWord='').items())
    card=f'<li><a href="{KFTC_DETAIL}?newsId=123&amp;repCode=C00001"><span class="text"><strong>Release</strong><span class="source"><span>{end}</span><span>공정거래위원회</span></span></span></a></li>'
    return base+f'<div class="result">검색결과 총 <strong>{n}</strong>건</div><div class="list_type"><ul>{card if rows else ""}</ul></div>'


def test_ktfc_date_scope_agency_and_empty():
    url=index_urls(FTC,START,END)[0]
    records=parse(FTC,url,ftc_index())
    assert records==[('doc',KOREA+KFTC_DETAIL+'?newsId=123','Release',END,'')]
    assert parse(FTC,url,ftc_index(0,rows=False))[0][0]=='empty'
    for bad in (ftc_index(2),ftc_index(start='2026-01-01'),ftc_index().replace('공정거래위원회','other agency'),ftc_index().replace('id="srchWord" value=""','id="srchWord" value="games"')):
        with pytest.raises(ValueError,match='index_layout_changed'):parse(FTC,url,bad)


def test_kftc_stub_not_misrepresented_as_document():
    detail='''<div class="view_title"><h1>Government release</h1></div><div class="article_head"><div class="info"><span>2026.12.23</span><span><a href="/news/ministryNewsList.do?repCode=C00001">Agency</a></span></div><div class="filedown"><p><span><a href="/common/download.do?fileId=123&amp;tblKey=GMN">report.pdf</a></span></p></div></div><div class="article_body"><div class="view_cont"><iframe></iframe><p class="remark">Source attribution</p></div></div>'''
    url=KOREA+KFTC_DETAIL+'?newsId=123'
    rows=parse(FTC,url,detail,True)
    assert rows==[('doc',KOREA+'/common/download.do?fileId=123&tblKey=GMN','Government release · report.pdf','2026-12-23','')]
    with pytest.raises(ValueError,match='index_layout_changed'):parse(FTC,url,detail.replace('tblKey=GMN','tblKey=bad'),True)
    with pytest.raises(ValueError,match='index_layout_changed'):parse(FTC,url,detail.replace('filedown','absent'),True)

def test_grac_public_api_notice_archive_and_attachment_chain():
    import json
    from ts_monitor.kr_regulators import GRAC,GRAC_API,grac_list_url,grac_json
    source=Source('kr','regulator','GRAC redress centre',GRAC+'/notice')
    assert index_urls(source,START,END)==[grac_list_url('1',pin=True),grac_list_url('1')]
    assert GRAC+'/archive' in {s.url for s in registry()}
    ident='E13546C2A69411F1884EF220EFB54FAE'
    group='48b8490055e74c64b7e9e48cfc63f379'
    fileid='55CC3517ACE711F1884EF220EFB54FAE'
    record=dict(pst_no=ident,ttl='New official notice',frst_reg_dt2='2026-12-24',bbs_no='1',use_yn='Y',del_yn='N',
                pwd_yn='N',secu_yn=None,wrt_rsvt_yn='N',pst_cn='<p>Public notice text</p>',file_cnt=1,file_group_no=group,
                wrtr_nm='Internal metadata not needed')
    raw=lambda v:json.dumps(v).encode()
    rows=grac_json(grac_list_url('1'),raw(dict(success=True,data=[record],totalCount=1)),START)
    assert rows[0][1]==GRAC_API+'/bord/1/contents/'+ident
    detail=grac_json(rows[0][1],raw(dict(success=True,data=record)),START)
    assert detail[0]==('body',GRAC+'/notice/'+ident,'New official notice','2026-12-24','Public notice text')
    assert detail[1][0]=='doc' and detail[1][3]=='2026-12-24'
    files=[dict(file_no=fileid,orgnl_file_nm='report.pdf',file_group_no=group,use_yn='Y',del_yn='N')]
    links=grac_json(detail[1][1],raw(dict(success=True,data=files,totalCount=1)),START,'Notice','2026-12-24')
    assert links==[('doc',GRAC_API+'/comm/files/'+fileid+'/download?type=download','Notice · report.pdf','2026-12-24','')]
    assert grac_json(grac_list_url('1',pin=True),raw(dict(success=True,data=[],totalCount=0)),START)[0][0]=='empty'
    for bad in [dict(success=False,data=[],totalCount=0),dict(success=True,data=[],totalCount=1),
                dict(success=True,data=[{**record,'pwd_yn':'Y'}],totalCount=1)]:
        with pytest.raises(ValueError,match='index_layout_changed'):
            grac_json(grac_list_url('1'),raw(bad),START)

def test_pipc_decision_index_publication_lag_and_no_session_id():
    from ts_monitor.kr_regulators import AGENDA,agenda_windows
    url=agenda_windows(AGENDA,START,END)[0]
    source=Source('kr','enforcement','PIPC decisions',AGENDA)
    assert index_urls(source,START,END)==[url]
    row='''<table class="board"><tr><td>36</td><td>Commission</td><td class="boardTitle"><a href="?op=view&amp;mCode=E030010000&amp;idxId=2026-0984">Case</a></td><td>2026-12-09</td><td></td><td>1</td></tr></table><a class="focus"><b>1</b></a><input name="fromDt" value="20261112"><input name="toDt" value="20261227">'''
    rows=parse(source,url,row)
    assert rows[0][3]=='' # decision is not the publication date
    assert 'decision 2026-12-09' in rows[0][2]
    assert rows[1][0]=='scope_gap'
    nexturl=url.replace('page=1','page=2')
    nav='<a href="/np/default/agenda.do;jsessionid=EXAMPLE?mCode=E030010000&amp;fromDt=20261112&amp;toDt=20261227&amp;page=2">2</a>'
    assert parse(source,url,row+nav)[-1]==('page',nexturl,'','','')
    detail='''<table class="tbView"><tr><th>제목</th><td>Case</td></tr><tr><th>의결일</th><td>2026.12.09</td></tr><tr><th>의안번호</th><td>2026-123</td></tr><tr><th>작성일</th><td>2026.12.24</td></tr><tr><td class="tbl_cnts">Decision</td></tr><tr><td><div class="download"><a onclick="javascript:fn_egov_downFileCnv('CYLFILE_123','1','pdf')" alt="Decision.pdf">PDF</a></div></td></tr></table><form name="fileList"><input name="cnvCnt" value="1"></form>'''
    parsed=parse(source,rows[0][1],detail,True)
    assert parsed[0][3]=='2026-12-24'
    assert 'Decision date: 2026-12-09' in parsed[0][4]
    assert parsed[1][3]=='2026-12-24'
    assert 'CYLFILE_123' in parsed[1][1]
    assert AGENDA in {s.url for s in registry()}


def test_pipc_archive_keeps_conflicting_listing_detail_dates_unresolved(tmp_path):
    from ts_monitor.archive import collect_source,connect
    from datetime import datetime,timezone
    import time
    listing=pipc_table([('90',12760,'2026-12-24')],more=False)
    detail='<table class="tbView"><tr><th>제목</th><td>Changed date</td></tr><tr><th>작성일</th><td>2026-12-25</td></tr><tr><td class="tbl_cnts">Release content</td></tr></table>'
    def getter(url):
        return url,(listing if url==NEWS else detail).encode(),'text/html'
    path=tmp_path/'evidence.db'
    connect(path).close()
    r=collect_source(SRC,time.monotonic()+10,path,getter,cutoff=datetime(2026,12,27,21,tzinfo=timezone.utc))
    assert r['documents']==0 and r['failures']==1 and r['queued']==1
    with connect(path) as db:
        assert db.execute("select reason from date_checks").fetchone()[0]=='publication_date_conflict'

def test_pipc_older_decision_attachments_not_queued_or_marked_missing(tmp_path):
    from ts_monitor.archive import collect_source,connect
    from ts_monitor.kr_regulators import AGENDA,agenda_windows
    from datetime import datetime,timezone
    import time
    source=Source('kr','enforcement','PIPC decisions',AGENDA)
    index=agenda_windows(AGENDA,START,END)[0]
    row='''<table class="board"><tr><td>36</td><td>Commission</td><td class="boardTitle"><a href="?op=view&amp;mCode=E030010000&amp;idxId=2026-0984">Case</a></td><td>2026-12-09</td><td></td><td>1</td></tr></table><a class="focus"><b>1</b></a><input name="fromDt" value="20261112"><input name="toDt" value="20261227">'''
    detail='''<table class="tbView"><tr><th>제목</th><td>Case</td></tr><tr><th>의결일</th><td>2026.12.09</td></tr><tr><th>의안번호</th><td></td></tr><tr><th>작성일</th><td>2026.12.15</td></tr><tr><td class="tbl_cnts">Decision</td></tr><tr><td><div class="download"><a onclick="javascript:fn_egov_downFileCnv('CYLFILE_123','1','pdf')" alt="Decision.pdf">PDF</a></div></td></tr></table><form name="fileList"><input name="cnvCnt" value="1"></form>'''
    urls=[]
    def getter(url):
        urls.append(url)
        return url,(row if url==index else detail).encode(),'text/html'
    path=tmp_path/'evidence.db'
    connect(path).close()
    r=collect_source(source,time.monotonic()+10,path,getter,cutoff=datetime(2026,12,27,21,tzinfo=timezone.utc))
    assert len(urls)==2 and r['documents']==0 and r['queued']==0
    with connect(path) as db:
        assert db.execute("select state from source_candidates where url like '%op=view'").fetchone()[0]=='older'
        assert db.execute("select count(*) from date_checks where reason='scope_gap'").fetchone()[0]==1
