import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  AGREEMENT_DEFINITION,
  buildDisagreementReport,
  DECISION_LOG_SCHEMA,
  exportDecisionLog,
  HIGH_CONFIDENCE,
} from '../src/data/decisionLog.ts'
import {
  listReviewItems,
  REASON_OPTIONS,
  withDecision,
  type ReviewQueueFile,
} from '../src/data/reviewQueue.ts'

const root = dirname(fileURLToPath(import.meta.url))
const fixtureQueue = JSON.parse(
  readFileSync(resolve(root, '../../tests/fixtures/decision_log/queue.json'), 'utf8'),
) as ReviewQueueFile
const pageSource = readFileSync(resolve(root, '../src/pages/ReviewPage.tsx'), 'utf8')
const contextSource = readFileSync(resolve(root, '../src/context/ReviewContext.tsx'), 'utf8')

const FIXTURE_SUMMARY = [
  'Agreement is 2 of 4 decided items (50 per cent).',
  'Queued signals: 1 of 2 decided items agree.',
  'Needs a closer look: 1 of 2 decided items agree.',
  'Accepted 2. Rejected 2.',
  '1 item has no decision.',
  '2 rejected items were high confidence or urgent.',
  '1 accepted item was held for a closer look.',
  'Reasons: Already on the register 1. Not a legal or regulatory change 1. Confidence too high 1. No reason given 1.',
  '1 saved decision is not in this queue.',
]

function assertPlain(lines: string[]) {
  for (const line of lines) {
    assert.equal(line.includes(';'), false, line)
    assert.equal(line.includes('\u2014'), false, line)
    assert.equal(line.includes('\u2013'), false, line)
    assert.equal(line.includes(', and'), false, line)
    assert.equal(line.includes(', or'), false, line)
  }
}

function fixtureDecisions() {
  let decisions = withDecision({}, 'https://example.test/signal', 'accept', '2026-12-06T10:00:00Z')
  decisions = withDecision(decisions, 'https://example.test/high', 'reject', '2026-12-06T10:01:00Z', {
    reason_code: 'confidence_too_high',
    reason_text: null,
  })
  decisions = withDecision(decisions, 'https://example.test/closer', 'accept', '2026-12-06T10:02:00Z', {
    reason_code: 'already_on_the_register',
    reason_text: null,
  })
  decisions = withDecision(decisions, 'https://example.test/urgent-review', 'reject', '2026-12-06T10:03:00Z', {
    reason_code: 'not_a_legal_or_regulatory_change',
    reason_text: null,
  })
  decisions = withDecision(decisions, 'https://example.test/not-in-this-queue', 'reject', '2026-12-06T09:00:00Z', {
    reason_code: 'wrong_jurisdiction',
    reason_text: null,
  })
  return decisions
}

assert.equal(HIGH_CONFIDENCE, 0.85)
assert.deepEqual(REASON_OPTIONS.map((option) => option.label), [
  'Wrong jurisdiction',
  'Already on the register',
  'Not a legal or regulatory change',
  'Confidence too high',
  'Confidence too low',
  'Wrong instrument type or status',
  'Duplicate or not new',
  'Other',
])
assertPlain([AGREEMENT_DEFINITION])
assert.match(pageSource, /Download decision log/)
assert.match(pageSource, /Download disagreement report/)
assert.match(pageSource, /Reason \(optional\)/)
assert.match(contextSource, /gts-dashboard-review-decisions-v1/)
assert.equal(pageSource.toLowerCase().includes('github_token'), false)
assert.equal(contextSource.toLowerCase().includes('github_token'), false)

const idQueue = {
  note: 'fixture',
  signals: [
    { url: 'https://example.test/a', title: 'A' },
    { title: 'No url', action_type: 'signal' },
  ],
  review: [{ url: 'https://example.test/a', title: 'A again' }],
  urgent_count: 0,
  discarded_count: 0,
} as ReviewQueueFile
assert.deepEqual(listReviewItems(idQueue).map((row) => row.id), [
  'https://example.test/a',
  'missing-url|item|1|No url|signal',
  'https://example.test/a#2',
])

