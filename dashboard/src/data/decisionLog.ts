// Private decision log and weekly disagreement report.
// Computed in the browser. Nothing here is uploaded or written to the public site.

import {
  listReviewItems,
  plainText,
  REASON_OPTIONS,
  reasonLabel,
  type ReasonCode,
  type ReviewBucket,
  type ReviewDecisionMap,
  type ReviewDecisionName,
  type ReviewQueueFile,
  type ReviewQueueItem,
  type StoredReviewDecision,
} from './reviewQueue.ts'

export const DECISION_LOG_SCHEMA = 'global-trust-and-safety-dashboard.decision-log'
export const DECISION_LOG_VERSION = 1
export const DISAGREEMENT_REPORT_SCHEMA = 'global-trust-and-safety-dashboard.disagreement-report'
export const DISAGREEMENT_REPORT_VERSION = 1

export const DECISION_LOG_NOTE =
  'Private decisions from this browser. They are not written into regulations, market scores or the public site.'

export const DISAGREEMENT_REPORT_NOTE =
  'Private comparison of decisions with the model routes in the current review queue. This report is not written to the public site, regulations or market scores.'

export const AGREEMENT_DEFINITION =
  'A decision agrees with the model when a queued signal is accepted or when an item that needs a closer look is rejected. Any other decision disagrees. Items with no decision are left out of the rate.'

// Same threshold the classifier uses to flag an item urgent.
export const HIGH_CONFIDENCE = 0.85

export interface DecisionLogEntry {
  decided_at: string
  item_id: string
  in_current_queue: boolean
  model_route: ReviewBucket | null
  confidence: number | null
  urgent: boolean | null
  action_type: string | null
  status_change: string | null
  needs_match: boolean | null
  is_signal: boolean | null
  matched_regulation_id: string | null
  destination: string | null
  jurisdiction: string | null
  market_id: string | null
  regulation_name: string | null
  title: string | null
  url: string | null
  decision: ReviewDecisionName
  reason_code: ReasonCode | null
  reason_text: string | null
}

export interface RateBlock {
  agreed: number
  disagreed: number
  decided: number
  percent: number | null
}

export interface RouteBlock extends RateBlock {
  accept_count: number
  reject_count: number
}

export interface ReportItem {
  item_id: string
  title: string
  url: string
  model_route: ReviewBucket
  confidence: number | null
  urgent: boolean
  decision: ReviewDecisionName
  reason_code: ReasonCode | null
  reason_text: string | null
  decided_at: string
}

export interface ReasonBreakdownRow {
  reason_code: ReasonCode | null
  label: string
  count: number
}

export interface DisagreementReport {
  schema: typeof DISAGREEMENT_REPORT_SCHEMA
  schema_version: typeof DISAGREEMENT_REPORT_VERSION
  generated_at: string
  note: string
  agreement_definition: string
  queue: {
    signals: number
    review: number
    total: number
    urgent_count: number
    discarded_count: number
  }
  decided_count: number
  accept_count: number
  reject_count: number
  undecided_count: number
  agreement: {
    overall: RateBlock
    by_route: {
      signals: RouteBlock
      review: RouteBlock
    }
  }
  rejected_high_confidence_or_urgent: ReportItem[]
  accepted_review_items: ReportItem[]
  reason_breakdown: ReasonBreakdownRow[]
  log_entries_not_in_queue: number
  summary: string[]
}

function finiteNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function textOrNull(value: string | null | undefined): string | null {
  const text = (value || '').trim()
  return text || null
}

function classificationOf(item: ReviewQueueItem, bucket: ReviewBucket) {
  return {
    model_route: bucket,
    confidence: finiteNumber(item.confidence),
    urgent: item.urgent === true,
    action_type: (item.action_type || '').trim(),
    status_change: textOrNull(item.status_change),
    needs_match: item.needs_match === true,
    is_signal: item.is_signal === true,
    matched_regulation_id: textOrNull(item.matched_regulation_id),
    destination: (item.destination || bucket).trim(),
    jurisdiction: textOrNull(item.jurisdiction),
    market_id: textOrNull(item.market_id),
    regulation_name: plainText(item.regulation_name || ''),
    title: plainText(item.title || ''),
    url: (item.url || '').trim(),
  }
}

function emptyClassification() {
  return {
    model_route: null,
    confidence: null,
    urgent: null,
    action_type: null,
    status_change: null,
    needs_match: null,
    is_signal: null,
    matched_regulation_id: null,
    destination: null,
    jurisdiction: null,
    market_id: null,
    regulation_name: null,
    title: null,
    url: null,
  }
}

function entryFrom(
  itemId: string,
  stored: StoredReviewDecision,
  fields: ReturnType<typeof classificationOf> | ReturnType<typeof emptyClassification>,
  inQueue: boolean,
): DecisionLogEntry {
  return {
    decided_at: stored.decided_at,
    item_id: itemId,
    in_current_queue: inQueue,
    ...fields,
    decision: stored.decision,
    reason_code: stored.reason_code,
    reason_text: stored.reason_text,
  }
}

