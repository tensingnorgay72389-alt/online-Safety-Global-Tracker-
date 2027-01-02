import assert from 'node:assert/strict'
import historicalCoverageAudit from '../src/explore/historicalCoverageAudit.json' with {type:'json'}
import reviewedBackfill46 from '../src/explore/reviewedBackfill46.json' with {type:'json'}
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
assert.equal(historical.length,465);assert.equal(events.length,4916+positionEvidence.length+reviewedBackfill46.items.length)
assert.equal(events.filter(weekly).length,14)
assert.ok(byID.get('P46-PK-SEN-COMMITTEE-6198-S')?.summary.includes('no disposal date specified'))
assert.ok(byID.get('P46-PK-SEN-COMMITTEE-6198-S')?.citations?.includes('https://senate.gov.pk/en/billsummary.php?bid=1544'))
assert.equal(byID.get('PK-POSITION-20260117-REHMAN')?.date,'2026-01-16')
assert.ok(politics['PK-V7-20260116-MOTION-WALI'].text.includes('No individual substantive speech'))
for(const id of ['CA-V8-SUP-CHPC59-DUFRESNE-C36','CA-V8-SUP-CHPC59-DUFRESNE-DEFAULT','P46-CA-bfa3130a7e0e35f0-A','P46-CA-11d2cbf3c47eae60-A','P46-CA-d1a7cb639e95961f-A','P46-BR-3cd8a78089966f23-A','P46-BR-72193b5c42fe0424-A','P46-BR-96752a9c85394249-A','P46-BR-6da76eee22b45724-A']){
 assert.equal(byID.get(id)?.kind,'Statement')
 assert.equal(byID.get(id)?.role,'Regulator')
 assert.equal(verifiedGovernmentLinks[id],undefined)
}

for(const [a,qs] of Object.entries(verifiedGovernmentLinks)){assert.ok(byID.has(a));for(const q of qs){assert.ok(related(byID.get(q)!).some(x=>x.id===a));assert.equal(byID.get(a)?.market,byID.get(q)?.market)}}
assert.equal(Object.values(reviewedCases).filter(c=>c.decision==='include').length,200)
for (const id of ['P71-BR-V71-MPF-META-RECOMMENDATION-2-2026','P71-BR-V71-MPF-META-ACP-20261021','P71-BR-V71-MPF-META-ACP5070367-ORDER']) {
 assert.equal(reviewedCases[id]?.decision,'include')
 assert.equal(byID.get(id)?.market,'BR')
 assert.equal(byID.get(id)?.historical_not_new,true)
}
assert.match(byID.get('P71-BR-V71-MPF-META-RECOMMENDATION-2-2026')?.summary || '',/not a court order or fine/)
assert.match(byID.get('P71-BR-V71-MPF-META-ACP-20261021')?.summary || '',/not an imposed fine/)
assert.match(byID.get('P71-BR-V71-MPF-META-ACP5070367-ORDER')?.summary || '',/not a collected fine/)
for (const id of ['P60-VN-MIC-20231011-V60-DECISION-1934-G1-LICENSES','P60-VN-MIC-20240412-V60-DECISION-543-G1-LICENSES','SG-P60-MHA-OCHA-ARD-20251126','SG-P60-MHA-OCHA-DD-20260308','SG-P60-MHA-OCHA-14POST-20260606','SG-P60-MHA-POFMA-ABO-20251117']) { assert.equal(reviewedCases[id]?.decision,'include',id); assert.equal(byID.get(id)?.kind,'Enforcement',id) }
assert.match(reviewedCases['P60-VN-MIC-20240412-V60-DECISION-543-G1-LICENSES'].reason || '', /not additional unique targets/)
for (const id of ['SG-IMDA-X-CAUTION-20260331','SG-IMDA-TIKTOK-CAUTION-20260331','KR-KFTC-KOG-20250414','ID:KOMDIGI:20260330:V58:TUNAS-SUMMONS-WARNINGS']) assert.equal(reviewedCases[id]?.decision,'include')
for (const id of ['SE-SKIN-YOMOLY-20251027','SE-SKIN-MAKE-20251216','SE-SKIN-RUST-20260427','SE-SKIN-GEMIFY-20261214']) assert.equal(reviewedCases[id],undefined)
assert.ok(byID.get('AU-IGA72-20270101')?.summary.includes('wagering advertising unless an exception'))
assert.ok(detailedLaws['AU-IGA72-2026'].tierNote.includes('proclaimed'))
assert.ok(detailedLaws['SG-REVIEW-RGOC-S681-2022'].tierNote.includes('No amendment'))
assert.ok(byID.get('SG-RGOC-MARKETPLACE-20250805')?.stage.includes('Consultation closed'))
assert.ok(byID.get('SG-IMDA-ADS-OSAR-20261024')?.summary.includes('65 harmful apps'))
assert.ok(byID.get('NP-POSITION-20260423-KARKI')?.origin.includes('direct official state-broadcaster'))

