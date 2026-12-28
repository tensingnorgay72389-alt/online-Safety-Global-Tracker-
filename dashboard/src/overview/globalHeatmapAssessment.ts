import history from '../explore/reviewedHistory.json' with { type: 'json' }
import acquisition from '../explore/globalBaselineSnapshot.json' with { type: 'json' }
import audit from '../explore/globalBaselineReview.json' with { type: 'json' }

type Lens = 'safety' | 'ai'
type Sector = 'Social media' | 'Video games' | 'AI companions' | 'General / other'
type Band = 'red' | 'amber' | 'purple' | 'teal' | 'grey'
const s: Sector = 'Social media'
const g: Sector = 'Video games'
const a: Sector = 'General / other'
type Decision = [market: string, ref: string, band: Band, sectors: Sector[], why: string, gap: string]

// Deliberate, reference-specific decisions, not keyword classification. The
// recorded status controls the category; collection volume never establishes law.
const safety: Decision[] = [
  ['PE','PE-CHILD-DIGITAL-498-819-825-2026','teal',[s,g],'The committee approved a child digital safety report; original proposals include account age checks and an explicit game loot-box prohibition.','Final consolidated text and parliamentary passage are not verified.'],
  ['NO','NO-SOME-PROP40-2026','teal',[s],'The introduced bill would set a minimum social media account age and require safeguards against exploitative design.','No passage established. The DSA incorporation bill remains proposed.'],
  ['NZ','NZ-ONLINE-SAFETY-339-2026','teal',[s],'Bill 339-1 would require age assurance, child risk assessments and safeguards on qualifying platforms.','An introduced bill, not binding law. General harmful communications host procedures are separate.'],
  ['IL','IL-MINORS-508-26-2026','teal',[s,g],'The bill proposes age checks and app access restrictions for minors, explicitly including online games.','Private member bill; no enactment verified.'],
  ['CH','CH-JSFVG-2022','purple',[g,s],'The enacted youth protection law provides game age ratings, access checks and platform safeguards in phases.','The reviewed commencement order does not establish that the second phase of provider duties applies.'],
  ['CH','CH-KOMPG-DRAFT-2025','teal',[s],'The preliminary communications platform bill proposes content reporting and transparency rules.','Consultation concluded; no final text or passage verified.'],
  ['UA','UA-PLATFORM-11115-2024','teal',[s],'Bill 11115 proposes platform terms, complaint mechanisms and restrictions on specified unlawful user content.','Still awaiting consideration in the reviewed record.'],
  ['RU','RU-149-FZ-2006','purple',[s],'Article 10.6 of the reviewed law imposes social network content monitoring, reporting and transparency duties.','The direct consolidated 2026 text was unavailable; documented content restrictions do not alone establish qualifying provider enforcement.'],
  ['GE','GE-VSP-CODE-6-2024','amber',[s],'Binding video-sharing platform rules took effect January 1, 2025, including age checks, parental controls and harmful-content safeguards.','No qualifying provider enforcement verified in the reviewed sources.'],
  ['KZ','KZ-PLATFORM-18-2023','amber',[s],'The online platform law requires complaint handling, prompt child cyberbullying removal on authority order, transparency and child safety.','No qualifying provider action verified in the reviewed sources.'],
  ['LK','LK-OSA-9-2024','amber',[s],'The Online Safety Act enables orders to services to remove or disable access to specified prohibited statements, with judicial procedures.','A repeal bill reached second reading; repeal and a provider enforcement history were not established.'],
  ['CL','CL-LAW-20756-GAME','amber',[g],'Game-specific law requires violence labeling and age-based sale and rental restrictions, including commercial platform labels.','Online identity verification duties are not established beyond the reviewed text. No qualifying provider action verified.'],
  ['NG','NG-NITDA-COP-2022','purple',[s],'The signed regulator code specifies content removal, risk treatment and controls against inappropriate content for children.','The legal enforceability and current implementation of the code require confirmation.'],
  ['EC','EC-CHILD-SOCIAL-BILL-2026','teal',[s],'The bill would restrict under-13 access and require age checks, consent and parental controls for ages 13 to 15.','First debate recorded; passage not verified.'],
  ['DO','DO-PL06374-2026','teal',[s],'The pending bill proposes under-15 age and consent checks, default parental controls and annual child safety assessments.','No enactment verified.'],
  ['PA','PA-PL426-2025','teal',[s],'The draft requires digital service child safeguards, risk assessment, age assurance and six-monthly transparency reports.','First debate approved; no final passage verified.'],
  ['BO','BO-LAW-1636-2025','amber',[s,g],'The gazetted law provides court-ordered platform removal of profiles and material implicated in digital sexual violence against children; games with social interaction are expressly included.','No broad play restrictions; no qualifying provider enforcement verified.'],
  ['CO','CO-LAW-2489-2025','purple',[s,g],'The child safety framework directs government to supervise provider cooperation on age assurance, parental tools and safer product development.','Implementation standards and specific binding provider duties remain to be confirmed.'],
  ['AZ','AZ-AGE-SOCIAL-2026','purple',[s],'Enacted amendments prescribe under-16 account limits, age checks and guardian controls.','The core duties were scheduled to commence 12 months after publication, rather than immediately.'],
  ['MM','MM-CYBER-1-2025','amber',[s],'The effective cybersecurity law requires covered digital platforms to remove specified harmful and unlawful material and comply with registration conditions.','No qualifying provider enforcement verified in the reviewed sources.'],
  ['UZ','UZ-CHILD-444-2017','amber',[g],'The binding child-information law explicitly includes computer games and requires prescribed age classification and labeling before circulation.','No qualifying provider enforcement verified.'],
  ['TZ','TZ-OC-GN57-2025','amber',[s],'The binding amendment requires social media platform owners to establish filtering and removal processes for prohibited material.','Current consolidated rules and provider enforcement require a further check.'],
  ['CM','CM-COP-2023-009','purple',[s],'The enacted child online protection charter addresses safety measures, harmful content, reporting and account suspension directions.','The exact commencement and a qualifying provider decision remain unverified.'],
  ['CI','CI-VSP-2022-979','purple',[s],'The promulgated video-sharing platform law requires measures protecting minors and the public against specified harmful material.','The publication and commencement dates were not independently confirmed.'],
  ['GA','GA-SOCIAL-2026','amber',[s],'The ratified digital platform law prescribes formal user identification, under-16 account restrictions and age controls for adult content.','Phased technical compliance and enforcement under the ratified law require review. Earlier blanket network suspensions are not counted.'],
  ['GQ','GQ-LAW7-2024-SOCIAL','amber',[s],'The law, confirmed in force July 1, 2026, requires identified social profiles, technical blocking tools and reporting of suspected crimes.','No qualifying named provider penalty verified.'],
  ['MN','MN-CHILD-ONLINE-A53-2025','purple',[s],'The joint ministerial order provides content age labeling and child harm reporting and restrictions.','The scope as applied to specific services and enforcement remains unverified.'],
  ['IQ','IQ-GAME-REG-2025','purple',[s,g],'The published games regulation provides licensing, game age classification and streaming platform removal and verification requirements.','The commencement date has not been independently confirmed.'],
  ['IS','IS-GAMES-62-2006','amber',[g],'The in-force law restricts sale and distribution of violent or seriously welfare-threatening games to minors and requires age assessments.','No qualifying provider enforcement verified.'],
  ['RS','RS-VSP-RULEBOOK-2024','amber',[s],'The in-force rulebook supplements video-sharing provider safety measures under the Electronic Media Act.','No qualifying provider enforcement verified.'],
  ['AL','AL-VSP-128-2024','amber',[s],'The binding regulator decision sets specific video-sharing platform safeguards under the amended Audiovisual Media Act.','No qualifying provider enforcement verified.'],
  ['BA','BA-VSP-96-2023','amber',[s],'Binding rules regulate video-sharing provider protection against harmful content.','No qualifying provider enforcement verified.'],
  ['MK','MK-VSP-AMEND-154-2023','amber',[s],'The effective audiovisual services amendment establishes safeguards for video-sharing platforms.','No qualifying provider enforcement verified.'],
  ['ME','ME-VSP-ACT-54-2024','amber',[s],'The effective audiovisual services law establishes video-sharing platform duties.','No qualifying provider enforcement verified.'],
  ['MD','MD-VSP-CODE-LP125-2025','amber',[s],'The audiovisual code amendment took effect June 24, 2026, with specific safeguards for video-sharing services.','No qualifying provider enforcement verified.'],
  ['LI','LI-VSP-MEDIENG-2025','amber',[s],'The current Media Act and Ordinance impose video-sharing safeguards.','No qualifying provider enforcement verified; separate EEA DSA incorporation is not assumed.'],
  ['AD','AD-CHILD-DIGITAL-2026','purple',[s],'Parliament approved restrictions on under-16 social media access and parental controls.','Final publication and commencement have not been verified.'],
  ['VE','VE-HATE-LAW-2017','amber',[s],'The enacted law mandates preventive measures by social network administrators and removal of specified incitement content.','A TikTok fine is recorded separately; the specific legal basis must be verified before treating it as enforcement under this law.'],
  ['NP','NP-SOCIAL-2080','amber',[s],'The official social network directive prescribes platform registration, complaint handling and prohibited-content safeguards.','A registration-based blocking direction is documented separately; do not infer a qualifying substantive child-safety violation. Current consolidated changes need review.'],
  ['TH','TH-ETC-SOCIAL-FRAUD-2568','amber',[s],'The binding notification requires covered social media operators to suspend notified false or fabricated data that could lead to technological crime within 24 hours and report the result.','No qualifying provider enforcement verified.'],
  ['TH','TH-ETC-SOCIAL-ADS-2569','amber',[s],'The notification effective November 1, 2026, requires verification of advertisers on covered social media services.','No qualifying provider enforcement verified.'],
  ['LA','LA-DEC3648-2025','purple',[s,g],'The published ministry decision sets platform tiers, digital identity and reporting requirements, including social networks and online games.','The current official listing confirms publication, but the exact commencement day in Article 51 requires confirmation.'],
  ['TH','TH-GAMES-HEARING-2568','teal',[g],'The government is revising principles for a dedicated game industry bill.','Working group stage; no enactment verified.'],
]
const ai: Decision[] = [
  ['NO','NO-AI-DRAFT-2025','teal',[a],'The draft AI Act incorporation bill proposes risk-tiered provider duties, prohibitions and transparency rules.','No enacted incorporation verified.'],
  ['KZ','KZ-AI-230-2025','amber',[a],'The binding AI law requires risk management, documentation and reliability and prohibits harmful manipulative practices.','No qualifying provider enforcement verified.'],
  ['UZ','UZ-AI-ZRU1115-2026','amber',[a],'The effective AI-specific amendments prohibit AI systems harming specified rights and sole reliance on AI for legally significant decisions.','No qualifying provider enforcement verified. General personal data provisions are not the basis of this category.'],
  ['SV','SV-DECR234-AI-2025','amber',[a],'The enacted AI statute establishes substantive principles and sector oversight, including flexible risk assessment.','The original statutory text was reviewed through a mirror; later consolidated changes and enforcement require confirmation.'],
  ['CL','CL-AI-BILLS-15869-16821','teal',[a],'The Senate gave general approval to a proposed AI regulatory framework on December 23, 2026.','Official indexed records confirm status; the complete substitute bill was not directly retrieved. No enactment inferred.'],
  ['CO','CO-PL025-2026-AI','teal',[a],'The filed draft proposes human-interaction disclosures, synthetic content labeling and prohibitions on harmful AI practices.','First debate report published; no passage verified.'],
  ['TH','TH-AI-PRINCIPLES-2568','purple',[a],'The consultation considers principles for an artificial intelligence statute.','No enacted AI-specific duty or current filed bill text established.'],
]

