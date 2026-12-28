import json
from bs4 import BeautifulSoup
import pytest
from ts_monitor.jp_sources import (HOUSE,SENATE,HOUSE_Q,SENATE_Q,BULLETIN,HOUSE_BULLETIN,listing,progress,
  question_body,question_stamp,compact_vertical,era_date,relative_day,bulletin)
from ts_monitor.official_records import api_records,blank_pgm,parse_page
from ts_monitor.evidence_sources import Source

def html(x):return BeautifulSoup(x,"html.parser")
def fields(d):
    return "".join(f"<tr><td>{k}</td><td>{v}</td></tr>" for k,v in d.items())

def test_house_all_subjects_and_delayed_question():
    rows=listing(HOUSE_Q,html('<title>第222回国会　質問の一覧</title><table><tr><td>1</td><td>無関係</td><td>人</td><td>答弁受理</td><td><a href="222001.htm">経過</a></td></tr><tr><td>2</td><td>ゲーム</td><td>人</td><td>答弁延期</td><td><a href="222002.htm">経過</a></td></tr></table>'))
    assert len(rows)==2 and rows[0][1].endswith('222001.htm')
    u=HOUSE+'222002.htm'
    p=html('<table>'+fields({'国会回次':'222','質問番号':'2','質問件名':'ゲーム規制','提出者名':'議員','質問主意書提出年月日':'令和 8年12月18日','内閣転送年月日':'令和8年12月23日','答弁延期通知受領年月日':'令和8年12月25日','答弁延期期限年月日':'令和9年1月5日','答弁書受領年月日':''})+'</table><a href="a222002.htm">質問本文(HTML)へ</a>')
    r=progress(u,p)
    assert {x[3] for x in r if x[0]=='body'}=={'2026-12-23','2026-12-25'}
    assert all('2027-01-05' in x[4] and 'not published' in x[4] for x in r if x[0]=='body')
    assert not any('Government answer' in x[2] and x[0]=='doc' for x in r)
    assert next(x for x in r if x[0]=='doc')[3]=='2026-12-18'

def test_senate_answer_date_distinct_and_missing():
    u=SENATE+'222/meisai/m222007.htm'
    p=html('<table><tr><th>提出回次</th><td>222回</td><th>提出番号</th><td>7</td></tr>'+fields({'件名':'子どもの安全','提出者':'議員','提出日':'令和8年12月18日','答弁書受領日':'令和8年12月25日'})+'</table><a href="../syup/s222007.pdf">質問</a><a href="../touh/t222007.htm">答弁</a>')
    r=progress(u,p);docs=[x for x in r if x[0]=='doc']
    assert [x[3] for x in docs]==['2026-12-18','2026-12-25']
    assert 'question source' in docs[1][2] and 'original question filed 2026-12-18' in docs[1][2]
    p.select_one('a[href*="touh"]').decompose()
    assert any(x[0]=='missing' and x[3]=='2026-12-25' for x in progress(u,p))
    assert relative_day('1','8','2026-12-25')=='2027-01-08'

def test_actual_japanese_date_and_pdf_fallback():
    u=HOUSE+'a222052.htm'
    p=html('<div id="mainlayout"><p>ＨＴＭＬファイルについてはしばらくお待ちください。</p><a href="../../../itdb_shitsumon_pdf_s.nsf/html/shitsumon/pdfS/a222052.pdf/$File/a222052.pdf">PDF</a></div>')
    r=question_body(u,p,'2026-12-18','q')[0]
    assert r[0]=='doc' and r[3]=='2026-12-18'
    assert era_date('令和八年十二月十八日')=='2026-12-18'
    assert compact_vertical('\n'.join('令和八年十二月十八日提出質問第五二号'))=='令和八年十二月十八日提出質問第五二号'
    with pytest.raises(ValueError,match='publication_date_conflict'):question_stamp(r[1],'[page 1]\n令 和 八 年 十 二 月 十 八 日','2026-12-19')
    assert blank_pgm(b'P5\n2 2\n255\n'+bytes([255]*4))
    assert not blank_pgm(b'P5\n2 2\n255\n'+bytes([0,255,255,255]))