for (const id of ['RU-GAMERSGATE-20250221','RU-EPIC-GAMES-20260518','RU-ROBLOX-050111-2026','RU-TWITCH-20250930-1350','VN-LAOCAI-TSW-20261114']) assert.equal(reviewedCases[id]?.decision,'include')
for (const id of ['GB-ASA-KABAM-20251119','GB-ASA-NEXTERS-20251119','GB-ASA-HUTCH-20251119','GB-ASA-KAMAGAMES-20250903','GB-ASA-ARGOS-20260624']) {
 assert.ok(byID.get(id)?.stage.includes('Nonstatutory advertising adjudication'))
 assert.equal(reviewedCases[id],undefined)
}
assert.ok(byID.get('e76da19656e1ed2d571092aa0b6d739a')?.summary.includes('2:26-cv-01275'))
assert.ok(byID.get('70ca35735f414946d4358352ebffe554')?.summary.includes('23.53%'))
assert.ok(byID.get('ID-DECREE-140-2026@2026-03-17')?.summary.includes('Not a full service ban'))
assert.ok(byID.get('e76da19656e1ed2d571092aa0b6d739a')?.citations?.includes('https://www.ftc.gov/system/files/ftc_gov/pdf/2523015robloxcomplaint.pdf'))
assert.equal(byID.has('US-FTC-ROBLOX-2523015-20261221'),false)
assert.ok(byID.get('KH-IREPORTS-DRAFT-2026@2026-12-09')?.summary.includes('legality and harm tests'))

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
assert.ok(australianMirror.every(x=>(x.url.startsWith('https://www.openaustralia.org.au/')&&x.url.includes('?id='))||(x.url.startsWith('https://live.reps.gov.au/docs/hansard/')&&/#hs-house-[0-9]+$/.test(x.url)&&x.citations?.some(u=>u.includes('openaustralia.org.au')))||(['AU-DEEP-S-2026-09-16-80-1','AU-DEEP-S-2026-09-16-81-1'].includes(x.id)&&x.url.startsWith('https://www.aph.gov.au/News_and_Events/Watch_Read_Listen/ParlView/video/')&&x.origin.includes('written Hansard not retrieved'))))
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

// New source-reviewed historical records must remain searchable, concise, and unalerted.
for (const id of [
  "V24-EU-E-002014-2024-A",
  "V24-EU-E-000181-2025-Q",
  "V24-EU-E-000181-2025-A",
  "V24-EU-P-000304-2025-Q",
  "V24-EU-P-000304-2025-A",
  "V24-EU-E-000563-2025-Q",
  "V24-EU-E-000563-2025-A",
  "V24-EU-E-000900-2025-Q",
  "V24-EU-E-000900-2025-A",
  "V24-EU-E-001056-2025-Q",
  "V24-EU-E-001056-2025-A",
  "V24-EU-E-001136-2025-Q",
  "V24-EU-E-001136-2025-A",
  "V24-EU-E-001217-2025-Q",
  "V24-EU-E-001217-2025-A",
  "V24-EU-E-001411-2025-Q",
  "V24-EU-E-001411-2025-A",
  "V24-EU-E-001624-2025-Q",
  "V24-EU-E-001624-2025-A",
  "V24-EU-E-001742-2025-Q",
  "V24-EU-E-001742-2025-A",
  "V24-EU-E-002044-2025-Q",
  "V24-EU-E-002044-2025-A",
  "V24-EU-E-002670-2025-Q",
  "V24-EU-E-002670-2025-A",
  "V24-EU-E-002732-2025-Q",
  "V24-EU-E-002732-2025-A",
  "V24-EU-E-002956-2025-Q",
  "V24-EU-E-002956-2025-A",
  "V24-EU-E-003235-2025-Q",
  "V24-EU-E-003235-2025-A",
  "V24-EU-E-003320-2025-Q",
  "V24-EU-E-003320-2025-A",
  "V24-EU-E-003331-2025-Q",
  "V24-EU-E-003331-2025-A",
  "V24-EU-E-003674-2025-Q",
  "V24-EU-E-003674-2025-A",
  "V24-EU-P-004389-2025-Q",
  "V24-EU-P-004389-2025-A",
  "V24-EU-E-004520-2025-Q",
  "V24-EU-E-004520-2025-A",
  "V24-EU-E-004541-2025-Q",
  "V24-EU-E-004541-2025-A",
  "V24-EU-E-004713-2025-Q",
  "V24-EU-E-004713-2025-A",
  "V24-EU-E-000056-2026-Q",
  "V24-EU-E-000056-2026-A",
  "V24-EU-E-000099-2026-Q",
  "V24-EU-E-000099-2026-A",
  "V24-EU-P-000088-2026-Q",
  "V24-EU-P-000088-2026-A",
  "V24-EU-E-000117-2026-Q",
  "V24-EU-E-000117-2026-A",
  "V24-EU-E-000202-2026-Q",
  "V24-EU-E-000202-2026-A",
  "V24-EU-E-000536-2026-Q",
  "V24-EU-E-000536-2026-A",
  "V24-EU-E-000566-2026-Q",
  "V24-EU-E-000566-2026-A",
  "V24-EU-E-001173-2026-Q",
  "V24-EU-E-001173-2026-A",
  "V24-EU-E-001582-2026-Q",
  "V24-EU-E-001582-2026-A",
  "V24-EU-E-001583-2026-Q",
  "V24-EU-E-001583-2026-A",
  "V24-EU-E-001619-2026-Q",
  "V24-EU-E-001619-2026-A",
  "V24-EU-E-001659-2026-Q",
  "V24-EU-E-001659-2026-A",
  "V24-EU-E-001716-2026-Q",
  "V24-EU-E-001716-2026-A",
  "V24-EU-E-001771-2026-Q",
  "V24-EU-E-001771-2026-A",
  "V24-EU-E-002116-2026-Q",
  "V24-EU-E-002116-2026-A",
  "V24-EU-E-002217-2026-Q",
  "V24-EU-E-002217-2026-A",
  "V24-EU-E-002680-2026-Q",
  "V24-EU-E-002680-2026-A",
  "V24-EU-E-002828-2026-Q",
  "V24-EU-E-002828-2026-A",
  "V24-EU-E-002868-2026-Q",
  "V24-EU-E-002868-2026-A",
  "V24-EU-E-002913-2026-Q",
  "V24-EU-E-002913-2026-A",
  "V24-EU-E-003010-2026-Q",
  "V24-EU-E-003010-2026-A",
  "V24-EU-E-003064-2026-Q",
  "V24-EU-E-003064-2026-A",
  "V24-EU-E-003454-2026-Q",
  "V24-EU-E-003454-2026-A",
  "V24-EU-E-003539-2026-Q",
  "V24-EU-E-003539-2026-A",
  "V24-EU-E-004043-2026-Q",
  "V24-EU-E-004320-2026-Q",
  "V24-EU-E-004320-2026-A",
  "V24-EU-E-004651-2026-Q",
  "V24-EU-E-004842-2026-Q",
  "V24-EU-E-005197-2026-Q",
  "V24-GB-UK-WRITTEN-EVIDENCE-176908-A",
  "V24-GB-UK-WRITTEN-EVIDENCE-176951-A",
  "V24-GB-UK-WRITTEN-EVIDENCE-176952-A",
  "V24-GB-1752631-Q",
  "V24-GB-1752631-A",
  "V24-GB-1752657-Q",
  "V24-GB-1752657-A",
  "V24-GB-1752813-Q",
  "V24-GB-1752813-A",
  "V24-GB-1752818-Q",
  "V24-GB-1752818-A",
  "V24-GB-1752821-Q",
  "V24-GB-1752821-A",
  "V24-GB-1752834-Q",
  "V24-GB-1752834-A",
  "V24-GB-1752837-Q",
  "V24-GB-1752837-A",
  "V24-GB-1756449-Q",
  "V24-GB-1756449-A",
  "V24-GB-1762642-Q",
  "V24-GB-1762642-A",
  "V24-GB-1763126-Q",
  "V24-GB-1763126-A",
  "V24-GB-1763634-Q",
  "V24-GB-1763634-A",
  "V24-GB-1764194-Q",
  "V24-GB-1764194-A",
  "V24-GB-1764812-Q",
  "V24-GB-1764812-A",
  "V24-GB-1778534-Q",
  "V24-GB-1778534-A",
  "V24-GB-1784369-Q",
  "V24-GB-1784369-A",
  "V24-GB-1785461-Q",
  "V24-GB-1785461-A",
  "V24-GB-1788650-Q",
  "V24-GB-1788650-A",
  "V24-GB-1788652-Q",
  "V24-GB-1788652-A",
  "V24-GB-COMMITTEE-8641-15806-141804-A",
  "V24-GB-COMMITTEE-8641-15806-141816-A",
  "V24-GB-COMMITTEE-8641-15806-141818-A",
  "V24-GB-1806979-Q",
  "V24-GB-1806979-A",
  "V24-GB-1808004-Q",
  "V24-GB-1808004-A",
  "V24-GB-1818199-Q",
  "V24-GB-1818199-A",
  "V24-GB-1818448-Q",
  "V24-GB-1818448-A",
  "V24-GB-1819019-Q",
  "V24-GB-1819019-A",
  "V24-GB-1819021-Q",
  "V24-GB-1819021-A",
  "V24-GB-1819023-Q",
  "V24-GB-1819023-A",
  "V24-GB-1819387-Q",
  "V24-GB-1819387-A",
  "V24-GB-1819388-Q",
  "V24-GB-1819388-A",
  "V24-GB-1819390-Q",
  "V24-GB-1819390-A",
  "V24-GB-1820242-Q",
  "V24-GB-1820242-A",
  "V24-GB-1820243-Q",
  "V24-GB-1820243-A",
  "V24-GB-1820245-Q",
  "V24-GB-1820245-A",
  "V24-GB-1820606-Q",
  "V24-GB-1820606-A",
  "V24-GB-1820784-Q",
  "V24-GB-1820784-A",
  "V24-GB-1820845-Q",
  "V24-GB-1820845-A",
  "V24-GB-1821015-Q",
  "V24-GB-1821015-A",
  "V24-GB-1822275-Q",
  "V24-GB-1822275-A",
  "V24-GB-1822313-Q",
  "V24-GB-1822313-A",
  "V24-GB-1822371-Q",
  "V24-GB-1822371-A",
  "V24-GB-1822372-Q",
  "V24-GB-1822372-A",
  "V24-GB-1822373-Q",
  "V24-GB-1822373-A",
  "V24-GB-1822374-Q",
  "V24-GB-1822374-A",
  "V24-GB-1825183-Q",
  "V24-GB-1825183-A",
  "V24-GB-1825506-Q",
  "V24-GB-1825506-A",
  "V24-GB-1825647-Q",
  "V24-GB-1825647-A",
  "V24-GB-1825648-Q",
  "V24-GB-1825648-A",
  "V24-GB-1827152-Q",
  "V24-GB-1827152-A",
  "V24-GB-1827164-Q",
  "V24-GB-1827164-A",
  "V24-GB-1827746-Q",
  "V24-GB-1827746-A",
  "V24-GB-1828330-Q",
  "V24-GB-1828330-A",
  "V24-GB-1829004-Q",
  "V24-GB-1829004-A",
  "V24-GB-1829158-Q",
  "V24-GB-1829158-A",
  "V24-GB-1829258-Q",
  "V24-GB-1829258-A",
  "V24-GB-1829259-Q",
  "V24-GB-1829259-A",
  "V24-GB-1829260-Q",
  "V24-GB-1829260-A",
  "V24-GB-1829261-Q",
  "V24-GB-1829261-A",
  "V24-GB-1829281-Q",
  "V24-GB-1829281-A",
  "V24-GB-1829634-Q",
  "V24-GB-1829634-A",
  "V24-GB-1829668-Q",
  "V24-GB-1829668-A",
  "V24-GB-1829967-Q",
  "V24-GB-1829967-A",
  "V24-GB-1830091-Q",
  "V24-GB-1830091-A",
  "V24-GB-1830138-Q",
  "V24-GB-1830138-A",
  "V24-GB-1830181-Q",
  "V24-GB-1830181-A",
  "V24-GB-1830898-Q",
  "V24-GB-1830898-A",
  "V24-GB-1831011-Q",
  "V24-GB-1831011-A",
  "V24-GB-1831775-Q",
  "V24-GB-1831775-A",
  "V24-GB-1832459-Q",
  "V24-GB-1832459-A",
  "V24-GB-1832562-Q",
  "V24-GB-1832562-A",
  "V24-GB-1833165-Q",
  "V24-GB-1833165-A",
  "V24-GB-1833204-Q",
  "V24-GB-1833204-A",
  "V24-GB-1833205-Q",
  "V24-GB-1833205-A",
  "V24-GB-1833207-Q",
  "V24-GB-1833207-A",
  "V24-GB-1833750-Q",
  "V24-GB-1833750-A",
  "V24-GB-1833756-Q",
  "V24-GB-1833756-A",
  "V24-GB-1834083-Q",
  "V24-GB-1834083-A",
  "V24-GB-1834084-Q",
  "V24-GB-1834084-A",
  "V24-GB-1834086-Q",
  "V24-GB-1834086-A",
  "V24-GB-1834457-Q",
  "V24-GB-1834457-A",
  "V24-GB-1834458-Q",
  "V24-GB-1834458-A",
  "V24-GB-1834459-Q",
  "V24-GB-1834459-A",
  "V24-GB-1834460-Q",
  "V24-GB-1834460-A",
  "V24-GB-1834554-Q",
  "V24-GB-1834554-A",
  "V24-GB-1834556-Q",
  "V24-GB-1834556-A",
  "V24-GB-1834557-Q",
  "V24-GB-1834557-A",
  "V24-GB-1835316-Q",
  "V24-GB-1835316-A",
  "V24-GB-1835412-Q",
  "V24-GB-1835412-A",
  "V24-GB-1835819-Q",
  "V24-GB-1835819-A",
  "V24-GB-1835951-Q",
  "V24-GB-1835951-A",
  "V24-GB-1836502-Q",
  "V24-GB-1836502-A",
  "V24-GB-1837581-Q",
  "V24-GB-1837581-A",
  "V24-GB-1838800-Q",
  "V24-GB-1838800-A",
  "V24-GB-1839199-Q",
  "V24-GB-1839199-A",
  "V24-GB-1840047-Q",
  "V24-GB-1840047-A",
  "V24-GB-1840072-Q",
  "V24-GB-1840072-A",
  "V24-GB-1840073-Q",
  "V24-GB-1840073-A",
  "V24-GB-1841211-Q",
  "V24-GB-1841211-A",
  "V24-GB-1843324-Q",
  "V24-GB-1843324-A",
  "V24-GB-1843712-Q",
  "V24-GB-1843712-A",
  "V24-GB-1843853-Q",
  "V24-GB-1843853-A",
  "V24-GB-1844156-Q",
  "V24-GB-1844156-A",
  "V24-GB-1844158-Q",
  "V24-GB-1844158-A",
  "V24-GB-1844666-Q",
  "V24-GB-1844666-A",
  "V24-GB-1845891-Q",
  "V24-GB-1845891-A",
  "V24-GB-1846321-Q",
  "V24-GB-1846321-A",
  "V24-GB-1846513-Q",
  "V24-GB-1846513-A",
  "V24-GB-1846515-Q",
  "V24-GB-1846515-A",
  "V24-GB-1846516-Q",
  "V24-GB-1846516-A",
  "V24-GB-1846518-Q",
  "V24-GB-1846518-A",
  "V24-GB-1846586-Q",
  "V24-GB-1846586-A",
  "V24-GB-1846691-Q",
  "V24-GB-1846691-A",
  "V24-GB-1846692-Q",
  "V24-GB-1846692-A",
  "V24-GB-1846693-Q",
  "V24-GB-1846693-A",
  "V24-GB-1847189-Q",
  "V24-GB-1847189-A",
  "V24-GB-1847714-Q",
  "V24-GB-1847714-A",
  "V24-GB-1847895-Q",
  "V24-GB-1847895-A",
  "V24-GB-1847995-Q",
  "V24-GB-1847995-A",
  "V24-GB-UK-HANSARD-C603C07C-1BB5-41EF-A3C1-1AE1FEBBB95D-45405388-45405422-A",
  "V24-GB-1848321-Q",
  "V24-GB-1848321-A",
  "V24-GB-1851405-Q",
  "V24-GB-1851405-A",
  "V24-GB-1851406-Q",
  "V24-GB-1851406-A",
  "V24-GB-1849715-Q",
  "V24-GB-1849715-A",
  "V24-GB-1850120-Q",
  "V24-GB-1850120-A",
  "V24-GB-1850391-Q",
  "V24-GB-1850391-A",
  "V24-GB-1850435-Q",
  "V24-GB-1850435-A",
  "V24-GB-1850438-Q",
  "V24-GB-1850438-A",
  "V24-GB-1850439-Q",
  "V24-GB-1850439-A",
  "V24-GB-1850447-Q",
  "V24-GB-1850447-A",
  "V24-GB-1850994-Q",
  "V24-GB-1850994-A",
  "V24-GB-1850995-Q",
  "V24-GB-1850995-A",
  "V24-GB-1851336-Q",
  "V24-GB-1851336-A",
  "V24-GB-1851987-Q",
  "V24-GB-1851987-A",
  "V24-GB-1851998-Q",
  "V24-GB-1851998-A",
  "V24-GB-1851999-Q",
  "V24-GB-1851999-A",
  "V24-GB-1852000-Q",
  "V24-GB-1852000-A",
  "V24-GB-1852001-Q",
  "V24-GB-1852001-A",
  "V24-GB-1852054-Q",
  "V24-GB-1852054-A",
  "V24-GB-1852379-Q",
  "V24-GB-1852379-A",
  "V24-GB-1853054-Q",
  "V24-GB-1853054-A",
  "V24-GB-1853055-Q",
  "V24-GB-1853055-A",
  "V24-GB-1853248-Q",
  "V24-GB-1853248-A",
  "V24-GB-1854152-Q",
  "V24-GB-1854152-A",
  "V24-GB-1854428-Q",
  "V24-GB-1854428-A",
  "V24-GB-1854517-Q",
  "V24-GB-1854517-A",
  "V24-GB-1854819-Q",
  "V24-GB-1854819-A",
  "V24-GB-1854820-Q",
  "V24-GB-1854820-A",
  "V24-GB-1854864-Q",
  "V24-GB-1854864-A",
  "V24-GB-1855007-Q",
  "V24-GB-1855007-A",
  "V24-GB-1856118-Q",
  "V24-GB-1856118-A",
  "V24-GB-1856223-Q",
  "V24-GB-1856223-A",
  "V24-GB-1856227-Q",
  "V24-GB-1856227-A",
  "V24-GB-1856549-Q",
  "V24-GB-1856549-A",
  "V24-GB-1856556-Q",
  "V24-GB-1856556-A",
  "V24-GB-1857111-Q",
  "V24-GB-1857111-A",
  "V24-GB-1859123-Q",
  "V24-GB-1859123-A",
  "V24-MY-dewan-rakyat-2025-02-24-DEBATE-turn469-A",
  "V24-MY-dewan-rakyat-2025-02-24-DEBATE-turn472-Q",
  "V24-MY-dewan-rakyat-2025-02-24-DEBATE-turn472-A",
  "V24-MY-dewan-rakyat-2025-02-24-DEBATE-turn490-Q",
  "V24-MY-dewan-rakyat-2025-02-24-DEBATE-turn490-A",
  "V24-MY-2025-08-05-DR-Q3-Q",
  "V24-MY-2025-08-05-DR-Q3-A",
  "V24-MY-2025-08-05-DR-Q3-SUP2-Q",
  "V24-MY-2025-08-05-DR-Q3-SUP2-A",
  "V24-MY-2025-08-19-DR-Q8-SUP2-Q",
  "V24-MY-2025-08-19-DR-Q8-SUP2-A",
  "V24-MY-dewan-rakyat-2025-10-08-Q5-SUP1-turn118-Q",
  "V24-MY-dewan-rakyat-2025-10-08-Q5-SUP1-turn118-A",
  "V24-MY-dewan-rakyat-2025-10-08-Q5-SUP2-turn123-Q",
  "V24-MY-dewan-rakyat-2025-10-08-Q5-SUP2-turn123-A",
  "V24-MY-dewan-rakyat-2025-10-08-Q5-turn111-Q",
  "V24-MY-dewan-rakyat-2025-10-08-Q5-turn111-A",
  "V24-MY-2025-10-14-DR-Q8-SUP2-Q",
  "V24-MY-2025-10-14-DR-Q8-SUP2-A",
  "V24-MY-2025-10-16-DR-ORAL-SUP-KB-120-Q",
  "V24-MY-2025-10-16-DR-ORAL-SUP-KB-120-A",
  "V24-MY-2025-10-22-DR-Q6-SUP2-Q",
  "V24-MY-2025-10-22-DR-Q6-SUP2-A",
  "V24-MY-2025-11-03-DR-DEBATE-450-A",
  "V24-MY-2025-11-03-DR-DEBATE-452-A",
  "V24-MY-2025-11-24-DR-Q10-Q",
  "V24-MY-2025-11-24-DR-Q10-A",
  "V24-MY-2025-11-24-DR-Q10-SUP1-Q",
  "V24-MY-2025-11-24-DR-Q10-SUP1-A",
  "V24-MY-2025-11-24-DR-Q10-SUP2-Q",
  "V24-MY-2025-11-24-DR-Q10-SUP2-A",
  "V24-MY-2025-11-24-DR-Q11-Q",
  "V24-MY-2025-11-24-DR-Q11-A",
  "V24-MY-2025-11-24-DR-Q11-SUP1-Q",
  "V24-MY-2025-11-24-DR-Q11-SUP1-A",
  "V24-MY-dewan-negara-2025-12-08-DEBATE-turn223-S",
  "V24-MY-dewan-negara-2025-12-08-DEBATE-turn228-S",
  "V24-MY-2026-01-20-DR-Q1-Q",
  "V24-MY-2026-01-20-DR-Q1-A",
  "V24-MY-2026-01-20-DR-Q1-SUP1-Q",
  "V24-MY-2026-01-20-DR-Q1-SUP1-A",
  "V24-MY-2026-02-24-PMQT-1-2-Q",
  "V24-MY-2026-02-24-PMQT-1-2-A",
  "V24-MY-dewan-negara-2026-02-25-Q1-SUP2-turn10-Q",
  "V24-MY-dewan-negara-2026-02-25-Q1-SUP2-turn10-A",
  "V24-MY-2026-03-09-DN-Q1-Q",
  "V24-MY-2026-03-09-DN-Q1-A",
  "V24-MY-2026-03-09-DN-Q1-SUP1-Q",
  "V24-MY-2026-03-09-DN-Q1-SUP1-A",
  "V24-MY-2026-03-09-DN-Q10-Q",
  "V24-MY-2026-03-09-DN-Q10-A",
  "V24-MY-2026-03-09-DN-Q10-SUP1-Q",
  "V24-MY-2026-03-09-DN-Q10-SUP1-A",
  "V24-MY-2026-03-09-DN-Q10-SUP2-Q",
  "V24-MY-2026-03-09-DN-Q10-SUP2-A",
  "V24-MY-2026-06-22-DR-Q6-SUP2-Q",
  "V24-MY-2026-06-22-DR-Q6-SUP2-A",
  "V24-MY-dewan-rakyat-2026-06-29-DEBATE-turn277-S",
  "V24-MY-dewan-rakyat-2026-06-29-DEBATE-turn292-S",
  "V24-MY-dewan-rakyat-2026-06-29-DEBATE-turn438-A",
  "V24-MY-dewan-rakyat-2026-06-30-Q5-SUP1-turn169-Q",
  "V24-MY-dewan-rakyat-2026-06-30-Q5-SUP1-turn169-A",
  "V24-MY-dewan-rakyat-2026-06-30-Q5-SUP2-turn176-Q",
  "V24-MY-dewan-rakyat-2026-06-30-Q5-SUP2-turn176-A",
  "V24-MY-dewan-rakyat-2026-07-01-DEBATE-turn233-S",
  "V24-MY-dewan-rakyat-2026-07-01-DEBATE-turn286-S",
  "V24-MY-dewan-rakyat-2026-07-01-DEBATE-turn387-S",
  "V24-MY-dewan-rakyat-2026-07-01-DEBATE-turn704-A",
  "V24-MY-dewan-rakyat-2026-07-02-Q1-SUP1-turn8-Q",
  "V24-MY-dewan-rakyat-2026-07-02-Q1-SUP1-turn8-A",
  "V24-MY-dewan-rakyat-2026-07-02-Q1-SUP2-turn27-Q",
  "V24-MY-dewan-rakyat-2026-07-02-Q1-SUP2-turn27-A",
  "V24-MY-dewan-rakyat-2026-07-02-Q1-turn2-Q",
  "V24-MY-dewan-rakyat-2026-07-02-Q1-turn2-A",
  "V24-MY-dewan-rakyat-2026-10-08-Q5-SUP2-turn186-Q",
  "V24-MY-dewan-rakyat-2026-10-08-Q5-SUP2-turn186-A",
  "V24-MY-2026-10-29-DR-Q4-SUP1-Q",
  "V24-MY-2026-10-29-DR-Q4-SUP1-A",
  "V24-MY-2026-10-29-DR-Q4-SUP2-Q",
  "V24-MY-2026-10-29-DR-Q4-SUP2-A",
  "V24-MY-2026-11-23-DR-B47-AHMAD-475-Q",
  "V24-MY-2026-11-23-DR-B47-ALOR-561-A",
  "V24-MY-2026-11-23-DR-B47-KOK-459-Q",
  "V24-MY-2026-11-23-DR-B47-MACHANG-453-Q",
  "V24-MY-2026-11-23-DR-B47-MAS-464-Q",
  "V24-MY-2026-11-23-DR-B47-SHAFIE-435-S",
  "V24-MY-2026-11-23-DR-B47-WAN-430-Q",
  "V24-MY-2026-11-23-DR-B47-WAN-430-A",
  "V24-MY-2026-11-23-DR-B47-YEO-426-Q",
  "V24-MY-2026-11-24-DR-BUDGET-BUKIT-GELUGOR-Q",
  "V24-MY-2026-11-24-DR-BUDGET-BUKIT-GELUGOR-A",
  "V24-MY-dewan-rakyat-2026-12-02-DEBATE-turn181-S",
  "V24-MY-dewan-rakyat-2026-12-02-DEBATE-turn205-S",
  "V24-SG-2025-01-08-MDDI-Q62-Q",
  "V24-SG-2025-01-08-MDDI-Q62-A",
  "V24-SG-2025-10-14-MDDI-Q26-Q",
  "V24-SG-2025-10-14-MDDI-Q26-A",
  "V24-SG-2026-01-13-MDDI-Q23-Q",
  "V24-SG-2026-01-13-MDDI-Q23-A",
  "V24-SG-2026-05-05-MDDI-Q39-Q",
  "V24-SG-2026-05-05-MDDI-Q39-A",
  "V24-SG-2026-05-05-MDDI-Q42-Q",
  "V24-SG-2026-05-05-MDDI-Q42-A",
  "V24-SG-2026-07-07-MDDI-Q50-Q",
  "V24-SG-2026-07-07-MDDI-Q50-A",
  "V24-SG-2026-08-04-MDDI-Q70-Q",
  "V24-SG-2026-08-04-MDDI-Q70-A",
  "V24-SG-2026-08-05-MDDI-Q37-Q",
  "V24-SG-2026-08-05-MDDI-Q37-A",
  "V24-SG-2026-09-08-MDDI-Q35-Q",
  "V24-SG-2026-09-08-MDDI-Q35-A",
  "V24-SG-2026-09-08-MDDI-Q39-Q",
  "V24-SG-2026-09-08-MDDI-Q39-A",
  "V24-SG-2026-09-09-MDDI-Q37-Q",
  "V24-SG-2026-09-09-MDDI-Q37-A",
  "V24-SG-2026-09-10-MDDI-Q11-Q",
  "V24-SG-2026-09-10-MDDI-Q11-A",
  "V24-SG-2026-09-10-MDDI-Q13-A",
  "V24-SG-2026-10-06-MDDI-Q33-A",
  "V24-SG-2026-11-04-MDDI-Q21-A",
  "V24-SG-2025-01-07-OA-Q54-takesSectionVOList-11-Q",
  "V24-SG-2025-01-07-OA-Q54-takesSectionVOList-11-A",
  "V24-SG-2025-01-07-OA-Q68-takesSectionVOList-11-Q",
  "V24-SG-2025-02-04-WANA-Q76-takesSectionVOList-57-Q",
  "V24-SG-2025-02-04-WANA-Q76-takesSectionVOList-57-A",
  "V24-SG-2025-02-05-OA-Q2-takesSectionVOList-2-Q",
  "V24-SG-2025-02-05-OA-Q2-takesSectionVOList-2-A",
  "V24-SG-2025-02-05-WANA-Q22-takesSectionVOList-22-Q",
  "V24-SG-2025-02-05-WANA-Q22-takesSectionVOList-22-A",
  "V24-SG-2025-02-18-OA-Q20-takesSectionVOList-18-Q",
  "V24-SG-2025-02-18-OA-Q20-takesSectionVOList-18-A",
  "V24-SG-2025-03-04-WA-Q6-takesSectionVOList-28-Q",
  "V24-SG-2025-03-04-WA-Q6-takesSectionVOList-28-A",
  "V24-SG-2025-09-24-WA-Q37-takesSectionVOList-115-Q",
  "V24-SG-2025-09-24-WA-Q37-takesSectionVOList-115-A",
  "V24-SG-2025-09-25-WA-Q26-takesSectionVOList-102-Q",
  "V24-SG-2025-09-25-WA-Q26-takesSectionVOList-102-A",
  "V24-SG-2025-10-14-WA-Q34-takesSectionVOList-125-Q",
  "V24-SG-2025-10-14-WA-Q34-takesSectionVOList-125-A",
  "V24-SG-2025-10-15-WANA-Q52-takesSectionVOList-45-Q",
  "V24-SG-2025-10-15-WANA-Q52-takesSectionVOList-45-A",
  "V24-SG-2025-10-15-WANA-Q64-takesSectionVOList-57-Q",
  "V24-SG-2025-10-15-WANA-Q64-takesSectionVOList-57-A",
  "V24-SG-2025-11-04-WANA-Q29-takesSectionVOList-27-Q",
  "V24-SG-2025-11-04-WANA-Q29-takesSectionVOList-27-A",
  "V24-SG-2025-11-06-WANA-Q65-takesSectionVOList-59-Q",
  "V24-SG-2025-11-06-WANA-Q65-takesSectionVOList-59-A",
  "V24-SG-2026-01-12-WA-Q43-takesSectionVOList-113-Q",
  "V24-SG-2026-01-12-WA-Q43-takesSectionVOList-113-A",
  "V24-SG-2026-01-12-WANA-Q46-takesSectionVOList-30-Q",
  "V24-SG-2026-01-12-WANA-Q46-takesSectionVOList-30-A",
  "V24-SG-2026-01-14-WANA-Q21-takesSectionVOList-28-Q",
  "V24-SG-2026-01-14-WANA-Q21-takesSectionVOList-28-A",
  "V24-SG-2026-02-03-WA-Q35-takesSectionVOList-119-Q",
  "V24-SG-2026-02-03-WA-Q35-takesSectionVOList-119-A",
  "V24-SG-2026-02-04-WANA-Q67-takesSectionVOList-67-Q",
  "V24-SG-2026-02-04-WANA-Q67-takesSectionVOList-67-A",
  "V24-SG-2026-02-12-WA-Q21-takesSectionVOList-69-Q",
  "V24-SG-2026-02-12-WA-Q21-takesSectionVOList-69-A",
  "V24-SG-2026-02-24-WANA-Q20-takesSectionVOList-24-Q",
  "V24-SG-2026-02-24-WANA-Q20-takesSectionVOList-24-A",
  "V24-SG-2026-02-25-WANA-Q12-takesSectionVOList-8-Q",
  "V24-SG-2026-02-25-WANA-Q12-takesSectionVOList-8-A",
  "V24-SG-2026-02-25-WANA-Q13-takesSectionVOList-8-Q",
  "V24-SG-2026-02-25-WANA-Q41-takesSectionVOList-28-Q",
  "V24-SG-2026-02-25-WANA-Q41-takesSectionVOList-28-A",
  "V24-SG-2026-02-26-WANA-Q31-takesSectionVOList-35-Q",
  "V24-SG-2026-02-26-WANA-Q31-takesSectionVOList-35-A",
  "V24-SG-2026-03-02-WANA-Q13-takesSectionVOList-17-Q",
  "V24-SG-2026-03-02-WANA-Q13-takesSectionVOList-17-A",
  "V24-SG-2026-03-03-WANA-Q13-takesSectionVOList-19-Q",
  "V24-SG-2026-03-03-WANA-Q13-takesSectionVOList-19-A",
  "V24-SG-2026-03-05-WANA-Q12-takesSectionVOList-14-Q",
  "V24-SG-2026-03-05-WANA-Q12-takesSectionVOList-14-A",
  "V24-SG-2026-03-05-WANA-Q17-takesSectionVOList-19-Q",
  "V24-SG-2026-03-05-WANA-Q17-takesSectionVOList-19-A",
  "V24-SG-2026-04-08-WA-Q33-takesSectionVOList-111-Q",
  "V24-SG-2026-04-08-WA-Q33-takesSectionVOList-111-A",
  "V24-SG-2026-05-05-OA-Q5-takesSectionVOList-4-Q",
  "V24-SG-2026-05-05-OA-Q5-takesSectionVOList-4-A",
  "V24-SG-2026-05-05-OA-Q6-takesSectionVOList-4-Q",
  "V24-SG-2026-05-05-WA-Q36-takesSectionVOList-122-Q",
  "V24-SG-2026-05-05-WA-Q36-takesSectionVOList-122-A",
  "V24-SG-2026-05-05-WA-Q37-takesSectionVOList-122-Q",
  "V24-SG-2026-05-05-WANA-Q40-takesSectionVOList-26-Q",
  "V24-SG-2026-05-06-OA-Q1-takesSectionVOList-1-Q",
  "V24-SG-2026-05-06-OA-Q1-takesSectionVOList-1-A",
  "V24-SG-2026-05-06-WA-Q30-takesSectionVOList-113-Q",
  "V24-SG-2026-05-06-WA-Q30-takesSectionVOList-113-A",
  "V24-SG-2026-05-06-WA-Q31-takesSectionVOList-114-Q",
  "V24-SG-2026-05-06-WA-Q31-takesSectionVOList-114-A",
  "V24-SG-2026-05-06-WA-Q32-takesSectionVOList-115-Q",
  "V24-SG-2026-05-06-WA-Q32-takesSectionVOList-115-A",
  "V24-SG-2026-07-07-OA-Q1-takesSectionVOList-1-Q",
  "V24-SG-2026-07-07-OA-Q1-takesSectionVOList-1-A",
  "V24-SG-2026-07-07-WA-Q47-takesSectionVOList-131-Q",
  "V24-SG-2026-07-07-WA-Q47-takesSectionVOList-131-A",
  "V24-SG-2026-07-07-WA-Q48-takesSectionVOList-132-Q",
  "V24-SG-2026-07-07-WA-Q48-takesSectionVOList-132-A",
  "V24-SG-2026-07-07-WA-Q49-takesSectionVOList-133-Q",
  "V24-SG-2026-07-07-WA-Q49-takesSectionVOList-133-A",
  "V24-SG-2026-07-07-WANA-Q123-takesSectionVOList-84-Q",
  "V24-SG-2026-07-07-WANA-Q123-takesSectionVOList-84-A",
  "V24-SG-2026-07-07-WANA-Q34-takesSectionVOList-21-Q",
  "V24-SG-2026-07-07-WANA-Q34-takesSectionVOList-21-A",
  "V24-SG-2026-07-07-WANA-Q55-takesSectionVOList-35-Q",
  "V24-SG-2026-07-07-WANA-Q55-takesSectionVOList-35-A",
  "V24-SG-2026-08-04-WANA-Q71-takesSectionVOList-46-Q",
  "V24-SG-2026-08-04-WANA-Q71-takesSectionVOList-46-A",
  "V24-SG-2026-08-05-WA-Q36-takesSectionVOList-136-Q",
  "V24-SG-2026-08-05-WA-Q36-takesSectionVOList-136-A",
  "V24-SG-2026-08-05-WA-Q8-takesSectionVOList-108-Q",
  "V24-SG-2026-08-05-WA-Q8-takesSectionVOList-108-A",
  "V24-SG-2026-08-05-WANA-Q43-takesSectionVOList-40-Q",
  "V24-SG-2026-08-05-WANA-Q43-takesSectionVOList-40-A",
  "V24-SG-2026-08-05-WANA-Q95-takesSectionVOList-84-Q",
  "V24-SG-2026-08-05-WANA-Q95-takesSectionVOList-84-A",
  "V24-SG-2026-08-05-WANA-Q97-takesSectionVOList-86-Q",
  "V24-SG-2026-08-05-WANA-Q97-takesSectionVOList-86-A",
  "V24-SG-2026-09-08-WA-Q36-takesSectionVOList-141-Q",
  "V24-SG-2026-09-08-WA-Q36-takesSectionVOList-141-A",
  "V24-SG-2026-09-08-WA-Q37-takesSectionVOList-141-Q",
  "V24-SG-2026-09-09-OA-Q11-takesSectionVOList-9-Q",
  "V24-SG-2026-09-09-OA-Q11-takesSectionVOList-9-A",
  "V24-SG-2026-09-09-WA-Q33-takesSectionVOList-118-Q",
  "V24-SG-2026-09-09-WA-Q33-takesSectionVOList-118-A",
  "V24-SG-2026-09-09-WA-Q5-takesSectionVOList-90-Q",
  "V24-SG-2026-09-09-WA-Q5-takesSectionVOList-90-A",
  "V24-SG-2026-09-10-WA-Q29-takesSectionVOList-102-Q",
  "V24-SG-2026-09-10-WA-Q29-takesSectionVOList-102-A",
  "V24-SG-2026-10-07-OA-Q10-takesSectionVOList-4-Q",
  "V24-SG-2026-10-07-OA-Q10-takesSectionVOList-4-A",
  "V24-SG-2026-10-07-OA-Q11-takesSectionVOList-4-Q",
  "V24-SG-2026-10-07-OA-Q12-takesSectionVOList-4-Q",
  "V24-SG-2026-10-07-OA-Q13-takesSectionVOList-4-Q",
  "V24-SG-2026-10-07-OA-Q14-takesSectionVOList-4-Q",
  "V24-SG-2026-10-07-OA-Q15-takesSectionVOList-4-Q",
  "V24-SG-2026-10-07-WA-Q23-takesSectionVOList-104-Q",
  "V24-SG-2026-10-07-WA-Q23-takesSectionVOList-104-A",
  "V24-SG-2026-10-07-WA-Q26-takesSectionVOList-107-Q",
  "V24-SG-2026-10-07-WA-Q26-takesSectionVOList-107-A",
  "V24-SG-2026-11-04-WANA-Q31-takesSectionVOList-35-Q",
  "V24-SG-2026-11-04-WANA-Q31-takesSectionVOList-35-A",
  "V24-SG-2026-11-04-WANA-Q39-takesSectionVOList-41-Q",
  "V24-SG-2026-11-04-WANA-Q39-takesSectionVOList-41-A",
  "V24-SG-2026-11-04-WANA-Q40-takesSectionVOList-41-Q",
  "V24-VN-BKHCN-1302-2026-A",
  "V24-VN-BTTTT-229-2025-A",
  "V24-VN-BTTTT-231-2025-Q2-A",
  "V24-VN-BTTTT-233-2025-A",
  "V24-VN-BTTTT-234-2025-Q1-A",
  "V24-VN-BTTTT-237-2025-Q2-A",
  "V24-VN-BTTTT-240-2025-A",
  "V24-VN-BTTTT-644-2025-BUI-XUAN-THONG-A",
  "V24-VN-BTTTT-698-2025-A",
  "V24-VN-BTTTT-699-2025-A",
  "V24-VN-BTTTT-700-2025-A",
  "V24-VN-BTTTT-701-2025-Q1-A",
  "V24-VN-BTTTT-704-2025-A",
  "V24-VN-BTTTT-705-2025-A",
  "V24-VN-BTTTT-709-2025-Q6-A",
  "V24-VN-BVHTTDL-1284-2026-A",
  "V24-VN-BVHTTDL-3835-2025-A",
  "V24-VN-BVHTTDL-3838-2025-A",
  "V24-VN-BVHTTDL-3841-2025-A",
  "V24-VN-BVHTTDL-3874-2025-A",
  "V24-VN-BVHTTDL-4972-2026-Q5-A",
  "V24-VN-BVHTTDL-4976-2026-Q2-A",
  "V24-VN-BVHTTDL-6900-2025-A",
  "V24-VN-BVHTTDL-6903-2025-A",
  "V24-VN-BVHTTDL-880-2025-A",
  "V24-VN-NA-102861-MTT-Q",
  "V24-VN-NA-102861-MTT-A",
  "V24-VN-NA-102871-NPT-Q",
  "V24-VN-NA-102871-NPT-A",
  "V24-VN-NA-102871-PVH-Q",
  "V24-VN-NA-102871-PVH-A",
  "V24-VN-NA-102871-SIMA-Q",
  "V24-VN-NA-102871-SIMA-A",
  "V24-JP-COMMITTEE-122104601X01120260526-117-118-Q",
  "V24-JP-COMMITTEE-122104601X01120260526-117-118-A",
  "V24-JP-COMMITTEE-122104601X01120260526-119-120-Q",
  "V24-JP-COMMITTEE-122104601X01120260526-119-120-A",
  "V24-JP-COMMITTEE-122104601X01120260526-71-72-Q",
  "V24-JP-COMMITTEE-122104601X01120260526-71-72-A",
  "V24-JP-COMMITTEE-122104601X01120260526-73-74-Q",
  "V24-JP-COMMITTEE-122104601X01120260526-73-74-A",
  "V24-JP-COMMITTEE-122114601X00820260519-103-104-Q",
  "V24-JP-COMMITTEE-122114601X00820260519-103-104-A",
  "V24-JP-COMMITTEE-122114601X00820260519-105-106-Q",
  "V24-JP-COMMITTEE-122114601X00820260519-105-106-A",
  "V24-JP-SHUGIIN-000222120260710025-184-185-Q",
  "V24-JP-SHUGIIN-000222120260710025-184-185-A",
  "V24-JP-SHUGIIN-000222120260710025-193-194-Q",
  "V24-JP-SHUGIIN-000222120260710025-193-194-A",
  "V24-JP-SHUGIIN-000222220261023002-163-164-Q",
  "V24-JP-SHUGIIN-000222220261023002-163-164-A",
  "V24-JP-SHUGIIN-000222220261023002-217-218-Q",
  "V24-JP-SHUGIIN-000222220261023002-217-218-A",
  "V24-JP-SHUGIIN-000222220261023002-261-262-Q",
  "V24-JP-SHUGIIN-000222220261023002-261-262-A",
  "V24-JP-SHUGIIN-000222220261023002-58-59-Q",
  "V24-JP-SHUGIIN-000222220261023002-58-59-A",
  "V24-JP-SHUGIIN-000422220261023002-118-119-Q",
  "V24-JP-SHUGIIN-000422220261023002-118-119-A",
  "V24-JP-SHUGIIN-001822220261014003-282-283-Q",
  "V24-JP-SHUGIIN-001822220261014003-282-283-A",
  "V24-JP-SHUGIIN-001822220261014003-284-285-Q",
  "V24-JP-SHUGIIN-001822220261014003-284-285-A",
  "V24-KR-COMMITTEE-N053474-1024-1033-Q",
  "V24-KR-COMMITTEE-N053474-1024-1033-A",
  "V24-KR-COMMITTEE-N053474-1034-1045-Q",
  "V24-KR-COMMITTEE-N053474-1034-1045-A",
  "V24-KR-COMMITTEE-N053483-1000-1007-Q",
  "V24-KR-COMMITTEE-N053483-1000-1007-A",
  "V24-KR-COMMITTEE-N053483-14-15-Q",
  "V24-KR-COMMITTEE-N053483-326-329-Q",
  "V24-KR-COMMITTEE-N053483-326-329-A",
  "V24-KR-COMMITTEE-N053491-1252-1254-Q",
  "V24-KR-COMMITTEE-N053491-1252-1254-A",
  "V24-KR-COMMITTEE-N053491-220-223-Q",
  "V24-KR-COMMITTEE-N053491-220-223-A",
  "V24-KR-COMMITTEE-N053491-24-33-Q",
  "V24-KR-COMMITTEE-N053491-24-33-A",
  "V24-KR-COMMITTEE-N053491-366-373-Q",
  "V24-KR-COMMITTEE-N053491-366-373-A",
  "V24-KR-COMMITTEE-N053491-475-488-Q",
  "V24-KR-COMMITTEE-N053491-475-488-A",
  "V24-KR-COMMITTEE-N053491-898-904-Q",
  "V24-KR-COMMITTEE-N053491-898-904-A",
  "V24-KR-COMMITTEE-N053662-193-194-S",
  "V24-KR-COMMITTEE-N053879-1222-1227-Q",
  "V24-KR-COMMITTEE-N053879-1222-1227-S",
  "V24-KR-COMMITTEE-N053879-1708-1709-Q",
  "V24-KR-COMMITTEE-N053879-1708-1709-S",
  "V24-KR-COMMITTEE-N054507-76-83-Q",
  "V24-KR-COMMITTEE-N054507-76-83-A",
  "V24-KR-COMMITTEE-054774-114-121-Q",
  "V24-KR-COMMITTEE-054774-114-121-A",
  "V24-KR-COMMITTEE-054774-240-253-Q",
  "V24-KR-COMMITTEE-054774-240-253-A",
  "V24-KR-COMMITTEE-054774-38-47-Q",
  "V24-KR-COMMITTEE-054774-38-47-A",
  "V24-KR-COMMITTEE-054774-60-63-Q",
  "V24-KR-COMMITTEE-054774-60-63-A",
  "V24-KR-COMMITTEE-054799-837-852-Q",
  "V24-KR-COMMITTEE-054799-837-852-A",
  "V24-KR-COMMITTEE-054828-1398-1412-Q",
  "V24-KR-COMMITTEE-054828-1398-1412-A",
  "V24-KR-COMMITTEE-N052913-1745-1762-Q",
  "V24-KR-COMMITTEE-N052913-1745-1762-S",
  "V24-KR-COMMITTEE-N053139-1494-1505-Q",
  "V24-KR-COMMITTEE-N053139-1494-1505-S",
  "V24-KR-COMMITTEE-N053139-503-508,1067-Q",
  "V24-KR-COMMITTEE-N053139-503-508,1067-S",
  "V24-KR-COMMITTEE-N053215-1266-1269-Q",
  "V24-KR-COMMITTEE-N053215-1266-1269-A",
  "V24-KR-COMMITTEE-N053237-50-54-S",
  "V24-KR-COMMITTEE-N053408-28-33-Q",
  "V24-KR-COMMITTEE-N053408-28-33-A",
  "V24-KR-COMMITTEE-N053684-11-18-Q",
  "V24-KR-COMMITTEE-N053684-11-18-A",
  "V24-KR-COMMITTEE-N053684-44-47-Q",
  "V24-KR-COMMITTEE-N053684-44-47-A",
  "V24-KR-COMMITTEE-N053879-1237-1246-Q",
  "V24-KR-COMMITTEE-N053879-1237-1246-S",
  "V24-KR-COMMITTEE-N053879-318-323-Q",
  "V24-KR-COMMITTEE-N053879-318-323-S",
  "V24-KR-COMMITTEE-N053879-765-773-Q",
  "V24-KR-COMMITTEE-N053879-765-773-S",
  "V24-KR-COMMITTEE-N053905-200-205-Q",
  "V24-KR-COMMITTEE-N053905-200-205-A",
  "V24-KR-COMMITTEE-N053952-255-264-Q",
  "V24-KR-COMMITTEE-N053952-255-264-A",
  "V24-KR-COMMITTEE-N053971-384-391-Q",
  "V24-KR-COMMITTEE-N053971-384-391-A",
  "V24-KR-COMMITTEE-N053997-17-20-S",
  "V24-KR-COMMITTEE-N054019-243-246-Q",
  "V24-KR-COMMITTEE-N054019-243-246-A",
  "V24-KR-COMMITTEE-N054073-1581-1586-Q",
  "V24-KR-COMMITTEE-N054073-1581-1586-S",
  "V24-KR-COMMITTEE-N054286-921-928-Q",
  "V24-KR-COMMITTEE-N054286-921-928-S",
  "V24-KR-COMMITTEE-N054355-26-S",
  "V24-KR-COMMITTEE-N054413-1138-1145-Q",
  "V24-KR-COMMITTEE-N054413-1138-1145-A",
  "V24-KR-COMMITTEE-N054594-1462-1471-Q",
  "V24-KR-COMMITTEE-N054594-1462-1471-A",
  "V24-KR-COMMITTEE-N054602-134-137-Q",
  "V24-KR-COMMITTEE-N054602-134-137-A",
  "V24-KR-COMMITTEE-N054602-218-224-Q",
  "V24-KR-COMMITTEE-N054602-218-224-A",
  "V24-KR-COMMITTEE-N054602-226-233-Q",
  "V24-KR-COMMITTEE-N054602-226-233-A",
  "V24-KR-COMMITTEE-N054660-1058-1075-Q",
  "V24-KR-COMMITTEE-N054660-1058-1075-A",
  "V24-KR-COMMITTEE-N054660-1294-1313-Q",
  "V24-KR-COMMITTEE-N054660-1294-1313-A",
  "V24-KR-COMMITTEE-N054660-299-302-Q",
  "V24-KR-COMMITTEE-N054660-299-302-A",
  "V24-KR-COMMITTEE-N054660-304-311-Q",
  "V24-KR-COMMITTEE-N054660-304-311-A",
  "V24-KR-COMMITTEE-N054680-104-121-Q",
  "V24-KR-COMMITTEE-N054680-104-121-A",
  "V24-KR-COMMITTEE-N054680-467-472-Q",
  "V24-KR-COMMITTEE-N054680-467-472-S",
  "V24-KR-COMMITTEE-N054706-1551-1556-Q",
  "V24-KR-COMMITTEE-N054706-1551-1556-A",
  "V24-KR-COMMITTEE-N054706-1673-1677-S",
  "V24-KR-COMMITTEE-N054706-531-536-Q",
  "V24-KR-COMMITTEE-N054706-531-536-A",
  "V24-KR-COMMITTEE-N054706-861-865-Q",
  "V24-KR-COMMITTEE-N054706-861-865-A",
  "V24-KR-COMMITTEE-N054706-990-993-Q",
  "V24-KR-COMMITTEE-N054706-990-993-S",
  "V24-KR-COMMITTEE-N054706-994-997-Q",
  "V24-KR-COMMITTEE-N054706-994-997-A",
  "V24-KR-PL-054744-14-17-Q",
  "V24-KR-PL-054744-14-17-A",
  "V24-KR-PL-N053371-482-483-Q",
  "V24-KR-PL-N053371-482-483-A",
  "V24-IN-LS-18-4-STARRED-279-Q",
  "V24-IN-LS-18-4-STARRED-279-A",
  "V24-IN-LS-18-4-UNSTARRED-2274-Q",
  "V24-IN-LS-18-4-UNSTARRED-2274-A",
  "V24-IN-LS-18-4-UNSTARRED-2944-Q",
  "V24-IN-LS-18-4-UNSTARRED-2944-A",
  "V24-IN-LS-18-4-UNSTARRED-3048-Q",
  "V24-IN-LS-18-4-UNSTARRED-3048-A",
  "V24-IN-LS-18-4-UNSTARRED-3091-Q",
  "V24-IN-LS-18-4-UNSTARRED-3091-A",
  "V24-IN-LS-18-4-UNSTARRED-3097-Q",
  "V24-IN-LS-18-4-UNSTARRED-3097-A",
  "V24-IN-LS-18-4-UNSTARRED-3130-Q",
  "V24-IN-LS-18-4-UNSTARRED-3130-A",
  "V24-IN-LS-18-4-UNSTARRED-5157-Q",
  "V24-IN-LS-18-4-UNSTARRED-5157-A",
  "V24-IN-LS-18-4-UNSTARRED-5200-Q",
  "V24-IN-LS-18-4-UNSTARRED-5200-A",
  "V24-IN-LS-18-5-UNSTARRED-1824-Q",
  "V24-IN-LS-18-5-UNSTARRED-1824-A",
  "V24-IN-LS-18-5-UNSTARRED-4005-Q",
  "V24-IN-LS-18-5-UNSTARRED-4005-A",
  "V24-IN-LS-18-6-UNSTARRED-556-Q",
  "V24-IN-LS-18-6-UNSTARRED-556-A",
  "V24-IN-LS-18-7-UNSTARRED-4877-Q",
  "V24-IN-LS-18-7-UNSTARRED-4877-A",
  "V24-IN-LS-18-7-UNSTARRED-4902-Q",
  "V24-IN-LS-18-7-UNSTARRED-4902-A",
  "V24-IN-LS-18-7-UNSTARRED-5348-Q",
  "V24-IN-LS-18-7-UNSTARRED-5348-A",
  "V24-IN-LS-18-7-UNSTARRED-6139-Q",
  "V24-IN-LS-18-7-UNSTARRED-6139-A",
  "V24-IN-LS-18-7-UNSTARRED-888-Q",
  "V24-IN-LS-18-7-UNSTARRED-888-A",
  "V24-IN-LS-18-8-UNSTARRED-1645-Q",
  "V24-IN-LS-18-8-UNSTARRED-1645-A",
  "V24-IN-LS-18-8-UNSTARRED-1669-Q",
  "V24-IN-LS-18-8-UNSTARRED-1669-A",
  "V24-IN-LS-18-8-UNSTARRED-1725-Q",
  "V24-IN-LS-18-8-UNSTARRED-1725-A",
  "V24-IN-LS-18-8-UNSTARRED-1764-Q",
  "V24-IN-LS-18-8-UNSTARRED-1764-A",
  "V24-IN-LS-18-8-UNSTARRED-2393-Q",
  "V24-IN-LS-18-8-UNSTARRED-2393-A",
  "V24-IN-LS-18-8-UNSTARRED-2907-Q",
  "V24-IN-LS-18-8-UNSTARRED-2907-A",
  "V24-IN-LS-18-8-UNSTARRED-2988-Q",
  "V24-IN-LS-18-8-UNSTARRED-2988-A",
  "V24-IN-LS-18-8-UNSTARRED-3970-Q",
  "V24-IN-LS-18-8-UNSTARRED-3970-A",
  "V24-IN-LS-18-8-UNSTARRED-3971-Q",
  "V24-IN-LS-18-8-UNSTARRED-3971-A",
  "V24-IN-LS-18-8-UNSTARRED-603-Q",
  "V24-IN-LS-18-8-UNSTARRED-603-A",
  "V24-IN-LS-18-8-UNSTARRED-680-Q",
  "V24-IN-LS-18-8-UNSTARRED-680-A",
  "V24-IN-LS-18-9-UNSTARRED-1418-Q",
  "V24-IN-LS-18-9-UNSTARRED-1418-A",
  "V24-IN-LS-18-9-UNSTARRED-1436-Q",
  "V24-IN-LS-18-9-UNSTARRED-1436-A",
  "V24-IN-LS-18-9-UNSTARRED-1609-Q",
  "V24-IN-LS-18-9-UNSTARRED-1609-A",
  "V24-IN-LS-ANNEX185-UNSTARRED-1531-Q",
  "V24-IN-LS-ANNEX185-UNSTARRED-1531-A",
  "V24-IN-LS-ANNEX185-UNSTARRED-1578-Q",
  "V24-IN-LS-ANNEX185-UNSTARRED-1578-A",
  "V24-IN-LS-ANNEX186-UNSTARRED-1684-Q",
  "V24-IN-LS-ANNEX186-UNSTARRED-1684-A",
  "V24-IN-LS-ANNEX187-UNSTARRED-1881-Q",
  "V24-IN-LS-ANNEX187-UNSTARRED-1881-A",
  "V24-IN-LS-ANNEX187-UNSTARRED-5904-Q",
  "V24-IN-LS-ANNEX187-UNSTARRED-5904-A",
  "V24-IN-LS-ANNEX188-UNSTARRED-1776-Q",
  "V24-IN-LS-ANNEX188-UNSTARRED-1776-A",
  "V24-IN-RS-272-329741-Q",
  "V24-IN-RS-272-329741-A",
  "V24-IN-RS-272-329879-Q",
  "V24-IN-RS-272-329879-A",
  "V24-IN-RS-ANNEX269-UNSTARRED-2295-Q",
  "V24-IN-RS-ANNEX269-UNSTARRED-2295-A",
  "V24-IN-RS-ANNEX270-UNSTARRED-3636-Q",
  "V24-IN-RS-ANNEX270-UNSTARRED-3636-A",
  "V24-IN-LS-18-9-UNSTARRED-960-Q",
  "V24-IN-LS-18-9-UNSTARRED-960-A",
  "V24-IN-RS-267-312278-Q",
  "V24-IN-RS-267-312278-A",
  "V24-IN-RS-267-312359-Q",
  "V24-IN-RS-267-312359-A",
  "V24-IN-RS-267-313215-Q",
  "V24-IN-RS-267-313215-A",
  "V24-IN-RS-267-313903-Q",
  "V24-IN-RS-267-313903-A",
  "V24-IN-RS-268-316521-Q",
  "V24-IN-RS-268-316521-A",
  "V24-IN-RS-270-320853-Q",
  "V24-IN-RS-270-320853-A",
  "V24-IN-RS-271-326137-Q",
  "V24-IN-RS-271-326137-A",
  "V24-IN-RS-271-326155-Q",
  "V24-IN-RS-271-326155-A",
  "V24-IN-RS-271-326987-Q",
  "V24-IN-RS-271-326987-A",
  "V24-IN-RS-271-327607-Q",
  "V24-IN-RS-271-327607-A",
  "V24-IN-RS-271-328482-Q",
  "V24-IN-RS-271-328482-A",
  "V24X-JP:House of Councillors:217:66-Q",
  "V24X-JP:House of Councillors:217:66-A",
  "V24X-JP:House of Councillors:219:61-Q",
  "V24X-JP:House of Councillors:219:61-A",
  "V24X-JP:House of Representatives:217:109-Q",
  "V24X-JP:House of Representatives:217:109-A",
  "V24X-JP:House of Representatives:217:209-Q",
  "V24X-JP:House of Representatives:217:209-A",
  "V24X-JP:House of Representatives:217:31-Q",
  "V24X-JP:House of Representatives:217:31-A",
  "V24X-JP:House of Representatives:217:84-Q",
  "V24X-JP:House of Representatives:217:84-A",
  "V24X-JP:House of Representatives:219:155-Q",
  "V24X-JP:House of Representatives:219:155-A",
  "V24X-JP:House of Representatives:219:201-Q",
  "V24X-JP:House of Representatives:219:201-A",
  "V24X-VN-NA-20251210-NGUYEN-MANH-HUNG-AI-EXPLANATION-S",
  "V24X-VN-NA-20261030-NGUYEN-VAN-HUY-CHILD-S",
  "V24X-VN-NA-20261031-HOANG-MINH-SON-CHILD-S",
  "V24X-VN-BKHCN-1285-2026-A",
  "V24-AU-AU-DITRDCA-SQ25-000095-Q",
  "V24-AU-AU-DITRDCA-SQ25-000095-A",
  "V24-AU-AU-DITRDCA-SQ25-000124-Q",
  "V24-AU-AU-DITRDCA-SQ25-000124-A",
  "V24-AU-AU-DITRDCA-SQ25-000130-Q",
  "V24-AU-AU-DITRDCA-SQ25-000130-A",
  "V24-AU-AU-DITRDCA-SQ25-000311-Q",
  "V24-AU-AU-DITRDCA-SQ25-000311-A",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp108-turn2156-Q",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp108-turn2156-A",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp112-turn2218-Q",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp112-turn2218-A",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp112-turn2220-Q",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp112-turn2220-A",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp112-turn2223-Q",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp112-turn2223-A",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp112-turn2225-Q",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp112-turn2225-A",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp113-turn2227-Q",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp113-turn2227-A",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp115-turn2256-Q",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp115-turn2256-A",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp115-turn2258-Q",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp115-turn2258-A",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp116-turn2276-Q",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp116-turn2276-A",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp18-turn241-Q",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp18-turn241-A",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp27-turn457-Q",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp27-turn457-A",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp27-turn475-Q",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp27-turn475-A",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp28-turn479-Q",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp28-turn479-A",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp29-turn503-Q",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp29-turn503-A",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp36-turn693-Q",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp36-turn693-A",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp37-turn709-Q",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp37-turn709-A",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp37-turn715-Q",
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp37-turn715-A",
  "V24-AU-AU-EC-DDC-2026-11-10-2-141-INMANGRANT-A",
  "V24-AU-AU-EC-DDC-2026-11-10-2-142-FLEMING-A",
  "V24-AU-AU-EC-DDC-2026-11-10-2-144-HYLES-A",
  "V24-AU-AU-EC-DDC-2026-11-10-2-170-INMANGRANT-A",
  "V24-AU-AU-EC-DDC-2026-11-10-2-47-CHAPPLE-A",
  "V24-AU-AU-EC-DDC-2026-11-10-2-48-HYLES-A",
  "V24-AU-AU-EC-DDC-2026-11-10-2-63-INMANGRANT-A",
  "V24-AU-AU-EC-DDC-2026-11-10-2-78-HYLES-A",
  "V24-AU-AU-PMC-SQ25-000130-Q",
  "V24-AU-AU-PMC-SQ25-000130-A",
  "V24-ID-ID-DPR-20250122-SABAR-A",
  "V24-ID-ID-DPR-20250204-MEUTYA-A",
  "V24-ID-ID-DPR-20251208-ANDINA-Q",
  "V24-ID-ID-DPR-20251208-JUNICO-Q",
  "V24-ID-ID-DPR-20260204-SABAR-PSE-A",
  "V24-ID-ID-DPR-20260204-SABAR-SAMAN-A",
  "V24-ID-ID-DPR-20260518-MEUTYA-A",
  "V24-ID-ID-DPR-20260526-ABRAHAM-AI-Q",
  "V24-ID-ID-DPR-20260714-DAVE-PLENO-Q",
  "V24-ID-ID-DPR-20260824-BANE-ABRAHAM-Q",
  "V24-ID-ID-DPR-20260824-BANE-ABRAHAM-A",
  "V24-ID-ID-DPR-20260831-TIFATUL-Q",
  "V24-ID-ID-DPR-20260901-AGUNG-Q",
  "V24-ID-ID-DPR-20260916-CINDY-KOMDIGI-Q",
  "V24-ID-ID-DPR-20261130-DINI-PPPA-Q",
  "V24-ID-ID-DPR-20261201-ATALIA-BALEG-Q",
  "V24-ID-ID-DPR-20261208-ATALIA-GOLKAR-Q",
  "V24-ID-ID-DPR-20261208-GUNTUR-DEMOCRAT-Q",
  "V24-ID-ID-DPR-20261208-HINDUN-PKB-Q",
  "V24-ID-ID-DPR-20261208-MELATI-GERINDRA-Q",
  "V24-ID-ID-DPR-20261208-RENI-PKS-Q",
  "V24-ID-ID-DPR-20261208-SELLY-PDIP-Q",
  "V24-ID-ID-DPR-20261209-BUDI-Q",
  "V24-PH-PH-POS-f26d1269c5775080ff08-Q",
  "V24-PH-PH-CA-2026-12-09-AI-workplace-REVILLA-TOLENTINO-Q",
  "V24-PH-PH-CA-2026-12-09-AI-workplace-REVILLA-TOLENTINO-A",
  "V24-PH-PH-CDB-2026-05-26-108-1-Q",
  "V24-PH-PH-CDB-2026-05-26-108-1-A",
  "V24-PH-PH-CDB-2026-05-26-108-2-A",
  "V24-PH-PH-CDB-2026-05-26-108-3-Q",
  "V24-PH-PH-CDB-2026-05-26-108-3-A",
  "V24-PH-PH-CDB-2026-06-03-112-Aguda-Q",
  "V24-PH-PH-House-2026-02-10-OSAEC-SUAN-Q",
  "V24-PH-PH-House-2026-02-10-OSAEC-SUANSING-Q",
  "V24-PH-PH-Senate-2026-04-14-ROBLOX-DESIDERIO-A",
  "V24-PH-PH-Senate-2026-04-14-ROBLOX-HONTIVEROS-Q",
  "V24-PH-PH-Senate-2026-04-14-ROBLOX-IMEE-Q",
  "V24-PH-PH-Senate-2026-04-14-ROBLOX-PARAISO-A",
  "V24-PH-PH-Senate-2026-09-10-FINANCE-REMULLA-A",
  "V24-PH-PH-Senate-20C-SBN2426-2026-09-08-Gatchalian-S23-Q",
  "V24-PH-PH-Senate-20C-SBN2426-2026-09-08-Gatchalian-S23-A",
  "V24-TH-TH-HOR-20261126-KARUNPON-Q",
  "V24-TH-TH-HOR-20261126-KARUNPON-A",
  "V24-TH-TH-SEN-121-20250721-Q",
  "V24-TH-TH-SEN-20250115-SUTHON-Q",
  "V24-TH-TH-SEN-20250115-SUTHON-A",
  "V24-TH-TH-SEN-20260608-WUTTIPONG-Q",
  "V24-TH-TH-SEN-20260608-WUTTIPONG-A",
  "V24-TH-TH-SEN-20261116-SUTHON-CREATOR-Q",
  "V24-TH-TH-SEN-20261116-SUTHON-CREATOR-A",
  "V24-LA-LA-NA-20260911-TUMMALI-Q",
  "V24-LA-LA-NA-20261020-SANTISOUK-A",
  "V24-KH-KH-NA-20260610-C6-Q",
  "V24-PK-NA-2025-09-29-Q4-Q",
  "V24-PK-NA-2025-09-29-Q4-A",
  "V24-PK-NA-2026-01-16-Q98-Q",
  "V24-PK-NA-2026-01-16-Q98-A",
  "V24-PK-NA-2026-01-22-Q122-Q",
  "V24-PK-NA-2026-01-22-Q122-A",
  "V24-PK-NA-2026-05-14-Q62-Q",
  "V24-PK-NA-2026-05-14-Q62-A",
  "V24-PK-NA-2026-12-09-Q67-Q",
  "V24-PK-NA-2026-12-09-Q67-A",
  "V24-PK-NA-2026-12-17-Q198-Q",
  "V24-PK-NA-2026-12-17-Q198-A",
  "V24-PK-NA-COMMITTEE-7048-A",
  "V24-PK-NA-COMMITTEE-7505-A",
  "V24-PK-NA-COMMITTEE-7606-Q",
  "V24-SA-SHURA-9-2-44-HEALTH-DIGITAL-MISINFORMATION-Q",
  "V24-AE-FNC-18-3-9-CHILD-DIGITAL-SAFETY-STUDY-A",
  "V24-TR-7-31007-Q",
  "V24-TR-7-31007-A",
  "V24-TR-7-34803-Q",
  "V24-TR-7-34803-A",
  "V24-TR-7-40040-Q",
  "V24-TR-7-40040-A",
  "V24-TR-7-52124-Q",
  "V24-TR-7-52124-A",
  "V24-TR-7-54909-Q",
  "V24-TR-TR-COMMITTEE-5432-P11-12-Q",
  "V24-TR-TR-COMMITTEE-5432-P7-11-Q",
  "V24-TR-TR-PLENARY-115-20260724-ART28-MOTION-Q",
  "V24-TR-TR-PLENARY-115-20260724-P1416-1428-Q",
  "V24-TR-TR-PLENARY-115-20260724-P394-404-Q",
  "V24-TR-TR-PLENARY-115-20260724-P420-425-Q",
  "V24-TR-TR-PLENARY-115-20260724-P434-445-Q",
  "V24-TR-TR-PLENARY-115-20260724-P470-475-Q",
  "V24-TR-TR-PLENARY-84-20260421-ART22-EDEVLET-MOTION-Q",
  "V24-TR-TR-PLENARY-84-20260421-ART23-GAMING-MOTION-Q",
  "V24-TR-TR-PLENARY-84-20260421-P2070-2076-Q",
  "V24-TR-TR-PLENARY-84-20260421-P2079-2086-Q",
  "V24-TR-TR-PLENARY-84-20260421-P2237-2247-Q",
  "V24-TR-TR-PLENARY-84-20260421-P2312-2332-Q",
  "V24-TR-TR-PLENARY-84-20260421-P545-552-Q",
  "V24-TR-TR-PLENARY-84-20260421-P635-638-Q",
  "V24-TR-TR-PLENARY-84-20260421-P900-904-Q",
  "V24-US-CHRG-119shrg61324-Padilla-Balkam-Q1-Q",
  "V24-US-CHRG-119shrg61324-Padilla-Balkam-Q1-A",
  "V24-US-CHRG-119shrg61324-Padilla-Goldberg-Q1-A",
  "V24-US-CHRG-119shrg61324-Padilla-Guffey-Q1-A",
  "V24-US-CHRG-119shrg61324-Padilla-Pizzuro-Q1-A",
  "V24-US-CHRG-119shrg61837-Welch-DeLaune-Q1-Q",
  "V24-US-CHRG-119shrg61837-Welch-DeLaune-Q1-A",
  "V24-US-CHRG-119shrg62739-John-Hickenlooper-Q1-Q",
  "V24-US-CHRG-119shrg62739-John-Hickenlooper-Q1-A",
  "V24-US-CHRG-119shrg62739-John-Thune-Q1-Q",
  "V24-US-CHRG-119shrg62739-John-Thune-Q1-A",
  "V24-US-CHRG-119shrg62739-Maria-Cantwell-Q4-Q",
  "V24-US-CHRG-119shrg62739-Maria-Cantwell-Q4-A",
  "V24-US-CHRG-119shrg62739-Tammy-Baldwin-Q1-Q",
  "V24-US-CHRG-119shrg62739-Tammy-Baldwin-Q1-A",
  "V24-US-CHRG-119shrg63603-Cantwell-Anna-M-Gomez-AI-preemption-1-Q",
  "V24-US-CHRG-119shrg63603-Cantwell-Anna-M-Gomez-AI-preemption-1-A",
  "V24-US-CHRG-119shrg63603-Cantwell-Hon-Brendan-Carr-AI-preemption-1-A",
  "V24-US-CHRG-119shrg63603-Cantwell-Olivia-Trusty-AI-preemption-1-A",
  "V24-CA-45-1-Q-155-Q",
  "V24-CA-45-1-Q-155-A",
  "V24-CA-45-1-Q-156-Q",
  "V24-CA-45-1-Q-156-A",
  "V24-CA-45-1-Q-336-Q",
  "V24-CA-45-1-Q-336-A",
  "V24-CA-45-1-Q-352-Q",
  "V24-CA-45-1-Q-352-A",
  "V24-CA-45-1-Q-373-Q",
  "V24-CA-45-1-Q-373-A",
  "V24-CA-45-1-Q-516-Q",
  "V24-CA-45-1-Q-516-A",
  "V24-CA-45-1-Q-594-Q",
  "V24-CA-45-1-Q-594-A",
  "V24-CA-45-1-Q-762-Q",
  "V24-CA-45-1-Q-762-A",
  "V24-CA-45-1-SRSR-22-13326661-Q",
  "V24-CA-45-1-SRSR-22-13326661-A",
  "V24-CA-45-1-SRSR-22-13328120-Q",
  "V24-CA-45-1-SRSR-22-13328120-A",
  "V24-CA-45-1-Q-893-Q",
  "V24-CA-45-1-Q-893-A",
  "V24-CA-45-1-Q-935-Q",
  "V24-CA-45-1-Q-935-A",
  "V24-CA-45-1-Q-936-Q",
  "V24-CA-45-1-Q-936-A",
  "V24-CA-45-1-Q-937-Q",
  "V24-CA-45-1-Q-937-A",
  "V24-CA-45-1-Q-995-Q",
  "V24-CA-45-1-Q-995-A",
  "V24-CA-45-1-Q-1026-Q",
  "V24-CA-45-1-Q-1026-A",
  "V24-CA-45-1-Q-1434-Q",
  "V24-CA-45-1-Q-1434-A",
  "V24-CA-45-1-Q-1443-Q",
  "V24-CA-45-1-Q-1443-A",
  "V24-CA-45-1-Q-1567-Q",
  "V24-CA-45-1-Q-1567-A",
  "V24-CA-45-1-Q-1568-Q",
  "V24-CA-45-1-Q-1568-A",
  "V24-CA-45-1-Q-1661-Q",
  "V24-BR-RQS-302-2025-Q",
  "V24-BR-RQS-303-2025-Q",
  "V24-BR-BR-ESCRIBA-79360-4878732-S",
  "V24-BR-BR-ESCRIBA-79360-4878793-S",
  "V24-BR-BR-ESCRIBA-79360-4878911-Q",
  "V24-BR-BR-ESCRIBA-79360-4878913-A",
  "V24-BR-BR-ESCRIBA-79471-4661145-S",
  "V24-BR-BR-ESCRIBA-79471-4661161-S",
  "V24-BR-BR-ESCRIBA-79471-4661189-QA-Q",
  "V24-BR-BR-ESCRIBA-79471-4661189-QA-A",
  "V24-BR-RIC-6624-2025-Q",
  "V24-BR-RIC-6624-2025-A",
  "V24-BR-BR-ESCRIBA-79840-5614747-S",
  "V24-BR-BR-ESCRIBA-80444-4773516-S",
  "V24-BR-BR-ESCRIBA-80444-4773527-S",
  "V24-BR-BR-ESCRIBA-80444-4773534-S",
  "V24-BR-RIC-135-2026-Q",
  "V24-BR-RIC-135-2026-A",
  "V24-BR-RIC-164-2026-Q",
  "V24-BR-RIC-164-2026-A",
  "V24-BR-RIC-719-2026-Q",
  "V24-BR-RIC-719-2026-A",
  "V24-BR-BR-ESCRIBA-81626-5040827-S",
  "V24-BR-RIC-954-2026-Q",
  "V24-BR-RIC-954-2026-A",
  "V24-BR-RIC-1275-2026-Q",
  "V24-BR-RIC-1275-2026-A",
  "V24-BR-RIC-1276-2026-Q",
  "V24-BR-RIC-1276-2026-A",
  "V24-BR-RIC-1277-2026-Q",
  "V24-BR-RIC-1277-2026-A",
  "V24-BR-RIC-1531-2026-Q",
  "V24-BR-RIC-1531-2026-A",
  "V24-BR-RIC-1537-2026-Q",
  "V24-BR-RIC-1537-2026-A",
  "V24-BR-RIC-2101-2026-Q",
  "V24-BR-BR-ESCRIBA-82472-5207191-S",
  "V24-BR-BR-ESCRIBA-82472-5207207-S",
  "V24-BR-BR-ESCRIBA-82472-5207226-S",
  "V24-BR-RIC-2407-2026-Q",
  "V24-BR-RIC-2407-2026-A",
  "V24-BR-RIC-2454-2026-Q",
  "V24-BR-RIC-2454-2026-A",
  "V24-BR-RIC-2469-2026-Q",
  "V24-BR-RIC-2469-2026-A",
  "V24-BR-RIC-2515-2026-Q",
  "V24-BR-RIC-2515-2026-A",
  "V24-BR-RIC-2639-2026-Q",
  "V24-BR-RIC-2640-2026-Q",
  "V24-BR-RIC-2640-2026-A",
  "V24-BR-RQS-696-2026-Q",
  "V24-BR-RIC-2747-2026-Q",
  "V24-BR-RIC-2949-2026-Q",
  "V24-BR-RIC-2958-2026-Q",
  "V24-BR-RIC-2969-2026-Q",
  "V24-BR-RIC-3103-2026-Q",
  "V24-BR-BR-ESCRIBA-85521-5638716-S",
  "V24-BR-RIC-3201-2026-Q",
  "V24-BR-RIC-3214-2026-Q",
  "V24-BR-RIC-3330-2026-Q",
  "V24-MX-SIL-5116573-followup-5118184-A",
  "V24-MX-SIL-session-5174690-agenda-41-312-A"
]) {
  const e=byID.get(id)!; assert.ok(e); assert.ok(!weekly(e)); assert.ok(politics[id] && wordCount(politics[id].text)<=50);
  assert.equal(e.origin.startsWith("Historical review"),true);
}
for (const [answer,questions] of Object.entries({
  "V24-EU-E-000181-2025-A": [
    "V24-EU-E-000181-2025-Q"
  ],
  "V24-EU-P-000304-2025-A": [
    "V24-EU-P-000304-2025-Q"
  ],
  "V24-EU-E-000563-2025-A": [
    "V24-EU-E-000563-2025-Q"
  ],
  "V24-EU-E-000900-2025-A": [
    "V24-EU-E-000900-2025-Q"
  ],
  "V24-EU-E-001056-2025-A": [
    "V24-EU-E-001056-2025-Q"
  ],
  "V24-EU-E-001136-2025-A": [
    "V24-EU-E-001136-2025-Q"
  ],
  "V24-EU-E-001217-2025-A": [
    "V24-EU-E-001217-2025-Q"
  ],
  "V24-EU-E-001411-2025-A": [
    "V24-EU-E-001411-2025-Q"
  ],
  "V24-EU-E-001624-2025-A": [
    "V24-EU-E-001624-2025-Q"
  ],
  "V24-EU-E-001742-2025-A": [
    "V24-EU-E-001742-2025-Q"
  ],
  "V24-EU-E-002044-2025-A": [
    "V24-EU-E-002044-2025-Q"
  ],
  "V24-EU-E-002670-2025-A": [
    "V24-EU-E-002670-2025-Q"
  ],
  "V24-EU-E-002732-2025-A": [
    "V24-EU-E-002732-2025-Q"
  ],
  "V24-EU-E-002956-2025-A": [
    "V24-EU-E-002956-2025-Q"
  ],
  "V24-EU-E-003235-2025-A": [
    "V24-EU-E-003235-2025-Q"
  ],
  "V24-EU-E-003320-2025-A": [
    "V24-EU-E-003320-2025-Q"
  ],
  "V24-EU-E-003331-2025-A": [
    "V24-EU-E-003331-2025-Q"
  ],
  "V24-EU-E-003674-2025-A": [
    "V24-EU-E-003674-2025-Q"
  ],
  "V24-EU-P-004389-2025-A": [
    "V24-EU-P-004389-2025-Q"
  ],
  "V24-EU-E-004520-2025-A": [
    "V24-EU-E-004520-2025-Q"
  ],
  "V24-EU-E-004541-2025-A": [
    "V24-EU-E-004541-2025-Q"
  ],
  "V24-EU-E-004713-2025-A": [
    "V24-EU-E-004713-2025-Q"
  ],
  "V24-EU-E-000056-2026-A": [
    "V24-EU-E-000056-2026-Q"
  ],
  "V24-EU-E-000099-2026-A": [
    "V24-EU-E-000099-2026-Q"
  ],
  "V24-EU-P-000088-2026-A": [
    "V24-EU-P-000088-2026-Q"
  ],
  "V24-EU-E-000117-2026-A": [
    "V24-EU-E-000117-2026-Q"
  ],
  "V24-EU-E-000202-2026-A": [
    "V24-EU-E-000202-2026-Q"
  ],
  "V24-EU-E-000536-2026-A": [
    "V24-EU-E-000536-2026-Q"
  ],
  "V24-EU-E-000566-2026-A": [
    "V24-EU-E-000566-2026-Q"
  ],
  "V24-EU-E-001173-2026-A": [
    "V24-EU-E-001173-2026-Q"
  ],
  "V24-EU-E-001582-2026-A": [
    "V24-EU-E-001582-2026-Q"
  ],
  "V24-EU-E-001583-2026-A": [
    "V24-EU-E-001583-2026-Q"
  ],
  "V24-EU-E-001619-2026-A": [
    "V24-EU-E-001619-2026-Q"
  ],
  "V24-EU-E-001659-2026-A": [
    "V24-EU-E-001659-2026-Q"
  ],
  "V24-EU-E-001716-2026-A": [
    "V24-EU-E-001716-2026-Q"
  ],
  "V24-EU-E-001771-2026-A": [
    "V24-EU-E-001771-2026-Q"
  ],
  "V24-EU-E-002116-2026-A": [
    "V24-EU-E-002116-2026-Q"
  ],
  "V24-EU-E-002217-2026-A": [
    "V24-EU-E-002217-2026-Q"
  ],
  "V24-EU-E-002680-2026-A": [
    "V24-EU-E-002680-2026-Q"
  ],
  "V24-EU-E-002828-2026-A": [
    "V24-EU-E-002828-2026-Q"
  ],
  "V24-EU-E-002868-2026-A": [
    "V24-EU-E-002868-2026-Q"
  ],
  "V24-EU-E-002913-2026-A": [
    "V24-EU-E-002913-2026-Q"
  ],
  "V24-EU-E-003010-2026-A": [
    "V24-EU-E-003010-2026-Q"
  ],
  "V24-EU-E-003064-2026-A": [
    "V24-EU-E-003064-2026-Q"
  ],
  "V24-EU-E-003454-2026-A": [
    "V24-EU-E-003454-2026-Q"
  ],
  "V24-EU-E-003539-2026-A": [
    "V24-EU-E-003539-2026-Q"
  ],
  "V24-EU-E-004320-2026-A": [
    "V24-EU-E-004320-2026-Q"
  ],
  "V24-GB-1752631-A": [
    "V24-GB-1752631-Q"
  ],
  "V24-GB-1752657-A": [
    "V24-GB-1752657-Q"
  ],
  "V24-GB-1752813-A": [
    "V24-GB-1752813-Q"
  ],
  "V24-GB-1752818-A": [
    "V24-GB-1752818-Q"
  ],
  "V24-GB-1752821-A": [
    "V24-GB-1752821-Q"
  ],
  "V24-GB-1752834-A": [
    "V24-GB-1752834-Q"
  ],
  "V24-GB-1752837-A": [
    "V24-GB-1752837-Q"
  ],
  "V24-GB-1756449-A": [
    "V24-GB-1756449-Q"
  ],
  "V24-GB-1762642-A": [
    "V24-GB-1762642-Q"
  ],
  "V24-GB-1763126-A": [
    "V24-GB-1763126-Q"
  ],
  "V24-GB-1763634-A": [
    "V24-GB-1763634-Q"
  ],
  "V24-GB-1764194-A": [
    "V24-GB-1764194-Q"
  ],
  "V24-GB-1764812-A": [
    "V24-GB-1764812-Q"
  ],
  "V24-GB-1778534-A": [
    "V24-GB-1778534-Q"
  ],
  "V24-GB-1784369-A": [
    "V24-GB-1784369-Q"
  ],
  "V24-GB-1785461-A": [
    "V24-GB-1785461-Q"
  ],
  "V24-GB-1788650-A": [
    "V24-GB-1788650-Q"
  ],
  "V24-GB-1788652-A": [
    "V24-GB-1788652-Q"
  ],
  "V24-GB-1806979-A": [
    "V24-GB-1806979-Q"
  ],
  "V24-GB-1808004-A": [
    "V24-GB-1808004-Q"
  ],
  "V24-GB-1818199-A": [
    "V24-GB-1818199-Q"
  ],
  "V24-GB-1818448-A": [
    "V24-GB-1818448-Q"
  ],
  "V24-GB-1819019-A": [
    "V24-GB-1819019-Q"
  ],
  "V24-GB-1819021-A": [
    "V24-GB-1819021-Q"
  ],
  "V24-GB-1819023-A": [
    "V24-GB-1819023-Q"
  ],
  "V24-GB-1819387-A": [
    "V24-GB-1819387-Q"
  ],
  "V24-GB-1819388-A": [
    "V24-GB-1819388-Q"
  ],
  "V24-GB-1819390-A": [
    "V24-GB-1819390-Q"
  ],
  "V24-GB-1820242-A": [
    "V24-GB-1820242-Q"
  ],
  "V24-GB-1820243-A": [
    "V24-GB-1820243-Q"
  ],
  "V24-GB-1820245-A": [
    "V24-GB-1820245-Q"
  ],
  "V24-GB-1820606-A": [
    "V24-GB-1820606-Q"
  ],
  "V24-GB-1820784-A": [
    "V24-GB-1820784-Q"
  ],
  "V24-GB-1820845-A": [
    "V24-GB-1820845-Q"
  ],
  "V24-GB-1821015-A": [
    "V24-GB-1821015-Q"
  ],
  "V24-GB-1822275-A": [
    "V24-GB-1822275-Q"
  ],
  "V24-GB-1822313-A": [
    "V24-GB-1822313-Q"
  ],
  "V24-GB-1822371-A": [
    "V24-GB-1822371-Q"
  ],
  "V24-GB-1822372-A": [
    "V24-GB-1822372-Q"
  ],
  "V24-GB-1822373-A": [
    "V24-GB-1822373-Q"
  ],
  "V24-GB-1822374-A": [
    "V24-GB-1822374-Q"
  ],
  "V24-GB-1825183-A": [
    "V24-GB-1825183-Q"
  ],
  "V24-GB-1825506-A": [
    "V24-GB-1825506-Q"
  ],
  "V24-GB-1825647-A": [
    "V24-GB-1825647-Q"
  ],
  "V24-GB-1825648-A": [
    "V24-GB-1825648-Q"
  ],
  "V24-GB-1827152-A": [
    "V24-GB-1827152-Q"
  ],
  "V24-GB-1827164-A": [
    "V24-GB-1827164-Q"
  ],
  "V24-GB-1827746-A": [
    "V24-GB-1827746-Q"
  ],
  "V24-GB-1828330-A": [
    "V24-GB-1828330-Q"
  ],
  "V24-GB-1829004-A": [
    "V24-GB-1829004-Q"
  ],
  "V24-GB-1829158-A": [
    "V24-GB-1829158-Q"
  ],
  "V24-GB-1829258-A": [
    "V24-GB-1829258-Q"
  ],
  "V24-GB-1829259-A": [
    "V24-GB-1829259-Q"
  ],
  "V24-GB-1829260-A": [
    "V24-GB-1829260-Q"
  ],
  "V24-GB-1829261-A": [
    "V24-GB-1829261-Q"
  ],
  "V24-GB-1829281-A": [
    "V24-GB-1829281-Q"
  ],
  "V24-GB-1829634-A": [
    "V24-GB-1829634-Q"
  ],
  "V24-GB-1829668-A": [
    "V24-GB-1829668-Q"
  ],
  "V24-GB-1829967-A": [
    "V24-GB-1829967-Q"
  ],
  "V24-GB-1830091-A": [
    "V24-GB-1830091-Q"
  ],
  "V24-GB-1830138-A": [
    "V24-GB-1830138-Q"
  ],
  "V24-GB-1830181-A": [
    "V24-GB-1830181-Q"
  ],
  "V24-GB-1830898-A": [
    "V24-GB-1830898-Q"
  ],
  "V24-GB-1831011-A": [
    "V24-GB-1831011-Q"
  ],
  "V24-GB-1831775-A": [
    "V24-GB-1831775-Q"
  ],
  "V24-GB-1832459-A": [
    "V24-GB-1832459-Q"
  ],
  "V24-GB-1832562-A": [
    "V24-GB-1832562-Q"
  ],
  "V24-GB-1833165-A": [
    "V24-GB-1833165-Q"
  ],
  "V24-GB-1833204-A": [
    "V24-GB-1833204-Q"
  ],
  "V24-GB-1833205-A": [
    "V24-GB-1833205-Q"
  ],
  "V24-GB-1833207-A": [
    "V24-GB-1833207-Q"
  ],
  "V24-GB-1833750-A": [
    "V24-GB-1833750-Q"
  ],
  "V24-GB-1833756-A": [
    "V24-GB-1833756-Q"
  ],
  "V24-GB-1834083-A": [
    "V24-GB-1834083-Q"
  ],
  "V24-GB-1834084-A": [
    "V24-GB-1834084-Q"
  ],
  "V24-GB-1834086-A": [
    "V24-GB-1834086-Q"
  ],
  "V24-GB-1834457-A": [
    "V24-GB-1834457-Q"
  ],
  "V24-GB-1834458-A": [
    "V24-GB-1834458-Q"
  ],
  "V24-GB-1834459-A": [
    "V24-GB-1834459-Q"
  ],
  "V24-GB-1834460-A": [
    "V24-GB-1834460-Q"
  ],
  "V24-GB-1834554-A": [
    "V24-GB-1834554-Q"
  ],
  "V24-GB-1834556-A": [
    "V24-GB-1834556-Q"
  ],
  "V24-GB-1834557-A": [
    "V24-GB-1834557-Q"
  ],
  "V24-GB-1835316-A": [
    "V24-GB-1835316-Q"
  ],
  "V24-GB-1835412-A": [
    "V24-GB-1835412-Q"
  ],
  "V24-GB-1835819-A": [
    "V24-GB-1835819-Q"
  ],
  "V24-GB-1835951-A": [
    "V24-GB-1835951-Q"
  ],
  "V24-GB-1836502-A": [
    "V24-GB-1836502-Q"
  ],
  "V24-GB-1837581-A": [
    "V24-GB-1837581-Q"
  ],
  "V24-GB-1838800-A": [
    "V24-GB-1838800-Q"
  ],
  "V24-GB-1839199-A": [
    "V24-GB-1839199-Q"
  ],
  "V24-GB-1840047-A": [
    "V24-GB-1840047-Q"
  ],
  "V24-GB-1840072-A": [
    "V24-GB-1840072-Q"
  ],
  "V24-GB-1840073-A": [
    "V24-GB-1840073-Q"
  ],
  "V24-GB-1841211-A": [
    "V24-GB-1841211-Q"
  ],
  "V24-GB-1843324-A": [
    "V24-GB-1843324-Q"
  ],
  "V24-GB-1843712-A": [
    "V24-GB-1843712-Q"
  ],
  "V24-GB-1843853-A": [
    "V24-GB-1843853-Q"
  ],
  "V24-GB-1844156-A": [
    "V24-GB-1844156-Q"
  ],
  "V24-GB-1844158-A": [
    "V24-GB-1844158-Q"
  ],
  "V24-GB-1844666-A": [
    "V24-GB-1844666-Q"
  ],
  "V24-GB-1845891-A": [
    "V24-GB-1845891-Q"
  ],
  "V24-GB-1846321-A": [
    "V24-GB-1846321-Q"
  ],
  "V24-GB-1846513-A": [
    "V24-GB-1846513-Q"
  ],
  "V24-GB-1846515-A": [
    "V24-GB-1846515-Q"
  ],
  "V24-GB-1846516-A": [
    "V24-GB-1846516-Q"
  ],
  "V24-GB-1846518-A": [
    "V24-GB-1846518-Q"
  ],
  "V24-GB-1846586-A": [
    "V24-GB-1846586-Q"
  ],
  "V24-GB-1846691-A": [
    "V24-GB-1846691-Q"
  ],
  "V24-GB-1846692-A": [
    "V24-GB-1846692-Q"
  ],
  "V24-GB-1846693-A": [
    "V24-GB-1846693-Q"
  ],
  "V24-GB-1847189-A": [
    "V24-GB-1847189-Q"
  ],
  "V24-GB-1847714-A": [
    "V24-GB-1847714-Q"
  ],
  "V24-GB-1847895-A": [
    "V24-GB-1847895-Q"
  ],
  "V24-GB-1847995-A": [
    "V24-GB-1847995-Q"
  ],
  "V24-GB-1848321-A": [
    "V24-GB-1848321-Q"
  ],
  "V24-GB-1851405-A": [
    "V24-GB-1851405-Q"
  ],
  "V24-GB-1851406-A": [
    "V24-GB-1851406-Q"
  ],
  "V24-GB-1849715-A": [
    "V24-GB-1849715-Q"
  ],
  "V24-GB-1850120-A": [
    "V24-GB-1850120-Q"
  ],
  "V24-GB-1850391-A": [
    "V24-GB-1850391-Q"
  ],
  "V24-GB-1850435-A": [
    "V24-GB-1850435-Q"
  ],
  "V24-GB-1850438-A": [
    "V24-GB-1850438-Q"
  ],
  "V24-GB-1850439-A": [
    "V24-GB-1850439-Q"
  ],
  "V24-GB-1850447-A": [
    "V24-GB-1850447-Q"
  ],
  "V24-GB-1850994-A": [
    "V24-GB-1850994-Q"
  ],
  "V24-GB-1850995-A": [
    "V24-GB-1850995-Q"
  ],
  "V24-GB-1851336-A": [
    "V24-GB-1851336-Q"
  ],
  "V24-GB-1851987-A": [
    "V24-GB-1851987-Q"
  ],
  "V24-GB-1851998-A": [
    "V24-GB-1851998-Q"
  ],
  "V24-GB-1851999-A": [
    "V24-GB-1851999-Q"
  ],
  "V24-GB-1852000-A": [
    "V24-GB-1852000-Q"
  ],
  "V24-GB-1852001-A": [
    "V24-GB-1852001-Q"
  ],
  "V24-GB-1852054-A": [
    "V24-GB-1852054-Q"
  ],
  "V24-GB-1852379-A": [
    "V24-GB-1852379-Q"
  ],
  "V24-GB-1853054-A": [
    "V24-GB-1853054-Q"
  ],
  "V24-GB-1853055-A": [
    "V24-GB-1853055-Q"
  ],
  "V24-GB-1853248-A": [
    "V24-GB-1853248-Q"
  ],
  "V24-GB-1854152-A": [
    "V24-GB-1854152-Q"
  ],
  "V24-GB-1854428-A": [
    "V24-GB-1854428-Q"
  ],
  "V24-GB-1854517-A": [
    "V24-GB-1854517-Q"
  ],
  "V24-GB-1854819-A": [
    "V24-GB-1854819-Q"
  ],
  "V24-GB-1854820-A": [
    "V24-GB-1854820-Q"
  ],
  "V24-GB-1854864-A": [
    "V24-GB-1854864-Q"
  ],
  "V24-GB-1855007-A": [
    "V24-GB-1855007-Q"
  ],
  "V24-GB-1856118-A": [
    "V24-GB-1856118-Q"
  ],
  "V24-GB-1856223-A": [
    "V24-GB-1856223-Q"
  ],
  "V24-GB-1856227-A": [
    "V24-GB-1856227-Q"
  ],
  "V24-GB-1856549-A": [
    "V24-GB-1856549-Q"
  ],
  "V24-GB-1856556-A": [
    "V24-GB-1856556-Q"
  ],
  "V24-GB-1857111-A": [
    "V24-GB-1857111-Q"
  ],
  "V24-GB-1859123-A": [
    "V24-GB-1859123-Q"
  ],
  "V24-MY-dewan-rakyat-2025-02-24-DEBATE-turn472-A": [
    "V24-MY-dewan-rakyat-2025-02-24-DEBATE-turn472-Q"
  ],
  "V24-MY-dewan-rakyat-2025-02-24-DEBATE-turn490-A": [
    "V24-MY-dewan-rakyat-2025-02-24-DEBATE-turn490-Q"
  ],
  "V24-MY-2025-08-05-DR-Q3-A": [
    "V24-MY-2025-08-05-DR-Q3-Q"
  ],
  "V24-MY-2025-08-05-DR-Q3-SUP2-A": [
    "V24-MY-2025-08-05-DR-Q3-SUP2-Q"
  ],
  "V24-MY-2025-08-19-DR-Q8-SUP2-A": [
    "V24-MY-2025-08-19-DR-Q8-SUP2-Q"
  ],
  "V24-MY-dewan-rakyat-2025-10-08-Q5-SUP1-turn118-A": [
    "V24-MY-dewan-rakyat-2025-10-08-Q5-SUP1-turn118-Q"
  ],
  "V24-MY-dewan-rakyat-2025-10-08-Q5-SUP2-turn123-A": [
    "V24-MY-dewan-rakyat-2025-10-08-Q5-SUP2-turn123-Q"
  ],
  "V24-MY-dewan-rakyat-2025-10-08-Q5-turn111-A": [
    "V24-MY-dewan-rakyat-2025-10-08-Q5-turn111-Q"
  ],
  "V24-MY-2025-10-14-DR-Q8-SUP2-A": [
    "V24-MY-2025-10-14-DR-Q8-SUP2-Q"
  ],
  "V24-MY-2025-10-16-DR-ORAL-SUP-KB-120-A": [
    "V24-MY-2025-10-16-DR-ORAL-SUP-KB-120-Q"
  ],
  "V24-MY-2025-10-22-DR-Q6-SUP2-A": [
    "V24-MY-2025-10-22-DR-Q6-SUP2-Q"
  ],
  "V24-MY-2025-11-03-DR-DEBATE-450-A": [
    "MY-INDEP-20251103-YII-Q"
  ],
  "V24-MY-2025-11-03-DR-DEBATE-452-A": [
    "MY-INDEP-20251103-YII-Q"
  ],
  "V24-MY-2025-11-24-DR-Q10-A": [
    "V24-MY-2025-11-24-DR-Q10-Q"
  ],
  "V24-MY-2025-11-24-DR-Q10-SUP1-A": [
    "V24-MY-2025-11-24-DR-Q10-SUP1-Q"
  ],
  "V24-MY-2025-11-24-DR-Q10-SUP2-A": [
    "V24-MY-2025-11-24-DR-Q10-SUP2-Q"
  ],
  "V24-MY-2025-11-24-DR-Q11-A": [
    "V24-MY-2025-11-24-DR-Q11-Q"
  ],
  "V24-MY-2025-11-24-DR-Q11-SUP1-A": [
    "V24-MY-2025-11-24-DR-Q11-SUP1-Q"
  ],
  "V24-MY-2026-01-20-DR-Q1-A": [
    "V24-MY-2026-01-20-DR-Q1-Q"
  ],
  "V24-MY-2026-01-20-DR-Q1-SUP1-A": [
    "V24-MY-2026-01-20-DR-Q1-SUP1-Q"
  ],
  "V24-MY-2026-02-24-PMQT-1-2-A": [
    "V24-MY-2026-02-24-PMQT-1-2-Q"
  ],
  "V24-MY-dewan-negara-2026-02-25-Q1-SUP2-turn10-A": [
    "V24-MY-dewan-negara-2026-02-25-Q1-SUP2-turn10-Q"
  ],
  "V24-MY-2026-03-09-DN-Q1-A": [
    "V24-MY-2026-03-09-DN-Q1-Q"
  ],
  "V24-MY-2026-03-09-DN-Q1-SUP1-A": [
    "V24-MY-2026-03-09-DN-Q1-SUP1-Q"
  ],
  "V24-MY-2026-03-09-DN-Q10-A": [
    "V24-MY-2026-03-09-DN-Q10-Q"
  ],
  "V24-MY-2026-03-09-DN-Q10-SUP1-A": [
    "V24-MY-2026-03-09-DN-Q10-SUP1-Q"
  ],
  "V24-MY-2026-03-09-DN-Q10-SUP2-A": [
    "V24-MY-2026-03-09-DN-Q10-SUP2-Q"
  ],
  "V24-MY-2026-06-22-DR-Q6-SUP2-A": [
    "V24-MY-2026-06-22-DR-Q6-SUP2-Q"
  ],
  "V24-MY-dewan-rakyat-2026-06-30-Q5-SUP1-turn169-A": [
    "V24-MY-dewan-rakyat-2026-06-30-Q5-SUP1-turn169-Q"
  ],
  "V24-MY-dewan-rakyat-2026-06-30-Q5-SUP2-turn176-A": [
    "V24-MY-dewan-rakyat-2026-06-30-Q5-SUP2-turn176-Q"
  ],
  "V24-MY-dewan-rakyat-2026-07-02-Q1-SUP1-turn8-A": [
    "V24-MY-dewan-rakyat-2026-07-02-Q1-SUP1-turn8-Q"
  ],
  "V24-MY-dewan-rakyat-2026-07-02-Q1-SUP2-turn27-A": [
    "V24-MY-dewan-rakyat-2026-07-02-Q1-SUP2-turn27-Q"
  ],
  "V24-MY-dewan-rakyat-2026-07-02-Q1-turn2-A": [
    "V24-MY-dewan-rakyat-2026-07-02-Q1-turn2-Q"
  ],
  "V24-MY-dewan-rakyat-2026-10-08-Q5-SUP2-turn186-A": [
    "V24-MY-dewan-rakyat-2026-10-08-Q5-SUP2-turn186-Q"
  ],
  "V24-MY-2026-10-29-DR-Q4-SUP1-A": [
    "V24-MY-2026-10-29-DR-Q4-SUP1-Q"
  ],
  "V24-MY-2026-10-29-DR-Q4-SUP2-A": [
    "V24-MY-2026-10-29-DR-Q4-SUP2-Q"
  ],
  "V24-MY-2026-11-23-DR-B47-ALOR-561-A": [
    "MY-V6-20261123-GAMES-Q"
  ],
  "V24-MY-2026-11-23-DR-B47-WAN-430-A": [
    "V24-MY-2026-11-23-DR-B47-WAN-430-Q"
  ],
  "V24-MY-2026-11-24-DR-BUDGET-BUKIT-GELUGOR-A": [
    "V24-MY-2026-11-24-DR-BUDGET-BUKIT-GELUGOR-Q"
  ],
  "V24-SG-2025-01-08-MDDI-Q62-A": [
    "V24-SG-2025-01-08-MDDI-Q62-Q"
  ],
  "V24-SG-2025-10-14-MDDI-Q26-A": [
    "V24-SG-2025-10-14-MDDI-Q26-Q"
  ],
  "V24-SG-2026-01-13-MDDI-Q23-A": [
    "V24-SG-2026-01-13-MDDI-Q23-Q"
  ],
  "V24-SG-2026-05-05-MDDI-Q39-A": [
    "V24-SG-2026-05-05-MDDI-Q39-Q"
  ],
  "V24-SG-2026-05-05-MDDI-Q42-A": [
    "V24-SG-2026-05-05-MDDI-Q42-Q"
  ],
  "V24-SG-2026-07-07-MDDI-Q50-A": [
    "V24-SG-2026-07-07-MDDI-Q50-Q"
  ],
  "V24-SG-2026-08-04-MDDI-Q70-A": [
    "V24-SG-2026-08-04-MDDI-Q70-Q"
  ],
  "V24-SG-2026-08-05-MDDI-Q37-A": [
    "V24-SG-2026-08-05-MDDI-Q37-Q"
  ],
  "V24-SG-2026-09-08-MDDI-Q35-A": [
    "V24-SG-2026-09-08-MDDI-Q35-Q"
  ],
  "V24-SG-2026-09-08-MDDI-Q39-A": [
    "V24-SG-2026-09-08-MDDI-Q39-Q"
  ],
  "V24-SG-2026-09-09-MDDI-Q37-A": [
    "V24-SG-2026-09-09-MDDI-Q37-Q"
  ],
  "V24-SG-2026-09-10-MDDI-Q11-A": [
    "V24-SG-2026-09-10-MDDI-Q11-Q"
  ],
  "V24-SG-2026-09-10-MDDI-Q13-A": [
    "725238ea0ff95b529a9acee2c983ffba"
  ],
  "V24-SG-2026-10-06-MDDI-Q33-A": [
    "330d566b6dc0c5e1dc3ec438309827c7"
  ],
  "V24-SG-2026-11-04-MDDI-Q21-A": [
    "ad57f97619392ebdcdd2c5e90bc21091"
  ],
  "V24-SG-2025-01-07-OA-Q54-takesSectionVOList-11-A": [
    "V24-SG-2025-01-07-OA-Q54-takesSectionVOList-11-Q",
    "V24-SG-2025-01-07-OA-Q68-takesSectionVOList-11-Q"
  ],
  "V24-SG-2025-02-04-WANA-Q76-takesSectionVOList-57-A": [
    "V24-SG-2025-02-04-WANA-Q76-takesSectionVOList-57-Q"
  ],
  "V24-SG-2025-02-05-OA-Q2-takesSectionVOList-2-A": [
    "V24-SG-2025-02-05-OA-Q2-takesSectionVOList-2-Q"
  ],
  "V24-SG-2025-02-05-WANA-Q22-takesSectionVOList-22-A": [
    "V24-SG-2025-02-05-WANA-Q22-takesSectionVOList-22-Q"
  ],
  "V24-SG-2025-02-18-OA-Q20-takesSectionVOList-18-A": [
    "V24-SG-2025-02-18-OA-Q20-takesSectionVOList-18-Q"
  ],
  "V24-SG-2025-03-04-WA-Q6-takesSectionVOList-28-A": [
    "V24-SG-2025-03-04-WA-Q6-takesSectionVOList-28-Q"
  ],
  "V24-SG-2025-09-24-WA-Q37-takesSectionVOList-115-A": [
    "V24-SG-2025-09-24-WA-Q37-takesSectionVOList-115-Q"
  ],
  "V24-SG-2025-09-25-WA-Q26-takesSectionVOList-102-A": [
    "V24-SG-2025-09-25-WA-Q26-takesSectionVOList-102-Q"
  ],
  "V24-SG-2025-10-14-WA-Q34-takesSectionVOList-125-A": [
    "V24-SG-2025-10-14-WA-Q34-takesSectionVOList-125-Q"
  ],
  "V24-SG-2025-10-15-WANA-Q52-takesSectionVOList-45-A": [
    "V24-SG-2025-10-15-WANA-Q52-takesSectionVOList-45-Q"
  ],
  "V24-SG-2025-10-15-WANA-Q64-takesSectionVOList-57-A": [
    "V24-SG-2025-10-15-WANA-Q64-takesSectionVOList-57-Q"
  ],
  "V24-SG-2025-11-04-WANA-Q29-takesSectionVOList-27-A": [
    "V24-SG-2025-11-04-WANA-Q29-takesSectionVOList-27-Q"
  ],
  "V24-SG-2025-11-06-WANA-Q65-takesSectionVOList-59-A": [
    "V24-SG-2025-11-06-WANA-Q65-takesSectionVOList-59-Q"
  ],
  "V24-SG-2026-01-12-WA-Q43-takesSectionVOList-113-A": [
    "V24-SG-2026-01-12-WA-Q43-takesSectionVOList-113-Q"
  ],
  "V24-SG-2026-01-12-WANA-Q46-takesSectionVOList-30-A": [
    "V24-SG-2026-01-12-WANA-Q46-takesSectionVOList-30-Q"
  ],
  "V24-SG-2026-01-14-WANA-Q21-takesSectionVOList-28-A": [
    "V24-SG-2026-01-14-WANA-Q21-takesSectionVOList-28-Q"
  ],
  "V24-SG-2026-02-03-WA-Q35-takesSectionVOList-119-A": [
    "V24-SG-2026-02-03-WA-Q35-takesSectionVOList-119-Q"
  ],
  "V24-SG-2026-02-04-WANA-Q67-takesSectionVOList-67-A": [
    "V24-SG-2026-02-04-WANA-Q67-takesSectionVOList-67-Q"
  ],
  "V24-SG-2026-02-12-WA-Q21-takesSectionVOList-69-A": [
    "V24-SG-2026-02-12-WA-Q21-takesSectionVOList-69-Q"
  ],
  "V24-SG-2026-02-24-WANA-Q20-takesSectionVOList-24-A": [
    "V24-SG-2026-02-24-WANA-Q20-takesSectionVOList-24-Q"
  ],
  "V24-SG-2026-02-25-WANA-Q12-takesSectionVOList-8-A": [
    "V24-SG-2026-02-25-WANA-Q12-takesSectionVOList-8-Q",
    "V24-SG-2026-02-25-WANA-Q13-takesSectionVOList-8-Q"
  ],
  "V24-SG-2026-02-25-WANA-Q41-takesSectionVOList-28-A": [
    "V24-SG-2026-02-25-WANA-Q41-takesSectionVOList-28-Q"
  ],
  "V24-SG-2026-02-26-WANA-Q31-takesSectionVOList-35-A": [
    "V24-SG-2026-02-26-WANA-Q31-takesSectionVOList-35-Q"
  ],
  "V24-SG-2026-03-02-WANA-Q13-takesSectionVOList-17-A": [
    "V24-SG-2026-03-02-WANA-Q13-takesSectionVOList-17-Q"
  ],
  "V24-SG-2026-03-03-WANA-Q13-takesSectionVOList-19-A": [
    "V24-SG-2026-03-03-WANA-Q13-takesSectionVOList-19-Q"
  ],
  "V24-SG-2026-03-05-WANA-Q12-takesSectionVOList-14-A": [
    "V24-SG-2026-03-05-WANA-Q12-takesSectionVOList-14-Q"
  ],
  "V24-SG-2026-03-05-WANA-Q17-takesSectionVOList-19-A": [
    "V24-SG-2026-03-05-WANA-Q17-takesSectionVOList-19-Q"
  ],
  "V24-SG-2026-04-08-WA-Q33-takesSectionVOList-111-A": [
    "V24-SG-2026-04-08-WA-Q33-takesSectionVOList-111-Q"
  ],
  "V24-SG-2026-05-05-OA-Q5-takesSectionVOList-4-A": [
    "V24-SG-2026-05-05-OA-Q5-takesSectionVOList-4-Q",
    "V24-SG-2026-05-05-OA-Q6-takesSectionVOList-4-Q"
  ],
  "V24-SG-2026-05-05-WA-Q36-takesSectionVOList-122-A": [
    "V24-SG-2026-05-05-WA-Q36-takesSectionVOList-122-Q",
    "V24-SG-2026-05-05-WA-Q37-takesSectionVOList-122-Q",
    "V24-SG-2026-05-05-WANA-Q40-takesSectionVOList-26-Q",
    "SG-PQ-20260506-27-Q",
    "SG-PQ-20260506-28-Q"
  ],
  "V24-SG-2026-05-06-OA-Q1-takesSectionVOList-1-A": [
    "V24-SG-2026-05-06-OA-Q1-takesSectionVOList-1-Q"
  ],
  "V24-SG-2026-05-06-WA-Q30-takesSectionVOList-113-A": [
    "V24-SG-2026-05-06-WA-Q30-takesSectionVOList-113-Q"
  ],
  "V24-SG-2026-05-06-WA-Q31-takesSectionVOList-114-A": [
    "V24-SG-2026-05-06-WA-Q31-takesSectionVOList-114-Q"
  ],
  "V24-SG-2026-05-06-WA-Q32-takesSectionVOList-115-A": [
    "V24-SG-2026-05-06-WA-Q32-takesSectionVOList-115-Q"
  ],
  "V24-SG-2026-07-07-OA-Q1-takesSectionVOList-1-A": [
    "V24-SG-2026-07-07-OA-Q1-takesSectionVOList-1-Q"
  ],
  "V24-SG-2026-07-07-WA-Q47-takesSectionVOList-131-A": [
    "V24-SG-2026-07-07-WA-Q47-takesSectionVOList-131-Q"
  ],
  "V24-SG-2026-07-07-WA-Q48-takesSectionVOList-132-A": [
    "V24-SG-2026-07-07-WA-Q48-takesSectionVOList-132-Q"
  ],
  "V24-SG-2026-07-07-WA-Q49-takesSectionVOList-133-A": [
    "V24-SG-2026-07-07-WA-Q49-takesSectionVOList-133-Q"
  ],
  "V24-SG-2026-07-07-WANA-Q123-takesSectionVOList-84-A": [
    "V24-SG-2026-07-07-WANA-Q123-takesSectionVOList-84-Q"
  ],
  "V24-SG-2026-07-07-WANA-Q34-takesSectionVOList-21-A": [
    "V24-SG-2026-07-07-WANA-Q34-takesSectionVOList-21-Q"
  ],
  "V24-SG-2026-07-07-WANA-Q55-takesSectionVOList-35-A": [
    "V24-SG-2026-07-07-WANA-Q55-takesSectionVOList-35-Q"
  ],
  "V24-SG-2026-08-04-WANA-Q71-takesSectionVOList-46-A": [
    "V24-SG-2026-08-04-WANA-Q71-takesSectionVOList-46-Q"
  ],
  "V24-SG-2026-08-05-WA-Q36-takesSectionVOList-136-A": [
    "V24-SG-2026-08-05-WA-Q36-takesSectionVOList-136-Q"
  ],
  "V24-SG-2026-08-05-WA-Q8-takesSectionVOList-108-A": [
    "V24-SG-2026-08-05-WA-Q8-takesSectionVOList-108-Q"
  ],
  "V24-SG-2026-08-05-WANA-Q43-takesSectionVOList-40-A": [
    "V24-SG-2026-08-05-WANA-Q43-takesSectionVOList-40-Q"
  ],
  "V24-SG-2026-08-05-WANA-Q95-takesSectionVOList-84-A": [
    "V24-SG-2026-08-05-WANA-Q95-takesSectionVOList-84-Q"
  ],
  "V24-SG-2026-08-05-WANA-Q97-takesSectionVOList-86-A": [
    "V24-SG-2026-08-05-WANA-Q97-takesSectionVOList-86-Q"
  ],
  "V24-SG-2026-09-08-WA-Q36-takesSectionVOList-141-A": [
    "V24-SG-2026-09-08-WA-Q36-takesSectionVOList-141-Q",
    "V24-SG-2026-09-08-WA-Q37-takesSectionVOList-141-Q"
  ],
  "V24-SG-2026-09-09-OA-Q11-takesSectionVOList-9-A": [
    "V24-SG-2026-09-09-OA-Q11-takesSectionVOList-9-Q"
  ],
  "V24-SG-2026-09-09-WA-Q33-takesSectionVOList-118-A": [
    "V24-SG-2026-09-09-WA-Q33-takesSectionVOList-118-Q"
  ],
  "V24-SG-2026-09-09-WA-Q5-takesSectionVOList-90-A": [
    "V24-SG-2026-09-09-WA-Q5-takesSectionVOList-90-Q"
  ],
  "V24-SG-2026-09-10-WA-Q29-takesSectionVOList-102-A": [
    "V24-SG-2026-09-10-WA-Q29-takesSectionVOList-102-Q"
  ],
  "V24-SG-2026-10-07-OA-Q10-takesSectionVOList-4-A": [
    "V24-SG-2026-10-07-OA-Q10-takesSectionVOList-4-Q",
    "V24-SG-2026-10-07-OA-Q11-takesSectionVOList-4-Q",
    "V24-SG-2026-10-07-OA-Q12-takesSectionVOList-4-Q",
    "V24-SG-2026-10-07-OA-Q13-takesSectionVOList-4-Q",
    "V24-SG-2026-10-07-OA-Q14-takesSectionVOList-4-Q",
    "V24-SG-2026-10-07-OA-Q15-takesSectionVOList-4-Q"
  ],
  "V24-SG-2026-10-07-WA-Q23-takesSectionVOList-104-A": [
    "V24-SG-2026-10-07-WA-Q23-takesSectionVOList-104-Q"
  ],
  "V24-SG-2026-10-07-WA-Q26-takesSectionVOList-107-A": [
    "V24-SG-2026-10-07-WA-Q26-takesSectionVOList-107-Q"
  ],
  "V24-SG-2026-11-04-WANA-Q31-takesSectionVOList-35-A": [
    "V24-SG-2026-11-04-WANA-Q31-takesSectionVOList-35-Q"
  ],
  "V24-SG-2026-11-04-WANA-Q39-takesSectionVOList-41-A": [
    "V24-SG-2026-11-04-WANA-Q39-takesSectionVOList-41-Q",
    "V24-SG-2026-11-04-WANA-Q40-takesSectionVOList-41-Q"
  ],
  "V24-VN-NA-102861-MTT-A": [
    "V24-VN-NA-102861-MTT-Q"
  ],
  "V24-VN-NA-102871-NPT-A": [
    "V24-VN-NA-102871-NPT-Q"
  ],
  "V24-VN-NA-102871-PVH-A": [
    "V24-VN-NA-102871-PVH-Q"
  ],
  "V24-VN-NA-102871-SIMA-A": [
    "V24-VN-NA-102871-SIMA-Q"
  ],
  "V24-JP-COMMITTEE-122104601X01120260526-117-118-A": [
    "V24-JP-COMMITTEE-122104601X01120260526-117-118-Q"
  ],
  "V24-JP-COMMITTEE-122104601X01120260526-119-120-A": [
    "V24-JP-COMMITTEE-122104601X01120260526-119-120-Q"
  ],
  "V24-JP-COMMITTEE-122104601X01120260526-71-72-A": [
    "V24-JP-COMMITTEE-122104601X01120260526-71-72-Q"
  ],
  "V24-JP-COMMITTEE-122104601X01120260526-73-74-A": [
    "V24-JP-COMMITTEE-122104601X01120260526-73-74-Q"
  ],
  "V24-JP-COMMITTEE-122114601X00820260519-103-104-A": [
    "V24-JP-COMMITTEE-122114601X00820260519-103-104-Q"
  ],
  "V24-JP-COMMITTEE-122114601X00820260519-105-106-A": [
    "V24-JP-COMMITTEE-122114601X00820260519-105-106-Q"
  ],
  "V24-JP-SHUGIIN-000222120260710025-184-185-A": [
    "V24-JP-SHUGIIN-000222120260710025-184-185-Q"
  ],
  "V24-JP-SHUGIIN-000222120260710025-193-194-A": [
    "V24-JP-SHUGIIN-000222120260710025-193-194-Q"
  ],
  "V24-JP-SHUGIIN-000222220261023002-163-164-A": [
    "V24-JP-SHUGIIN-000222220261023002-163-164-Q"
  ],
  "V24-JP-SHUGIIN-000222220261023002-217-218-A": [
    "V24-JP-SHUGIIN-000222220261023002-217-218-Q"
  ],
  "V24-JP-SHUGIIN-000222220261023002-261-262-A": [
    "V24-JP-SHUGIIN-000222220261023002-261-262-Q"
  ],
  "V24-JP-SHUGIIN-000222220261023002-58-59-A": [
    "V24-JP-SHUGIIN-000222220261023002-58-59-Q"
  ],
  "V24-JP-SHUGIIN-000422220261023002-118-119-A": [
    "V24-JP-SHUGIIN-000422220261023002-118-119-Q"
  ],
  "V24-JP-SHUGIIN-001822220261014003-282-283-A": [
    "V24-JP-SHUGIIN-001822220261014003-282-283-Q"
  ],
  "V24-JP-SHUGIIN-001822220261014003-284-285-A": [
    "V24-JP-SHUGIIN-001822220261014003-284-285-Q"
  ],
  "V24-KR-COMMITTEE-N053474-1024-1033-A": [
    "V24-KR-COMMITTEE-N053474-1024-1033-Q"
  ],
  "V24-KR-COMMITTEE-N053474-1034-1045-A": [
    "V24-KR-COMMITTEE-N053474-1034-1045-Q"
  ],
  "V24-KR-COMMITTEE-N053483-1000-1007-A": [
    "V24-KR-COMMITTEE-N053483-1000-1007-Q"
  ],
  "V24-KR-COMMITTEE-N053483-326-329-A": [
    "V24-KR-COMMITTEE-N053483-326-329-Q"
  ],
  "V24-KR-COMMITTEE-N053491-1252-1254-A": [
    "V24-KR-COMMITTEE-N053491-1252-1254-Q"
  ],
  "V24-KR-COMMITTEE-N053491-220-223-A": [
    "V24-KR-COMMITTEE-N053491-220-223-Q"
  ],
  "V24-KR-COMMITTEE-N053491-24-33-A": [
    "V24-KR-COMMITTEE-N053491-24-33-Q"
  ],
  "V24-KR-COMMITTEE-N053491-366-373-A": [
    "V24-KR-COMMITTEE-N053491-366-373-Q"
  ],
  "V24-KR-COMMITTEE-N053491-475-488-A": [
    "V24-KR-COMMITTEE-N053491-475-488-Q"
  ],
  "V24-KR-COMMITTEE-N053491-898-904-A": [
    "V24-KR-COMMITTEE-N053491-898-904-Q"
  ],
  "V24-KR-COMMITTEE-N054507-76-83-A": [
    "V24-KR-COMMITTEE-N054507-76-83-Q"
  ],
  "V24-KR-COMMITTEE-054774-114-121-A": [
    "V24-KR-COMMITTEE-054774-114-121-Q"
  ],
  "V24-KR-COMMITTEE-054774-240-253-A": [
    "V24-KR-COMMITTEE-054774-240-253-Q"
  ],
  "V24-KR-COMMITTEE-054774-38-47-A": [
    "V24-KR-COMMITTEE-054774-38-47-Q"
  ],
  "V24-KR-COMMITTEE-054774-60-63-A": [
    "V24-KR-COMMITTEE-054774-60-63-Q"
  ],
  "V24-KR-COMMITTEE-054799-837-852-A": [
    "V24-KR-COMMITTEE-054799-837-852-Q"
  ],
  "V24-KR-COMMITTEE-054828-1398-1412-A": [
    "V24-KR-COMMITTEE-054828-1398-1412-Q"
  ],
  "V24-KR-COMMITTEE-N053215-1266-1269-A": [
    "V24-KR-COMMITTEE-N053215-1266-1269-Q"
  ],
  "V24-KR-COMMITTEE-N053408-28-33-A": [
    "V24-KR-COMMITTEE-N053408-28-33-Q"
  ],
  "V24-KR-COMMITTEE-N053684-11-18-A": [
    "V24-KR-COMMITTEE-N053684-11-18-Q"
  ],
  "V24-KR-COMMITTEE-N053684-44-47-A": [
    "V24-KR-COMMITTEE-N053684-44-47-Q"
  ],
  "V24-KR-COMMITTEE-N053905-200-205-A": [
    "V24-KR-COMMITTEE-N053905-200-205-Q"
  ],
  "V24-KR-COMMITTEE-N053952-255-264-A": [
    "V24-KR-COMMITTEE-N053952-255-264-Q"
  ],
  "V24-KR-COMMITTEE-N053971-384-391-A": [
    "V24-KR-COMMITTEE-N053971-384-391-Q"
  ],
  "V24-KR-COMMITTEE-N054019-243-246-A": [
    "V24-KR-COMMITTEE-N054019-243-246-Q"
  ],
  "V24-KR-COMMITTEE-N054413-1138-1145-A": [
    "V24-KR-COMMITTEE-N054413-1138-1145-Q"
  ],
  "V24-KR-COMMITTEE-N054594-1462-1471-A": [
    "V24-KR-COMMITTEE-N054594-1462-1471-Q"
  ],
  "V24-KR-COMMITTEE-N054602-134-137-A": [
    "V24-KR-COMMITTEE-N054602-134-137-Q"
  ],
  "V24-KR-COMMITTEE-N054602-218-224-A": [
    "V24-KR-COMMITTEE-N054602-218-224-Q"
  ],
  "V24-KR-COMMITTEE-N054602-226-233-A": [
    "V24-KR-COMMITTEE-N054602-226-233-Q"
  ],
  "V24-KR-COMMITTEE-N054660-1058-1075-A": [
    "V24-KR-COMMITTEE-N054660-1058-1075-Q"
  ],
  "V24-KR-COMMITTEE-N054660-1294-1313-A": [
    "V24-KR-COMMITTEE-N054660-1294-1313-Q"
  ],
  "V24-KR-COMMITTEE-N054660-299-302-A": [
    "V24-KR-COMMITTEE-N054660-299-302-Q"
  ],
  "V24-KR-COMMITTEE-N054660-304-311-A": [
    "V24-KR-COMMITTEE-N054660-304-311-Q"
  ],
  "V24-KR-COMMITTEE-N054680-104-121-A": [
    "V24-KR-COMMITTEE-N054680-104-121-Q"
  ],
  "V24-KR-COMMITTEE-N054706-1551-1556-A": [
    "V24-KR-COMMITTEE-N054706-1551-1556-Q"
  ],
  "V24-KR-COMMITTEE-N054706-531-536-A": [
    "V24-KR-COMMITTEE-N054706-531-536-Q"
  ],
  "V24-KR-COMMITTEE-N054706-861-865-A": [
    "V24-KR-COMMITTEE-N054706-861-865-Q"
  ],
  "V24-KR-COMMITTEE-N054706-994-997-A": [
    "V24-KR-COMMITTEE-N054706-994-997-Q"
  ],
  "V24-KR-PL-054744-14-17-A": [
    "V24-KR-PL-054744-14-17-Q"
  ],
  "V24-KR-PL-N053371-482-483-A": [
    "V24-KR-PL-N053371-482-483-Q"
  ],
  "V24-IN-LS-18-4-STARRED-279-A": [
    "V24-IN-LS-18-4-STARRED-279-Q"
  ],
  "V24-IN-LS-18-4-UNSTARRED-2274-A": [
    "V24-IN-LS-18-4-UNSTARRED-2274-Q"
  ],
  "V24-IN-LS-18-4-UNSTARRED-2944-A": [
    "V24-IN-LS-18-4-UNSTARRED-2944-Q"
  ],
  "V24-IN-LS-18-4-UNSTARRED-3048-A": [
    "V24-IN-LS-18-4-UNSTARRED-3048-Q"
  ],
  "V24-IN-LS-18-4-UNSTARRED-3091-A": [
    "V24-IN-LS-18-4-UNSTARRED-3091-Q"
  ],
  "V24-IN-LS-18-4-UNSTARRED-3097-A": [
    "V24-IN-LS-18-4-UNSTARRED-3097-Q"
  ],
  "V24-IN-LS-18-4-UNSTARRED-3130-A": [
    "V24-IN-LS-18-4-UNSTARRED-3130-Q"
  ],
  "V24-IN-LS-18-4-UNSTARRED-5157-A": [
    "V24-IN-LS-18-4-UNSTARRED-5157-Q"
  ],
  "V24-IN-LS-18-4-UNSTARRED-5200-A": [
    "V24-IN-LS-18-4-UNSTARRED-5200-Q"
  ],
  "V24-IN-LS-18-5-UNSTARRED-1824-A": [
    "V24-IN-LS-18-5-UNSTARRED-1824-Q"
  ],
  "V24-IN-LS-18-5-UNSTARRED-4005-A": [
    "V24-IN-LS-18-5-UNSTARRED-4005-Q"
  ],
  "V24-IN-LS-18-6-UNSTARRED-556-A": [
    "V24-IN-LS-18-6-UNSTARRED-556-Q"
  ],
  "V24-IN-LS-18-7-UNSTARRED-4877-A": [
    "V24-IN-LS-18-7-UNSTARRED-4877-Q"
  ],
  "V24-IN-LS-18-7-UNSTARRED-4902-A": [
    "V24-IN-LS-18-7-UNSTARRED-4902-Q"
  ],
  "V24-IN-LS-18-7-UNSTARRED-5348-A": [
    "V24-IN-LS-18-7-UNSTARRED-5348-Q"
  ],
  "V24-IN-LS-18-7-UNSTARRED-6139-A": [
    "V24-IN-LS-18-7-UNSTARRED-6139-Q"
  ],
  "V24-IN-LS-18-7-UNSTARRED-888-A": [
    "V24-IN-LS-18-7-UNSTARRED-888-Q"
  ],
  "V24-IN-LS-18-8-UNSTARRED-1645-A": [
    "V24-IN-LS-18-8-UNSTARRED-1645-Q"
  ],
  "V24-IN-LS-18-8-UNSTARRED-1669-A": [
    "V24-IN-LS-18-8-UNSTARRED-1669-Q"
  ],
  "V24-IN-LS-18-8-UNSTARRED-1725-A": [
    "V24-IN-LS-18-8-UNSTARRED-1725-Q"
  ],
  "V24-IN-LS-18-8-UNSTARRED-1764-A": [
    "V24-IN-LS-18-8-UNSTARRED-1764-Q"
  ],
  "V24-IN-LS-18-8-UNSTARRED-2393-A": [
    "V24-IN-LS-18-8-UNSTARRED-2393-Q"
  ],
  "V24-IN-LS-18-8-UNSTARRED-2907-A": [
    "V24-IN-LS-18-8-UNSTARRED-2907-Q"
  ],
  "V24-IN-LS-18-8-UNSTARRED-2988-A": [
    "V24-IN-LS-18-8-UNSTARRED-2988-Q"
  ],
  "V24-IN-LS-18-8-UNSTARRED-3970-A": [
    "V24-IN-LS-18-8-UNSTARRED-3970-Q"
  ],
  "V24-IN-LS-18-8-UNSTARRED-3971-A": [
    "V24-IN-LS-18-8-UNSTARRED-3971-Q"
  ],
  "V24-IN-LS-18-8-UNSTARRED-603-A": [
    "V24-IN-LS-18-8-UNSTARRED-603-Q"
  ],
  "V24-IN-LS-18-8-UNSTARRED-680-A": [
    "V24-IN-LS-18-8-UNSTARRED-680-Q"
  ],
  "V24-IN-LS-18-9-UNSTARRED-1418-A": [
    "V24-IN-LS-18-9-UNSTARRED-1418-Q"
  ],
  "V24-IN-LS-18-9-UNSTARRED-1436-A": [
    "V24-IN-LS-18-9-UNSTARRED-1436-Q"
  ],
  "V24-IN-LS-18-9-UNSTARRED-1609-A": [
    "V24-IN-LS-18-9-UNSTARRED-1609-Q"
  ],
  "V24-IN-LS-ANNEX185-UNSTARRED-1531-A": [
    "V24-IN-LS-ANNEX185-UNSTARRED-1531-Q"
  ],
  "V24-IN-LS-ANNEX185-UNSTARRED-1578-A": [
    "V24-IN-LS-ANNEX185-UNSTARRED-1578-Q"
  ],
  "V24-IN-LS-ANNEX186-UNSTARRED-1684-A": [
    "V24-IN-LS-ANNEX186-UNSTARRED-1684-Q"
  ],
  "V24-IN-LS-ANNEX187-UNSTARRED-1881-A": [
    "V24-IN-LS-ANNEX187-UNSTARRED-1881-Q"
  ],
  "V24-IN-LS-ANNEX187-UNSTARRED-5904-A": [
    "V24-IN-LS-ANNEX187-UNSTARRED-5904-Q"
  ],
  "V24-IN-LS-ANNEX188-UNSTARRED-1776-A": [
    "V24-IN-LS-ANNEX188-UNSTARRED-1776-Q"
  ],
  "V24-IN-RS-272-329741-A": [
    "V24-IN-RS-272-329741-Q"
  ],
  "V24-IN-RS-272-329879-A": [
    "V24-IN-RS-272-329879-Q"
  ],
  "V24-IN-RS-ANNEX269-UNSTARRED-2295-A": [
    "V24-IN-RS-ANNEX269-UNSTARRED-2295-Q"
  ],
  "V24-IN-RS-ANNEX270-UNSTARRED-3636-A": [
    "V24-IN-RS-ANNEX270-UNSTARRED-3636-Q"
  ],
  "V24-IN-LS-18-9-UNSTARRED-960-A": [
    "V24-IN-LS-18-9-UNSTARRED-960-Q"
  ],
  "V24-IN-RS-267-312278-A": [
    "V24-IN-RS-267-312278-Q"
  ],
  "V24-IN-RS-267-312359-A": [
    "V24-IN-RS-267-312359-Q"
  ],
  "V24-IN-RS-267-313215-A": [
    "V24-IN-RS-267-313215-Q"
  ],
  "V24-IN-RS-267-313903-A": [
    "V24-IN-RS-267-313903-Q"
  ],
  "V24-IN-RS-268-316521-A": [
    "V24-IN-RS-268-316521-Q"
  ],
  "V24-IN-RS-270-320853-A": [
    "V24-IN-RS-270-320853-Q"
  ],
  "V24-IN-RS-271-326137-A": [
    "V24-IN-RS-271-326137-Q"
  ],
  "V24-IN-RS-271-326155-A": [
    "V24-IN-RS-271-326155-Q"
  ],
  "V24-IN-RS-271-326987-A": [
    "V24-IN-RS-271-326987-Q"
  ],
  "V24-IN-RS-271-327607-A": [
    "V24-IN-RS-271-327607-Q"
  ],
  "V24-IN-RS-271-328482-A": [
    "V24-IN-RS-271-328482-Q"
  ],
  "V24X-JP:House of Councillors:217:66-A": [
    "V24X-JP:House of Councillors:217:66-Q"
  ],
  "V24X-JP:House of Councillors:219:61-A": [
    "V24X-JP:House of Councillors:219:61-Q"
  ],
  "V24X-JP:House of Representatives:217:109-A": [
    "V24X-JP:House of Representatives:217:109-Q"
  ],
  "V24X-JP:House of Representatives:217:209-A": [
    "V24X-JP:House of Representatives:217:209-Q"
  ],
  "V24X-JP:House of Representatives:217:31-A": [
    "V24X-JP:House of Representatives:217:31-Q"
  ],
  "V24X-JP:House of Representatives:217:84-A": [
    "V24X-JP:House of Representatives:217:84-Q"
  ],
  "V24X-JP:House of Representatives:219:155-A": [
    "V24X-JP:House of Representatives:219:155-Q"
  ],
  "V24X-JP:House of Representatives:219:201-A": [
    "V24X-JP:House of Representatives:219:201-Q"
  ],
  "V24-AU-AU-DITRDCA-SQ25-000095-A": [
    "V24-AU-AU-DITRDCA-SQ25-000095-Q"
  ],
  "V24-AU-AU-DITRDCA-SQ25-000124-A": [
    "V24-AU-AU-DITRDCA-SQ25-000124-Q"
  ],
  "V24-AU-AU-DITRDCA-SQ25-000130-A": [
    "V24-AU-AU-DITRDCA-SQ25-000130-Q"
  ],
  "V24-AU-AU-DITRDCA-SQ25-000311-A": [
    "V24-AU-AU-DITRDCA-SQ25-000311-Q"
  ],
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp108-turn2156-A": [
    "V24-AU-AU-EC-AE2526-2026-02-10-PDFp108-turn2156-Q"
  ],
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp112-turn2218-A": [
    "V24-AU-AU-EC-AE2526-2026-02-10-PDFp112-turn2218-Q"
  ],
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp112-turn2220-A": [
    "V24-AU-AU-EC-AE2526-2026-02-10-PDFp112-turn2220-Q"
  ],
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp112-turn2223-A": [
    "V24-AU-AU-EC-AE2526-2026-02-10-PDFp112-turn2223-Q"
  ],
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp112-turn2225-A": [
    "V24-AU-AU-EC-AE2526-2026-02-10-PDFp112-turn2225-Q"
  ],
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp113-turn2227-A": [
    "V24-AU-AU-EC-AE2526-2026-02-10-PDFp113-turn2227-Q"
  ],
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp115-turn2256-A": [
    "V24-AU-AU-EC-AE2526-2026-02-10-PDFp115-turn2256-Q"
  ],
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp115-turn2258-A": [
    "V24-AU-AU-EC-AE2526-2026-02-10-PDFp115-turn2258-Q"
  ],
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp116-turn2276-A": [
    "V24-AU-AU-EC-AE2526-2026-02-10-PDFp116-turn2276-Q"
  ],
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp18-turn241-A": [
    "V24-AU-AU-EC-AE2526-2026-02-10-PDFp18-turn241-Q"
  ],
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp27-turn457-A": [
    "V24-AU-AU-EC-AE2526-2026-02-10-PDFp27-turn457-Q"
  ],
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp27-turn475-A": [
    "V24-AU-AU-EC-AE2526-2026-02-10-PDFp27-turn475-Q"
  ],
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp28-turn479-A": [
    "V24-AU-AU-EC-AE2526-2026-02-10-PDFp28-turn479-Q"
  ],
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp29-turn503-A": [
    "V24-AU-AU-EC-AE2526-2026-02-10-PDFp29-turn503-Q"
  ],
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp36-turn693-A": [
    "V24-AU-AU-EC-AE2526-2026-02-10-PDFp36-turn693-Q"
  ],
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp37-turn709-A": [
    "V24-AU-AU-EC-AE2526-2026-02-10-PDFp37-turn709-Q"
  ],
  "V24-AU-AU-EC-AE2526-2026-02-10-PDFp37-turn715-A": [
    "V24-AU-AU-EC-AE2526-2026-02-10-PDFp37-turn715-Q"
  ],
  "V24-AU-AU-PMC-SQ25-000130-A": [
    "V24-AU-AU-PMC-SQ25-000130-Q"
  ],
  "V24-PH-PH-CA-2026-12-09-AI-workplace-REVILLA-TOLENTINO-A": [
    "V24-PH-PH-CA-2026-12-09-AI-workplace-REVILLA-TOLENTINO-Q"
  ],
  "V24-PH-PH-CDB-2026-05-26-108-1-A": [
    "V24-PH-PH-CDB-2026-05-26-108-1-Q"
  ],
  "V24-PH-PH-CDB-2026-05-26-108-2-A": [
    "V24-PH-PH-CDB-2026-05-26-108-1-Q"
  ],
  "V24-PH-PH-CDB-2026-05-26-108-3-A": [
    "V24-PH-PH-CDB-2026-05-26-108-3-Q"
  ],
  "V24-TH-TH-HOR-20261126-KARUNPON-A": [
    "V24-TH-TH-HOR-20261126-KARUNPON-Q"
  ],
  "V24-TH-TH-SEN-20250115-SUTHON-A": [
    "V24-TH-TH-SEN-20250115-SUTHON-Q"
  ],
  "V24-TH-TH-SEN-20260608-WUTTIPONG-A": [
    "V24-TH-TH-SEN-20260608-WUTTIPONG-Q"
  ],
  "V24-TH-TH-SEN-20261116-SUTHON-CREATOR-A": [
    "V24-TH-TH-SEN-20261116-SUTHON-CREATOR-Q"
  ],
  "V24-PK-NA-2025-09-29-Q4-A": [
    "V24-PK-NA-2025-09-29-Q4-Q"
  ],
  "V24-PK-NA-2026-01-16-Q98-A": [
    "V24-PK-NA-2026-01-16-Q98-Q"
  ],
  "V24-PK-NA-2026-01-22-Q122-A": [
    "V24-PK-NA-2026-01-22-Q122-Q"
  ],
  "V24-PK-NA-2026-05-14-Q62-A": [
    "V24-PK-NA-2026-05-14-Q62-Q"
  ],
  "V24-PK-NA-2026-12-09-Q67-A": [
    "V24-PK-NA-2026-12-09-Q67-Q"
  ],
  "V24-PK-NA-2026-12-17-Q198-A": [
    "V24-PK-NA-2026-12-17-Q198-Q"
  ],
  "V24-TR-7-31007-A": [
    "V24-TR-7-31007-Q"
  ],
  "V24-TR-7-34803-A": [
    "V24-TR-7-34803-Q"
  ],
  "V24-TR-7-40040-A": [
    "V24-TR-7-40040-Q"
  ],
  "V24-TR-7-52124-A": [
    "V24-TR-7-52124-Q"
  ],
  "V24-US-CHRG-119shrg62739-John-Hickenlooper-Q1-A": [
    "V24-US-CHRG-119shrg62739-John-Hickenlooper-Q1-Q"
  ],
  "V24-US-CHRG-119shrg62739-John-Thune-Q1-A": [
    "V24-US-CHRG-119shrg62739-John-Thune-Q1-Q"
  ],
  "V24-US-CHRG-119shrg62739-Maria-Cantwell-Q4-A": [
    "V24-US-CHRG-119shrg62739-Maria-Cantwell-Q4-Q"
  ],
  "V24-US-CHRG-119shrg62739-Tammy-Baldwin-Q1-A": [
    "V24-US-CHRG-119shrg62739-Tammy-Baldwin-Q1-Q"
  ],
  "V24-US-CHRG-119shrg63603-Cantwell-Anna-M-Gomez-AI-preemption-1-A": [
    "V24-US-CHRG-119shrg63603-Cantwell-Anna-M-Gomez-AI-preemption-1-Q"
  ],
  "V24-US-CHRG-119shrg63603-Cantwell-Hon-Brendan-Carr-AI-preemption-1-A": [
    "V24-US-CHRG-119shrg63603-Cantwell-Anna-M-Gomez-AI-preemption-1-Q"
  ],
  "V24-US-CHRG-119shrg63603-Cantwell-Olivia-Trusty-AI-preemption-1-A": [
    "V24-US-CHRG-119shrg63603-Cantwell-Anna-M-Gomez-AI-preemption-1-Q"
  ],
  "V24-CA-45-1-Q-155-A": [
    "V24-CA-45-1-Q-155-Q"
  ],
  "V24-CA-45-1-Q-156-A": [
    "V24-CA-45-1-Q-156-Q"
  ],
  "V24-CA-45-1-Q-336-A": [
    "V24-CA-45-1-Q-336-Q"
  ],
  "V24-CA-45-1-Q-352-A": [
    "V24-CA-45-1-Q-352-Q"
  ],
  "V24-CA-45-1-Q-373-A": [
    "V24-CA-45-1-Q-373-Q"
  ],
  "V24-CA-45-1-Q-516-A": [
    "V24-CA-45-1-Q-516-Q"
  ],
  "V24-CA-45-1-Q-594-A": [
    "V24-CA-45-1-Q-594-Q"
  ],
  "V24-CA-45-1-Q-762-A": [
    "V24-CA-45-1-Q-762-Q"
  ],
  "V24-CA-45-1-SRSR-22-13326661-A": [
    "V24-CA-45-1-SRSR-22-13326661-Q"
  ],
  "V24-CA-45-1-SRSR-22-13328120-A": [
    "V24-CA-45-1-SRSR-22-13328120-Q"
  ],
  "V24-CA-45-1-Q-893-A": [
    "V24-CA-45-1-Q-893-Q"
  ],
  "V24-CA-45-1-Q-935-A": [
    "V24-CA-45-1-Q-935-Q"
  ],
  "V24-CA-45-1-Q-936-A": [
    "V24-CA-45-1-Q-936-Q"
  ],
  "V24-CA-45-1-Q-937-A": [
    "V24-CA-45-1-Q-937-Q"
  ],
  "V24-CA-45-1-Q-995-A": [
    "V24-CA-45-1-Q-995-Q"
  ],
  "V24-CA-45-1-Q-1026-A": [
    "V24-CA-45-1-Q-1026-Q"
  ],
  "V24-CA-45-1-Q-1434-A": [
    "V24-CA-45-1-Q-1434-Q"
  ],
  "V24-CA-45-1-Q-1443-A": [
    "V24-CA-45-1-Q-1443-Q"
  ],
  "V24-CA-45-1-Q-1567-A": [
    "V24-CA-45-1-Q-1567-Q"
  ],
  "V24-CA-45-1-Q-1568-A": [
    "V24-CA-45-1-Q-1568-Q"
  ],
  "V24-BR-BR-ESCRIBA-79471-4661189-QA-A": [
    "V24-BR-BR-ESCRIBA-79471-4661189-QA-Q"
  ],
  "V24-BR-RIC-6624-2025-A": [
    "V24-BR-RIC-6624-2025-Q"
  ],
  "V24-BR-RIC-135-2026-A": [
    "V24-BR-RIC-135-2026-Q"
  ],
  "V24-BR-RIC-164-2026-A": [
    "V24-BR-RIC-164-2026-Q"
  ],
  "V24-BR-RIC-719-2026-A": [
    "V24-BR-RIC-719-2026-Q"
  ],
  "V24-BR-RIC-954-2026-A": [
    "V24-BR-RIC-954-2026-Q"
  ],
  "V24-BR-RIC-1275-2026-A": [
    "V24-BR-RIC-1275-2026-Q"
  ],
  "V24-BR-RIC-1276-2026-A": [
    "V24-BR-RIC-1276-2026-Q"
  ],
  "V24-BR-RIC-1277-2026-A": [
    "V24-BR-RIC-1277-2026-Q"
  ],
  "V24-BR-RIC-1531-2026-A": [
    "V24-BR-RIC-1531-2026-Q"
  ],
  "V24-BR-RIC-1537-2026-A": [
    "V24-BR-RIC-1537-2026-Q"
  ],
  "V24-BR-RIC-2407-2026-A": [
    "V24-BR-RIC-2407-2026-Q"
  ],
  "V24-BR-RIC-2454-2026-A": [
    "V24-BR-RIC-2454-2026-Q"
  ],
  "V24-BR-RIC-2469-2026-A": [
    "V24-BR-RIC-2469-2026-Q"
  ],
  "V24-BR-RIC-2515-2026-A": [
    "V24-BR-RIC-2515-2026-Q"
  ],
  "V24-BR-RIC-2640-2026-A": [
    "V24-BR-RIC-2640-2026-Q"
  ]
})) {
  assert.equal(byID.get(answer)?.kind,"Response");
  for (const q of questions) { assert.equal(byID.get(q)?.kind,"Question"); assert.ok(related(byID.get(q)!).some(e=>e.id===answer)); }
}

