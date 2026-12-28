import assert from 'node:assert/strict'
import { availablePropositions, classifyExplicitStance, spectrumRows, instrumentStance, spectrumSourceAccepted } from '../src/explore/spectrumModel.ts'
import type { Actor, Item } from '../src/explore/model.ts'
const names = new Map([['law1',{name:'Policy A'}], ['law2',{name:'Policy B'}]])
const actors: Actor[] = ['A','B','C','D','E','F'].map(id => ({id, name:id, market:'AU', roles:[], refs:[], type:'Person'}))
const event = (id:string,actor:string,stance:string,proposition='Prohibit paid loot boxes',instrument='law1',kind='Debate',url='https://example.gov/source'):Item =>
  ({id,actor,stance,proposition,instrument,kind,url,date:'2026-01-01',market:'AU'} as Item)
const records = [
  event('1','A','Supports bill'),event('2','B','Opposes bill as drafted'),
  event('3','C','Supports bill with amendments'),event('4','D','Neutral on bill'),
  event('5','E','Supports bill','Different proposal','law2'),
  event('6','F','Supports bill','Prohibit paid loot boxes','law1','Question'),
  event('7','B','Supports bill','Prohibit paid loot boxes','law1'),
  event('8','E','Supports amendment','Prohibit paid loot boxes','law1'),
  event('9','A','Opposes bill','Different proposal','law2'),
  event('10','F','Opposes bill','Prohibit paid loot boxes','law1','Debate','javascript:alert(1)'),
]
const safe = (s:string) => s.startsWith('https://')
const options=availablePropositions(records,new Set(actors.map(a=>a.id)),names,safe)
const whole=options.find(x=>x.id==='instrument:law1')!
const result=spectrumRows(actors,records,whole,safe)
assert.deepEqual(Object.fromEntries(result.map(x=>[x.actor.id,x.band])),{A:'Supportive',B:'Mixed / conditional',C:'Mixed / conditional',D:'Neutral',E:'Not classified',F:'Not classified'})
assert.equal(result.find(x=>x.actor.id==='B')?.evidence.length,2)
const exact=options.find(x=>x.mode==='exact' && x.instrument==='law1' && x.proposition==='Prohibit paid loot boxes')!
assert.equal(spectrumRows(actors,records,exact,safe).find(x=>x.actor.id==='E')?.band,'Supportive')
assert.equal(classifyExplicitStance('Requests stronger restrictions'),'Not classified')
assert.equal(classifyExplicitStance('Supports bill but seeks stronger remedies'),'Mixed / conditional')
assert.equal(classifyExplicitStance('No position'),'Not classified')
assert.equal(instrumentStance(event('x','A','Supports amendment')),'Not classified')
assert.equal(instrumentStance(event('x','A','Supports stronger enforcement')),'Not classified')
assert.ok(!options.some(p=>p.evidenceCount===0))
console.log('Stakeholder spectrum tests passed')

assert.equal(classifyExplicitStance('Strongly supports passage of the GUARD Act'),'Strongly supportive')
assert.equal(classifyExplicitStance('Qualified support for age checks with privacy protections'),'Qualified support')
assert.equal(classifyExplicitStance('Qualified opposition to blanket bans'),'Qualified opposition')
assert.equal(classifyExplicitStance('Strongly opposes outright exclusion'),'Strongly opposed')
assert.equal(classifyExplicitStance('Concerned about loot boxes'),'Not classified')
const duplicate = {...records[0],id:'duplicate'}
assert.equal(spectrumRows(actors,[...records,duplicate],whole,safe).find(x=>x.actor.id==='A')?.evidence.length,1)
const varyingStrength = [event('s','A','Strongly supports bill'),event('q','A','Qualified support for provision')]
assert.equal(spectrumRows(actors,varyingStrength,exact,safe).find(x=>x.actor.id==='A')?.band,'Qualified support')

