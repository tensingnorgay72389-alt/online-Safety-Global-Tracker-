"""Local queue commands over stdin. No network listener and no production database."""
from pathlib import Path
from datetime import date,datetime,timezone,timedelta
import sys,os,re,json,hashlib,subprocess,uuid,stat,unicodedata
from urllib.parse import urlsplit,parse_qsl
D=Path(__file__).resolve().parent
sys.path.insert(0,str(D.parents[1]/'src'))
from ts_monitor import structural_intake as intake
from transport import validate,normal,Blocked
import agent_batch

class Invalid(Exception):pass
def require(ok,msg):
    if not ok:raise Invalid(msg)
def now():return datetime.now(timezone.utc)
def norm(s):return ' '.join(unicodedata.normalize('NFKC',s).casefold().split())
def digest(text):return hashlib.sha256(norm(text).encode()).hexdigest()
def iso(v):
    try:return date.fromisoformat(v).isoformat() if re.fullmatch(r'\d{4}-\d{2}-\d{2}',v) else ''
    except ValueError:return ''
def window(v):
    if not iso(v):return 'Date unknown'
    age=(now().date()-date.fromisoformat(v)).days
    return 'Future' if age<0 else 'Historical' if age>=7 else 'Recent · date only'
def field(obj,k,n=240):
    s=obj.get(k,'')
    require(isinstance(s,str) and len(s)<=n and '\x00' not in s,'Invalid '+k)
    return s.strip()
def storage(parent):
    os.umask(0o077)
    parent.mkdir(mode=0o700,exist_ok=True)
    def secure(p,mode):
        st=p.lstat()
        require(st.st_uid==os.getuid() and not p.is_symlink() and stat.S_IMODE(st.st_mode)==mode,'Unsafe storage permissions')
    secure(parent,0o700)
    path=parent/'queue.sqlite3'
    if path.exists() or path.is_symlink():secure(path,0o600)
    db=intake.connect(path)
    secure(path,0o600)
    db.executescript("""
    CREATE TABLE IF NOT EXISTS candidates(id TEXT PRIMARY KEY, rev INTEGER NOT NULL, data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS history(id TEXT, rev INTEGER, data TEXT NOT NULL, PRIMARY KEY(id,rev));
    """)
    return db

def fetch(url):
    try:
        run=subprocess.run([sys.executable,'-B',str(D/'transport.py')],input=url,text=True,
            capture_output=True,timeout=14,env={'PATH':'/usr/bin:/bin','PYTHONNOUSERSITE':'1'})
        return json.loads(run.stdout)
    except subprocess.TimeoutExpired:return dict(status='failed',reason='Time limit exceeded')
    except Exception:return dict(status='failed',reason='Transport unavailable')
def identities(text,market):
    out=set()
    for ref in ('141000252','095261020'):
        if re.search(r'(?<!\d)'+ref+r'(?!\d)',text):out.add('JP:e-Gov:'+ref)
    if re.search('2026[-–]199(?![0-9])',text) and (market=='KR' or re.search('MOGEF|Korea|청소년',text,re.I)):out.add('KR-MOGEF-2026-199')
    if re.search(r'\b222[- ]3152\b',text):out.add('US:FTC:222-3152')
    for number in re.findall(r'\b(?:H\.?\s*R\.?\s*|hr)(\d{3,6})\b',text,re.I):
        if re.search('119th|119hr|119th-congress',text,re.I) or number=='11497' and market=='US':out.add('US:119:HR'+number)
    if re.search(r'\bC-34\b',text,re.I) and re.search('45-1|safe social media',text,re.I):out.add('CA:45-1:C-34')
    for ref in re.findall(r'\bCW/\d+/\d+/\d+\b',text,re.I):out.add('GB:'+ref.upper())
    return out
