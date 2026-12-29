"""Brazil Chamber publisher-documented plenary speech census and original speech body.

The XML summaries identify speakers and documents; original speech bodies are
independent requests. Publisher timestamps are sitting dates, not upload dates.
"""
import base64
import re
import xml.etree.ElementTree as ET
from datetime import date, timedelta, datetime
from urllib.parse import urlencode, urlsplit, parse_qs
from bs4 import BeautifulSoup

BASE = 'https://www.camara.leg.br'
SEED = BASE + '/sitcamaraws/SessoesReunioes.asmx/ListarDiscursosPlenario'
DETAIL = BASE + '/SitCamaraWS/SessoesReunioes.asmx/obterInteiroTeorDiscursosPlenario'
LABEL = ' | official plenary speech, speech date: '

def is_source(url): return url == SEED

def day_br(value):
    try:return datetime.strptime(value,'%d/%m/%Y').date().isoformat()
    except (ValueError,TypeError):raise ValueError('publication_date_conflict')

def window_url(since,until):
    a=date.fromisoformat(since).strftime('%d/%m/%Y')
    b=date.fromisoformat(until).strftime('%d/%m/%Y')
    return SEED+'?'+urlencode(dict(dataIni=a,dataFim=b,codigoSessao='',parteNomeParlamentar='',siglaPartido='',siglaUF=''))

def windows(url,since,until):
    if not is_source(url):return None
    start=date.fromisoformat(since);end=date.fromisoformat(until)
    if start>end:raise ValueError('publication_date_conflict')
    result=[]
    while start<=end:
        finish=min(start+timedelta(days=7),end)
        result.append(window_url(start.isoformat(),finish.isoformat()))
        start=finish+timedelta(days=1)
    return result

def root(data):
    if re.search(rb'<!DOCTYPE|<!ENTITY',data,re.I):
        raise ValueError('unsafe_xml')
    return ET.fromstring(data)

def val(element,key):
    return (element.findtext(key) or '').strip()

def detail_url(session,orator,quarto,insercao):
    if not re.fullmatch(r'[0-9A-Za-z.]{1,24}',session) or any(not re.fullmatch(r'[0-9]{1,12}',v) for v in (orator,quarto,insercao)):
        raise ValueError('index_layout_changed')
    return DETAIL+'?'+urlencode(dict(codSessao=session,numOrador=orator,numQuarto=quarto,numInsercao=insercao))

def index(url,data):
    q=parse_qs(urlsplit(url).query,keep_blank_values=True)
    if set(q)!={'dataIni','dataFim','codigoSessao','parteNomeParlamentar','siglaPartido','siglaUF'} or any(len(v)!=1 for v in q.values()):
        raise ValueError('index_layout_changed')
    start=day_br(q['dataIni'][0]);end=day_br(q['dataFim'][0])
    r=root(data)
    if r.tag!='sessoesDiscursos':
        raise ValueError('index_layout_changed')
    seen=set();out=[]
    for s in r.findall('sessao'):
        session=val(s,'codigo'); sitting=day_br(val(s,'data'))
        if not start<=sitting<=end:raise ValueError('publication_date_conflict')
        for speech in s.findall('./fasesSessao/faseSessao/discursos/discurso'):
            speaker=val(speech,'orador/nome'); party=val(speech,'orador/partido'); uf=val(speech,'orador/uf')
            when=val(speech,'horaInicioDiscurso')
            if not speaker or not when:
                raise ValueError('publication_date_conflict')
            stamp=day_br(when.split()[0])
            if not sitting<=stamp<=(date.fromisoformat(sitting)+timedelta(days=1)).isoformat():
                raise ValueError('publication_date_conflict')
            link=detail_url(session,val(speech,'orador/numero'),val(speech,'numeroQuarto'),val(speech,'numeroInsercao'))
            if link in seen:raise ValueError('index_layout_changed')
            seen.add(link)
            tags=val(speech,'txtIndexacao')[:350]
            title=f'{speaker} ({party}/{uf})'+LABEL+stamp+' | sitting '+sitting+' | '+tags
            out.append(('metadata',link,title,stamp,''))
            out.append(('doc',link,title,stamp,''))
    # A well-formed empty document is evidence of no returned records, not a full calendar census.
    return out or [('empty',url,'','','')]

def detail(url,data,title,stamp):
    q=parse_qs(urlsplit(url).query)
    if set(q)!={'codSessao','numOrador','numQuarto','numInsercao'} or any(len(v)!=1 for v in q.values()):
        raise ValueError('index_layout_changed')
    detail_url(*(q[k][0] for k in ('codSessao','numOrador','numQuarto','numInsercao')))
    r=root(data)
    if r.tag!='sessao' or not title or not stamp:
        raise ValueError('index_layout_changed')
    name=val(r,'nome'); party=val(r,'partido'); uf=val(r,'uf'); when=val(r,'horaInicioDiscurso')
    if not when or day_br(when.split()[0])!=stamp or not title.startswith(f'{name} ({party}/{uf})'+LABEL+stamp+' | '):
        raise ValueError('publication_date_conflict')
    raw=base64.b64decode(val(r,'discursoRTFBase64'),validate=True)
    # 2026 service returns HTML fragments in the documented RTF field.
    # Real RTF remains an explicit manual extraction gap until a verified decoder is wired.
    if not raw.lstrip().startswith((b'<p',b'<div',b'<html',b'<!DOCTYPE html')):
        return [('scope_gap',url+'#original-format',title+' | original format requires separate extraction',stamp,'')]
    try: html=raw.decode('utf-8')
    except UnicodeDecodeError:html=raw.decode('cp1252')
    soup=BeautifulSoup(html,'html.parser')
    for node in soup.select('script,style,iframe,object'):node.decompose()
    body=soup.get_text('\n',strip=True)
    if len(body)<40:raise ValueError('empty_or_unparsed')
    return [('body',url,title,stamp,f'Official plenary speech by {name} ({party}/{uf}); speech date {stamp}; see listing for sitting date.\n'+body)]

def response(url,data,source,title,stamp):
    if not is_source(source.url):return None
    p=urlsplit(url)
    if p.hostname not in ('www.camara.leg.br','www.camara.gov.br'):
        raise ValueError('index_layout_changed')
    if p.path.lower()==urlsplit(SEED).path.lower():return index(url,data)
    if p.path.lower()==urlsplit(DETAIL).path.lower():return detail(url,data,title,stamp)
    raise ValueError('index_layout_changed')
