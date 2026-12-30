import json
from pathlib import Path
from datetime import datetime,timezone
from urllib.error import HTTPError
import time
import pytest
from ts_monitor.mx_sources import ROOT,EDITION_ROOT,windows,response,doc_source
from ts_monitor.official_records import parse_page,index_urls
from ts_monitor.evidence_sources import Source

def encode(d):return json.dumps(d).encode()
def note(id,title='Decreto digital',fecha='22-12-2026'):
    return dict(codNota=id,codDiario=331685,fecha=fecha,titulo=title,existeDoc='S')
def index(mat=(),ves=(),ext=(),images=None):
    return dict(messageCode=200,response='OK',NotasMatutinas=list(mat),NotasVespertinas=list(ves),NotasExtraordinarias=list(ext),imagenesDiario=images or [],audioSumario=[])

def test_all_three_editions_dates_and_explicit_empty():
    u=ROOT+'/22-12-2026'
    rows=response(u,encode(index([note(1)],[note(2)],[note(3)],[{'MAT':True},{'VES':True},{'EXT':True}])))
    assert len(rows)==3 and [r[2][:3] for r in rows]==['MAT','VES','EXT']
    assert all(r[3]=='2026-12-22' for r in rows)
    assert response(u,encode(index()))[0][0]=='empty'
    with pytest.raises(ValueError):response(u,encode(index(images=[{'MAT':True}])))
    with pytest.raises(ValueError,match='publication_date_conflict'):response(u,encode(index([note(1,fecha='21-12-2026')])))
    with pytest.raises(ValueError):response(u,encode(index([note(1)],[note(1)])))
    assert windows(ROOT,'2026-12-20','2026-12-27')[0]==ROOT+'/26-12-2026'
    assert len(windows(ROOT,'2026-12-20','2026-12-27'))==14
    assert windows(ROOT,'2026-12-20','2026-12-27')[1]==EDITION_ROOT+'/26-12-2026'

def test_detail_strict_code_date_and_nonempty_body_or_fallback():
    u=ROOT+'/nota/5808217'
    d=dict(messageCode=200,response='OK',Nota=dict(codNota='5808217',titulo='Copyright',fecha='18-12-2026',cadenaContenido='<html><head><style>hidden</style></head><body><p>Official decree content about copyright and provider obligations.</p><script>ignore</script></body></html>'),tamanioExcesivo=False)
    r=response(u,encode(d),'','2026-12-18')[0]
    assert r[:4]==('body',doc_source('5808217'),'Copyright','2026-12-18') and 'ignore' not in r[4] and 'hidden' not in r[4]
    with pytest.raises(ValueError,match='publication_date_conflict'):response(u,encode(d),'','2026-12-19')
    d['tamanioExcesivo']=True
    assert response(u,encode(d),'','2026-12-18')[0][0]=='scope_gap'
    d['Nota'].update(cadenaContenido=None,titulo=None,existeDoc='N',codOrgaDos='PRESIDENCIA');d['tamanioExcesivo']=False
    assert response(u,encode(d),'','2026-12-18')[0][0]=='metadata'

def test_native_dispatcher_integration():
    src=Source('mx','gazette','SIDOF',ROOT)
    assert index_urls(src,'2026-12-20','2026-12-27')==windows(ROOT,'2026-12-20','2026-12-27')
    rows=list(parse_page(ROOT+'/22-12-2026',encode(index(mat=[note(1)])),'application/json',src))
    assert rows[0][1].endswith('/nota/1')

FIXTURES=Path(__file__).parent/"fixtures"

def actual(name):
    return (FIXTURES/name).read_bytes()

