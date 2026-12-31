import assert from 'node:assert/strict'
import positionEvidence from '../src/explore/mediaSpectrumEvidence.json' with {type:'json'}
import { readFileSync } from 'node:fs'
import { detailedLaws, politics, wordCount, verifiedGovernmentLinks } from '../src/explore/reviewedSummaries.ts'
import { events, historical, laws, byID, reviewedCases, weekly, related, active } from '../src/explore/model.ts'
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
assert.equal(historical.length,462);assert.equal(events.length,3492+positionEvidence.length)
assert.equal(events.filter(weekly).length,14)
for(const [a,qs] of Object.entries(verifiedGovernmentLinks)){assert.ok(byID.has(a));for(const q of qs){assert.ok(related(byID.get(q)!).some(x=>x.id===a));assert.equal(byID.get(a)?.market,byID.get(q)?.market)}}
assert.equal(Object.values(reviewedCases).filter(c=>c.decision==='include').length,151)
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

assert.ok(detailedLaws['VN-DECREE-98-2026'].points.some(p=>p.sector==='Video games'&&p.text.includes('VND20 to 30m')))
assert.ok(detailedLaws['VN-CYBER-333-2026'].tierNote.includes('not blanket immediate'))
assert.ok(detailedLaws['VN-CYBER-330-2026'].points.some(p=>p.provision.includes('31')&&p.text.includes('VND50 to 100m')))
assert.ok(detailedLaws['VN-54-2026-QH16'].tierNote.includes('does not amend'))
assert.ok(detailedLaws['VN-CYBER-116-2025'].tierNote.includes('replaces 2018'))

assert.ok(detailedLaws['VN-DECREE-174-2026'].points.some(p=>p.text.includes('VND170 to 200m')))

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
assert.ok(byID.get("PK-TELCO-CHILD-BILL-2026-EXT")?.summary.includes("December 18"))
assert.ok(detailedLaws["SA-SHURA-CHILD-ART12-2026"].points.some(p=>p.text.includes("no express universal")))

assert.ok(detailedLaws["KH-PDP-DRAFT-2026"].points.some(p=>p.text.includes("under-16 consent-based")))
assert.ok(detailedLaws["AE-FD-26-2025"].tierNote.includes("January 1, 2027"))
assert.ok(byID.get("AE-NMA-EVENT-RULES-2026@2026-12-24")?.origin.includes("verified current sweep"))
assert.ok(detailedLaws["LA-ECOM31-2022"].points.some(p=>p.text.includes("No general responsibility to monitor")))
assert.ok(historical.find(x=>x.id==="LA-CYBER-AMEND-2026")?.status.includes("unresolved"))

assert.ok(detailedLaws['PK-BLOCKING-SRO1343-2021'].tierNote.includes('500,000'))
assert.ok(detailedLaws['PK-REVIEW-PECA-II-2025'].points.some(p=>p.text.includes('Authority deadline')))
assert.ok(byID.get('PK-PUBG-IHC-20200724')?.summary.includes('set aside'))
assert.ok(detailedLaws['SA-CST-DCP-2023'].tierNote.includes('online games no CST tool'))
assert.equal(verifiedGovernmentLinks['IN-PQ-LS189-689-A'].length,2)
for (const id of verifiedGovernmentLinks['IN-PQ-LS189-689-A']) assert.ok(related(byID.get(id)!).some(x=>x.id==='IN-PQ-LS189-689-A'))

assert.ok(detailedLaws['TH-PDPA-2562'].tierNote.includes('Age 10 or younger'))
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

assert.ok(historical.find(x=>x.id==='CA-C22-2026')?.status.includes('Enacted December 16'))
assert.ok(detailedLaws['CA-C22-2026'].tierNote.includes('no listed classes'))
assert.ok(byID.get('CA-C22-20270614-EFFECT')?.summary.includes('Part 2'))
assert.equal(byID.get('CA-C22-20261209-MESSAGE')?.target,'')

assert.ok(detailedLaws['KR-PIPA-2011'].tierNote.includes('KRW180bn'))
assert.ok(detailedLaws['KR-PIPA-2011'].points.some(p=>p.text.includes('up to 10%')))
assert.ok(detailedLaws['KR-ECOMMERCE-21312-2026'].tierNote.includes('deferred through January 20, 2027'))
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
assert.equal(byID.get('NP-NTA-GAME-2076-INTERIM')?.date,'2019-04-19')
assert.equal(byID.get('NP-NTA-GAME-2076-DISPOSITION')?.date,'2024-11-28')
assert.ok(byID.get('NP-NTA-TELEGRAM-20260120')?.summary.includes('not a final decision'))
assert.equal(byID.get('NP-NTA-TIKTOK-20240906')?.date,'2024-09-06')
assert.ok(historical.find(x=>x.id==='NP-NA-JCC7TZJz')?.status.includes('not binding'))
assert.equal(verifiedGovernmentLinks['NP-NA-DEBATE-20250819-GURUNG'].length,16)
assert.equal(related(byID.get('NP-NA-DEBATE-20250819-RIJAL')!).filter(x=>x.kind==='Response').length,1)
assert.equal(related(byID.get('NP-NA-DEBATE-20250819-GAUTAM')!).filter(x=>x.kind==='Response').length,1)
assert.ok(politics['NP-NA-DEBATE-20250819-GAUTAM'].source.includes('na.parliament.gov.np'))
assert.ok(detailedLaws['NP-NA-JCC7TZJz'].tierNote.includes('no legal force'))
assert.equal(related(byID.get('NP-PC-REVIEW-20261222-ARYAL')!).find(e=>e.kind==='Response')?.id,'NP-PC-REVIEW-20261222-TIMILSINA')
assert.ok(byID.get('NP-CHILD-GAMES-20261223-GHIMIRE')?.sectors.includes('Video games'))
assert.equal(byID.get('NP-SOCIAL-ORDER-20250828')?.date,'2025-08-25')
assert.equal(byID.get('NP-SOCIAL-ORDER-20250828@2025-08-28')?.date,'2025-08-28')
assert.equal(byID.get('NP-MASS-13259')?.deadline,'2026-12-29')
assert.ok(byID.get('NP-MASS-13259')?.stage.includes('reported deadline'))
assert.ok(byID.get('NP-SOCIAL-RESTORATION-20250908')?.stage.includes('original lifting order not recovered'))
assert.ok(!byID.get('NP-NTA-BETTING-20260930')?.sectors.includes('Video games'))
assert.equal(related(byID.get('NP-UN-RAPPORTEUR-20260309')!).find(x=>x.kind==='Response')?.id,'NP-UN-GOV-20260218')
assert.ok(historical.find(x=>x.id==='NP-PRESS-ORD-2083')?.status.includes('pending presidential issuance'))
assert.ok(detailedLaws['NP-PRESS-ORD-2083'].points.some(p=>p.text.includes('Personal opinion')))
assert.ok(detailedLaws['NP-PRESS-CODE-2016'].scope.includes('not ordinary social-media hosts'))
assert.equal(byID.get('NP-PRESS-ACT-2048')?.date,'1991-11-14')
assert.ok(detailedLaws['TH-VIDEO-SHOP-2568'].scope.includes('Not a universal online gameplay time limit'))
assert.ok(detailedLaws['TH-VIDEO-SHOP-2568'].tierNote.includes('14:00 to 20:00'))
assert.ok(detailedLaws['TH-VIDEO-SHOP-2568'].tierNote.includes('15 to 18 inclusive'))
assert.ok(detailedLaws['TH-VIDEO-FEES-2568'].points.some(p=>p.text.includes('THB4,000')))
assert.ok(detailedLaws['TH-FILM-VIDEO-2551'].points.some(p=>p.text.includes('phinai fines')))
assert.equal(byID.get('TH-FILM-VIDEO-2551-EFFECT')?.date,'2008-06-02')
assert.equal(related(byID.get('TH-MDES-GAME-20261030')!).length,0)
assert.ok(politics['TH-MDES-GAME-20241009'].text.includes('historical target'))

assert.equal(byID.get("TH-HOUSE-Q223-20260408")?.date,"2026-04-08")
assert.equal(related(byID.get("TH-HOUSE-Q223-20260408")!).find(x=>x.kind==="Response")?.id,"TH-HOUSE-Q223-20260921-A")
assert.equal(byID.get("TH-HOUSE-Q223-20260921-A")?.date,"2026-09-21")
assert.ok(politics["TH-HOUSE-Q223-20260921-A"].text.includes("not new game publisher duties"))

assert.equal(related(byID.get("TH-HOUSE-27-18-20260529-GAME-TAX")!).length,0)
assert.ok(politics["TH-HOUSE-27-18-20260529-GAME-TAX"].text.includes("2 to 6% digital equalization levy"))
assert.ok(detailedLaws['TH-PDPC-AI-GUIDELINES-2569'].points.some(p=>p.text.includes('aged ten or younger')))
assert.ok(detailedLaws['TH-PDPA-2562'].tierNote.includes('Age 10 or younger'))
assert.equal(related(byID.get('TH-SENATE-2059-Q')!).find(x=>x.kind==='Response')?.date,'2026-07-22')
assert.equal(related(byID.get('TH-SENATE-2091-Q')!).find(x=>x.kind==='Response')?.date,'2026-06-08')
assert.ok(!related(byID.get('TH-SENATE-2212-Q')!).some(x=>x.kind==='Response'))
assert.ok(!related(byID.get('TH-SENATE-25691102-3.2.3')!).some(x=>x.kind==='Response'))
assert.ok(detailedLaws['MY-CPC-2026'].source.includes('web.archive.org'))
assert.equal(detailedLaws['MY-CPC-2026'].points.length,10)
assert.equal(detailedLaws['MY-RMC-2026'].points.length,10)
assert.ok(related(byID.get('MY-DR-20261126-GAME-LEE-Q')!).find(x=>x.kind==='Response')?.summary.includes('no special gaming licensing'))
assert.ok(related(byID.get('MY-DR-20261203-SAFETY-SETIU-Q')!).find(x=>x.kind==='Response')?.summary.includes('did not confirm'))

