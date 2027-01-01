import assert from 'node:assert/strict'
import { events, asOf, byID, reviewedCases, associatedMarkets, matchesMarket, type Item } from '../src/explore/model.ts'
import {
  developmentWindow, developmentCutoff, evidenceOf, isDuplicateDevelopment, reviewedCurrentDay,
  prepareDevelopments, filterDevelopments, groupDevelopments, distinctDevelopmentCount,
} from '../src/explore/developmentModel.ts'

const fixture = (patch: Partial<Item> = {}): Item => ({
  id: 'new', market: 'GB', date: '2026-12-23',
  title: 'Platform Safety Bill', kind: 'Legislation', stage: 'Introduced',
  topic: 'Platform safety', url: 'https://bills.parliament.uk/bills/1234',
  cues: [], source: '', version: 'fixture', issue: 'platform safety', span: '',
  origin: 'Archive', actor: '', role: '', instrument: 'fixture-bill',
  summary: 'Bill introduced in the House.', deadline: '',
  sectors: ['Social media'], priority: true, stance: '', target: '', delay: '',
  observed: '2026-12-25', group: '', proposition: '', ...patch,
})
const week = developmentWindow('week', '2026-12-26')
assert.deepEqual(week, {from:'2026-12-19', through:'2026-12-25', cutoff:'2026-12-26', days:7})
assert.equal(developmentWindow('month', '2026-12-26').from, '2026-11-26')
assert.equal(developmentWindow('year', '2026-12-26').from, '2025-12-26')
assert.equal(developmentWindow('week', '2027-01-03').from, '2026-12-27')
assert.throws(() => developmentWindow('week', '2026-02-30'))

const first = fixture()
const reprint = fixture({id:'reprint',date:'2026-12-25',url:first.url + '?utm_source=reprint'})
const second = fixture({id:'second',stage:'Committee referral',date:'2026-12-24',summary:'Bill referred to committee.'})
const consultation = fixture({id:'consultation',kind:'Consultation',stage:'Consultation opened',instrument:'fixture-consult',deadline:'2027-01-14',summary:'Draft consultation published.',title:'Safety consultation'})
const alternate = {...consultation,id:'alternate-source',stage:'Public consultation open',url:'https://www.gov.uk/consultations/platform-safety',title:'Views invited on the safety proposal',citations:['https://www.gov.uk/official-draft']}
const extension = {...consultation,id:'extension',stage:'Deadline extended',date:'2026-12-25',deadline:'2027-02-01'}
const deadlineChanged = {...consultation,id:'deadline-changed',deadline:'2027-02-01'}
const incomplete = {...consultation,id:'incomplete',deadline:''}

assert.ok(isDuplicateDevelopment(first,reprint))
assert.ok(!isDuplicateDevelopment(first,second))
assert.ok(!isDuplicateDevelopment(first,{...first,id:"distinct-amendment",date:"2026-12-24",url:"https://www.gov.uk/official-amendment",summary:"Distinct substantive replacement provisions"}))
assert.ok(isDuplicateDevelopment(consultation,alternate))
assert.ok(!isDuplicateDevelopment(consultation,extension))
assert.ok(!isDuplicateDevelopment(consultation,deadlineChanged))
const dedup = prepareDevelopments([first,reprint,second,consultation,alternate,extension,deadlineChanged,incomplete])
assert.equal(dedup.length, 5)
const introduced = dedup.find(d => d.event.id === 'new')!
assert.equal(introduced.event.date,'2026-12-23')
assert.equal(introduced.records.length,2)
assert.ok(dedup.some(d => d.citations.includes('https://www.gov.uk/official-draft') && d.citations.includes(consultation.url)))
assert.equal(groupDevelopments(dedup).length,2)
assert.equal(dedup.reduce((n,d)=>n+d.records.length,0),8)

const speaker = fixture({id:'speaker',kind:'Statement',stage:'Ministerial statement',actor:'speaker-1',proposition:'Support parental controls',summary:'Minister supports parental controls.',span:'turn-1'})
assert.ok(isDuplicateDevelopment(speaker,{...speaker,id:'speaker-repeat',url:'https://www.gov.uk/news/minister-statement'}))
assert.ok(!isDuplicateDevelopment(speaker,{...speaker,id:'different-speaker',actor:'speaker-2'}))
assert.ok(!isDuplicateDevelopment(speaker,{...speaker,id:'different-position',proposition:'Opposes parental controls'}))

