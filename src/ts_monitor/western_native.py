"""Documented, public native source routes. Distinguish metadata from bodies."""
import csv, hashlib, io, json, re
from collections import Counter
from datetime import date
from urllib.parse import parse_qs, urlencode, urlsplit
from xml.etree import ElementTree as ET

CA='https://open.canada.ca/static/current_consultations_open.csv'
US='https://www.federalregister.gov/api/v1/public-inspection-documents/current.json'
BR='https://dadosabertos.camara.leg.br/api/v2/deputados'
AGENDA='https://legis.senado.leg.br/dadosabertos/plenario/agenda/cn'

def iso(value):
    if not isinstance(value,str) or not re.fullmatch(r'\d{4}-\d{2}-\d{2}',value):return ''
    try:return date.fromisoformat(value).isoformat()
    except ValueError:return ''

def safe(value, hosts=None):
    if not isinstance(value,str):return ''
    u=urlsplit(value)
    if u.scheme!='https' or not u.hostname or u.username or u.password or u.port not in (None,443):return ''
    if hosts is not None and u.hostname not in hosts:return ''
    return value

def windows(url,since,until):
    if url==BR:
        return [BR+'?'+urlencode({'itens':100,'pagina':1})]
    if url==AGENDA:
        if not iso(since) or not iso(until):raise ValueError('invalid_date_window')
        return [AGENDA+'/'+since.replace('-','')+'/'+until.replace('-','')]
    return None

def in_window(stamp,since,until):return stamp and (not since or stamp>=since) and (not until or stamp<=until)

def ca_rows(data,since,until):
    reader=csv.DictReader(io.StringIO(data.decode('utf-8-sig'),newline=''))
    required={'registration_number','title_en','title_fr','description_en','description_fr','start_date','end_date','status','profile_page_en','profile_page_fr','owner_org','owner_org_title'}
    if not required.issubset(reader.fieldnames or []):raise ValueError('index_layout_changed')
    raw=list(reader)
    if not raw:raise ValueError('index_layout_changed')
    keys=Counter((r['owner_org'],r['registration_number']) for r in raw)
    out=[]
    for r in raw:
        owner=(r['owner_org'] or '').strip(); ident=(r['registration_number'] or '').strip()
        key=hashlib.sha256((owner+'\0'+ident).encode()).hexdigest()[:20]
        link=safe(r['profile_page_en']) or safe(r['profile_page_fr'])
        # An agency+registration-number compound key is required: different agencies reuse IDs.
        anchor=CA+'#'+key
        title=r['title_en'] or r['title_fr'] or ident
        start,end=iso(r['start_date']),iso(r['end_date'])
        if not owner or not ident or keys[(owner,ident)]!=1 or not start or (r['end_date'] and not end) or (end and end<start):
            out.append(('scope_gap',anchor,'Consultation row ID or date requires verification: '+title,since or start,''));continue
        if in_window(start,since,until):
            # Preserve the bilingual reported description; never imply an accepted obligation.
            text='[Official consultation catalogue entry; opening date, not law enactment]\n'+ '\n'.join(str(v or '') for v in (title,r['title_fr'],r['description_en'],r['description_fr'],r['owner_org_title'],f'Catalogue registration: {owner}/{ident}',f'Opening: {start}',f'Closing: {end}',f'Publisher status code: {r["status"]}',f'Profile: {link}'))
            if link:
                out.append(('body',link+'#consultation-'+key,title,start,text))
                # Exact source reference; source date belongs to consultation opening, not page publication.
                out.append(('metadata',link,title,start,''))
            else:out.append(('scope_gap',anchor,'Catalogue consultation has no verified HTTPS profile: '+title,start,''))
        elif in_window(end,since,until):
            out.append(('metadata',link or anchor,'Reported consultation closing date: '+title,end,''))
    if not out:return [('scope_gap',CA,'No in-window catalogue rows; independent publication confirmation required',since or '', '')]
    return out

