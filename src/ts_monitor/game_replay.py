"""Private, date-preserving sample records. The case annotations never run during discovery."""
import csv
import json
from pathlib import Path
from .game_sources import SOURCES, URLS
from .evidence_sources import Source
from .structural_intake import connect, latest

ROOT=Path('out/private/games')
# Actual dates belong to the event indicated, not the time the source was fetched.
CASES={
 'fund':('2026-04-13','funding announcement','Games Growth Package',{}),
 'uk':('2026-12-04','industry action plan','DCMS four-point plan',{}),
 'research':('2026-12-04','commissioned research and government response','Research publication',{}),
 'gc':('2017-11-24','regulatory explanation','Loot box scope',{'modified':'2021-08-11'}),
 'brlaw':('2025-09-17','statute · article 20','BR-ECA-2025',{'alternate':URLS['law']}),
 'brdecree':('2026-03-18','implementing decree · article 23','BR-DEC-12880-2026',{'alternate':URLS['decree']}),
 'monitor':('2026-10-15','monitoring request','MJSP monitoring request',{'modified':'2026-10-26'}),
 'guide':('2026-12-09','cross-sector guidance','ANPD age assurance',{'modified':'2026-12-16','adapt_by':'2027-03-17','verification_enforcement':'2027-03-18'}),
 'cpc':('2025-03-21','published principles under existing consumer law','CPC virtual currency principles',{}),
 'eu':('','mixed-date index','CPC actions index',{'announcement':'2026-09-30','announcement_source':'https://ec.europa.eu/newsroom/representations/newsletter-archives/view/service/232/latest?page=2'}),
 'kr':('2024-01-02','ministry announcement','Probability information disclosure',{'effective':'2024-03-22'}),
 'india':('2026-04-22','notified rules','IN-PROG-RULES-2026',{'effective':'2026-05-01'}),
 'jp':('2012-05-18','interpretation on combination prizes','Complete gacha guidance',{'effective':'2012-07-01'}),
 'ftc':('2025-01-17','complaint and stipulated settlement filing','FTC 222-3152',{}),
 'au':('2024-09-18','classification announcement','Australian classification changes',{'effective':'2024-09-22'}),
}
# These summaries are manually checked against web renderings. They are not scraper responses.
REFERENCES={
 'jp':('TLS verification failed','消費者庁「カード合わせ」オンラインゲームのコンプガチャの禁止。'),
 'au':('robots timeout','Video game classification rules distinguish M for paid loot boxes from R 18+ for simulated gambling.'),
 'ftc':('HTTP 404','The complaint and proposed order address in-game purchases, virtual currencies, pricing, parental consent and rare item odds.')
}


def manifest(root):
    entries=[]
    for key,(date,stage,ref,extra) in CASES.items():
        source=vars(Source(*SOURCES[key],URLS[key]))
        adapter='pdf' if key in ('cpc','india') else 'official_games'
        lang={'br':'pt','kr':'ko','jp':'ja','in':'hi/en'}.get(source['market'],'en')
        meta=dict(language=lang,date=date,stage=stage,instrument=ref,case=key,**extra)
        file=key
        if key in REFERENCES:
            error,note=REFERENCES[key]
            entries.append(dict(source=source,adapter='html',metadata=dict(language=lang,
                failure='missing' if key=='ftc' else 'failed',detail=error)))
            meta['evidence_type']='reviewer abstract'
            file=key+'.note'
            (root/file).write_text(note)
            adapter='note'
        entries.append(dict(source=source,file=file,adapter=adapter,metadata=meta))
    entries.append(dict(source=vars(Source(*SOURCES['sg'],URLS['sg'])),adapter='html',
                        metadata=dict(language='en',failure='empty_response',detail='zero bytes')))
    for file in sorted(root.glob('q[0-9]*')):
        payload=json.loads(file.read_bytes())['value']
        assert file.name=='q'+str(payload['uin'])
        url='https://questions-statements-api.parliament.uk/api/writtenquestions/questions/'+str(payload['id'])+'?expandMember=true'
        entries.append(dict(file=file.name,source=vars(Source('gb','questions','House of Commons',url)),
                            adapter='written',metadata=dict(language='en',case=file.name)))
    return dict(inputs=entries)


def check(root):
    rows=latest(connect(root/'segments.sqlite'),'historical')
    register={x['id'] for x in json.loads(Path('dashboard/data/regulations.json').read_text())['regulations']}
    feed=json.loads(Path('dashboard/data/weekly.json').read_text())['events']
    assert len(feed)==332
    with (root/'gaming-review.csv').open('w',newline='') as f:
        out=csv.writer(f)
        out.writerow(['jurisdiction','authority','reference','action_date','stage','details','original_date_precision',
                      'evidence','retrieval','previous_top','gaming_top','review topics','disposition','historical_not_new','alert'])
        for k,(_,stage,ref,_) in CASES.items():
            case=[r for r in rows if r['case']==k]
            if k=='eu':
                case=[r for r in case if r['instrument']=='CPC nine actions']
            assert case,k
            assert all(r['historical_not_new'] and not r['alert'] for r in case)
            top=[r for r in case if r['priority']==3 and r['game_topics']]
            assert top,k
            old=any(r['previous_priority']==3 for r in case)
            first=case[0]
            fields=('modified','adapt_by','effective','verification_enforcement')
            disposition='link existing instrument' if ref in register else 'review candidate'
            if any(e['url']==first['url'] for e in feed):
                disposition='check existing event'
            topics=sorted({tag for r in case for tag in r['game_topics']})
            out.writerow([first['market'],first['authority'],first['instrument'],first['date'],first.get('stage',stage),
                          ' | '.join(name+' '+first[name] for name in fields if first.get(name)),first['precision'],
                          first['url'],first['coverage'],old,bool(top),' | '.join(topics),disposition,True,False])
            print(k,len(case),first['coverage'],int(old),int(bool(top)),len(topics))
    for case in ['uk','fund']:
        minister,=[r for r in rows if r.get('speaker')=='Ian Murray' and r['case']==case]
        assert minister['previous_priority']<3
        assert minister['priority']==3 and minister['role']=='Creative Industries Minister'
    for number in ['49320','52245','52246','52247']:
        q,a=[r for r in rows if r.get('uin')==number]
        assert max(q['previous_priority'],a['previous_priority'])<3
        assert q['priority']==a['priority']==3 and q['actor']!=a['actor']
        assert a['target_id']==q['entity'] and a['date']=='2026-12-22'
    assert len({r['response_group'] for r in rows if r['case'].startswith('q522') and r['kind']=='answer'})==1
    assert not any(r['game_topics'] for r in rows if r['case']=='q48354')
    assert all(not r['alert'] for r in rows)


if __name__=='__main__':
    import argparse
    parser=argparse.ArgumentParser()
    parser.add_argument('--check',action='store_true')
    if parser.parse_args().check:
        check(ROOT)
    else:
        (ROOT/'manifest.json').write_text(json.dumps(manifest(ROOT),indent=2))