const historical = fixture({id:'historic',date:'2026-12-20',origin:'Historical correction · Publication',title:'Verified original action',instrument:'historical'})
const archived = fixture({id:'archive-old',date:'2026-03-05',title:'An earlier policy',instrument:'earlier'})
const earliest = fixture({id:'earliest',date:'2025-12-26',title:'Earliest annual event',instrument:'earliest'})
const before = fixture({id:'before',date:'2025-12-25',title:'Outside reporting year',instrument:'before'})
const future = fixture({id:'future',date:'2026-12-26',title:'Current incomplete UTC day',instrument:'future'})
const schedule = fixture({id:'schedule',kind:'Deadline',stage:'Consultation closes',date:'2027-01-15',title:'Future deadline',instrument:'deadline'})
const lead = fixture({id:'lead',origin:'Review · secondary discovery pending primary verification'})
const preview = fixture({id:'preview',origin:'Preview'})
const undated = fixture({id:'undated',date:'2026-02-30'})
const nonProvider = fixture({id:'case-unreviewed',kind:'Enforcement',stage:'Individual enforcement'})
assert.equal(evidenceOf(lead),undefined)
assert.equal(evidenceOf(preview),undefined)
assert.equal(evidenceOf(undated),undefined)
assert.equal(evidenceOf(nonProvider),undefined)
const aggregate=prepareDevelopments([historical,archived,earliest,before,future,schedule,lead,preview,undated,nonProvider,first,reprint])
const select=(period:'week'|'month'|'year',includeHistory=true)=>filterDevelopments(aggregate,{period,includeHistory,cutoff:'2026-12-26'}).map(d=>d.event.id)
assert.deepEqual(select('week'),['new','historic'])
assert.deepEqual(select('week',false),['new'])
assert.deepEqual(select('month'),['new','historic'])
assert.deepEqual(select('year'),['new','historic','archive-old','earliest'])
assert.deepEqual(select('year',false),['new','archive-old','earliest'])
assert.equal(filterDevelopments(aggregate,{period:'week',includeHistory:true,sector:'Video games',cutoff:'2026-12-26'}).length,0)
assert.equal(filterDevelopments(aggregate,{period:'week',includeHistory:true,search:'earlier policy',cutoff:'2026-12-26'}).length,0)
assert.equal(filterDevelopments(aggregate,{period:'year',includeHistory:true,search:'earlier policy',cutoff:'2026-12-26'}).length,1)

// Reprints from an older event cannot appear new in a narrow window.
const old = fixture({id:'old',date:'2026-11-20'})
const replay = {...old,id:'replay',date:'2026-12-24',url:old.url+'?utm_medium=feed'}
assert.equal(filterDevelopments(prepareDevelopments([old,replay]),{period:'week',includeHistory:true,cutoff:'2026-12-26'}).length,0)