export function decisionLogEntries(queue: ReviewQueueFile, decisions: ReviewDecisionMap): DecisionLogEntry[] {
  const items = listReviewItems(queue)
  const known = new Set(items.map((row) => row.id))
  const matched = items.flatMap((row) => {
    const stored = decisions[row.id]
    if (!stored) return []
    return [entryFrom(row.id, stored, classificationOf(row.item, row.bucket), true)]
  })
  const older = Object.entries(decisions).flatMap(([itemId, stored]) => {
    if (known.has(itemId)) return []
    return [entryFrom(itemId, stored, emptyClassification(), false)]
  })
  return [...matched, ...older].sort(byTime)
}

export function exportDecisionLog(
  queue: ReviewQueueFile,
  decisions: ReviewDecisionMap,
  exportedAt: string,
): string {
  const decisionsOut = decisionLogEntries(queue, decisions)
  return JSON.stringify({
    schema: DECISION_LOG_SCHEMA,
    schema_version: DECISION_LOG_VERSION,
    exported_at: exportedAt,
    note: DECISION_LOG_NOTE,
    queue: {
      signals: queue.signals.length,
      review: queue.review.length,
      urgent_count: queue.urgent_count,
      discarded_count: queue.discarded_count,
    },
    decision_count: decisionsOut.length,
    accept_count: decisionsOut.filter((row) => row.decision === 'accept').length,
    reject_count: decisionsOut.filter((row) => row.decision === 'reject').length,
    in_current_queue_count: decisionsOut.filter((row) => row.in_current_queue).length,
    decisions: decisionsOut,
  }, null, 2)
}

function agrees(route: ReviewBucket, decision: ReviewDecisionName): boolean {
  return (route === 'signals' && decision === 'accept') || (route === 'review' && decision === 'reject')
}

function percent(agreed: number, decided: number): number | null {
  if (decided === 0) return null
  return Math.floor((agreed * 100 + Math.floor(decided / 2)) / decided)
}

function rateBlock(agreed: number, decided: number): RateBlock {
  return {
    agreed,
    disagreed: decided - agreed,
    decided,
    percent: percent(agreed, decided),
  }
}

function byTime<T extends { decided_at: string, item_id: string }>(left: T, right: T): number {
  if (left.decided_at < right.decided_at) return -1
  if (left.decided_at > right.decided_at) return 1
  if (left.item_id < right.item_id) return -1
  if (left.item_id > right.item_id) return 1
  return 0
}

function isHighConfidenceOrUrgent(confidence: number | null, urgent: boolean): boolean {
  return urgent || (confidence !== null && confidence >= HIGH_CONFIDENCE)
}

function headline(block: RateBlock): string {
  if (block.decided === 0 || block.percent === null) {
    return 'No decision in this queue yet, so there is no agreement rate.'
  }
  const noun = block.decided === 1 ? 'decided item' : 'decided items'
  return `Agreement is ${block.agreed} of ${block.decided} ${noun} (${block.percent} per cent).`
}

function routeLine(label: string, block: RateBlock): string {
  if (block.decided === 0) return `${label}: no decided item.`
  const noun = block.decided === 1 ? 'decided item' : 'decided items'
  const verb = block.decided === 1 ? 'agrees' : 'agree'
  return `${label}: ${block.agreed} of ${block.decided} ${noun} ${verb}.`
}

function undecidedLine(queueTotal: number, count: number): string {
  if (queueTotal === 0) return 'The review queue has no items.'
  if (count === 0) return 'Every queued item has a decision.'
  if (count === 1) return '1 item has no decision.'
  return `${count} items have no decision.`
}

function rejectedLine(count: number): string {
  if (count === 0) return 'No rejected item was high confidence or urgent.'
  if (count === 1) return '1 rejected item was high confidence or urgent.'
  return `${count} rejected items were high confidence or urgent.`
}

function acceptedReviewLine(count: number): string {
  if (count === 0) return 'No accepted item was held for a closer look.'
  if (count === 1) return '1 accepted item was held for a closer look.'
  return `${count} accepted items were held for a closer look.`
}

function reasonLine(rows: ReasonBreakdownRow[]): string {
  if (rows.length === 0) return 'No reason was recorded.'
  const parts = rows.map((row) => `${row.label} ${row.count}.`)
  return `Reasons: ${parts.join(' ')}`
}

function notInQueueLine(count: number): string | null {
  if (count === 0) return null
  if (count === 1) return '1 saved decision is not in this queue.'
  return `${count} saved decisions are not in this queue.`
}

