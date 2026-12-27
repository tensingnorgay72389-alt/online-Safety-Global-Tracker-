import pytest
from ts_monitor.official_records import parse_page
from ts_monitor.evidence_sources import Source, registry
from ts_monitor.br_portals import NEWS,MJ,NORMS

BASE='https://www.gov.br'
def parse(path, html, detail=False,since='2026-12-20'):
    url=BASE+path
    return list(parse_page(url,html.encode(),'text/html',Source('br','regulator','test',url),detail,since=since))

def test_actual_portal_layout_and_registry():
    assert {BASE+NEWS,BASE+MJ,BASE+NORMS+'/'} <= {s.url for s in registry()}
    with pytest.raises(ValueError,match='javascript_required'):
        parse(NEWS,'<main><div class="emptyListing"><div class="loader">Carregando</div></div></main>')
    cards='''<div id="content-core"><div class="ultimas-noticias"><form>
      <div class="conteudo"><h2 class="titulo"><a href="%s/new">Jogos digitais</a></h2><span class="data">22/12/2026</span><a href="/tag">tag</a></div>
      <div class="conteudo"><h2 class="titulo"><a href="%s/old">Older</a></h2><span class="data">18/12/2026</span></div>
      <a href="%s?b_start:int=30">Próximo »</a></form></div></div>'''%(MJ,MJ,MJ)
    rows=parse(MJ,cards)
    assert [(r[0],r[3]) for r in rows]==[('doc','2026-12-22'),('doc','2026-12-18'),('page','')]
    assert len(parse(MJ,cards,since='2026-12-23'))==2
    assert len(parse(MJ,cards.replace('18/12/2026',''),since='2026-12-23'))==3

def test_publication_date_not_modified_or_deadline():
    body='''<main><div class="newsitem-view"><h1 class="documentFirstHeading">Guide</h1>
    <div><span>Publicado em 09/12/2026 14:14</span><span>Modificado em 24/12/2026 12:13</span></div>
    <p>Guidance on safe games and age assurance. This separate filing deadline is 17/03/2027.
    <a href="/anpd/pt-br/guide.pdf/@@display-file/file">Guide PDF</a></p></div></main>'''
    rows=parse(NEWS+'/guide',body,True)
    assert [(r[0],r[3]) for r in rows]==[('body','2026-12-09'),('doc','')]
    assert 'Modificado' not in rows[0][4]
    mj='<h1 class="documentFirstHeading">Note</h1><span class="documentPublished"><span class="value">15/10/2026 10h42</span></span><div id="content-core"><div property="rnews:articleBody"><p>'+'Relevant content. '*10+'</p></div></div>'
    assert parse(MJ+'/note',mj,True)[0][3]=='2026-10-15'

def test_regulatory_index_gazette_not_signature_date():
    html='''<main><div id="page-document"><table><tr><td><a href="https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?data=22/12/2026&amp;jornal=515&amp;pagina=196">Resolução de 21 de dezembro de 2026</a></td><td>Agenda</td><td>Vigente</td></tr>
    <tr><td><a href="https://www.in.gov.br/web/dou/-/rule">Prior rule</a></td><td></td><td>Vigente</td></tr></table></div></main>'''
    assert [r[3] for r in parse(NORMS,html)]==['2026-12-22','']
    topic='''<main><div id="page-document"><table><tr><td>Dezembro/2026</td><td><a href="%s/guide">Guide</a></td></tr></table><a href="/anpd/pt-br/other">Navigation</a></div></main>'''%NEWS
    assert [(r[1],r[3]) for r in parse('/anpd/pt-br/assuntos/eca-digital',topic)]==[(BASE+NEWS+'/guide','')]

def test_cam_original_gazette_date():
    url='https://www2.camara.leg.br/legin/fed/decret/2026/decreto-12975-20-maio-2026-799136-publicacaooriginal-179396-pe.html'
    html='<div id="content"><h1>Decreto de 20 de maio</h1><p>Article. Scope.</p><div class="rodapeTexto"><div class="texto">Este texto não substitui o original publicado no Diário Oficial da União - Seção 1 de 21/05/2026</div></div></div>'
    rows=list(parse_page(url,html.encode(),'text/html',Source('br','legislation','test',url),True))
    assert rows[0][3]=='2026-05-21'