// Approved supplemental historical records are source-linked, searchable, and unalerted.
for (const id of [
  "V24R-GB-1821003-Q",
  "V24R-GB-1821003-A",
  "V24R-GB-1859371-Q",
  "V24R-GB-1859371-A",
  "V24R-GB-1859646-Q",
  "V24R-GB-1859646-A",
  "V24R-GB-1859694-Q",
  "V24R-GB-1859694-A",
  "V24R-GB-1859812-Q",
  "V24R-GB-1859812-A",
  "V24R-GB-1859862-Q",
  "V24R-GB-1859862-A",
  "V24R-GB-1860161-Q",
  "V24R-GB-1860161-A",
  "V24R-GB-1861229-Q",
  "V24R-GB-1861229-A",
  "V24R-GB-1861232-Q",
  "V24R-GB-1861232-A",
  "V24R-GB-1861699-Q",
  "V24R-GB-1861699-A",
  "V24R-GB-1862238-Q",
  "V24R-GB-1862238-A",
  "V24R-GB-1862239-Q",
  "V24R-GB-1862240-Q",
  "V24R-GB-1862241-Q",
  "V24R-GB-1862279-Q",
  "V24R-GB-1862279-A",
  "V24R-GB-1862396-Q",
  "V24R-GB-1862396-A",
  "V24R-GB-1862514-Q",
  "V24R-GB-1862514-A",
  "V24R-GB-1863000-Q",
  "V24R-GB-1863000-A",
  "V24R-GB-1863025-Q",
  "V24R-GB-1863025-A",
  "V24R-GB-1863508-Q",
  "V24R-GB-1863508-A",
  "V24R-GB-1863527-Q",
  "V24R-GB-1863527-A",
  "V24R-GB-1863696-Q",
  "V24R-GB-1863696-A",
  "V24R-GB-1864192-Q",
  "V24R-GB-1864192-A",
  "V24R-GB-1864214-Q",
  "V24R-GB-1864214-A",
  "V24R-GB-1864557-Q",
  "V24R-GB-1864557-A",
  "V24R-GB-1864618-Q",
  "V24R-GB-1864618-A",
  "V24R-GB-1864937-Q",
  "V24R-GB-1864937-A",
  "V24R-GB-1865084-Q",
  "V24R-GB-1865084-A",
  "V24R-GB-1865136-Q",
  "V24R-GB-1865136-A",
  "V24R-GB-1865138-Q",
  "V24R-GB-1865138-A",
  "V24R-GB-1865309-Q",
  "V24R-GB-1865309-A",
  "V24R-GB-1865318-Q",
  "V24R-GB-1865318-A",
  "V24R-GB-1865480-Q",
  "V24R-GB-1865480-A",
  "V24R-GB-1866058-Q",
  "V24R-GB-1866058-A",
  "V24R-GB-1866178-Q",
  "V24R-GB-1866178-A",
  "V24R-GB-1866200-Q",
  "V24R-GB-1866200-A",
  "V24R-GB-1866201-Q",
  "V24R-GB-1866201-A",
  "V24R-GB-1866370-Q",
  "V24R-GB-1866370-A",
  "V24R-GB-1876839-Q",
  "V24R-GB-1876839-A",
  "V24R-GB-1892322-Q",
  "V24R-GB-1892322-A",
  "V24R-GB-1909752-Q",
  "V24R-GB-1909752-A",
  "V24R-GB-1911215-Q",
  "V24R-GB-1911215-A",
  "V24R-GB-1915001-Q",
  "V24R-GB-1915001-A",
  "V24R-GB-1917661-Q",
  "V24R-GB-1917661-A",
  "V24R-GB-1922697-Q",
  "V24R-GB-1922697-A",
  "V24R-GB-1950201-Q",
  "V24R-GB-1950201-A",
  "V24R-GB-1952834-Q",
  "V24R-GB-1952834-A",
  "V24R-GB-1954571-Q",
  "V24R-GB-1954571-A",
  "V24R-GB-1966076-Q",
  "V24R-GB-1966076-A",
  "V24R-GB-1967289-Q",
  "V24R-GB-1967289-A",
  "V24R-GB-1967549-Q",
  "V24R-GB-1967549-A",
  "V24R-GB-1967946-Q",
  "V24R-GB-1967946-A",
  "V24R-GB-1970973-Q",
  "V24R-GB-1970973-A",
  "V24R-GB-1971979-Q",
  "V24R-GB-1971979-A",
  "V24R-GB-50920381-Q",
  "V24R-GB-50920381-A",
  "V24R-GB-50920383-Q",
  "V24R-GB-50920383-A",
  "V24R-GB-50920388-Q",
  "V24R-GB-50920388-A",
  "V24R-GB-50920397-Q",
  "V24R-GB-50920397-A",
  "V24R-GB-50920399-Q",
  "V24R-GB-50920399-A",
  "V24R-GB-53537-S",
  "V24R-GB-53784-S",
  "V24R-GB-18023-Q5-Q",
  "V24R-GB-18023-Q5-A",
  "V24R-GB-18344-FLEET-Q",
  "V24R-GB-18344-ROBLOX-A",
  "V24R-GB-18344-GOOGLE-A",
  "V24R-GB-18344-META-A",
  "V25-MY-dewan-negara-2025-03-04-Q12-turn225-Q",
  "V25-MY-dewan-negara-2025-03-04-Q12-turn225-A",
  "V25-MY-dewan-rakyat-2025-08-07-Q14-turn275-Q",
  "V25-MY-dewan-rakyat-2025-08-07-Q14-turn275-A",
  "V25-MY-dewan-rakyat-2025-10-28-Q9-turn203-Q",
  "V25-MY-dewan-rakyat-2025-10-28-Q9-turn203-A",
  "V25-MY-dewan-negara-2025-12-04-Q8-turn174-Q",
  "V25-MY-dewan-negara-2025-12-04-Q8-turn174-A",
  "V25-MY-dewan-rakyat-2026-01-22-Q2-turn31-Q",
  "V25-MY-dewan-rakyat-2026-01-22-Q2-turn31-A",
  "V25-MY-dewan-rakyat-2026-01-29-Q1-turn86-Q",
  "V25-MY-dewan-rakyat-2026-01-29-Q1-turn86-A",
  "V25-MY-dewan-negara-2026-03-03-Q8-turn127-Q",
  "V25-MY-dewan-negara-2026-03-03-Q8-turn127-A",
  "V25-MY-dewan-rakyat-2026-06-29-DEBATE-turn431-S",
  "V25-MY-dewan-rakyat-2026-06-30-Q5-turn165-Q",
  "V25-MY-dewan-rakyat-2026-06-30-Q5-turn165-A",
  "V25-MY-dewan-negara-2026-07-30-Q5-turn60-Q",
  "V25-MY-dewan-negara-2026-07-30-Q5-turn60-A",
  "V25-MY-dewan-rakyat-2026-11-17-Q6-turn174-Q",
  "V25-MY-dewan-rakyat-2026-11-17-Q6-turn174-A",
  "V25-MY-dewan-rakyat-2026-11-26-Q2-turn91-Q",
  "V25-MY-dewan-rakyat-2026-11-26-Q2-turn91-A",
  "V25-MY-dewan-rakyat-2026-12-08-Q3-turn107-Q",
  "V25-MY-dewan-rakyat-2026-12-08-Q3-turn107-A"
]) {
 const e=byID.get(id); assert.ok(e); assert.ok(!weekly(e)); assert.ok(e?.url.startsWith("https://")); assert.ok(wordCount(politics[id].text)<=50);
}
for (const [a,qs] of Object.entries({
  "V24R-GB-1821003-A": [
    "V24R-GB-1821003-Q"
  ],
  "V24R-GB-1859371-A": [
    "V24R-GB-1859371-Q"
  ],
  "V24R-GB-1859646-A": [
    "V24R-GB-1859646-Q"
  ],
  "V24R-GB-1859694-A": [
    "V24R-GB-1859694-Q"
  ],
  "V24R-GB-1859812-A": [
    "V24R-GB-1859812-Q"
  ],
  "V24R-GB-1859862-A": [
    "V24R-GB-1859862-Q"
  ],
  "V24R-GB-1860161-A": [
    "V24R-GB-1860161-Q"
  ],
  "V24R-GB-1861229-A": [
    "V24R-GB-1861229-Q"
  ],
  "V24R-GB-1861232-A": [
    "V24R-GB-1861232-Q"
  ],
  "V24R-GB-1861699-A": [
    "V24R-GB-1861699-Q"
  ],
  "V24R-GB-1862238-A": [
    "V24R-GB-1862238-Q",
    "V24R-GB-1862239-Q",
    "V24R-GB-1862240-Q",
    "V24R-GB-1862241-Q"
  ],
  "V24R-GB-1862279-A": [
    "V24R-GB-1862279-Q"
  ],
  "V24R-GB-1862396-A": [
    "V24R-GB-1862396-Q"
  ],
  "V24R-GB-1862514-A": [
    "V24R-GB-1862514-Q"
  ],
  "V24R-GB-1863000-A": [
    "V24R-GB-1863000-Q"
  ],
  "V24R-GB-1863025-A": [
    "V24R-GB-1863025-Q"
  ],
  "V24R-GB-1863508-A": [
    "V24R-GB-1863508-Q"
  ],
  "V24R-GB-1863527-A": [
    "V24R-GB-1863527-Q"
  ],
  "V24R-GB-1863696-A": [
    "V24R-GB-1863696-Q"
  ],
  "V24R-GB-1864192-A": [
    "V24R-GB-1864192-Q"
  ],
  "V24R-GB-1864214-A": [
    "V24R-GB-1864214-Q"
  ],
  "V24R-GB-1864557-A": [
    "V24R-GB-1864557-Q"
  ],
  "V24R-GB-1864618-A": [
    "V24R-GB-1864618-Q"
  ],
  "V24R-GB-1864937-A": [
    "V24R-GB-1864937-Q"
  ],
  "V24R-GB-1865084-A": [
    "V24R-GB-1865084-Q"
  ],
  "V24R-GB-1865136-A": [
    "V24R-GB-1865136-Q"
  ],
  "V24R-GB-1865138-A": [
    "V24R-GB-1865138-Q"
  ],
  "V24R-GB-1865309-A": [
    "V24R-GB-1865309-Q"
  ],
  "V24R-GB-1865318-A": [
    "V24R-GB-1865318-Q"
  ],
  "V24R-GB-1865480-A": [
    "V24R-GB-1865480-Q"
  ],
  "V24R-GB-1866058-A": [
    "V24R-GB-1866058-Q"
  ],
  "V24R-GB-1866178-A": [
    "V24R-GB-1866178-Q"
  ],
  "V24R-GB-1866200-A": [
    "V24R-GB-1866200-Q"
  ],
  "V24R-GB-1866201-A": [
    "V24R-GB-1866201-Q"
  ],
  "V24R-GB-1866370-A": [
    "V24R-GB-1866370-Q"
  ],
  "V24R-GB-1876839-A": [
    "V24R-GB-1876839-Q"
  ],
  "V24R-GB-1892322-A": [
    "V24R-GB-1892322-Q"
  ],
  "V24R-GB-1909752-A": [
    "V24R-GB-1909752-Q"
  ],
  "V24R-GB-1911215-A": [
    "V24R-GB-1911215-Q"
  ],
  "V24R-GB-1915001-A": [
    "V24R-GB-1915001-Q"
  ],
  "V24R-GB-1917661-A": [
    "V24R-GB-1917661-Q"
  ],
  "V24R-GB-1922697-A": [
    "V24R-GB-1922697-Q"
  ],
  "V24R-GB-1950201-A": [
    "V24R-GB-1950201-Q"
  ],
  "V24R-GB-1952834-A": [
    "V24R-GB-1952834-Q"
  ],
  "V24R-GB-1954571-A": [
    "V24R-GB-1954571-Q"
  ],
  "V24R-GB-1966076-A": [
    "V24R-GB-1966076-Q"
  ],
  "V24R-GB-1967289-A": [
    "V24R-GB-1967289-Q"
  ],
  "V24R-GB-1967549-A": [
    "V24R-GB-1967549-Q"
  ],
  "V24R-GB-1967946-A": [
    "V24R-GB-1967946-Q"
  ],
  "V24R-GB-1970973-A": [
    "V24R-GB-1970973-Q"
  ],
  "V24R-GB-1971979-A": [
    "V24R-GB-1971979-Q"
  ],
  "V24R-GB-50920381-A": [
    "V24R-GB-50920381-Q"
  ],
  "V24R-GB-50920383-A": [
    "V24R-GB-50920383-Q"
  ],
  "V24R-GB-50920388-A": [
    "V24R-GB-50920388-Q"
  ],
  "V24R-GB-50920397-A": [
    "V24R-GB-50920397-Q"
  ],
  "V24R-GB-50920399-A": [
    "V24R-GB-50920399-Q"
  ],
  "V25-MY-dewan-negara-2025-03-04-Q12-turn225-A": [
    "V25-MY-dewan-negara-2025-03-04-Q12-turn225-Q"
  ],
  "V25-MY-dewan-rakyat-2025-08-07-Q14-turn275-A": [
    "V25-MY-dewan-rakyat-2025-08-07-Q14-turn275-Q"
  ],
  "V25-MY-dewan-rakyat-2025-10-28-Q9-turn203-A": [
    "V25-MY-dewan-rakyat-2025-10-28-Q9-turn203-Q"
  ],
  "V25-MY-dewan-rakyat-2026-01-22-Q2-turn31-A": [
    "V25-MY-dewan-rakyat-2026-01-22-Q2-turn31-Q"
  ],
  "V25-MY-dewan-rakyat-2026-01-29-Q1-turn86-A": [
    "V25-MY-dewan-rakyat-2026-01-29-Q1-turn86-Q"
  ],
  "V25-MY-dewan-negara-2026-03-03-Q8-turn127-A": [
    "V25-MY-dewan-negara-2026-03-03-Q8-turn127-Q"
  ],
  "V25-MY-dewan-rakyat-2026-06-30-Q5-turn165-A": [
    "V25-MY-dewan-rakyat-2026-06-30-Q5-turn165-Q"
  ],
  "V25-MY-dewan-negara-2026-07-30-Q5-turn60-A": [
    "V25-MY-dewan-negara-2026-07-30-Q5-turn60-Q"
  ],
  "V25-MY-dewan-rakyat-2026-11-17-Q6-turn174-A": [
    "V25-MY-dewan-rakyat-2026-11-17-Q6-turn174-Q"
  ],
  "V25-MY-dewan-rakyat-2026-11-26-Q2-turn91-A": [
    "V25-MY-dewan-rakyat-2026-11-26-Q2-turn91-Q"
  ],
  "V25-MY-dewan-rakyat-2026-12-08-Q3-turn107-A": [
    "V25-MY-dewan-rakyat-2026-12-08-Q3-turn107-Q"
  ]
})) {
 assert.equal(byID.get(a)?.kind,"Response");
 for (const q of qs) { assert.equal(byID.get(q)?.kind,"Question"); assert.ok(related(byID.get(q)!).some(e=>e.id===a)); }
}

