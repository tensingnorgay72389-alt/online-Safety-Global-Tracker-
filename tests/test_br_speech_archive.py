import base64
import pytest
from ts_monitor.br_speech_archive import *
from ts_monitor.evidence_sources import Source
S=Source('br','debates','Câmara',SEED)
LIST=b'''<sessoesDiscursos><sessao><codigo>214.2026</codigo><data>21/12/2026</data><fasesSessao><faseSessao><discursos><discurso><orador><numero>1</numero><nome>Hugo Motta</nome><partido>REPUBLICANOS</partido><uf>PB</uf></orador><horaInicioDiscurso>21/12/2026 13:20:00</horaInicioDiscurso><txtIndexacao>AI</txtIndexacao><numeroQuarto>5676015</numeroQuarto><numeroInsercao>1</numeroInsercao><sumario>Summary is not a verbatim body.</sumario></discurso></discursos></faseSessao></fasesSessao></sessao></sessoesDiscursos>'''
def xml_body(body,date='21/12/2026',speaker='Hugo Motta'):
    raw=base64.b64encode(body).decode()
    return f'<sessao><nome>{speaker}</nome><partido>REPUBLICANOS</partido><uf>PB</uf><horaInicioDiscurso>{date} 13:20:00</horaInicioDiscurso><discursoRTFBase64>{raw}</discursoRTFBase64></sessao>'.encode()
def test_date_window_and_speech_original():
    path=windows(SEED,'2026-12-21','2026-12-28')[0]
    rows=response(path,LIST,S,'','')
    assert [r[0] for r in rows]==['metadata','doc']
    _,url,title,stamp,_=rows[1]
    assert stamp=='2026-12-21' and '5676015' in url and 'Hugo Motta' in title
    body='<p>Presidente: regulamentação de inteligência artificial no Brasil.</p>'.encode('cp1252')
    out=response(url,xml_body(body),S,title,stamp)
    assert out[0][0]=='body' and 'regulamentação' in out[0][4]
    gap=response(url,xml_body(b'{\\rtf1 unknown format}'),S,title,stamp)
    assert gap[0][0]=='scope_gap'
    with pytest.raises(ValueError,match='publication_date_conflict'):
        response(url,xml_body(body,date='20/12/2026'),S,title,stamp)
    with pytest.raises(ValueError,match='publication_date_conflict'):
        response(url,xml_body(body,speaker='Another speaker'),S,title,stamp)

def test_next_midnight_and_invalid_xml():
    path=window_url('2026-12-21','2026-12-21')
    assert response(path,LIST.replace(b'21/12/2026 13:20:00',b'22/12/2026 00:04:00'),S,'','')[1][3]=='2026-12-22'
    with pytest.raises(ValueError):response(path,LIST.replace(b'21/12/2026 13:20:00',b'24/12/2026 13:20:00'),S,'','')
    with pytest.raises(ValueError):response(path,b'<!DOCTYPE x [<!ENTITY e SYSTEM "file:///etc/passwd">]><sessoesDiscursos/>',S,'','')