function summaryLines(report: Omit<DisagreementReport, 'summary'>): string[] {
  const lines = [
    headline(report.agreement.overall),
    routeLine('Queued signals', report.agreement.by_route.signals),
    routeLine('Needs a closer look', report.agreement.by_route.review),
    `Accepted ${report.accept_count}. Rejected ${report.reject_count}.`,
    undecidedLine(report.queue.total, report.undecided_count),
    rejectedLine(report.rejected_high_confidence_or_urgent.length),
    acceptedReviewLine(report.accepted_review_items.length),
    reasonLine(report.reason_breakdown),
  ]
  const older = notInQueueLine(report.log_entries_not_in_queue)
  if (older) lines.push(older)
  return lines
}

export function buildDisagreementReport(
  queue: ReviewQueueFile,
  decisions: ReviewDecisionMap,
  generatedAt: string,
): DisagreementReport {
  const items = listReviewItems(queue)
  const known = new Set(items.map((row) => row.id))
  let logEntriesNotInQueue = 0
  for (const itemId of Object.keys(decisions)) {
    if (!known.has(itemId)) logEntriesNotInQueue += 1
  }

  const matched = items.flatMap((row) => {
    const stored = decisions[row.id]
    if (!stored) return []
    const fields = classificationOf(row.item, row.bucket)
    return [{
      row,
      stored,
      fields,
      agrees: agrees(row.bucket, stored.decision),
    }]
  })

  const routes: ReviewBucket[] = ['signals', 'review']
  const byRoute = {
    signals: emptyRoute(),
    review: emptyRoute(),
  }
  for (const route of routes) {
    const rows = matched.filter((entry) => entry.row.bucket === route)
    const agreed = rows.filter((entry) => entry.agrees).length
    byRoute[route] = {
      ...rateBlock(agreed, rows.length),
      accept_count: rows.filter((entry) => entry.stored.decision === 'accept').length,
      reject_count: rows.filter((entry) => entry.stored.decision === 'reject').length,
    }
  }

  const agreed = matched.filter((entry) => entry.agrees).length
  const reasonCounts = new Map<ReasonCode | null, number>()
  for (const entry of matched) {
    const code = entry.stored.reason_code
    reasonCounts.set(code, (reasonCounts.get(code) ?? 0) + 1)
  }
  const reasonBreakdown: ReasonBreakdownRow[] = []
  for (const option of REASON_OPTIONS) {
    const count = reasonCounts.get(option.code) ?? 0
    if (count > 0) reasonBreakdown.push({ reason_code: option.code, label: option.label, count })
  }
  const missingReason = reasonCounts.get(null) ?? 0
  if (missingReason > 0) {
    reasonBreakdown.push({ reason_code: null, label: reasonLabel(null), count: missingReason })
  }

  const toReportItem = (entry: (typeof matched)[number]): ReportItem => ({
    item_id: entry.row.id,
    title: entry.fields.title,
    url: entry.fields.url,
    model_route: entry.row.bucket,
    confidence: entry.fields.confidence,
    urgent: entry.fields.urgent,
    decision: entry.stored.decision,
    reason_code: entry.stored.reason_code,
    reason_text: entry.stored.reason_text,
    decided_at: entry.stored.decided_at,
  })

  const rejectedHigh = matched
    .filter((entry) => (
      entry.stored.decision === 'reject'
      && isHighConfidenceOrUrgent(entry.fields.confidence, entry.fields.urgent)
    ))
    .map(toReportItem)
    .sort(byTime)
  const acceptedReview = matched
    .filter((entry) => entry.row.bucket === 'review' && entry.stored.decision === 'accept')
    .map(toReportItem)
    .sort(byTime)

  const urgentCount = items.filter((row) => row.item.urgent === true).length
  const discarded = Number.isInteger(queue.discarded_count) && queue.discarded_count >= 0
    ? queue.discarded_count
    : 0

  const report: Omit<DisagreementReport, 'summary'> = {
    schema: DISAGREEMENT_REPORT_SCHEMA,
    schema_version: DISAGREEMENT_REPORT_VERSION,
    generated_at: generatedAt,
    note: DISAGREEMENT_REPORT_NOTE,
    agreement_definition: AGREEMENT_DEFINITION,
    queue: {
      signals: queue.signals.length,
      review: queue.review.length,
      total: items.length,
      urgent_count: urgentCount,
      discarded_count: discarded,
    },
    decided_count: matched.length,
    accept_count: matched.filter((entry) => entry.stored.decision === 'accept').length,
    reject_count: matched.filter((entry) => entry.stored.decision === 'reject').length,
    undecided_count: items.length - matched.length,
    agreement: {
      overall: rateBlock(agreed, matched.length),
      by_route: byRoute,
    },
    rejected_high_confidence_or_urgent: rejectedHigh,
    accepted_review_items: acceptedReview,
    reason_breakdown: reasonBreakdown,
    log_entries_not_in_queue: logEntriesNotInQueue,
  }
  return { ...report, summary: summaryLines(report) }
}

function emptyRoute(): RouteBlock {
  return { agreed: 0, disagreed: 0, decided: 0, percent: null, accept_count: 0, reject_count: 0 }
}
