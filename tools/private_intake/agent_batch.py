"""Untrusted machine-proposed public-source signal contract, no provider calls."""
import re
import difflib
from datetime import date
SCHEMA='policy-signal-batch-v1'
LEGAL_MILESTONES={'introduced','passed','enacted','effective','final rule','consultation opened','consultation closed','adopted','withdrawn','lapsed','publication'}
FIELDS=('title','issuer','market','date','deadline','stage','lens','sector','issue',
        'instrument','person','obligations','riskTiers','stakeholderSummary','governmentResponse')
STAGE_ALIASES={
    'proposal':'introduced','bill introduced':'introduced','proposed':'introduced',
    'consultation':'consultation opened','public consultation':'consultation opened',
    'act passed':'passed','signed into law':'enacted','final rule amendments':'final rule',
    'in force':'effective','commenced':'effective','in effect':'effective',
    'public consultation opened':'consultation opened','consultation launched':'consultation opened',
    'published':'publication','signed':'enacted','adopted into law':'enacted',
}

def stage(value,norm):
    val=norm(value)
    return STAGE_ALIASES.get(val,val)

POLITICAL_STAGE=re.compile(r'question|answer|response|reply|debate|speech|statement|commentary|remark|testimony|position',re.I)
STAGE_WORDS=re.compile(r'consultation|call for evidence|bill|draft|proposal|proposed|introduc|pass|enact|adopt|effective|in force|commenc|final rule|guidance|guideline|advisory|investigat|enforc|penalty|sanction|fine|order|withdraw|laps|publication|publish|refer|hear|committee|amend|court|judg|ruling|decision|deadline|review|suspend|appeal|block',re.I)
SECTORS={'social media','video games','ai companions','general ai','general / other'}
LENSES={'online safety','ai'}
ACTOR_GENERIC=re.compile(r'(?:the )?(?:senate|house(?: of representatives| of commons| of lords)?|parliament|national assembly|congress|government|cabinet|committee|regulator|minister|president|prime minister|speaker|unknown|anonymous|n/a)(?:\s+(?:committee|members?|officials?|spokesperson))?',re.I)

def validate_fields(fields,agent,require,iso,norm):
    require(all(fields[k] for k in ('market','title','issuer','date','stage')),'Market, title, issuer, original date and stage required')
    require(bool(agent.get('citationLocator')),'A source passage locator is required for an AI-proposed signal')
    require(bool(STAGE_WORDS.search(fields['stage']) or POLITICAL_STAGE.search(fields['stage'])),'Unsupported action stage')
    for column,allowed in (('lens',LENSES),('sector',SECTORS)):
        raw=fields[column]
        require(not raw or all(norm(x) in allowed for x in raw.split(',')),'Unsupported '+column+' classification')
    actor=agent.get('actorName','')
    require(not actor or not ACTOR_GENERIC.fullmatch(norm(actor)),'Supply a named actor, not a chamber or generic office')
    if POLITICAL_STAGE.search(fields['stage']) or fields['stakeholderSummary']:
        require(bool(actor or fields['person']),'Political records require a named actor or linked person')
        require(bool(fields['person'] or agent.get('actorRole')),'A new named political actor requires an explicit role')
    if fields['deadline']:
        require(iso(fields['deadline']),'Invalid deadline')
        if stage(fields['stage'],norm)=='consultation opened':
            require(fields['deadline']>=fields['date'],'Open consultation deadline cannot precede the original action date')
    require(not fields['governmentResponse'] or bool(agent.get('responseURL')),'Government response requires its own public response URL')

def title_tokens(title,norm):
    # Ignore punctuation only; preserve Unicode words, digits and casefolded script.
    return ' '.join(re.findall(r'[^\W_]+',norm(title),re.UNICODE))

