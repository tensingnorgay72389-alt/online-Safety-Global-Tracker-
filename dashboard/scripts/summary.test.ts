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
assert.equal(historical.length,119);assert.equal(events.length,953)
assert.equal(events.filter(weekly).length,14)
for(const [a,qs] of Object.entries(verifiedGovernmentLinks)){assert.ok(byID.has(a));for(const q of qs){assert.ok(related(byID.get(q)!).some(x=>x.id===a));assert.equal(byID.get(a)?.market,byID.get(q)?.market)}}
assert.equal(Object.values(reviewedCases).filter(c=>c.decision==='include').length,77)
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

assert.ok(detailedLaws['BR-ANPD-AGE-2026'].tierNote.includes('High'))
assert.ok(detailedLaws['BR-ANPD-AGE-2026'].points.some(p=>p.sector==='Video games'&&p.text.includes('fully blocked')))
assert.equal(historical.find(x=>x.id==='BR-ANPD-AGE-2026')?.deadline,'2027-03-17')
assert.ok(detailedLaws['BR-ANPD-226-2026'].tierNote.includes('>5m')&&detailedLaws['BR-ANPD-226-2026'].tierNote.includes('>1m'))
assert.ok(byID.get('BR-ANPD-DISCORD-20261118')?.summary.includes('underlying investigation')||byID.get('BR-ANPD-DISCORD-20261118')?.summary.includes('Underlying investigation'))
assert.ok(detailedLaws['BR-PDL-470-2026'].tierNote.includes('Not enacted'))
assert.ok(detailedLaws['BR-MCI-12975-2026'].points.some(p=>p.provision==='Art. 15-A'))
assert.equal(related(byID.get('BR-PDL-470-AMIN')!).length,0)

assert.ok(detailedLaws['KR-BILL-2221679-2026'].tierNote.includes('Pending proposal'))
assert.ok(byID.get('KR-BILL-2224274-2026-INTRO')?.origin.includes('verified current sweep'))
assert.ok(detailedLaws['KR-BILL-2224274-2026'].points.some(p=>p.text.includes('seven days')))

assert.ok(detailedLaws["ID-PERMEN-9-2026"].points.some(p=>p.text.includes("not universal mandates")))
assert.ok(detailedLaws["PH-NPC-2024-03"].points.some(p=>p.text.includes("not a loot-box ban")))
assert.ok(byID.get("ID-PSE-JUDGMENT-20230516")?.summary.includes("appeal status"))
assert.ok(historical.find(x=>x.id==="PH-HBN-9461-2026")?.status.includes("enactment not verified"))

assert.ok(historical.find(x=>x.id==="SA-SHURA-CHILD-ART12-2026")?.status.includes("enactment not verified"))
assert.ok(byID.get("PK-TELCO-CHILD-BILL-2026-EXT")?.summary.includes("18 December"))
assert.ok(detailedLaws["SA-SHURA-CHILD-ART12-2026"].points.some(p=>p.text.includes("no express universal")))

assert.ok(detailedLaws["KH-PDP-DRAFT-2026"].points.some(p=>p.text.includes("under-16 consent-based")))
assert.ok(detailedLaws["AE-FD-26-2025"].tierNote.includes("1 Jan 2027"))
assert.ok(byID.get("AE-NMA-EVENT-RULES-2026@2026-12-24")?.origin.includes("verified current sweep"))
assert.ok(detailedLaws["LA-ECOM31-2022"].points.some(p=>p.text.includes("No general responsibility to monitor")))
assert.ok(historical.find(x=>x.id==="LA-CYBER-AMEND-2026")?.status.includes("unresolved"))

assert.ok(detailedLaws['PK-BLOCKING-SRO1343-2021'].tierNote.includes('500,000'))
assert.ok(detailedLaws['PK-REVIEW-PECA-II-2025'].points.some(p=>p.text.includes('Authority deadline')))
assert.ok(byID.get('PK-PUBG-IHC-20200724')?.summary.includes('set aside'))
assert.ok(detailedLaws['SA-CST-DCP-2023'].tierNote.includes('online games no CST tool'))
assert.equal(verifiedGovernmentLinks['IN-PQ-LS189-689-A'].length,2)
for (const id of verifiedGovernmentLinks['IN-PQ-LS189-689-A']) assert.ok(related(byID.get(id)!).some(x=>x.id==='IN-PQ-LS189-689-A'))

