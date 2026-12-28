import assert from 'node:assert/strict'
import {
  acceptsActor,
  active,
  byID,
  canonical,
  directory,
  duties,
  events,
  instruments,
  isPrimary,
  laws,
  matches,
  people,
  related,
  review,
  weekly,
  type Draft,
} from '../src/explore/model.ts'
import archive from '../data/weekly.json' with { type: 'json' }
import baseline from '../data/markets.json' with { type: 'json' }
import register from '../data/regulations.json' with { type: 'json' }
assert.equal(baseline.markets.length, 158)
assert.ok(baseline.markets.every((m) => directory.has(m.id)))
assert.equal(
  [...directory.keys()].filter((k) => k.startsWith('US-')).length,
  51,
)
assert.equal(register.regulations.length, 79)
assert.equal(laws.length, 72)
assert.equal(byID.size, events.length)
assert.equal(archive.events.length, 332)
assert.ok(archive.events.every((x) => byID.has(x.id)))
assert.equal(new Set(events.map((x) => x.version)).size, events.length)
for (const e of events) {
  assert.ok(directory.has(e.market))
  if (e.target) assert.equal(byID.get(e.target)?.market, e.market)
  if (e.actor) assert.equal(people.get(e.actor)?.market, e.market)
  if (e.instrument)
    assert.equal(instruments.get(e.instrument)?.market, e.market)
  if (e.stance) assert.ok(e.proposition && e.source && e.actor)
}
for (const [id, d] of Object.entries(duties)) {
  assert.ok(isPrimary(laws.find((x) => x.id === id)!.source_url || ''))
  assert.ok(
    d.basis &&
      d.points.length > 0 &&
      d.points.join(' ').split(/\s+/).length <= 200,
  )
}
assert.equal(laws.filter((x) => x.name.includes('C-34')).length, 1)
const turn = (span: string) => events.find((x) => x.span === span)!
const q = turn('51426152'),
  a = related(q)[0]
assert.equal(people.get(q.actor)?.name, 'Lizzi Collinge')
assert.equal(people.get(a.actor)?.name, 'Lisa Nandy')
assert.equal(a.target, q.id)
assert.notEqual(a.stance, q.stance)
assert.notEqual(a.proposition, q.proposition)
assert.equal(related(turn('1973579')).length, 0)
assert.equal(turn('1973579').stage, 'unanswered')
assert.ok(related(turn('1970512'))[0].delay)
assert.ok(
  acceptsActor(people.get(q.actor)!, {
    party: 'Lab',
    person: 'collinge',
    type: 'Person',
  }),
)
assert.ok(!acceptsActor(people.get(q.actor)!, { type: 'Committee' }))
assert.ok([...people.values()].some((x) => x.type === 'Committee'))
assert.equal(
  [...people.values()].filter(
    (x) => x.name === 'Ian Murray' && x.market === 'GB',
  ).length,
  1,
)
assert.equal(related(turn('13186921'))[0].role, 'Witness')
assert.equal(
  events.filter((x) => x.group && x.group === turn('1971318/answer').group)
    .length,
  3,
)
assert.ok(
  matches(q, {
    market: 'GB',
    actor: q.actor,
    stage: 'answered',
    role: 'legislator',
    stance: q.stance,
    from: '2026-12-08',
    until: '2026-12-08',
    topic: 'ban',
    sectors: 'Video games,Social media',
  }),
)
for (const k of [
  'market',
  'actor',
  'stage',
  'role',
  'stance',
  'kind',
  'topic',
  'instrument',
  'sectors',
])
  assert.ok(!matches(q, { [k]: 'different' }))
assert.ok(
  !matches(q, { from: '2026-12-09' }) && !matches(q, { until: '2026-12-07' }),
)
assert.ok(matches(turn('51426443'), { sectors: 'Video games' }))
assert.ok(
  events
    .filter(
      (e) =>
        e.origin.startsWith('Preview') && e.sectors.includes('Video games'),
    )
    .every((e) => e.priority),
)
assert.ok(
  events.some((x) =>
    matches(x, {
      market: 'GB',
      instrument: 'UK-OSA-2023',
      until: '2023-12-31',
    }),
  ),
)
assert.ok(
  events.some(
    (x) => x.date === '2027-03-17' && x.stage === 'Compliance deadline',
  ),
)
assert.ok(
  events.some((x) => x.date === '2022-11-16' && x.instrument === 'EU-DSA-2022'),
)
assert.ok(
  events.some((x) => x.date === '2024-07-12' && x.instrument === 'EU-AIA-2024'),
)
assert.ok(
  events
    .filter(weekly)
    .every(
      (x) =>
        x.date >= '2026-12-19' &&
        x.date < '2026-12-26' &&
        x.priority &&
        x.market !== 'AU',
    ),
)
assert.equal(
  events.filter((x) => x.id === '70383be5657cdf8d16d39138a21b123e' && active(x))
    .length,
  1,
)
assert.ok(events.some((e) => e.deadline === '2027-01-27' && active(e)))
const draft: Draft = {
  market: 'AU',
  note: 'Video game ratings',
  title: '',
  url: '',
  date: '',
  topic: '',
  instrument: '',
  sectors: '',
}
assert.equal(review(draft, []).duplicate, false)
assert.equal(review(draft, [draft]).duplicate, true)
assert.ok(
  review({ ...draft, instrument: 'UK-OSA-2023' }, []).matches.includes(
    'UK-OSA-2023',
  ),
)
assert.equal(
  review({ ...draft, url: archive.events[0].url + '?utm_campaign=test' }, [])
    .duplicate,
  true,
)
for (const bad of [
  'javascript:alert(1)',
  'http://localhost',
  'file:///private',
  'http://127.0.0.1',
  'https://name:pass@example.org',
])
  assert.equal(canonical(bad), '')