def test_actual_notes_and_independent_editions_metadata():
    u=ROOT+"/29-12-2026"
    rows=response(u,actual("mx_sidof_notes_29_dec_2026.json"))
    assert len(rows)==117
    assert all(r[0]=="doc" and r[3]=="2026-12-29" for r in rows)
    assert len({r[1] for r in rows})==117
    metadata=response(EDITION_ROOT+"/29-12-2026",actual("mx_sidof_editions_29_dec_2026.json"))
    assert len(metadata)==2 and all(r[0]=="metadata" and not r[4] for r in metadata)
    assert {r[1].split("#")[1] for r in metadata}=={"MAT-331766","VES-331786"}
    assert all(r[3]=="2026-12-29" for r in metadata)
    bad=json.loads(actual("mx_sidof_editions_29_dec_2026.json"))
    del bad["Extraordinaria"]
    with pytest.raises(ValueError,match="index_layout_changed"):
        response(EDITION_ROOT+"/29-12-2026",encode(bad))

def test_actual_note_original_body_and_no_fake_oversized_or_legacy_body():
    raw=actual("mx_sidof_note_5808838.json")
    body=response(ROOT+"/nota/5808838",raw,"","2026-12-23")[0]
    assert body[0]=="body" and body[1]==doc_source("5808838")
    assert body[3]=="2026-12-23" and len(body[4])>2000
    assert ".ANOTACION" not in body[4]
    src=Source("mx","gazette","SIDOF",ROOT)
    fake_shell=b"<html><main>Publisher error page with enough filler to be falsely read as content.</main></html>"
    rows=list(parse_page(doc_source("5809324"),fake_shell,"text/html",src,detail=True,listing_published="2026-12-29"))
    assert rows[0][0]=="scope_gap"

def test_collector_archive_entrypoint_keeps_missing_metadata_and_oversized_gap(tmp_path):
    from ts_monitor import archive
    src=Source("mx","gazette","SIDOF",ROOT)
    path=tmp_path/"sidof.db"
    db=archive.connect(path)
    calls=[]
    def get(url):
        calls.append(url)
        if url==ROOT+"/23-12-2026":
            return url,encode(index(mat=[note(5808838,"Consumer fine scales","23-12-2026")])),"application/json"
        if url==ROOT+"/29-12-2026":
            d=json.loads(actual("mx_sidof_notes_29_dec_2026.json"))
            d["NotasMatutinas"]=[]
            d["NotasVespertinas"]=[r for r in d["NotasVespertinas"] if r.get("codNota")==5809324]
            return url,encode(d),"application/json"
        if url==EDITION_ROOT+"/29-12-2026":
            return url,actual("mx_sidof_editions_29_dec_2026.json"),"application/json"
        if url==EDITION_ROOT+"/28-12-2026":
            raise HTTPError(url,503,"Unavailable",{},None)
        if url==ROOT+"/nota/5808838":
            return url,actual("mx_sidof_note_5808838.json"),"application/json"
        if url==ROOT+"/nota/5809324":
            return url,encode(dict(messageCode=200,response="OK",Nota=note(5809324,"Fiscal miscellany","29-12-2026"),tamanioExcesivo=True)),"application/json"
        if url.startswith(EDITION_ROOT):
            return url,encode(dict(messageCode=200,response="OK",Matutina=None,Vespertina=None,Extraordinaria=None)),"application/json"
        if url.startswith(ROOT+"/"):
            return url,encode(index()),"application/json"
        raise AssertionError(url)
    result=archive.collect_source(src,time.monotonic()+10,path,get,cutoff=datetime(2026,12,30,12,tzinfo=timezone.utc))
    assert result["documents"]==1 and result["outcome"].startswith("Partial")
    assert db.execute("SELECT COUNT(*) FROM date_checks WHERE reason='scope_gap'").fetchone()[0]>=1
    assert db.execute("SELECT COUNT(*) FROM tasks WHERE url=? AND error IS NOT NULL",(EDITION_ROOT+"/28-12-2026",)).fetchone()[0]==1
    assert db.execute("SELECT COUNT(*) FROM documents WHERE url=?",(doc_source("5808838"),)).fetchone()[0]==1
    assert db.execute("SELECT COUNT(*) FROM documents WHERE url=?",(doc_source("5809324"),)).fetchone()[0]==0
    assert db.execute("SELECT COUNT(*) FROM source_candidates WHERE url LIKE ? AND state LIKE 'metadata_%'",(EDITION_ROOT+"/29-12-2026#%",)).fetchone()[0]==2
    assert doc_source("5809324") not in calls
    db.close()
