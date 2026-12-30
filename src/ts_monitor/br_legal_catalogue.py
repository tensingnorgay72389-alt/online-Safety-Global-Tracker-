"""Brazil Chamber legal catalogue, using the public publisher search form.

The date in a result title is the date of the act, not its Gazette publication
date. Only the publisher's explicit original-publication HTML is collected as
body evidence. The finite three-page topic query remains discovery coverage,
not a census of all federal acts or an audit of their relevance/current force.
"""
from datetime import date
import re
from urllib.parse import parse_qsl, urlencode, urljoin, urlsplit, urlunsplit
from bs4 import BeautifulSoup

BASE = 'https://www.camara.leg.br/legislacao/busca'
TOPIC = 'Estatuto Digital da Criança e do Adolescente'
SEED = BASE + '?' + urlencode({'abrangencia':'Legislação Federal','geral':TOPIC})
ACT_MARKER = ' | act date: '
ORIGINAL_MARKER = ' | Gazette date: '
MONTHS={m:i for i,m in enumerate(('janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'),1)}
DETAIL=re.compile(r'/legin/fed/[a-z]+/[12][0-9]{3}/[a-z0-9-]+-norma-(?:pl|pe|cn|pr|pj)\.html')
ORIGINAL=re.compile(r'/legin/fed/[a-z]+/[12][0-9]{3}/[a-z0-9-]+-publicacaooriginal-[0-9]+-(?:pl|pe|cn|pr|pj)\.html')

def act_date(title):
    m=re.search(r'\b(\d{1,2})[º°]? de ([a-zç]+) de ([12]\d{3})\b',title.casefold())
    if not m:return ''
    try:return date(int(m[3]),MONTHS[m[2]],int(m[1])).isoformat()
    except (KeyError,ValueError):return ''

def legal_url(url,pattern):
    p=urlsplit(url)
    return p.scheme=='https' and p.netloc=='www2.camara.leg.br' and not p.query and not p.fragment and bool(pattern.fullmatch(p.path))

def page_key(url):
    p=urlsplit(url)
    if p.scheme!='https' or p.netloc!='www.camara.leg.br' or p.path!='/legislacao/busca' or p.fragment:return None
    pairs=parse_qsl(p.query,keep_blank_values=True);q=dict(pairs)
    if len(q)!=len(pairs) or q.get('abrangencia')!='Legislação Federal' or q.get('geral')!=TOPIC:return None
    permitted={'geral','abrangencia','pagina','ano','ordenacao','tipo','origem','situacao','numero','dataInicio','dataFim'}
    if set(q)-permitted or any(q.get(k,'') for k in ('ano','tipo','origem','situacao','numero','dataInicio','dataFim')) or q.get('ordenacao','relevancia:DESC')!='relevancia:DESC':return None
    m=q.get('pagina','1')
    return int(m) if m in ('1','2','3') else None

def index(url,soup,since,until):
    page=page_key(url)
    if not page:raise ValueError('index_layout_changed')
    info=soup.select_one('.busca-info')
    m=re.search(r'Exibindo resultados de (\d+) a (\d+) de (\d+)',info.get_text(' ',strip=True) if info else '')
    cards=soup.select('li.busca-resultados__item h3.busca-resultados__cabecalho')
    if not m or int(m[1])!=20*(page-1)+1 or int(m[2])-int(m[1])+1!=len(cards):
        raise ValueError('index_layout_changed')
    out=[];seen=set()
    for h in cards:
        a=h.select_one('a[href]')
        if not a:raise ValueError('index_layout_changed')
        link=urljoin(url,a['href']); title=a.get_text(' ',strip=True);stamp=act_date(title)
        if not legal_url(link,DETAIL) or not title or link in seen:raise ValueError('index_layout_changed')
        seen.add(link)
        label=title+ACT_MARKER+(stamp or 'unverified')
        out.append(('metadata',link,label,stamp,''))
        if not stamp:out.append(('undated',link,label,'',''))
        elif (not since or stamp>=since) and (not until or stamp<=until):
            out.append(('doc',link,label,stamp,''))
    remaining=int(m[2])<int(m[3])
    if remaining and page<3:
        a=soup.select_one('.pagination-list__nav--next:not(.disabled) a[href]')
        if not a:raise ValueError('index_layout_changed')
        u=urlsplit(urljoin(url,a['href']))
        link=urlunsplit((u.scheme,u.netloc,u.path,urlencode(parse_qsl(u.query,keep_blank_values=True)),''))
        if page_key(link)!=page+1:raise ValueError('index_layout_changed')
        out.append(('page',link,'','',''))
    out.append(('scope_gap',url+'#legal-date-scope',
        'Bounded topical search, sorted by relevance. Act dates are discovery dates, not verified publication dates. Duplicates across pages and other statutes may occur; full archive and delayed publications require separate review.',
        since or '',''))
    return out

def gazette_date(text):
    m=re.search(r'Diário Oficial da União[^\n]*?[-–]\s*(\d{1,2})/(\d{1,2})/((?:19|20)\d{2})\s*,?\s*Página', ' '.join(text.split()),re.I)
    if not m:return ''
    try:return date(int(m[3]),int(m[2]),int(m[1])).isoformat()
    except ValueError:return ''

def details(url,soup,title,stamp):
    root=soup.select_one('#content .dadosNorma')
    h=root.select_one('h1') if root else None
    if not h or act_date(h.get_text(' ',strip=True))!=stamp or not title.endswith(ACT_MARKER+stamp):
        raise ValueError('publication_date_conflict')
    a=next((a for a in root.select('a[href]') if a.get_text(' ',strip=True)=='Texto - Publicação Original'),None)
    if not a:return [('scope_gap',url+'#original-publication',title,stamp,'')]
    target=urljoin(url,a['href'])
    pub=gazette_date(a.parent.get_text(' ',strip=True))
    # Publisher-linked HTML only, never consolidated text, PDFs or unrelated domains.
    if not legal_url(target,ORIGINAL) or not pub:
        return [('scope_gap',url+'#original-publication',title,stamp,'')]
    label=title+ORIGINAL_MARKER+pub
    return [('metadata',target,label,pub,''),('doc',target,label,pub,'')]

def body(url,soup,title,stamp):
    root=soup.select_one('#content')
    h=root.select_one('h1') if root else None
    text=root.select_one('.textoNorma') if root else None
    pub=root.select_one('.publicacoesTI') if root else None
    m=re.search(r' \| act date: (\d{4}-\d{2}-\d{2}) \| Gazette date: (\d{4}-\d{2}-\d{2})$',title)
    if not h or not text or not pub or not m or act_date(h.get_text(' ',strip=True))!=m[1] or m[2]!=stamp or gazette_date(pub.get_text(' ',strip=True))!=stamp:
        raise ValueError('publication_date_conflict')
    content=text.get_text('\n',strip=True)
    if len(content)<100:raise ValueError('missing_original_document')
    return [('body',url,title,stamp,'[Official Chamber HTML reproducing original Gazette publication]\n'+content)]

def response(url,data,source,since,until,title,stamp):
    if source.url!=SEED:return None
    soup=BeautifulSoup(data,'html.parser')
    if page_key(url):return index(url,soup,since,until)
    if legal_url(url,DETAIL):return details(url,soup,title,stamp)
    if legal_url(url,ORIGINAL):return body(url,soup,title,stamp)
    raise ValueError('index_layout_changed')
