import {legalReviewDispositions} from './legalReviewDispositions.ts'
import { duties, historical, isPrimary, laws, reviewedCorrections, type Item } from './model.ts'
import { detailedLaws, versionedLawDuties } from './reviewedSummaries.ts'

type InlinePoint = { text: string; sector?: string; provision?: string }
export type InlineObligations = {
  label: string
  status: string
  scope?: string
  tierNote: string
  versionNote: string
  points: InlinePoint[]
  sources: { url: string; title: string }[]
}
const legalKinds = new Set(['Legislation', 'Consultation', 'Policy', 'Guidance', 'Implementation', 'Milestone', 'Deadline', 'Emerging policy'])
export const isObligationCard = (e: Item) =>
  e.kind === 'Legislation' || (legalKinds.has(e.kind) && !!e.instrument)

export function inlineObligations(e: Item): InlineObligations | null {
  if (!isObligationCard(e)) return null
  const id = e.instrument
  const h = historical.find(p => p.id === id) || reviewedCorrections[id]
  const law = laws.find(l => l.id === id)
  const versioned = versionedLawDuties[e.id]
  const d = versioned || detailedLaws[id]
  const initial = duties[id]
  const status = h?.status || law?.status.replaceAll('_', ' ') || ''
  // These profiles are instrument-level snapshots, not version-by-version
  // redlines. Never infer that the same obligations applied at an earlier
  // milestone, or will be new/unchanged under a future amendment.
  const versionSpecificFuture = (!!versioned && versioned.supplemental?.some(s => /future (?:text|version)/i.test(s.title))) ||
    (/future|not yet operative|scheduled|not yet effective/i.test(e.stage + ' ' + e.summary) &&
      /amend|version/i.test(e.stage + ' ' + e.summary))
  const versionNote = versioned
    ? versionSpecificFuture
      ? 'Future amendment/version: these points specifically describe the reviewed future amendment. They are not operative before its recorded effective date; consult the instrument profile for existing duties.'
      : 'These points are specific to the reviewed version or amendment linked to this event; consult the instrument profile for other applicable duties.'
    : versionSpecificFuture
      ? 'Future amendment/version: the points below describe the reviewed instrument or existing provisions, not verified new obligations under this future version. Amendment-specific changes require separate review.'
      : 'Instrument profile summary, not a version-specific list of changes or a claim that all points applied on this event date.'
  if (d) {
    const order = ['Social media', 'Video games', 'AI companions', 'General / other']
    return {
      label: legalReviewDispositions[id]?.label || (versioned ? (versionSpecificFuture ? 'Future amendment obligations / provisions · version-specific review' : 'Version-specific obligations / provisions · primary-source review') : 'Key obligations / provisions · primary-source review'),
      status,
      scope: d.scope,
      tierNote: d.tierNote,
      versionNote: legalReviewDispositions[id]?.note || versionNote,
      points: [...d.points].sort((a,b) => order.indexOf(a.sector) - order.indexOf(b.sector)).slice(0,10),
      sources: [
        { url: d.source, title: legalReviewDispositions[id] ? 'Reviewed scope source' : 'Reviewed instrument' },
        ...(d.supplemental || []),
      ].filter(s => isPrimary(s.url)),
    }
  }
  if(legalReviewDispositions[id]) {const gap=legalReviewDispositions[id];return {label:gap.label,status,tierNote:gap.note,versionNote:'No binding provision summary asserted.',points:[],sources:[{url:gap.source,title:'Official evidence'}]}}
  if (h?.points.length && h.sources.some(isPrimary)) return {
    label: 'Selected reviewed provisions · partial coverage',
    status,
    scope: h.scope,
    tierNote: 'Risk tiers and full applicability have not been separately reviewed.',
    versionNote,
    points: h.points.slice(0,10).map(text => ({text})),
    sources: h.sources.filter(isPrimary).map((url,i) => ({url, title: 'Evidence ' + (i+1)})),
  }
  if (initial?.points.length && law?.source_url && isPrimary(law.source_url)) return {
    label: 'Initial provision review · ' + initial.basis,
    status,
    scope: initial.scope,
    tierNote: 'Risk-tier coverage requires further review.',
    versionNote,
    points: initial.points.slice(0,10).map(text => ({text})),
    sources: [{url: law.source_url, title: 'Register source'}],
  }
  return {
    label: 'Obligations / provisions not reviewed',
    status,
    tierNote: '',
    versionNote: 'No source-reviewed provision summary linked to this card yet. No binding duty asserted.',
    points: [],
    sources: [],
  }
}

// First displayed legal event per instrument is expanded; subsequent milestones
// still show a short point-form preview and have keyboard-accessible disclosure.
export function firstObligationCard(items: Item[]): Set<string> {
  const seen = new Set<string>()
  return new Set(items.filter(e => {
    if (!isObligationCard(e) || !e.instrument) return false
    const key = e.instrument + '|' + (versionedLawDuties[e.id]?.source || 'instrument-profile')
    if (seen.has(key)) return false
    seen.add(key)
    return true
  }).map(e => e.id))
}