// Exact approved 49 historical entries, including source and reply-link validation.
const jan1Approved = [
  {
    "id": "US-FTC-2323029-20250929",
    "market": "US",
    "date": "2025-09-29",
    "kind": "Litigation",
    "url": "https://www.ftc.gov/legal-library/browse/cases-proceedings/232-3029-iconic-hearts-holdings-inc-us-v",
    "summary": "DOJ on FTC referral alleges Sendit unlawfully collected under-13 children’s data without parental notice and consent, sent fake anonymous messages to induce paid subscriptions, and misrepresented identity-reveal features. Complaint seeks injunctions and monetary relief; no final judgment identified."
  },
  {
    "id": "US-FTC-DISNEY-20251223",
    "market": "US",
    "date": "2025-12-23",
    "kind": "Enforcement",
    "url": "https://www.ftc.gov/legal-library/browse/cases-proceedings/disney",
    "summary": "Court signed $10m civil penalty order resolving COPPA allegations. Requires a 180-day implementation and ten-year maintenance of a program reviewing and marking child-directed videos on YouTube, with specified exceptions if YouTube changes its designation/age assurance and child-data controls; direct parental notice and verifiable consent subject to COPPA exceptions."
  },
  {
    "id": "US-FTC-APITOR-20250929",
    "market": "US",
    "date": "2025-09-29",
    "kind": "Enforcement",
    "url": "https://www.ftc.gov/legal-library/browse/cases-proceedings/apitor",
    "summary": "Court order resolves COPPA allegations involving a robot-toy programming app and third-party collection of children’s geolocation. Requires compliant notice and verifiable parental consent, deletion of previously collected child data subject to specified exceptions, and a $500,000 judgment suspended conditional on accurate financial representations; not a paid fine."
  },
  {
    "id": "US-FTC-NGL-20260106-REFUNDS",
    "market": "US",
    "date": "2026-01-06",
    "kind": "Implementation",
    "url": "https://www.ftc.gov/legal-library/browse/cases-proceedings/ngl",
    "summary": "FTC launched refund claims for unauthorized NGL Pro charges under prior order banning marketing anonymous messaging apps to under-18s and providing $4.5m in consumer refunds. Claims process is implementation, not a new finding or fine."
  },
  {
    "id": "US-FTC-EPIC-20250625-REFUNDS",
    "market": "US",
    "date": "2025-06-25",
    "kind": "Implementation",
    "url": "https://www.ftc.gov/legal-library/browse/cases-proceedings/1923203-epic-games-matter",
    "summary": "FTC announced over $126m in refunds to Fortnite players charged for unwanted items, reopening claims until July 9 2025. This implements the prior $245m deceptive-billing settlement; not a new penalty and not the separate COPPA court judgment."
  },
  {
    "id": "BR-ANPD-CD22-20260821-TIKTOK",
    "market": "BR",
    "date": "2026-08-21",
    "kind": "Enforcement",
    "url": "https://www.gov.br/anpd/pt-br/assuntos/deliberacoes-do-conselho-diretor/circuitos-deliberativos-ano-2026/cd-22-2026-ata.pdf/@@display-file/file",
    "summary": "ByteDance Brazil/TikTok challenged conditional compliance plan in Decision 32/2025/FIS/CGF. Board approved the plan with exception that robust age assurance follow ECA Digital implementation schedule under Decision 35/2026 and final guidance. Advertising/device identifiers remain subject to supervisory analysis and potential further measures; no new fine or final determination."
  },
  {
    "id": "BR-ANPD-CD26-20260914-TRANSPARENCY",
    "market": "BR",
    "date": "2026-09-14",
    "kind": "Deadline",
    "url": "https://www.gov.br/anpd/pt-br/assuntos/deliberacoes-do-conselho-diretor/circuitos-deliberativos-ano-2026/cd-26-2026-ata.pdf/@@display-file/file",
    "summary": "Board rejected camara-e.net request for extension, confirming Article 31 ECA Digital first transparency report deadline remained September 17, 2026. Statute self-applying; Decision 122/2026 clarified timing/minimum content without creating the duty. Detailed report regulation remained pending."
  },
  {
    "id": "KR-PIPC-TIKTOK-20260722-ORIGINAL",
    "market": "KR",
    "date": "2026-07-22",
    "kind": "Enforcement",
    "url": "https://pipc.go.kr/np/default/agenda.do?idxId=2026-0577&mCode=E030010000&op=view",
    "summary": "PIPC imposed a KRW10.306 billion administrative surcharge. It ordered lawful informed consent for third-party behavioral data used in tailored advertising, a company-wide privacy and cross-border transfer review, corrective reporting within 90 days and publication of the decision. Separately, PIPC recommended strengthened detection of suspected under-14 accounts and child-data safeguards, with a 90-day report. Recommendation is not a statutory age ban."
  },
  {
    "id": "KR-PIPC-APPLE-SIRI-20260722",
    "market": "KR",
    "date": "2026-07-22",
    "kind": "Enforcement",
    "url": "https://pipc.go.kr/np/default/agenda.do?idxId=2026-0576&mCode=E030010000&op=view",
    "summary": "PIPC imposed a KRW252 million surcharge on Apple Distribution International, the former Korean Siri operator, over voice-data processing for service improvement. In a separate decision it ordered Apple Services Pte. Ltd., the operator since October 2024, to assess data minimization, lawful grounds and cross-border transfers, implement corrections and report within 90 days of notice. No surcharge was imposed on Apple Services in that order."
  },
  {
    "id": "V32-UK-HANSARD-D7F73285-1B09-409A-B9CA-49AED9B76D10-49817094-49817097-Q",
    "market": "GB",
    "date": "2026-06-15",
    "kind": "Question",
    "url": "https://hansard-api.parliament.uk/debates/debate/D7F73285-1B09-409A-B9CA-49AED9B76D10.json#49817094",
    "summary": "Asked whether enforcement would target companies rather than parents, and how similar youth-risk features in games would be addressed."
  },
  {
    "id": "V32-UK-HANSARD-D7F73285-1B09-409A-B9CA-49AED9B76D10-49817094-49817097-A",
    "market": "GB",
    "date": "2026-06-15",
    "kind": "Response",
    "url": "https://hansard-api.parliament.uk/debates/debate/D7F73285-1B09-409A-B9CA-49AED9B76D10.json#49817097",
    "summary": "Kendall said enforcement would target companies, not children or parents. Existing OSA powers include fines and service blocking; planned social media access restrictions would coexist with targeted powers over risky features in other services. She did not answer the third question."
  },
  {
    "id": "V32-UK-HANSARD-D7F73285-1B09-409A-B9CA-49AED9B76D10-49817121-49817122-Q",
    "market": "GB",
    "date": "2026-06-15",
    "kind": "Question",
    "url": "https://hansard-api.parliament.uk/debates/debate/D7F73285-1B09-409A-B9CA-49AED9B76D10.json#49817121",
    "summary": "Asked how government would address user-generated gaming platforms with chat and risks of predators, scams and unsuitable content."
  },
  {
    "id": "V32-UK-HANSARD-D7F73285-1B09-409A-B9CA-49AED9B76D10-49817121-49817122-A",
    "market": "GB",
    "date": "2026-06-15",
    "kind": "Response",
    "url": "https://hansard-api.parliament.uk/debates/debate/D7F73285-1B09-409A-B9CA-49AED9B76D10.json#49817122",
    "summary": "Kendall said the government planned to prohibit under-16 livestreaming and stranger communication, with these features disabled by default for 16–17-year-olds. She rejected a blanket gaming ban while emphasizing targeted action on risky features. This was a policy statement, not a final regulation."
  },
  {
    "id": "V32-UK-HANSARD-D7F73285-1B09-409A-B9CA-49AED9B76D10-49817138-49817139-Q",
    "market": "GB",
    "date": "2026-06-15",
    "kind": "Question",
    "url": "https://hansard-api.parliament.uk/debates/debate/D7F73285-1B09-409A-B9CA-49AED9B76D10.json#49817138",
    "summary": "Asked about chatbot misinformation and harmful health advice beyond sexualized interactions, including eating disorders."
  },
  {
    "id": "V32-UK-HANSARD-D7F73285-1B09-409A-B9CA-49AED9B76D10-49817138-49817139-A",
    "market": "GB",
    "date": "2026-06-15",
    "kind": "Response",
    "url": "https://hansard-api.parliament.uk/debates/debate/D7F73285-1B09-409A-B9CA-49AED9B76D10.json#49817139",
    "summary": "Kendall said further proposals would follow in July. She opposed harmful chatbot advice while recognizing potential benefits of appropriately regulated therapeutic services. No specific new duty was announced in this response."
  },
  {
    "id": "V32-UK-HANSARD-D7F73285-1B09-409A-B9CA-49AED9B76D10-49817171-49817172-Q",
    "market": "GB",
    "date": "2026-06-15",
    "kind": "Question",
    "url": "https://hansard-api.parliament.uk/debates/debate/D7F73285-1B09-409A-B9CA-49AED9B76D10.json#49817171",
    "summary": "Asked whether government had assessed the impact of planned feature restrictions on British game studios relying on multiplayer communication."
  },
  {
    "id": "V32-UK-HANSARD-D7F73285-1B09-409A-B9CA-49AED9B76D10-49817171-49817172-A",
    "market": "GB",
    "date": "2026-06-15",
    "kind": "Response",
    "url": "https://hansard-api.parliament.uk/debates/debate/D7F73285-1B09-409A-B9CA-49AED9B76D10.json#49817172",
    "summary": "Kendall reiterated games were excluded from the blanket ban, with narrower focus on strangers contacting children outside gameplay and moving them to messaging services for grooming. She did not provide an impact assessment."
  },
  {
    "id": "V32-JP-COMMITTEE-121713950X00320250324-113-114-Q",
    "market": "JP",
    "date": "2025-03-24",
    "kind": "Question",
    "url": "https://kokkai.ndl.go.jp/txt/121713950X00320250324/113",
    "summary": "Asked about Japanese minors reportedly recruited through game chat into overseas fraud operations and requested rescue measures."
  },
  {
    "id": "V32-JP-COMMITTEE-121713950X00320250324-113-114-A",
    "market": "JP",
    "date": "2025-03-24",
    "kind": "Response",
    "url": "https://kokkai.ndl.go.jp/txt/121713950X00320250324/114",
    "summary": "Foreign Ministry official Iwamoto said warnings and police-coordinated referral information had been strengthened and arrangements for prompt Thai/Myanmar notification of discovered Japanese nationals were being developed. No new platform obligation was announced."
  },
  {
    "id": "V32-JP-COMMITTEE-122105367X00620260512-138-139-Q",
    "market": "JP",
    "date": "2026-05-12",
    "kind": "Question",
    "url": "https://kokkai.ndl.go.jp/txt/122105367X00620260512/138",
    "summary": "Asked how age checks under proposed child privacy amendments would be made effective and differentiated by service and risk."
  },
  {
    "id": "V32-JP-COMMITTEE-122105367X00620260512-138-139-A",
    "market": "JP",
    "date": "2026-05-12",
    "kind": "Response",
    "url": "https://kokkai.ndl.go.jp/txt/122105367X00620260512/139",
    "summary": "PPC official Sawaki said one uniform age-check method would not suit diverse services. Planned guidance would identify relevant factors, including sensitive data, impact severity and predictability of harm, to help providers determine appropriate verification. Bill-stage discussion."
  },
  {
    "id": "V32-JP-COMMITTEE-122105367X00620260512-140-141-Q",
    "market": "JP",
    "date": "2026-05-12",
    "kind": "Question",
    "url": "https://kokkai.ndl.go.jp/txt/122105367X00620260512/140",
    "summary": "Requested prompt age-check guidance and asked whether amended privacy rules would distinguish non-identifying facial analysis from identification-enabled feature data."
  },
  {
    "id": "V32-JP-COMMITTEE-122105367X00620260512-140-141-A",
    "market": "JP",
    "date": "2026-05-12",
    "kind": "Response",
    "url": "https://kokkai.ndl.go.jp/txt/122105367X00620260512/141",
    "summary": "Sawaki distinguished identification-enabled facial feature data from other images subject to ordinary privacy rules. The bill proposed more specific notice, cessation requests without proving unlawfulness and exclusion from the third-party opt-out exception for covered facial feature data."
  },
  {
    "id": "V32-IN-RS-269-318337-Q",
    "market": "IN",
    "date": "2025-12-05",
    "kind": "Question",
    "url": "https://sansad.in/getFile/annex/269/AS64_A3TWCA.pdf?source=pqars",
    "summary": "Asked about a proposed AI hub, IndiaAI Mission support and measures enabling responsible AI collaboration between government, academia and startups."
  },
  {
    "id": "V32-IN-RS-269-318337-A",
    "market": "IN",
    "date": "2025-12-05",
    "kind": "Response",
    "url": "https://sansad.in/getFile/annex/269/AS64_A3TWCA.pdf?source=pqars",
    "summary": "Vaishnaw cited the Safe and Trusted AI pillar and 13 selected projects covering areas including machine unlearning, bias mitigation, auditing and risk testing. These were mission measures, not new binding platform obligations."
  },
  {
    "id": "V32-IN-RS-271-326986-Q",
    "market": "IN",
    "date": "2026-07-31",
    "kind": "Question",
    "url": "https://sansad.in/getFile/annex/271/AU1500_PBR1EH.pdf?source=pqars",
    "summary": "Asked about inappropriate online material, removal action and government policy on Instagram advertising."
  },
  {
    "id": "V32-IN-RS-271-326986-A",
    "market": "IN",
    "date": "2026-07-31",
    "kind": "Response",
    "url": "https://sansad.in/getFile/annex/271/AU1500_PBR1EH.pdf?source=pqars",
    "summary": "Prasada described IT Act offenses and IT Rules due diligence, including restrictions on harmful child content and intermediary loss of safe-harbor protection for noncompliance. The reply cited recent three-hour removal requirements following a qualifying order or reasoned notice."
  },
  {
    "id": "V32-MY:dewan-rakyat:2025-08-11:V32A:turn369-Q",
    "market": "MY",
    "date": "2025-08-11",
    "kind": "Question",
    "url": "https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2025-08-11#369",
    "summary": "Proposed cross-ministry social media content guidance, warnings, distribution limits for repeat offenders and restrictions on severe harmful influencer conduct, citing youth education and values."
  },
  {
    "id": "V32-MY:dewan-rakyat:2025-07-29:V32B:turn17-Q",
    "market": "MY",
    "date": "2025-07-29",
    "kind": "Question",
    "url": "https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2025-07-29#17",
    "summary": "Asked how MCMC investigates complaints about social media statements."
  },
  {
    "id": "V32-MY:dewan-rakyat:2025-07-29:V32B:turn17-A",
    "market": "MY",
    "date": "2025-07-29",
    "kind": "Response",
    "url": "https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2025-07-29#19",
    "summary": "Communications Minister Fahmi described FIR-based investigations under CMA section 233, judicial warrants or police cooperation, attendance and statement powers, evidence seizure and forensic checks, followed by referral to the Deputy Public Prosecutor. This describes existing procedure, not a new sanction."
  },
  {
    "id": "V32-SG:2025-10-14:MHA:HTML:whether-meta-complied-with-implementation-directive-issued-by-the-online-criminal-harms-act-competent-authority-by-30-september-2025-Q",
    "market": "SG",
    "date": "2025-10-14",
    "kind": "Question",
    "url": "https://www.mha.gov.sg/media-room/newsroom/whether-meta-complied-with-implementation-directive-issued-by-the-online-criminal-harms-act-competent-authority-by-30-september-2025/",
    "summary": "Asked whether Meta complied with the September 30 directive, what measures it implemented and whether similar directions would cover other platforms."
  },
  {
    "id": "V32-SG:2025-10-14:MHA:HTML:whether-meta-complied-with-implementation-directive-issued-by-the-online-criminal-harms-act-competent-authority-by-30-september-2025-A",
    "market": "SG",
    "date": "2025-10-14",
    "kind": "Response",
    "url": "https://www.mha.gov.sg/media-room/newsroom/whether-meta-complied-with-implementation-directive-issued-by-the-online-criminal-harms-act-competent-authority-by-30-september-2025/",
    "summary": "Shanmugam said Facebook must strengthen prevention of impersonation scam ads featuring government officeholders, remove impersonating accounts/pages and prioritize Singapore users’ reports. Compliance assessment would follow documentation due October 31. No finding was made; other directives would depend on scam trends."
  },
  {
    "id": "V33-CA-45-1-CHPC-57-13750930-Q",
    "market": "CA",
    "date": "2026-12-01",
    "kind": "Question",
    "url": "https://www.ourcommons.ca/documentviewer/en/45-1/CHPC/meeting-57/evidence#13750930",
    "summary": "Questioned absence of statutory age-appropriate safeguards, noting later commission standards."
  },
  {
    "id": "V33-CA-45-1-CHPC-57-13750930-A",
    "market": "CA",
    "date": "2026-12-01",
    "kind": "Response",
    "url": "https://www.ourcommons.ca/documentviewer/en/45-1/CHPC/meeting-57/evidence#13750940",
    "summary": "Miller pointed to proposed section 21 and argued that technical protective features should be developed by the regulator, while Parliament sets the age restriction."
  },
  {
    "id": "V33-CA-45-1-CHPC-57-13751155-Q",
    "market": "CA",
    "date": "2026-12-01",
    "kind": "Question",
    "url": "https://www.ourcommons.ca/documentviewer/en/45-1/CHPC/meeting-57/evidence#13751155",
    "summary": "Asked why some platforms and services are excluded, highlighting harm following contact via video game chat."
  },
  {
    "id": "V33-CA-45-1-CHPC-57-13751155-A",
    "market": "CA",
    "date": "2026-12-01",
    "kind": "Response",
    "url": "https://www.ourcommons.ca/documentviewer/en/45-1/CHPC/meeting-57/evidence#13751163",
    "summary": "Miller identified video games including Roblox as candidates for potential expedited inclusion after the commission is established, expressed openness to amendments, and linked regulatory exposure to the extent of harmful social interaction."
  },
  {
    "id": "V33-CA-45-1-CHPC-57-13751177-Q",
    "market": "CA",
    "date": "2026-12-01",
    "kind": "Question",
    "url": "https://www.ourcommons.ca/documentviewer/en/45-1/CHPC/meeting-57/evidence#13751177",
    "summary": "Asked how the proposed commission could respond to expanding AI risks."
  },
  {
    "id": "V33-CA-45-1-CHPC-57-13751177-A",
    "market": "CA",
    "date": "2026-12-01",
    "kind": "Response",
    "url": "https://www.ourcommons.ca/documentviewer/en/45-1/CHPC/meeting-57/evidence#13751187",
    "summary": "Miller said government included AI in response to international development, and that a flexible regulator is needed, but the commission cannot regulate every internet problem."
  },
  {
    "id": "V33-CA-45-1-CHPC-57-13751369-Q",
    "market": "CA",
    "date": "2026-12-01",
    "kind": "Question",
    "url": "https://www.ourcommons.ca/documentviewer/en/45-1/CHPC/meeting-57/evidence#13751369",
    "summary": "Asked whether independent research access could be included to verify platforms’ safety performance."
  },
  {
    "id": "V33-CA-45-1-CHPC-57-13751369-A",
    "market": "CA",
    "date": "2026-12-01",
    "kind": "Response",
    "url": "https://www.ourcommons.ca/documentviewer/en/45-1/CHPC/meeting-57/evidence#13751378",
    "summary": "Miller expressed openness to an amendment, subject to details, and noted provisions for research access; he did not commit to a specific amendment."
  },
  {
    "id": "V33-CA-45-1-CHPC-57-13751384-Q",
    "market": "CA",
    "date": "2026-12-01",
    "kind": "Question",
    "url": "https://www.ourcommons.ca/documentviewer/en/45-1/CHPC/meeting-57/evidence#13751384",
    "summary": "Asked whether the commission would be independent from the minister, comparable to the CRTC."
  },
  {
    "id": "V33-CA-45-1-CHPC-57-13751384-A",
    "market": "CA",
    "date": "2026-12-01",
    "kind": "Response",
    "url": "https://www.ourcommons.ca/documentviewer/en/45-1/CHPC/meeting-57/evidence#13751390",
    "summary": "Miller broadly agreed with the comparison and stated the commission would not be led by him."
  },
  {
    "id": "V33-CA-45-1-CHPC-57-13751409-Q",
    "market": "CA",
    "date": "2026-12-01",
    "kind": "Question",
    "url": "https://www.ourcommons.ca/documentviewer/en/45-1/CHPC/meeting-57/evidence#13751409",
    "summary": "Asked how the bill would address contact with minors that moves onto other communications services."
  },
  {
    "id": "V33-CA-45-1-CHPC-57-13751409-A",
    "market": "CA",
    "date": "2026-12-01",
    "kind": "Response",
    "url": "https://www.ourcommons.ca/documentviewer/en/45-1/CHPC/meeting-57/evidence#13751419",
    "summary": "Miller confirmed text messaging was consciously excluded to protect confidentiality and freedom of expression, while acknowledging that harmful conduct can occur on such services."
  },
  {
    "id": "V33-CA-45-1-CHPC-57-13751426-Q",
    "market": "CA",
    "date": "2026-12-01",
    "kind": "Question",
    "url": "https://www.ourcommons.ca/documentviewer/en/45-1/CHPC/meeting-57/evidence#13751426",
    "summary": "Asked whether stranger contact with minors could be prohibited absent parental permission, including in messaging or gaming chat."
  },
  {
    "id": "V33-CA-45-1-CHPC-57-13751426-A",
    "market": "CA",
    "date": "2026-12-01",
    "kind": "Response",
    "url": "https://www.ourcommons.ca/documentviewer/en/45-1/CHPC/meeting-57/evidence#13751428",
    "summary": "Miller said he personally favored such protection but that it was not included in the bill."
  },
  {
    "id": "V33-CA-45-1-CHPC-57-13751436-Q",
    "market": "CA",
    "date": "2026-12-01",
    "kind": "Question",
    "url": "https://www.ourcommons.ca/documentviewer/en/45-1/CHPC/meeting-57/evidence#13751436",
    "summary": "Asked how parents would retain agency when the commission sets under-16 platform safeguards."
  },
  {
    "id": "V33-CA-45-1-CHPC-57-13751436-A",
    "market": "CA",
    "date": "2026-12-01",
    "kind": "Response",
    "url": "https://www.ourcommons.ca/documentviewer/en/45-1/CHPC/meeting-57/evidence#13751439",
    "summary": "Miller argued for a systemic approach and accessible, functioning parental tools, with parents able to impose stricter rules than statutory baselines."
  },
  {
    "id": "KR-PIPC-2026-222-459",
    "market": "KR",
    "date": "2026-11-11",
    "kind": "Enforcement",
    "url": "https://pipc.go.kr/np/default/agenda.do?idxId=2026-0896&mCode=E030010000&op=view",
    "summary": "PIPC found the game developer was late notifying affected users and reporting the April 6 accidental exposure of 2,841 customer email addresses. It ordered a breach-response system incorporating notification procedures and a 60-day implementation report. The administrative fine was waived; no paid penalty. Not a general gaming-specific safety duty."
  }
]
for(const x of jan1Approved){const e=byID.get(x.id)!;assert.ok(e, x.id);assert.equal(e.market,x.market);assert.equal(e.date,x.date);assert.equal(e.kind,x.kind);assert.equal(e.url,x.url);assert.equal(e.summary,x.summary);assert.equal((e as typeof e & {historical_not_new?:boolean}).historical_not_new,true);assert.ok(!weekly(e));if(x.kind==='Question'||x.kind==='Response'){assert.ok(e.actor);assert.equal(politics[x.id].text,x.summary)}}
for(const [a,qs] of Object.entries({
  "V32-UK-HANSARD-D7F73285-1B09-409A-B9CA-49AED9B76D10-49817094-49817097-A": [
    "V32-UK-HANSARD-D7F73285-1B09-409A-B9CA-49AED9B76D10-49817094-49817097-Q"
  ],
  "V32-UK-HANSARD-D7F73285-1B09-409A-B9CA-49AED9B76D10-49817121-49817122-A": [
    "V32-UK-HANSARD-D7F73285-1B09-409A-B9CA-49AED9B76D10-49817121-49817122-Q"
  ],
  "V32-UK-HANSARD-D7F73285-1B09-409A-B9CA-49AED9B76D10-49817138-49817139-A": [
    "V32-UK-HANSARD-D7F73285-1B09-409A-B9CA-49AED9B76D10-49817138-49817139-Q"
  ],
  "V32-UK-HANSARD-D7F73285-1B09-409A-B9CA-49AED9B76D10-49817171-49817172-A": [
    "V32-UK-HANSARD-D7F73285-1B09-409A-B9CA-49AED9B76D10-49817171-49817172-Q"
  ],
  "V32-JP-COMMITTEE-121713950X00320250324-113-114-A": [
    "V32-JP-COMMITTEE-121713950X00320250324-113-114-Q"
  ],
  "V32-JP-COMMITTEE-122105367X00620260512-138-139-A": [
    "V32-JP-COMMITTEE-122105367X00620260512-138-139-Q"
  ],
  "V32-JP-COMMITTEE-122105367X00620260512-140-141-A": [
    "V32-JP-COMMITTEE-122105367X00620260512-140-141-Q"
  ],
  "V32-IN-RS-269-318337-A": [
    "V32-IN-RS-269-318337-Q"
  ],
  "V32-IN-RS-271-326986-A": [
    "V32-IN-RS-271-326986-Q"
  ],
  "V32-MY:dewan-rakyat:2025-07-29:V32B:turn17-A": [
    "V32-MY:dewan-rakyat:2025-07-29:V32B:turn17-Q"
  ],
  "V32-SG:2025-10-14:MHA:HTML:whether-meta-complied-with-implementation-directive-issued-by-the-online-criminal-harms-act-competent-authority-by-30-september-2025-A": [
    "V32-SG:2025-10-14:MHA:HTML:whether-meta-complied-with-implementation-directive-issued-by-the-online-criminal-harms-act-competent-authority-by-30-september-2025-Q"
  ],
  "V33-CA-45-1-CHPC-57-13750930-A": [
    "V33-CA-45-1-CHPC-57-13750930-Q"
  ],
  "V33-CA-45-1-CHPC-57-13751155-A": [
    "V33-CA-45-1-CHPC-57-13751155-Q"
  ],
  "V33-CA-45-1-CHPC-57-13751177-A": [
    "V33-CA-45-1-CHPC-57-13751177-Q"
  ],
  "V33-CA-45-1-CHPC-57-13751369-A": [
    "V33-CA-45-1-CHPC-57-13751369-Q"
  ],
  "V33-CA-45-1-CHPC-57-13751384-A": [
    "V33-CA-45-1-CHPC-57-13751384-Q"
  ],
  "V33-CA-45-1-CHPC-57-13751409-A": [
    "V33-CA-45-1-CHPC-57-13751409-Q"
  ],
  "V33-CA-45-1-CHPC-57-13751426-A": [
    "V33-CA-45-1-CHPC-57-13751426-Q"
  ],
  "V33-CA-45-1-CHPC-57-13751436-A": [
    "V33-CA-45-1-CHPC-57-13751436-Q"
  ]
})){assert.deepEqual(verifiedGovernmentLinks[a],qs);assert.ok(qs.every(q=>related(byID.get(q)!).some(e=>e.id===a)))}