const report = buildDisagreementReport(fixtureQueue, fixtureDecisions(), '2026-12-06T12:00:00Z')
assert.equal(report.schema, 'global-trust-and-safety-dashboard.disagreement-report')
assert.equal(report.decided_count, 4)
assert.equal(report.accept_count, 2)
assert.equal(report.reject_count, 2)
assert.equal(report.undecided_count, 1)
assert.equal(report.log_entries_not_in_queue, 1)
assert.equal(report.agreement.overall.agreed, 2)
assert.equal(report.agreement.overall.disagreed, 2)
assert.equal(report.agreement.overall.percent, 50)
assert.equal(report.agreement.by_route.signals.agreed, 1)
assert.equal(report.agreement.by_route.signals.accept_count, 1)
assert.equal(report.agreement.by_route.signals.reject_count, 1)
assert.equal(report.agreement.by_route.review.agreed, 1)
assert.equal(report.agreement.by_route.review.accept_count, 1)
assert.equal(report.agreement.by_route.review.reject_count, 1)
assert.deepEqual(report.summary, FIXTURE_SUMMARY)
assertPlain(report.summary)
assert.deepEqual(report.rejected_high_confidence_or_urgent.map((row) => row.item_id), [
  'https://example.test/high',
  'https://example.test/urgent-review',
])
assert.equal(report.rejected_high_confidence_or_urgent[0]?.title, 'High confidence bill')
assert.equal(report.rejected_high_confidence_or_urgent[0]?.confidence, 0.91)
assert.equal(report.rejected_high_confidence_or_urgent[0]?.model_route, 'signals')
assert.deepEqual(report.accepted_review_items.map((row) => row.title), ['Closer look item'])
assert.deepEqual(report.reason_breakdown.map((row) => row.reason_code), [
  'already_on_the_register',
  'not_a_legal_or_regulatory_change',
  'confidence_too_high',
  null,
])
assert.equal(report.queue.total, 5)
assert.equal(report.queue.discarded_count, 1)
assert.equal('regulatory_severity' in report, false)
assert.equal('markets' in report, false)

const edgeQueue = {
  note: 'fixture',
  signals: [{
    title: 'Borderline',
    url: 'https://example.test/edge',
    confidence: 0.85,
    urgent: false,
    destination: 'signals',
  }],
  review: [],
  urgent_count: 0,
  discarded_count: 0,
} as ReviewQueueFile
const edge = buildDisagreementReport(
  edgeQueue,
  withDecision({}, 'https://example.test/edge', 'reject', '2026-12-06T11:00:00Z', {
    reason_code: 'confidence_too_high',
    reason_text: 'ignored',
  }),
  '2026-12-06T12:00:00Z',
)
assert.equal(edge.rejected_high_confidence_or_urgent.length, 1)
assert.equal(edge.rejected_high_confidence_or_urgent[0]?.reason_text, null)
assert.deepEqual(edge.summary, [
  'Agreement is 0 of 1 decided item (0 per cent).',
  'Queued signals: 0 of 1 decided item agrees.',
  'Needs a closer look: no decided item.',
  'Accepted 0. Rejected 1.',
  'Every queued item has a decision.',
  '1 rejected item was high confidence or urgent.',
  'No accepted item was held for a closer look.',
  'Reasons: Confidence too high 1.',
])

const empty = buildDisagreementReport(
  { note: 'fixture', signals: [], review: [], urgent_count: 0, discarded_count: 0 },
  {},
  '2026-12-06T12:00:00Z',
)
assert.deepEqual(empty.summary, [
  'No decision in this queue yet, so there is no agreement rate.',
  'Queued signals: no decided item.',
  'Needs a closer look: no decided item.',
  'Accepted 0. Rejected 0.',
  'The review queue has no items.',
  'No rejected item was high confidence or urgent.',
  'No accepted item was held for a closer look.',
  'No reason was recorded.',
])
assert.equal(empty.agreement.overall.percent, null)

const exported = JSON.parse(exportDecisionLog(fixtureQueue, fixtureDecisions(), '2026-12-06T12:00:00Z'))
assert.equal(exported.schema, DECISION_LOG_SCHEMA)
assert.equal(exported.decisions.find((row: { item_id: string }) => row.item_id === 'https://example.test/signal').confidence, 0.74)
assert.equal(exported.decisions.find((row: { item_id: string }) => row.item_id === 'https://example.test/signal').model_route, 'signals')
assert.equal(exported.decisions.find((row: { item_id: string }) => row.item_id === 'https://example.test/not-in-this-queue').in_current_queue, false)
assert.equal(exported.decisions.find((row: { item_id: string }) => row.item_id === 'https://example.test/not-in-this-queue').confidence, null)
assert.equal(exported.decisions.some((row: { regulatory_severity?: unknown }) => 'regulatory_severity' in row), false)

console.log(JSON.stringify({ decided: report.decided_count, agreed: report.agreement.overall.agreed }, null, 2))
