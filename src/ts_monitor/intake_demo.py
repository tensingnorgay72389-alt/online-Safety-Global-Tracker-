"""Build the historical, private demonstration manifest from cached official responses."""
import json
from pathlib import Path
from .evidence_sources import Source
from .segments import parse

ROOT=Path('out/private/p2')
COMMONS='https://hansard.parliament.uk/commons/2026-12-08/debates/'
INDEX='https://www.scstatehouse.gov/sess127_2027-2028/spref27/pref27s0'
FTC='https://www.ftc.gov/legal-library/browse/cases-proceedings/2423011-google-gemini'
HANSARD='https://hansard-api.parliament.uk/debates/debate/'
QUESTIONS='https://questions-statements-api.parliament.uk/api/writtenquestions/questions'
CA='https://www.ourcommons.ca/documentviewer/en/45-1/ETHI/meeting-10/evidence'
PUBLIC_IDS={'ai':'70383be5657cdf8d16d39138a21b123e','safety':'5fc58ac6e986205cbc6ca2fbe16ea939',
            'ncpcr':'f11ce3e0727a3bdbce80cb72cdee4bff'}


def discovery(raw):
    rows=json.loads(raw)
    assert rows['TotalResultCount']==len(rows['Results'])
    return [HANSARD+r['DebateSectionExtId']+'.json' for r in rows['Results']
            if r['Title'].strip()==r['DebateSection']=='Commons Chamber']


