import assert from 'node:assert/strict'
import { detailedLaws, politics, wordCount, verifiedGovernmentLinks } from '../src/explore/reviewedSummaries.ts'
import { events, historical, laws, byID, reviewedCases, weekly, related } from '../src/explore/model.ts'
const order=['Social media','Video games','AI companions','General / other']
for(const [id,x] of Object.entries(detailedLaws)){
 assert.ok(laws.some(r=>r.id===id)||historical.some(r=>r.id===id))
 assert.ok(x.points.length>0&&x.points.length<=10)
 assert.ok(x.source.startsWith('https://')&&x.tierNote)
 assert.ok(wordCount(x.tierNote+' '+x.points.map(p=>p.provision+' '+p.text).join(' '))<=300)
 assert.ok(x.points.every((p,i)=>!i||order.indexOf(x.points[i-1].sector)<=order.indexOf(p.sector)))
}
for(const [id,d] of Object.entries(politics)){
 assert.ok(byID.has(id))
 assert.ok(wordCount(d.text)<=50&&d.source.startsWith('https://'))
}
assert.equal(historical.length,60);assert.equal(events.length,725)
assert.equal(events.filter(weekly).length,14)
for(const [a,qs] of Object.entries(verifiedGovernmentLinks)){assert.ok(byID.has(a));for(const q of qs){assert.ok(related(byID.get(q)!).some(x=>x.id===a));assert.equal(byID.get(a)?.market,byID.get(q)?.market)}}
assert.equal(Object.values(reviewedCases).filter(c=>c.decision==='include').length,46)
assert.ok(politics['ece4f904827bfb72e9a0bee8d8e6e8ca'].text.includes('PEGI'))
console.log('Expanded source-reviewed profiles:',Object.keys(detailedLaws).length,'political records:',Object.keys(politics).length)
assert.ok(detailedLaws['MX-EDS-2026'].points.some(p=>p.sector==='Video games'&&p.text.includes('expressly')))
assert.equal(verifiedGovernmentLinks['IN-PQ-LS187-5615-A'].length,4)
for(const id of verifiedGovernmentLinks['IN-PQ-LS187-5615-A'])assert.ok(related(byID.get(id)!).some(x=>x.id==='IN-PQ-LS187-5615-A'))
assert.ok(politics['IN-PQ-LS187-4191-A'].text.includes('did not specify'))
assert.ok(detailedLaws['VN-AI-142-2026'].points.some(p=>p.sector==='Video games'&&p.text.includes('No blanket exclusion')))
assert.ok(detailedLaws['CA-C36-2026'].tierNote.includes('no blanket'))
assert.ok(historical.find(x=>x.id==='CA-OPC-CHILD-CODE-2026')?.deadline==='2027-01-20')
assert.ok(related(byID.get('CA-HOC152-C34-Q1')!).some(x=>x.id==='CA-HOC152-C34-A1'))
assert.equal(related(byID.get('CA-HOC152-C34-GAMES')!).length,0)

assert.ok(byID.get('NP-NTA-20820402')?.summary.includes('082-WO-0182'))

assert.ok(detailedLaws['VN-DECREE-98-2026'].points.some(p=>p.sector==='Video games'&&p.text.includes('VND20–30m')))
assert.ok(detailedLaws['VN-CYBER-333-2026'].tierNote.includes('not blanket immediate'))
assert.ok(detailedLaws['VN-CYBER-330-2026'].points.some(p=>p.provision.includes('31')&&p.text.includes('VND50–100m')))
assert.ok(detailedLaws['VN-54-2026-QH16'].tierNote.includes('does not amend'))
assert.ok(detailedLaws['VN-CYBER-116-2025'].tierNote.includes('replaces 2018'))

assert.ok(detailedLaws['VN-DECREE-174-2026'].points.some(p=>p.text.includes('VND170–200m')))