const apURL='https://apnews.com/article/example'
const checkPrimary = (s:string) => safe(s) && !s.includes('apnews.com')
const checkCanonical = (s:string) => safe(s) ? s : ''
const sourceCheck=(url:string, item?:Item)=>spectrumSourceAccepted(url,item,checkPrimary,checkCanonical)
const plainAP=event('ap','A','Supports bill','Test proposal','law1','Statement',apURL)
const reviewedAP={...plainAP, id:'verified-ap', stanceEvidence:'media-report' as const}
assert.equal(availablePropositions([plainAP],new Set(['A']),names,sourceCheck).length,0)
const apProposition=availablePropositions([reviewedAP],new Set(['A']),names,sourceCheck).find(p=>p.mode==='exact')!
assert.ok(apProposition)
assert.equal(spectrumRows(actors,[plainAP,reviewedAP],apProposition,sourceCheck).find(x=>x.actor.id==='A')?.band,'Supportive')
assert.equal(sourceCheck('http://apnews.com/a',reviewedAP),false)
assert.equal(sourceCheck('javascript:alert(1)',reviewedAP),false)

import { mediaAuditSummary, mediaAuditRows } from '../src/explore/mediaEvidenceAudit.ts'
import mediaData from '../src/explore/mediaSpectrumEvidence.json' with {type:'json'}
assert.deepEqual(mediaAuditSummary,{marketsSearched:23,marketsWithEvidence:23,mediaRecords:61,unknown:11,officialRecords:9})
assert.equal(new Set(mediaData.map(x=>x.id)).size,70)
assert.equal(mediaAuditRows.find(x=>x.market==='SA')?.interviews,0)
assert.equal(mediaAuditRows.find(x=>x.market==='SA')?.reports,1)
assert.match(mediaAuditRows.find(x=>x.market==='SA')!.result,/One named NCA Governor statement/)
assert.equal(mediaAuditRows.filter(x=>x.unknown===1).map(x=>x.market).sort().join(','),'GB,PH,VN')
assert.equal(mediaAuditRows.find(x=>x.market==='AE')?.unknown,3)
assert.equal(mediaAuditRows.reduce((sum,r)=>sum+r.official,0),9)
const aeStances = mediaData.filter(e=>e.market==='AE' && e.proposition==='Cabinet Resolution 106/2026: under-15 account restriction')
assert.equal(aeStances.length,2)
assert.ok(aeStances.every(e=>e.instrument==='AE-CR-106-2026' && classifyExplicitStance(e.stance)==='Supportive'))
assert.equal(mediaData.find(e=>e.id==='AE-POSITION-20260429-TAHNOUN-Q')?.kind,'Question')
assert.equal(classifyExplicitStance(mediaData.find(e=>e.id==='AE-POSITION-20260429-KHADEM')!.stance),'Not classified')

assert.equal(mediaAuditRows.find(x=>x.market==='KR')?.unknown,3)

import {positionItems} from '../src/explore/spectrumModel.ts'
import {events,namedStakeholders,instruments,isPrimary} from '../src/explore/model.ts'
const turkeyActors=namedStakeholders().filter(a=>a.market==='TR')
const trPositions=positionItems(events.filter(e=>e.market==='TR'))
const trOptions=availablePropositions(trPositions,new Set(turkeyActors.map(a=>a.id)),instruments,isPrimary)
const trBan=trOptions.find(p=>p.proposition==='Under-15 social network access restriction')!
const trAge=trOptions.find(p=>p.proposition==='Mandatory social network age verification and privacy safeguards')!
const trGames=trOptions.find(p=>p.proposition==='Game platform age ratings, parental controls and local representation')!
assert.ok(trBan && trAge && trGames)
const trBand=(prop:typeof trBan,name:string)=>spectrumRows(turkeyActors,trPositions,prop,isPrimary).find(r=>r.actor.name===name)?.band
assert.equal(trBand(trBan,'Recep Tayyip Erdoğan'),'Supportive')
assert.equal(trBand(trBan,'Uğur Poyraz'),'Opposed')
assert.equal(trBand(trAge,'Mehmet Mustafa Gürban'),'Qualified opposition')
assert.equal(trBand(trGames,'Elif Esen'),'Mixed / conditional')
assert.equal(trBand(trGames,'Erkan Akçay'),'Supportive')
assert.equal(trBand(trGames,'Rıdvan Uz'),'Not classified')
assert.equal(new Set(trPositions.map(e=>e.id)).size,events.filter(e=>e.market==='TR').length)
assert.ok(trBan.evidenceCount>=5)
console.log('Turkey policy-specific spectrum regression passed')
