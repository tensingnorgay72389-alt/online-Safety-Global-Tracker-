import pytest
from ts_monitor.evidence_sources import Source,registry
from ts_monitor.official_records import parse_page,index_urls
from ts_monitor.kr_policy_briefing import PRESS,SPEECH,PRESIDENT,HOST
from ts_monitor.kr_regulators import KFTC

START,END='2026-12-22','2026-12-28'
def call(root,html,detail=False,url='',title='',published=''):
    src=Source('kr','ministerial_release','Korea Policy Briefing',root)
    return list(parse_page(url or index_urls(src,START,END)[0],html.encode(),'text/html',src,detail,END,since=START,listing_title=title,listing_published=published))

def fields(root,page=1):
    params=dict(pageIndex=page,startDate=START,endDate=END,srchWord='')
    params.update(dict(repCode='',repCodeType='') if root!=PRESIDENT else dict(srchType=''))
    return ''.join(f'<input id="{k}" value="{v}">' for k,v in params.items())

def count(n):return f'<div class="result">총 <strong>{n}</strong>건</div>'
def press_card(i=123,stamp='2026.12.28'):
    return f'<li><a href="/briefing/pressReleaseView.do?newsId={i}"><strong>Release</strong><span class="source"><span>{stamp}</span><span>Agency</span></span></a></li>'
def press_page(n,rows):
    return fields(PRESS)+count(n)+'<div class="list_type"><ul>'+''.join(rows)+'</ul></div>'
def table(rows):return '<table class="table_list"><tbody>'+''.join(rows)+'</tbody></table>'
def heading(title,info,body,attachments=''):
    return f'<div class="view_title"><h1>{title}</h1></div><div class="article_head"><div class="info">{info}</div>{attachments}</div><div class="article_body"><div class="view_cont">{body}</div></div>'

def test_three_new_routes_and_kftc_preserved():
    urls={s.url for s in registry()}
    assert {PRESS,SPEECH,PRESIDENT,KFTC} <= urls
    assert index_urls(Source('kr','ministerial_release','source',PRESS),START,END)==[PRESS+'?startDate='+START+'&endDate='+END+'&pageIndex=1']

def test_press_dates_pagination_and_drift():
    html=press_page(21,[press_card(i) for i in range(1,21)])
    rows=call(PRESS,html)
    assert len(rows)==21
    assert rows[0]==('doc',HOST+'/briefing/pressReleaseView.do?newsId=1','Release · Agency',END,'')
    assert rows[-1][1].endswith('pageIndex=2')
    for bad in (press_page(2,[press_card()]),press_page(1,[press_card(stamp='2026.01.01')]),press_page(2,[press_card(),press_card()]),press_page(1,[press_card()]).replace('id="repCode" value=""','id="repCode" value="C00001"')):
        with pytest.raises(ValueError,match='index_layout_changed'):call(PRESS,bad)

def test_speech_actual_date_and_actor():
    u=HOST+'/briefing/speechView.do?newsId=123'
    row='<tr><td>Minister</td><td><a href="'+u+'">Speech</a></td><td>2026.12.22</td></tr>'
    html=fields(SPEECH)+count(1)+table([row])
    assert call(SPEECH,html)==[('doc',u,'Speech · Minister',START,'')]
    body='Original speech passage. '*10
    d=heading('Speech','<span>연설자 : Minister</span><span>연설일 : 2026.12.22</span>',body)
    assert call(SPEECH,d,True,u,'Speech · Minister',START)==[('body',u,'Speech · Minister',START,body.strip())]
    with pytest.raises(ValueError,match='publication_date_conflict'):call(SPEECH,d,True,u,'Speech · Minister',END)

def test_president_featured_ai_known_positive_and_date_validation():
    u=HOST+'/briefing/presidentView.do?newsId=148978867'
    title="'모두의 AI' 관련 이해민 AI미래기획수석 티타임 모두발언"
    row='<tr><td><a href="/briefing/presidentView.do?newsId=456">Other</a></td><td>2026.12.28</td></tr>'
    feature=f'<div class="list_type"><ul><li><a href="{u}"><strong>{title}</strong><span class="source"><span>2026.12.28</span><span>청와대</span></span></a></li></ul></div>'
    html=fields(PRESIDENT)+count(1)+table([row])+feature
    rows=call(PRESIDENT,html)
    assert len(rows)==2 and rows[-1]==('doc',u,title+' · 청와대',END,'')
    d=heading(title,'<span>2026.12.28</span><span>청와대</span>','Policy briefing about AI. '*10)
    assert call(PRESIDENT,d,True,u,rows[-1][2],END)[0][4].startswith('Policy briefing')
    with pytest.raises(ValueError): call(PRESIDENT,d.replace('청와대','Unknown'),True,u)

def test_press_iframe_pdf_and_issuer():
    u=HOST+'/briefing/pressReleaseView.do?newsId=123'
    info='<span>2026.12.28</span><span><a class="gotosite" href="/news/ministryNewsList.do?repCode=A00027">Agency<i class="tooltip">이동</i></a></span>'
    file='<div class="filedown"><p><span><a href="/common/download.do?fileId=123&amp;tblKey=GMN">release.pdf</a></span></p></div>'
    d=heading('Release',info,'<iframe></iframe><p class="remark">Source attribution</p>',file)
    rows=call(PRESS,d,True,u,'Release · Agency',END)
    assert rows==[('doc',HOST+'/common/download.do?fileId=123&tblKey=GMN','Release · Agency · release.pdf',END,'')]
    with pytest.raises(ValueError,match='unreadable_page'):call(PRESS,d.replace(file,''),True,u)
    with pytest.raises(ValueError):call(PRESS,d.replace('Agency','Other'),True,u,'Release · Agency',END)
