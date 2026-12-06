// Weekly review queue helpers. Decisions stay in the browser.
// This module does not write regulations or market scores.

import { calendarIso } from './signalView.ts'

export interface ReviewQueueItem {
  title?: string
  url?: string
  source?: string
  published_at?: string
  snippet?: string
  action_type?: string
  confidence?: number
  reasoning?: string
  regulation_name?: string | null
  jurisdiction?: string | null
  status_change?: string | null
  summary?: string
  matched_regulation_id?: string | null
  is_signal?: boolean
  actor_name?: string | null
  office?: string | null
  actor_class?: string | null
  market_id?: string | null
  actor_weight?: number | null
  weight_band?: string | null
  specific_risk_or_mechanism?: boolean
  destination?: string
  urgent?: boolean
  needs_match?: boolean
  auto_applied?: boolean
  written_to_register?: boolean
}

export interface ReviewQueueFile {
  note: string
  signals: ReviewQueueItem[]
  review: ReviewQueueItem[]
  urgent_count: number
  discarded_count: number
}

export interface JurisdictionName {
  id: string
  name: string
}

export type ReviewBucket = 'signals' | 'review'
export type ReviewDecisionName = 'approved' | 'rejected'

export interface StoredReviewDecision {
  decision: ReviewDecisionName
  decided_at: string
}

export type ReviewDecisionMap = Record<string, StoredReviewDecision>

export interface ListedReviewItem {
  item: ReviewQueueItem
  id: string
  bucket: ReviewBucket
}

export interface ApprovedSignalRecord {
  id: string
  weight: number
  weight_band: 'high' | 'medium' | 'low'
  weight_rule: string
  person_name: string
  office: string
  organisation: string
  actor_class: string
  market_id: string
  market_name: string
  issue_or_focus: string
  issue_clusters: string[]
  specific_risk_or_mechanism: boolean
  evidence_extract: string
  source_file: string
  report_date: string
  article_date: string
  article_title: string
  article_outlet: string
  article_url: string
  mention_count: number
  urgent: boolean
  needs_match: boolean
  confidence: number | null
  bucket: ReviewBucket
}

const CODE_ALIASES: Record<string, string> = {
  uk: 'GB',
  eu: 'EU',
}

const NAME_ALIASES: Record<string, string> = {
  eu: 'European Union',
  uk: 'United Kingdom',
}

const ACTION_LABELS: Record<string, string> = {
  signal: 'Signal',
  existing_regulation_development: 'Existing instrument',
  existing_regulation_report: 'Report on an existing instrument',
  new_regulation_proposed: 'Proposed instrument',
  not_relevant: 'Not relevant',
}

const SHORT_MONTHS: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
}

export function plainText(value: string | null | undefined): string {
  return String(value || '')
    .replaceAll('\u2014', ' - ')
    .replaceAll('\u2013', ' - ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, ' ')
    .trim()
}

export function reviewItemKey(
  item: Pick<ReviewQueueItem, 'url' | 'title' | 'action_type' | 'destination'>,
  index: number,
): string {
  const url = (item.url || '').trim()
  if (url) return url
  return ['missing-url', item.destination || 'item', String(index), item.title || '', item.action_type || ''].join('|')
}

export function listReviewItems(queue: ReviewQueueFile): ListedReviewItem[] {
  const seen = new Map<string, number>()
  const rows: ListedReviewItem[] = []
  const push = (item: ReviewQueueItem, index: number, bucket: ReviewBucket) => {
    let id = reviewItemKey(item, index)
    const count = seen.get(id) ?? 0
    seen.set(id, count + 1)
    if (count > 0) id = `${id}#${count + 1}`
    rows.push({ item, id, bucket })
  }
  queue.signals.forEach((item, index) => push(item, index, 'signals'))
  queue.review.forEach((item, index) => push(item, index, 'review'))
  return rows
}

export function reviewArticleIso(publishedAt: string | null | undefined): string | null {
  const text = (publishedAt || '').trim()
  if (!text) return null
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(text)
  if (iso) return calendarIso(Number(iso[1]), Number(iso[2]), Number(iso[3]))
  const rfc = /^(?:[A-Za-z]{3},\s+)?(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})\b/.exec(text)
  if (!rfc) return null
  const month = SHORT_MONTHS[rfc[2].toLowerCase()]
  if (!month) return null
  return calendarIso(Number(rfc[3]), month, Number(rfc[1]))
}

export function formatCalendarDate(iso: string | null): string {
  if (!iso) return 'Date not recorded'
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!match) return 'Date not recorded'
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])))
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export function queueMarketLabel(
  item: Pick<ReviewQueueItem, 'market_id' | 'jurisdiction'>,
  jurisdictions: readonly JurisdictionName[],
): string {
  const byId = new Map(jurisdictions.map((row) => [row.id.toLowerCase(), row.name]))
  const byName = new Map(jurisdictions.map((row) => [row.name.toLowerCase(), row.name]))
  const candidates = [item.market_id, item.jurisdiction]
  for (const raw of candidates) {
    const text = (raw || '').trim()
    if (!text) continue
    const key = text.toLowerCase()
    const aliasId = CODE_ALIASES[key]
    if (aliasId && byId.has(aliasId.toLowerCase())) return byId.get(aliasId.toLowerCase()) || text
    if (byId.has(key)) return byId.get(key) || text
    if (byName.has(key)) return byName.get(key) || text
    if (NAME_ALIASES[key]) return NAME_ALIASES[key]
  }
  for (const raw of candidates) {
    const text = (raw || '').trim()
    if (text) return text
  }
  return 'Market not recorded'
}