def build(root,feed):
    events={r['id']:r for r in feed['events']}
    members={str(mid):json.loads((root/f'm{mid}').read_bytes())['value']['nameDisplayAs']
             for mid in [5193,3966]}
    assert members=={'5193':'Callum Anderson','3966':'Ian Murray'}
    inputs=[]
    def add(file,market,kind,issuer,url,adapter,annotations=None,**meta):
        entry=dict(file=file,source=vars(Source(market,kind,issuer,url)),adapter=adapter,
                   metadata=dict(language=meta.pop('language','en'),**meta),annotations=annotations or {})
        inputs.append(entry)
        return entry
    chamber,=discovery((root/'uksearch').read_bytes())
    assert chamber.endswith('07df9fa2-1b8a-4b6b-84ac-d5469e081b07.json')
    annotations={}
    def mark(key,speaker,kind,role,target=None,relation='responds_to',**extra):
        annotations[str(key)]=dict(speaker=speaker,kind=kind,role=role,**extra)
        if target:
            annotations[str(key)].update(target=str(target),relation=relation)
    mark(51425828,'Shockat Adam (Leicester South) (Ind)','oral_question','legislator',status='answered')
    mark(51425829,'The Chief Secretary to the Treasury (Emma Reynolds)','answer','minister',51425828)
    mark(51425830,'Shockat Adam','supplementary','legislator',51425828,'supplements',status='answered')
    mark(51425831,'Emma Reynolds','answer','minister',51425830)
    item=COMMONS+'03AA62D2-258B-4292-B687-162BEE7E6257/SocialMediaAgeOfAccess'
    mark(51426094,'Anna Sabine (Frome and East Somerset) (LD)','oral_question','legislator',
         status='answered',citation=item,position_summary='Asks why video gaming services are excluded from the measure.')
    mark(51426095,'Lisa Nandy','answer','Secretary of State',51426094,citation=item,
         position_summary='Says a further tranche of regulations will cover gaming, messaging and marketplaces.')
    mark(51426124,'Kirsty Blackman (Aberdeen North) (SNP)','oral_question','legislator',status='answered',citation=item)
    mark(51426125,'Lisa Nandy','answer','Secretary of State',51426124,citation=item)
    for key,label in [
            (51426120,'Alison Bennett (Mid Sussex) (LD)'),
            (51426128,'Greg Smith (Mid Buckinghamshire) (Con)'),
            (51426141,'Gavin Robinson (Belfast East) (DUP)'),
            (51426171,'Carla Lockhart (Upper Bann) (Ind)')]:
        mark(key,label,'oral_question','legislator',status='answered',citation=item)
        mark(key+1,'Lisa Nandy','answer','Secretary of State',key,citation=item)
    mark(51426443,'Kate Dearden','contribution','Minister for the Future of Work',
         citation=HANSARD+'60283573-1C4B-4897-A7ED-B52BF2D8FFFE.json#51426443')
    mark(51426152,'Lizzi Collinge (Morecambe and Lunesdale) (Lab)','oral_question','legislator',
         status='answered',citation=item,position_summary='Sceptical that a ban alone suffices. Welcomes the emergency measure with reservations and asks for wider platform action.')
    mark(51426153,'Lisa Nandy','answer','Secretary of State',51426152,citation=item,
         position_summary='Agrees that platforms must do more and calls for positive incentives for safer online spaces.')
    add('gb32','gb','debates','House of Commons',chamber,'hansard',annotations,
        original=COMMONS+'668e6555-8dce-47df-88f0-dc872607d586/CommonsChamber')
    add('cahear','ca','committee','House of Commons ETHI',CA,'committee',{
        '13186916':dict(speaker='The Chair',kind='interruption',role='chair',target='13186865',relation='interrupts'),
        '13186923':dict(speaker='Jason Ward',kind='witness_reply',role='witness',target='13186921',relation='responds_to')})
    add('wdetail','gb','questions','House of Commons',QUESTIONS+'/1970512','written')
    add('openq','gb','questions','House of Commons',QUESTIONS+'?answered=Unanswered&expandMember=true&take=10','written')
    add('jp','jp','committee','National Diet Library','https://kokkai.ndl.go.jp/api/meeting?from=2026-12-08&until=2026-12-08&maximumRecords=1&recordPacking=json','kokkai',language='ja')
    add('br','br','legislative_record','Chamber of Deputies','https://dadosabertos.camara.leg.br/api/v2/proposicoes?dataApresentacaoInicio=2026-12-08&dataApresentacaoFim=2026-12-08&itens=5&ordem=DESC&ordenarPor=id','camara',language='pt')
    for k,pid in PUBLIC_IDS.items():
        row=events[pid]
        if k=='ncpcr':
            add(k,'in','consultation','NCPCR',row['url'],'pdf',topic=row['title'],date='2026-12-18',
                deadline='2027-01-20',stage='draft',published_event=pid,consultation='NCPCR social media and gaming',
                date_source='https://ncpcr.gov.in/public/guidelines',deadline_source='https://ncpcr.gov.in/suggestion/')
        else:
            add(k,'in','consultation','MeitY',row['url'],'mygov',published_event=pid,
                consultation=row['title'],patch='fill original date' if not row['published'] else 'verify only')
    add('ofcom','gb','consultation','Ofcom',
        'https://www.ofcom.org.uk/online-safety/protecting-children/consultation-guidance-for-social-media-services-on-new-duties-to-raise-the-user-age-to-16',
        'ofcom',consultation='Under-16 access guidance',stage='consultation')
    add('de','us-de','bill','Delaware General Assembly',
        'https://legis.delaware.gov/BillDetail?LegislationId=143703','de')
    detail=parse(Source(**inputs[-1]['source']),(root/'de').read_bytes(),'de',{},{}).links[0]
    add('debody','us-de','bill','Delaware General Assembly',detail,'html',
        instrument='DE 154 HB42',stage='introduced',date='2026-12-17',
        date_source=inputs[-1]['source']['url'])
    add('scindex','us-sc','legislation','South Carolina Senate',INDEX,'sc_index')
    urls=parse(Source(**inputs[-1]['source']),(root/'scindex').read_bytes(),'sc_index',{},{}).links
    for number in [66,203,204]:
        url,=[x for x in urls if x.endswith('/'+str(number))]
        add('sc'+str(number),'us-sc','bill','South Carolina Senate',url,'sc')
    add(None,'us','enforcement','FTC',FTC,'html',failure='missing',detail='HTTP 404 from direct client')
    # Independent official docket review. No synthetic transcript or case outcome.
    (root/'docket-note').write_text('Pending complaint and stipulated order concerning chatbot defaults and parental consent. No final judicial ruling established.')
    add('docket-note','us','enforcement','FTC',FTC,'note',date='2026-12-16',
        stage='pending',instrument='FTC 2423011',evidence_type='reviewer abstract of official docket')
    return dict(members=members,inputs=inputs)


if __name__=='__main__':
    feed=json.loads(Path('dashboard/data/weekly.json').read_text())
    spec=build(ROOT,feed)
    (ROOT/'manifest.json').write_text(json.dumps(spec,indent=2))
