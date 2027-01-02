import { matchesRegion } from '../data/regions.ts'
import register from '../../data/regulations.json' with { type: 'json' }
import archive from '../../data/weekly.json' with { type: 'json' }
import roster from '../../data/stakeholders.json' with { type: 'json' }
import pilot from './preview.json' with { type: 'json' }
import {verifiedGovernmentLinks,politics} from './reviewedSummaries.ts'
import reviewedHistory from './reviewedHistory.json' with { type: 'json' }
import reviewedBackfill46 from './reviewedBackfill46.json' with { type: 'json' }
import reviewedCorrections50 from './reviewedCorrections50.json' with { type: 'json' }
import mediaSpectrumEvidence from './mediaSpectrumEvidence.json' with { type: 'json' }
import { markets, sectors, members } from '../overview/assessments.ts'

// Reviewed historical releases use a separate public-only file; no raw source archive.
Object.assign(politics, reviewedBackfill46.politics)
Object.assign(verifiedGovernmentLinks, reviewedBackfill46.links)
for (const [id, correction] of Object.entries(reviewedCorrections50)) Object.assign(politics, { [id]: correction.politics })
// Exact CHPC meeting 59 original record: the independent Privacy Commissioner
// testified as a regulator, not on behalf of the executive government.
const independentRegulatorTestimony = new Set([
  'CA-V8-SUP-CHPC59-DUFRESNE-C36',
  'CA-V8-SUP-CHPC59-DUFRESNE-DEFAULT',
  'P46-CA-bfa3130a7e0e35f0-A',
  'P46-CA-11d2cbf3c47eae60-A',
  'P46-CA-d1a7cb639e95961f-A',
  'P46-BR-3cd8a78089966f23-A',
  'P46-BR-72193b5c42fe0424-A',
  'P46-BR-96752a9c85394249-A',
  'P46-BR-6da76eee22b45724-A',
])
for (const id of independentRegulatorTestimony) delete verifiedGovernmentLinks[id]


export const asOf = archive.as_of
// A gate report is optional for the legacy retained feed. Never infer completeness from absence.
export const weeklyCollectionQuality = (archive as unknown as {collection_quality?: {
  status: string; cutoff: string | null; certification: string; unresolved_routes: number;
  regression_routes: number; collection_complete: false; zero_signal_claim_allowed: false
}}).collection_quality
export const directory = new Map(
  ['inventory', 'eu', 'world', 'us']
    .flatMap((a) => markets(a as 'inventory', 'safety'))
    .map((m) => [m.id, m.name]),
)
directory.set('CN', 'China · Register only')
directory.set('US', 'United States · Federal')
export const places = [...directory].sort((a, b) => a[1].localeCompare(b[1]))
export const unique = (items: string[]) =>
  [...new Set(items.filter(Boolean))].sort()
const norm = (s: string) =>
  s.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase()
export function canonical(raw: string | null) {
  if (!raw) return ''
  try {
    const u = new URL(raw)
    if (
      !['https:', 'http:'].includes(u.protocol) ||
      u.username ||
      u.password ||
      !u.hostname.includes('.') ||
      /^\d+\.\d+\.\d+\.\d+$/.test(u.hostname) ||
      /\.(local|localhost|internal)$/.test(u.hostname)
    )
      return ''
    u.hash = ''
    for (const key of [...u.searchParams.keys()])
      if (/^utm_/i.test(key)) u.searchParams.delete(key)
    u.searchParams.sort()
    return u.origin + u.pathname.replace(/\/+$/, '') + u.search
  } catch {
    return ''
  }
}
export function tags(text: string) {
  const gameProduct =
    /วิดีโอเกม|อุตสาหกรรมเกม|พัฒนาเกม|อีสปอร์ต|भिडियो गेम|ई[ -]?स्पोर्ट्स|गेमिङ उद्योग|video games?|loot box|gacha|in.game|esports|games fund|microtransactions/i.test(
      text,
    )
  const unrelated =
    /casino|gaming the system|gambling|พนัน|คาสิโน|जुवा|क्यासिनो/i.test(text)
  const signals = [
    /สื่อสังคมออนไลน์|सामाजिक सञ्जाल|सामाजिक संजाल|social[ _-]media|social network|social platforms/i.test(
      text,
    ),
    gameProduct ||
      (!unrelated && /เกมออนไลน์|अनलाइन गेम|online games?|gaming/i.test(text)),
    /companion|relational chatbot/i.test(text),
    /ปัญญาประดิษฐ์|कृत्रिम बुद्धिमत्ता|आर्टिफिसियल ईन्टेलिजेन्स|general ai|artificial intelligence|\bai act\b|intermediaries|consumer protection|data protection|privacy|online safety|digital services act/i.test(
      text,
    ),
  ]
  return sectors.filter((_, i) => signals[i])
}
export const duties: Record<
  string,
  { scope: string; authority: string; points: string[]; basis: string }
