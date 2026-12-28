import json
from collections import Counter
from ts_monitor.western_native import CA,US,BR,AGENDA,response,windows
from ts_monitor.official_records import parse_page,index_urls
from ts_monitor.evidence_sources import Source,registry

def test_consultations_scoped_identity_and_date_metadata():
    data=('registration_number,title_en,title_fr,description_en,description_fr,start_date,end_date,status,profile_page_en,profile_page_fr,owner_org,owner_org_title\n'
          'C01,Online safety consultation,,Official description,,2026-12-22,2027-01-01,O,https://www.canada.ca/safety,,agency1,Agency One\n'
          'C01,Online games consultation,,Official description,,2026-12-23,2027-01-01,O,https://www.canada.ca/games,,agency2,Agency Two\n'
          'C02,Historic consultation,,,Text,2026-10-01,2026-12-24,C,https://www.canada.ca/closed,,agency1,Agency One\n'
          'C03,Invalid date,,,Text,2026-12-25,2026-12-21,O,https://www.canada.ca/bad,,agency1,Agency One\n').encode()
    rows=list(parse_page(CA,data,'text/csv',Source('ca','consultation','Canada',CA),since='2026-12-22',until='2026-12-28'))
    assert Counter(r[0] for r in rows)=={'body':2,'metadata':3,'scope_gap':1}
    bodies=[r for r in rows if r[0]=='body'];assert len({r[1].split('#')[1] for r in bodies})==2
    assert all('not law enactment' in x[4] for x in bodies)
    assert not any('Historic consultation' in r[2] for r in bodies)

def test_public_inspection_is_only_metadata_and_actual_filing_date():
    data=json.dumps({'count':1,'results':[{'document_number':'2026-01','html_url':'https://www.federalregister.gov/public-inspection/2026-01','filed_at':'2026-12-27T14:00:00-05:00','publication_date':'2026-12-30','title':'Rule preview'}]}).encode()
    rows=list(parse_page(US,data,'application/json',Source('us','consultation','FR',US),since='2026-12-22',until='2026-12-28'))
    assert rows[0][0]=='metadata' and rows[0][3]=='2026-12-27' and '2026-12-30' in rows[0][2]
    assert not any(r[0]=='body' for r in rows)
    assert rows[-1][0]=='scope_gap'

def test_brazil_roster_to_speech_and_no_undated_false_body():
    source=Source('br','debates','Câmara',BR)
    url=index_urls(source,'2026-12-22','2026-12-28')[0]
    rows=list(parse_page(url,json.dumps({'dados':[{'id':204379,'nome':'Speaker'}],'links':[]}).encode(),'application/json',source,since='2026-12-22',until='2026-12-28'))
    assert len(rows)==1 and rows[0][0]=='page' and '/204379/discursos' in rows[0][1]
    speeches={'dados':[{'dataHoraInicio':'2026-12-24T11:00','transcricao':'Original speech text','tipoDiscurso':'DISCURSO ENCAMINHADO','urlTexto':'https://imagem.camara.gov.br/dc_20b.asp'},{'dataHoraInicio':'2026-12-24T11:30','transcricao':None,'urlTexto':'https://imagem.camara.gov.br/dc_20b.asp'}],'links':[]}
    out=list(parse_page(rows[0][1],json.dumps(speeches).encode(),'application/json',source,since='2026-12-22',until='2026-12-28'))
    assert out[0][0]=='body' and '204379' in out[0][4] and 'Original speech text' in out[0][4]
    assert out[1][0]=='scope_gap' and out[0][1]!=out[1][1]

def test_senate_agenda_metadata_only_and_date_window():
    source=Source('br','debates','Senate',AGENDA);url=index_urls(source,'2026-12-22','2026-12-28')[0]
    assert url.endswith('/20261222/20261228')
    data=b'<AgendaPlenarioCN><Sessoes><Sessao><Data>2026-12-24</Data><CodigoSessao>123</CodigoSessao><TipoSessao>Ordinary</TipoSessao><SituacaoSessao>Closed</SituacaoSessao></Sessao></Sessoes></AgendaPlenarioCN>'
    rows=list(parse_page(url,data,'application/xml',source,since='2026-12-22',until='2026-12-28'))
    assert [r[0] for r in rows]==['metadata','scope_gap']

def test_registry_additions():
    urls={x.url for x in registry()}
    assert {CA,US,BR,AGENDA}<=urls

def test_state_dated_index_scoped_and_safe_pagination():
    url='https://www.texasattorneygeneral.gov/news/releases'
    source=Source('us-tx','news','Attorney General',url)
    html=b'<div class="m-b-3"><p class="meta">December 23, 2026</p><a href="/news/releases/roblox">Roblox settlement</a></div><div class="m-b-3"><p class="meta">December 22, 2026</p><a href="https://other.example/news/releases/fake">Injected</a></div><a rel="next" href="?page=1">Next page</a>'
    rows=list(parse_page(url,html,'text/html',source,since='2026-12-22',until='2026-12-28'))
    assert rows[0]==('doc',url+'/roblox','Roblox settlement','2026-12-23','') and rows[1][0]=='page'
    assert not any('Injected' in r[2] for r in rows)

def test_texas_detail_exact_date_article_and_undated_attachment():
    url='https://www.texasattorneygeneral.gov/news/releases/roblox'
    source=Source('us-tx','news','Attorney General',url.rsplit('/',1)[0])
    html=b'<h1>Article title</h1><div class="meta m-t-3 m-b-2">December 23, 2026</div><nav>not body</nav><div id="main-content"><div class="main-content-wysiwyg-container"><p>Actual text</p><a href="/sites/order.pdf">here</a></div></div>'
    rows=list(parse_page(url,html,'text/html',source,True,'2026-12-28',since='2026-12-22'))
    assert rows[0][3]=='2026-12-23' and 'Actual text' in rows[0][4] and 'not body' not in rows[0][4]
    assert rows[1][0]=='doc' and rows[1][3]==''