assert.equal(detailedLaws["MY-CMCF-INFLUENCER-2026"].points.length,9)
assert.ok(byID.get("MY-CMCF-INFLUENCER-2026-FINAL")?.summary.includes("Not itself"))

assert.equal(detailedLaws["MY-CONTENT-CODE-4-2026"].points.length,10)
assert.equal(byID.get("MY-CONTENT-CODE-4-2026-REGISTER")?.date,"2026-10-29")

assert.equal(detailedLaws["MY-CMCF-OCC-2-2026"].points.length,8)
assert.equal(detailedLaws["PH-HB11566-2026"].points.length,10)
assert.ok(detailedLaws["PH-HB11566-2026"].tierNote.includes("under 13") && detailedLaws["PH-HB11566-2026"].scope.includes("core gameplay"))
assert.ok(detailedLaws["PH-HB12020-2026"].points.some(p=>p.text.includes("PHP1,000")))
assert.ok(detailedLaws["PH-HB11464-2026"].tierNote.includes("30%"))
assert.ok(historical.find(p=>p.id==="PH-HB09964-2026")?.status.includes("substituted"))
assert.equal(byID.get("PH-HB11566-2026-THIRD")?.date,"2026-10-12")
assert.equal(related(byID.get("PH-SBN-20-2424-SOTTO-Q")!).find(x=>x.id==="PH-SBN-20-2424-PADILLA-A")?.role,"Legislator")
assert.ok(!verifiedGovernmentLinks["PH-SBN-20-2424-PADILLA-A"])
assert.equal(byID.get("PH-PIDS-20261124-TUANO")?.date,"2026-11-24")

assert.equal(detailedLaws["PH-HB12014-2026"].points.length,10)
assert.ok(detailedLaws["PH-HB12014-2026"].points.some(p=>p.sector==="AI companions"&&p.text.includes("crisis-referral")))
assert.ok(detailedLaws["PH-HB12014-2026"].tierNote.includes("not enacted"))
assert.ok(historical.find(p=>p.id==="PH-EO131-2026")?.status.includes("November 12"))
assert.ok(detailedLaws["PH-HB12024-2026"].tierNote.includes("Small providers"))
assert.equal(byID.get("PH-HB02738-2025-FILED")?.date,"2025-07-30")
assert.equal(byID.get("PH-HB11300-2026-FILED")?.date,"2026-09-14")

assert.ok(detailedLaws['JP-PREMIUMS-ACT134-1962'].tierNote.includes('No blanket prohibition'))
assert.ok(related(byID.get('JP-DIET-20261208-122')!).some(x=>x.id==='JP-DIET-20261208-123'))
assert.ok(byID.get('JP-SENATE-222-117-Q')?.stage.includes('delayed'))

assert.equal(byID.get('b23666a9e0f990c5691d15dd809371be')?.instrument,'JP-AI-ACT53-2025')

assert.equal(byID.get('MX-LFDA-2020-2026-EFFECT')?.date,'2027-06-16')
assert.ok(detailedLaws['MX-LFDA-2020-2026'].tierNote.includes('180 calendar days'))
assert.ok(detailedLaws['MX-LMTR-232-2025'].authority.includes('Gobernación'))
assert.ok(!related(byID.get('MX-CD-20261007-KALIONCHIZ')!).some(x=>x.kind==='Response'))

// Legal-card inline summary contracts: preserve review source and version boundaries.
const { inlineObligations, firstObligationCard } = await import('../src/explore/obligationModel.ts')
const futureGame = byID.get('KR-GAME-7941-2006@22085-effective')!
const existingGame = byID.get('KR-GAME-7941-2006@20485-effective')!
const futureSummary = inlineObligations(futureGame)!
assert.ok(futureSummary.versionNote.includes('specifically describe the reviewed future amendment'))
assert.ok(futureSummary.label.includes('version-specific review'))
assert.ok(futureSummary.sources.some(p=>p.url.includes('291207')))
assert.notDeepEqual(futureSummary.points, inlineObligations(existingGame)!.points)
assert.notEqual(futureSummary.scope, inlineObligations(existingGame)!.scope)
assert.equal(inlineObligations(existingGame)!.scope,detailedLaws['KR-GAME-7941-2006'].scope)
assert.ok(detailedLaws['EU-KIDS-2026'].scope.includes('ages 13 to 14'))
assert.ok(detailedLaws['EU-DSA-2022'].scope.includes('45 million'))
assert.ok(detailedLaws['AU-OSA-2024'].scope.includes('primarily for online gaming'))
assert.ok(detailedLaws['UK-OSA-UNDER16-DRAFT-2027'].scope.includes('notification, not coverage'))
assert.ok(detailedLaws['TH-DPS-2565'].scope.includes('5,000 monthly users'))

const futurePromulgation = byID.get('KR-GAME-7941-2006@22085')!
assert.deepEqual(inlineObligations(futurePromulgation)?.points, futureSummary.points)
assert.ok(inlineObligations(futurePromulgation)!.label.includes('Future amendment obligations'))
const unknownFuture = {...futureGame, id:'not-version-reviewed'}
assert.ok(inlineObligations(unknownFuture)!.versionNote.includes('not verified new obligations'))
assert.equal(firstObligationCard([futureGame, futurePromulgation, existingGame]).size,2)
assert.ok(!firstObligationCard([futureGame, futurePromulgation, existingGame]).has(futurePromulgation.id))
assert.ok(firstObligationCard([futureGame,existingGame]).has(futureGame.id))
assert.ok(!inlineObligations(existingGame)!.versionNote.includes('Future amendment/version:'))
const noProfile = {...futureGame,instrument:'', id:'unreviewed-legal-card'}
assert.equal(inlineObligations(noProfile)?.points.length,0)
assert.ok(inlineObligations(noProfile)?.label.includes('not reviewed'))
for(const e of events){
  const review=inlineObligations(e)
  if(!review)continue
  assert.ok(review.points.length<=10)
  if(review.points.length>0) assert.ok(review.sources.length>0)
  assert.ok(review.points.every((p,i)=>!i||!p.sector||order.indexOf(review.points[i-1].sector!)<=order.indexOf(p.sector)))
}
console.log('Inline legal-card summary contracts passed')

assert.equal(byID.get('5fc58ac6e986205cbc6ca2fbe16ea939')?.instrument,'IN-MEITY-ONLINE-SAFETY-2026')
assert.equal(byID.get('70383be5657cdf8d16d39138a21b123e')?.instrument,'IN-MEITY-AI-FRAMEWORK-2026')
assert.equal(byID.get('7bd8d542754b12f97f640b1c1aa50628')?.instrument,'UK-OFCOM-AGE16-GUIDANCE-2026')
assert.equal(byID.get('6dd77d85693e808ee4150c968c787abc')?.date,'2026-12-08')
assert.ok(detailedLaws['UK-OSA-UNDER16-DRAFT-2027'].points.some(p=>p.sector==='Video games'&&p.text.includes('Exempt service')))
assert.ok(detailedLaws['UK-OSA-IIA-TRANSPARENCY-DRAFT-2027'].tierNote.includes('no made date'))
assert.ok(politics['UK-HL-20261215-CLEMENT-REGRET'].text.includes('does not establish a vote'))

assert.equal(verifiedGovernmentLinks['IN-LS184-5281-A'].length,3)
assert.equal(related(byID.get('IN-RS267-3900-Q')!).find(x=>x.kind==='Response')?.id,'IN-RS267-3900-A')
assert.ok(politics['IN-RS267-3900-A'].text.includes('No proposed game-play time ceiling'))

assert.equal(related(byID.get('CA-SEN62-CUZNER-BANS-Q')!).find(x=>x.kind==='Response')?.id,'CA-SEN62-CUZNER-BANS-A')
assert.ok(politics['BR-ECA-EMP15-20250820-ROSARIO'].source.startsWith('https://'))

