import type { Actor, Item } from './model.ts'
import { turkeyPolicyPositions } from './turkeyPolicyPositions.ts'
import { reviewedPolicyPositions, excludedSpectrumEvents, type ReviewedPosition } from './reviewedPolicyPositions.ts'

export const spectrumBands = ['Strongly opposed', 'Opposed', 'Qualified opposition', 'Neutral', 'Qualified support', 'Supportive', 'Strongly supportive', 'Mixed / conditional', 'Not classified'] as const
export type SpectrumBand = typeof spectrumBands[number]
export type SpectrumProposition = { id: string; label: string; instrument: string; mode: 'instrument' | 'exact' | 'issue'; proposition: string; evidenceCount: number; actorCount: number }
export type SpectrumEvidence = { item: Item; band: SpectrumBand; url: string }
export type SpectrumRow = { actor: Actor; band: SpectrumBand; evidence: SpectrumEvidence[] }
const normalize = (s: string) => s.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase()
const question = (e: Item) => /question|petition|procedural|roster/i.test(e.kind) || /^(?:question|request(?:s|ed)? explanation|procedural)/i.test(e.stance)
type SourceCheck = (url: string, item?: Item) => boolean
export function spectrumSourceAccepted(url: string, item: Item | undefined, primarySafe: (url: string) => boolean, canonicalSafe: (url: string) => string) {
  if (item?.stanceEvidence === 'media-interview' || item?.stanceEvidence === 'media-report' || item?.stanceEvidence === 'party-statement' || item?.stanceEvidence === 'indexed-party-statement' || item?.stanceEvidence === 'mirrored-transcript') {
    const safe = canonicalSafe(url)
    return !!safe && safe.startsWith('https://')
  }
  return primarySafe(url)
}
const eligible = (e: Item, safe: SourceCheck) => !!e.actor && !!e.proposition.trim() && !!e.stance.trim() && !question(e) && safe(e.url, e)
const statementKey = (e: Item) => [e.actor, pkey(e), e.date, normalize(e.stance), e.statementKey || e.source || e.url].join('|')
export const orderedSpectrumBandCount = 7
export function spectrumSourceLabel(e: Item) {
  return e.stanceEvidence === 'mirrored-transcript' ? 'Manually reviewed independent parliamentary transcript reproduction' : e.stanceEvidence === 'indexed-official-transcript' ? 'Indexed official parliamentary transcript; direct retrieval unavailable' : e.stanceEvidence === 'indexed-party-statement' ? 'Indexed political group statement; direct access restricted' : e.stanceEvidence === 'party-statement' ? 'Political group statement' : e.stanceEvidence === 'media-interview' ? 'Attributed media interview' :
    e.stanceEvidence === 'media-report' ? 'Attributed media reporting' : e.stanceEvidence === 'official-transcript' ? 'Official parliamentary transcript' : 'Recorded source'
}

// Do not infer polarity from topic, party, office, sentiment, summaries or proximity.
export function classifyExplicitStance(stance: string): SpectrumBand {
  const s = normalize(stance)
  if (/^(?:mixed|ambivalent|conditional support)\b/.test(s)) return 'Mixed / conditional'
  if (/^(?:strongly supports?|strong support)\b/.test(s)) return 'Strongly supportive'
  if (/^(?:strongly opposes?|strong opposition)\b/.test(s)) return 'Strongly opposed'
  if (/^qualified support\b/.test(s)) return 'Qualified support'
  if (/^qualified opposition\b/.test(s)) return 'Qualified opposition'
  if (/^(?:explicitly )?(?:neutral|no position|neither supports nor opposes)\b/.test(s) && !/no position/.test(s)) return 'Neutral'
  if (/^supports?\b/.test(s)) {
    if (/\b(?:but|provided that|conditional on|only if|with amendments|as amended|while opposing|opposes?|subject to)\b/.test(s)) return 'Mixed / conditional'
    return 'Supportive'
  }
  if (/^opposes?\b/.test(s)) return 'Opposed'
  return 'Not classified'
}

// For an instrument-wide proposition, an explicit bill/passage stance is required.
// Support for a specific provision or amendment must not be promoted to whole-bill stance.
export function instrumentStance(e: Item): SpectrumBand {
  const s = normalize(e.stance)
  if (/^(?:strongly )?supports? (?:the )?(?:bill|passage|enactment|adoption)(?:\b|$)/.test(s)) return classifyExplicitStance(s)
  if (/^(?:strongly )?opposes? (?:the )?(?:bill|passage|enactment|adoption)(?:\b|$)/.test(s)) return classifyExplicitStance(s)
  if (/^(?:neutral (?:on|toward) (?:the )?bill|mixed (?:position|views) on (?:the )?bill|conditional support (?:for|of) (?:the )?bill)\b/.test(s)) return classifyExplicitStance(s)
  return 'Not classified'
}

export const positionInstrument = (e:Item) => e.instrument || e.relatedInstrument || ''
// The spectrum derives comparable policy questions from source-reviewed statements.
// Original event records remain untouched for the timeline and issue-focus view.
export function positionItems(items: Item[]): Item[] {
  return items.flatMap(e => {
    if(excludedSpectrumEvents[e.id]) return [{...e,stance:'',positionRationale:''}]
    const uniqueMappings=new Map<string,ReviewedPosition>()
    for(const p of [...(turkeyPolicyPositions[e.id]||[]),...(reviewedPolicyPositions[e.id]||[])])uniqueMappings.set(p.instrument+'|'+normalize(p.proposition),p)
    const mapped=[...uniqueMappings.values()]
    return mapped.length ? mapped.map(p => ({...e, instrument:p.instrument, relatedInstrument:'', proposition:p.proposition, stance:p.stance,
      positionRationale:p.rationale, url:p.url || e.url, stanceEvidence:p.stanceEvidence || (e.kind==='Debate' ? 'official-transcript' : e.stanceEvidence)})) : [e]
  })
}

