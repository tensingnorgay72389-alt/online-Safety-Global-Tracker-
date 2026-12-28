// Display-only editorial normalization. The evidence model and source-quality
// audit retain the original text. Do not remove legal status, date uncertainty,
// scope limitations, proposed duties or attribution from published summaries.
const editorialQualifier = /^(?:historical (?:review(?:ed)?(?: candidate)?|preview|candidate)|candidate(?: profile)?|source[- ]reviewed|primary[- ]source review|version[- ]specific review|full mirrored transcript|actual (?:transcript|answer|body|sitting)|verbatim Diet record|official (?:indexed (?:session )?summary|account)|indexed(?: official (?:session )?(?:summary|archive))?|original receiving stamp verified)$/i

export function displayStage(value: string) {
  return displayProse(value.split(/\s*·\s*/).filter(part => !editorialQualifier.test(part.trim()))
    .join(' · ')
    .replace(/^(?:Actual|Source-reviewed)\s+(\w)/i, (_,a)=>a.toUpperCase())
    .replace(/^(?:Historical (?:reviewed )?)?candidate\s*·?\s*/i, '')
    .replace(/(?: · |; )(?:consolidation|amended text|draft) reviewed(?=;|$)/gi,'')
    .replace(/\bdraft reviewed(?=;)/gi,'draft text available')
    .replace('not enacted on reviewed evidence','not enacted')
    .replace('date requires review','date unconfirmed')
    .replace(/\s*\((?:indexed official (?:archive|report))\)/gi, '')
    .replace(/^Historical consultation invitation/i, 'Consultation invitation')
    .replace(/^Historical consultation opened/i, 'Consultation opened')
    .replace(/^Historical consultation closed/i, 'Consultation closed')
    .trim())
}

const processSentence = /^(?:Provisional key\.?|Cross-link once\.?|Retain all original milestones\.?|The original archived .* remains unchanged\.?|Replace under-review label only after review\.?|Hold MS-[\w-]+ for case review\.?|Review the amendment schedule separately\.?|Actual public \d+-page draft \(native text; opening graphic pages need OCR review\)|Official full gazette text layer, reviewed relevant provisions\.?|Historical review\s*·\s*see source documents\.?|(?:Baseline review|Source-reviewed public instrument|Historical review|Review)\s*·.*|Original .* (?:reviewed|retrieved|recovered)\.?|Full official .* (?:reviewed|retrieved|recovered)\.?|(?:No |Further )?provision[- ]level review (?:needed|required)\.?|No individual enforcement assessment\.?)$/i

// A careful sentence-level filter. The matched phrases are editorial commands,
// provenance or review mechanics, rather than factual policy propositions. In
// mixed sentences leave the source content intact unless a semicolon separates
// a standalone process remark; never split section references ("Art.", "No.").
export function displayPolicyText(value: string | undefined | null): string {
  if (!value) return ''
  return displayProse(value.replace(/\u00ad/g, '')
    .split(/(?<=[.!?])\s+(?=[A-Z“‘])|;\s+(?=(?:Cross-link once|Retain all original milestones|Hold MS-|No (?:new|binding|enactment|final|standalone|individual|specific)|(?:Current|Later) .* (?:unverified|unresolved))\b)/)
    .filter(part => !processSentence.test(part.trim()))
    .join(' ')
    .replace(/\b(?:Historical review|Historical preview|Historical candidate|Primary-source review|Source-reviewed)\s*·\s*/gi, '')
    .replace(/\b(?:full official draft has been independently reviewed|The original archived consultation event remains unchanged)\.?\s*/gi, '')
    .trim())
}

export function displayObligationLabel(label: string, hasPoints: boolean): string {
  if (/not reviewed|Initial provision review|Selected reviewed provisions/i.test(label))
    return hasPoints ? 'Selected provisions' : 'Obligations not established'
  return displayStage(label) || (hasPoints ? 'Key obligations / provisions' : 'Obligations not established')
}

