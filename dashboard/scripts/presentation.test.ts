import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { displayStage, displayPolicyText, displayObligationLabel, displayVersionNote, displayTierNote, displayProse, formatUSDate, legalQualifications } from '../src/explore/presentation.ts'

assert.equal(formatUSDate('2026-06-15'), 'June 15, 2026')
assert.equal(formatUSDate('2027-01-01'), 'January 1, 2027')
assert.equal(formatUSDate(''), '')
assert.equal(formatUSDate('Date unknown'), 'Date unknown')
assert.equal(displayStage('Parliamentary debate contribution · full mirrored transcript'), 'Parliamentary debate contribution')
assert.equal(displayStage('Actual written government response · shared answer'), 'Written government response · shared answer')
assert.equal(displayStage('Historical candidate · Binding regulation as issued'), 'Binding regulation as issued')
assert.equal(displayStage('Historical reviewed candidate · enacted 10 September 2026'), 'enacted September 10, 2026')
assert.equal(displayStage('Written questions · reply not yet verified'), 'Written questions · reply not yet verified')
assert.equal(displayStage('Proposed ordinance recommended · no promulgation verified'), 'Proposed ordinance recommended · no promulgation verified')
assert.equal(displayStage('Court blocking order · historical; present status not revalidated'), 'Court blocking order · historical; present status not revalidated')
assert.equal(displayPolicyText('Retain all original milestones. No enacted duties. Cross-link once.'), 'No enacted duties.')
assert.match(displayPolicyText('Original text reviewed; no enacted duties.'), /no enacted duties/i)
assert.deepEqual(legalQualifications('Actual original gazette PDF HTTP200. No specific platform enforcement verified. Current commencement unresolved.'), ['No specific platform enforcement verified.', 'Current commencement unresolved.'])
assert.equal(displayObligationLabel('Key obligations / provisions · primary-source review', true), 'Key obligations / provisions')
assert.equal(displayObligationLabel('Obligations / provisions not reviewed', false), 'Obligations not established')
assert.match(displayVersionNote('Future amendment/version: these points specifically describe the reviewed future amendment. They are not operative before its recorded effective date; consult the instrument profile for existing duties.'), /not operative/)
assert.equal(displayTierNote('Risk tiers and full applicability have not been separately reviewed.'), 'Risk tiers and full applicability are not established.')
assert.equal(displayProse('Authorisation of monetisation and labelling — programme changes on 2026-06-15'), 'Authorization of monetization and labeling; program changes on June 15, 2026')
assert.equal(displayProse('Authorisation in “Centre for Behaviour” at https://example.org/2026-06-15/centre'), 'Authorization in “Centre for Behaviour” at https://example.org/2026-06-15/centre')
assert.equal(displayProse('Ages 13–17; 2026-06-15–2026-06-19'), 'Ages 13 to 17; June 15, 2026 to June 19, 2026')

// Internal notes on the primary pages are deliberately housed in Coverage.
const explorer=readFileSync(new URL('../src/explore/Explorer.tsx',import.meta.url),'utf8')
const developments=readFileSync(new URL('../src/explore/Developments.tsx',import.meta.url),'utf8')
const overview=readFileSync(new URL('../src/overview/Overview.tsx',import.meta.url),'utf8')
const coverage=readFileSync(new URL('../src/explore/Coverage.tsx',import.meta.url),'utf8')
for(const [source,excluded] of [[explorer,['<small>{e.origin}</small>','Historical preview · Partial','Preview items await review','{h.evidence}']], [developments,['{e.origin}','Duplicate records consolidated','Historical backfills','unresolved_routes']], [overview,['{a.gap}','{a.eligibility.reason}','Compare the 158-market totals']]] as const)
  for(const message of excluded) assert.ok(!source.includes(message), 'Public page contains '+message)
assert.match(coverage,/Instrument evidence and review notes/)
assert.match(coverage,/Market-level assessment evidence and limitations/)
assert.match(coverage,/Market category totals and reconciliation/)
console.log('Dashboard presentation checks passed')

// Source-health attempt counts are independent of weekly collection coverage.
import recovery from '../src/explore/sourceRecoverySnapshot.json' with {type:'json'}
assert.equal(recovery.rows.length,recovery.originalFailures)
assert.equal(recovery.rows.filter(r=>r.state==='unresolved').length,recovery.unresolved)
assert.equal(recovery.rows.filter(r=>r.state==='dated leads'||r.state==='reachable, date evidence absent').length,recovery.retrieved)
assert.equal(recovery.rows.filter(r=>r.state==='dated leads').length,recovery.dated)
assert.equal(recovery.retrieved+recovery.unresolved+recovery.deferred,recovery.originalFailures)

assert.equal(recovery.rows.filter(r=>r.state==='deferred').length,recovery.deferred)
assert.equal(recovery.latestWeeklyIssueRoutes+recovery.earlierFailures-recovery.overlap,recovery.originalFailures)