> = {
  'EU-KIDS-2026': {
    scope: 'Services covered by the proposed access rules',
    authority: 'Implementation subject to legislative review',
    basis: 'Commission proposal · COM(2026) 681',
    points: [
      'The proposal would delay access for children and restrict account features for younger users. Check service scope and parental involvement before applying any threshold.',
    ],
  },
  'UK-OSA-2023': {
    scope: 'Regulated user-to-user services',
    authority: 'Ofcom',
    basis: 'Statutory duties · sections 9 and 12',
    points: [
      'Assess illegal-content risks and keep the assessment current.',
      'Services likely to be accessed by children must implement proportionate child-safety measures.',
    ],
  },
  'EU-DSA-2022': {
    scope: 'Covered online platforms accessible to minors',
    authority: 'National Digital Services Coordinators and European Commission',
    basis: 'Statutory duties · article 28',
    points: [
      'Adopt proportionate measures to safeguard minors’ privacy, safety and security.',
      'Do not serve ads based on profiling with personal data when reasonably certain that the recipient is a minor.',
    ],
  },
  'EU-AIA-2024': {
    scope: 'Providers and deployers of AI systems',
    authority: 'National competent authorities',
    basis: 'Statutory duty · article 4',
    points: [
      'Take measures to ensure sufficient AI literacy for staff and others operating AI systems on your behalf, considering experience, use context and affected people.',
    ],
  },
  'BR-ECA-2025': {
    scope: 'Games aimed at or likely to be accessed by minors',
    authority: 'ANPD',
    basis: 'Statutory restriction · article 20',
    points: [
      'Exclude loot boxes from covered games. Assess likely access with reference to age classification.',
    ],
  },
  'BR-DEC-12880-2026': {
    scope: 'Game services offering loot boxes',
    authority: 'ANPD',
    basis: 'Implementing decree · article 23',
    points: [
      'Prevent minors from accessing loot boxes using age checks. Review the exceptions for versions without these features or full default blocking.',
    ],
  },
  'AU-OSA-2024': {
    scope: 'Age-restricted social media platforms',
    authority: 'eSafety Commissioner',
    basis: 'Statutory duty · section 63D',
    points: [
      'Take reasonable steps to prevent users under 16 in Australia from holding accounts.',
    ],
  },
}
const aliases: Record<string, string> = {
  'REG-987b6725': 'CA-C34-2026',
  'REG-57410b2b': 'CA-C34-2026',
  'REG-168ef74d': 'EU-KIDS-2026',
  'ID-DEC-140-2026': 'ID-DECREE-140-2026',
  'ID-SOCIAL-2026': 'ID-DECREE-140-2026',
  'MY-SOCIAL-2026': 'MY-CPC-2026',
}
export const canonicalInstrumentID = (id:string) => aliases[id] || id
export const historyFor = (id: string) =>
  register.regulations.filter((x) => (aliases[x.id] || x.id) === id)
export const contextualBundles:Record<string,string[]> = {
 'US-CA-2025-PACKAGE':['US-CA-SB243-2025','US-CA-AB1043-2025','US-CA-AB56-2025','US-CA-AB621-2025','US-CA-AB656-2025','US-CA-AB489-2025','US-CA-SB942-2024','US-CA-SB53-2025','US-CA-AB316-2025','US-CA-SB524-2025']
}
export const laws = register.regulations.filter((r) => !aliases[r.id] && !contextualBundles[r.id])
export const instruments = new Map<string, { name: string; market: string }>()
for (const r of laws)
  instruments.set(r.id, { name: r.name, market: r.jurisdiction_id })
