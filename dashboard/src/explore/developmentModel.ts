import { matchesRegion } from '../data/regions.ts'
import {
  asOf, events, canonical, isPrimary, reviewedCases, reviewedNotes, instruments,
  directory, people, related, matchesMarket, associatedMarkets, type Item,
} from './model.ts'
import { politics } from './reviewedSummaries.ts'
import coverage from './coverageSnapshot.json' with { type: 'json' }
import reviewSnapshot from './developmentReviewSnapshot.json' with {type:'json'}

export const periods = {
  week: { label: 'Week', days: 7 },
  month: { label: 'Month', days: 30 },
  year: { label: 'Year', days: 365 },
} as const
export type Period = keyof typeof periods
export type DevelopmentKind = 'Legislation' | 'Consultations' | 'Enforcement' | 'Political intelligence' | 'Policy & implementation'
export type Evidence = 'Current sweep' | 'Collected archive' | 'Historical review'

export const developmentKinds: DevelopmentKind[] = [
  'Legislation', 'Consultations', 'Enforcement', 'Political intelligence', 'Policy & implementation',
]

const msDay = 86_400_000
function isoDate(ms: number) { return new Date(ms).toISOString().slice(0, 10) }
function validDate(raw: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(raw) && Number.isFinite(Date.parse(raw)) && isoDate(Date.parse(raw)) === raw
}

// The reviewed evidence cutoff can be newer than the rolling archive. Advance
// with the later recorded snapshot; never infer coverage from the wall clock.
export const developmentCutoff = [asOf, coverage.asOf, reviewSnapshot.completedUtcCutoff].filter(validDate).sort().at(-1) || asOf

/** Use a recorded UTC midnight cutoff, not the visitor's wall clock.
 *  No future dates, scheduled deadlines, or incomplete current UTC day are counted. */
export function developmentWindow(period: Period, cutoff = developmentCutoff) {
  if (!validDate(cutoff)) throw new Error('Invalid snapshot cutoff')
  return {
    from: isoDate(Date.parse(cutoff) - periods[period].days * msDay),
    through: isoDate(Date.parse(cutoff) - msDay),
    cutoff,
    days: periods[period].days,
  }
}

function normal(value: string) {
  return value.normalize('NFKC').replace(/&nbsp;/gi, ' ').replace(/\u00ad/g, '')
    .toLocaleLowerCase().replace(/[\p{P}\p{S}]/gu, ' ').replace(/\s+/g, ' ').trim()
}

export function kindOf(e: Item): DevelopmentKind | undefined {
  if (e.kind === 'Legislation') return 'Legislation'
  if (e.kind === 'Consultation') return 'Consultations'
  if (e.kind === 'Enforcement' || (e.kind === 'Litigation' && reviewedCases[e.id]?.decision === 'include')) return 'Enforcement'
  if (['Statement', 'Question', 'Response', 'Debate', 'Committee'].includes(e.kind)) return 'Political intelligence'
  if (['Policy', 'Guidance', 'Implementation', 'Emerging policy', 'Milestone', 'Deadline'].includes(e.kind)) return 'Policy & implementation'
  return undefined
}

/** A dated, source-backed, in-scope policy occurrence. A configured route or
 *  source URL alone is never enough to promote a preview or unverified lead. */
export function evidenceOf(e: Item): Evidence | undefined {
  const kind = kindOf(e)
  if (!kind || !(e.priority || !!politics[e.id]) || !validDate(e.date) || !isPrimary(e.url)) return undefined
  if (/pending primary verification|candidate ·|date requires review|date unverified|date unresolved|primary docket unresolved|status requires review|legacy date · requires confirmation/i.test(e.origin + ' ' + e.stage)) return undefined
  if (kind === 'Enforcement' && reviewedCases[e.id]?.decision !== 'include') return undefined
  if (kind === 'Political intelligence' && !(e.actor || politics[e.id])) return undefined
  // These are archive workflow stages, not newly opened consultations.
  if (e.kind === 'Consultation' && /^submission listed$/i.test(e.stage)) return undefined

  const imported = (e as Item & {historical_not_new?: boolean}).historical_not_new
  if (e.origin === 'Review · verified current sweep' || e.origin.startsWith('Verified public consultation') || (imported === false && e.origin.startsWith('Historical review · verified current sweep'))) return imported === true ? 'Historical review' : 'Current sweep'
  if (e.origin === 'Archive') return 'Collected archive'
  if (e.origin.startsWith('Archive · preview opening date')) return 'Historical review'

  // Historical review describes the *recorded event*, not discovery/alert time.
  // A partial market audit is not necessarily an unverified individual event.
  // Keep its original evidence qualification visible in the interface.
  if (imported === true || e.origin.startsWith('Historical review') ||
      e.origin.startsWith('Historical correction') || e.origin === 'Checked milestone' ||
      /^(Actual (?:signed|official|sitting|\d+-page)|Signed question)/i.test(e.origin)) return 'Historical review'
  if (e.origin.startsWith('Historical preview') && (
    reviewedCases[e.id]?.decision === 'include' ||
    !!politics[e.id] ||
    (e.citations || []).some(u => isPrimary(u))
  )) return 'Historical review'
  return undefined
}