// Second two-year tranche: no new alert; explicit actual and collective replies.
assert.ok(politics['SG-V6-20260304-4-SUP-Q'].text.includes('gacha'))
assert.ok(verifiedGovernmentLinks['SG-V6-20260304-4-SUP-A'].includes('SG-V6-20260304-4-SUP-Q'))
assert.ok(politics['MY-V6-20261124-AI-1-A'].text.includes('incident reporting'))
assert.ok(politics['EU-V6-004963-A'].text.includes('No blanket virtual-currency ban'))
assert.equal(verifiedGovernmentLinks['EU-V6-004826-A'].length,5)
assert.equal(verifiedGovernmentLinks['EU-V6-PL-20261006-VIRKKUNEN-CLOSE'].length,5)
assert.ok(politics['EU-V6-PL-20261006-VIRKKUNEN-OPEN'].text.includes('proposed, not enacted'))
assert.ok(politics['MX-SEN-IEPS-20251028-MICHER'].text.includes('Defended'))
assert.ok(politics['MX-SEN-IEPS-20251028-COLOSIO'].text.includes('Opposed'))
assert.equal(events.filter(e=>e.id==='ID-ROBLOX-TUNAS-20260430').length,1)
assert.ok(byID.get('ID-ROBLOX-TUNAS-20260430')?.summary.includes('not a fine'))
assert.equal(byID.get('US-NY-20260225-JAMES-VALVE')?.kind,'Enforcement')
assert.ok(reviewedCases['US-NY-20260225-JAMES-VALVE'].reason?.includes('no verified later judgment'))
assert.ok(historical.find(x=>x.id==='PK-SOCIAL-AGE-RESTRICTED-BILL-2025')?.status.includes('Withdrawn'))
assert.equal(detailedLaws['PK-SOCIAL-AGE-RESTRICTED-BILL-2025'].points.length,8)
assert.ok(politics['UK-V7-51426481'].text.includes('matchmaking would not be banned'))
assert.ok(verifiedGovernmentLinks['UK-V7-51426486'].includes('UK-V7-51426474'))
assert.equal(byID.get('21fe12ee58dd70a99f20858837a89333')?.instrument,'UK-OSA-CHATBOT-CP1706-2026')
assert.equal(detailedLaws['UK-OSA-CHATBOT-CP1706-2026'].points.length,10)
assert.ok(detailedLaws['UK-OSA-CHATBOT-CP1706-2026'].tierNote.includes('January 26, 2027'))
assert.ok(historical.find(x=>x.id==='US-HR6265-2025')?.status.includes('not enacted'))
assert.ok(historical.find(x=>x.id==='US-HR6489-2025')?.context.some(s=>s.includes('H.R.7757')))

// Historical global baseline: actual scope is deliberately not certification.
import baselineSnapshot from '../src/explore/globalBaselineSnapshot.json' with {type:'json'}
import baselineReview from '../src/explore/globalBaselineReview.json' with {type:'json'}
assert.equal(baselineSnapshot.market_count,138)
assert.equal(Object.keys(baselineReview).length,138)
assert.equal(baselineSnapshot.certified_markets,0)
assert.equal(baselineSnapshot.market_routes_missing.length,0)
assert.ok(Object.values(baselineSnapshot.markets).every(m=>('attempted' in m)&&m.attempted>0))
for(const id of ['VE-TSJ-TIKTOK-20241230','TR-ROBLOX-BLOCK-20240807','SS-NCA-FB-TIKTOK-BLOCK-20250122','GA-HAC-SOCIAL-SUSPENSION@2026-02-17','DE-VG32-L25-L26-20250424']){
 assert.equal(reviewedCases[id]?.decision,'include',id)
 assert.ok(byID.has(id),id)
}
assert.ok(detailedLaws['IQ-GAME-REG-2025'].points.some(p=>p.text.toLowerCase().includes('loot')))
assert.ok(detailedLaws['ZW-COP-POLICY-2026-2030'].tierNote.includes('policy'))

// Priority actor coverage cannot silently revert to zero in any national/region market.
import {namedStakeholders, actorCategory, weeklyMarkets} from '../src/explore/model.ts'
for(const market of [...weeklyMarkets].filter(m=>!m.startsWith('US-'))){
 const people=namedStakeholders().filter(a=>a.market===market)
 for(const role of ['President / prime minister','Government ministers / equivalents','Politicians / legislators','Regulators']){
  assert.ok(people.some(a=>actorCategory(a)===role),market+' missing '+role)
 }
}
assert.ok(namedStakeholders().filter(a=>a.market==='AU').length>=14)
assert.ok(related(byID.get('AU-HR-20261124-0099-Q')!).some(e=>e.id==='AU-HR-20261124-0099-A'))
assert.ok(related(byID.get('AU-HR-20261123-0389-Q')!).some(e=>e.id==='AU-HR-20261123-0389-A'))
assert.ok(detailedLaws['GL-MARKETING-27-2026'].points.some(p=>p.provision.includes('§9(4)')))
assert.ok(detailedLaws['TL-PPL32-2026'].tierNote.includes('No attached bill body'))
assert.ok(related(byID.get('AU-MIRROR-20250204-POCOCK-Q')!).some(e=>e.id==='AU-MIRROR-20250204-MCCARTHY-A'))
assert.equal(related(byID.get('AU-MIRROR-20260305-STEGGALL-Q')!).length,2)
assert.ok(detailedLaws['AU-GAME-CLASS-2023'].tierNote.includes('not a legal under-15 ban'))
assert.ok(detailedLaws['AU-CHILD-PRIVACY-CODE-2026'].tierNote.includes('December 10, 2027'))
// Each national priority role has at least one dated source-linked record.
// Historical officeholders are valid observations, not asserted present incumbents.
const linkedActors=new Set(events.filter(e=>e.actor&&e.url).map(e=>e.actor))
for(const market of [...weeklyMarkets].filter(m=>!m.startsWith('US-'))){
 const people=namedStakeholders().filter(a=>a.market===market)
 for(const role of ['President / prime minister','Government ministers / equivalents','Politicians / legislators','Regulators']){
  assert.ok(people.some(a=>actorCategory(a)===role&&linkedActors.has(a.id)),market+' missing dated source-linked '+role)
 }
}

// Historical deep review must remain outside the weekly intake.
const deepAU=events.filter(x=>x.id.startsWith('AU-DEEP-'))
assert.ok(deepAU.length===60)
assert.ok(deepAU.every(x=>!weekly(x)))
assert.ok(historical.find(x=>x.id==='AU-FIX-FEEDS-2026')?.status.includes('enactment not verified'))
assert.ok(detailedLaws['AU-SE-SMMA-2026'].tierNote.includes('Rejected'))
assert.equal(reviewedCases['US-WV-MCCUSKEY-20260421'].subject,'Roblox')
assert.equal(reviewedCases['US-OR-RAYFIELD-20261222'].subject,'Character.AI')

