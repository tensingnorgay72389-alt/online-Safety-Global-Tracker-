import pytest
from ts_monitor.private_drafts import load_drafts
from ts_monitor.structural_intake import connect,manual


def test_drafts(tmp_path):
    db=connect(tmp_path/'inbox')
    row=dict(market='AU',url='https://www.classification.gov.au/news/?utm_source=demo',
             note='Video game ratings',status='Verified locally',date='2024-09-18')
    data=dict(schema='manual-1',entries=[row,row,dict(note='Update without a market')])
    assert load_drafts(db,data)==3
    load_drafts(db,data)
    assert db.execute('select count(*) from draft_context').fetchone()[0]==2
    doc=manual(db,'au','https://www.classification.gov.au/news','Video game ratings')
    assert db.execute('select review from draft_context where document=?',(doc,)).fetchone()[0]=='primary review required'
    assert db.execute('select priority from leads where document=?',(doc,)).fetchone()[0]==3
    for table in ('raw','review','observations'):
        assert db.execute('select count(*) from '+table).fetchone()[0]==0


@pytest.mark.parametrize('url',['file:///private','https://localhost','http://127.0.0.1/','https://me:pass@example.org'])
def test_reject_url(tmp_path,url):
    db=connect(tmp_path/'db')
    with pytest.raises(ValueError):
        load_drafts(db,dict(schema='manual-1',entries=[dict(url=url)]))
    assert db.execute('select count(*) from inbox').fetchone()[0]==0
