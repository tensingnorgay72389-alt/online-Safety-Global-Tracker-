// Normalize authored dashboard prose while preserving official titles, identifiers,
// verbatim source quotations, URLs, source dates and the underlying audit archive.
// Usage: node scripts/normalize-editorial-data.mjs [--write]
import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'
const ROOT = path.resolve(import.meta.dirname, '..')
const write = process.argv.includes('--write')

// The dictionary is deliberately explicit. Never globally replace suffixes:
// they also occur in names, URLs, source text and unaffected English words.
const pairs = `analyse analyze
analysed analyzed
analysing analyzing
analyseable analyzable
harmonise harmonize
harmonises harmonizes
harmonised harmonized
harmonising harmonizing
harmonisation harmonization
standardise standardize
standardises standardizes
standardised standardized
standardising standardizing
standardisation standardization
authorise authorize
authorises authorizes
authorised authorized
authorising authorizing
authorisation authorization
authorisations authorizations
unauthorised unauthorized
internationalise internationalize
internationalises internationalizes
internationalised internationalized
internationalising internationalizing
internationalisation internationalization
behaviour behavior
behaviours behaviors
behavioural behavioral
behaviourally behaviorally
judgement judgment
judgements judgments
catalogue catalog
catalogues catalogs
catalogued cataloged
cataloguing cataloging
labelled labeled
labelling labeling
labellings labelings
categorise categorize
categorises categorizes
categorised categorized
categorising categorizing
categorisation categorization
categorisations categorizations
licence license
licences licenses
licence-holder license-holder
centre center
centres centers
centred centered
centring centering
minimise minimize
minimises minimizes
minimised minimized
minimising minimizing
minimisation minimization
characterise characterize
characterises characterizes
characterised characterized
characterising characterizing
characterisation characterization
monetise monetize
monetises monetizes
monetised monetized
monetising monetizing
monetisation monetization
monetisations monetizations
counsellor counselor
counsellors counselors
counselling counseling
counselled counseled
non-binding nonbinding
defence defense
defences defenses
operationalise operationalize
operationalises operationalizes
operationalised operationalized
operationalising operationalizing
operationalisation operationalization
enrol enrol
enrolment enrollment
enrolments enrollments
enrols enrolls
organisation organization
organisations organizations
organisational organizational
organise organize
organised organized
organises organizes
organising organizing
organiser organizer
organisers organizers
favour favor
favours favors
favoured favored
favourable favorable
favourably favorably
favouring favoring
personalise personalize
personalises personalizes
personalised personalized
personalising personalizing
personalisation personalization
fulfil fulfill
fulfils fulfills
fulfilment fulfillment
practise practice
practises practices
practised practiced
practising practicing
harbour harbor
harbours harbors
harboured harbored
prioritise prioritize
prioritises prioritizes
prioritised prioritized
prioritising prioritizing
prioritisation prioritization
programme program
programmes programs
recognise recognize
recognises recognizes
recognised recognized
recognising recognizing
recognition recognition
scrutinise scrutinize
scrutinises scrutinizes
scrutinised scrutinized
scrutinising scrutinizing
signalled signaled
signalling signaling
signalised signalized
towards toward
amongst among
whilst while
modelling modeling
modelled modeled
emphasise emphasize
emphasises emphasizes
emphasised emphasized
emphasising emphasizing
emphasisation emphasization
criticise criticize
criticises criticizes
criticised criticized
criticising criticizing
finalise finalize
finalises finalizes
finalised finalized
finalising finalizing
finalisation finalization
localise localize
localises localizes
localised localized
localising localizing
localisation localization
digitalise digitalize
digitalises digitalizes
digitalised digitalized
digitalising digitalizing
digitalisation digitalization
normalise normalize
normalises normalizes
normalised normalized
normalising normalizing
normalisation normalization
formalise formalize
formalises formalizes
formalised formalized
formalising formalizing
formalisation formalization
modernise modernize
modernises modernizes
modernised modernized
modernising modernizing
modernisation modernization
decentralise decentralize
decentralises decentralizes
decentralised decentralized
decentralising decentralizing
decentralisation decentralization
centralise centralize
centralises centralizes
centralised centralized
centralising centralizing
centralisation centralization
legalise legalize
legalises legalizes
legalised legalized
legalising legalizing
legalisation legalization
criminalise criminalize
criminalises criminalizes
criminalised criminalized
criminalising criminalizing
criminalisation criminalization
decriminalise decriminalize
decriminalised decriminalized
decriminalisation decriminalization
commercialise commercialize
commercialised commercialized
commercialising commercializing
commercialisation commercialization
equalisation equalization
victimisation victimization
victimising victimizing
victimised victimized
anonymise anonymize
anonymised anonymized
anonymisation anonymization
pseudonymisation pseudonymization
pseudonymised pseudonymized
specialise specialize
specialises specializes
specialised specialized
specialisation specialization
specialising specializing
summarise summarize
summarised summarized
summarises summarizes
summarising summarizing
utilise utilize
utilises utilizes
utilised utilized
utilising utilizing
utilisation utilization
mobilise mobilize
mobilisation mobilization
mobilised mobilized
realise realize
realised realized
realising realizing
realises realizes
realisation realization
incentivise incentivize
incentivises incentivizes
incentivised incentivized
incentivising incentivizing
maximise maximize
maximises maximizes
maximised maximized
maximising maximizing
maximisation maximization
optimise optimize
optimises optimizes
optimised optimized
optimising optimizing
optimisation optimization
materialise materialize
materialised materialized
materialising materializing
materialisation materialization
penalise penalize
penalised penalized
penalises penalizes
penalising penalizing
sexualise sexualize
sexualised sexualized
sexualising sexualizing
sexualisation sexualization
stabilise stabilize
stabilised stabilized
stabilisation stabilization
civilisation civilization
civilisations civilizations
popularise popularize
popularised popularized
popularisation popularization
customise customize
customised customized
customising customizing
customisation customization
synthetise synthesize
synthesise synthesize
synthesised synthesized
synthesising synthesizing
contextualise contextualize
contextualised contextualized
contextualising contextualizing
contextualisation contextualization
colour color
colours colors
coloured colored
colouring coloring
neighbour neighbor
neighbours neighbors
neighbouring neighboring
neighbourhood neighborhood
labour labor
labours labors
honour honor
honours honors
honoured honored
honourable honorable
rumour rumor
rumours rumors
rumoured rumored
humour humor
tumour tumor
travelling traveling
travelled traveled
traveller traveler
travellers travelers
cancelled canceled
cancelling canceling
cancellation cancellation
focussed focused
focussing focusing
offence offense
offences offenses
offensive offensive
ageing aging
acknowledgement acknowledgment
acknowledgements acknowledgments
grey gray
greyed grayed
manoeuvre maneuver
manoeuvres maneuvers
manoeuvring maneuvering
sceptical skeptical
scepticism skepticism
tokenisation tokenization
tokenised tokenized
digitisation digitization
digitised digitized
digitising digitizing
deputise deputize
deputised deputized
generalised generalized
generalise generalize
generalising generalizing
unrecognised unrecognized
systematised systematized
systematise systematize
publicise publicize
publicised publicized
publicising publicizing
reorganises reorganizes
reorganise reorganize
reorganised reorganized
destabilising destabilizing
destabilise destabilize
radicalisation radicalization
radicalise radicalize
radicalised radicalized
desensitisation desensitization
randomised randomized
randomise randomize
synchronisation synchronization
synchronise synchronize
professionalisation professionalization
polarisation polarization
polarised polarized
utilisation utilization
co-operated cooperated
co-operation cooperation
co-operate cooperate
co-operating cooperating`
const spell = new Map(pairs.split('\n').map(x=>x.split(' ')).filter(([a,b])=>a!==b))
spell.set('enrol','enroll')
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
const spellingPattern = new RegExp('\\b(?:'+[...spell.keys()].sort((a,b)=>b.length-a.length).map(escape).join('|')+')\\b','gi')
const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December']
const month = '(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\\.?'
const fullMonth=s=>monthNames.find(x=>x.toLowerCase().startsWith(s.slice(0,3).toLowerCase())) || s
const day='([0-3]?\\d)'
const yr='(20\\d{2}|19\\d{2})'
const D='[–—]'
const res=[]
const records=[]
const titles=new Set()
const protection = [
  // Proper institutional names, trade agreements, terms and jurisdiction-specific
  // statutory labels where a US spelling would change the official name.
  'Department of Defence','Ministry of Defence','Minister for Defence','Secretary of State for Defence',
  'Department of Labour','Ministry of Labour','Ministry of Culture, Sports and Tourism',
  'Ministry of Digital Economy and Society','Digital Economy Promotion Agency',
  'International Labour Organization','International Labour Organisation','World Health Organisation','World Health Organization',
  'Organisation for Economic Co-operation and Development','Organisation for Economic Cooperation and Development',
  'European Centre for Algorithmic Transparency','National Centre for Missing and Exploited Children',
  'National Centre for the Prevention of Online Child Sexual Exploitation',
  'National Centre for Social Research','National Cyber Security Centre','Canadian Centre for Child Protection',
  'Canadian Centre for Cyber Security','National Crime Agency','National Centre for Cyber Security',
  'Australian Classification Board','Office of Communications','Gambling Commission',
  'Office for Product Safety and Standards','Centre for Data Ethics and Innovation','Centre for Information Policy Leadership',
  'Information Commissioner’s Office','Information Commissioner\'s Office','European Data Protection Board',
  'Organisation of Islamic Cooperation','International Telecommunication Union','World Trade Organisation',
  'Consumer Protection Act','Prevention of Electronic Crimes Act','Online Safety Act',
  'Behavioural Advertising and Direct Marketing Code','Defence of India Act','Safe Harbour',
  'Children’s Online Privacy Protection Act','Children\'s Online Privacy Protection Act','Digital Services Act',
  'US–Mexico–Canada trade agreement','U.S.–Mexico–Canada Agreement'
]
for(const t of protection) titles.add(t)
const dataSource = f=>JSON.parse(fs.readFileSync(path.join(ROOT,f),'utf8'))
for (const n of dataSource('data/regulations.json').regulations) for(const k of ['name','official_title']) if(n[k])titles.add(n[k])
for (const a of dataSource('data/stakeholders.json')) for(const k of ['institution','office']) if(a[k])titles.add(a[k])
for (const a of dataSource('src/explore/reviewedHistory.json').profiles) {
  if(a.title && !/[·]|—/.test(a.title)) titles.add(a.title)
}
const containsCandidate=s=>/[–—]|--|\b(?:non-binding)\b/.test(s) || (spellingPattern.lastIndex=0,spellingPattern.test(s))
const protectedTitles=[...titles].filter(x=>x.length>4&&containsCandidate(x)).sort((a,b)=>b.length-a.length)
const exactNamePattern = new RegExp(protectedTitles.map(escape).join('|'),'g')