const currentSourceReview = new Set(["US-NY-RAISE-20270101", "US-IL-104-0538-20270101", "US-NY-NETCHOICE-SAFE-DESIGN-20261231", "AU-IGA72-20270101"])
for(const i of reviewedBackfill46.items){assert.ok(byID.has(i.id));assert.equal(i.historical_not_new,!currentSourceReview.has(i.id));assert.ok(!i.alert);assert.ok(politics[i.id]);assert.ok(!weekly(byID.get(i.id)!))}

assert.equal(historicalCoverageAudit.markets.length,23)
assert.equal(historicalCoverageAudit.markets.reduce((a,m)=>a+m.privateTypedRecords,0),historicalCoverageAudit.privateTypedRecords)
assert.equal(historicalCoverageAudit.markets.reduce((a,m)=>a+m.legacyOriginalSourceGaps,0),historicalCoverageAudit.legacyOriginalSourceGaps)
assert.ok(events.length>=historicalCoverageAudit.publicDevelopmentsAtSnapshot)
assert.ok(historicalCoverageAudit.boundedSources.malaysia.retrieved<=historicalCoverageAudit.boundedSources.malaysia.identified)
assert.ok(historicalCoverageAudit.boundedSources.pakistan.pagesWithSubstantialText<=historicalCoverageAudit.boundedSources.pakistan.pages)
assert.equal(historicalCoverageAudit.boundedSources.nepal.house+historicalCoverageAudit.boundedSources.nepal.senate+historicalCoverageAudit.boundedSources.nepal.committee,historicalCoverageAudit.boundedSources.nepal.identifiedMeetingDetails)
assert.ok(historicalCoverageAudit.boundedSources.nepal.monthlyRoutesRetrieved<=historicalCoverageAudit.boundedSources.nepal.monthlyRoutesAttempted)

