import {
  bands,
  markets,
  members,
  type Area,
  type Band,
  type Lens,
  type Market,
  type Sector,
} from './assessments.ts'

// Transcribed from the supplied 2026 Heat and Tension Mapping reference.
// Aggregate counts are independent of the recorded country assignments.
export const targets = { red: 35, amber: 38, purple: 15, teal: 7, grey: 63 }
export const excluded = 'BE CY EE LV LU MT SI'.split(' ')
export const eu20 = members.filter((id) => !excluded.includes(id))
const named = {
  red: [...eu20, ...'GB US AU BR SG ID IN MY KR TH NP'.split(' ')],
  amber: 'MX TR AE VN JP PK SA QA EG JO LK NO ZA'.split(' '),
  purple: 'BD KH LA BN CL AR EC BO UY UA'.split(' '),
  teal: 'CA NZ PH CO CH PE DO'.split(' '),
  grey: [] as string[],
}
export const totals = (Object.keys(targets) as (keyof typeof targets)[]).map(
  (band) => ({
    band,
    reference: targets[band],
    assigned: named[band].length,
    missing: targets[band] - named[band].length,
  }),
)
export const recovered = totals.reduce((n, x) => n + x.assigned, 0)
export const provenance = 'User-supplied 2026 baseline'
export function starting(id: string): Band {
  if (id === 'EU') return 'red' // display group only, never an extra country
  return totals.find((x) => named[x.band].includes(id))?.band ?? 'none'
}
export function origin(id: string) {
  if (id === 'EU' || eu20.includes(id)) return 'EU group · 20 reference members'
  if (excluded.includes(id) || id.startsWith('US-') || id === 'CN')
    return 'Outside the 158-market reference'
  return starting(id) === 'none'
    ? 'Baseline not established'
    : 'Named in the reference'
}
export function label(band: Band, seed: boolean) {
  return seed && band === 'none' ? 'Baseline not established' : bands[band][0]
}
export function comparison(id: string, reviewed: Band) {
  if (starting(id) === 'none') return origin(id)
  if (reviewed === 'none') return 'Awaiting independent assessment'
  if (reviewed === starting(id)) return 'Same category in the reviewed sample'
  if (id === 'IN')
    return 'The reference records enforcement. The review confirms intermediary duties but still needs enforcement evidence for the amended rules.'
  if (id === 'CA')
    return 'The reference highlights a draft. Existing general privacy and internet-service reporting are tracked separately and do not alter the sector-specific category.'
  return 'Different evidence scope or enforcement coverage. No legal change inferred.'
}
export function useStartingView(
  lens: Lens,
  area: Area,
  sector: Sector[],
  requested: boolean,
) {
  return requested && lens === 'safety' && area !== 'us' && !sector.length
}
export function displayMarkets(
  area: Area | 'inventory',
  lens: Lens,
  sector: Sector[],
  requested: boolean,
): Market[] {
  const rows = markets(area, lens, sector)
  if (
    !useStartingView(
      lens,
      area === 'inventory' ? 'world' : area,
      sector,
      requested,
    )
  )
    return rows
  return rows
    .filter((r) => !excluded.includes(r.id))
    .map((r) => ({ ...r, band: starting(r.id) }))
}