for(const r of register.regulations){if(contextualBundles[r.id])instruments.set(r.id,{name:r.name,market:r.jurisdiction_id})}
// Historical canonical instruments may have legacy register aliases. Seed only
// exact reviewed targets before constructing legacy milestones, not duplicate cards.
const seededHistoryAliases=new Set<string>()
for(const p of reviewedHistory.profiles){
 if(Object.values(aliases).includes(p.id)&&!instruments.has(p.id)){
  instruments.set(p.id,{name:p.title,market:p.market});seededHistoryAliases.add(p.id)
 }
}
function instrument(m: string, s: string) {
  s=canonicalInstrumentID(s)
  if (!s) return ''
  if (instruments.has(s)) return s
  const known: Record<string, string> = {
    'EU:Regulation (EU) 2024/1689': 'EU-AIA-2024',
    'EU:EU AI Act': 'EU-AIA-2024',
    'GB:Crime and Policing Act 2026, section 249': 'UK-CPA-2026',
    'EU:Digital Services Act': 'EU-DSA-2022',
    'EU:AI Act': 'EU-AIA-2024',
    'EU:EU AI Act, Article 5': 'EU-AIA-2024',
    'EU:EU KIDS Act': 'EU-KIDS-2026',
    'CA:Bill C-34, 45th Parliament, first session': 'CA-C34-2026',
    'US-TX:Texas SCOPE Act': 'US-TX-HB-18',
    'GB:Online Safety Act': 'UK-OSA-2023',
  }
  const id =
    known[m + ':' + s] ||
    laws.find((x) => x.jurisdiction_id === m && norm(x.name) === norm(s))?.id ||
    m + '~' + norm(s)
  if (!instruments.has(id)) instruments.set(id, { name: s, market: m })
  return id
}
export const gameTopics = unique(pilot.examples.flatMap((e) => e.cues || []))
export type Role = {
  id: string
  role: string
  party: string
  date: string
  url: string
  office: string
  institution?: string
}
export type Actor = {
  id: string
  name: string
  market: string
  type: string
  roles: Role[]
  refs: string[]
}
// Institutional attributions are retained for event evidence, never promoted into
// individual profiles. Reject title-only or demonstrably malformed legacy labels.
const nonPerson = /^(?:government of |cabinet of |ministry of |department of |house of |senate of |(?:the )?national assembly$|(?:the )?parliament$|(?:the )?senate$|(?:the )?house$)|\b(?:general assembly|legislature|commissioned research|committee)\s*$/i
const malformedNames = new Set(['lt gen', 'courts should be able', 'newsom announces results', 'carl de'])
export function isNamedStakeholder(a: Actor | undefined): a is Actor & { type: 'Person' } {
  return !!a && a.type === 'Person' && !nonPerson.test(a.name) && !malformedNames.has(norm(a.name))
}
export const actorCategories = [
  'President / prime minister',
  'Government ministers / equivalents',
  'Politicians / legislators',
  'Regulators',
  'Other named government officials',
  'Other named stakeholders',
  'Role requires confirmation',
] as const
export type ActorCategory = typeof actorCategories[number]

