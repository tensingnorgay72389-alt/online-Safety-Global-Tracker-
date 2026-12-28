import evidence from './mediaSpectrumEvidence.json' with {type:'json'}
import { classifyExplicitStance } from './spectrumModel.ts'

// Scope recorded by two targeted public-media sweeps on December 28, 2026.
// A searched market does not establish complete source coverage.
export const mediaSearchDate = '2026-12-28'
export const mediaSearchScope = ['AE','AU','BR','CA','EU','GB','ID','IN','JP','KH','KR','LA','MX','MY','NP','PH','PK','SA','SG','TH','TR','US','VN'] as const
const limits: Partial<Record<typeof mediaSearchScope[number],string>> = {
  AE:'Six additional classified, directly retrieved positions from two FNC members; one reported parliamentary question and one regulator explanation, without a verified individual answer.',
  KH:'Additional state news agency and an independently attributed ministry official statement on draft child protection legislation; full parliamentary records remain a gap.',
  KR:'Five legislators made a jointly attributed statement; separate individual views were not established. Three additional hearing questions and explicit regulator replies were identified in attributed reporting.',
  NP:'One additional named House intervention; attributed media corroborated by the official speaker locator, no verbatim speech or individual government answer.',
  PK:'Added independent attributed reporting on a provincial resolution, committee scrutiny and the PTA chairman’s enforcement constraints; no individual government answer verified.',
  PH:'Seven additional attributed political or ministerial records address gaming safety, age tiers, local representation and responsibilities.',
  LA:'Prime minister’s position on online content verified. No additional game or AI companion position verified.',
  SA:'One named NCA Governor statement in media reporting on child cybersecurity; formal parliamentary and enforcement evidence remains limited.',
  VN:'One regulatory explanation did not establish a personal stance.',
  TR:'An independently attributed interview with AI research committee chair Fatih Dönmez; full two-year political and media coverage remains open.',
  GB:'One consultation explanation did not establish a personal stance.',
}
const media = evidence.filter(e => e.stanceEvidence === 'media-interview' || e.stanceEvidence === 'media-report')
const official = evidence.filter(e => e.stanceEvidence === 'official-transcript')
const unknown = (e: typeof media[number]) => classifyExplicitStance(e.stance) === 'Not classified'
export const mediaAuditRows = mediaSearchScope.map(market => {
  const items = media.filter(e => e.market === market)
  return {
    market,
    interviews: items.filter(e => e.stanceEvidence === 'media-interview').length,
    reports: items.filter(e => e.stanceEvidence === 'media-report').length,
    unknown: items.filter(unknown).length,
    official: official.filter(e => e.market === market).length,
    result: limits[market] || 'New dated, named media evidence verified.',
  }
})
export const mediaAuditSummary = {
  marketsSearched: mediaAuditRows.length,
  marketsWithEvidence: mediaAuditRows.filter(row => row.interviews + row.reports > 0).length,
  mediaRecords: new Set(media.map(e => e.id)).size,
  unknown: media.filter(unknown).length,
  officialRecords: new Set(official.map(e=>e.id)).size,
}