def possible_reprint(fields,other,norm):
    """Conservative suspicion only; never assert a duplicate from fuzzy prose."""
    if fields['market']!=other['market'] or not fields['date'] or not other['date']:return False
    if fields.get('instrument') and other.get('instrument') and fields['instrument']!=other['instrument']:return False
    if POLITICAL_STAGE.search(fields['stage']) or POLITICAL_STAGE.search(other['stage']):return False
    if stage(fields['stage'],norm)!=stage(other['stage'],norm):return False
    try:
        if abs((date.fromisoformat(fields['date'])-date.fromisoformat(other['date'])).days)>31:return False
    except ValueError:return False
    a,b=title_tokens(fields['title'],norm),title_tokens(other['title'],norm)
    if min(len(a),len(b))<24:return False
    # Numbers in titles often distinguish bill or case numbers. Do not infer equivalence.
    if set(re.findall(r'\d+',a))!=set(re.findall(r'\d+',b)):return False
    return difflib.SequenceMatcher(None,a,b,autojunk=False).ratio()>=0.88

def parse(req,idx,field,require,iso,validate,norm):
    envelope=req.get('batch')
    require(isinstance(envelope,dict) and set(envelope)=={'schema','producer','signals'},'Invalid batch envelope')
    require(envelope['schema']==SCHEMA,'Unsupported batch schema')
    producer=field(envelope,'producer',80)
    require(bool(producer),'Producer required (e.g. Helios or Hermes)')
    entries=envelope['signals']
    require(isinstance(entries,list) and 1<=len(entries)<=20,'Supply 1 to 20 signals')
    result=[]
    for entry in entries:
        require(isinstance(entry,dict) and set(entry)<={'url','citationLocator','responseURL','responseLocator','legalRef','actorName','actorRole','fields','material'},'Invalid signal shape')
        url=validate(field(entry,'url',2048))
        locator=field(entry,'citationLocator',500)
        legal=field(entry,'legalRef',180)
        response=field(entry,'responseURL',2048)
        response_locator=field(entry,'responseLocator',500)
        actor_name=field(entry,'actorName',180)
        actor_role=field(entry,'actorRole',100)
        require(not actor_name or not re.fullmatch(r'(?:the )?(?:senate|house(?: of representatives| of commons| of lords)?|parliament|national assembly|congress)',actor_name,re.I),'A general legislative chamber is not a named actor')
        require(not actor_role or (actor_name and actor_role in ('Politician','Government minister','President / prime minister','Regulator','Other public official')),'Actor role requires a named official and a supported role')
        require(not response_locator or response,'Response locator requires response URL')
        if response:response=validate(response)
        raw=entry.get('fields')
        require(isinstance(raw,dict) and set(raw)<=set(FIELDS),'Invalid review fields')
        fields={k:field(raw,k,4000 if k in ('obligations','riskTiers') else 1000 if k in ('stakeholderSummary','governmentResponse') else 500) for k in FIELDS}
        require(all(fields[k] for k in ('market','title','issuer','date','stage')),'Market, title, issuer, original date and stage required')
        require(fields['market'] in idx['markets'],'Unknown market')
        require(iso(fields['date']) and (not fields['deadline'] or iso(fields['deadline'])),'Invalid date')
        require(len((fields['obligations']+' '+fields['riskTiers']).split())<=300,'Law obligations and tiers must fit 300 words')
        require(len([x for x in fields['obligations'].splitlines() if x.strip()])<=10,'Use up to ten obligation points')
        require(all(len(fields[k].split())<=50 for k in ('stakeholderSummary','governmentResponse')),'Political summaries must fit 50 words each')
        require(not fields['governmentResponse'] or bool(response),'Government response requires its own public response URL')
        for k,group in [('instrument','laws'),('person','people')]:
            require(not fields[k] or any(a==fields[k] and c==fields['market'] for a,b,c in idx[group]),'Unknown linked '+k)
        material=entry.get('material')
        if material is not None:
            require(isinstance(material,dict) and set(material)=={'prior','dimension','before','after','priorURL'},'Invalid material change')
            material={k:field(material,k,1000 if k in ('before','after') else 2048 if k=='priorURL' else 180) for k in material}
            material['priorURL']=validate(material['priorURL'])
            require(material['dimension'] in ('stage','deadline','obligation'),'Unsupported change dimension')
            require(all(material[k] for k in ('prior','before','after')) and norm(material['before'])!=norm(material['after']),'Actual before/after change required')
            if material['dimension']=='stage':
                require(stage(material['before'],norm)!=stage(material['after'],norm)==stage(fields['stage'],norm),'Stage change must match proposed stage')
            if material['dimension']=='deadline':
                require(iso(material['before']) and iso(material['after'])==fields['deadline'] and bool(fields['deadline']),'Deadline change must match proposed deadline')
            if material['dimension']=='obligation':
                require(norm(material['after']) in norm(fields['obligations']) and bool(locator),'Obligation change text must appear in proposed obligations, with a section/article reference')
            require(bool(locator),'Material changes require a source locator')
        agent=dict(producer=producer,citationLocator=locator,responseURL=response,legalRef=legal,actorName=actor_name,actorRole=actor_role,responseLocator=response_locator,material=material)
        validate_fields(fields,agent,require,iso,norm)
        result.append(dict(url=url,fields=fields,agent=agent))
    return result