function matchCase(a,b) {
  if(a===a.toUpperCase())return b.toUpperCase()
  if(a[0]===a[0].toUpperCase())return b[0].toUpperCase()+b.slice(1)
  return b
}
function normalize(input, {date=true, labels=false}={}) {
  if(!input || typeof input!=='string')return input
  const saved=[]
  const protect=x=>'\uE000'+(saved.push(x)-1)+'\uE001'
  let s=input
  // Direct quotations are immutable, including quotation marks within a
  // paraphrase. Apostrophes in contractions and possession are not quotes.
  s=s.replace(/https?:\/\/[^\s<>()"”]+|“[^”]+”|"[^"\n]+"|‘[^’\n]+’|(?<![\p{L}\p{N}])'[^'\n]{2,}'(?![\p{L}\p{N}])/gu,protect)
  s=s.replace(/US–Mexico–Canada/g,'US-Mexico-Canada')
  s=s.replace(exactNamePattern,protect)
  // Preserve distinct official names of institutions/titles which contain
  // a spelling from the dictionary, but still normalize lower-case usage.
  s=s.replace(/\b(?:[A-Z][\w’'-]+\s+){0,6}(?:Centre|Centres|Organisation|Organisations|Labour|Defence|Harbour|Programme)(?:\s+(?:for|of|the|and|on|in|[A-Z][\w’'-]+)){1,6}\b/g,m=>m.split(/\s+/).length>1?protect(m):m)
  spellingPattern.lastIndex=0
  s=s.replace(spellingPattern,m=>matchCase(m,spell.get(m.toLowerCase())||m))
  // Conservative plain-language replacements. No stance, actor, legal
  // force, scope, exception, dates, deadlines or figures are generalized.
  const replacements=[
    [/\b(?:it is worth noting that|importantly, it should be noted that)\s+/gi,''],
    [/\bdelve into\b/gi,'examine'],
    [/\bunpack\b/gi,'examine'],
    [/\bunderscores?\b/gi,m=>matchCase(m,m.toLowerCase().endsWith('s')?'shows':'show')],
    [/\bunderscored\b/gi,m=>matchCase(m,'showed')],
    [/\bhighlighted the critical importance of\b/gi,'emphasized'],
    [/\bever-evolving landscape\b/gi,'current policy agenda'],
    [/\bfast-changing landscape\b/gi,'shifting rules'],
    [/\bpivotal\b/gi,m=>matchCase(m,'major')],
    [/\bwatershed\b/gi,m=>matchCase(m,'notable')],
    [/\bseismic\b/gi,m=>matchCase(m,'major')],
    [/\bgame-changing\b/gi,m=>matchCase(m,'consequential')],
    [/\bmultifaceted\b/gi,m=>matchCase(m,'multi-part')],
    [/\bholistic\b/gi,m=>matchCase(m,'broad')],
    [/\bcomprehensive framework\b/gi,m=>matchCase(m,'broad framework')],
    [/\bparamount\b/gi,m=>matchCase(m,'a top priority')],
    [/\bserves as a\b/gi,m=>matchCase(m,'acts as a')],
    [/\bsweeping\b/gi,m=>matchCase(m,'broad')],
    [/\bdraconian\b/gi,m=>matchCase(m,'strict')],
    [/\brobust\b/gi,m=>matchCase(m,'strong')],
    [/\bcompliance headaches\b/gi,m=>matchCase(m,'compliance costs')],
    [/\bmassive burden\b/gi,m=>matchCase(m,'operational cost')],
    [/\bhistoric crackdown\b/gi,m=>matchCase(m,'stricter enforcement')],
    [/\binterplay\b/gi,m=>matchCase(m,'interaction')],
    [/\bnexus\b/gi,m=>matchCase(m,'link')],
    [/\bleverages\b/gi,m=>matchCase(m,'uses')],
    [/\bleveraged\b/gi,m=>matchCase(m,'used')],
    [/\butilizes\b/gi,m=>matchCase(m,'uses')],
    [/\butilized\b/gi,m=>matchCase(m,'used')],
  ]
  for(const [r,v] of replacements)s=s.replace(r,v)
  if(date) {
    // Full dates in narrative, never structured dates. Handle shared month
    // and cross-month ranges first; retain a shared year.
    s=s.replace(new RegExp('(?<![\\dA-Za-z])'+day+'\\s*'+D+'\\s*'+day+'\\s*'+month+'(?:\\s+('+yr.slice(1,-1)+'))?\\b','g'),(m,a,b,mon,y)=>fullMonth(mon)+' '+Number(a)+' to '+Number(b)+(y?', '+y:''))
    s=s.replace(new RegExp('(?<![\\dA-Za-z])'+day+'\\s*'+month+'\\s*'+D+'\\s*'+day+'\\s*'+month+'(?:\\s+'+yr+')?\\b','g'),(m,a,m1,b,m2,y)=>fullMonth(m1)+' '+Number(a)+' to '+fullMonth(m2)+' '+Number(b)+(y?', '+y:''))
    s=s.replace(new RegExp('\\b'+month+'\\s*'+day+'\\s*'+D+'\\s*'+month+'\\s*'+day+'(?:\\s*,?\\s*'+yr+')?\\b','g'),(m,m1,a,m2,b,y)=>fullMonth(m1)+' '+Number(a)+' to '+fullMonth(m2)+' '+Number(b)+(y?', '+y:''))
    s=s.replace(new RegExp('(?<![\\dA-Za-z/.-])'+day+'(?:st|nd|rd|th)?\\s*'+month+'(?!\\s*(?:[0-3]?\\d)(?!\\d)\\b)(?:\\s+'+yr+')?\\b','g'),(m,d,mon,y)=>Number(d)>0&&Number(d)<=31?fullMonth(mon)+' '+Number(d)+(y?', '+y:''):m)
    // Already US ordered but abbreviated/full year without a comma.
    s=s.replace(new RegExp('\\b'+month+'\\s*'+day+'(?:st|nd|rd|th)?(?:\\s*,?\\s*'+yr+')?\\b','g'),(m,mon,d,y)=>Number(d)>0&&Number(d)<=31?fullMonth(mon)+' '+Number(d)+(y?', '+y:''):m)
    s=s.replace(/(?<![\w./-])((?:19|20)\d{2})-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])(?![\w./-])/g,(m,y,mo,d)=>monthNames[Number(mo)-1]+' '+Number(d)+', '+y)
  }
  // Preserve conventional compound names rather than presenting them as
  // numerical ranges. A standalone dash never survives editorial prose.
  s=s.replace(/\b(human|adult|child|rural|urban|US|U\.S\.|Mexico|Meta|NPC)–(?=[A-Za-z])/g,'$1-')
  // Parenthetical asides marked with paired em dashes.
  s=s.replace(/\s*—\s*([^—.?!]{1,100})\s*—\s*/g,' ($1) ')
  s=s.replace(/\s*[–—]\s*(?=[.,;:])/g,'')
  // En dashes connect ranges, including paragraphs, chapter letters,
  // money, dates and periods of time. Preserve legal identifiers.
  s=s.replace(/\s*–\s*/g,' to ')
  s=s.replace(/\s*—\s*/g,': ')
  s=s.replace(/\s+--\s+/g,': ')
  if(labels)s=s.replace(/\s*·\s*/g,': ')
  s=s.replace(/\(\s+/g,'(').replace(/\s+\)/g,')').replace(/\s+([,;:.!?])/g,'$1')
  s=s.replace(/\uE000(\d+)\uE001/g,(_,i)=>saved[Number(i)])
  return s
}

