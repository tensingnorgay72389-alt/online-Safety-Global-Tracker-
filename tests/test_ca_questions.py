import json
from bs4 import BeautifulSoup
import pytest
from ts_monitor.ca_questions import INDEX,ROOT,listing,detail,response,windows
from ts_monitor.evidence_sources import Source,registry
from ts_monitor.official_records import index_urls,parse_page

S=Source('ca','questions','Written questions',INDEX)
URL=windows(INDEX,'2026-12-20','2026-12-26')[0]
def card(num,asked,status,other):
    return f'''<a class="question-tile-container" href="/written-questions/45-1/q-{num}"><div class="attribute"><div class="label">Date asked</div><div class="value">{asked}</div></div><div class="attribute"><div class="label">{status}</div><div class="value">{other}</div></div><div class="question-text">Safety policy</div></a>'''
def wrap(cards,count):
    return BeautifulSoup(f'<div class="search-results-bar"><p class="count-message"><span aria-hidden="true">{count}</span></p></div>'+cards,'html.parser')

def test_activity_search_tracks_response_not_deadline():
    assert INDEX in {s.url for s in registry()}
    assert index_urls(S,'2026-12-20','2026-12-26')==[URL]
    soup=wrap(card(1,'December 8, 2026','Awaiting response','December 23, 2026')+card(2,'October 21, 2026','Answered','December 23, 2026'),'Results 1-2 of 2')
    rows=listing(URL,soup)
    assert len(rows)==1 and rows[0][1].endswith('q-2') and rows[0][3]=='2026-12-23'
    assert listing(URL,wrap(card(1,'December 8, 2026','Awaiting response','December 23, 2026'),'Results 1-1 of 1'))[0][0]=='empty'
    with pytest.raises(ValueError,match='index_layout_changed'):
        listing(URL,wrap(card(1,'December 8, 2026','Awaiting response','December 23, 2026'),'Results 1-20 of 200'))

def test_question_and_response_have_independent_dates():
    html='''<div><div class="label">Date asked</div><div class="value">October 21, 2026</div></div>
    <div><div class="label">Asked by</div><div class="value">Legislator</div></div>
    <div><div class="label">Answered</div><div class="value">December 23, 2026</div></div>
    <div class="question-text"><div class="text">First part<span class="ellipsis">...</span><span class="sr-hidden-more"> second part</span></div></div>
    <div id="response-tabs"><button data-government-response-id="123"><div class="response-date">December 23, 2026</div></button></div>'''
    u=ROOT+'45-1/q-2'
    rows=detail(u,BeautifulSoup(html,'html.parser'))
    assert rows[0][3]=='2026-10-21' and 'First part second part' in rows[0][4]
    assert rows[1]==('doc',u+'/123','House of Commons · Q-2 · government response','2026-12-23','')
    record=dict(title='Q-2 tabled response',date='2026-12-23',text='Question and actual answer')
    assert list(parse_page(u+'/123',json.dumps(record).encode(),'application/json',S,True))[0][3]=='2026-12-23'
    with pytest.raises(ValueError,match='partial_question_answer'):
        detail(u,BeautifulSoup(html.split('<div id="response-tabs">')[0],'html.parser'))
