from bs4 import BeautifulSoup
import json, pytest
from ts_monitor.kh_assembly import ROOT,key,_list_html,_next_fields,listing,detail,MAX_PAGES
from ts_monitor.official_records import parse_page
from ts_monitor.evidence_sources import Source


def html(page=1,total=35):
    return BeautifulSoup(f'''<form id="form1" method="post" action="./51"><input name="__VIEWSTATE" type="hidden" value="state"><input type="hidden" name="__EVENTVALIDATION" value="validation"><select id="ContentPlaceHolder1_ddlSearchBy"><option value="a" selected="selected">Search</option></select><span id="ContentPlaceHolder1_lblpage">ទំព័រ {page} នៃ {total}</span><a href="/article/470" class="TArticle"><span id="ContentPlaceHolder1_DListEmp_TitleLabel_0">Title A</span></a><span id="ContentPlaceHolder1_DListEmp_Label9_0">12/23/2026 6:23:04 PM</span><a href="/article/469" class="TArticle"><span id="ContentPlaceHolder1_DListEmp_TitleLabel_1">Title B</span></a><span id="ContentPlaceHolder1_DListEmp_Label9_1">12/20/2026 6:23:04 PM</span><a id="ContentPlaceHolder1_lnkNext" href="javascript:__doPostBack('ctl00$ContentPlaceHolder1$lnkNext','')">Next</a></form>''','html.parser')


def test_exact_native_form_and_timestamps():
    rows,total=_list_html(html(),1)
    assert len(rows)==2 and total==35 and rows[0]['published']=='2026-12-23'
    fields=_next_fields(html())
    assert fields['__EVENTTARGET']=='ctl00$ContentPlaceHolder1$lnkNext'
    assert fields['__VIEWSTATE']=='state' and fields['__EVENTVALIDATION']=='validation'
    assert key(ROOT+'?page=2')==2 and key(ROOT+'?page=2&anything=1') is None
    with pytest.raises(ValueError,match='index_layout_changed'):_list_html(html(),2)


def test_week_boundary_and_explicit_page_cap():
    rows,total=_list_html(html(),1)
    raw=json.dumps({'page':1,'total_pages':total,'records':rows}).encode()
    r=list(parse_page(ROOT,raw,'application/json',Source('kh','debates','Assembly',ROOT),since='2026-12-21',until='2026-12-28'))
    assert [x[0] for x in r]==['metadata','doc','metadata']
    rows[1]['published']='2026-12-22'
    raw=json.dumps({'page':1,'total_pages':total,'records':rows}).encode()
    assert listing(ROOT,raw,'2026-12-21','2026-12-28')[-1][0]=='page'
    capped=json.dumps({'page':MAX_PAGES,'total_pages':MAX_PAGES+1,'records':rows}).encode()
    assert listing(ROOT+f'?page={MAX_PAGES}',capped,'2026-12-21','2026-12-28')[-1][0]=='scope_gap'


def test_actual_body_date_not_event_date_and_rejects_mismatch():
    h=BeautifulSoup('''<span id="ContentPlaceHolder1_DataList5_TitleLabel_0">Title A</span><span id="ContentPlaceHolder1_DataList5_AddDateLabel_0">12/23/2026 6:23:04 PM</span><span id="ContentPlaceHolder1_DataList5_FullTextLabel_0">Phnom Penh, 20 November 2026. The Assembly discussed child protection and online safety. Members discussed options and parliamentary cooperation.</span>''','html.parser')
    r=detail('https://en.nac.org.kh/article/470',h,'2026-12-23','Title A')
    assert r[0][3]=='2026-12-23' and '20 November 2026' in r[0][4] and 'not verbatim' in r[0][4]
    with pytest.raises(ValueError):detail('https://en.nac.org.kh/article/470',h,'2026-11-20','Title A')


def test_same_publisher_alias_only_on_server_failure(monkeypatch):
    from unittest.mock import Mock
    from urllib.error import HTTPError
    from email.message import Message
    from ts_monitor import official_records as records
    from ts_monitor.kh_assembly import article_alias
    u='https://en.nac.org.kh/article/470';alt=article_alias(u)
    assert alt=='https://www.en.nac.org.kh/article/470' and article_alias(ROOT) is None
    response=Mock();response.__enter__=Mock(return_value=response);response.__exit__=Mock(return_value=False)
    response.status=200;response.read.return_value=b'<html></html>';response.geturl.return_value=alt;response.headers.get_content_type.return_value='text/html'
    monkeypatch.setattr(records.time,'sleep',lambda _:None)
    calls=Mock(side_effect=[HTTPError(u,500,'server error',Message(),None),response]);monkeypatch.setattr(records,'urlopen',calls)
    assert records.fetch(u)==(alt,b'<html></html>','text/html')
    assert [x.args[0].full_url for x in calls.call_args_list]==[u,alt]
    denied=Mock(side_effect=HTTPError(u,403,'forbidden',Message(),None));monkeypatch.setattr(records,'urlopen',denied)
    with pytest.raises(HTTPError):records.fetch(u)
    assert denied.call_count==1
