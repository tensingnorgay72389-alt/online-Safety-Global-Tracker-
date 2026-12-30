from types import SimpleNamespace
from urllib.parse import urlencode
import pytest
from ts_monitor.br_legal_catalogue import BASE, SEED, TOPIC, ACT_MARKER, ORIGINAL_MARKER, page_key
from ts_monitor.official_records import parse_page

SRC=SimpleNamespace(market='br',url=SEED,kind='legislation')
META='https://www2.camara.leg.br/legin/fed/lei/2026/lei-15504-15-setembro-2026-799925-norma-pl.html'
ORIGINAL=META.replace('-norma-', '-publicacaooriginal-181334-')
TITLE='Lei nº 15.504, de 15 de Setembro de 2026'
ACT='2026-09-15'
PUB='2026-09-16'
LABEL=TITLE+ACT_MARKER+ACT

def index(link=META):
    return f'<div class="busca-info">Exibindo resultados de 1 a 1 de 1</div><li class="busca-resultados__item"><h3 class="busca-resultados__cabecalho"><a href="{link}">{TITLE}</a></h3></li>'.encode()

def meta(link=ORIGINAL):
    return f'<div id="content"><div class="dadosNorma"><h1>{TITLE}</h1><div class="sessao"><a href="{link}">Texto - Publicação Original</a><ul><li>Diário Oficial da União - Seção 1 - 16/9/2026, Página 1</li></ul></div></div></div>'.encode()

def body(pub='16/9/2026'):
    return f'<div id="content"><h1>{TITLE}</h1><div class="textoNorma">{"A legal body. "*20}</div><div class="publicacoesTI">Diário Oficial da União - Seção 1 - {pub}, Página 1</div></div>'.encode()

def test_distinguish_act_date_from_gazette_publication():
    rows=list(parse_page(SEED,index(),'text/html',SRC,since='2026-09-14',until='2026-09-30'))
    assert [r[0] for r in rows]==['metadata','doc','scope_gap']
    assert rows[1][1:4]==(META,LABEL,ACT)
    rows=list(parse_page(META,meta(),'text/html',SRC,True,listing_title=LABEL,listing_published=ACT))
    assert rows[1][1:4]==(ORIGINAL,LABEL+ORIGINAL_MARKER+PUB,PUB)
    rows=list(parse_page(ORIGINAL,body(),'text/html',SRC,True,listing_title=rows[1][2],listing_published=PUB))
    assert rows[0][0]=='body' and rows[0][3]==PUB
    assert len(rows[0][4])>100
    with pytest.raises(ValueError,match='publication_date_conflict'):
        list(parse_page(ORIGINAL,body('15/9/2026'),'text/html',SRC,True,listing_title=LABEL+ORIGINAL_MARKER+PUB,listing_published=PUB))

def test_bounded_dates_and_links():
    assert [r[0] for r in parse_page(SEED,index(),'text/html',SRC,since='2026-10-01')]==['metadata','scope_gap']
    with pytest.raises(ValueError,match='index_layout_changed'):
        list(parse_page(SEED,index(META.replace('www2.camara.leg.br','example.invalid')),'text/html',SRC))
    rows=list(parse_page(META,meta(ORIGINAL.replace('.html','.pdf')),'text/html',SRC,True,listing_title=LABEL,listing_published=ACT))
    assert [r[0] for r in rows]==['scope_gap']
    assert page_key(BASE+'?'+urlencode({'abrangencia':'Legislação Federal','geral':TOPIC,'pagina':'2'}))==2
    assert page_key(SEED+'&pagina=4') is None
    assert page_key(SEED+'&geral=other') is None
