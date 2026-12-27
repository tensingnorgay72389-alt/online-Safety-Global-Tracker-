"""Scoped publication dates and independent government indexes for Brazil.

The current ANPD newsroom is a client-rendered search; a loading shell is
not an empty publication list. Topic and regulatory tables are separate,
bounded discovery routes, not substitutes for the complete newsroom.
"""
import re
from datetime import date
from urllib.parse import parse_qs, urljoin, urlsplit

NEWS = '/anpd/pt-br/assuntos/noticias'
MJ = '/mj/pt-br/assuntos/noticias'
NORMS = '/anpd/pt-br/acesso-a-informacao/institucional/atos-normativos/regulamentacoes_anpd'
REPORTS = '/anpd/pt-br/assuntos/relatorios-transparencia'
CIRCUITS = '/anpd/pt-br/assuntos/deliberacoes-do-conselho-diretor/circuito-deliberativo'
CONSULT = '/anpd/pt-br/acesso-a-informacao/participacao-social/outras-acoes'
TOPICS = {'/anpd/pt-br/assuntos/eca-digital', '/anpd/pt-br/assuntos/marco-civil-da-internet', REPORTS}


def br_date(value):
    m = re.search(r'(?<!\d)(\d{2})/(\d{2})/(20\d{2})(?!\d)', value)
    if not m:
        return ''
    try:
        return date(int(m[3]), int(m[2]), int(m[1])).isoformat()
    except ValueError:
        return ''


