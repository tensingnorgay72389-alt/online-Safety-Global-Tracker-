"""Lossless source adapters for the isolated intake. No relevance filtering here."""
from dataclasses import dataclass, field
from datetime import datetime
import json
import re
from urllib.parse import urljoin, urlsplit, parse_qsl, urlencode

from bs4 import BeautifulSoup

from .evidence_sources import identity
from .official_records import parse_page, thai_date


def clean(node):
    return ' '.join(node.get_text(' ', strip=True).split())


def text(value):
    return clean(BeautifulSoup(value or '', 'html.parser'))


@dataclass
class Document:
    status: str = 'parsed'
    turns: list = field(default_factory=list)
    links: list = field(default_factory=list)
    sections: list = field(default_factory=list)

    def add(self, key, kind, body, date='', **data):
        self.turns.append(dict(key=str(key), kind=kind, body=body, date=date, **data))


def hansard(doc, tree, sitting=None, parents=()):
    info = tree['Overview']
    agenda = info['ExtId'].lower()
    sitting = sitting or agenda
    path = (*parents, agenda)
    doc.sections.append(dict(id=agenda, title=info['Title'], path=path))
    clock = ''
    for row in tree['Items']:
        raw = row.get('Value') or ''
        kind = row['ItemType'].lower()
        if kind == 'timestamp':
            clock = raw
        if row.get('UIN') and re.search('<Question[ >]', raw, re.I):
            kind = 'oral_question'
        doc.add(row['ItemId'], kind, text(raw), info['Date'][:10], sitting=sitting,
                agenda=agenda, path=path, topic=info['Title'].strip(), clock=clock,
                order=row['OrderInSection'], speaker=row.get('AttributedTo') or '',
                member=row.get('MemberId'), anchor=row.get('ExternalId'), uin=row.get('UIN'),
                updated=info.get('ContentLastUpdated'), interruption='[interruption' in raw.lower())
    for child in tree.get('ChildDebates') or []:
        hansard(doc, child, sitting, path)


def written(doc, row, members, listing=False):
    date = row['dateTabled'][:10]
    due = (row.get('dateForAnswer') or '')[:10]
    ref = str(row['id'])
    url = 'https://questions-statements.parliament.uk/written-questions/detail/'+date+'/'+row['uin']
    def who(role):
        mid = row.get(role+'MemberId')
        person = row.get(role+'Member') or {}
        return dict(member=mid, speaker=person.get('name') or members.get(str(mid), ''),
                    party=person.get('party'))
    details = dict(uin=row['uin'], official_id=ref, topic=row['heading'], citation=url,
                   department=row.get('answeringBodyName'), due=due)
    reply = text(row.get('answerText'))
    answered = (row.get('dateAnswered') or '')[:10]
    state = 'unanswered' if listing else 'pending'
    if row.get('isWithdrawn'):
        state = 'withdrawn'
    elif row.get('answerIsHolding'):
        state = 'deferred'
    elif answered:
        state = 'answered' if reply and not reply.endswith(('...', '…')) else 'incomplete'
    if state == 'incomplete' or row['questionText'].endswith(('...', '…')):
        doc.status = 'partial'
    doc.add(ref, 'written_question', text(row['questionText']), date, status=state,
            role='questioner', **who('asking'), **details)
    if reply and answered and state != 'incomplete':
        kind = 'correction' if row.get('answerIsCorrection') else 'holding_reply' if state=='deferred' else 'answer'
        doc.add(ref+'/answer', kind, reply, answered, role='government respondent', target=ref,
                relation='responds_to', delayed=bool(due and answered>due),
                **who('answering'), **details)


def hearing(doc, soup, url):
    heading = next(clean(x) for x in soup.select('h1,h2,h3,h4') if re.fullmatch(
        r'\w+, \w+ \d+, \d{4}',clean(x)))
    date = datetime.strptime(heading,'%A, %B %d, %Y').date().isoformat()
    boxes = soup.select('.interventionBox')
    if len(boxes)!=len(soup.select('.personSpeaking')) or not boxes or 'adjourned' not in clean(boxes[-1]).lower():
        doc.status='partial'
    for box in boxes:
        label=box.select_one('.personSpeaking')
        speaker=clean(label).rstrip(': ') if label else ''
        if not speaker:
            doc.status='partial'
        if label:
            label.decompose()
        time_label=box.find_previous(class_='timeStamp')
        lang=box.find_previous(class_='floorlanguage')
        doc.add(box['id'],'testimony',clean(box),date,sitting=urlsplit(url).path,
                agenda=(box.find_parent(class_='subjectofbusinesscontent') or {}).get('id') or urlsplit(url).path,
                clock=clean(time_label) if time_label else '',floor_label=clean(lang) if lang else '',
                speaker=speaker,anchor='Int-'+box['id'],citation=url+'#Int-'+box['id'])


