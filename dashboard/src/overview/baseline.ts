import inventory from '../../data/markets.json' with {type:'json'}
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
// Countries visibly reconstructed from the supplied map, rather than listed
// by name in the legend. Small or mixed raster matches are tracked separately.
const reconstructed = {
  red: 'RU UG ZW'.split(' '),
  amber: 'NG KE AZ VE KZ UZ GE OM ET TZ CM SD KG IQ IS RS MD NI GL'.split(' '),
  purple: 'DZ GH CR'.split(' '),
  teal: [] as string[],
  grey: [] as string[],
}
const provisional = {
  red: ['AL'],
  amber: 'IL KW RW BH DJ FJ'.split(' '),
  purple: ['SV','LB'],
  teal: [] as string[],
  grey: [] as string[],
}
const activeAssignments = (band: keyof typeof targets) => [...named[band], ...reconstructed[band], ...provisional[band]]
const activeIds = new Set((['red','amber','purple','teal'] as const).flatMap(activeAssignments))
// The remaining inventory is intentionally N.A.; this is a dashboard scope
// designation, not a verified finding of minimal or state-controlled regulation.
const notApplicable = inventory.markets.map(r=>r.id).filter(id=>!activeIds.has(id))
const assignments = (band: keyof typeof targets) => band==='grey'?notApplicable:activeAssignments(band)
export const totals = (Object.keys(targets) as (keyof typeof targets)[]).map(
  (band) => ({
    band,
    reference: targets[band],
    named: named[band].length,
    reconstructed: reconstructed[band].length,
    provisional: provisional[band].length,
    assigned: assignments(band).length,
    missing: targets[band] - assignments(band).length,
  }),
)
export const recovered = totals.reduce((n, x) => n + x.assigned, 0)
export const verifiedReference = totals.reduce((n,x)=>n+x.named+x.reconstructed,0)
export const provisionalReference = totals.reduce((n,x)=>n+x.provisional,0)
export const activeReferenceTotal = targets.red+targets.amber+targets.purple+targets.teal
export const activeMapped = totals.filter(x=>x.band!=='grey').reduce((n,x)=>n+x.assigned,0)
export const provenance = 'User-supplied 2026 baseline'
export function starting(id: string): Band {
  if (id === 'EU') return 'red' // display group only, never an extra country
  return totals.find((x) => assignments(x.band).includes(id))?.band ?? 'none'
}
export function origin(id: string) {
  if (id === 'EU' || eu20.includes(id)) return 'EU group · 20 reference members'
  if (excluded.includes(id) || id.startsWith('US-') || id === 'CN')
    return 'Outside the 158-market reference'
  if (totals.some(x=>named[x.band].includes(id))) return 'Named in the reference'
  if (totals.some(x=>reconstructed[x.band].includes(id))) return 'Visually reconstructed from reference map'
  if (totals.some(x=>provisional[x.band].includes(id))) return 'Provisional reconstruction; small or mixed map pixels'
  return notApplicable.includes(id) ? 'N.A. for active market categorization; no legal conclusion inferred.' : 'Outside the market inventory'
}
export function label(band: Band, seed: boolean) {
  return seed && (band === 'none'||band === 'grey') ? 'N.A.' : bands[band][0]
}
export function mapColor(band: Band, seed: boolean) {
  return seed && band === 'none' ? bands.grey[1] : bands[band][1]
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
    .map((r) => ({ ...r, band: excluded.includes(r.id)?'grey':starting(r.id) }))
}