// Display links must lead to human-readable evidence, not machine XML/JSON.
const australianMirror=events.filter(x=>x.market==='AU'&&x.citations?.some(u=>u.includes('data.openaustralia.org.au/scrapedxml')))
assert.ok(australianMirror.length>=127)
assert.ok(australianMirror.every(x=>x.url.startsWith('https://www.openaustralia.org.au/')&&x.url.includes('?id=')))
for(const e of australianMirror){if(politics[e.id])assert.equal(politics[e.id].source,e.url)}
const ukDirect=events.filter(x=>x.id.startsWith('UK-V7-')&&x.citations?.some(u=>u.includes('hansard-api.parliament.uk/debates/debate/')))
assert.equal(ukDirect.length,19)
assert.ok(ukDirect.every(x=>x.url.startsWith('https://hansard.parliament.uk/')&&/#contribution-[0-9A-F-]{36}$/.test(x.url)&&politics[x.id].source===x.url))
assert.ok(laws.find(x=>x.id==='AU-OSA-2024')?.source_url.includes('C2024A00127'))
assert.ok(!events.some(x=>x.market==='ID'&&x.url.includes('new-origin-emedia.dpr.go.id')))
assert.ok(detailedLaws['BR-REVIEW-14852-2024'].source.includes('camara.leg.br'))
assert.ok(detailedLaws['AE-CONSUMER15-2020'].source.includes('/1455/download'))
assert.equal(detailedLaws['EU-DFA-2026'].points.length,10)
assert.ok(detailedLaws['EU-DFA-2026'].points.filter(x=>x.sector==='Video games').some(x=>x.text.includes('loot boxes')))
assert.ok(detailedLaws['EU-DFA-2026'].tierNote.includes('parliamentary consideration pending'))
assert.equal(byID.get('EU-V6-003793-Q1')?.instrument,'EU-DFA-2026')
assert.ok(related(byID.get('EU-V6-003793-Q1')!).some(x=>x.id==='EU-V6-003793-A'))
assert.ok(!weekly(byID.get('EU-DFA-CONSULT-20250717')!))
assert.ok(detailedLaws['EU-KIDS-2026'].tierNote.includes('from 15'))
assert.ok(detailedLaws['EU-KIDS-2026'].points.some(x=>x.sector==='Video games'))
assert.equal(detailedLaws['AU-OSA-2024'].points.length,10)
assert.ok(detailedLaws['AU-OSA-2024'].source.includes('C2024A00127'))
assert.ok(detailedLaws['US-NE-LB383-2025'].tierNote.includes('AG enforcement'))
assert.ok(detailedLaws['US-TX-SB-2420'].tierNote.includes('permits enforcement'))
assert.ok(detailedLaws['US-NY-WARN-2025'].source.includes('S8827'))
assert.ok(detailedLaws['EU-CSAM-DIR-2026'].tierNote.includes('Not enacted'))
assert.ok(detailedLaws['US-CO-HB1263-2026'].tierNote.includes('August 12, 2026'))
assert.equal(reviewedCases['US-NE-LB504-OPENAI-20261014'].subject,'OpenAI')
assert.ok(!weekly(byID.get('US-NE-LB504-OPENAI-20261014')!))
assert.equal(byID.get('EU-DFA-2026-COM1100-FEEDBACK')?.deadline,'2027-01-15')
assert.equal(byID.get('EU-SIMPLIFY-1110-2026-FEEDBACK')?.deadline,'2027-01-18')
assert.ok(detailedLaws['EU-CONSUMER-SIMPLIFY-1110-2026'].points.some(x=>x.text.includes('€50')))
assert.equal(byID.get('EU-DFA-TAKETWO-20261210-Q')?.addressee,'European Commission, DG JUST.B2')
assert.ok(!byID.get('EU-DFA-TAKETWO-20261210-Q')?.actor)
assert.ok(related(byID.get('EU-DFA-TAKETWO-20261210-Q')!).some(x=>x.id==='EU-DFA-TAKETWO-20261210-A'))
assert.ok(!laws.some(x=>['ID-SOCIAL-2026','ID-DEC-140-2026','MY-SOCIAL-2026'].includes(x.id)))
assert.equal(byID.get('ID-SOCIAL-2026-MS-2')?.instrument,'ID-DECREE-140-2026')
assert.equal(byID.get('MY-SOCIAL-2026-MS-1')?.instrument,'MY-CPC-2026')
assert.ok(!byID.has('ID-SOCIAL-2026-MS-1')&&!byID.has('MY-SOCIAL-2026-MS-2'))

assert.ok(active(byID.get("EU-DFA-2026-COM1100-FEEDBACK")!) && !weekly(byID.get("EU-DFA-2026-COM1100-FEEDBACK")!))
assert.ok(detailedLaws['JP-MIC-GL-2026'].tierNote.includes('December 15'))
assert.ok(detailedLaws['SG-PDPA-2012'].scope.includes('Privacy context'))
assert.ok(detailedLaws['US-CA-SB942-2024'].tierNote.includes('SB1000'))
assert.ok(!laws.some(x=>x.id==='US-CA-2025-PACKAGE'))
assert.ok(historical.find(x=>x.id==='US-CA-AB56-2025'))
assert.equal(detailedLaws['US-MA-S3315-2026'].points.length,10)
assert.ok(detailedLaws['US-LA-ACT185-2026'].tierNote.includes('July 1, 2027'))
assert.ok(detailedLaws['US-NH-HB143-2025'].points.some(x=>x.sector==='Video games'&&x.text.includes('Exclude')))
assert.ok(detailedLaws['US-RI-S2195-2026'].tierNote.includes('6-64'))

// Historical esports evidence: actual policy status, exact question-to-reply linkage and no invented date.
assert.equal(related(byID.get("PK-ESPORTS-20261016-Q82")!)[0].id,"PK-ESPORTS-20261016-Q82-A")
assert.equal(byID.get("PK-ESPORTS-20261016-Q82-A")?.actor,"")
assert.ok(detailedLaws["PK-ESPORTS-POLICY-2026"].points.some(p=>p.provision==="Government parliamentary response"))
assert.ok(historical.find(h=>h.id==="PK-ESPORTS-POLICY-2026")?.status.includes("no binding platform safety law"))
assert.ok(byID.get("NP-ESPORTS-20261201-POKHAREL")?.sectors.includes("Video games"))
assert.equal(detailedLaws['LA-DEC3648-2025'].points.length,10)
assert.ok(detailedLaws['TH-TAKEDOWN-2565'].points.some(p=>p.text.includes('14 hours')))
assert.ok(detailedLaws['ID-SAMAN-522-2024'].points.some(p=>p.text.includes('IDR100,000')))
assert.ok(detailedLaws['PE-CHILD-DIGITAL-498-819-825-2026'].points.some(p=>p.sector==='Video games'&&p.text.includes('loot-box')))
assert.ok(related(byID.get('TH-HOUSE-20261126-LOANAPP-Q')!).some(x=>x.id==='TH-HOUSE-20261126-LOANAPP-A'))
assert.ok(politics['TH-HOUSE-20261126-LOANAPP-A'].text.includes('second consultation'))

assert.ok(detailedLaws['LA-DEC3643-2025'].points.some(p=>p.text.includes('ISO/IEC 23894')))
assert.ok(detailedLaws['KH-MPTC-COP-2023'].tierNote.includes('Nonbinding'))
assert.ok(historical.find(h=>h.id==='LA-DEC143-2017')?.status.includes('replaces'))
assert.ok(related(byID.get('PK-NA-20260402-Q49')!).some(x=>x.id==='PK-NA-20260402-Q49-A'))

const pkAudit=JSON.parse(readFileSync(new URL('../src/explore/pakistanSenateAudit.json', import.meta.url),'utf8'))
assert.equal(pkAudit.rows.length,174)
assert.equal(pkAudit.rows.filter((r:{headerStatus:string})=>r.headerStatus==='conflict').length,2)
assert.equal(pkAudit.rows.reduce((n:number,r:{pages:number})=>n+r.pages,0),11183)

const freshSearch=JSON.parse(readFileSync(new URL('../src/explore/priorityPoliticalSearch.json', import.meta.url),'utf8'))
assert.equal(freshSearch.markets.filter((m:{market:string})=>m.market!=='US-state').length,23)
assert.ok(related(byID.get('MY-INDEP-20251103-JOHAN-Q')!).some(x=>x.id==='MY-INDEP-20251103-FAHMI-A'))
assert.ok(related(byID.get('GB-INDEP-20261203-FOSTER-Q')!).some(x=>x.id==='GB-INDEP-20261217-MACKENZIE-A'))

const npAudit=JSON.parse(readFileSync(new URL('../src/explore/nepalVerbatimAudit.json',import.meta.url),'utf8'))
assert.equal(npAudit.rows.length,141)
assert.equal(npAudit.rows.reduce((n:number,r:{pages:number})=>n+r.pages,0),9995)
assert.equal(npAudit.rows.filter((r:{published_at:string|null})=>!r.published_at).length,3)

// Original Nepal Film Bill and committee-level changes: do not treat draft as an operative law.
assert.ok(historical.find(x=>x.id==='NP-NA-FILM-2081')?.status.includes('not enacted'))
assert.ok(detailedLaws['NP-NA-FILM-2081'].points.some(p=>p.provision.includes('17')&&p.text.includes('license')))
assert.ok(detailedLaws['NP-NA-FILM-2081'].points.some(p=>p.text.includes('NPR500,000')))
assert.equal(byID.get('NP-HR-20261207-SHRESTHA-ONLINE-FILM')?.instrument,'NP-NA-FILM-2081')
assert.equal(related(byID.get('NP-FILM-SHAKYA-20250623')!).length,0)
assert.ok(byID.get('NP-NA-PARIYAR-20260909')?.stance==='')
for (const id of ['NP-FILM-SHAKYA-20250623','NP-FILM-GURUNG-20250623','NP-NA-KOIRALA-20250223','NP-NA-JHA-20260803','NP-NA-DANGAL-20260909','NP-NA-PARIYAR-20260909']) assert.ok(byID.has(id)&&!weekly(byID.get(id)!))

// Original Lao National Assembly records confirm the vote and post-vote drafting, not promulgation.
assert.ok(byID.get('LA-CYBER-AMEND-2026@2026-10-21')?.summary.includes('161 members'))
assert.ok(detailedLaws['LA-CYBER-AMEND-2026'].tierNote.includes('December 9'))
assert.ok(byID.get('LA-CYBER-AMEND-REVISION-20261209')?.summary.includes('35 legislators'))
assert.equal(related(byID.get('LA-CYBER-AMEND-VONGPHACHAN-20261209')!).length,0)
assert.equal(byID.get('LA-CYBER-AMEND-XAYSONGKHAM-20261021')?.stance,'')

assert.ok(detailedLaws['LA-ICT02-2016'].points.some(x=>x.provision.includes('Art. 15')&&x.text.includes('user safety')))
assert.ok(detailedLaws['LA-CYBER87-2025'].tierNote.includes('March 20, 2026'))
assert.ok(detailedLaws['LA-CHILD43-2023'].tierNote.includes('December 4'))
assert.ok(detailedLaws['LA-CHILD43-2023'].points.some(x=>x.sector==='Video games'&&x.text.includes('does not impose')))
assert.equal(byID.get('LA-CYBER87-2025@2026-03-20')?.stage,'Gazette publication')

assert.ok(byID.get('KH-NA-SUDARY-COP-20261105')?.summary.includes('parliamentary roundtable'))
assert.equal(related(byID.get('KH-NA-SUDARY-COP-20261105')!).length,0)
assert.ok(byID.get('KH-NA-VANNARITH-AI-20261027')?.summary.includes('human judgment'))

// December 28 expanded evidence: separate proposals, exact media Q&A, and source-limited scopes.
assert.equal(byID.get('NZ-LOOTBOX-FLEMING-20260728')?.instrument,'')
assert.equal(byID.get('NZ-LOOTBOX-LEARY-20260728')?.instrument,'')
assert.ok(detailedLaws['BR-PL5593-2026'].points.some(p=>p.sector==='Video games'&&p.text.includes('real-time content moderation')))
assert.ok(detailedLaws['MX-GAME-CHILD-SAFETY-PEREZ-2026'].tierNote.includes('HTTP 503'))
assert.ok(detailedLaws['CO-PL551-2026-CONVERSATIONAL-AI'].scope.includes('dialogue'))
assert.equal(related(byID.get('KR-POSITION-20261012-KIM')!).filter(e=>e.kind==='Response').map(e=>e.id).join(','),'KR-POSITION-20261012-SEO-KIM')
assert.equal(related(byID.get('KR-POSITION-20261012-JUNG-JUNHO')!).filter(e=>e.kind==='Response').map(e=>e.id).join(','),'KR-POSITION-20261012-SEO-JUNG')
assert.equal(related(byID.get('KR-POSITION-20261012-JUNG-YEONWOOK')!).filter(e=>e.kind==='Response').map(e=>e.id).join(','),'KR-POSITION-20261012-SEO-YEONWOOK')
assert.ok(!byID.get('ZA-FPB-APPLE-PERMIT-2025')?.sectors.includes('Video games'))

assert.equal(related(byID.get('NP-NA-RESOLUTION-DIGITAL-GBV-20260701')!).find(e=>e.id==='NP-POSITION-20260701-BADI')?.kind,'Response')
assert.equal(byID.get('TH-POSITION-20261117-LALIDA')?.instrument,'TH-CHILD-EXPLOITATION-CRIMINAL-DRAFT-2569')
assert.ok(!byID.get('TH-POSITION-20261117-LALIDA')?.sectors.includes('Video games'))

assert.equal(detailedLaws['KR-AI-FRAMEWORK-2025'].points.length,10)
assert.ok(detailedLaws['KR-AI-FRAMEWORK-2025'].points.some(p=>p.text.includes('10^26')&&p.text.includes('frontier')))
assert.ok(!historical.find(x=>x.id==='KR-AI-FRAMEWORK-2025')?.sources.some(u=>u.includes('cppb.go.kr')))
assert.ok(byID.get('KR-AI-FRAMEWORK-2025-22076-EFFECT')?.stage.includes('Future'))

assert.equal(byID.get('PK-POSITION-20261201-BATOOL')?.kind,'Procedural motion')
assert.equal(related(byID.get('PK-POSITION-20261201-FARUQUI')!).length,0)
assert.ok(byID.get('PK-POSITION-20260901-SARAH')?.summary.includes('nonbinding'))
assert.ok(byID.get('SA-POSITION-20261117-ALFAADHEL')?.venue.includes('speaking capacity'))

assert.equal(related(byID.get('PK-NA-20261223-Q281')!).find(e=>e.kind==='Response')?.id,'PK-NA-20261223-Q281-A')
assert.ok(politics['PK-NA-20261223-Q281-A'].text.includes('2,401'))
assert.equal(byID.get('SA-SHURA-20260701-ALTAWI')?.stance,'')
assert.equal(related(byID.get('SA-SHURA-20260701-ALTAWI')!).length,0)

assert.equal(byID.get('VN-EID-43-2026-GAZETTE-20261226')?.instrument,'VN-EID-43-2026')
assert.equal(byID.get('VN-EID-43-2026-GAZETTE-20261226')?.stage,'Publication')

assert.ok(detailedLaws['VN-CIRCULAR-177-2026'].tierNote.includes('February 1, 2027'))
assert.equal(byID.get('VN-CIRCULAR-177-2026-GAZETTE')?.date,'2026-12-24')
assert.equal(related(byID.get('GB-HL6664-Q')!).find(e=>e.kind==='Response')?.id,'GB-HL6664-A')
assert.ok(detailedLaws['TR-LAW-7578-2026'].points.some(p=>p.sector==='Video games'&&p.text.includes('parental approval')))
assert.ok(detailedLaws['TR-YON-SAS-2026'].tierNote.includes('March 31, 2027'))
assert.ok(historical.find(x=>x.id==='TR-AI-BILL-2-4182')?.status.includes('Proposed'))
assert.equal(byID.get('TR-AI-4182-REFERRAL')?.date,'2026-12-24')
assert.ok(related(byID.get('TR-Q-40220')!).some(x=>x.id==='TR-A-40220'))
assert.ok(related(byID.get('TR-Q-40044')!).some(x=>x.id==='TR-A-40044'))

assert.ok(detailedLaws["TR-CHILD-DIGITAL-3913-2026"].points.some(p=>p.sector==="Video games"&&p.text.includes("chance-based reward")) )
assert.ok(historical.find(x=>x.id==="TR-CHILD-DIGITAL-3913-2026")?.status.includes("Proposed"))
assert.ok(related(byID.get("TR-COM-20260604-SUNAT")!).some(x=>x.id==="TR-COM-20260604-GUN-SUNAT"))
assert.equal(byID.get("TR-Q-55063")?.stance,"")

// One profile per canonical instrument; all real legislative milestones remain accessible.
import {groupRegulatoryRows} from '../src/explore/instrumentViews.ts'
const koreanGameRows=events.filter(e=>e.market==='KR'&&e.instrument==='KR-GAME-7941-2006'&&e.kind==='Legislation').map(e=>({e,deadline:false,date:e.date}))
assert.ok(koreanGameRows.length>=10)
const krGroups=groupRegulatoryRows(koreanGameRows)
assert.equal(krGroups.length,1)
assert.equal(krGroups[0].instrument,'KR-GAME-7941-2006')
assert.equal(krGroups[0].rows.length,koreanGameRows.length)
assert.equal(groupRegulatoryRows(koreanGameRows,false).length,koreanGameRows.length)
const koreanOther=events.filter(e=>e.instrument==='KR-BILL-2211564-2025'&&e.kind==='Legislation').map(e=>({e,deadline:false,date:e.date}))
assert.ok(koreanOther.length)
assert.equal(groupRegulatoryRows([...koreanGameRows,...koreanOther]).length,2)

const allLegislation=events.filter(e=>e.kind==='Legislation').map(e=>({e,deadline:false,date:e.date}))
const globalGroups=groupRegulatoryRows(allLegislation)
assert.equal(globalGroups.reduce((n,g)=>n+g.rows.length,0),allLegislation.length)
assert.equal(new Set(globalGroups.filter(g=>g.instrument).map(g=>g.instrument)).size,globalGroups.filter(g=>g.instrument).length)
assert.ok(globalGroups.length<allLegislation.length)

const overnightMalaysia=events.filter(e=>e.id.startsWith("MY-OVN-"))
assert.equal(overnightMalaysia.length,23)
assert.equal(overnightMalaysia.filter(e=>e.kind==="Response"&&e.target&&related(byID.get(e.target)!).some(x=>x.id===e.id)).length,11)
assert.ok(overnightMalaysia.every(e=>e.origin.includes("provisional")&&politics[e.id]))

const newJapanIDs=["JP-DIET-121714370X01620250605-79", "JP-DIET-121714370X01620250605-80", "JP-DIET-122114080X00320260326-170", "JP-DIET-122114080X00320260326-171", "JP-DIET-122104889X02520260710-193", "JP-DIET-122104889X02520260710-194", "JP-DIET-122115104X01220260714-70", "JP-DIET-122115104X01220260714-71", "JP-DIET-122114281X00320260525-125", "JP-DIET-122114281X00320260525-126", "JP-DIET-122114281X00320260525-127", "JP-DIET-122114281X00320260525-128", "JP-DIET-122115104X01020260611-69", "JP-DIET-122115104X01020260611-70", "JP-DIET-122115104X01020260611-71", "JP-DIET-122115104X01020260611-72", "JP-DIET-122115104X01020260611-73", "JP-DIET-122115104X01020260611-74", "JP-DIET-122215104X00220261027-155", "JP-DIET-122215104X00220261027-156", "JP-DIET-122115386X00220260401-84", "JP-DIET-122115386X00220260401-85", "JP-DIET-122115386X00220260401-86", "JP-DIET-122115386X00220260401-87"]
assert.equal(newJapanIDs.length,24)
for(const id of newJapanIDs){assert.ok(byID.has(id)&&politics[id]);const row=byID.get(id)!;if(row.kind==="Response"){assert.ok(row.target&&related(byID.get(row.target)!).some(e=>e.id===id));}}
assert.ok(byID.get("TH-OVN-20260813-ROBLOX")?.url.includes("11419"))
assert.ok(!byID.get("PK-OVN-20260907-MINOR-SOCIAL")?.actor)

const sgOvernight=events.filter(e=>e.id.startsWith("SG-OVN-"))
assert.equal(sgOvernight.length,33)
assert.equal(sgOvernight.filter(e=>e.kind==="Response"&&e.target&&related(byID.get(e.target)!).some(r=>r.id===e.id)).length,11)
assert.ok(sgOvernight.every(e=>politics[e.id]&&e.url.startsWith("https://sprs.parl.gov.sg/search/#/fullreport?sittingdate=")))
assert.ok(related(byID.get("SG-OVN-XIE")!).some(r=>r.id==="SG-OVN-REPLY-CAPACITY"))
assert.ok(related(byID.get("SG-OVN-CHEN-20260909-SUP")!).some(r=>r.id==="SG-OVN-CHEN-20260909-SUP-A"))

assert.ok(historical.some(p=>p.id==="ID-CHILD-PROTECTION-3-2026"&&p.status.startsWith("Proposed")) )
assert.ok(byID.get("ID-CHILD-PROTECTION-3-2026@2026-12-08")?.stage.includes("initiative"))
assert.ok(detailedLaws["ID-CHILD-PROTECTION-3-2026"].tierNote.includes("article text has not been located"))

assert.equal(events.filter(e=>e.id==="KR-PIPC-AGENTIC-20261228-GUIDANCE").length,1)
assert.equal(byID.get("KR-PIPC-AGENTIC-20261228-GUIDANCE")?.date,"2026-12-28")
assert.equal(events.filter(e=>e.id==="KR-KMCC-YOUTH-20261222-KIM").length,1)

assert.equal(byID.get('AU-ESAFETY-TIKTOK-20261210')?.kind,'Enforcement')
assert.ok(byID.get('AU-ESAFETY-TIKTOK-20261210')?.summary.includes('alleged'))
assert.ok(politics['AU-WELLS-20261210-KING'].text.includes('January 16, 2027'))
assert.ok(politics['PH-BARCENA-20261217-DIGITAL'].text.includes('four regions'))
assert.equal(events.filter(e=>e.id==='EU-CPC-20260930-GAMES-ACTIONS').length,1)
assert.ok(reviewedCases['EU-CPC-20260930-GAMES-ACTIONS'].subject.includes('Supercell'))
assert.ok(byID.get('EU-KIDS-COUNCIL-20261120')?.url.includes('ST-16186-2026-INIT'))
assert.ok(byID.get('EU-CPC-20261221-BIENNIAL-REPORT')?.url.includes('ST-17532-2026-INIT'))

assert.ok(detailedLaws["US-S1748-2025"].points.some(x=>x.sector==="Video games"))
assert.ok(byID.get("US-S1748-2025@2026-12-16")?.stage.includes("no passage"))
assert.ok(verifiedGovernmentLinks["MY-DR-20261111-TEO-AGE-IDENTITY-A"].includes("MY-DR-20261111-TARMIZI-AGE-Q"))

// Historical proposals remain distinct from Mexico’s operative decree; source limitations
// must stay visible and never produce a weekly alert.
for(const id of ['MX-GAME-REWARDS-BALLESTEROS-2026','MX-DIGITAL-RECRUITMENT-CASTRO-2026']){
 const proposal=historical.find(x=>x.id===id)
 assert.ok(proposal?.status.includes('Proposed'))
 assert.ok(byID.has(id+'-INTRO'))
 assert.equal(weekly(byID.get(id+'-INTRO')!),false)
}
assert.equal(detailedLaws['MX-EDS-2026'].source,'https://sidof.segob.gob.mx/notas/docFuente/5801237')
assert.ok(related(byID.get('GB-COMMITTEE-20261209-Q217-Q')!).some(x=>x.id==='GB-COMMITTEE-20261209-Q217-A1'))
assert.ok(related(byID.get('GB-COMMITTEE-20260915-Q29-Q')!).some(x=>x.id==='GB-COMMITTEE-20260915-Q29-A2'))
assert.equal(weekly(byID.get('GB-JHAC-20261222-FOSTER-BERTIN')!),false)
assert.equal(related(byID.get('GB-JHAC-20261222-FOSTER-BERTIN')!).length,0)

assert.ok(detailedLaws['EU-KIDS-2026'].points.some(p=>p.text.includes('at most one hour daily')))
assert.ok(detailedLaws['EU-KIDS-2026'].points.some(p=>p.text.includes('prohibit logged-out visibility')))
assert.ok(byID.get('IN-WOMEN-CYBER-20260323')?.summary.includes('collective recommendations'))
assert.ok(detailedLaws['BR-PL2338-2023'].points.some(p=>p.provision==='Art. 30'&&p.text.includes('every three hours')))
assert.ok(detailedLaws['BR-PL2338-2023'].points.some(p=>p.provision.includes('6(XIII)')&&p.sector==='AI companions'))
assert.ok(byID.get('BR-PL2338-DEFER-20261221')?.stage.includes('February 2027'))
assert.ok(byID.get('BR-ANPD-LOOTBOX-NT55')?.summary.includes('Genshin Impact'))
assert.ok(reviewedCases['BR-AGU-DISCORD-ORDER-20260930']?.decision==='include')
assert.ok(detailedLaws['MY-OSP-REGS-2026'].points[0].text.includes('December 28, 2026'))
assert.equal(byID.get('MY-OSP-REGS-2026-FIRST-SUBMISSION')?.deadline,'2026-12-28')
assert.ok(detailedLaws['MY-ONSA-PERIOD-465-2025'].points.some(p=>p.text.includes('one hour of determining')))
assert.ok(byID.get('MY-ONSA-TRIBUNAL-407-2026-CHAIR')?.summary.includes('Adlin binti Abdul Majid'))

assert.ok(byID.get("ID-KPAI-20260115-GAME-COLLECTIVE")?.summary.includes("collective recommendations"))
assert.equal(politics["ID-FUTUREFAM-20260214-INDRA"].basis,"Government public broadcaster · attributed statement")

assert.ok(byID.get("PK-MOITT-20250915-CEGA")?.summary.includes("program targets"))
assert.ok(byID.get("PK-RADIO-20261203-KHAWAJA")?.summary.includes("proposed committee"))
assert.equal(events.filter(e=>e.id==="PK-POSITION-20261028-KHAWAJA").length,1)

assert.ok(detailedLaws["PH-RA-11930"].points.some(p=>p.provision==="S. 9(a)(4)"&&p.text.includes("three days")))
assert.ok(detailedLaws["PH-RA-11930"].points.some(p=>p.provision==="S. 35"&&p.text.includes("Adult-content")))
assert.equal(byID.get("PH-CWC-20260918-TAPALES-CARAVAN")?.date,"2026-09-18")

assert.ok(byID.get("AU-AHRC-20260917-DEKRETSER")?.summary.includes("opt-in"))
assert.ok(byID.get("AU-AHRC-20261030-DDOC-SUBMISSION")?.summary.includes("human rights assessments"))
const euOJ=events.filter(e=>e.id.startsWith('EU-OJ-'))
assert.equal(euOJ.length,20)
assert.ok(euOJ.every(e=>e.market==='EU'&&e.historical_not_new&&e.url.includes('publications.europa.eu/resource/cellar/')&&!weekly(e)&&wordCount(e.summary)<=50))
assert.equal(events.filter(e=>e.market==='EU'&&e.date==='2025-11-25'&&e.url.includes('publications.europa.eu/resource/cellar/')).length,24)

assert.ok(byID.get('AU-CHAN-20250728-BILL')?.summary.includes('March 3, 2026'))
assert.ok(!weekly(byID.get('AU-CHAN-20250728-CHANEY')!))

assert.ok(byID.get("ID-BATANG-20261229-MEUTYA")?.summary.includes("308 products"))
assert.ok(byID.get("ID-TUNAS-20261228-LUSTARINI")?.summary.includes("266 self-assessment reports"))
assert.ok(!weekly(byID.get("ID-BATANG-20261229-MEUTYA")!))
assert.equal(byID.get('PH-HOUSE-20261123-YATCO')?.instrument,'PH-HBN-9461-2026')
assert.ok(byID.get('PH-HOUSE-20261123-YATCO')?.origin.includes('not a government response'))
assert.ok(byID.get('PH-DOJ-20261215-DATO')?.summary.includes('not an enacted law'))
assert.equal(byID.get('SA-TAIF-1762')?.date,'2026-12-07')
assert.equal(byID.get('SA-TAIF-1782')?.date,'2026-12-14')
assert.ok(detailedLaws['MX-LFPDPPP-MINORS-2026'].tierNote.includes('Pending Senate-approved proposal'))
assert.ok(detailedLaws['MX-LFPDPPP-MINORS-2026'].points.some(p=>p.text.includes('automated profiling')))
assert.equal(events.filter(e=>e.instrument==='MX-LFPDPPP-MINORS-2026'&&e.kind==='Statement').length,4)
assert.equal(historical.filter(e=>e.id==='MX-LFPDPPP-MINORS-2026').length,1)
assert.ok(detailedLaws['MX-SANCHEZ-CHILD-CARE-2026'].tierNote.includes('Pending proposal'))
assert.ok(detailedLaws['MX-SANCHEZ-CHILD-CARE-2026'].points.some(p=>p.text.includes('non')||p.text.includes('independent of profiling')))
assert.ok(detailedLaws['MX-ZEBADUA-CHILD-ADVERTISING-2026'].tierNote.includes('synopsis'))
assert.ok(detailedLaws['MX-LFPDPPP-2025'].supplemental?.some(p=>p.url.includes('api.datosmexico.org')))
assert.ok(detailedLaws['AE-DIFC-DP-REG10-11-2026'].scope.includes('DIFC jurisdiction only'))
assert.ok(detailedLaws['AE-DIFC-DP-REG10-11-2026'].tierNote.includes('January 1, 2028'))
assert.equal(events.filter(e=>e.instrument==='AE-DIFC-DP-REG10-11-2026').length,3)
assert.ok(detailedLaws['AE-CR-106-2026'].supplemental?.some(p=>p.url.includes('alusra.gov.ae')))

assert.equal(events.filter(e=>e.id.startsWith('PH-HB11566-PRE-')).length,5)
assert.ok(events.filter(e=>e.id.startsWith('PH-HB11566-PRE-')).every(e=>e.instrument==='PH-HB11566-2026'))
assert.ok(politics['PH-HB11566-PRE-09078'].text.includes('13–15'))

assert.equal(byID.get('TH-DPS-18-3-SOCIAL-2026-OPEN')?.deadline,'2027-01-08')
assert.ok(detailedLaws['TH-DPS-18-3-SOCIAL-2026'].tierNote.includes('Full draft not retrieved'))
assert.equal(byID.get('PH-SBN-2424-PRE-40')?.instrument,'PH-SBN-20-2424')

assert.equal(events.filter(e=>e.id.startsWith('PH-SBN-2424-PRE-')).length,7)
assert.ok(events.filter(e=>e.id.startsWith('PH-SBN-2424-PRE-')).every(e=>e.instrument==='PH-SBN-20-2424'))
assert.ok(byID.get('PH-SBN-2424-PRE-185')?.summary.includes('age exactly 12 unclear'))

assert.equal(byID.get('6bea26dc87c8e53bf1fcdb6945342527')?.deadline,'2027-05-31')
assert.equal(byID.get('6bea26dc87c8e53bf1fcdb6945342527')?.date,'2026-12-17')
assert.ok(byID.get('6bea26dc87c8e53bf1fcdb6945342527')?.summary.includes('Articles 34 and 35'))
assert.ok(!byID.has('EU-DSA-TIKTOK-20261217'))
assert.ok(byID.get('d56a10d3d89439a1af05032de7ec3607')?.summary.includes('June 22'))
assert.ok(byID.get('d56a10d3d89439a1af05032de7ec3607')?.summary.includes('Council first reading remains pending'))
assert.ok(detailedLaws['JP-EGOV-141000252'].scope.includes('Completed advisory report'))
assert.ok(detailedLaws['JP-EGOV-141000252'].points.some(x=>x.sector==='Video games'&&x.text.includes('paid random acquisitions')))
for(const id of ['JP-CFA-20260609-KIKAWADA','JP-CFA-20261218-YOUTH-REPORT','JP-CFA-20261225-YOUTH-BUDGET'])assert.ok(byID.has(id)&&!weekly(byID.get(id)!))
assert.ok(byID.get('JP-CFA-20261225-YOUTH-BUDGET')?.summary.includes('¥400 million'))

// Reviewed current notices: exact sources, linked deadline, nonbinding guidance and adjacent statutory scope.
assert.equal(byID.get('KR-PIPC-PURPOSE-REUSE-OPEN')?.deadline,'2027-01-18')
assert.equal(byID.get('KR-PIPC-PURPOSE-REUSE-DEADLINE')?.date,'2027-01-18')
assert.equal(events.filter(e=>e.instrument==='KR-PIPC-PURPOSE-REUSE-2026'&&e.kind==='Consultation').length,1)
assert.ok(historical.find(x=>x.id==='KR-PIPC-PURPOSE-REUSE-2026')?.status.includes('not final'))
assert.equal(byID.get('US-CA-CHILD-ONLINE-SAFETY-RESOURCES-20261229')?.kind,'Guidance')
assert.ok(byID.get('US-CA-CHILD-ONLINE-SAFETY-RESOURCES-20261229')?.summary.includes('no new legal platform duties'))
assert.equal(byID.get('BR-LAW-15616-2026-PUBLISHED')?.priority,false)
assert.ok(byID.get('BR-LAW-15616-2026-PUBLISHED')?.summary.includes('Electronic games'))

assert.ok(byID.get('KR-PIPC-PURPOSE-REUSE-OPEN')?.summary.includes('specifically for AI development'))
assert.ok(historical.find(x=>x.id==='KR-PIPC-PURPOSE-REUSE-2026')?.points.some(x=>x.includes('semiannual checks')))
assert.ok(historical.find(x=>x.id==='BR-LAW-15616-2026')?.points.some(x=>x.includes('not directly or indirectly affiliated')))

assert.equal(byID.get('GB-SCTC-20261223-AISI-GUARDRAILS-LETTER')?.kind,'Question')
assert.equal(byID.get('GB-SCTC-20261223-AISI-GUARDRAILS-LETTER')?.deadline,'2027-01-13')
assert.ok(byID.get('GB-SCTC-20261223-AISI-GUARDRAILS-LETTER')?.summary.includes('No ministerial reply'))

assert.equal(byID.get('ID-PP71-2019-REVISION-20261229-CONSULTATION')?.kind,'Consultation')
assert.equal(byID.get('ID-PP71-2019-REVISION-20261229-CONSULTATION')?.deadline,'')
assert.ok(historical.find(x=>x.id==='ID-PP71-2019-REVISION-2026')?.status.includes('no final'))
assert.ok(historical.find(x=>x.id==='ID-PP71-2019-REVISION-2026')?.points.some(x=>x.includes('other trusted mechanisms')))

// Two reviewed December 30 updates. Preserve the legal-status distinction and one case identity.
const snapCase = byID.get('US-SNAP-MULTISTATE-20261230')!
assert.equal(snapCase.kind, 'Enforcement')
assert.equal(snapCase.date, '2026-12-30')
assert.match(snapCase.summary, /\$337m.*\$350m.*\$500m/)
assert.match(snapCase.summary, /subject to court approval/)
assert.match(snapCase.summary, /No admission/)
assert.equal(reviewedCases[snapCase.id].decision, 'include')
assert.ok(reviewedCases[snapCase.id].relatedMarkets?.includes('US-CA'))
assert.ok(reviewedCases[snapCase.id].relatedMarkets?.includes('US-NY'))
assert.ok(!reviewedCases[snapCase.id].relatedMarkets?.includes('US-NV'))
const ab1709 = byID.get('US-CA-AB1709-2026-PI-20261230')!
assert.equal(ab1709.kind, 'Legislation')
assert.equal(ab1709.instrument, 'US-CA-AB1709-2026')
assert.match(ab1709.stage, /preliminary injunction denied/)
assert.match(ab1709.summary, /original court order has not been retrieved/)
assert.equal(reviewedCases[ab1709.id], undefined)
assert.equal(byID.get('US-CA-AB1709-2026-SIGNED')?.date, '2026-09-10')
assert.equal(byID.get('US-CA-AB1709-2026-EFFECTIVE')?.date, '2027-01-01')
assert.ok(detailedLaws['US-CA-AB1709-2026'].points.some(p=>p.provision==='§22683'&&p.text.includes('Accounts without')))

// Source-reviewed historical additions, with distinct dates and explicit answers.
assert.equal(byID.get("V13-KR-KR-COMMITTEE-N054548-1416-1419-A")?.kind, "Response"); assert.ok(related(byID.get("V13-KR-KR-COMMITTEE-N054548-1416-1419-Q")!).some(e=>e.id==="V13-KR-KR-COMMITTEE-N054548-1416-1419-A"))
assert.equal(byID.get("V13-KR-KR-COMMITTEE-N054404-1402-1407-A")?.kind, "Response"); assert.ok(related(byID.get("V13-KR-KR-COMMITTEE-N054404-1402-1407-Q")!).some(e=>e.id==="V13-KR-KR-COMMITTEE-N054404-1402-1407-A"))
assert.equal(byID.get("V13-KR-KR-COMMITTEE-N054744-285-292-A")?.kind, "Response"); assert.ok(related(byID.get("V13-KR-KR-COMMITTEE-N054744-285-292-Q")!).some(e=>e.id==="V13-KR-KR-COMMITTEE-N054744-285-292-A"))
assert.equal(byID.get("V13-MY-MY-2025-12-09-DN-Q6-SUP1-A")?.kind, "Response"); assert.ok(related(byID.get("V13-MY-MY-2025-12-09-DN-Q6-SUP1-Q")!).some(e=>e.id==="V13-MY-MY-2025-12-09-DN-Q6-SUP1-A"))
assert.equal(byID.get("V13-MY-MY-2026-10-29-DR-Q4-A")?.kind, "Response"); assert.ok(related(byID.get("V13-MY-MY-2026-10-29-DR-Q4-Q")!).some(e=>e.id==="V13-MY-MY-2026-10-29-DR-Q4-A"))
assert.equal(byID.get("V13-GB-1949489-A")?.kind, "Response"); assert.ok(related(byID.get("V13-GB-1949489-Q")!).some(e=>e.id==="V13-GB-1949489-A"))
assert.equal(byID.get("V13-GB-1949486-A")?.kind, "Response"); assert.ok(related(byID.get("V13-GB-1949486-Q")!).some(e=>e.id==="V13-GB-1949486-A"))
assert.equal(byID.get("V13-GB-1918081-A")?.kind, "Response"); assert.ok(related(byID.get("V13-GB-1918081-Q")!).some(e=>e.id==="V13-GB-1918081-A"))
assert.equal(byID.get("V13-GB-1917169-A")?.kind, "Response"); assert.ok(related(byID.get("V13-GB-1917169-Q")!).some(e=>e.id==="V13-GB-1917169-A"))
assert.equal(byID.get("V13-GB-1924475-A")?.kind, "Response"); assert.ok(related(byID.get("V13-GB-1924475-Q")!).some(e=>e.id==="V13-GB-1924475-A"))
assert.equal(byID.get("V13-EU-E-001790-2026-A")?.kind, "Response"); assert.ok(related(byID.get("V13-EU-E-001790-2026-Q")!).some(e=>e.id==="V13-EU-E-001790-2026-A"))
assert.equal(byID.get("V13-EU-E-001916-2026-A")?.kind, "Response"); assert.ok(related(byID.get("V13-EU-E-001916-2026-Q")!).some(e=>e.id==="V13-EU-E-001916-2026-A"))
assert.equal(byID.get("V13-KR-N054811-272-273-PETITION")?.kind,"Statement"); assert.equal(related(byID.get("V13-KR-N054811-272-273-PETITION")!).length,0)

// Historical committee testimony and written-answer pairs; each answer has one unique question group.
for (const [answer,question] of [["V14-AU-AE2526-244-A", "V14-AU-AE2526-244-Q"], ["V14-AU-AE2526-256-A", "V14-AU-AE2526-256-Q"], ["V14-AU-AE2526-711-A", "V14-AU-AE2526-711-Q"], ["V14-AU-AE2526-2150-A", "V14-AU-AE2526-2150-Q"], ["V14-AU-AE2526-2187-A", "V14-AU-AE2526-2187-Q"], ["V14-AU-AE2526-2233-A", "V14-AU-AE2526-2233-Q"], ["V14-AU-AE2526-2235-A", "V14-AU-AE2526-2235-Q"], ["V14-AU-AE2526-2248-A", "V14-AU-AE2526-2248-Q"], ["V14-KR-N053952-188-199-A", "V14-KR-N053952-188-199-Q"], ["V14-KR-N054680-948-952-A", "V14-KR-N054680-948-952-Q"], ["V14-KR-N054473-288-298-A", "V14-KR-N054473-288-298-Q"], ["V14-KR-N054473-300-307-A", "V14-KR-N054473-300-307-Q"], ["V14-KR-N054473-318-323-A", "V14-KR-N054473-318-323-Q"], ["V14-KR-N054473-331-348-A", "V14-KR-N054473-331-348-Q"], ["V14-EU-E-002350-2026-A", "V14-EU-E-002350-2026-Q"], ["V14-EU-E-003993-2025-A", "V14-EU-E-003993-2025-Q"], ["V14-EU-E-004100-2025-A", "V14-EU-E-004100-2025-Q"], ["V14-GB-106012-A", "V14-GB-106012-Q"], ["V14-GB-120638-120639-A", "V14-GB-120638-120639-Q"]]) {
  assert.equal(byID.get(answer)?.kind, "Response"); assert.ok(related(byID.get(question)!).some(e=>e.id===answer)); assert.ok(!weekly(byID.get(question)!)&&!weekly(byID.get(answer)!));
}
assert.ok(byID.get("V14-KR-N054473-288-298-A")?.summary.includes("remained under review"))
assert.ok(byID.get("V14-AU-AE2526-2187-A")?.summary.includes("not an independently verified total"))
assert.equal(events.filter(e=>e.id.startsWith("V14-GB-120638-120639-")&&e.kind==="Response").length,1)

// Source-reviewed v15 historical exchanges; exact question/response relation and no weekly re-alert.
for (const [answer,question] of [["V15-GB-GB-51426089-A", "V15-GB-GB-51426089-Q"], ["V15-GB-GB-51426091-A", "V15-GB-GB-51426091-Q"], ["V15-GB-GB-51426108-A", "V15-GB-GB-51426108-Q"], ["V15-GB-GB-51426111-A", "V15-GB-GB-51426111-Q"], ["V15-KR-N054436-169-234-A", "V15-KR-N054436-169-234-Q"], ["V15-KR-N054436-235-276-A", "V15-KR-N054436-235-276-Q"], ["V15-KR-N054436-277-279-A", "V15-KR-N054436-277-279-Q"], ["V15-KR-N054884-307-321-A", "V15-KR-N054884-307-321-Q"], ["V15-KR-N054380-139-147-A", "V15-KR-N054380-139-147-Q"], ["V15-KR-N054380-451-456-A", "V15-KR-N054380-451-456-Q"], ["V15-MY-DR-20261103-RAYER-A", "V15-MY-DR-20261103-RAYER-Q"]]) {
  assert.equal(byID.get(answer)?.kind, "Response"); assert.ok(related(byID.get(question)!).some(e=>e.id===answer)); assert.ok(!weekly(byID.get(question)!)&&!weekly(byID.get(answer)!));
}
assert.ok(byID.get("V15-KR-N054884-307-321-A")?.summary.includes("Further plenary passage was not verified"))
assert.equal(byID.get("KR-GAME-7941-2006@22085-effective")?.date,"2027-04-21")
assert.ok(politics["68923807504614a0744d91cb40831cc4"].source.includes("#contribution-93FBB658"))

// Source-reviewed v16 historical exchanges; each verified reply is separate and no weekly re-alert.
for (const [answer,question] of [["V16-GB-46850230-A", "V16-GB-46850230-Q"], ["V16-GB-51189930-A", "V16-GB-51189930-Q"], ["V16-GB-51189932-A", "V16-GB-51189932-Q"], ["V16-MY-DN-20250909-Q2-A", "V16-MY-DN-20250909-Q2-Q"], ["V16-MY-DN-20250909-Q2-SUP1-A", "V16-MY-DN-20250909-Q2-SUP1-Q"], ["V16-MY-DN-20250909-Q2-SUP2-A", "V16-MY-DN-20250909-Q2-SUP2-Q"], ["V16-MY-DN-20250909-Q2-SUP3-A", "V16-MY-DN-20250909-Q2-SUP3-Q"], ["V16-MY-DR-20251022-Q6-A", "V16-MY-DR-20251022-Q6-Q"], ["V16-MY-DR-20251022-Q6-SUP1-A", "V16-MY-DR-20251022-Q6-SUP1-Q"], ["V16-MY-DR-20251110-Q5-SUP2-A", "V16-MY-DR-20251110-Q5-SUP2-Q"], ["V16-KR-N053240-443-446-A", "V16-KR-N053240-443-446-Q"], ["V16-KR-N054660-1283-1292-A", "V16-KR-N054660-1283-1292-Q"]]) {
  assert.equal(byID.get(answer)?.kind, "Response"); assert.ok(related(byID.get(question)!).some(e=>e.id===answer)); assert.ok(!weekly(byID.get(question)!)&&!weekly(byID.get(answer)!));
}
assert.equal(byID.get("V16-KR-N054660-721-STATEMENT")?.kind,"Statement")
assert.equal(related(byID.get("V16-KR-N054660-721-STATEMENT")!).length,0)
assert.ok(byID.get("V16-KR-N053240-443-446-A")?.summary.includes("not a Nexon-specific rate"))
assert.equal(reviewedCases["V16-KR-N053240-443-446-A"],undefined)

// Historical exchanges retain distinct actual responses and do not re-alert.
for (const [answer,question] of [["V17-MY-DR-20250819-Q8-A", "V17-MY-DR-20250819-Q8-Q"], ["V17-MY-DR-20251014-Q8-A", "V17-MY-DR-20251014-Q8-Q"], ["V17-MY-DR-20251014-Q8-SUP1-A", "V17-MY-DR-20251014-Q8-SUP1-Q"], ["V17-MY-DR-20260622-Q6-A", "V17-MY-DR-20260622-Q6-Q"], ["V17-MY-DN-20260309-Q1-SUP2-A", "V17-MY-DN-20260309-Q1-SUP2-Q"], ["V17-MY-DR-20260120-Q1-SUP2-A", "V17-MY-DR-20260120-Q1-SUP2-Q"], ["V17-JP-121705367X00520250403-26-31-A", "V17-JP-121705367X00520250403-26-31-Q"], ["V17-JP-122105124X00720260422-44-45-A", "V17-JP-122105124X00720260422-44-45-Q"], ["V17-JP-122104889X02620260715-46-47-A", "V17-JP-122104889X02620260715-46-47-Q"], ["V17-JP-122104889X02620260715-51-A", "V17-JP-122104889X02620260715-50-Q"], ["V17-JP-122104889X02620260715-53-A", "V17-JP-122104889X02620260715-50-Q"], ["JP-DIET-122104889X02620260715-57", "V17-JP-122104889X02620260715-54-56-Q"]]) { assert.equal(byID.get(answer)?.kind,"Response"); assert.ok(related(byID.get(question)!).some(e=>e.id===answer)); assert.ok(!weekly(byID.get(question)!)&&!weekly(byID.get(answer)!)); }
assert.equal(byID.get("V17-TR-5427-P27-W")?.kind,"Committee"); assert.equal(verifiedGovernmentLinks["V17-TR-5427-P27-W"],undefined)
assert.ok(related(byID.get("TR-COM-20260701-HALICI")!).some(e=>e.id==="V17-TR-5427-P27-W"))
assert.equal(related(byID.get("V17-TR-5432-P13-Q")!).length,0)
assert.ok(byID.get("V17-MY-DR-20260120-Q1-SUP2-A")?.stage.toLowerCase().includes("partial"))

// Historical oral replies and institutional evidence: relation integrity and no re-alert.
for (const [answer,question] of [["V18-GB-51175290-A", "V18-GB-51175290-Q"], ["V18-GB-51175292-A", "V18-GB-51175292-Q"], ["V18-GB-51259101-A", "V18-GB-51259101-Q"], ["V18-GB-50893361-A", "V18-GB-50893361-Q"], ["V18-GB-50893363-A", "V18-GB-50893363-Q"], ["V18-GB-50893367-A", "V18-GB-50893367-Q"], ["V18-GB-51082713-A", "V18-GB-51082713-Q"], ["V18-GB-51082721-A", "V18-GB-51082721-Q"], ["V18-GB-51383350-A", "V18-GB-51383350-Q"]]) { assert.equal(byID.get(answer)?.kind,"Response"); assert.ok(related(byID.get(question)!).some(e=>e.id===answer)); assert.ok(!weekly(byID.get(question)!)&&!weekly(byID.get(answer)!)); }
assert.ok(byID.get("V18-GB-51082713-A")?.stage.toLowerCase().includes("partial"))
assert.equal(related(byID.get("V18-ID-DPR-20261201-SITI-Q")!).length,0)
assert.equal(byID.get("V18-VN-BVHTTDL-4973-2026-A")?.date,"2026-08-10")
assert.equal(byID.get("V18-VN-BTTTT-241-2025-A")?.date,"2025-01-24")
