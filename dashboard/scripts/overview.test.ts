import assert from 'node:assert/strict'
import {
  counts,
  markets,
  members,
  type Area,
} from '../src/overview/assessments.ts'
import { getEchartsCountryName } from '../src/data/isoEchartsMap.ts'
import world from '../public/maps/world.json' with { type: 'json' }
const shapes = new Set(world.features.map((f) => f.properties.name))
const expected = {
  world: [
    [0, 8, 124, 7, 0, 0],
    [5, 33, 92, 8, 1, 0],
  ],
  us: [
    [0, 1, 50, 0, 0, 0],
    [1, 2, 48, 0, 0, 0],
  ],
  eu: [
    [0, 27, 0, 0, 0, 0],
    [27, 0, 0, 0, 0, 0],
  ],
}
for (const area of Object.keys(expected) as Area[]) {
  for (const lens of ['ai', 'safety'] as const) {
    const rows = markets(area, lens)
    assert.deepEqual(
      counts(rows).map((x) => x.count),
      expected[area][lens === 'ai' ? 0 : 1],
    )
    assert.equal(new Set(rows.map((x) => x.id)).size, rows.length)
    for (const r of rows) {
      if (area === 'world') assert(!members.includes(r.id))
      if (area !== 'us' && r.id !== 'EU')
        assert(shapes.has(getEchartsCountryName(r.id) || r.name), r.id)
      if (r.review) {
        assert(r.url?.startsWith('https://') && r.title, r.id)
        assert(r.review.why && r.review.gap && r.review.date && r.review.scope)
        assert.equal(r.review.eligibility.eligible,true)
        assert(r.other.every(x=>x.item.eligibility.eligible))
        if (r.band === 'red') assert(r.review.evidence)
      } else {
        assert.equal(r.band, 'purple');
        assert(r.baselineEvidence?.why && r.baselineEvidence.gap && r.baselineEvidence.coverage);
      }
    }
  }
}
assert(markets('us', 'ai').some((x) => x.id === 'US-DC'))
assert.equal(markets('world', 'ai').find((x) => x.id === 'GB')?.band, 'purple')
assert.equal(markets('world', 'safety').find((x) => x.id === 'GB')?.band, 'red')
console.log('Overview checks passed')
for (const lens of ['ai', 'safety'] as const) {
  const all = markets('inventory', lens)
  assert.equal(all.length, 158)
  assert.equal(all.filter((r) => r.shared).length, 20)
  assert(all.every((r) => r.historical?.source_url))
  const india = markets('world', lens).find((r) => r.id === 'IN')!
  assert.equal(india.band, 'amber')
  assert(india.other.some((x) => x.item.band === 'teal'))
}
assert.deepEqual(markets('world', 'ai', ['AI companions']).filter(r=>r.review).map(r=>r.id), ['PH'])
assert.equal(markets('world', 'safety', ['AI companions']).find(r=>r.id==='PH')?.band,'teal')
assert.equal(markets('world', 'safety', ['Video games']).find(r=>r.id==='PH')?.band,'teal')
assert.equal(markets('world', 'ai').find(r=>r.id==='PH')?.review?.ref,'PH-HB12014-2026')
assert.ok(markets('world', 'ai').find(r=>r.id==='PH')?.contextual.some(r=>r.item.ref==='PH-EO131-2026'))
assert.deepEqual(
  markets('us', 'safety', ['AI companions']).filter(r=>r.review).map((r) => r.id),
  ['US-CA', 'US-NY'],
)
const union = markets('world', 'safety', ['Video games', 'Social media'])
assert.equal(union.filter((x) => x.id === 'IN').length, 1)
assert(union.some((x) => x.id === 'SG'))
assert.equal(markets('world', 'safety', ['Video games']).find((x) => x.id === 'SG')?.band, 'purple')
assert.equal(
  markets('world', 'safety', ['AI companions']).find((x) => x.id === 'IN')
    ?.band,
  'purple',
)
assert.equal(markets('world', 'safety', ['General / other']).find((x) => x.id === 'KP')?.band, 'purple')