const tracked=new Set()
function note(file,field,old,next) {
  tracked.add(file)
  const c=records.find(r=>r.file===file) ?? (records.push({file,scanned:0,changed:0,beforeDash:0,afterDash:0,beforeSpelling:0,afterSpelling:0}),records.at(-1))
  c.scanned++; if(old!==next)c.changed++
  c.beforeDash+=(old.match(/[—–]| -- /g)||[]).length
  c.afterDash+=(next.match(/[—–]| -- /g)||[]).length
  c.beforeSpelling+=(old.match(spellingPattern)||[]).length
  c.afterSpelling+=(next.match(spellingPattern)||[]).length
  if(old!==next&&res.length<80)res.push({file,field,old,next})
  return next
}

function jsonFile(file, fields, labels=new Set(), selector=()=>true) {
  const absolute=path.join(ROOT,file)
  const d=dataSource(file)
  const before=JSON.stringify(d)
  function traverse(x,k='',ancestors=[]) {
    if(Array.isArray(x))return x.map(v=>traverse(v,k,ancestors))
    if(x&&typeof x==='object'){
      for(const [key,v] of Object.entries(x))x[key]=traverse(v,key,[...ancestors,x])
      return x
    }
    if(typeof x==='string'&&fields.has(k)&&selector(x,k,ancestors))return note(file,k,x,normalize(x,{labels:labels.has(k)}))
    return x
  }
  const next=traverse(d)
  if(write&&JSON.stringify(next)!==before)fs.writeFileSync(absolute,JSON.stringify(next,null,2)+'\n')
}
const prose=new Set(['summary','description','points','context','reason','note','evidence','requestedAction','positionRationale','issueFocus','message','scope','tierNote'])
const syntheticTitle=s=>/[·—]/.test(s)&&!titles.has(s)
jsonFile('src/explore/reviewedHistory.json',new Set([...prose,'title','stage','status']),new Set(),(s,k)=>k!=='title'||syntheticTitle(s))
jsonFile('data/regulations.json',new Set(['summary','description']))
// Weekly archive and source review queue stay verbatim; their display layer handles style.
jsonFile('data/markets.json',new Set(['assessment_note','china_sentiment_trigger']))
jsonFile('data/news_items.json',new Set(['summary','reasoning']))