const pkey = (e: Item) => 'exact:' + JSON.stringify([positionInstrument(e), normalize(e.proposition)])
const ikey = (e: Item) => 'instrument:' + positionInstrument(e)
const issuekey = (e: Item) => 'issue:'+normalize(e.proposition)
export function availablePropositions(items: Item[], actorIds: Set<string>, instrumentNames: Map<string, {name: string}>, safe: SourceCheck): SpectrumProposition[] {
  const out = new Map<string, SpectrumProposition>()
  const actorsByOption=new Map<string,Set<string>>()
  const add = (p: SpectrumProposition, actor:string) => {
    const roster=actorsByOption.get(p.id)||new Set<string>()
    roster.add(actor)
    actorsByOption.set(p.id,roster)
    const prior=out.get(p.id)
    if(prior){prior.evidenceCount++;prior.actorCount=roster.size}
    else out.set(p.id,{...p,actorCount:roster.size})
  }
  const seen = new Set<string>()
  const issueInstruments=new Map<string,Set<string>>()
  for(const e of items){
    if(!actorIds.has(e.actor)||!eligible(e,safe)||classifyExplicitStance(e.stance)==='Not classified')continue
    const key=issuekey(e), refs=issueInstruments.get(key)||new Set<string>()
    refs.add(positionInstrument(e));issueInstruments.set(key,refs)
  }
  for (const e of items) {
    if (!actorIds.has(e.actor) || !eligible(e, safe) || seen.has(statementKey(e))) continue
    seen.add(statementKey(e))
    if (classifyExplicitStance(e.stance) !== 'Not classified') add({
      id: pkey(e), mode: 'exact', label: e.proposition, proposition: e.proposition, instrument: positionInstrument(e), evidenceCount: 1, actorCount:1,
    }, e.actor)
    if(classifyExplicitStance(e.stance)!=='Not classified' && (issueInstruments.get(issuekey(e))?.size||0)>1)
      add({id:issuekey(e),mode:'issue',label:'Across instruments: '+e.proposition,proposition:e.proposition,instrument:'',evidenceCount:1,actorCount:1},e.actor)
    const name = instrumentNames.get(positionInstrument(e))?.name
    if (name && instrumentStance(e) !== 'Not classified') add({
      id: ikey(e), mode: 'instrument', label: 'Pass / adopt: ' + name,
      proposition: 'Support passage or adoption of the named instrument, as discussed in the evidence. Conditional support is shown separately.',
      instrument: positionInstrument(e), evidenceCount: 1, actorCount:1,
    }, e.actor)
  }
  return [...out.values()].filter(p=>p.mode!=='issue'||p.actorCount>1).sort((a,b) => b.actorCount-a.actorCount || b.evidenceCount-a.evidenceCount || Number(b.mode === 'instrument') - Number(a.mode === 'instrument') || a.label.localeCompare(b.label))
}
export function spectrumRows(actors: Actor[], items: Item[], selected: SpectrumProposition, safe: SourceCheck): SpectrumRow[] {
  const eligibleActors = new Map(actors.map(a => [a.id, a]))
  const evidence = new Map<string, SpectrumEvidence[]>()
  const seen = new Set<string>()
  for (const item of items) {
    if (!eligibleActors.has(item.actor) || !eligible(item, safe) || seen.has(statementKey(item))) continue
    seen.add(statementKey(item))
    if ((selected.mode === 'instrument' ? ikey(item) : selected.mode==='issue' ? issuekey(item) : pkey(item)) !== selected.id) continue
    const band = selected.mode === 'instrument' ? instrumentStance(item) : classifyExplicitStance(item.stance)
    if (band === 'Not classified') continue
    const list = evidence.get(item.actor) || []
    list.push({item, band, url: item.url})
    evidence.set(item.actor, list)
  }
  return actors.map(actor => {
    const refs = (evidence.get(actor.id) || []).sort((a,b) => b.item.date.localeCompare(a.item.date))
    const bands = new Set(refs.map(x => x.band))
    // Do not erase a conflicting earlier recorded stance with a later one.
    const supportive = ['Qualified support', 'Supportive', 'Strongly supportive']
    const opposed = ['Qualified opposition', 'Opposed', 'Strongly opposed']
    // Different strengths alone are not opposite positions. Keep the most cautious
    // evidenced classification; contradictory directions stay mixed.
    const band: SpectrumBand = bands.size <= 1 ? refs[0]?.band || 'Not classified' :
      [...bands].every(b => supportive.includes(b)) ? supportive.find(b => bands.has(b as SpectrumBand)) as SpectrumBand :
      [...bands].every(b => opposed.includes(b)) ? opposed.find(b => bands.has(b as SpectrumBand)) as SpectrumBand :
      'Mixed / conditional'
    return {actor, band, evidence: refs}
  }).sort((a,b) => a.actor.name.localeCompare(b.actor.name))
}