import {
  displayMarkets,
  excluded,
  starting,
  totals,
  recovered,
  comparison,
} from '../src/overview/baseline.ts'
const initial = displayMarkets('inventory', 'safety', [], true)
assert.equal(initial.length, 158)
assert.equal(recovered, 61)
assert.deepEqual(
  totals.map((x) => x.reference),
  [35, 38, 15, 7, 63],
)
assert.deepEqual(
  totals.map((x) => x.missing),
  [4, 25, 5, 0, 63],
)
assert.deepEqual(
  counts(initial).map((x) => x.count),
  [31, 13, 10, 7, 0, 97],
)
assert.deepEqual(
  counts(displayMarkets('world', 'safety', [], true)).map((x) => x.count),
  [12, 13, 10, 7, 0, 97],
)
assert.equal(displayMarkets('eu', 'safety', [], true).length, 27)
assert.equal(displayMarkets('eu', 'safety', [], false).length, 27)
assert(
  excluded.every(
    (id) => starting(id) === 'none' && !initial.some((x) => x.id === id),
  ),
)
for (const area of ['inventory', 'world', 'eu', 'us'] as const) {
  assert.deepEqual(displayMarkets(area, 'ai', [], true), markets(area, 'ai'))
  assert.deepEqual(
    displayMarkets(area, 'safety', ['Video games'], true),
    markets(area, 'safety', ['Video games']),
  )
  assert.deepEqual(
    displayMarkets(area, 'safety', [], false),
    markets(area, 'safety'),
  )
}
assert.deepEqual(
  displayMarkets('us', 'safety', [], true),
  markets('us', 'safety'),
)
assert.equal(starting('IN'), 'red')
assert.equal(starting('CA'), 'teal')
assert.equal(starting('US-CA'), 'none')
assert.equal(starting('KP'), 'none')
assert.equal(starting('JP'), 'amber')
assert.equal(starting('KH'), 'purple')
assert.match(comparison('CA', 'purple'), /reporting/)
assert.match(comparison('IN', 'purple'), /amended/)
console.log('Reference reconciliation passed')
assert.equal(markets('world','safety').find(x=>x.id==='MX')?.band,'amber')
assert.equal(starting('MX'),'amber')
assert.equal(markets('world','safety').find(x=>x.id==='CA')?.band,'teal')
assert.equal(starting('CA'),'teal')
assert.equal(markets('world','safety').find(x=>x.id==='MY')?.band,'amber')

assert.equal(markets('world','safety',['Video games']).find(r=>r.id==='VN')?.band,'amber')
assert.equal(markets('world','safety',['Social media']).find(r=>r.id==='VN')?.band,'amber')

assert.equal(markets('world','safety',['Social media']).find(r=>r.id==='BR')?.band,'red')
assert.equal(markets('world','safety',['Video games']).find(r=>r.id==='BR')?.band,'amber')

assert.equal(markets('world','safety',['Video games']).find(x=>x.id==='KR')?.band,'amber')
assert.equal(markets('world','safety',['Social media']).find(x=>x.id==='KR')?.band,'teal')
assert.equal(markets('world','safety',['Video games']).find(x=>x.id==='JP')?.band,'teal')
assert.equal(markets('world','safety',['Social media']).find(x=>x.id==='JP')?.band,'amber')
assert.equal(markets('world','safety',['AI companions']).find(x=>x.id==='JP')?.band,'purple')
assert.equal(markets('world','ai').find(x=>x.id==='JP')?.review?.ref,'JP-EGOV-095261000')

// Heat-map decisions are separate from collection and historical baseline.
import { eligibility } from '../src/overview/heatEligibility.ts'
const canada = markets('world','safety').find(x=>x.id==='CA')!
assert.equal(canada.review?.ref,'CA-C34-2026')
assert.equal(canada.band,'teal')
assert.deepEqual(canada.contextual.map(x=>x.item.ref),['CA-PIPEDA-2000','CA-C36-2026','CA-INTERNET-REPORT-2011'])
assert(canada.contextual.every(x=>!x.item.eligibility.eligible && x.item.eligibility.reason))
assert.match(canada.contextual.find(x=>x.item.ref==='CA-PIPEDA-2000')!.item.eligibility.reason,/privacy/i)
assert.equal(markets('world','safety',['AI companions']).find(x=>x.id==='CA')?.band,'teal')
assert.equal(markets('world','safety',['Video games']).find(x=>x.id==='CA')?.band,'purple')
for (const ref of ['CA-PIPEDA-2000','CA-C36-2026','KR-PIPA-2011','KR-PIPC-META-20241104','KR-PIPC-2K-20251210','KR-KFTC-NEXON-20240103','PH-NPC-SCO-20260922','JP-CAA-GUMI-SQUARE-20210628','ID-PSE-BLOCK-20220730','US-COPPA-RULE-2025','f11ce3e0727a3bdbce80cb72cdee4bff','D-1-GN-26-000981']) assert.equal(eligibility('safety',ref).eligible,false,ref)
for (const ref of ['JP-AI-ACT53-2025','PH-EO131-2026','PH-NPC-AI-2024-04','0274f244bffd2d04f850685af651315d','1a4c69c7ff82f89e3fc2de27bb844099']) assert(!eligibility('ai',ref).eligible,ref)
assert(!eligibility('ai','new-unknown-record').eligible)
assert(!eligibility('safety','new-unknown-record').eligible)
assert.equal(markets('world','safety').find(x=>x.id==='US')?.review?.ref,'US-TAKEITDOWN-2025')
assert.equal(markets('world','safety').find(x=>x.id==='US')?.band,'amber')
assert.equal(markets('us','safety',['Social media']).find(x=>x.id==='US-TX')?.review?.ref,'US-TX-HB-18')
assert.equal(markets('us','safety',['Video games']).find(x=>x.id==='US-TX')?.band,'purple')
assert.equal(markets('world','safety',['Video games']).find(x=>x.id==='KR')?.review?.ref,'KR-GAME-7941-2006')
assert.equal(markets('world','safety',['Video games']).find(x=>x.id==='ID')?.band,'amber')
assert.equal(markets('world','safety',['Social media']).find(x=>x.id==='ID')?.band,'red')
assert.equal(starting('KR'),'red')
assert.equal(starting('US'),'red')
assert.equal(starting('PH'),'teal')
assert.equal(starting('CA'),'teal')
assert.equal(starting('NZ'),'teal')
assert.equal(starting('ZA'),'amber')
assert.equal(starting('LA'),'purple')
assert.equal(markets('world','safety').find(x=>x.id==='LA')?.band,'purple')
// A law missing sector-specific evidence does not become "unregulated" grey.
assert.equal(markets('world','ai').find(x=>x.id==='MY')?.band,'purple')
console.log('Sector-specific heat-map eligibility checks passed')