def listing(url, soup, since):
    u = urlsplit(url)
    path = u.path.rstrip('/')
    if u.hostname != 'www.gov.br' or path not in {NEWS, MJ, NORMS, CIRCUITS, CONSULT, *TOPICS}:
        return None
    rows = {}
    def add(anchor, stamp='', external=False):
        if not anchor:
            return
        link = urljoin(url, anchor['href'])
        t = urlsplit(link)
        if t.scheme != 'https' or (t.hostname != u.hostname and not external):
            return
        title = anchor.get_text(' ', strip=True)
        if title:
            rows[link] = ('doc', link, title, stamp, '')
    if path == NEWS:
        if soup.select_one('main .emptyListing .loader'):
            raise ValueError('javascript_required')
        # The currently observed newsroom has no server-side result cards.
        # Do not infer a future layout without a real source sample.
        raise ValueError('index_layout_changed')
    if path == MJ:
        for card in soup.select('#content-core .ultimas-noticias .conteudo'):
            a = card.select_one('h2.titulo a[href]')
            d = card.select_one('span.data')
            if a and urlsplit(urljoin(url,a['href'])).path.startswith(MJ+'/'):
                add(a, br_date(d.get_text(' ',strip=True)) if d else '')
        if not rows:
            raise ValueError('index_layout_changed')
        dates = [r[3] for r in rows.values()]
        old = since and all(d and d<since for d in dates) and dates == sorted(dates,reverse=True)
        if not old:
            for a in soup.select('#content-core a[href]'):
                label = a.get_text(' ',strip=True).casefold()
                target = urlsplit(urljoin(url,a['href']))
                if (label.startswith('próximo') and target.scheme=='https' and
                    target.hostname==u.hostname and target.path.rstrip('/')==path and
                    parse_qs(target.query).get('b_start:int',[''])[0].isdigit()):
                    link=target.geturl()
                    if link != url:
                        rows[link]=('page',link,'','','')
                    break
        return list(rows.values())
    if path == CONSULT:
        records=[]
        seen=0
        for table in soup.select('main #page-document table'):
            header=table.select_one('tr')
            header_text=header.get_text(' ',strip=True).casefold() if header else ''
            if not all(t in header_text for t in ('ação','assunto','período')):
                continue
            for tr in table.select('tr'):
                cells=tr.select('td')
                if len(cells)<5:
                    continue
                name,subject,period=[x.get_text(' ',strip=True) for x in cells[:3]]
                seen+=1
                dates=re.findall(r'(?<!\d)\d{2}/\d{2}/20\d{2}(?!\d)',period)
                opened=br_date(dates[0]) if len(dates)==2 else ''
                closed=br_date(dates[1]) if len(dates)==2 else ''
                if not opened or not closed or closed<opened:
                    opened=closed=''
                if since and opened and closed and closed<since:
                    continue
                a=cells[3].select_one('a[href]')
                link=urljoin(url,a['href']) if a else url
                target=urlsplit(link)
                if target.scheme!='https' or target.hostname not in {'www.gov.br','brasilparticipativo.presidencia.gov.br'}:
                    link=url
                title=f'{name}: {subject}'
                text=f'{title}\nPeríodo: {period}\nFonte: {url}'
                # Closure date is a deadline, not a new consultation or
                # publication date. The opening remains the development.
                records.append(('body',link,title,opened,text))
                # Preserve official draft/notice, not raw individual submissions.
                for a in cells[4].select('a[href]'):
                    name=a.get_text(' ',strip=True)
                    t=urlsplit(urljoin(url,a['href']))
                    if (t.hostname=='www.gov.br' and '.pdf' in t.path and
                        re.search(r'despacho de abertura|minuta|nota t[eé]cnica',name,re.I)):
                        add(a)
        if not seen:
            # A missing/changed layout is not a confirmed empty consultation index.
            raise ValueError('index_layout_changed')
        return records+list(rows.values()) or [('empty',url,'','','')]
    if path == CIRCUITS:
        records=[]
        seen=0
        for table in soup.select('main #page-document table'):
            header=table.select_one('tr')
            header_text=header.get_text(' ',strip=True).casefold() if header else ''
            if 'data de abertura' not in header_text or 'data de encerramento' not in header_text:
                continue
            concluded='ata' in [x.get_text(' ',strip=True).casefold() for x in header.select('th,td')]
            for tr in table.select('tr'):
                cells=tr.select('td')
                if len(cells)<5:
                    continue
                number,subject,opened,closed=[x.get_text(' ',strip=True) for x in cells[:4]]
                if not re.fullmatch(r'\d{2}/20\d{2}',number):
                    continue
                seen+=1
                op,cl=br_date(opened),br_date(closed)
                if op and cl and cl<op:
                    # Published typo/conflict: never invent a corrected year.
                    cl=''
                if since and op and op<since and cl and cl<since:
                    continue
                title=f'ANPD Circuito {number}: {subject}'
                text=(f'{title}\nAbertura: {opened}\nEncerramento indicado: {closed}\n'
                      +('Tabela de circuitos concluídos; consultar ata e votos para resultado.' if concluded
                        else 'Tabela de pautas; não estabelece resultado ou encerramento efetivo.'))
                if not op or not since or op>=since:
                    records.append(('body',url,title+' · abertura',op,text))
                if concluded and (not cl or not since or cl>=since):
                    records.append(('body',url,title+' · encerramento',cl,text))
                # Dates in table concern the circuit, not attachment publication.
                for a in tr.select('a[href]'):
                    t=urlsplit(urljoin(url,a['href']))
                    if t.hostname==u.hostname and t.path.startswith('/anpd/pt-br/assuntos/deliberacoes-do-conselho-diretor/') and '.pdf' in t.path:
                        rows[t.geturl()]=('doc',t.geturl(),title+' · '+t.path.split('/')[-3],'','')
        if not seen:
            raise ValueError('index_layout_changed')
        if not records and not rows:
            # A recognised table with only dated older circuits establishes
            # no circuit opening or conclusion in the requested range.
            return [('empty',url,'','','')]
        return records+list(rows.values())
    if path == NORMS:
        for tr in soup.select('main #page-document tr'):
            cells=tr.select('td')
            if len(cells)<3:
                continue
            a=cells[0].select_one('a[href]')
            if not a:
                continue
            t=urlsplit(urljoin(url,a['href']))
            # The gazette date is a publication date, unlike the signature
            # date in the instrument heading; retain other links undated.
            value=parse_qs(t.query).get('data',[''])[0] if t.hostname=='pesquisa.in.gov.br' else ''
            if t.hostname in {'www.gov.br','pesquisa.in.gov.br','www.in.gov.br','in.gov.br'}:
                add(a,br_date(value),external=True)
        if not rows:
            raise ValueError('index_layout_changed')
        return list(rows.values())
    for a in soup.select('main #page-document a[href]'):
        t=urlsplit(urljoin(url,a['href']))
        # These curated topic pages are not chronologically exhaustive.
        # Their roadmap dates are milestones, not the publication dates of
        # the linked notices or decisions.
        if t.hostname=='www.gov.br' and (
            t.path.startswith(NEWS+'/') or (t.path.startswith('/anpd/pt-br/') and '.pdf' in t.path.lower())
        ):
            add(a)
        elif t.hostname=='www.gov.br' and t.path.rstrip('/')==REPORTS and path!=REPORTS:
            link=t.geturl()
            rows[link]=('page',link,'','','')
        elif t.hostname=='brasilparticipativo.presidencia.gov.br' and '/processes/' in t.path and '/f/' not in t.path:
            add(a,external=True)
    if not rows:
        raise ValueError('index_layout_changed')
    return list(rows.values())