jsonFile('data/service_types.json',new Set(['description']))
jsonFile('src/explore/preview.json',new Set(['summary','stage']))
jsonFile('src/explore/dateReview.json',new Set(['summary','note','reason','label']))
// References retain the publisher's title verbatim.

function tsFile(file) {
  const absolute=path.join(ROOT,file)
  const raw=fs.readFileSync(absolute,'utf8')
  const src=ts.createSourceFile(file,raw,ts.ScriptTarget.Latest,true,ts.ScriptKind.TS)
  const edits=[]
  const propKeys = new Set(['scope','tierNote','text','provision','description','note','summary','label','reason'])
  const callIndexes={p:[1,2],d:[0],review:[2,3,4]}
  function walk(n) {
    if(ts.isStringLiteral(n)||ts.isNoSubstitutionTemplateLiteral(n)){
      const p=n.parent
      let field=''
      if(ts.isPropertyAssignment(p)&&p.initializer===n&&p.name&&(ts.isIdentifier(p.name)||ts.isStringLiteral(p.name))&&propKeys.has(p.name.text))field=p.name.text
      if(ts.isCallExpression(p)&&ts.isIdentifier(p.expression)&&callIndexes[p.expression.text]?.includes(p.arguments.indexOf(n)))field=p.expression.text
      if(field){
        const next=note(file,field,n.text,normalize(n.text,{labels:field==='review'}))
        if(next!==n.text)edits.push([n.getStart(src),n.getEnd(),JSON.stringify(next)])
      }
    }
    ts.forEachChild(n,walk)
  }
  walk(src)
  if(write&&edits.length){
    let modified=raw
    for(const [a,b,v] of edits.reverse())modified=modified.slice(0,a)+v+modified.slice(b)
    fs.writeFileSync(absolute,modified)
  }
}
tsFile('src/explore/reviewedSummaries.ts')
tsFile('src/overview/assessments.ts')
tsFile('src/explore/legalReviewDispositions.ts')
console.log(JSON.stringify({write,records,examples:res.slice(0,5)},null,2))