assert.ok(detailedLaws['TH-PDPA-2562'].tierNote.includes('Under 10'))
assert.ok(detailedLaws['TH-ETC-SOCIAL-ADS-2569'].points.some(p=>p.text.includes('90 days')))
assert.ok(byID.get('TH-TECHCRIME-EVALUATION-20261130')?.deadline==='2026-12-29')
assert.ok(detailedLaws['NP-MASS-13259'].points.some(p=>p.provision==='S. 8'&&p.text.includes('foreign online news')))
assert.equal(related(byID.get('NP-MINISTER-SOCIAL-20260930')!).length,0)
assert.equal(reviewedCases['NP-NTA-TIKTOK-20240822'].subject,'TikTok')

assert.ok(detailedLaws['TH-DPE-DRAFT-2569'].tierNote.includes('thresholds not specified'))

assert.equal(byID.get('f11ce3e0727a3bdbce80cb72cdee4bff')?.instrument,'IN-NCPCR-DRAFT-2026')
assert.equal(events.filter(e=>e.kind==='Consultation'&&e.instrument==='IN-NCPCR-DRAFT-2026').length,1)
assert.ok(detailedLaws['IN-NCPCR-DRAFT-2026'].points.find(p=>p.sector==='Video games'&&p.text.includes('exact odds')&&p.text.includes('below 16')))
assert.ok(detailedLaws['IN-NCPCR-DRAFT-2026'].tierNote.includes('thresholds unverified'))
assert.equal(related(byID.get('IN-PQ-RS272-472-Q')!).find(e=>e.kind==='Response')?.id,'IN-PQ-RS272-472-A')

assert.ok(historical.find(x=>x.id==='CA-S252-2026')?.status.includes('not enacted'))
assert.ok(detailedLaws['CA-S252-2026'].points.some(p=>p.text.includes('No fixed removal time')))
assert.equal(byID.get('CA-RIDR-AI-20261208-REQUEST')?.deadline,'2027-05-07')
assert.equal(related(byID.get('CA-RIDR-AI-20261208-REQUEST')!).length,0)
assert.equal(related(byID.get('CA-C34-20261208-PETITCLERC')!).length,0)

assert.ok(historical.find(x=>x.id==='CA-C22-2026')?.status.includes('Enacted 16 December'))
assert.ok(detailedLaws['CA-C22-2026'].tierNote.includes('no listed classes'))
assert.ok(byID.get('CA-C22-20270614-EFFECT')?.summary.includes('Part 2'))
assert.equal(byID.get('CA-C22-20261209-MESSAGE')?.target,'')

assert.ok(detailedLaws['KR-PIPA-2011'].tierNote.includes('KRW180bn'))
assert.ok(detailedLaws['KR-PIPA-2011'].points.some(p=>p.text.includes('up to 10%')))
assert.ok(detailedLaws['KR-ECOMMERCE-21312-2026'].tierNote.includes('deferred through 20 January 2027'))
assert.equal(byID.get('KR-PIPC-DARK-PATTERNS-OPEN')?.deadline,'2027-01-08')
assert.equal(events.filter(e=>e.kind==='Consultation'&&e.instrument==='KR-PIPC-DARK-PATTERNS-2026').length,1)
assert.ok(byID.get('KR-PIPC-DARK-PATTERNS-OPEN')?.origin.includes('verified current sweep'))
assert.ok(byID.get('KR-PIPC-CHILD-PLAN-ANNOUNCEMENT')?.stage.includes('no formal bill'))
assert.ok(detailedLaws['KR-PIPC-CHILD-PLAN-2026'].points.some(p=>p.sector==='Video games'&&p.text.includes('priority')))
assert.ok(byID.get('KR-PIPC-2K-20251210')?.summary.includes('KRW194.51m'))
assert.ok(byID.get('KR-PIPC-QOOKKA-20250723')?.summary.includes('60 days'))
assert.ok(byID.get('KR-KFTC-NEXON-20261223-LITIGATION')?.origin.includes('secondary discovery'))
assert.equal(related(byID.get('KR-KFTC-CONSUMER-PLAN-20261221')!).length,0)

assert.equal(byID.get('KR-GAME-19242-20240322')?.date,'2024-03-22')
assert.equal(byID.get('KR-GAME-20738-20250801')?.date,'2025-08-01')
assert.ok(detailedLaws['KR-ECOMMERCE-21312-2026'].tierNote.includes('monthly domestic consumers'))