def keyurl(s):
    try:
        url=normal(s)
        p=urlsplit(url)
        # Publisher-specific document identifiers. Only recognized official hosts,
        # paths and query parameters; never collapse arbitrary numeric URLs.
        query={k.lower():v for k,v in parse_qsl(p.query)}
        m=re.fullmatch(r'/notas/(?:docFuente/)?([0-9]+)',p.path)
        if p.hostname=='sidof.segob.gob.mx' and m:
            return 'https://sidof.segob.gob.mx/notas/'+m[1]
        if p.hostname in ('dof.gob.mx','www.dof.gob.mx') and p.path=='/nota_detalle.php' and re.fullmatch(r'[0-9]+',query.get('codigo','')):
            return 'https://sidof.segob.gob.mx/notas/'+query['codigo']
        if p.hostname=='public-comment.e-gov.go.jp' and p.path in ('/servlet/Public','/pcm/detail') and query.get('classname','').upper()=='PCMMSTDETAIL' and re.fullmatch(r'[0-9]{9}',query.get('id','')):
            return 'https://public-comment.e-gov.go.jp/pcm/detail?CLASSNAME=PCMMSTDETAIL&id='+query['id']
        return url
    except (ValueError,TypeError):return ''
def suggest(data,idx):
    source=data['source']
    url=source.get('final',data['url'])
    host=urlsplit(url).hostname or ''
    text=' '.join((source.get('title',''),source.get('text',''))) if source['status']=='retrieved' else data['note']
    inferred=idx['hosts'].get(host,'')
    if not inferred:
        for suffix,code in {'.gov.uk':'GB','.gov.in':'IN','.go.jp':'JP','.go.kr':'KR','.gov':'US','.gc.ca':'CA','.parl.ca':'CA','.gov.ph':'PH','.gov.vn':'VN','.gov.pk':'PK','.gov.la':'LA','.gov.kh':'KH','.gob.mx':'MX','.gov.br':'BR','.gov.ae':'AE','.gov.sa':'SA','.europa.eu':'EU'}.items():
            if host.endswith(suffix):inferred=code;break
    market=data['submittedMarket'] or inferred
    games=intake.classify(text,official_action=True)
    sectors=[k for k,v in intake.PATTERNS.items() if re.search(v,text,re.I)]
    if games and 'video games' not in sectors:sectors.append('video games')
    lenses=[]
    if 'general AI' in sectors:lenses.append('AI')
    if any(x in sectors for x in ('social media','AI companions','video games')) or re.search('online safety|child safety',text,re.I):lenses.append('Online safety')
    stages=[name for name,expr in [('Consultation',r'public consultation|request for comment|call for evidence'),('Proposal',r'\bbill\b|draft law|proposed rule'),('Guidance',r'guidelines|guidance|advisory'),('Investigation',r'opened an investigation|investigation into'),('Final rule',r'\bfinal rule\b')] if re.search(expr,text,re.I)]
    if source.get('actionLabel'):stages=[source['actionLabel']]
    if 'Online safety' not in lenses and re.search(r"children.s online privacy|\bCOPPA\b|online harm",text,re.I):
        lenses.append('Online safety')
    issue_terms=[label for label,rx in [
        ('child privacy',r"children.s online privacy|\bCOPPA\b|child privacy"),
        ('age assurance',r"age (?:assurance|verification|estimation)"),
        ('parental consent',r"parental consent"),
        ('intermediary duties',r"intermediary liability|intermediary duties"),
        ('AI transparency',r"AI transparency|synthetic content disclosure"),
    ] if re.search(rx,text,re.I)]
    ds=iso(source.get('dateHint',''))
    normalized=norm(text)
    links={}
    for group in ('laws','people'):
        hits=[]
        for code,name,place in idx[group]:
            if market and place!=market:continue
            if len(name)>6 and norm(name) in normalized:hits.append([code,name])
        links[group]=hits[:6]
    fields=dict(title=source.get('title',''),issuer=source.get('publisher',''),market=market,date=ds,
        stage=stages[0] if len(stages)==1 else '',lens=', '.join(lenses),sector=', '.join(sectors),issue=', '.join(dict.fromkeys(games+issue_terms))[:500],
        instrument='',person='',deadline='',obligations='',riskTiers='',stakeholderSummary='',governmentResponse='')
    return dict(fields=fields,citation=url,basis='Page metadata and text' if source['status']=='retrieved' else 'Private submission only',
        confidence='Unverified · exact text matches and keyword suggestions',marketHint=inferred,
        dateBasis=source.get('dateSource','No dated metadata'),stages=stages,links=links,highPriority=bool(games))