export function actionLabel(action: string | null | undefined): string {
  const key = (action || '').trim()
  if (!key) return 'Action not recorded'
  return ACTION_LABELS[key] || key.replaceAll('_', ' ')
}

export function formatConfidence(value: number | null | undefined): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 'not recorded'
  return value.toFixed(2)
}

function weightBand(item: ReviewQueueItem): 'high' | 'medium' | 'low' {
  if (item.weight_band === 'high' || item.weight_band === 'medium' || item.weight_band === 'low') {
    return item.weight_band
  }
  return 'low'
}

export function approvedItemToSignal(
  row: ListedReviewItem,
  jurisdictions: readonly JurisdictionName[],
): ApprovedSignalRecord {
  const item = row.item
  const articleIso = reviewArticleIso(item.published_at) || ''
  const weight = typeof item.actor_weight === 'number' && Number.isFinite(item.actor_weight) ? item.actor_weight : 0
  const summary = plainText(item.summary || item.reasoning || '')
  return {
    id: `review:${row.id}`,
    weight,
    weight_band: weightBand(item),
    weight_rule: 'Approved in this browser from the weekly review queue. This does not change a market score.',
    person_name: plainText(item.actor_name || ''),
    office: plainText(item.office || ''),
    organisation: plainText(item.source || ''),
    actor_class: (item.actor_class || '').trim(),
    market_id: (item.market_id || item.jurisdiction || '').trim(),
    market_name: queueMarketLabel(item, jurisdictions),
    issue_or_focus: plainText(item.summary || item.regulation_name || ''),
    issue_clusters: [],
    specific_risk_or_mechanism: Boolean(item.specific_risk_or_mechanism),
    evidence_extract: summary,
    source_file: 'Weekly review queue',
    report_date: articleIso,
    article_date: articleIso,
    article_title: plainText(item.title || ''),
    article_outlet: plainText(item.source || ''),
    article_url: (item.url || '').trim(),
    mention_count: 1,
    urgent: item.urgent === true,
    needs_match: item.needs_match === true,
    confidence: typeof item.confidence === 'number' && Number.isFinite(item.confidence) ? item.confidence : null,
    bucket: row.bucket,
  }
}

export function normaliseDecisions(value: unknown): ReviewDecisionMap {
  if (!value || typeof value !== 'object') return {}
  const next: ReviewDecisionMap = {}
  for (const [key, row] of Object.entries(value as Record<string, unknown>)) {
    if (!key || !row || typeof row !== 'object') continue
    const decision = (row as { decision?: unknown }).decision
    const decidedAt = (row as { decided_at?: unknown }).decided_at
    if (decision !== 'approved' && decision !== 'rejected') continue
    if (typeof decidedAt !== 'string' || !decidedAt.trim()) continue
    next[key] = { decision, decided_at: decidedAt }
  }
  return next
}

export function withDecision(
  current: ReviewDecisionMap,
  id: string,
  decision: ReviewDecisionName,
  decidedAt: string,
): ReviewDecisionMap {
  return { ...current, [id]: { decision, decided_at: decidedAt } }
}

export function withoutDecision(current: ReviewDecisionMap, id: string): ReviewDecisionMap {
  if (!current[id]) return current
  const next = { ...current }
  delete next[id]
  return next
}

export function approvedSignals(
  queue: ReviewQueueFile,
  decisions: ReviewDecisionMap,
  jurisdictions: readonly JurisdictionName[],
): ApprovedSignalRecord[] {
  return listReviewItems(queue)
    .filter((row) => decisions[row.id]?.decision === 'approved')
    .map((row) => approvedItemToSignal(row, jurisdictions))
    .sort((left, right) => (
      Number(right.urgent) - Number(left.urgent)
      || (right.confidence ?? -1) - (left.confidence ?? -1)
      || left.article_title.localeCompare(right.article_title, 'en-GB')
    ))
}

export function exportApprovals(
  queue: ReviewQueueFile,
  decisions: ReviewDecisionMap,
  exportedAt: string,
): string {
  const rows = listReviewItems(queue).flatMap((row) => {
    const decision = decisions[row.id]
    if (!decision) return []
    return [{
      id: row.id,
      decision: decision.decision,
      decided_at: decision.decided_at,
      bucket: row.bucket,
      title: plainText(row.item.title || ''),
      url: (row.item.url || '').trim(),
      destination: row.item.destination || row.bucket,
      urgent: row.item.urgent === true,
      needs_match: row.item.needs_match === true,
      action_type: row.item.action_type || '',
      confidence: typeof row.item.confidence === 'number' ? row.item.confidence : null,
      market_id: row.item.market_id || '',
      jurisdiction: row.item.jurisdiction || '',
      summary: plainText(row.item.summary || ''),
    }]
  })
  return JSON.stringify({
    schema: 'global-trust-and-safety-dashboard.review-approvals',
    exported_at: exportedAt,
    note: 'Decisions from this browser. They are not written into regulations, market scores or the instrument list.',
    queue: {
      signals: queue.signals.length,
      review: queue.review.length,
      urgent_count: queue.urgent_count,
      discarded_count: queue.discarded_count,
    },
    decision_count: rows.length,
    approved_count: rows.filter((row) => row.decision === 'approved').length,
    rejected_count: rows.filter((row) => row.decision === 'rejected').length,
    decisions: rows,
  }, null, 2)
}
