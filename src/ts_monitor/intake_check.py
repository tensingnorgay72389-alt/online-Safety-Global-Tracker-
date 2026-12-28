"""Validate the bounded demonstration against independently counted source structures."""
import csv
import json
from pathlib import Path

from bs4 import BeautifulSoup
from .intake_demo import ROOT, PUBLIC_IDS
from .structural_intake import connect, latest, bundles, scoped_plan


def check(root):
    db=connect(root/'segments.sqlite')
    rows=latest(db,'historical')
    def read(name):
        return json.loads((root/name).read_bytes())
    def walk(section):
        yield from section['Items']
        for child in section['ChildDebates']:
            yield from walk(child)
    original=list(walk(read('gb32')))
    uk=[x for x in rows if x.get('sitting') and x['market']=='gb']
    assert len(original)==len(uk)==671
    assert [str(x['ItemId']) for x in original]==[x['key'] for x in uk]
    assert [x.get('AttributedTo') or '' for x in original]==[x['speaker'] for x in uk]
    standalone=read('item')['Items']
    assert len(standalone)==107
    assert [(x['ItemId'],x['Value']) for x in standalone]==[
        (x['ItemId'],x['Value']) for x in read('gb32')['ChildDebates'][3]['Items']]
    boxes=BeautifulSoup((root/'cahear').read_bytes(),'html.parser').select('.interventionBox')
    ca=[x for x in rows if x['market']=='ca']
    assert len(ca)==len(boxes)==142
    assert [b['id'] for b in boxes]==[x['key'] for x in ca]
    assert all(x['speaker'] for x in ca)
    bykey={x['key']:x for x in rows}
    education=bykey['51426443']
    assert education['speaker']=='Kate Dearden' and education['previous_priority']==1
    assert education['priority']==3 and education['game_topics']
    assert bykey['51426124']['priority']==3 and bykey['51426124']['previous_priority']==2
    assert bykey['51426125']['target_id']==bykey['51426124']['entity']
    assert bykey['51426125']['actor']!=bykey['51426124']['actor']
    assert bykey['51426153']['target']=='51426152' and bykey['51426153']['actor']!=bykey['51426152']['actor']
    assert bykey['51425830']['relation']=='supplements' and bykey['51425831']['target']=='51425830'
    assert bykey['13186916']['kind']=='interruption'
    assert bykey['1970512']['status']=='answered' and bykey['1970512/answer']['delayed']
    assert bykey['1973579']['status']=='unanswered'
    assert sum(x['market']=='jp' for x in rows)==len(read('jp')['meetingRecord'][0]['speechRecord'])==88
    assert all(x['historical_not_new'] and not x['alert'] for x in rows)
    assert any(x.get('deadline')=='2027-01-27' and x['date'].startswith('2026-12-10') for x in rows)
    focus=[json.loads(line) for line in (root/'historical-priority.jsonl').read_text().splitlines()]
    assert {'51426152','51426153'}<={r['key'] for r in focus}
    print(len(focus),'items including linked context')
    grouped={g['id']:g for g in bundles(rows)}
    assert set(grouped[PUBLIC_IDS['ncpcr']]['sectors'])>={'video games','social media','AI companions'}
    originals=json.loads(Path('dashboard/data/weekly.json').read_text())['events']
    assert len(originals)==332
    corrections=[]
    for key,pid in PUBLIC_IDS.items():
        e,=[x for x in originals if x['id']==pid]
        x=next(r for r in rows if r.get('published_event')==pid)
        assert x['url']==e['url']
        if key!='ncpcr':
            assert not e['published'] and x['date']=='2026-12-24' and x['deadline']=='2027-01-31'
            corrections.append(dict(id=pid,published=x['date'],deadline=x['deadline'],url=x['url'],
                                    historical_not_new=True,alert=False))
    (root/'date-patches.json').write_text(json.dumps(corrections,indent=2))
    ids=['DE 154 HB42','SC 127 S.66','SC 127 S.203','SC 127 S.204','FTC 2423011']
    with (root/'review.csv').open('w',newline='') as f:
        out=csv.writer(f)
        out.writerow(['identifier','action_date','deadline','classification','market','scope cues','evidence','historical_not_new','alert','action'])
        for k in [*PUBLIC_IDS.values(),*ids]:
            x=next(r for r in rows if r.get('published_event')==k or r.get('instrument')==k)
            if k in ids:
                assert not any(e['url']==x['url'] for e in originals)
            action='patch date' if any(c['id']==k for c in corrections) else 'retain' if k in PUBLIC_IDS.values() else 'candidate'
            out.writerow([k,x['date'],x.get('deadline',''),x['stage'],x['market'],
                          ', '.join(grouped[k]['sectors']) or 'not established',x['url'],True,False,action])
    print('Source comparisons passed.',len(rows),'segments;',len(grouped),'review groups;',len(scoped_plan()),'configured or supplemental routes.')
    print('Source versions',db.execute('select count(*) from raw').fetchone()[0],
          'unique edges',db.execute('select count(*) from edges').fetchone()[0])
    db.close()


if __name__=='__main__':
    check(ROOT)
