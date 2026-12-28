import json
import pytest
from bs4 import BeautifulSoup
from ts_monitor.sg_hansard import *
from ts_monitor.evidence_sources import Source
from ts_monitor.historical_politics import capability

def soup(rows, count=None):
    data={'meta':{'filter_count':len(rows) if count is None else count},'data':rows}
    seq=[1,'3a:{"initData":'+json.dumps(data)+'}']
    return BeautifulSoup('<script>self.__next_f.push('+json.dumps(seq)+')</script>','html.parser')

def paper(key,stamp,typ='1'):
    return dict(id=key,date=stamp,fileTitle='Order Paper '+key,fileUrl='/api/media/'+key+'/paper.pdf',typeAdd=typ)

def test_complete_flight_catalogue_and_duplicate_sitting_agenda():
    r=catalogue(ORDER,soup([paper('one','6 May 2026'),paper('two','6 May 2026','2'),paper('three','4 March 2026')]),'2026-05-01','2026-05-07')
    assert len([x for x in r if x[0]=='metadata'])==2
    assert [x[1] for x in r if x[0]=='doc']==[report_url('2026-05-06')]
    with pytest.raises(ValueError):catalogue(ORDER,soup([paper('one','6 May 2026')],2))
    r=catalogue(ORDER,soup([paper('one','6 May 2026')]),'2026-12-21','2026-12-27')
    assert r[0][0]=='scope_gap' and 'latest' in r[0][2]
    assert capability(Source('sg','debates','Parliament',ORDER))[0]=='archive-indexed'

def test_report_keeps_all_sections_actual_question_and_reply_and_attachment_gap():
    j={'metadata':{'sittingDate':'06-05-2026'},
       'takesSectionVOList':[{'title':'Unrelated bus question','content':'<p>Named member spoke.</p>'},
                            {'title':'Game monetisation','sectionType':'OA','content':'<p><strong>Member:</strong> asks about loot boxes.</p><p><strong>Minister:</strong> will study.</p>'}],
       'writtenAnswersVOList':[],'writtenAnsNAVOList':[],
       'annexureList':[{'filePath':'private server path'}]}
    rows=response(report_url('2026-05-06'),json.dumps(j).encode())
    assert len([r for r in rows if r[0]=='body'])==2
    assert 'Member:' in rows[1][4] and 'Minister:' in rows[1][4]
    assert rows[-1][0]=='scope_gap' and 'private server path' not in str(rows[-1])
    assert rows[0][3]=='2026-05-06'
    with pytest.raises(ValueError):response(report_url('2026-05-07'),json.dumps(j).encode())
