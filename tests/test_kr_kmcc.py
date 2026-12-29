from bs4 import BeautifulSoup
import pytest
from ts_monitor.kr_kmcc import KOREAN, ENGLISH, article, detail, listing, list_url

def soup(s):return BeautifulSoup(s,'html.parser')

def test_korean_listing_dated_rows_and_stateless_links():
    html='<table class="table_style01 mTxs"><tbody><tr><td>5786</td><td><a href="/user.do;jsessionid=transient?mode=view&amp;page=A05030000&amp;boardId=1113&amp;boardSeq=70093">디지털크리에이터</a></td><td>팀</td><td>1유형</td><td></td><td>2026-12-29</td><td>55</td></tr></tbody></table><a class="on" title="선택됨">1</a><a href="/user.do?page=A05030000&amp;boardId=1113&amp;cp=2">2</a>'
    out=listing(KOREAN,soup(html),'2026-12-22')
    assert out==[('doc',article('1113','70093'),'디지털크리에이터','2026-12-29',''),('page',list_url('1113',2),'','','')]
    with pytest.raises(ValueError):listing(KOREAN,soup(html.replace('2026-12-29','unknown')),'2026-12-22')

def test_english_posting_date_and_unsupported_attachment():
    url=article('1058','70084')
    html='<table class="table-s"><tr><th>Title</th><th colspan="3">Youth social media forum</th></tr><tr><td>Date</td><td>2026-12-28</td><td>Read</td><td>64</td></tr><tr><td colspan="4">The Commission hosted its policy forum on December 22 to discuss measures tailored to risks, hearing youth, parents and experts.</td></tr><tr><td>File</td><td><a href="/download.do;jsessionid=temp?fileSeq=73107">forum.docx</a></td></tr></table>'
    rows=detail(url,soup(html))
    assert rows[0][3]=='2026-12-28' and 'December 22' in rows[0][4]
    assert rows[1][0]=='missing'

def test_actual_korean_body_scope_pdf_pair_dedup():
    url=article('1113','69915')
    html='<table class="table_style01 bor mTl"><tr><th>제목</th><td>Official decision</td></tr><tr><th>연락처</th><td>02-0000-0000</td></tr><tr><th>첨부파일</th><td><a href="/download.do;jsessionid=abc?fileSeq=72882">decision.pdf</a><a href="/download.do;jsessionid=abc?fileSeq=72883">decision.hwpx</a></td><th>등록일</th><td>2026-12-03</td></tr><tr><td class="table_con" colspan="4">The Commission held an official discussion on implementing its prior corrective order and outlined steps to be completed.</td></tr></table>'
    rows=detail(url,soup(html))
    assert len(rows)==2 and rows[1][1]=='https://www.kmcc.go.kr/download.do?fileSeq=72882'
    assert '02-0000' not in rows[0][4]
    assert detail('https://www.kmcc.go.kr/',soup(html)) is None