/** Exact status synonyms only. Changes like referral, assent, consultation
 *  reopening and deadline extension are deliberately distinct stages. */
function stageOf(e: Item) {
  const n = normal(e.stage)
  if (e.kind === 'Consultation' && /^(open|consultation opened|public consultation open|draft open for public consultation)(?:\s|$)/.test(n) &&
      !/extension|extended|reopen/.test(n)) return 'consultation opened'
  if (['effective', 'entry into force', 'entered into force'].includes(n)) return 'entry into force'
  if (['introduced', 'bill introduced'].includes(n)) return 'introduced'
  if (['publication', 'published'].includes(n)) return 'publication'
  return n
}
function sameText(a: string, b: string) { return !!normal(a) && normal(a) === normal(b) }

export function isDuplicateDevelopment(a: Item, b: Item): boolean {
  if (a.id === b.id) return true
  if (a.market !== b.market || a.kind !== b.kind || stageOf(a) !== stageOf(b)) return false
  if (a.deadline && b.deadline && a.deadline !== b.deadline) return false
  if (a.instrument && b.instrument && a.instrument !== b.instrument) return false
  const sameDay = a.date === b.date
  const sameSource = !!canonical(a.url) && canonical(a.url) === canonical(b.url)
  const title = sameText(a.title, b.title)
  const instrument = !!a.instrument && a.instrument === b.instrument
  const summary = sameText(a.summary, b.summary)
  const kind = kindOf(a)

  if (kind === 'Political intelligence') {
    // One sitting, document or law can contain many positions. Never merge
    // different speakers or substantive propositions; repeated wording only
    // qualifies when anchored to the same day or a stable source/passage.
    if (!a.actor || a.actor !== b.actor) return false
    if (a.proposition && b.proposition && !sameText(a.proposition, b.proposition)) return false
    if (a.target && b.target && a.target !== b.target) return false
    const proposition = sameText(a.proposition, b.proposition)
    const passage = !!a.span && a.span === b.span
    return (sameDay || sameSource) && (proposition || summary || (sameSource && passage && title))
  }

  if (kind === 'Enforcement') {
    const left = reviewedCases[a.id]?.subject || '', right = reviewedCases[b.id]?.subject || ''
    if (left && right && !sameText(left, right)) return false
    // A regulator can issue the same type of action to several companies
    // on one day. Law and stage alone are never the identity of a case.
    return (sameDay || sameSource) && (title || summary || (instrument && !!left && sameText(left, right)))
  }
  // Legislative events in the same instrument are kept distinct by status.
  // Opening a consultation with the same instrument, stage, deadline and
  // date is one event even if it was reported under several titles.
  const consultationOpening = kind === 'Consultations' && stageOf(a) === 'consultation opened'
  if ((sameDay || title || sameSource) && instrument && consultationOpening && a.deadline && a.deadline === b.deadline) return true
  if (sameDay && (title || summary) && (instrument || !a.instrument || !b.instrument)) return true
  // A reprint using the same canonical stable source and same status/title
  // can have a later discovery/publication date; preserve the original row.
  if (sameSource && (title || summary) && (instrument || !a.instrument || !b.instrument)) return true
  // A generic title repeated across amendment dates is not sufficient evidence
  // of duplicate action. Keep separately sourced, differently dated milestones.
  return false
}

export type Development = {
  event: Item
  kind: DevelopmentKind
  evidence: Evidence
  collected: boolean
  records: Item[]
  citations: string[]
  sectors: string[]
  priority: boolean
}

function evidenceRank(e: Item) {
  const source = evidenceOf(e)
  return source === 'Current sweep' ? 4 : source === 'Historical review' ? 3 : 2
}
function compareEvidence(a: Item, b: Item) {
  return evidenceRank(b) - evidenceRank(a) ||
    // If equivalent, take the earliest occurrence, not the last reprint.
    a.date.localeCompare(b.date) ||
    Number(!!b.deadline) - Number(!!a.deadline) ||
    b.summary.length - a.summary.length || a.id.localeCompare(b.id)
}
function uniqueSources(records: Item[]) {
  const urls = records.flatMap(e => [e.url, ...(e.citations || []), reviewedNotes[e.id]?.url || '', ...(reviewedNotes[e.id]?.sources || []).map(s=>s.url), politics[e.id]?.source || ''])
  const map = new Map<string, string>()
  for (const url of urls) { const key = canonical(url); if (key && !map.has(key)) map.set(key, url) }
  return [...map.values()]
}