// Real snapshot integration: week/month/year include exactly nested date
// windows, reviewed enforcement is provider-level, and later milestones and
// paired parliamentary questions/answers are retained.
const all=prepareDevelopments()
const actual=(period:'week'|'month'|'year',includeHistory=true)=>filterDevelopments(all,{period,includeHistory})
const ranges=['week','month','year'] as const
for(const period of ranges){
  const range=developmentWindow(period)
  const rows=actual(period)
  assert.ok(rows.every(d=>d.event.date>=range.from && d.event.date<range.cutoff))
  assert.ok(rows.filter(d=>d.kind==='Enforcement').every(d=>reviewedCases[d.event.id]?.decision==='include'))
  assert.equal(new Set(rows.map(d=>d.event.id)).size,rows.length)
  assert.ok(actual(period,false).every(d=>d.collected))
  assert.ok(rows.length >= actual(period,false).length)
}
assert.ok(actual('week').length < actual('month').length)
assert.ok(actual('month').length < actual('year').length)
assert.ok(developmentCutoff >= asOf)
assert.ok(actual('week').some(d=>d.event.id==='NP-TIMILSINA-20261226'))
assert.ok(actual('week').some(d=>d.event.id==='JP-EGOV-095261020@2026-12-25' && d.kind==='Consultations'))
assert.ok(filterDevelopments(all,{period:'week',includeHistory:true,cutoff:'2026-12-28'}).some(d=>d.event.id==='NP-MASS-13259' && d.evidence==='Historical review'))
assert.ok(!actual('week',false).some(d=>d.event.id==='NP-MASS-13259'))
assert.ok(!actual('year').some(d=>d.event.id==='KR-KFTC-NEXON-20261223-LITIGATION'))
const priorWeek=filterDevelopments(all,{period:'week',includeHistory:true,cutoff:'2026-12-28'})
const korea=groupDevelopments(priorWeek).find(g=>g.instrument==='KR-BILL-2224274-2026')!
assert.equal(korea.items.filter(x=>x.kind==='Legislation').length,2)
assert.ok(korea.items.some(x=>x.kind==='Political intelligence'))
const dpdp=groupDevelopments(priorWeek).find(g=>g.instrument==='IN-DPDP-2023')!
assert.ok(dpdp.items.some(x=>x.event.kind==='Question'))
assert.ok(dpdp.items.some(x=>x.event.kind==='Response'))
assert.ok(events.some(e=>e.date>=asOf && e.kind==='Deadline'))
assert.ok(actual('year').every(d=>byID.has(d.event.id)))
console.log('Development checks passed:',ranges.map(p=>p+': '+actual(p).length+' ('+actual(p,false).length+' collected)').join(', '))
// One multistate letter, multiple distinct named signatories and roles.
const coalition=all.filter(d=>d.event.sharedDevelopment==='US-AG-KIDS-20260526')
assert.ok(coalition.length>=9)
assert.equal(distinctDevelopmentCount(coalition),1)
assert.equal(groupDevelopments(coalition).length,1)
assert.equal(groupDevelopments(coalition)[0].market,'US')

const late=reviewedCurrentDay(all,{period:'week',includeHistory:true})
assert.ok(late.some(d=>d.event.id==='US-NY-RAISE-20270101'))
assert.ok(late.some(d=>d.event.id==='US-IL-104-0538-20270101'))
assert.ok(late.every(d=>d.event.date===developmentCutoff&&d.evidence==='Current sweep'))
assert.ok(!late.some(d=>actual('week').some(x=>x.event.id===d.event.id)))

// Joint federal/state action is visible in each jurisdiction but one case globally.
const jointId='e76da19656e1ed2d571092aa0b6d739a'
const joint=byID.get(jointId)!
assert.deepEqual(associatedMarkets(joint),['US-PA','US','US-UT'])
assert.ok(matchesMarket(joint,'US')&&matchesMarket(joint,'US-UT')&&!matchesMarket(joint,'US-TX'))
for (const market of associatedMarkets(joint)) {
 const matching=filterDevelopments(all,{period:'week',includeHistory:true,market,cutoff:'2026-12-28'}).filter(d=>d.event.id===jointId)
 assert.equal(matching.length,1)
 assert.ok(matching[0].citations.includes('https://www.ftc.gov/system/files/ftc_gov/pdf/2523015robloxcomplaint.pdf'))
}
assert.equal(all.filter(d=>d.event.id===jointId).length,1)

// December 30 targeted review cutoff does not change collection status.
assert.equal(developmentCutoff,'2027-01-01')
const snap=actual('week').filter(d=>d.event.id==='US-SNAP-MULTISTATE-20261230')
assert.equal(snap.length,1)
assert.equal(snap[0].kind,'Enforcement')
assert.ok(matchesMarket(snap[0].event,'US-CA') && matchesMarket(snap[0].event,'US-NY'))
assert.ok(!matchesMarket(snap[0].event,'US-NV'))
const preliminary=actual('week').find(d=>d.event.id==='US-CA-AB1709-2026-PI-20261230')
assert.equal(preliminary?.kind,'Legislation')
assert.ok(!actual('week').some(d=>d.event.id==='US-CA-AB1709-2026-EFFECTIVE'))