def us_rows(data,since,until):
    src=json.loads(data); rows=src.get('results')
    if not isinstance(rows,list) or not isinstance(src.get('count'),int) or len(rows)!=src['count']:raise ValueError('index_layout_changed')
    out=[];seen=set()
    for r in rows:
        ident=r.get('document_number',''); link=safe(r.get('html_url'),{'www.federalregister.gov'});stamp=iso(str(r.get('filed_at') or '')[:10]); pub=iso(r.get('publication_date'))
        if not ident or ident in seen or not link or not stamp:raise ValueError('index_layout_changed')
        seen.add(ident)
        if in_window(stamp,since,until):
            # Metadata only: explicitly excluded from body enrichment and legal-status changes.
            title=f'Public inspection; scheduled publication {pub or "unconfirmed"}: {r.get("title") or ident}'
            out.append(('metadata',link,title,stamp,''))
    # Current list is a point-in-time snapshot, cannot establish complete week.
    out.append(('scope_gap',US,'Current public-inspection snapshot only; verify past filings and actual Federal Register publication separately',since or '', ''))
    return out

def br_page(url,data,since,until):
    parsed=urlsplit(url); p=json.loads(data); rows=p.get('dados'); links=p.get('links')
    if not isinstance(rows,list) or not isinstance(links,list):raise ValueError('index_layout_changed')
    result=[]
    if parsed.path==urlsplit(BR).path:
        # Only the published current roster, not former deputies. Weekly source explicitly scoped.
        if not iso(since) or not iso(until):raise ValueError('invalid_date_window')
        for r in rows:
            ident=r.get('id');name=r.get('nome')
            if type(ident) is not int or not name:raise ValueError('index_layout_changed')
            speechurl=BR+'/'+str(ident)+'/discursos?'+urlencode(dict(dataInicio=since,dataFim=until,itens=100))
            result.append(('page',speechurl,name,'',''))
    else:
        match=re.fullmatch(r'/api/v2/deputados/(\d+)/discursos',parsed.path)
        if not match:raise ValueError('index_layout_changed')
        if not rows:
            return [('scope_gap',url,'No speech records returned for member; verify sitting and publication coverage',since or '', '')]
        for r in rows:
            stamp=iso(str(r.get('dataHoraInicio') or '')[:10]); text=r.get('transcricao'); summary=r.get('sumario'); doc=safe(r.get('urlTexto')); kind=r.get('tipoDiscurso') or ''
            if not stamp:raise ValueError('index_layout_changed')
            if not in_window(stamp,since,until):continue
            # Multiple interventions may share a parliamentary journal detail URL.
            key=hashlib.sha256(json.dumps([match[1],r.get('dataHoraInicio'),doc,text,summary],ensure_ascii=False).encode()).hexdigest()[:24]
            source=doc or safe(r.get('uriEvento')) or url
            title=f'Câmara speech record · deputy ID {match[1]} · {kind}'
            if isinstance(text,str) and text.strip():result.append(('body',source+'#speech-'+key,title,stamp,f'Deputy source ID: {match[1]}\nPublisher category: {kind}\n{str(text)}'))
            else:result.append(('scope_gap',source+'#speech-'+key,'Speech listed without transcript: '+title,stamp,''))
    for link in links:
        if link.get('rel')=='next':
            href=safe(link.get('href'),{'dadosabertos.camara.leg.br'})
            if not href or urlsplit(href).path!=parsed.path:raise ValueError('index_layout_changed')
            result.append(('page',href,'','',''))
    return result

def agenda_rows(url,data,since,until):
    root=ET.fromstring(data)
    if root.tag!='AgendaPlenarioCN':raise ValueError('index_layout_changed')
    container=root.find('Sessoes')
    if container is None:raise ValueError('index_layout_changed')
    out=[]
    for r in container.findall('Sessao'):
        stamp=iso(r.findtext('Data',''));ident=r.findtext('CodigoSessao','');kind=r.findtext('TipoSessao','');status=r.findtext('SituacaoSessao','')
        if not stamp or not ident.isdigit():raise ValueError('index_layout_changed')
        if in_window(stamp,since,until):out.append(('metadata',url+'#session-'+ident,'Plenary agenda only: '+kind+'; '+status,stamp,''))
    out.append(('scope_gap',url,'Senate plenary agenda is sitting metadata, not complete speech/committee corpus',since or '', ''))
    return out