def test_bulletins_are_dated_not_transcripts_and_zero_ndl_is_gap():
    p=html('<table class="sk3table"><tr><td>令和8年12月</td></tr><tr><td>12月23日</td><td><a href="it2221223_l.htm">第56号</a></td></tr></table>')
    r=bulletin(HOUSE_BULLETIN,p);assert r[0][3]=='2026-12-23'
    u=r[0][1]
    issue=html('<title>衆議院公報令和8年12月23日付第56号</title><a href="6660AA_2221223.htm">こども政策</a>')
    child=bulletin(u,issue,'2026-12-23')[0]
    assert child[0]=='doc'
    b=bulletin(child[1],html('<title>議事経過</title><div id="mainlayout">'+('本日の委員会記録。'*15)+'</div>'),'2026-12-23')[0]
    assert 'NOT a complete debate transcript' in b[2]
    url='https://kokkai.ndl.go.jp/api/meeting?from=2026-12-20&until=2026-12-26'
    payload=dict(numberOfRecords=0,numberOfReturn=0,startRecord=1,nextRecordPosition=None)
    assert list(api_records(url,json.dumps(payload).encode(),'2026-12-26'))[0][0]=='scope_gap'
    with pytest.raises(ValueError):list(api_records(url,b'{"meetingRecord":[]}','2026-12-26'))

def test_new_egov_alert_already_notified():
    from pathlib import Path
    j=json.loads(Path("tools/private_intake/alert_aliases.json").read_text())
    assert any("095261020" in u for u in j["JP:e-Gov:095261020"])

def test_egov_openings_results_paging_and_dedup():
    from ts_monitor.jp_sources import egov_index,egov_listing,egov_detail,egov_windows,EGOV_LIST
    def card(id,date,mode=0):
        form='PCMMSTDETAIL' if mode==0 else 'PCM1040'
        path='/pcm/detail' if mode==0 else '/pcm/1040'
        dl='案の公示日' if mode==0 else '結果の公示日'
        return f'''<div class="egovui-link-area-cursor" onclick="document.forms['formDetail'].action='{path}?CLASSNAME={form}&amp;id={id}&amp;Mode={mode}'"><h2>案件 {id}</h2><div class="egovui-comment-detail"><span>案件番号</span><span>{id}</span></div><div class="egovui-comment-detail"><span>{dl}</span>{date}</div></div>'''
    def page(cards,mode=0,n=1,total=1,size=100):
        return html('<form name="form1">'+''.join(f'<input name="{k}" value="{v}">' for k,v in {'Mode':mode,'Page':n,'dspcnt':size,'sortItem':mode,'sortButton':1,'totalPage':total}.items())+'</form>'+''.join(cards))
    opened=card('095261020','2026年12月25日')
    rows=egov_listing(egov_index(0),page([opened,opened]),'2026-12-20')
    assert len(rows)==1 and rows[0][3]=='2026-12-25'
    result=card('095261020','2026年12月26日',1)
    r=egov_listing(egov_index(1),page([result],1),'2026-12-20')
    assert r[0][3]=='2026-12-26' and 'published result' in r[0][2]
    with pytest.raises(ValueError):egov_listing(egov_index(0),page([opened],total=2),'2026-12-20')
    assert egov_windows(EGOV_LIST,'2026-12-20','2026-12-27')==[egov_index(0),egov_index(1)]
    body=html('<main><h1>Open consultation</h1><table>'+fields({'案件番号':'095261020','案の公示日':'2026年12月25日','受付締切日時':'2027年1月25日23時59分'})+'</table><a href="/pcm/download?seqNo=0000326088">Notice</a><a href="https://evil.example/pcm/download?seqNo=0000326088">Wrong domain</a></main>')
    d=egov_detail(rows[0][1],body,rows[0][2],rows[0][3])
    assert len(d)==2 and d[1][0]=='doc' and 'event context' in d[1][2] and d[1][3]=='2026-12-25'
    with pytest.raises(ValueError,match='publication_date_conflict'):egov_detail(rows[0][1],body,'','2026-12-26')

def test_public_docx_no_archive_extraction():
    from ts_monitor.jp_sources import egov_docx
    import io,zipfile
    buf=io.BytesIO()
    with zipfile.ZipFile(buf,'w') as z:
        z.writestr('word/document.xml','<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Official consultation attachment text</w:t></w:r></w:p></w:body></w:document>')
        z.writestr('../../unexpected.txt','never extracted')
    assert egov_docx(buf.getvalue())=='Official consultation attachment text'