export function displayVersionNote(note: string): string {
  if (/^Instrument profile summary/i.test(note))
    return 'Instrument summary; historical applicability depends on the version in force.'
  if (/^These points are specific to the reviewed version/i.test(note))
    return 'Provisions specific to this version or amendment.'
  if (/^No source-reviewed provision summary linked to this card/i.test(note))
    return 'Binding obligations not established.'
  if (/^No binding provision summary asserted/i.test(note)) return ''
  return displayPolicyText(note)
    .replace('reviewed future amendment', 'future amendment')
    .replace('reviewed instrument or existing provisions', 'instrument’s existing provisions')
    .replace('Amendment-specific changes require separate review.', 'Amendment-specific changes are not established.')
}

export function displayTierNote(note: string): string {
  return displayPolicyText(note)
    .replace('Risk tiers and full applicability have not been separately reviewed.', 'Risk tiers and full applicability are not established.')
    .replace('Risk-tier coverage requires further review.', 'Risk tiers are not established.')
}

export function formatUSDate(value: string | null | undefined): string {
  if (!value) return ''
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  const dt = new Date(value + 'T00:00:00Z')
  return Number.isNaN(dt.getTime()) ? value : dt.toLocaleDateString('en-US', {
    month:'long', day:'numeric', year:'numeric', timeZone:'UTC',
  })
}
const usSpellings: Record<string,string> = {
  'analyse': 'analyze',
  'analysed': 'analyzed',
  'analysing': 'analyzing',
  'analyseable': 'analyzable',
  'harmonise': 'harmonize',
  'harmonises': 'harmonizes',
  'harmonised': 'harmonized',
  'harmonising': 'harmonizing',
  'harmonisation': 'harmonization',
  'standardise': 'standardize',
  'standardises': 'standardizes',
  'standardised': 'standardized',
  'standardising': 'standardizing',
  'standardisation': 'standardization',
  'authorise': 'authorize',
  'authorises': 'authorizes',
  'authorised': 'authorized',
  'authorising': 'authorizing',
  'authorisation': 'authorization',
  'authorisations': 'authorizations',
  'unauthorised': 'unauthorized',
  'internationalise': 'internationalize',
  'internationalises': 'internationalizes',
  'internationalised': 'internationalized',
  'internationalising': 'internationalizing',
  'internationalisation': 'internationalization',
  'behaviour': 'behavior',
  'behaviours': 'behaviors',
  'behavioural': 'behavioral',
  'behaviourally': 'behaviorally',
  'judgement': 'judgment',
  'judgements': 'judgments',
  'catalogue': 'catalog',
  'catalogues': 'catalogs',
  'catalogued': 'cataloged',
  'cataloguing': 'cataloging',
  'labelled': 'labeled',
  'labelling': 'labeling',
  'labellings': 'labelings',
  'categorise': 'categorize',
  'categorises': 'categorizes',
  'categorised': 'categorized',
  'categorising': 'categorizing',
  'categorisation': 'categorization',
  'categorisations': 'categorizations',
  'licence': 'license',
  'licences': 'licenses',
  'licence-holder': 'license-holder',
  'centre': 'center',
  'centres': 'centers',
  'centred': 'centered',
  'centring': 'centering',
  'minimise': 'minimize',
  'minimises': 'minimizes',
  'minimised': 'minimized',
  'minimising': 'minimizing',
  'minimisation': 'minimization',
  'characterise': 'characterize',
  'characterises': 'characterizes',
  'characterised': 'characterized',
  'characterising': 'characterizing',
  'characterisation': 'characterization',
  'monetise': 'monetize',
  'monetises': 'monetizes',
  'monetised': 'monetized',
  'monetising': 'monetizing',
  'monetisation': 'monetization',
  'monetisations': 'monetizations',
  'counsellor': 'counselor',
  'counsellors': 'counselors',
  'counselling': 'counseling',
  'counselled': 'counseled',
  'non-binding': 'nonbinding',
  'defence': 'defense',
  'defences': 'defenses',
  'operationalise': 'operationalize',
  'operationalises': 'operationalizes',
  'operationalised': 'operationalized',
  'operationalising': 'operationalizing',
  'operationalisation': 'operationalization',
  'enrol': 'enroll',
  'enrolment': 'enrollment',
  'enrolments': 'enrollments',
  'enrols': 'enrolls',
  'organisation': 'organization',
  'organisations': 'organizations',
  'organisational': 'organizational',
  'organise': 'organize',
  'organised': 'organized',
  'organises': 'organizes',
  'organising': 'organizing',
  'organiser': 'organizer',
  'organisers': 'organizers',
  'favour': 'favor',
  'favours': 'favors',
  'favoured': 'favored',
  'favourable': 'favorable',
  'favourably': 'favorably',
  'favouring': 'favoring',
  'personalise': 'personalize',
  'personalises': 'personalizes',
  'personalised': 'personalized',
  'personalising': 'personalizing',
  'personalisation': 'personalization',
  'fulfil': 'fulfill',
  'fulfils': 'fulfills',
  'fulfilment': 'fulfillment',
  'practise': 'practice',
  'practises': 'practices',
  'practised': 'practiced',
  'practising': 'practicing',
  'harbour': 'harbor',
  'harbours': 'harbors',
  'harboured': 'harbored',
  'prioritise': 'prioritize',
  'prioritises': 'prioritizes',
  'prioritised': 'prioritized',
  'prioritising': 'prioritizing',
  'prioritisation': 'prioritization',
  'programme': 'program',
  'programmes': 'programs',
  'recognise': 'recognize',
  'recognises': 'recognizes',
  'recognised': 'recognized',
  'recognising': 'recognizing',
  'recognition': 'recognition',
  'scrutinise': 'scrutinize',
  'scrutinises': 'scrutinizes',
  'scrutinised': 'scrutinized',
  'scrutinising': 'scrutinizing',
  'signalled': 'signaled',
  'signalling': 'signaling',
  'signalised': 'signalized',
  'towards': 'toward',
  'amongst': 'among',
  'whilst': 'while',
  'modelling': 'modeling',
  'modelled': 'modeled',
  'emphasise': 'emphasize',
  'emphasises': 'emphasizes',
  'emphasised': 'emphasized',
  'emphasising': 'emphasizing',
  'emphasisation': 'emphasization',
  'criticise': 'criticize',
  'criticises': 'criticizes',
  'criticised': 'criticized',
  'criticising': 'criticizing',
  'finalise': 'finalize',
  'finalises': 'finalizes',
  'finalised': 'finalized',
  'finalising': 'finalizing',
  'finalisation': 'finalization',
  'localise': 'localize',
  'localises': 'localizes',
  'localised': 'localized',
  'localising': 'localizing',
  'localisation': 'localization',
  'digitalise': 'digitalize',
  'digitalises': 'digitalizes',
  'digitalised': 'digitalized',
  'digitalising': 'digitalizing',
  'digitalisation': 'digitalization',
  'normalise': 'normalize',
  'normalises': 'normalizes',
  'normalised': 'normalized',
  'normalising': 'normalizing',
  'normalisation': 'normalization',
  'formalise': 'formalize',
  'formalises': 'formalizes',
  'formalised': 'formalized',
  'formalising': 'formalizing',
  'formalisation': 'formalization',
  'modernise': 'modernize',
  'modernises': 'modernizes',
  'modernised': 'modernized',
  'modernising': 'modernizing',
  'modernisation': 'modernization',
  'decentralise': 'decentralize',
  'decentralises': 'decentralizes',
  'decentralised': 'decentralized',
  'decentralising': 'decentralizing',
  'decentralisation': 'decentralization',
  'centralise': 'centralize',
  'centralises': 'centralizes',
  'centralised': 'centralized',
  'centralising': 'centralizing',
  'centralisation': 'centralization',
  'legalise': 'legalize',
  'legalises': 'legalizes',
  'legalised': 'legalized',
  'legalising': 'legalizing',
  'legalisation': 'legalization',
  'criminalise': 'criminalize',
  'criminalises': 'criminalizes',
  'criminalised': 'criminalized',
  'criminalising': 'criminalizing',
  'criminalisation': 'criminalization',
  'decriminalise': 'decriminalize',
  'decriminalised': 'decriminalized',
  'decriminalisation': 'decriminalization',
  'commercialise': 'commercialize',
  'commercialised': 'commercialized',
  'commercialising': 'commercializing',
  'commercialisation': 'commercialization',
  'equalisation': 'equalization',
  'victimisation': 'victimization',
  'victimising': 'victimizing',
  'victimised': 'victimized',
  'anonymise': 'anonymize',
  'anonymised': 'anonymized',
  'anonymisation': 'anonymization',
  'pseudonymisation': 'pseudonymization',
  'pseudonymised': 'pseudonymized',
  'specialise': 'specialize',
  'specialises': 'specializes',
  'specialised': 'specialized',
  'specialisation': 'specialization',
  'specialising': 'specializing',
  'summarise': 'summarize',
  'summarised': 'summarized',
  'summarises': 'summarizes',
  'summarising': 'summarizing',
  'utilise': 'utilize',
  'utilises': 'utilizes',
  'utilised': 'utilized',
  'utilising': 'utilizing',
  'utilisation': 'utilization',
  'mobilise': 'mobilize',
  'mobilisation': 'mobilization',
  'mobilised': 'mobilized',
  'realise': 'realize',
  'realised': 'realized',
  'realising': 'realizing',
  'realises': 'realizes',
  'realisation': 'realization',
  'incentivise': 'incentivize',
  'incentivises': 'incentivizes',
  'incentivised': 'incentivized',
  'incentivising': 'incentivizing',
  'maximise': 'maximize',
  'maximises': 'maximizes',
  'maximised': 'maximized',
  'maximising': 'maximizing',
  'maximisation': 'maximization',
  'optimise': 'optimize',
  'optimises': 'optimizes',
  'optimised': 'optimized',
  'optimising': 'optimizing',
  'optimisation': 'optimization',
  'materialise': 'materialize',
  'materialised': 'materialized',
  'materialising': 'materializing',
  'materialisation': 'materialization',
  'penalise': 'penalize',
  'penalised': 'penalized',
  'penalises': 'penalizes',
  'penalising': 'penalizing',
  'sexualise': 'sexualize',
  'sexualised': 'sexualized',
  'sexualising': 'sexualizing',
  'sexualisation': 'sexualization',
  'stabilise': 'stabilize',
  'stabilised': 'stabilized',
  'stabilisation': 'stabilization',
  'civilisation': 'civilization',
  'civilisations': 'civilizations',
  'popularise': 'popularize',
  'popularised': 'popularized',
  'popularisation': 'popularization',
  'customise': 'customize',
  'customised': 'customized',
  'customising': 'customizing',
  'customisation': 'customization',
  'synthetise': 'synthesize',
  'synthesise': 'synthesize',
  'synthesised': 'synthesized',
  'synthesising': 'synthesizing',
  'contextualise': 'contextualize',
  'contextualised': 'contextualized',
  'contextualising': 'contextualizing',
  'contextualisation': 'contextualization',
  'colour': 'color',
  'colours': 'colors',
  'coloured': 'colored',
  'colouring': 'coloring',
  'neighbour': 'neighbor',
  'neighbours': 'neighbors',
  'neighbouring': 'neighboring',
  'neighbourhood': 'neighborhood',
  'labour': 'labor',
  'labours': 'labors',
  'honour': 'honor',
  'honours': 'honors',
  'honoured': 'honored',
  'honourable': 'honorable',
  'rumour': 'rumor',
  'rumours': 'rumors',
  'rumoured': 'rumored',
  'humour': 'humor',
  'tumour': 'tumor',
  'travelling': 'traveling',
  'travelled': 'traveled',
  'traveller': 'traveler',
  'travellers': 'travelers',
  'cancelled': 'canceled',
  'cancelling': 'canceling',
  'cancellation': 'cancellation',
  'focussed': 'focused',
  'focussing': 'focusing',
  'offence': 'offense',
  'offences': 'offenses',
  'offensive': 'offensive',
  'ageing': 'aging',
  'acknowledgement': 'acknowledgment',
  'acknowledgements': 'acknowledgments',
  'grey': 'gray',
  'greyed': 'grayed',
  'manoeuvre': 'maneuver',
  'manoeuvres': 'maneuvers',
  'manoeuvring': 'maneuvering',
  'sceptical': 'skeptical',
  'scepticism': 'skepticism',
  'tokenisation': 'tokenization',
  'tokenised': 'tokenized',
  'digitisation': 'digitization',
  'digitised': 'digitized',
  'digitising': 'digitizing',
  'co-operated': 'cooperated',
  'co-operation': 'cooperation',
  'co-operate': 'cooperate',
  'co-operating': 'cooperating',
}
export function displayProse(value: string): string {
  return value.split(/(https?:\/\/[^\s<>]+|“[^”]+”|"[^"\n]+")/g).map((part,index)=>index%2?part:formatProseFragment(part)).join('')
}
function formatProseFragment(value:string):string {
  return value.replace(/\b(\d{4}-\d{2}-\d{2})[–—](\d{4}-\d{2}-\d{2})\b/g, (_,a,b)=>formatUSDate(a)+' to '+formatUSDate(b))
    .replace(/\b\d{4}-\d{2}-\d{2}\b/g,formatUSDate)
    .replace(/\b(\d{1,2})[ -]([Jj]an(?:uary)?|[Ff]eb(?:ruary)?|[Mm]ar(?:ch)?|[Aa]pr(?:il)?|[Mm]ay|[Jj]un(?:e)?|[Jj]ul(?:y)?|[Aa]ug(?:ust)?|[Ss]ep(?:t(?:ember)?)?|[Oo]ct(?:ober)?|[Nn]ov(?:ember)?|[Dd]ec(?:ember)?)[ ,]+(20\d{2}|19\d{2})\b/g, (full,day,month,year)=>{ const date=new Date(month+' '+day+', '+year+' 00:00:00 UTC'); return Number.isNaN(date.getTime())?full:date.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'}) })
    .replace(/(?<=\d)\s*[–—]\s*(?=\d)/g,' to ')
    .replace(/\s*[–—]\s*|\s+--\s+/g, '; ')
    .replace(/\bnon-binding\b/gi, word=>word[0]===word[0].toUpperCase()?'Nonbinding':'nonbinding')
    .replace(/\b[A-Za-z]+\b/g, word => {
      const replacement=usSpellings[word.toLowerCase()]
      if(!replacement)return word
      return word[0]===word[0].toUpperCase() ? replacement[0].toUpperCase()+replacement.slice(1) : replacement
    })
}

// Keep stand-alone legal qualifications previously recorded alongside source
// provenance, while routing the full evidence note to Coverage.
export function legalQualifications(value: string | undefined): string[] {
  if (!value) return []
  const text=value.split(/(?<=[.!?])\s+(?=[A-Z])|;\s+(?=(?:[Nn]o|[Aa]ny|[Cc]urrent|[Ee]ffective|[Ll]ater|[Ff]uture)\b)/)
  return text.map(t=>t.trim()).filter(t=>
    /^(?:(?:No|Any) (?:new |separate |specific |individual |standalone |dedicated |verified |later |operative |current |specific |binding )*(?:law|enactment|amendment|regulation|dut(?:y|ies)|provision|enforcement|provider|platform|sanction|consent|companion|litigation|deadline|implementing|commencement|response|final|case)|(?:Current|Later|Future|Implementation|Commencement|Effective|The end of the grace period|Exact transitional|Unlisted dates)\b.*(?:unverified|unresolved|unknown|not established|not certified|pending|not retrieved|requires confirmation))\b/i.test(t) &&
    !/\b(?:HTTP|OCR|bytes?|PDF|indexed|source[- ]review|bounded review|direct access)\b/i.test(t)
  ).map(t=>displayPolicyText(t[0].toUpperCase()+t.slice(1))).filter(Boolean)
}