def test_portuguese_policy_priority_and_sector_tags(tmp_path):
    from datetime import datetime, timezone
    from ts_monitor import structural_intake as intake
    from ts_monitor.weekly import PRIORITY
    title='Agenda Regulatória: ambiente digital seguro'
    body='ECA Digital: redes sociais, jogos eletrônicos e companheiros de IA; aferição de idade.'
    assert PRIORITY.search(title) and PRIORITY.search(body)
    db=intake.connect(tmp_path/'br.db')
    source=Source('br','regulator','ANPD',BASE+NEWS+'/agenda')
    intake.ingest(db,source,('<p>'+body+'</p>').encode(),'html',
                  dict(date='2026-12-22',topic=title),mode='weekly',
                  cutoff=datetime(2026,12,27,18,tzinfo=timezone.utc))
    r,=intake.latest(db,'weekly')
    assert r['priority']==3 and {'social media','video games','AI companions'} <= set(r['sectors'])
    assert not r['alert']

def test_circuit_dates_do_not_redate_pdfs_or_prove_vote_outcome():
    path='/anpd/pt-br/assuntos/deliberacoes-do-conselho-diretor/circuito-deliberativo'
    pdf='/anpd/pt-br/assuntos/deliberacoes-do-conselho-diretor/2026/ata.pdf/@@display-file/file'
    html='''<main><div id="page-document"><table><tr><th>Número do Circuito</th><th>Assunto</th><th>Data de abertura</th><th>Data de encerramento</th><th>Ata</th></tr>
    <tr><td>44/2026</td><td>Agenda</td><td>15/12/2026</td><td>21/12/2026</td><td><a href="%s">Ata</a></td></tr>
    <tr><td>43/2026</td><td>Older</td><td>15/12/2026</td><td>17/12/2026</td><td><a href="/other.pdf">Ata</a></td></tr>
    </table><table><tr><th>Número do Circuito</th><th>Assunto</th><th>Data de abertura</th><th>Data de encerramento</th><th>Pauta</th></tr>
    <tr><td>45/2026</td><td>Pending</td><td>22/12/2026</td><td>22/12/2026</td><td>N/a</td></tr></table></div></main>'''%pdf
    rows=parse(path,html)
    assert [(r[0],r[3]) for r in rows]==[('body','2026-12-21'),('body','2026-12-22'),('doc','')]
    assert 'consultar ata e votos' in rows[0][4]
    assert 'não estabelece resultado' in rows[1][4]

def test_consultation_register_opening_deadline_and_attachments():
    path='/anpd/pt-br/acesso-a-informacao/participacao-social/outras-acoes'
    html='''<main><div id="page-document"><table><tr><th>Ação</th><th>Assunto</th><th>Período</th><th>Plataforma</th><th>Documentos</th></tr>
    <tr><td>Consulta</td><td>Jogos eletrônicos</td><td>22/12/2026 a 17/01/2027</td><td><a href="https://brasilparticipativo.presidencia.gov.br/processes/game">Submit</a></td><td><a href="/draft.pdf">Minuta</a><a href="/comments.pdf">Contribuições</a></td></tr>
    <tr><td>Consulta</td><td>Old</td><td>30/06/2026 a 17/08/2026</td><td></td><td><a href="/old.pdf">Minuta</a></td></tr></table></div></main>'''
    rows=parse(path,html)
    assert [(r[0],r[3]) for r in rows]==[('body','2026-12-22'),('doc','')]
    assert rows[0][1].endswith('/game') and '17/01/2027' in rows[0][4]
    assert rows[1][1]==BASE+'/draft.pdf'
    assert parse(path,html,since='2027-01-18')[0][0]=='empty'

def test_consultation_closing_does_not_turn_into_new_opening():
    path='/anpd/pt-br/acesso-a-informacao/participacao-social/outras-acoes'
    html='''<main><div id="page-document"><table><tr><th>Ação</th><th>Assunto</th><th>Período</th><th>Plataforma</th><th>Documentos</th></tr>
    <tr><td>Consulta</td><td>Jogo</td><td>15/12/2026 a 22/12/2026</td><td></td><td></td></tr></table></div></main>'''
    rows=parse(path,html)
    assert [r[3] for r in rows]==['2026-12-15']
