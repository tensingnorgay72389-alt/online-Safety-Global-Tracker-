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
    [0, 5, 4, 3, 0, 127],
    [12, 5, 7, 0, 1, 114],
  ],
  us: [
    [0, 1, 0, 0, 0, 50],
    [1, 2, 3, 0, 0, 45],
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
        if (r.band === 'red') assert(r.review.evidence)
      } else assert.equal(r.band, 'none')
    }
  }
}
assert(markets('us', 'ai').some((x) => x.id === 'US-DC'))
assert.equal(markets('world', 'ai').find((x) => x.id === 'GB')?.band, 'none')
assert.equal(markets('world', 'safety').find((x) => x.id === 'GB')?.band, 'red')
console.log('Overview checks passed')
for (const lens of ['ai', 'safety'] as const) {
  const all = markets('inventory', lens)
  assert.equal(all.length, 158)
  assert.equal(all.filter((r) => r.shared).length, 20)
  assert(all.every((r) => r.historical?.source_url))
  const india = markets('world', lens).find((r) => r.id === 'IN')!
  assert.equal(india.band, 'purple')
  assert(india.other.some((x) => x.item.band === 'teal'))
}
assert.deepEqual(markets('world', 'ai', ['AI companions']).map(r=>r.id), ['PH'])
assert.equal(markets('world', 'safety', ['AI companions']).find(r=>r.id==='PH')?.band,'teal')
assert.equal(markets('world', 'safety', ['Video games']).find(r=>r.id==='PH')?.band,'red')
assert.equal(markets('world', 'ai').find(r=>r.id==='PH')?.review?.ref,'PH-EO131-2026')
assert.ok(markets('world', 'ai').find(r=>r.id==='PH')?.title?.includes('Executive Order'))
assert.deepEqual(
  markets('us', 'safety', ['AI companions']).map((r) => r.id),
  ['US-CA', 'US-NY'],
)
const union = markets('world', 'safety', ['Video games', 'Social media'])
assert.equal(union.filter((x) => x.id === 'IN').length, 1)
assert(union.some((x) => x.id === 'SG'))
assert(!markets('world', 'safety', ['Video games']).some((x) => x.id === 'SG'))
assert.equal(
  markets('world', 'safety', ['AI companions']).find((x) => x.id === 'IN')
    ?.band,
  'teal',
)
assert(
  !markets('world', 'safety', ['General / other']).some((x) => x.id === 'KP'),
)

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
assert.equal(displayMarkets('eu', 'safety', [], true).length, 20)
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
assert.equal(markets('world','safety').find(x=>x.id==='CA')?.band,'red')
assert.equal(starting('CA'),'teal')
assert.equal(markets('world','safety').find(x=>x.id==='MY')?.band,'amber')

assert.equal(markets('world','safety',['Video games']).find(r=>r.id==='VN')?.band,'red')
assert.equal(markets('world','safety',['Social media']).find(r=>r.id==='VN')?.band,'amber')

assert.equal(markets('world','safety',['Social media']).find(r=>r.id==='BR')?.band,'red')
assert.equal(markets('world','safety',['Video games']).find(r=>r.id==='BR')?.band,'amber')

assert.equal(markets('world','safety',['Video games']).find(x=>x.id==='KR')?.band,'red')
assert.equal(markets('world','safety',['Social media']).find(x=>x.id==='KR')?.band,'red')
assert.equal(markets('world','safety',['Video games']).find(x=>x.id==='JP')?.band,'red')
assert.equal(markets('world','safety',['Social media']).find(x=>x.id==='JP')?.band,'amber')
assert.equal(markets('world','safety',['AI companions']).find(x=>x.id==='JP')?.band,'teal')
assert.equal(markets('world','ai').find(x=>x.id==='JP')?.review?.ref,'JP-AI-ACT53-2025')