export function globalEligibility(lens:Lens,ref:string) {
  const decision=(lens==='ai'?ai:safety).find(d=>d[1]===ref)
  if(!decision || !history.profiles.find(p=>p.id===ref)?.sources.some(url=>url.startsWith('https://'))) return undefined
  return {eligible:true,reason:'Source-specific review of scope, status and substantive duties.'}
}

// Existing reviewed candidates remain authoritative. Omit any supplemental
// candidate if its supporting record or actual source is unavailable.
export function globalCandidates(market: string,lens: Lens) {
  return (lens==='ai'?ai:safety).filter(d=>d[0]===market).flatMap(([,ref,band,sectors,why,gap])=>{
    const profile=history.profiles.find(p=>p.id===ref)
    const evidence=profile?.sources.find(url=>url.startsWith('https://'))
    if(!evidence) return []
    return [{ref,band,sectors,why,gap,evidence,scope:profile?.title ?? ref,date:'2026-12-28',confidence:(band==='purple'?'Moderate':'High') as 'Moderate'|'High',eligibility:globalEligibility(lens,ref)!}]
  })
}

export function uncertainBaseline(market:string,lens:Lens,selected:Sector[]=[]){
  const profiles=history.profiles.filter(p=>p.market===market && (lens==='ai'?p.lens.startsWith('AI'):p.lens.startsWith('Online safety')))
  const contextual = !selected.length ? profiles.find(p=>p.sources.some(url=>url.startsWith('https://'))) : undefined
  const source=contextual?.sources.find(url=>url.startsWith('https://'))
  const coverage=(acquisition.markets as Record<string,{attempted?:number;html_retrieved?:number;pdf_text?:number}>)[market]
  const attempted=coverage?.attempted ?? 0
  const retrieved=(coverage?.html_retrieved ?? 0)+(coverage?.pdf_text ?? 0)
  const reviewed=Object.hasOwn(audit,market)||profiles.length>0
  const scope=selected.length?selected.join(', '):lens==='ai'?'AI regulation':'Online safety and AI companion regulation'
  return {
    why: `${scope}: no qualifying regulatory status established in the reviewed evidence.`,
    gap: source?'The linked source provides legal context only. It does not establish a qualifying binding duty, active statutory proposal or provider enforcement.':'No verified source supporting this classification is available for the selected scope. Missing evidence does not mean that no regulation exists.',
    coverage: attempted ? `${retrieved} of ${attempted} source routes returned HTML or readable PDF; this does not establish completeness.` : reviewed?'Historical source review exists; full coverage has not been established.':'Source coverage remains unverified.',
    source,title:contextual?.title,
  }
}
