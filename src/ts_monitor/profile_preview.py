"""Build a local, allow-listed index of public examples. Never copy raw turns or submissions."""
import csv
import json
import re
from pathlib import Path
from .weekly_markets import WEEKLY_OFFICIAL_MARKET_IDS
from .evidence_sources import identity

def rows(folder):
    return list(map(json.loads,Path('out/private',folder,'historical-review.jsonl').read_text().splitlines()))

def prepare():
    review=Path('../phase2-review')
    def read(name):
        with (review/(name+'.csv')).open() as f:
            return list(csv.DictReader(f))
    data=[]
    def add(key,market,date,url,title,kind,stage,topic,actor,**extra):
        assert url.startswith('https://')
        data.append(dict(id=identity('preview',key), market=market.upper(),date=date[:10],
                         url=url,title=title,kind=kind,stage=stage,topic=topic,actor=actor,**extra))
    for x in read('Corrections'):
        if x['action']!='candidate':
            continue
        case=x['market']=='us'
        add(x['identifier'],x['market'],x['action_date'],x['evidence'],x['identifier'],
            'Enforcement' if case else 'Legislation','Complaint and proposed settlement pending' if case else x['classification'],
            x['scope cues'],{'us':'Federal Trade Commission','us-de':'Delaware General Assembly','us-sc':'South Carolina Senate'}[x['market']],
            instrument=x['identifier'])
    p2=rows('p2')
    hearing={x['key']:x for x in p2 if x['market']=='ca'}
    opening=hearing['13186825']
    assert 'John Brassard' in opening['speaker']
    add('ethi10','ca',opening['date'],opening['url'],'Meeting 10 · Evidence','Committee','Hearing',
        'ETHI meeting 10','House of Commons ETHI Committee',summary='142 ordered interventions captured. Selected procedural links only.')
    for key,name,role in [('13186825','John Brassard','Committee chair'),('13186921','Michael Barrett','Committee member'),('13186923','Jason Ward','Witness')]:
        item=hearing[key]
        assert name in item['speaker']
        add(key,'ca',item['date'],item['citation'],'ETHI meeting 10','Committee',role,
            'ETHI meeting 10',name,role=role,span=key,party='CPC' if 'CPC' in item['speaker'] else '',
            target=identity('preview','13186921') if key=='13186923' else '')
    ofcom=next(r for r in p2 if r.get('deadline')=='2027-01-27')
    add('ofcom16','gb',ofcom['date'],ofcom['url'],'Guidance on the social media minimum age of 16','Consultation',
        'Open','Social media','Ofcom',deadline=ofcom['deadline'],summary='Responses due by 17:00 UTC.')
    descriptions=[
      'Industry development and UK Games Fund investment',
      'Loot boxes, parental permission, transparency and industry monitoring',
      'Independent research on loot box protections. Findings are attributed to researchers.',
      'Loot boxes and the limits of gambling regulation',
      'Article 20 • Loot boxes and protection of minors',
      'Article 23 • Age verification and restrictions on loot boxes',
      'Loot boxes and age checks • request for monitoring, no sanction established',
      'Cross-sector age assurance guidance including games',
      'In-game virtual currencies, consumer protection and pricing transparency',
      'Dialogue on game purchases and consumer practices • no final penalty established',
      'Probability disclosure for paid random items',
      'Online gaming rules and classification',
      'Complete gacha and combination prizes',
      'Virtual currency, purchase consent and odds • proposed case-specific order',
      'Ratings for paid random rewards and simulated gambling']
    for x,desc in zip(read('Gaming'),descriptions,strict=True):
        ref=x['reference']
        cues=x['review topics'].split(' | ')
        kind={'BR-ECA-2025':'Legislation','BR-DEC-12880-2026':'Legislation','IN-PROG-RULES-2026':'Legislation',
              'FTC 222-3152':'Enforcement','CPC nine actions':'Enforcement','Research publication':'Research',
              'Games Growth Package':'Statement','DCMS four-point plan':'Statement','MJSP monitoring request':'Statement'}.get(ref,'Guidance')
        extra=dict(games=True,cues=cues,summary=desc,manual=x['retrieval']=='manual_reference',instrument=ref)
        add(ref,x['jurisdiction'],x['action_date'],x['evidence'],ref,kind,x['stage'],desc,x['authority'],**extra)
        for label,date in re.findall(r'(adapt_by|verification_enforcement|effective|modified) ([0-9-]+)',x['details']):
            if ref=='IN-PROG-RULES-2026':
                continue
            stage={'adapt_by':'Compliance deadline','verification_enforcement':'Verification enforcement starts',
                   'effective':'Effective','modified':'Publication updated'}[label]
            add(ref+label,x['jurisdiction'],date,x['evidence'],ref,'Enforcement' if label=='verification_enforcement' else 'Milestone',
                stage,desc,x['authority'],**extra)
    gaming=rows('games')
    lookup={x['key']:x for x in p2 if x['market']=='gb'}
    lookup.update({x['key']:x for x in gaming if x.get('uin')})
    chosen=[x['source_key'] for x in read('Parliament') if x['record']!='ministerial_statement']
    chosen+=['51426152','51426153','1970512','1970512/answer','1973579']
    for key in chosen:
        r=lookup[key]
        name=r['speaker'].split(' (')[0]
        party=re.search(r'\(([^()]+)\)$',r['speaker'])
        summary=r.get('position_summary') or {
         '51426094':'Asks why gaming was excluded.',
         '51426095':'Indicates plans for subsequent regulation covering gaming.',
         '51426120':'Asks about messaging services, harassment and bullying among schoolchildren.',
         '51426121':'Plans to cover messaging, games and marketplaces through further rules before May.',
         '51426124':'Calls for action against predatory contact in games and apps and asks ministers to meet.',
         '51426125':'Agrees to a meeting and reiterates the intention to bring forward rules before May.',
         '51426128':'Raises filtering failures, game chat and harmful user-generated content.',
         '51426129':'Distinguishes the general video service from its child-specific version in discussing scope.',
         '51426141':'Asks whether platforms will resist child-protection changes during implementation.',
         '51426142':'Describes parliamentary action as a way of prompting industry changes.',
         '51426171':'Asks about sexualised advertising shown to children playing games or watching videos.',
         '51426172':'Describes the conduct raised as already unlawful and discusses support for young people.',
         '51426443':'Discusses video game adaptations in education.',
         '1970512':'Asks about record retention by chatbot providers.',
         '1970512/answer':'Distinguishes current record duties and information powers from consultation options.',
         '1973579':'Procedural example outside priority topics. Unanswered at capture.'
        }.get(key,'')
        if r.get('uin') in ['49320','52245','52246','52247']:
            summary='Describes the industry protection plan and review of regulatory options.' if r.get('target') else {
             '49320':'Children’s gifting and purchases','52245':'Enforcement if commitments fail',
             '52246':'Metrics to evaluate safeguards','52247':'Reporting compliance'}[r['uin']]
        stance={'51426121':'Announced intention','51426124':'Calls for action','51426125':'Agrees to meeting','51426142':'Supports parliamentary action','51426172':'States existing prohibition','51426152':'Qualified scepticism','51426153':'Supports broader safeguards','51426095':'Announced intention'}.get(key,'')
        prop={'51426094':'Extending regulation to games','51426121':'Extending regulation to games',
              '51426124':'Action on predatory contact in games','51426125':'Further discussion with legislators',
              '51426142':'Parliamentary pressure on platforms','51426172':'Restrictions on sexualised advertising to children',
              '51426171':'Restrictions on sexualised advertising to children','51426152':'Sufficiency of a social media age ban alone','51426153':'Incentives for safer platforms',
              '51426095':'Extending regulation to games'}.get(key,'')
        add(key,'gb',r['date'],r['citation'],r['topic']+(' · '+str(r['uin']) if r.get('uin') else ''),
            'Response' if r.get('target') else 'Question' if 'question' in r['kind'] else 'Debate',
            r.get('status') or r['kind'].replace('_',' '),prop or r['topic'],name,
            cues=r.get('game_topics',[]),role=r['role'],party=r.get('party') or (party[1] if party else ''),member=str(r.get('member') or ''),
            games=key not in ['51426152','51426153','1970512','1970512/answer','1973579'],
            summary=summary,stance=stance,proposition=prop,span=key,delayed=r.get('delayed',False),due=r.get('due') or '',
            target=identity('preview',r['target']) if r.get('target') else '',group=r.get('response_group',''))
    for r in gaming:
        if r.get('speaker')=='Ian Murray' and r['case'] in ['fund','uk']:
            add(r['entity'],'gb',r['date'],r['url'],r['instrument'],'Statement','Ministerial comment',
                'Games development funding' if r['case']=='fund' else 'Loot box safeguards',r['speaker'],
                games=True,cues=r.get('game_topics',[]),role=r['role'],instrument=r['instrument'],span=r['key'])
    assert len({r['id'] for r in data})==len(data)
    with Path('config/public_offices.tsv').open() as stream:
        offices=[row for row in csv.DictReader(stream,delimiter='\t') if row['market']=='np']
    return dict(examples=data,offices=offices,weekly=sorted(x.upper() for x in WEEKLY_OFFICIAL_MARKET_IDS))

if __name__=='__main__':
    Path('dashboard/src/explore/preview.json').write_text(json.dumps(prepare(),ensure_ascii=False,indent=2))
