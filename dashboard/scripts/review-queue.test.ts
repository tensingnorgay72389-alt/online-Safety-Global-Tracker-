import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  actionLabel,
  approvedItemToSignal,
  approvedSignals,
  formatCalendarDate,
  listReviewItems,
  normaliseDecisions,
  plainText,
  queueMarketLabel,
  reviewArticleIso,
  reviewItemKey,
  withDecision,
  withoutDecision,
  type ReviewQueueFile,
} from '../src/data/reviewQueue.ts'
import { exportDecisionLog } from '../src/data/decisionLog.ts'

const root = dirname(fileURLToPath(import.meta.url))
const queue = JSON.parse(readFileSync(resolve(root, '../../tests/fixtures/december_queue.json'), 'utf8')) as ReviewQueueFile
const appSource = readFileSync(resolve(root, '../src/App.tsx'), 'utf8')
const pageSource = readFileSync(resolve(root, '../src/pages/ReviewPage.tsx'), 'utf8')
const signalsSource = readFileSync(resolve(root, '../src/pages/SignalsPage.tsx'), 'utf8')
const approvedSource = readFileSync(resolve(root, '../src/components/signals/ApprovedInBrowser.tsx'), 'utf8')
const contextSource = readFileSync(resolve(root, '../src/context/ReviewContext.tsx'), 'utf8')

function assertPlainCopy(text: string, label: string) {
  assert.equal(text.includes('\u2014'), false, `${label} contains an em dash`)
  assert.equal(text.includes('\u2013'), false, `${label} contains an en dash`)
}

assertPlainCopy(pageSource, 'ReviewPage')
assertPlainCopy(approvedSource, 'ApprovedInBrowser')
assert.doesNotMatch(appSource, /Legacy tools/)
assert.match(appSource, /path="\/review"/)
assert.doesNotMatch(appSource, /to: '\/(review|signals|register|database|heatmap|editor)'/)
assert.match(pageSource, /Accept/)
assert.match(pageSource, /Reject/)
assert.match(pageSource, /Approved/)
assert.match(pageSource, /Download decision log/)
assert.match(pageSource, /Download disagreement report/)
assert.match(pageSource, /Reason \(optional\)/)
assert.equal(pageSource.includes('Download approvals JSON'), false)
assert.match(pageSource, /does not change a market score/)
assert.match(signalsSource, /ApprovedInBrowser/)
assert.match(approvedSource, /Approved in this browser/)
assert.match(approvedSource, /do not change a market score/)
assert.match(contextSource, /gts-dashboard-review-decisions-v1/)
assert.equal(pageSource.toLowerCase().includes('github_token'), false)
assert.equal(contextSource.toLowerCase().includes('github_token'), false)

assert.equal(queue.signals.length, 116)
assert.equal(queue.review.length, 67)
assert.equal(queue.urgent_count, 18)
assert.equal(queue.discarded_count, 61)
assert.match(queue.note, /not written into regulations/)
assert.equal('markets' in queue, false)
assert.equal('regulations' in queue, false)

const items = listReviewItems(queue)
assert.equal(items.length, 183)
assert.equal(items.filter((row) => row.item.urgent === true).length, 18)
assert.equal(new Set(items.map((row) => row.id)).size, 183)
const known = items.find((row) => row.item.url?.includes('call-evidence-digital-services-act-evaluation'))
assert.ok(known)
assert.equal(known.bucket, 'signals')
assert.equal(reviewItemKey(known.item, 0), known.item.url)

assert.equal(reviewArticleIso('Fri, 04 Dec 2026 08:13:00 +0000'), '2026-12-04')
assert.equal(reviewArticleIso('2026-12-04T09:13:00+01:00'), '2026-12-04')
assert.equal(reviewArticleIso(''), null)
assert.equal(reviewArticleIso('not a date'), null)
assert.equal(formatCalendarDate('2026-12-04'), '4 December 2026')
assert.equal(formatCalendarDate(null), 'Date not recorded')
assert.equal(queueMarketLabel({ market_id: 'SG' }, [{ id: 'SG', name: 'Singapore' }]), 'Singapore')
assert.equal(queueMarketLabel({ market_id: 'uk' }, [{ id: 'GB', name: 'United Kingdom' }]), 'United Kingdom')
assert.equal(queueMarketLabel({ market_id: 'EU' }, []), 'European Union')
assert.equal(queueMarketLabel({}, []), 'Market not recorded')
assert.equal(actionLabel('signal'), 'Signal')
assert.equal(plainText('<p>Age&nbsp;assurance</p>'), 'Age assurance')

const approvedId = known.id
let decisions = withDecision({}, approvedId, 'approved', '2026-12-06T04:00:00Z')
const rejected = items.find((row) => row.bucket === 'review')
assert.ok(rejected)
decisions = withDecision(decisions, rejected.id, 'rejected', '2026-12-06T04:01:00Z')
const visible = approvedSignals(queue, decisions, [{ id: 'SG', name: 'Singapore' }, { id: 'GB', name: 'United Kingdom' }])
assert.equal(visible.length, 1)
assert.equal(visible[0]?.article_url, known.item.url)
assert.equal(visible.some((row) => row.article_url === rejected.item.url), false)
assert.equal('regulatory_severity' in visible[0], false)
assert.equal('china_sentiment' in visible[0], false)
assert.equal('regulatory_status' in visible[0], false)
assert.match(visible[0].weight_rule, /does not change a market score/)

const projected = approvedItemToSignal(known, [])
assert.equal(projected.evidence_extract.includes('<'), false)
assert.equal(projected.source_file, 'Weekly review queue')

decisions = withoutDecision(decisions, approvedId)
assert.equal(approvedSignals(queue, decisions, []).length, 0)
assert.deepEqual(normaliseDecisions({
  bad: { decision: 'maybe', decided_at: '2026-12-06' },
  kept: { decision: 'approved', decided_at: '2026-12-06T00:00:00Z' },
  noted: { decision: 'rejected', decided_at: '2026-12-06T00:02:00Z', reason_code: 'other', reason_text: '  Already listed.  ' },
}), {
  kept: { decision: 'accept', decided_at: '2026-12-06T00:00:00Z', reason_code: null, reason_text: null },
  noted: { decision: 'reject', decided_at: '2026-12-06T00:02:00Z', reason_code: 'other', reason_text: 'Already listed.' },
})

const exported = JSON.parse(exportDecisionLog(queue, withDecision({}, approvedId, 'approved', '2026-12-06T04:00:00Z'), '2026-12-06T05:00:00Z'))
assert.equal(exported.schema, 'global-trust-and-safety-dashboard.decision-log')
assert.equal(exported.schema_version, 1)
assert.equal(exported.accept_count, 1)
assert.equal(exported.decisions[0].decision, 'accept')
assert.equal(exported.decisions[0].model_route, 'signals')
assert.equal(exported.decisions[0].in_current_queue, true)
assert.equal(exported.decisions[0].url, known.item.url)
assert.match(exported.note, /not written into regulations/)
assert.equal('regulatory_severity' in exported.decisions[0], false)
assert.equal('china_sentiment' in exported, false)

console.log(JSON.stringify({
  signals: queue.signals.length,
  review: queue.review.length,
  urgent: queue.urgent_count,
  discarded: queue.discarded_count,
}, null, 2))