assert.ok(verifiedGovernmentLinks['AU-QA-20250730-SM-A'].includes('AU-QA-20250730-SM-Q'))

assert.ok(historicalCoverageAudit.legacyMissingSourceHashes<=historicalCoverageAudit.legacyOriginalSourceGaps)
assert.equal(historicalCoverageAudit.boundedSources.australia.finalRenderings+historicalCoverageAudit.boundedSources.australia.proofRenderings,historicalCoverageAudit.boundedSources.australia.flaggedHousePairsMatched)
assert.equal(historicalCoverageAudit.boundedSources.saudiArabia.sittingReportsRetrieved,historicalCoverageAudit.boundedSources.saudiArabia.identifiedSittingReports)
assert.equal(byID.get('AU-QA-20250730-SM-Q')?.url,'https://live.reps.gov.au/docs/hansard/2025-07-30?from=list#hs-house-85')
assert.equal(byID.get('AU-QA-20250730-SM-A')?.url,'https://live.reps.gov.au/docs/hansard/2025-07-30?from=list#hs-house-86')
assert.equal(byID.get('AU-DEEP-H-2026-06-30-67-2')?.url,'https://live.reps.gov.au/docs/hansard/2026-06-30?from=list#hs-house-70')
assert.equal(byID.get('AU-DEEP-H-2026-06-30-68-1')?.url,'https://live.reps.gov.au/docs/hansard/2026-06-30?from=list#hs-house-71')
assert.equal(byID.get('AU-AI-MIRROR-H-2026-09-08-40-2')?.url,'https://live.reps.gov.au/docs/hansard/2026-09-08?from=list#hs-house-42')
assert.equal(byID.get('AU-AI-MIRROR-H-2026-09-08-41-1')?.url,'https://live.reps.gov.au/docs/hansard/2026-09-08?from=list#hs-house-43')
assert.equal(byID.get('AU-AI-MIRROR-H-2026-10-12-88-2')?.url,'https://live.reps.gov.au/docs/hansard/2026-10-12?from=list#hs-house-202')
assert.equal(byID.get('AU-AI-MIRROR-H-2026-10-12-89-1')?.url,'https://live.reps.gov.au/docs/hansard/2026-10-12?from=list#hs-house-203')
assert.equal(byID.get('AU-HR-20261124-0099-Q')?.url,'https://live.reps.gov.au/docs/hansard/2026-11-24?from=list#hs-house-55')
assert.equal(byID.get('AU-HR-20261124-0099-A')?.url,'https://live.reps.gov.au/docs/hansard/2026-11-24?from=list#hs-house-56')