def parse(source, raw, adapter, meta, members):
    doc=Document()
    if adapter=='hansard':
        tree=json.loads(raw)
        hansard(doc,tree)
        if not doc.turns:
            doc.status='partial'
    elif adapter=='kokkai':
        payload=json.loads(raw)
        if payload['numberOfRecords']==0 and not payload.get('meetingRecord'):
            doc.status='partial'  # no published transcripts; independent chamber evidence required
        for meeting in payload.get('meetingRecord') or []:
            doc.sections.append(dict(id=meeting['issueID'],title=meeting['nameOfMeeting']))
            for x in meeting['speechRecord']:
                doc.add(x['speechID'],'contribution',x['speech'],meeting['date'],
                        sitting=meeting['issueID'],agenda=meeting['nameOfMeeting'],order=x['speechOrder'],
                        speaker=x['speaker'],role=x.get('speakerPosition') or x.get('speakerRole'),
                        party=x.get('speakerGroup'),citation=x['speechURL'])
        if payload.get('nextRecordPosition'):
            parsed=urlsplit(source.url)
            params=dict(parse_qsl(parsed.query),startRecord=payload['nextRecordPosition'])
            doc.links.append(parsed._replace(query=urlencode(params)).geturl())
            doc.status='partial'
    elif adapter=='camara':
        payload=json.loads(raw)
        for x in payload['dados']:
            doc.add(x['id'],'legislative_record',x.get('ementa') or '',x['dataApresentacao'],
                    instrument=str(x['id']),citation=x['uri'],topic=x['siglaTipo'])
        doc.links=[x['href'] for x in payload['links'] if x['rel']=='next']
        if doc.links:
            doc.status='partial'
    elif adapter=='written':
        payload=json.loads(raw)
        if 'results' in payload:
            if payload.get('totalResults')==0 and not payload['results']:
                doc.status='confirmed_empty'
            if len(payload['results'])<payload.get('totalResults',0):
                doc.status='partial'
                parsed=urlsplit(source.url)
                params=dict(parse_qsl(parsed.query))
                skip=int(params.get('skip',0))+len(payload['results'])
                if payload['results'] and skip<payload['totalResults']:
                    params['skip']=skip
                    doc.links.append(parsed._replace(query=urlencode(params)).geturl())
            for item in payload['results']:
                written(doc,item['value'],members,'answered=Unanswered' in source.url)
                doc.links.append('https://questions-statements-api.parliament.uk/api/writtenquestions/questions/'+str(item['value']['id']))
        else:
            written(doc,payload['value'],members)
    elif adapter=='index':
        detail=meta.get('detail_page') is True
        for kind,url,title,stamp,body in parse_page(source.url,raw,meta.get('mime','text/html'),source,detail=detail):
            if kind=='empty':
                doc.status='confirmed_empty'
            elif kind=='body':
                fields={}
                if detail and urlsplit(url).hostname=='www.parliament.go.th' and urlsplit(url).path=='/section77/survey_detail.php':
                    closing=re.search(r'ถึงวันที่\s*(\d{1,2}\s+[ก-๎]+\s+\d{4})',body)
                    if closing:
                        fields['deadline']=thai_date(closing[1])
                doc.add(identity(url,body),source.kind,body,stamp,citation=url,topic=title,**fields)
            elif kind=='metadata':
                doc.sections.append({'kind':kind,'url':url,'title':title,'published':stamp})
            elif kind in {'scope_gap','missing'}:
                doc.status='partial'
                doc.sections.append({'kind':kind,'url':url,'title':title,'published':stamp})
            else:
                doc.links.append(url)
    elif adapter=='pdf':
        body=next(parse_page(source.url,raw,'application/pdf',source))[4]
        from .ph_sources import journal_page_dates
        journal_dates=journal_page_dates(source.url,body)
        for num,part in re.findall(r'\[page (\d+)\]\n(.*?)(?=\[page \d+\]|\Z)',body,re.S):
            fields={'citation':source.url+'#page='+num, 'record_form':'official journal summary'} if journal_dates is not None else {}
            stamp=journal_dates.get(num,'') if journal_dates is not None else meta.get('date','')
            doc.add(num,source.kind,part,stamp,anchor='page='+num,**fields)
        if '[OCR unresolved]' in body:
            doc.status='partial'
    else:
        soup=BeautifulSoup(raw,'html.parser')
        main=soup.select_one('main,article') or soup.body or soup
        body=clean(main)
        if re.search(r'access denied|verify you are human|just a moment',clean(soup.title) if soup.title else '',re.I):
            doc.status='blocked'
            return doc
        if adapter=='official_games':
            # Retain the complete response in raw storage. Keep unrelated sections separate.
            area=soup.select_one('.textoNorma, #parent-fieldname-text, .govspeak, main') or main
            if urlsplit(source.url).hostname=='www.mcst.go.kr':
                area=soup.select_one('#content, #contents, .contents') or area
            for tag in area.select('nav,footer,script,style'):
                tag.decompose()
            if area.select_one('.texto') or 'camara.leg.br' in source.url:
                for n,part in enumerate(re.split(r'(?=\bArt\. \d+(?:\.|º))',clean(area))):
                    if part.strip():
                        doc.add(n,source.kind,part,meta.get('date',''))
            else:
                heading=''
                for block in area.select('h1,h2,h3,h4,p,blockquote,li'):
                    if block.find_parent(['li','blockquote']) or not clean(block):
                        continue
                    if block.name.startswith('h'):
                        heading=clean(block)
                    fields={'topic':heading}
                    if block.name=='blockquote':
                        prev=block.find_previous(['h2','h3','p'])
                        label=clean(prev) if prev else ''
                        if re.search(r'Creative Industries Minister,? Ian Murray,? said:',label):
                            fields.update(speaker='Ian Murray',role='Creative Industries Minister',
                                          topic=clean(soup.title),kind_override='ministerial_statement')
                        elif label.endswith('said:'):
                            fields.update(speaker=label[:-6],role='quoted source',kind_override='external_comment')
                    stamp=meta.get('date','')
                    if 'commission.europa.eu' in source.url and 'Nine CPC coordinated actions' in heading:
                        stamp=meta.get('announcement','')
                        fields.update(stage='coordinated dialogue',instrument='CPC nine actions')
                    doc.add(len(doc.turns),fields.pop('kind_override',source.kind),clean(block),stamp,**fields)
            if not doc.turns:
                doc.status='unparsed'
        elif adapter=='note':
            doc.add(0,source.kind,raw.decode(),meta.get('date',''))
            doc.status='manual_reference'
        elif adapter=='committee':
            hearing(doc,soup,source.url)
        elif adapter=='sc_index':
            for link in soup.select('a[href*="billnumbers="]'):
                number=re.fullmatch(r'S\.\s*(\d+)',clean(link))
                if number and 'session=127' in link['href']:
                    doc.links.append(urljoin(source.url,'../bills/'+number[1]))
        elif adapter=='sc':
            bill=re.search(r'(\d+)th Session.*?S\. (\d+) STATUS INFORMATION',body)
            stamp=re.search(r'Prefiled in the Senate on (\w+ \d+, \d{4})',body)
            dt=datetime.strptime(stamp[1],'%B %d, %Y').date().isoformat()
            doc.add('prefile','bill',body,dt,instrument=f'SC {bill[1]} S.{bill[2]}',stage='prefiled')
        elif adapter=='de':
            bill=re.search(r'House Bill (\d+) (\d+)th General Assembly',body)
            dt=datetime.strptime(re.search(r'Introduced on: (\d+/\d+/\d+)',body)[1],'%m/%d/%y').date().isoformat()
            doc.add('introduced','bill',body,dt,instrument=f'DE {bill[2]} HB{bill[1]}',stage='introduced')
            doc.links=[urljoin(source.url,a['href']) for a in soup.select('a[href*="GenerateHtmlDocument"]')]
        elif adapter=='ofcom':
            stamp=soup.select_one('meta[property="article:published_time"]')['content']
            closing=re.search(r'Consultation closes:\s*(\d{1,2} \w+ \d{4})',body)
            deadline=datetime.strptime(closing[1],'%d %B %Y').date().isoformat()
            doc.add('opening','consultation',body,stamp,deadline=deadline,topic=clean(soup.title))
            doc.links=[urljoin(source.url,x['href']) for x in main.select('a[href*=".pdf"]')]
        elif adapter=='mygov':
            dates=re.search(r'(\d\d/\d\d/\d{4})\s*-\s*(\d\d/\d\d/\d{4})',body)
            start,end=[datetime.strptime(x,'%d/%m/%Y').date().isoformat() for x in dates.groups()]
            content=clean(soup.select_one('.inner-content') or main)
            doc.add('opening','consultation',content,start,deadline=end,stage='consultation',topic=clean(soup.title))
        else:
            for n,block in enumerate(main.select('h1,h2,h3,p,li,blockquote,tr')):
                if block.find_parent(['li','tr','blockquote']) or not clean(block):
                    continue
                doc.add(block.get('id') or n,source.kind,clean(block),meta.get('date',''))
            if not doc.turns and body:
                doc.add(0,source.kind,body,meta.get('date',''))
                doc.status='partial'
            if source.kind in {'debates','committee','questions'} or soup.select_one('a[rel="next"]'):
                doc.links.extend(urljoin(source.url,x['href']) for x in soup.select('a[rel="next"][href]'))
                doc.status='partial'
    if not doc.links and not doc.turns and doc.status!='confirmed_empty':
        doc.status='unparsed'
    return doc
