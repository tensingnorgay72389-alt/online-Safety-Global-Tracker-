import json
import pytest
from urllib.robotparser import RobotFileParser
from ts_monitor import mx_legal_mirror as m
from ts_monitor.official_records import parse_page,index_urls
from ts_monitor.evidence_sources import Source

URL=next(iter(m.SEEDS))
KEY,FILE=m.SEEDS[URL]
PDF=m.BASE + '/api/v1/leyes/' +KEY+'/texto'

def data():
    return dict(total=1,leyes=[dict(clave=KEY,tipo='ley',retirada_en=None,
       nombre='LEY Federal de '+m.LAWS[KEY][0],ultima_reforma='2025-11-14',
       texto=dict(url=PDF,archivo=FILE,sha256='a'*64,url_oficial='https://www.diputados.gob.mx/LeyesBiblio/pdf/'+FILE,
       ultima_reforma='2025-11-14',paginas=24))])
def encode(d):return json.dumps(d).encode()

def test_scoped_metadata_and_dispatch():
    src=Source('mx','gazette_mirror','Datos México independent metadata',URL)
    assert index_urls(src,'2026-12-22','2026-12-29')==[URL]
    rows=list(parse_page(URL,encode(data()),'application/json',src,since='2026-12-22',until='2026-12-29'))
    assert [r[0] for r in rows]==['metadata','scope_gap']
    assert rows[0][1]==PDF and rows[0][3]=='2025-11-14'
    assert all(not r[4] for r in rows)

def test_bad_hash_url_and_future_date():
    d=data();d['leyes'][0]['texto']['sha256']='x'*64
    with pytest.raises(ValueError,match='index_layout_changed'):m.parse(URL,encode(d))
    d=data();d['leyes'][0]['texto']['url']='https://other.org/file.pdf'
    with pytest.raises(ValueError,match='index_layout_changed'):m.parse(URL,encode(d))
    with pytest.raises(ValueError,match='publication_date_conflict'):m.parse(URL,encode(data()),'2025-11-13')

def test_no_pdf_autofetch_or_robot_bypass(monkeypatch):
    with pytest.raises(ValueError,match='unregistered_mirror_route'):m.special_fetch(PDF)
    r=RobotFileParser();r.parse(['User-agent: *','Disallow: /api/'])
    monkeypatch.setattr(m,'_robot',r)
    with pytest.raises(ValueError,match='robots_denied'):m.special_fetch(URL)