assert.equal(byID.get("AU-DEEP-H-2025-09-01-81-2")?.url,"https://live.reps.gov.au/docs/hansard/2025-09-01?from=list#hs-house-90")
assert.equal(byID.get("AU-DEEP-H-2025-09-01-82-1")?.url,"https://live.reps.gov.au/docs/hansard/2025-09-01?from=list#hs-house-91")
assert.equal(byID.get("AU-QA-20250904-AI-Q")?.url,"https://live.reps.gov.au/docs/hansard/2025-09-04?from=list#hs-house-96")
assert.equal(byID.get("AU-QA-20250904-AI-A")?.url,"https://live.reps.gov.au/docs/hansard/2025-09-04?from=list#hs-house-97")
assert.equal(byID.get("AU-DEEP-H-2026-02-10-40-2")?.url,"https://live.reps.gov.au/docs/hansard/2026-02-10?from=list#hs-house-45")
assert.equal(byID.get("AU-DEEP-H-2026-02-10-41-1")?.url,"https://live.reps.gov.au/docs/hansard/2026-02-10?from=list#hs-house-46")
assert.equal(byID.get("AU-MIRROR-20260305-STEGGALL-Q")?.url,"https://live.reps.gov.au/docs/hansard/2026-03-05?from=list#hs-house-57")
assert.equal(byID.get("AU-MIRROR-20260305-ALBANESE-A")?.url,"https://live.reps.gov.au/docs/hansard/2026-03-05?from=list#hs-house-58")
assert.equal(byID.get("AU-MIRROR-20260305-WELLS-A")?.url,"https://live.reps.gov.au/docs/hansard/2026-03-05?from=list#hs-house-59")
assert.equal(byID.get("AU-AI-MIRROR-H-2026-06-04-113-2")?.url,"https://live.reps.gov.au/docs/hansard/2026-06-04?from=list#hs-house-117")
assert.equal(byID.get("AU-AI-MIRROR-H-2026-06-04-114-1")?.url,"https://live.reps.gov.au/docs/hansard/2026-06-04?from=list#hs-house-118")
assert.equal(byID.get("AU-DEEP-H-2026-06-29-86-2")?.url,"https://live.reps.gov.au/docs/hansard/2026-06-29?from=list#hs-house-96")
assert.equal(byID.get("AU-DEEP-H-2026-06-29-87-1")?.url,"https://live.reps.gov.au/docs/hansard/2026-06-29?from=list#hs-house-97")
assert.equal(byID.get("AU-MIRROR-20251029-RYAN")?.url,"https://live.reps.gov.au/docs/hansard/2025-10-29?from=list#hs-house-117")
assert.equal(byID.get("AU-MIRROR-20251029-REPACHOLI")?.url,"https://live.reps.gov.au/docs/hansard/2025-10-29?from=list#hs-house-121")
assert.equal(byID.get("AU-MIRROR-20251029-BRISKEY")?.url,"https://live.reps.gov.au/docs/hansard/2025-10-29?from=list#hs-house-123")
assert.equal(byID.get("AU-AI-MIRROR-H-2026-06-30-22-1")?.url,"https://live.reps.gov.au/docs/hansard/2026-06-30?from=list#hs-house-25")
assert.equal(byID.get("AU-DEEP-H-2026-06-30-112-1")?.url,"https://live.reps.gov.au/docs/hansard/2026-06-30?from=list#hs-house-117")
assert.equal(byID.get("AU-DEEP-H-2026-06-30-118-1")?.url,"https://live.reps.gov.au/docs/hansard/2026-06-30?from=list#hs-house-123")
assert.equal(byID.get("AU-DEEP-H-2026-06-30-122-1")?.url,"https://live.reps.gov.au/docs/hansard/2026-06-30?from=list#hs-house-127")
assert.equal(byID.get("AU-AI-MIRROR-H-2026-07-01-22-1")?.url,"https://live.reps.gov.au/docs/hansard/2026-07-01?from=list#hs-house-31")
assert.equal(byID.get("AU-DEEP-H-2026-07-01-23-1")?.url,"https://live.reps.gov.au/docs/hansard/2026-07-01?from=list#hs-house-32")
assert.equal(historicalCoverageAudit.boundedSources.australia.allDailyBodies,historicalCoverageAudit.boundedSources.australia.catalog48Total+historicalCoverageAudit.boundedSources.australia.catalog47Early2025Total)
assert.equal(historicalCoverageAudit.boundedSources.australia.allDailyBodies,historicalCoverageAudit.boundedSources.australia.allFinalDays+historicalCoverageAudit.boundedSources.australia.allProofDays)
