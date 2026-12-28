"""Supplemental sources in the local pilot only. Preserve the full mainstream registry."""
from .evidence_sources import Source

URLS=dict(line.split() for line in """uk https://www.gov.uk/government/news/government-steps-up-industry-pressure-on-loot-box-protections
research https://www.gov.uk/guidance/loot-boxes-independent-research-into-industry-led-principles
law https://legis.senado.gov.br/norma/41465823/publicacao/41471709
decree https://legis.senado.gov.br/norma/42908005/publicacao/42908281
monitor https://www.gov.br/mj/pt-br/assuntos/noticias/mjsp-pede-a-anpd-que-monitore-jogos-eletronicos-com-caixas-de-recompensa-que-nao-implementaram-verificacao-de-idade
guide https://www.gov.br/anpd/pt-br/assuntos/noticias/anpd-publica-guia-sobre-mecanismos-de-afericao-de-idade-e-estende-prazo-para-plataformas-se-adaptarem-a-implantacao-dessas-solucoes
cpc https://commission.europa.eu/document/download/8af13e88-6540-436c-b137-9853e7fe866a_en?filename=Key+principles+on+in-game+virtual+currencies.pdf
eu https://commission.europa.eu/topics/consumers/consumer-rights-and-complaints/enforcement-consumer-protection/coordinated-actions/social-media-online-games-and-search-engines_en
au https://www.classification.gov.au/about-us/media-and-news/news/new-classifications-for-gambling-content-video-games
ftc https://www.ftc.gov/legal-library/browse/cases-proceedings/222-3152-cognosphere-llc-us-v
brlaw https://www2.camara.leg.br/legin/fed/lei/2025/lei-15211-17-setembro-2025-797997-normaatualizada-pl.html
brdecree https://www2.camara.leg.br/legin/fed/decret/2026/decreto-12880-18-marco-2026-798813-publicacaooriginal-178481-pe.html
kr https://www.mcst.go.kr/site/s_notice/press/pressView.jsp?pMenuCD=0302000000&pSeq=20757
jp https://www.caa.go.jp/policies/policy/representation/fair_labeling/faq/card
india https://www.meity.gov.in/static/uploads/2026/04/7e0b02d37fd07f81fa48578a9996aa85.pdf
gc https://www.gamblingcommission.gov.uk/news/article/loot-boxes-within-video-games""".splitlines())

# Source anchors are separate from dated actions, so a later crawl cannot reuse a stale date.
URLS.update(fund='https://www.gov.uk/government/news/30-million-funding-boost-to-help-the-next-generation-of-games-developers-take-their-ideas-to-the-next-level',sg='https://www.imda.gov.sg/regulations-and-licensing-listing/video-games-classification-guidelines')
SOURCES={
    'fund':('gb','press_release','DCMS'),
    'sg':('sg','guidance','IMDA'),
    'uk':('gb','ministerial_statement','DCMS'),
    'research':('gb','research','DCMS commissioned research'),
    'monitor':('br','regulator','Ministry of Justice and Public Security'),
    'guide':('br','guidance','ANPD'),
    'brlaw':('br','legislation','National Congress'),
    'brdecree':('br','rules','Presidency of Brazil'),
    'cpc':('eu','guidance','Consumer Protection Cooperation Network'),
    'eu':('eu','enforcement','Consumer Protection Cooperation Network'),
    'kr':('kr','ministry','Ministry of Culture, Sports and Tourism'),
    'india':('in','rules','MeitY'),
    'gc':('gb','guidance','Gambling Commission'),
    'ftc':('us','enforcement','Federal Trade Commission'),
    'au':('au','guidance','Australian Classification'),
    'jp':('jp','guidance','Consumer Affairs Agency'),
}
INDEXES=[
    Source('gb','news','Gambling Commission','https://www.gamblingcommission.gov.uk/news'),
    Source('gb','consultation','DCMS consultations','https://www.gov.uk/search/policy-papers-and-consultations?organisations%5B%5D=department-for-culture-media-and-sport'),
    Source('gb','enforcement','Competition and Markets Authority cases','https://www.gov.uk/cma-cases'),
    Source('br','news','ANPD newsroom','https://www.gov.br/anpd/pt-br/assuntos/noticias'),
    Source('br','news','Justice ministry newsroom','https://www.gov.br/mj/pt-br/assuntos/noticias'),
    Source('jp','news','Consumer Affairs Agency newsroom','https://www.caa.go.jp/notice/'),
    Source('kr','news','Culture ministry releases','https://www.mcst.go.kr/site/s_notice/press/pressList.jsp'),
    Source('us','enforcement','FTC consumer cases','https://www.ftc.gov/legal-library/browse/cases-proceedings'),
    Source('in','ministry','MeitY','https://www.meity.gov.in/'),
    Source('sg','news','Gambling Regulatory Authority','https://www.gra.gov.sg/newsroom/'),
    Source('ph','news','Gaming regulator','https://www.pagcor.ph/press-releases/'),
]
def sources():
    return INDEXES+[Source(*fields,URLS[key]) for key,fields in SOURCES.items()]