assert.equal(markets('world','safety').find(x=>x.id==='PH')?.review?.ref,'RA 11930')
assert.equal(markets('world','safety',['Social media']).find(x=>x.id==='PH')?.band,'amber')
assert.match(eligibility('safety','CA-INTERNET-REPORT-2011').reason,/reporting statute/)

// Every 158-market country has a map polygon and stays visible for every lens and sector.
const ids = initial.map(r=>r.id).sort()
for (const lens of ['ai', 'safety'] as const) {
  for (const sector of [[], ['Social media'], ['Video games'], ['AI companions'], ['General / other']] as const) {
    for (const seed of [true,false]) {
      const rows=displayMarkets('inventory',lens,[...sector],seed)
      assert.deepEqual(rows.map(r=>r.id).sort(),ids)
      assert.equal(rows.length,158)
      for (const row of rows) {
        assert(shapes.has(getEchartsCountryName(row.id)||row.name), row.id)
        if (!row.review && (!seed || lens==='ai'||sector.length)) assert.equal(row.band,'purple')
      }
    }
  }
}

// The reviewed view covers every geographic inventory market, but absence of
// qualifying evidence is not a certification, a minimal-rules finding, or a
// positive finding of binding regulation. Selected sectors do not inherit
// unrelated ratings.
for (const lens of ['ai','safety'] as const) {
  const rows=markets('inventory',lens)
  for (const r of rows) {
    assert.notEqual(r.band,'none')
    if (!r.review) {
      assert.equal(r.band,'purple')
      assert(r.baselineEvidence?.gap.includes('does not') || r.baselineEvidence?.gap.includes('Missing evidence'))
      if (r.baselineEvidence?.source) assert(r.baselineEvidence.title)
    }
  }
}
for (const [market,lens,ref,band] of [
  ['NO','safety','NO-SOME-PROP40-2026','teal'],
  ['NO','ai','NO-AI-DRAFT-2025','teal'],
  ['PE','ai','Decree 115-2025-PCM','amber'],
  ['KZ','ai','KZ-AI-230-2025','amber'],
  ['GE','safety','GE-VSP-CODE-6-2024','amber'],
  ['PA','safety','PA-PL426-2025','teal'],
  ['BO','safety','BO-LAW-1636-2025','amber'],
  ['GQ','safety','GQ-LAW7-2024-SOCIAL','amber'],
  ['NG','safety','NG-NITDA-COP-2022','purple'],
] as const) {
  const row=markets('inventory',lens).find(r=>r.id===market)!
  assert.equal(row.band,band,market)
  assert.equal(row.review?.ref,ref,market)
  assert(row.url?.startsWith('https://'))
  assert(eligibility(lens,ref).eligible)
}
const kazakhstan=markets('inventory','safety',['Video games']).find(r=>r.id==='KZ')!
assert.equal(kazakhstan.band,'purple')
assert.equal(kazakhstan.review,undefined)
const unknown=markets('inventory','safety').find(r=>r.id==='ER')!
assert.equal(unknown.band,'purple')
assert.equal(unknown.review,undefined)
assert.equal(unknown.baselineEvidence?.source,undefined)
console.log('Global reviewed and uncertainty classifications passed')