/** Dedup against the full dated archive before applying time-window filters,
 *  so a report copied into a more recent window is not counted again. */
export function prepareDevelopments(items: Item[] = events): Development[] {
  const bins: Item[][] = []
  for (const item of items.filter(e => evidenceOf(e)).sort(compareEvidence)) {
    // Require compatibility with every row; an incomplete row may not bridge
    // two different deadlines, instruments or speakers into one cluster.
    const found = bins.find(bin => bin.every(e => isDuplicateDevelopment(e, item)))
    if (found) found.push(item)
    else bins.push([item])
  }
  return bins.map(records => {
    const event = records[0]
    // A retained source review may have omitted the date's verified deadline,
    // but do not overwrite an existing differently dated deadline.
    const deadline = event.deadline || records.find(e => e.deadline)?.deadline || ''
    const evidence = evidenceOf(event)!
    const collected = records.some(e => evidenceOf(e) !== 'Historical review')
    return {
      event: deadline === event.deadline ? event : { ...event, deadline },
      kind: kindOf(event)!,
      evidence, collected, records, citations: uniqueSources(records),
      sectors: [...new Set(records.flatMap(e => e.sectors))],
      priority: records.some(e => e.priority),
    }
  }).sort((a,b) => b.event.date.localeCompare(a.event.date) || a.event.id.localeCompare(b.event.id))
}

export type DevelopmentFilters = { period: Period; includeHistory: boolean; kind?: string; market?: string; region?: string; sector?: string; search?: string; cutoff?: string }
export function filterDevelopments(all: Development[], f: DevelopmentFilters) {
  const range = developmentWindow(f.period, f.cutoff)
  const q = normal(f.search || '')
  return all.filter(d => {
    const e = d.event
    return e.date >= range.from && e.date < range.cutoff &&
      (f.includeHistory || d.collected) &&
      (!f.kind || d.kind === f.kind) && matchesMarket(e, f.market) &&
      (!f.region || associatedMarkets(e).some(m=>matchesRegion(m,f.region))) &&
      (!f.sector || d.sectors.includes(f.sector)) &&
      (!q || normal([
        ...associatedMarkets(e).flatMap(m=>[directory.get(m),m]), instruments.get(e.instrument)?.name,
        ...d.records.flatMap(x => [x.title, x.summary, x.topic, x.stage, x.proposition, e.deadline,
          people.get(x.actor)?.name, politics[x.id]?.text]),
      ].join(' ')).includes(q))
  })
}

/** Show confirmed targeted updates during the incomplete UTC day separately.
 * They are never counted as a completed weekly sweep or future deadline. */
export function reviewedCurrentDay(all:Development[],f:Omit<DevelopmentFilters,'cutoff'>){
  const day=reviewSnapshot.reviewedDayUtc
  if(!validDate(day)||day!==developmentCutoff)return []
  const next=isoDate(Date.parse(day)+msDay)
  return filterDevelopments(all,{...f,cutoff:next}).filter(d=>d.event.date===day&&d.evidence==='Current sweep')
}

export type DevelopmentGroup = { key: string; market: string; title: string; instrument: string; date: string; items: Development[] }
export function groupDevelopments(records: Development[]): DevelopmentGroup[] {
  const groups = new Map<string, DevelopmentGroup>()
  // Related questions and answers without instruments get the same thread key.
  // Same-instrument events share a card but their stages/people remain separate.
  for (const record of records) {
    const e = record.event
    const linked = related(e).filter(x => x.market === e.market)
    const question = linked.find(x => x.kind === 'Question')
    const linkKey = e.kind === 'Question' ? e.id : question?.id || e.target
    const ownKey = canonical(e.url) + '|' + e.date + '|' + normal(e.title)
    const id = e.instrument ? 'instrument:' + e.instrument : e.group ? 'thread:' + e.group : linkKey ? 'question:' + linkKey : 'record:' + ownKey
    const key = e.sharedDevelopment ? 'shared:' + e.sharedDevelopment : e.market + '|' + id
    let group = groups.get(key)
    if (!group) {
      group = {
        key, market: e.sharedDevelopment && e.market.startsWith('US-') ? 'US' : e.market,
        title: e.sharedDevelopmentTitle || instruments.get(e.instrument)?.name || question?.title || e.title.replace(/\s+/g,' ').trim(),
        instrument: e.instrument, date: e.date,
        items: [],
      }
      groups.set(key, group)
    }
    group.items.push(record)
    if (e.date > group.date) group.date = e.date
  }
  return [...groups.values()].sort((a,b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title))
}

export function distinctDevelopmentCount(records:Development[]) {return new Set(records.map(r=>r.event.sharedDevelopment||r.event.id)).size}
