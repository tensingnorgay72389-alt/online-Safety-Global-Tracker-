import assert from 'node:assert/strict'
import { actorCategory, events, namedStakeholders, weeklyMarkets, type Actor, type Item } from '../src/explore/model.ts'
import {stakeholderRingEntries,ringForActor,ringGroups,ringMarkers} from '../src/explore/stakeholderRingsModel.ts'
const people=namedStakeholders()
for(const market of weeklyMarkets){
  const result=stakeholderRingEntries(market,people,events,actorCategory)
  assert.equal(result.filter(e=>e.actor).length, people.filter(a=>a.market===market).length)
  assert.equal(new Set(result.map(e=>e.id)).size,result.length)
  assert.ok(result.every(e=>e.actor?.market===market||(!e.actor&&e.group==='courts'&&e.evidence.every(row=>row.market===market))))
  assert.ok(result.every(e=>ringGroups.some(g=>g.id===e.group)))
}
const np=stakeholderRingEntries('NP',people,events,actorCategory)
assert.equal(np.filter(x=>!x.actor&&x.name==='Supreme Court of Nepal').length,1)
assert.ok(np.find(x=>x.name==='Supreme Court of Nepal')!.evidence.length>=1)
const pk=stakeholderRingEntries('PK',people,events,actorCategory)
assert.ok(pk.some(x=>!x.actor&&x.name==='Islamabad High Court'))
const tx=stakeholderRingEntries('US-TX',people,events,actorCategory)
assert.equal(tx.filter(e=>!e.actor&&e.name.includes('Fifth Circuit')).length,1)
assert.ok(tx.find(e=>e.name.includes('Fifth Circuit'))!.evidence.length>=2)
const fake={id:'NP-NTA-GAME-2076-INTERIM', market:'NP',url:'https://example.test/fake'} as Item
assert.equal(stakeholderRingEntries('NP',[],[fake],actorCategory).length,0)
const generic={id:'TH-URGENT-TAKEDOWN-2569@2026-10-14',market:'TH',url:'https://www.ilaw.or.th/articles/59615'} as Item
assert.equal(stakeholderRingEntries('TH',[],[generic],actorCategory).length,0)
const actor={id:'a',name:'Named Judge',market:'NP',type:'Person',refs:[],roles:[{id:'r',role:'Chief Justice',office:'Court',date:'2026-01-01',party:'',url:'https://example.gov'}]} as Actor
assert.equal(ringForActor(actor,'Role requires confirmation'),'courts')
assert.equal(ringForActor({...actor,roles:[{...actor.roles[0],role:'Justice ministry official'}]},'Other named government officials'),'officials')
console.log('Stakeholder role ring tests passed across '+weeklyMarkets.size+' priority jurisdictions')

for(const market of weeklyMarkets){
  const entries=stakeholderRingEntries(market,people,events,actorCategory)
  for(const filter of ['', 'heads','ministers','regulators','courts','legislators'] as const){
    const markers=ringMarkers(entries,filter)
    assert.ok(markers.every(m=>m.initials&&m.x>=25&&m.x<=375&&m.y>=25&&m.y<=375))
    assert.equal(new Set(markers.map(m=>m.entry.id)).size,markers.length)
    if(filter)assert.ok(markers.every(m=>m.entry.group===filter))
    for(let i=0;i<markers.length;i++)for(let j=i+1;j<markers.length;j++){
      const a=markers[i],b=markers[j]
      assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>=34,market+' '+filter+' '+a.entry.name+' '+b.entry.name)
    }
    for(const m of markers){
      const radius=Math.hypot(m.x-200,m.y-200)
      assert.ok(m.entry.group==='heads'?radius<=30:m.entry.group==='legislators'?radius>148:radius>70&&radius<148)
    }
  }
}
console.log('Individual marker geometry and overflow tested across all priority jurisdictions')