def response(url,data,since=None,until=None):
    if url==CA:return ca_rows(data,since,until)
    if url==US:return us_rows(data,since,until)
    p=urlsplit(url)
    if p.hostname=='dadosabertos.camara.leg.br' and re.fullmatch(r'/api/v2/deputados(?:/\d+/discursos)?',p.path):
        return br_page(url,data,since,until)
    if p.hostname=='legis.senado.leg.br' and re.fullmatch(r'/dadosabertos/plenario/agenda/cn/\d{8}/\d{8}',p.path):
        return agenda_rows(url,data,since,until)
    if p.hostname=="www.texasattorneygeneral.gov" and p.path.startswith("/news/releases/"):
        return tx_detail(url,data)
    return state_news(url,data,since,until)

STATE_NEWS={
    ('oag.ca.gov','/news'):('.views-row','.date-display-single','.views-field-title a[href]','/news/press-releases/'),
    ('oag.ca.gov','/media/news'):('.views-row','.date-display-single','.views-field-title a[href]','/news/press-releases/'),
    ('www.governor.ny.gov','/news'):('article .m-card__data','.a-date','a[href]','/news/'),
    ('www.texasattorneygeneral.gov','/news/releases'):('div.m-b-3','p.meta','a[href]','/news/releases/'),
}

def state_news(url,data,since,until):
    from datetime import datetime
    from urllib.parse import urljoin
    from bs4 import BeautifulSoup
    p=urlsplit(url); config=STATE_NEWS.get((p.hostname,p.path))
    if config is None:return None
    card_sel,date_sel,link_sel,prefix=config
    soup=BeautifulSoup(data,'html.parser'); dates=[]; found={}
    def add(card,ds,ls):
        d=card.select_one(ds);a=card.select_one(ls)
        if not d or not a:return
        try:stamp=datetime.strptime(d.get_text(' ',strip=True),'%B %d, %Y').date().isoformat()
        except ValueError:return
        link=urljoin(url,a['href']);target=urlsplit(link)
        if not safe(link,{p.hostname}) or not target.path.startswith(prefix) or target.path==prefix or target.query:return
        title=a.get_text(' ',strip=True).replace('\u00ad','')
        if title:found[link]=('doc',link,title,stamp,'');dates.append(stamp)
    for card in soup.select(card_sel):add(card,date_sel,link_sel)
    if p.hostname=='www.governor.ny.gov':
        for card in soup.select('.m-landingHero__contentWrapper'):add(card,'.a-hero__dateLanding','a[href^="https://www.governor.ny.gov/news/"]')
    if not found:raise ValueError('index_layout_changed')
    rows=[r for r in found.values() if in_window(r[3],since,until)]
    if since and min(dates)>since:
        # Follow only actual same-publisher page number links; no opaque search/cache tokens.
        next_page=soup.select_one('a[rel=next][href]');href=urljoin(url,next_page['href']) if next_page else ''
        q=urlsplit(href)
        if href and safe(href,{p.hostname}) and q.path==p.path and re.fullmatch(r'page=\d+',q.query) and href!=url:rows.append(('page',href,'','',''))
        else:rows.append(('scope_gap',url,'Dated index ends before requested window; safe pagination unresolved',since,''))
    if not rows:return [('scope_gap',url,'No in-window publication found; independent confirmation required',since or '', '')]
    return rows

def tx_detail(url,data):
    from datetime import datetime
    from urllib.parse import urljoin
    from bs4 import BeautifulSoup
    soup=BeautifulSoup(data,'html.parser');article=soup.select_one('#main-content .main-content-wysiwyg-container'); title=soup.select_one('h1');d=soup.select_one('div.meta.m-t-3.m-b-2')
    if not article or not title or not d:raise ValueError('index_layout_changed')
    try:stamp=datetime.strptime(d.get_text(' ',strip=True),'%B %d, %Y').date().isoformat()
    except ValueError:raise ValueError('missing_publication_date') from None
    heading=title.get_text(' ',strip=True).replace('\u00ad','');text=article.get_text('\n',strip=True).replace('\u00ad','')
    if not heading or not text:raise ValueError('index_layout_changed')
    rows=[('body',url,heading,stamp,text)]
    for a in article.select('a[href]'):
        href=urljoin(url,a['href']);p=urlsplit(href)
        if safe(href,{'www.texasattorneygeneral.gov'}) and p.path.lower().endswith('.pdf'):
            # Publisher release date is not necessarily the order/settlement date.
            rows.append(('doc',href,heading+' · linked official document','',''))
    return rows
