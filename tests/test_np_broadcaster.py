import json
from datetime import datetime,timezone
from pathlib import Path
import time

import pytest
from ts_monitor import np_broadcaster as np
from ts_monitor.archive import collect_source,SourceProgress,connect
from ts_monitor.evidence_sources import Source,registry
from ts_monitor.official_records import index_urls,parse_page

DAY='2026-12-24'
START='2026-12-20'
END='2026-12-27'
SOURCE=Source('np','public_broadcaster','Radio Nepal',np.ROOT+np.API_PATHS[0])
URL=np.page_url(np.API_PATHS[0],DAY)

def post(n=123,day=DAY,eng=False,html='<p>Actual full article.</p>'):
    return {'id':n,'date':day+'T08:00:00','status':'publish',
        'link':np.ROOT+('/en/' if eng else '/')+day.replace('-','/')+'/'+str(n)+'.html',
        'title':{'rendered':'Public document &amp; title'},'content':{'rendered':html,'protected':False}}

def wrap(rows,total=None,pages=None,url=URL):
    total=len(rows) if total is None else total
    pages=(total+99)//100 if pages is None else pages
    return np.envelope(url,json.dumps(rows).encode(),{'X-WP-Total':str(total),'X-WP-TotalPages':str(pages)})

def parse(raw,url=URL,source=SOURCE):
    return list(parse_page(url,raw,'application/json',source,since=START,until=END))

def test_all_calendar_days_in_both_language_routes():
    urls={s.url for s in registry()}
    assert all(np.ROOT+p in urls for p in np.API_PATHS)
    for p in np.API_PATHS:
        src=Source('np','public_broadcaster','Radio Nepal',np.ROOT+p)
        rows=index_urls(src,START,END)
        assert len(rows)==8
        assert np.key(rows[0])==(p,END,1)
        assert np.key(rows[-1])==(p,START,1)
        assert all('search=' not in u and 'categories=' not in u for u in rows)

def test_full_article_not_teaser_and_public_pdf():
    body='<p>First paragraph.</p><p>Full second paragraph <a href="/wp-content/uploads/2026/12/draft.pdf">Full draft</a></p><a href="https://external.test/raw.pdf">Other site</a><script>not content</script>'
    row=post(html=body)
    result=parse(wrap([row]))
    assert result[0][:4]==('body',row['link'],'Public document & title',row['date'])
    assert 'Full second paragraph' in result[0][4] and 'not content' not in result[0][4]
    assert result[1]==('doc',np.ROOT+'/wp-content/uploads/2026/12/draft.pdf','Public document & title · linked source PDF',row['date'],'')
    assert len(result)==2
    assert parse(wrap([post(html='<iframe></iframe>')]))[0][0]=='scope_gap'
    eng=np.page_url(np.API_PATHS[1],DAY)
    assert parse(wrap([post(eng=True)],url=eng),eng)[0][1].startswith(np.ROOT+'/en/')

def test_explicit_totals_and_page_reconciliation():
    rows=[post(i) for i in range(1,101)]
    first=parse(wrap(rows,total=102))
    assert len(first)==101 and first[-1]==('page',np.page_url(np.API_PATHS[0],DAY,2),'','','')
    nexturl=first[-1][1]
    assert len(parse(wrap([post(101),post(102)],total=102,url=nexturl),nexturl))==2
    assert parse(wrap([]))==[('empty',URL,'','','')]
    for bad in [wrap([],total=1),wrap([post()],total=1,pages=0),wrap([post(),post()]),wrap([post(day='2026-12-23')]),
                wrap([{**post(),'status':'draft'}]),wrap([{**post(),'link':'https://other.example/article'}]),
                wrap([{**post(),'content':{'rendered':'Secret','protected':True}}]),
                wrap([post(2),post(1)])]:
        with pytest.raises(ValueError,match='index_layout_changed'):parse(bad)
    with pytest.raises(ValueError,match='index_layout_changed'):np.envelope(URL,b'[]',{})
    with pytest.raises(ValueError,match='index_layout_changed'):parse(wrap([post()]),URL+'&search=games')

def test_archive_counts_actual_bulk_full_bodies_and_cutoff(tmp_path):
    path=tmp_path/'radio.db'; connect(path).close(); progress=SourceProgress()
    cutoff=datetime(2026,12,27,tzinfo=timezone.utc)
    def getter(url):
        _,day,_=np.key(url)
        rows=[post(day=day)] if day in (DAY,END) else []
        return url,wrap(rows,url=url),'application/json'
    collect_source(SOURCE,time.monotonic()+10,path,getter,cutoff=cutoff,progress=progress)
    assert len(progress.forms)==1 and set(progress.forms.values())=={'detail_body'}
    assert len(progress.visited)==8
    db=connect(path)
    assert db.execute('select count(*) from documents').fetchone()[0]==1

def test_nepali_games_priority_and_context_only(tmp_path):
    from ts_monitor.game_policy import classify
    from ts_monitor import structural_intake as intake
    text='बालबालिकाले कस्ता गेम खेल्छन् र अनलाइन दुर्व्यवहार भएमा अभिभावकलाई भन्नुपर्छ।'
    assert 'parental approval' in classify(text)
    assert 'paid random rewards' in classify('लुट बक्स नियमन गर्नुपर्ने')
    assert classify('अनलाइन बेटिङ र जुवा नियन्त्रण',official_action=True)==[]
    assert classify('फुटबल खेलको नतिजा',official_action=True)==[]
    db=intake.connect(tmp_path/'structural.db')
    raw=wrap([post(123,html='<p>'+text+'</p>'),post(124,html='<iframe></iframe>')])
    source=Source('np','public_broadcaster','Radio Nepal',URL)
    status=intake.ingest(db,source,raw,'index',{'mime':'application/json'},mode='weekly',cutoff=datetime(2026,12,27,tzinfo=timezone.utc))
    assert status=='partial'
    row,=intake.latest(db,'weekly')
    assert row['priority']==3 and row['route']=='context' and not row['alert']
    assert 'video games' in row['sectors']
    sections,links=db.execute('SELECT sections,links FROM structure').fetchone()
    assert json.loads(sections)[0]['kind']=='scope_gap' and json.loads(links)==[]