def identify(data,idx,others):
    f=data['fields'];source=data['source']
    text=' '.join([data['url'],source.get('final',''),source.get('title',''),data['note'],f['title']])
    keys=identities(text,f['market'])
    agent=data.get('agent',{})
    if agent.get('legalRef'):keys.add(norm(agent['legalRef']))
    urls={keyurl(x) for x in (data['url'],source.get('final',''))}-{''}
    matches={}
    def match(k,v):matches.setdefault(k,v)
    for key in keys:
        if key in idx['alerts']:match(key,'Previously alerted')
    for prior,links in idx['alertURLs'].items():
        if norm(prior) in keys or urls & {keyurl(x) for x in links}:match(prior,'Previously alerted')
    for ref,m,link,title,day,*legal in idx['records']:
        if m==f['market'] and len(legal)>=6 and agent_batch.political(data):
            actor,actor_name,kind=legal[3:6]
            if agent_batch.different_actor(data,actor,actor_name,norm) or (not actor and kind in ('Legislation','Consultation','Guidance','Enforcement')):
                continue
        if legal and f['instrument'] and f['date'] and [f['instrument'],agent_batch.stage(f['stage'],norm)]==[legal[0],agent_batch.stage(legal[1],norm)] and day==f['date']:
            match(ref,'Existing legal milestone')
        if agent and legal and f['instrument'] and legal[0]==f['instrument'] and agent_batch.stage(f['stage'],norm)==agent_batch.stage(legal[1],norm) and agent_batch.stage(f['stage'],norm) in agent_batch.LEGAL_MILESTONES and (len(legal)<3 or legal[2]==f['deadline'] or not f['deadline']):
            match(ref,'Existing legal stage; verify a material revision')
        if link and keyurl(link) in urls:match(ref,'Existing source URL')
        elif keys and keys & identities(title+' '+link,m):match(ref,'Existing docket')
        elif m==f['market'] and agent.get('legalRef') and norm(agent['legalRef']) in {norm(ref),norm(legal[0]) if legal else ''}:match(ref,'Existing legal identity')
        elif m==f['market'] and len(title)>10 and norm(title)==norm(f['title']):match(ref,'Existing title')
        elif agent and len(legal)>1 and agent_batch.possible_reprint(f,dict(market=m,title=title,date=day,instrument=legal[0],stage=legal[1]),norm):match(ref,'Possible reprint · check distinct action')
    for r in others:
        if r['id']==data['id']:continue
        if agent_batch.distinct_queued_statement(data,r,norm):continue
        if urls & set(r['urls']):match(r['id'],'Queued URL')
        if keys & set(r['keys']) and f['market']==r['fields']['market']:match(r['id'],'Queued docket')
        if source.get('digest') and source['digest']==r['source'].get('digest'):match(r['id'],'Identical document')
        if data['note'] and norm(data['note'])==norm(r['note']) and f['market']==r['fields']['market']:match(r['id'],'Identical note')
        if f['instrument'] and f['date'] and all(f[k]==r['fields'][k] for k in ('instrument','date','stage')):match(r['id'],'Same legal milestone')
        if agent and f['instrument'] and f['instrument']==r['fields']['instrument'] and agent_batch.stage(f['stage'],norm)==agent_batch.stage(r['fields']['stage'],norm) and agent_batch.stage(f['stage'],norm) in agent_batch.LEGAL_MILESTONES and (not f['deadline'] or f['deadline']==r['fields']['deadline']):match(r['id'],'Same legal stage; verify a material revision')
        if agent and r.get('agent') and agent_batch.fingerprint(data,norm,keyurl)==agent_batch.fingerprint(r,norm,keyurl):match(r['id'],'Same proposed milestone')
        if agent and agent_batch.possible_reprint(f,r['fields'],norm):match(r['id'],'Possible reprint · check distinct action')
    data.pop('lineage',None)
    material=agent.get('material')
    if material:
        prior=agent_batch.linked_prior(data,idx,others,keyurl,norm)
        if not prior:match(material['prior'],'Material change requires a matching prior record, identity and value')
        else:
            # Only known same-instrument lineage can be reclassified. Never suppress a
            # second record documenting the exact proposed milestone.
            data['lineage']=dict(prior=prior[0],dimension=material['dimension'],before=material['before'],after=material['after'])
            for ref in list(matches):
                if ref==prior[0]:matches.pop(ref);continue
                refs=[p for p in idx['records'] if p[0]==ref and p[1]==f['market']]
                if not refs or not f['instrument'] or any(len(p)<7 or p[5]!=f['instrument'] for p in refs):continue
                if material['dimension']=='stage' and all(agent_batch.stage(p[6],norm)!=agent_batch.stage(f['stage'],norm) for p in refs):matches.pop(ref)
                elif material['dimension']=='deadline' and all(len(p)>7 and p[7]!=f['deadline'] for p in refs):matches.pop(ref)
            # An alert alias may name the predecessor; remove only when its URL explicitly agrees.
            for alias,links in idx['alertURLs'].items():
                if alias in matches and keyurl(material['priorURL']) in {keyurl(x) for x in links}:matches.pop(alias)
    data.update(keys=sorted(keys),urls=sorted(urls),matches=matches,noteHash=digest(data['note']) if data['note'] else '')