export function categoryForRole(r: Role, market: string): ActorCategory {
  const role = norm(r.role), office = norm(r.office)
  const description = role + ' ' + office
  const authority = description + ' ' + norm(r.institution || '')
  // The words "president" and "chair" alone are not enough to infer national leadership.
  // An office affiliated with the prime minister is not the head-of-government role.
  const headTitle = /\b(?:prime minister|first minister|head of government)\b/
  const subordinateOffice = /(?:prime|first) minister[’']s|office of (?:the )?(?:prime|first) minister|(?:advisor|adviser|assistant|chair(?:man|person)?|secretary|spokesperson|minister) (?:to|for|at|in) (?:the )?(?:prime|first) minister/
  if ((headTitle.test(role) && !subordinateOffice.test(role) || headTitle.test(office) && !subordinateOffice.test(office)) && !/deputy (?:prime|first) minister/.test(description))
    return 'President / prime minister'
  if (market === 'EU' && /(?:president of the european commission|european commission president)/.test(description) && !/vice-president/.test(description))
    return 'President / prime minister'
  if (market !== 'EU' && (office === 'president' || role === 'president' || /president of (?:the )?(?:philippines|united states|indonesia|korea|mexico)/.test(description)))
    return 'President / prime minister'
  if (/\b(?:minister|secretary of state|secretary for|secretary of information and communications technology|parliamentary secretary|education secretary|culture secretary|technology secretary|home secretary|defence secretary)\b/.test(role + ' ' + (subordinateOffice.test(office) ? '' : office)) && !/spokesperson|joint secretary|assistant secretary/.test(description))
    return 'Government ministers / equivalents'
  if (market === 'EU' && /\b(?:executive vice-president|european commissioner|commissioner \| vice-president)\b/.test(description))
    return 'Government ministers / equivalents'
  if (/\b(?:politician|party leader|legislator|senator|senate president|mp|mep|member of the legislative assembly|assemblymember|committee questioner|committee member|committee chair|shura council member|shura committee chair|representative|liberal democrat spokesperson|national assembly vice president|questioner)\b/.test(description) || /house of lords|dewan rakyat|governor|mayor/.test(description) && (market.startsWith('US') || /house of lords|dewan rakyat/.test(description)))
    return 'Politicians / legislators'
  if (/\b(?:regulator|ofcom|anpd|anatel|etda|privacy commissioner|data protection authority|federal trade commission|telecommunications authority|telecom regulatory authority|media and communications commission|multimedia commission|fair trade commission|personal information protection commission|national media authority|press council|infocomm media development authority|european ai office|national human rights commission|national commission on the rights of child|national internet center|esafety commissioner|national privacy commission|personal information protection commission)\b/.test(authority))
    return 'Regulators'
  if (/\b(?:civil society|academic|research witness|witness|un special rapporteur|centre for countering digital hate|center for countering digital hate|nspcc|hateaid|global disinformation index)\b/.test(description))
    return 'Other named stakeholders'
  if (/\b(?:government official|government respondent|government research official|official|attorney general|secretary|director(?:-general)?|commissioner|spokesperson|press officer|chief executive|chairperson)\b/.test(description))
    return 'Other named government officials'
  return 'Role requires confirmation'
}

export function actorCategory(a: Actor): ActorCategory {
  // Latest interpretable role observation, without claiming that tenure began/ended
  // on that date. Prefer more specific roles over generic or uncertain observations.
  const observed = [...a.roles].sort((x, y) => y.date.localeCompare(x.date))
  const categories = observed.map(r => categoryForRole(r, a.market))
  return categories.find(c => c !== 'Role requires confirmation' && c !== 'Other named government officials') ??
    categories.find(c => c !== 'Role requires confirmation') ?? 'Role requires confirmation'
}
export const people = new Map<string, Actor>()
// Use this list for all person-facing directories, not the full provenance map.
export const namedStakeholders = () => [...people.values()].filter(isNamedStakeholder)
// Exact, role-corroborated aliases only. Do not merge similarly named officials.
const reviewedActorAliases:Record<string,string> = {
 'KR~Person~김종철':'Kim Jong-cheol',
 'KR~Person~서태건':'Seo Tae-geon',
 'AE~Person~omar sultan al olama':'Omar bin Sultan Al Olama',
 'IN~Person~s. jothimani':'S Jothimani',
}
export function canonicalActorID(id:string){
 const name=reviewedActorAliases[id]
 return name ? id.split('~').slice(0,2).join('~')+'~'+norm(name) : id
}
function actorAliasesFor(id:string){return Object.entries(reviewedActorAliases).filter(([alias])=>canonicalActorID(alias)===id).map(([alias])=>alias.split('~').slice(2).join('~'))}


function person(
  m: string,
  name: string,
  role: string,
  office: string,
  date: string,
  url: string,
  party = '',
  ref = '',
  institutionName = '',
) {
  if (!name) return ''
  name = name.replace(/^England Governor Andrew Bailey$/, 'Andrew Bailey').replace(/^Letitia James['’]$/, 'Letitia James')
  if (name === 'Governor Kathy Hochul') { name = 'Kathy Hochul'; office ||= 'Governor' }
  const institution = role === 'Institution' || nonPerson.test(name)
  const type = institution
    ? /committee/i.test(name)
      ? 'Committee'
      : 'Institution'
    : 'Person'
  const originalID=m+'~'+type+'~'+norm(name).replaceAll('/','-')
  if(type==='Person'&&reviewedActorAliases[originalID])name=reviewedActorAliases[originalID]
  const id=canonicalActorID(originalID)
  const p: Actor = people.get(id) ?? {
    id,
    name,
    market: m,
    type,
    roles: [],
    refs: [],
  }
  const tenure = [id, role, office, party, date, url, institutionName].join('|')
  if (!p.roles.some((r) => r.id === tenure))
    p.roles.push({ id: tenure, role, office, party, date, url, institution: institutionName })
  if (ref && !p.refs.includes(ref)) p.refs.push(ref)
  people.set(id, p)
  return id
}
for (const x of roster)
  person(
    x.market.toUpperCase(),
    x.name,
    'Listed stakeholder',
    x.office || x.institution,
    x.observed,
    x.url,
    '',
    x.person_id,
    x.institution,
  )
for (const x of pilot.offices)
  person(
    x.market.toUpperCase(),
    x.name,
    'Preview · official directory',
    x.office + ' · ' + x.body,
    x.observed,
    x.url,
  )
export type Item = {
  citations?: string[]
  id: string
  market: string
  date: string
  title: string
  kind: string
  stage: string
  topic: string
  url: string
  cues: string[]
  source: string
  version: string
  issue: string
  span: string
  origin: string
  actor: string
  role: string
  venue: string
  instrument: string
  summary: string
  deadline: string
  sectors: string[]
  priority: boolean
  stance: string
  target: string
  delay: string
  observed: string
  group: string
  proposition: string
  addressee?: string
  requestedAction?: string
  issueFocus?: string[]
  positionRationale?: string
  stanceEvidence?: 'media-interview' | 'media-report' | 'official-transcript' | 'party-statement' | 'indexed-party-statement' | 'indexed-official-transcript' | 'mirrored-transcript'
  sourceLocator?: string
  statementKey?: string
  sharedDevelopment?: string
  sharedDevelopmentTitle?: string
  relatedInstrument?: string
}
export const events: Item[] = []
function put(
  x: Partial<Item> &
    Pick<Item, 'id' | 'market' | 'date' | 'title' | 'kind' | 'url' | 'origin'>,
) {
  const source = canonical(x.url)
  const e: Item = {
    cues: [],
    stage: '',
    topic: '',
    span: '',
    actor: '',
    role: '',
    venue: '',
    instrument: '',
    summary: '',
    deadline: '',
    priority: false,
    stance: '',
    target: '',
    delay: '',
    observed: '',
    group: '',
    proposition: '',
    sectors: tags([x.title, x.topic, x.summary].join(' ')),
    source,
    version: [x.instrument || x.id, x.date, x.id].join('|'),
    issue: norm(x.proposition || x.topic || x.title),
    ...x,
  }
  e.instrument=canonicalInstrumentID(e.instrument)
  if(e.sectors.includes("Video games")) e.priority = true
  events.push(e)
}
const seen = new Set<string>()
for (const r of register.regulations) {
  const id = aliases[r.id] || r.id
  const scope = tags([r.name, ...r.service_type_ids, ...r.tags].join(' '))
  function milestone(
    key: string,
    date: string,
    stage: string,
    summary: string,
    url: string | null,
    kind = 'Legislation',
    verified = false,
  ) {
    const signature = [
      id,
      date,
      stage,
      kind,
      kind === 'Litigation' ? key : '',
    ].join('|')
    if (seen.has(signature)) return
    seen.add(signature)
    put({
      id: key,
      market: r.jurisdiction_id,
      date,
      title: instruments.get(id)!.name,
      stage,
      summary,
      url: url || r.source_url || '',
      kind,
      instrument: id,
      sectors: scope,
      priority: scope.includes('Video games'),
      origin: verified ? 'Checked milestone' : 'Register · review date',
      topic: r.instrument_kind || 'Register history',
    })
  }
  for (const z of r.milestones) {
    // Both date/status changes already have separately verified canonical
    // milestones. Keep original register rows for provenance but avoid duplicate events.
    if (['ID-SOCIAL-2026-MS-1','MY-SOCIAL-2026-MS-2'].includes(z.id)) continue
    if (z.id==='ID-SOCIAL-2026-MS-2') {
      milestone(z.id,z.date,'Reported ministerial implementation request · source review pending',z.description,z.source_url,'Milestone')
      continue
    }
    if (
      (id === 'EU-DSA-2022' && ['effective', 'enforced'].includes(z.type)) ||
      (id === 'EU-AIA-2024' && z.type === 'signed')
    )
      continue
    if (id === 'UK-OFCOM-IIA-CODES-2026' && z.type === 'proposed') {
      put({
        id: z.id,
        market: 'GB',
        date: z.date,
        title: r.name,
        stage: 'Consultation opened',
        kind: 'Consultation',
        instrument: id,
        deadline: '2027-01-20',
        priority: true,
        actor: person(
          'GB',
          'Ofcom',
          'Institution',
          '',
          z.date,
          z.source_url || '',
        ),
        role: 'Institution',
        summary: z.description,
        url: z.source_url || '',
        origin: 'Register · review date',
      })
      continue
    }
    if (id === 'EU-DSA-2022' && z.type === 'amended') {
      milestone(
        z.id,
        z.date,
        'Enforcement lead · check source',
        'Legacy amendment label conflicts with the enforcement description. Verify date and outcome.',
        z.source_url,
        'Enforcement',
      )
      continue
    }
    const stage = z.description.includes('White Paper')
      ? 'White paper published'
      : z.type.replaceAll('_', ' ')
    milestone(
      z.id,
      z.date,
      stage,
      z.description,
      z.source_url,
      z.type === 'enforced' ? 'Enforcement' : 'Legislation',
    )
  }
  if (id === 'EU-DSA-2022') {
    milestone(
      id + '-force',
      '2022-11-16',
      'Entry into force',
      'Regulation entered into force.',
      'https://digital-strategy.ec.europa.eu/en/news/digital-services-act-eus-landmark-rules-online-platforms-enter-force',
      'Legislation',
      true,
    )
    milestone(
      id + '-app',
      '2024-02-17',
      'General application',
      'Article 93 • General application date.',
      r.source_url,
      'Legislation',
      true,
    )
  } else if (id === 'EU-AIA-2024')
    milestone(
      id + '-oj',
      '2024-07-12',
      'Publication',
      'Official Journal',
      r.source_url,
      'Legislation',
      true,
    )
  else if (r.effective_date && id !== 'MY-OSP-REGS-2026')
    milestone(
      id + '-effective',
      r.effective_date,
      'effective',
      'Register effective date',
      r.source_url,
    )
  for (const z of r.litigations)
    milestone(
      z.id,
      z.filed_date,
      'Court filing',
      z.name + ' · ' + z.court,
      z.source_url,
      'Litigation',
    )
}
import reviewedDates from './dateReview.json' with { type: 'json' }
const corrections: Record<string, { date: string; basis: string; override?: boolean; summary?: string; stage?: string; deadline?: string }> =
  reviewedDates
for (const x of archive.events) {
  const correction = corrections[x.id]
  const market = x.market.toUpperCase()
  const patched = [
    '70383be5657cdf8d16d39138a21b123e',
    '5fc58ac6e986205cbc6ca2fbe16ea939',
  ].includes(x.id)
  const date = patched
    ? '2026-12-24'
    : correction?.override ? correction.date : x.published?.slice(0, 10) || correction?.date || ''
  const role = x.actor ? x.role : 'Institution'
  const actor = person(
    market,
    x.actor || x.institution,
    role,
    x.office,
    date || x.observed,
    x.url, '', '', x.institution,
  )
  put({
    id: x.id,
    market,
    date,
    origin: correction
      ? 'Historical correction · ' + correction.basis
      : patched
        ? 'Archive · preview opening date'
        : 'Archive',
    kind: x.event,
    title: x.title.replaceAll('&nbsp;', ' '),
    stage: patched ? 'Consultation opened' : correction?.stage ?? x.stage,
    topic: x.topic,
    actor,
    role,
    venue: x.institution,
    instrument: instrument(
      market,
      x.instrument || (x.event === 'Consultation' && x.deadline ? x.title : ''),
    ),
    url: x.url,
    span: x.passage,
    summary: correction?.summary ?? x.summary,
    observed: x.observed,
    deadline: correction?.deadline ?? x.deadline,
    priority:
      x.urgent ||
      ['Consultation', 'Enforcement', 'Legislation'].includes(x.event) ||
      tags(x.topic + ' ' + x.title + ' ' + x.summary).includes('Video games'),
    ...(x.id.startsWith('f11ce3e0') ? { sectors: [...sectors] } : {}),
  })
}
for (const x of pilot.examples) {
  const role = x.role || 'Institution'
  const actor = person(
    x.market,
    x.actor,
    role,
    '',
    x.date,
    x.url,
    x.party || '',
    x.member || '',
  )
  const instrumentId = instrument(
    x.market,
    x.instrument || (x.kind === 'Consultation' ? x.title : ''),
  )
  const prior = events.find(
    (e) =>
      e.instrument &&
      e.instrument === instrumentId &&
      e.date === x.date &&
      e.origin.startsWith('Register') &&
      ['BR-ECA-2025', 'BR-DEC-12880-2026'].includes(instrumentId),
  )
  if (prior) {
    prior.cues = x.cues || []
    prior.summary = x.summary || ''
    prior.origin = 'Register + preview'
    prior.url = x.url
    prior.source = canonical(x.url)
    prior.sectors = ['Video games']
    prior.priority = true
    prior.actor = actor
    prior.role = role
    continue
  }
  put({
    cues: x.cues || [],
    id: x.id,
    market: x.market,
    date: x.date,
    title: x.title,
    kind: x.kind,
    stage: x.stage,
    topic: x.topic,
    actor,
    role,
    url: x.url,
    instrument: instrumentId,
    origin: x.manual ? 'Preview · manual reference' : 'Preview',
    span: x.span || '',
    summary: x.summary || '',
    deadline: x.deadline || '',
    priority:
      !!x.games ||
      ['Enforcement', 'Legislation', 'Consultation'].includes(x.kind),
    sectors: unique([
      ...tags(x.topic + ' ' + x.title),
      ...(x.games ? ['Video games'] : []),
    ]),
    stance: x.stance || '',
    proposition: x.proposition || '',
    target: x.target || '',
    delay: x.delayed ? 'Delayed reply' + (x.due ? ' · due ' + x.due : '') : '',
    group: x.group || '',
  })
}
type HistoryProfile = {
  id: string
  market: string
  title: string
  status: string
  lens: string
  sector: string
  sources: string[]
  points: string[]
  scope?: string
  context: string[]
  evidence: string
  deadline?: string
  archive_event_ids?: string[]
}
export type InstrumentRelationship = {instrument:string;target:string;type:string;source:string;note:string}
declare const __HISTORY_PREVIEW__: {
  profiles: HistoryProfile[]
  relationships?: InstrumentRelationship[]
  items: (Parameters<typeof put>[0] & { speaker?: string; office?: string; party?: string })[]
}
const overlay =
  typeof __HISTORY_PREVIEW__ === 'undefined' ? (reviewedHistory as unknown as typeof __HISTORY_PREVIEW__) : __HISTORY_PREVIEW__
export const historical = overlay?.profiles ?? []
export const instrumentRelationships = overlay?.relationships ?? []
export const reviewedCorrections = reviewedHistory.corrections as unknown as Record<string, HistoryProfile>
export const reviewedCases = reviewedHistory.cases as Record<string, {decision: string; subject?: string; jurisdiction?: string; relatedMarkets?: string[]; reason?: string}>
export const reviewedNotes = reviewedHistory.annotations as Record<string, {text?: string; url?: string; points?: string[]; sources?: {url:string;title:string}[]}>

for (const p of historical) {
  if (instruments.has(p.id) && !seededHistoryAliases.has(p.id)) throw Error('Instrument collision')
  instruments.set(p.id, { market: p.market, name: p.title })
  // Explicitly connect a primary-source expanded profile to an existing
  // archived event without creating a duplicate consultation or changing
  // the original archive ID, source, date, summary or version.
  for (const id of p.archive_event_ids || []) {
    const e = events.find(x => x.id === id)
    if (!e || e.market !== p.market || !(e.origin.startsWith('Archive') || e.origin === 'Preview' || (e.origin.startsWith('Historical correction') && !!corrections[id])) ||
        !p.sources.some(u => canonical(u) === canonical(e.url)) ||
        laws.some(l => l.id === e.instrument)) throw Error('Invalid archive profile link')
    const prior = e.instrument
    e.instrument = p.id
    if (prior && prior !== p.id && !events.some(x => x.instrument === prior) &&
        !historical.some(x => x.id === prior)) instruments.delete(prior)
  }
}
for (const { speaker, office, party, ...entry } of [...(overlay?.items ?? []), ...(reviewedBackfill46.items as typeof __HISTORY_PREVIEW__['items']), ...mediaSpectrumEvidence as typeof __HISTORY_PREVIEW__['items']]) {
  if (events.some((e) => e.id === entry.id))
    throw Error('Historical event collision')
  const correction = (reviewedCorrections50 as Record<string, {event_fields: Record<string, unknown>}>)[entry.id]
  if (correction) Object.assign(entry, correction.event_fields)
  if (independentRegulatorTestimony.has(entry.id)) {
    entry.kind = 'Statement'
    entry.stage = 'Independent regulator testimony'
    entry.role = 'Regulator'
  }

  put({
    ...entry,
    venue: entry.venue || office || '',
    actor: speaker
      ? person(
          entry.market,
          speaker,
          entry.role || '',
          office || '',
          entry.date,
          entry.url,
          party || '',
        )
      : '',
  })
}
export function isPrimary(url: string) {
  const safe = canonical(url)
  return (
    !!safe &&
    !/(^|\.)(apnews.com|japantoday.com|businesstoday.com.my)$/.test(
      new URL(safe).hostname,
    )
  )
}
export function acceptsActor(a: Actor, f: Filters) {
  return (
    isNamedStakeholder(a) &&
    (!f.type || a.type === f.type || actorCategory(a) === f.type || a.roles.some(r => categoryForRole(r, a.market) === f.type)) &&
    (!f.party || a.roles.some((r) => r.party === f.party)) &&
    (!f.person ||
      [a.name, ...a.roles.map((r) => r.office + ' ' + r.role + ' ' + r.party)]
        .join(' ')
        .toLowerCase()
        .includes(f.person.toLowerCase()))
  )
}
// Exact source corrections to existing base/archive events, after profile linking.
for (const e of events) {
  if (["21fe12ee58dd70a99f20858837a89333", "e76da19656e1ed2d571092aa0b6d739a", "70ca35735f414946d4358352ebffe554", "MY-GAMING-SUBCODE-2026-MS-1"].includes(e.id)) {
    const correction = (reviewedCorrections50 as Record<string, {event_fields: Record<string, unknown>}>)[e.id]
    if (correction) Object.assign(e, correction.event_fields)
  }
}
export const byID = new Map(events.map((e) => [e.id, e]))
export function related(e: Item) {
  return events.filter((x) => x.target === e.id || x.id === e.target || verifiedGovernmentLinks[x.id]?.includes(e.id) || verifiedGovernmentLinks[e.id]?.includes(x.id))
}
export const active = (e: Item) =>
  e.kind === 'Consultation' &&
  /open|request for information/i.test(e.stage) &&
  (!e.deadline || e.deadline >= asOf)
export const weeklyMarkets = new Set(pilot.weekly)
export const weekly = (e: Item) =>
  e.origin.startsWith('Archive') &&
  weeklyMarkets.has(e.market) &&
  e.priority &&
  !/date requires review/i.test(e.stage) &&
  e.date >=
    new Date(Date.parse(asOf) - 7 * 86400000).toISOString().slice(0, 10) &&
  e.date < asOf
export type Filters = Record<string, string>
/** One joint enforcement action can appear in every participating
 * jurisdiction without creating another event or inflating global counts. */
export function associatedMarkets(e: Item): string[] {
  const c = reviewedCases[e.id]
  return c?.decision === 'include' ? [...new Set([c.jurisdiction || e.market, ...(c.relatedMarkets || [])])] : [e.market]
}
export function matchesMarket(e: Item, market?: string) {
  return !market || associatedMarkets(e).includes(market)
}
export function matches(e: Item, f: Filters) {
  const a = people.get(e.actor)
  return (
    matchesMarket(e, f.market) &&
    (!f.region || associatedMarkets(e).some(m=>matchesRegion(m,f.region))) &&
    (!f.instrument || e.instrument === f.instrument) &&
    (!f.stage || e.stage === f.stage) &&
    (!f.kind || e.kind === f.kind) &&
    (!f.game || e.cues.includes(f.game)) &&
    (!f.actor || e.actor === f.actor) &&
    (!f.role || e.role === f.role) &&
    (!f.stance || e.stance === f.stance) &&
    (!f.topic ||
      norm(
        e.topic + ' ' + e.summary + ' ' + (politics[e.id]?.text || '') + ' ' + e.title + ' ' + e.cues.join(' '),
      ).includes(norm(f.topic))) &&
    (!f.sectors || f.sectors.split(',').some((s) => e.sectors.includes(s))) &&
    (!f.from || e.date >= f.from) &&
    (!f.until || (!!e.date && e.date <= f.until)) &&
    (!f.q ||
      norm(
        [
          e.title,
          e.summary,
          e.topic,
          e.id,
          e.span,
          e.stage,
          e.venue,
          a?.name,
          ...(a?actorAliasesFor(a.id):[]),
          directory.get(e.market),
          e.instrument,
          instruments.get(e.instrument)?.name,
        ].join(' '),
      ).includes(norm(f.q)))
  )
}
export type Draft = {
  market: string
  url: string
  note: string
  title: string
  topic: string
  date: string
  sectors: string
  instrument: string
}
export function review(d: Draft, queue: Draft[]) {
  const url = canonical(d.url)
  if ((d.url && !url) || (!d.url && !d.note.trim()))
    return {
      error: 'Enter a valid public web URL or a short update.',
      matches: [],
      duplicate: false,
    }
  const same = (e: Draft) =>
    (!!url && canonical(e.url) === url) ||
    (!!d.note.trim() && norm(e.note) === norm(d.note) && e.market === d.market)
  const matches = unique([
    ...events
      .filter(
        (e) =>
          (url && e.source === url) ||
          (d.title && norm(d.title) === norm(e.title)) ||
          (d.instrument && e.instrument === d.instrument),
      )
      .map((e) => e.id),
    ...laws
      .filter(
        (l) =>
          (url && canonical(l.source_url) === url) ||
          l.id === d.instrument ||
          norm(l.name) === norm(d.title),
      )
      .map((l) => l.id),
  ])
  return {
    error: '',
    matches,
    duplicate:
      queue.some(same) ||
      (!!url &&
        (events.some((e) => e.source === url) ||
          laws.some((l) => canonical(l.source_url) === url))),
  }
}
export { members, sectors }
