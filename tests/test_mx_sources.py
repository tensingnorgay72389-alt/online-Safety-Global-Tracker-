import json
import pytest
from ts_monitor.mx_sources import ROOT,windows,response,doc_source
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
    assert len(windows(ROOT,'2026-12-20','2026-12-27'))==7

def test_detail_strict_code_date_and_nonempty_body_or_fallback():
    u=ROOT+'/nota/5808217'
    d=dict(messageCode=200,response='OK',Nota=dict(codNota='5808217',titulo='Copyright',fecha='18-12-2026',cadenaContenido='<html><head><style>hidden</style></head><body><p>Official decree content about copyright and provider obligations.</p><script>ignore</script></body></html>'),tamanioExcesivo=False)
    r=response(u,encode(d),'','2026-12-18')[0]
    assert r[:4]==('body',doc_source('5808217'),'Copyright','2026-12-18') and 'ignore' not in r[4] and 'hidden' not in r[4]
    with pytest.raises(ValueError,match='publication_date_conflict'):response(u,encode(d),'','2026-12-19')
    d['tamanioExcesivo']=True
    assert response(u,encode(d),'','2026-12-18')[0][0]=='doc'
    d['Nota'].update(cadenaContenido=None,titulo=None,existeDoc='N',codOrgaDos='PRESIDENCIA');d['tamanioExcesivo']=False
    assert response(u,encode(d),'','2026-12-18')[0][0]=='metadata'

def test_native_dispatcher_integration():
    src=Source('mx','gazette','SIDOF',ROOT)
    assert index_urls(src,'2026-12-20','2026-12-27')==windows(ROOT,'2026-12-20','2026-12-27')
    rows=list(parse_page(ROOT+'/22-12-2026',encode(index(mat=[note(1)])),'application/json',src))
    assert rows[0][1].endswith('/nota/1')