def save(db,row,rev):
    row['revision']=rev+1
    row['updated']=now().isoformat()
    payload=json.dumps(row,ensure_ascii=False)
    with db:
        if rev:
            require(db.execute('UPDATE candidates SET rev=?,data=? WHERE id=? AND rev=?',(rev+1,payload,row['id'],rev)).rowcount==1,'Record changed. Reload the queue.')
        else:db.execute('INSERT INTO candidates VALUES(?,?,?)',(row['id'],1,payload))
        db.execute('UPDATE leads SET disposition=? WHERE id=?',('private manual · '+row['status'],row['lead']))
        db.execute('INSERT INTO history VALUES(?,?,?)',(row['id'],rev+1,payload))
    return row
def staged_event(row):
    f=row['fields']
    src=row['source']
    terms=agent_batch.stage(f['stage'],norm)
    kind=next((k for k,rx in [('Consultation','consultation|call for evidence'),('Legislation','legislation|bill|passed|final rule|enact|introduc|effective|adopt|withdraw|lapse|publication|proposal|amend|refer'),('Guidance','guidance|advisory'),('Enforcement','enforcement|investigation|penalty|sanction|fine|blocking order'),('Statement','statement|speech|question|reply|answer|debate|testimony|commentary') ] if re.search(rx,terms)),'Review')
    if agent_batch.political(row):
        kind='Response' if re.search(r'answer|response|reply',terms) else 'Question' if 'question' in terms else 'Statement'
    sectors={'social media':'Social media','video games':'Video games','ai companions':'AI companions','general ai':'General / other','general / other':'General / other'}
    selected=sorted({sectors[x.strip()] for x in norm(f['sector']).split(',') if x.strip() in sectors})
    return dict(id='manual-'+row['id'],market=f['market'],date=f['date'],deadline=f['deadline'],observed=row['observed'],
        source=normal(src['final']),url=src['final'],title=f['title'],issuer=f['issuer'],topic=f['issue'],stage=f['stage'],
        kind=kind,lens=f['lens'],instrument=f['instrument'],related_actor=f['person'],actor_name=row.get('agent',{}).get('actorName',''),actor_role=row.get('agent',{}).get('actorRole',''),stance='',sectors=selected,
        obligations=f.get('obligations',''),risk_tiers=f.get('riskTiers',''),stakeholder_summary=f.get('stakeholderSummary',''),government_response=f.get('governmentResponse',''),version=src['digest'],origin='Agent proposal · local approval only' if row.get('agent') else 'Manual · local approval only',priority='Video games' in selected,alert=False,publish=False)