def detail(url,soup):
    u=urlsplit(url)
    if u.hostname=='www2.camara.leg.br' and '/legin/fed/' in u.path and 'publicacaooriginal' in u.path:
        main=soup.select_one('#content')
        heading=main.select_one('h1') if main else None
        footer=main.select_one('.rodapeTexto .texto') if main else None
        if not heading or not footer:
            return None
        stamp=br_date(footer.get_text(' ',strip=True)) if 'Diário Oficial' in footer.get_text(' ',strip=True) else ''
        title=heading.get_text(' ',strip=True)
        return [('body',url,title,stamp,main.get_text('\n',strip=True))]
    if u.hostname!='www.gov.br':
        return None
    if u.path.startswith(NEWS+'/'):
        main=soup.select_one('main .newsitem-view')
        if not main:
            return None
        heading=main.select_one('h1.documentFirstHeading')
        # Publication and modification are separate fields. Do not re-date
        # an old article merely because a footer or related link changed.
        published=''
        for span in main.select('span'):
            m=re.fullmatch(r'Publicado em (\d{2}/\d{2}/20\d{2})(?:\s+\d{2}:\d{2})?',span.get_text(' ',strip=True))
            if m:
                published=br_date(m[1])
                break
        content=[n for n in main.find_all(['p','h2','h3','ul','ol','table'],recursive=False)]
    elif u.path.startswith(MJ+'/'):
        main=soup.select_one('#content-core [property="rnews:articleBody"]')
        if not main:
            return None
        heading=soup.select_one('h1.documentFirstHeading')
        field=soup.select_one('.documentPublished .value')
        published=br_date(field.get_text(' ',strip=True)) if field else ''
        content=[main]
    else:
        return None
    if not heading or not content:
        raise ValueError('index_layout_changed')
    title=heading.get_text(' ',strip=True)
    body='\n'.join(n.get_text('\n',strip=True) for n in content)
    if len(body)<80:
        raise ValueError('index_layout_changed')
    rows=[('body',url,title,published,body)]
    for n in content:
        for a in n.select('a[href]'):
            link=urljoin(url,a['href'])
            t=urlsplit(link)
            if (t.scheme=='https' and t.hostname=='www.gov.br' and '.pdf' in t.path.lower() and
                t.path.startswith(('/anpd/pt-br/','/mj/pt-br/')) and link!=url):
                item=('doc',link,a.get_text(' ',strip=True),'','')
                if item not in rows:
                    rows.append(item)
    return rows