console.log(
  'Explorer checks passed',
  events.length,
  'rows',
  people.size,
  'stakeholders',
  events.filter(weekly).length,
  'weekly',
)
assert.ok(
  events.some((e) =>
    matches(e, { game: 'paid random rewards', sectors: 'Video games' }),
  ),
)
assert.ok(events.some((e) => matches(e, { game: 'industry and development' })))
assert.ok(!matches(q, { game: 'esports' }))
assert.equal(turn('51426094').issue, turn('51426095').issue)
assert.equal(turn('51426094').stance, '')
assert.equal(turn('51426095').stance, 'Announced intention')
assert.ok(
  events
    .filter((x) => x.sectors.includes('Video games'))
    .every((x) => x.priority),
)

import { weeklyMarkets, tags } from '../src/explore/model.ts'
assert.equal(weeklyMarkets.size, 74)
for (const id of ['NP', 'TH', 'AU', 'TR']) {
  assert.ok(weeklyMarkets.has(id) && directory.has(id))
  const entry = {
    ...q,
    market: id,
    date: '2026-12-24',
    origin: 'Archive',
    priority: true,
  }
  assert.ok(weekly(entry))
  assert.ok(!weekly({ ...entry, date: '2026-12-18' }))
  assert.ok(!weekly({ ...entry, origin: 'Preview' }))
}
assert.ok(weeklyMarkets.has('AU'))
assert.ok(tags('อุตสาหกรรมเกม').includes('Video games'))
assert.ok(tags('भिडियो गेम').includes('Video games'))
assert.ok(!tags('คาสิโน เกมออนไลน์').includes('Video games'))
assert.ok(
  [...people.values()].some(
    (p) => p.market === 'NP' && p.name === 'Arjun Ghimire',
  ),
)

// Named stakeholders versus institutional event provenance.
const { namedStakeholders, actorCategories, actorCategory, isNamedStakeholder } =
  await import('../src/explore/model.ts')
const named = namedStakeholders()
assert.ok(named.length < people.size)
assert.ok(named.every(a => a.type === 'Person' && actorCategories.includes(actorCategory(a))))
assert.ok(!named.some(a => /^(government of |cabinet of |ministry of |house of )|general assembly|south carolina senate/i.test(a.name)))
assert.ok(!named.some(a => a.name === 'Newsom Announces Results'))
const namedRole = (market: string, name: string) => actorCategory(named.find(a => a.market === market && a.name === name)!)
assert.equal(namedRole('GB', 'Lizzi Collinge'), 'Politicians / legislators')
assert.equal(namedRole('GB', 'Lisa Nandy'), 'Government ministers / equivalents')
assert.equal(namedRole('SG', 'Lawrence Wong'), 'President / prime minister')
assert.equal(namedRole('NP', 'Arjun Ghimire'), 'Regulators')
assert.equal(namedRole('JP', '渋谷闘志彦'), 'Other named government officials')
assert.ok(acceptsActor(people.get(q.actor)!, { type: 'Politicians / legislators' }))
assert.ok(!acceptsActor(people.get(q.actor)!, { type: 'Regulators' }))
const cabinetAnswer = byID.get('JP-DIET-217-116-A')!
assert.equal(people.get(cabinetAnswer.actor)?.name, 'Cabinet of Japan')
assert.ok(!isNamedStakeholder(people.get(cabinetAnswer.actor)))
assert.match(cabinetAnswer.venue, /Cabinet/)
assert.equal(related(cabinetAnswer)[0].id, 'JP-DIET-217-116-Q')
const unnamedGovReply = events.find(e => people.get(e.actor)?.name === 'Government of Nepal')!
assert.ok(unnamedGovReply)
assert.ok(!isNamedStakeholder(people.get(unnamedGovReply.actor)))
assert.ok(unnamedGovReply.venue)
console.log('Named stakeholder checks passed', named.length, 'named people in', actorCategories.length, 'role groups')
// Every monitored US state/DC has at least one named source-linked actor event;
// cohort role existence is not a claim that every source or role is covered.
const linkedActors = new Set(events.filter(e=>e.url.startsWith('https://')).map(e=>e.actor))
assert.equal([...weeklyMarkets].filter(m=>m.startsWith('US-')&&named.some(a=>a.market===m&&linkedActors.has(a.id))).length,51)

// Minister in PM office and PM programme chair are not heads of government.
assert.equal(namedRole("TH","ชูศักดิ์ ศิรินิล"),"Government ministers / equivalents")
assert.equal(namedRole("TH","Anutin Charnvirakul"),"President / prime minister")
assert.equal(namedRole("PK","Rana Mashhood Ahmad Khan"),"Other named government officials")