def process(db,req,idx,retrieve=fetch):
    action=req.get('action')
    rows=[json.loads(x[0]) for x in db.execute('SELECT data FROM candidates ORDER BY rowid DESC')]
    if action=='list':
        return [dict(id=x['id'],status=x['status'],title=x['fields']['title'] or x['url'] or 'Private note',market=x['fields']['market'],revision=x['revision']) for x in rows]
    if action=='import_batch':
        # Validate the full envelope before mutating the queue. Imported text is never
        # trusted as retrieved evidence; no network access or model call occurs here.
        proposals=agent_batch.parse(req,idx,field,require,iso,validate,norm)
        receipts=[]
        for proposal in proposals:
            f=proposal['fields']
            row=dict(id=uuid.uuid4().hex,revision=0,created=now().isoformat(),observed=now().isoformat(),
                     alert=False,publish=False,note='',submittedMarket=f['market'],**proposal)
            row['source']=dict(status='proposed',reason='Agent supplied a public URL and unverified fields. Retrieve the primary source before approval.')
            row['suggestion']=suggest(row,idx)
            row['suggestion']['fields']=dict(f)
            row['suggestion']['basis']='Unverified agent proposal'
            row['suggestion']['confidence']='Not evidence; check the cited source'
            row['suggestion']['highPriority']=bool(intake.classify(' '.join(f.values()),official_action=True)) or 'video games' in norm(f['sector'])
            identify(row,idx,rows)
            # Avoid generating a new row for an unchanged re-submission. Preserve
            # duplicate reports against a public archive as receipts rather than copies.
            exact=next((r for r in rows if (r.get('agent') and agent_batch.fingerprint(row,norm,keyurl)==agent_batch.fingerprint(r,norm,keyurl))
                or (not row['agent'].get('material') and keyurl(row['url']) in r['urls'] and any(x==r['id'] for x in row['matches']))),None)
            if exact:
                receipts.append(dict(id=exact['id'],title=f['title'],disposition='reused',matches={exact['id']:'Already queued'}))
                continue
            if row['matches'] and not row['agent'].get('material') and all(not reason.startswith('Possible reprint') for reason in row['matches'].values()):
                receipts.append(dict(id=None,title=f['title'],disposition='duplicate',matches=row['matches']))
                continue
            row['status']='duplicate' if row['matches'] else 'pending'
            row['window']=window(f['date'])
            row['document']=intake.manual(db,f['market'],row['url'],'')
            row['queuedMarket']=f['market']
            row['lead']=intake.identity(row['document'],'')
            row=save(db,row,0)
            rows.insert(0,row)
            receipts.append(dict(id=row['id'],title=f['title'],disposition=row['status'],matches=row['matches'],lineage=row.get('lineage')))
        return dict(schema=agent_batch.SCHEMA,receipts=receipts,publish=False,alert=False)
    market=field(req,'market',12)
    require(not market or market in idx['markets'],'Unknown market')
    row=None
    if action!='add':
        row=next((r for r in rows if r['id']==req.get('id')),None)
        require(row,'Candidate not found')
        if action=='get':
            row['window']=window(row['fields']['date'])
            return row
        require(req.get('revision')==row['revision'],'Record changed. Reload the queue.')
        if action=='export':
            require(row['status']=='approved','Only approved records can be exported')
            return dict(schema='local-staged-signal-v1',event=staged_event(row), provenance=({'producer':row['agent']['producer'],'legalRef':row['agent']['legalRef'],'citationLocator':row['agent']['citationLocator'],'responseURL':row['agent']['responseURL'],'responseLocator':row['agent'].get('responseLocator',''),'actorName':row['agent'].get('actorName',''),'actorRole':row['agent'].get('actorRole',''),'material':row['agent']['material'],'relatedEvidence':{k:{'url':v.get('final',''),'digest':v.get('digest',''),'observed':v.get('observed','')} for k,v in row.get('relatedEvidence',{}).items() if v.get('status')=='retrieved'}} if row.get('agent') else None),id=row['id'],fields=row['fields'],citation=row['source']['final'],observed=row['observed'],
                        reviewed=row['updated'],digest=row['source']['digest'],keys=row['keys'],revision=row['revision'],publish=False,alert=False)
        if action=='reject':
            require(row['status'] not in ('rejected','approved'),'Closed record')
            row['status']='rejected'
            return save(db,row,row['revision'])
        require(row['status'] not in ('approved','rejected'),'Closed record')
    if action in ('retrieve_prior','retrieve_response'):
        require(row.get('agent'),'Related retrieval requires an agent proposal')
        relation='prior' if action=='retrieve_prior' else 'response'
        a=row['agent']
        url=(a.get('material') or {}).get('priorURL') if relation=='prior' else a.get('responseURL')
        require(bool(url),'No related source specified')
        checked=retrieve(validate(url))
        row.setdefault('relatedEvidence',{})[relation]=dict(checked,requested=url,observed=now().isoformat())
        return save(db,row,row['revision'])
    if action in ('add','retry'):
        raw=field(req,'url',2048)
        url=validate(raw) if raw else ''
        note=field(req,'note',5000) if action=='add' else row['note']
        if row:
            require(row['source']['status']!='suppressed','Previous notification preserved')
            market=row['fields']['market']
        require(url or note,'Supply a public URL or a note')
        require(action!='retry' or url,'Supply a source URL')
        if action=='add':
            for x in rows:
                if (url and keyurl(url) in x['urls']) or (note and norm(note)==norm(x['note']) and market==x['submittedMarket']):
                    return dict(**x,reused=True)
        if not row:row=dict(id=uuid.uuid4().hex,revision=0,created=now().isoformat(),alert=False,publish=False)
        row.update(url=url,note=note,submittedMarket=market,observed=now().isoformat())
        known=identities(url+' '+note,market)&set(idx['alerts'])
        if not known and url:known={k for k,v in idx['alertURLs'].items() if keyurl(url) in [keyurl(x) for x in v]}
        if known and not row.get('agent'):
            row['source']=dict(status='suppressed',reason='Previously alerted. No new retrieval.')
        else:row['source']=retrieve(url) if url else dict(status='note')
        row['suggestion']=suggest(row,idx)
        if row.get('agent') and row['source']['status']=='retrieved':
            hint=iso(row['source'].get('dateHint',''))
            if hint and hint!=row['fields']['date']:
                row['suggestion']['dateBasis']+=' · publication metadata differs from claimed action date; inspect source passage'
        if not row.get('agent'):row['fields']=dict(row['suggestion']['fields'])
        identify(row,idx,rows)
        if not row.get('agent'):
            for k in known:row['matches'][k]='Previously alerted'
        row['status']='duplicate' if row['matches'] else 'pending'

    elif action in ('edit','approve'):
        fields=req.get('fields')
        require(isinstance(fields,dict),'Missing review fields')
        f={k:field(fields,k,4000 if k in ('obligations','riskTiers') else 1000 if k in ('stakeholderSummary','governmentResponse') else 500) for k in set(row['fields'])|{'obligations','riskTiers','stakeholderSummary','governmentResponse'}}
        require(len((f['obligations']+' '+f['riskTiers']).split())<=300,'Law obligations and tiers must fit 300 words')
        require(len([x for x in f['obligations'].splitlines() if x.strip()])<=10,'Use up to ten obligation points')
        for k in ('stakeholderSummary','governmentResponse'):
            require(len(f[k].split())<=50,'Political summaries must fit 50 words each')
        for k in ('date','deadline'):require(not f[k] or iso(f[k]),'Invalid date')
        require(not f['market'] or f['market'] in idx['markets'],'Unknown market')
        for k,group in [('instrument','laws'),('person','people')]:
            require(not f[k] or any(a==f[k] and c==f['market'] for a,b,c in idx[group]),'Check linked '+k)
        if row.get('agent'):
            agent_batch.validate_fields(f,row['agent'],require,iso,norm)
        row['fields']=f
        identify(row,idx,rows)
        if row['source']['status']=='suppressed':raise Invalid('Prior notification preserved')
        row['status']='duplicate' if row['matches'] else 'review'
        if action=='approve':
            require(not row['matches'],'Resolve duplicate before approval')
            require(row['source']['status']=='retrieved' and req.get('verified') is True,'Check a primary source before approval')
            require(all(f[k] for k in ('market','title','issuer','date','stage')),'Title, market, issuer, original date and stage required')
            if row.get('agent'):
                require(not row['agent'].get('material') or (row.get('lineage') and req.get('materialVerified') is True and row.get('relatedEvidence',{}).get('prior',{}).get('status')=='retrieved'),'Retrieve and verify the prior evidence and material change')
                require(not f['governmentResponse'] or (row['agent']['responseURL'] and req.get('responseVerified') is True and row.get('relatedEvidence',{}).get('response',{}).get('status')=='retrieved'),'Retrieve and check the separate government response source')
            row['status']='approved'
    else:raise Invalid('Unknown operation')
    row['window']=window(row['fields']['date'])
    place=row['fields']['market'] or 'unknown'
    if action in ('add','retry') or row.get('queuedMarket')!=place:
        row['document']=intake.manual(db,place,row['url'],row['note'])
        row['queuedMarket']=place
        row['lead']=intake.identity(row['document'],' '.join(row['note'].split()))
    return save(db,row,row['revision'])

if __name__=='__main__':
    try:
        payload=json.load(sys.stdin)
        root=D.parents[1]/'.private-intake'
        if sys.argv[1:]==['--test']:
            import fixtures
            fetch=fixtures.retrieve
            root=Path(os.environ['INTAKE_TMP'])
        result=process(storage(root),payload['req'],payload['index'],fetch)
        print(json.dumps({'ok':True,'result':result}))
    except (Invalid,Blocked) as e:print(json.dumps({'ok':False,'error':str(e)}))
    except Exception as e:print(json.dumps({'ok':False,'error':'Local operation failed · '+type(e).__name__}))