def political(row):
    a=row.get('agent',{});f=row['fields']
    return bool(a and a.get('citationLocator') and (f.get('person') or a.get('actorName'))
                and re.search(r'question|answer|response|reply|debate|speech|statement|commentary|remark|testimony|position',f.get('stage',''),re.I))

def different_actor(row,actor_id,actor_name,norm):
    if not political(row):return False
    f=row['fields']; a=row['agent']
    if actor_id and f.get('person'):return actor_id!=f['person']
    return bool(actor_name and a.get('actorName') and norm(actor_name)!=norm(a['actorName']))

def distinct_queued_statement(row,other,norm):
    if not political(row) or not political(other):return False
    if different_actor(row,other['fields'].get('person'),other['agent'].get('actorName'),norm):return True
    # The same person speaking on an explicitly different issue at a different
    # cited passage is a separate candidate, not a new copy of the whole debate.
    a,b=row['agent'],other['agent']
    return bool(norm(a['citationLocator'])!=norm(b['citationLocator'])
                and row['fields']['issue'] and other['fields']['issue']
                and norm(row['fields']['issue'])!=norm(other['fields']['issue']))

def fingerprint(row,norm,keyurl):
    f=row['fields']; a=row.get('agent',{}); m=a.get('material') or {}
    # Track normalized milestone values independent of producer, URL tracking or prose.
    # Material claims do not override exact-date/stage/deadline matches.
    legal=norm(f.get('instrument','') or a.get('legalRef',''))
    identity=(f['market'],legal,stage(f['stage'],norm),f['date'],f.get('deadline',''),f.get('person','') or norm(a.get('actorName','')))
    if not legal:identity+=(keyurl(row['url']),)
    if political(row):identity+=(norm(f.get('issue','')),norm(a.get('citationLocator','')))
    return identity+(m.get('dimension',''),norm(m.get('after','')) if m.get('dimension')=='obligation' else '')

def linked_prior(row,idx,others,keyurl,norm):
    """Check prior lineage against public archive or an already approved private record."""
    a=row.get('agent',{}); change=a.get('material')
    if not change:return None
    f=row['fields']
    old=[x for x in idx['records'] if x[0]==change['prior'] and x[1]==f['market']]
    queued=next((x for x in others if x['id']==change['prior'] and x['status']=='approved' and x['fields']['market']==f['market']),None)
    if queued:
        p=queued['fields']
        old=[[queued['id'],p['market'],u,p['title'],p['date'],p['instrument'],p['stage'],p.get('deadline','')] for u in queued['urls']]
    previous=next((r for r in old if keyurl(r[2])==keyurl(change['priorURL'])),None)
    if not previous:return None
    ref=previous[5] if len(previous)>5 else ''
    samelegal=bool(ref and ref==f['instrument']) or bool(queued and norm(queued.get('agent',{}).get('legalRef',''))==norm(a.get('legalRef','')) and a.get('legalRef'))
    if not samelegal:return None
    if previous[4] and f['date']<previous[4]:return None
    if change['dimension']=='stage' and (len(previous)<7 or stage(previous[6],norm)!=stage(change['before'],norm) or stage(f['stage'],norm)!=stage(change['after'],norm)):return None
    if change['dimension']=='deadline' and (len(previous)<8 or previous[7]!=change['before'] or f['deadline']!=change['after']):return None
    if change['dimension']=='obligation' and norm(change['after']) not in norm(f['obligations']):return None
    return previous
