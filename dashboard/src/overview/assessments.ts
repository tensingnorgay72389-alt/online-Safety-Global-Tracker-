import sources from './references.json' with {type:'json'}
import baseline from '../../data/markets.json' with {type:'json'}
import instruments from '../../data/regulations.json' with {type:'json'}
import weekly from '../../data/weekly.json' with {type:'json'}
import states from './states.json' with {type:'json'}
import reviewedHistory from '../explore/reviewedHistory.json' with {type:'json'}

export const lenses = {safety:'Online Safety + AI Companion Regulation', ai:'AI Regulation'}
export const areas = {world:'World', eu:'EU members', us:'US states + DC'}
export type Lens = keyof typeof lenses
export type Area = keyof typeof areas
export const bands = {
  red:['Regulation & History of Enforcement','#D94554','Regulation with a documented enforcement action.'],
  amber:['Regulation & No History of Enforcement Yet','#F4B542','Regulation in place. No enforcement verified in the sources reviewed.'],
  purple:['Uncertain / Unknown / Potential for Enforcement','#9263CA','Authority, implementation or the scope of enforcement is unclear.'],
  teal:['Draft Regulations','#12A69B','Proposed framework, bill or draft duties.'],
  grey:['Minimal Rules / State-Controlled Internet','#C5CBD2','Verified minimal rules or state-controlled access. See the individual sublabel.'],
  none:['Not assessed','#E0ECFF','No reviewed assessment for this lens.']
} as const
export type Band = keyof typeof bands
type Review = {
  band: Exclude<Band,'none'>; scope:string; why:string; gap:string;
  ref:string; evidence?:string; confidence:'High'|'Moderate'; date:string
}
function review(band: Review['band'],ref:string,scope:string,why:string,gap:string,evidence?:string): Review {
  return {band,ref,scope,why,gap,evidence,date:'2026-12-26',confidence:band==='red'||band==='teal'?'High':'Moderate'}
}
const ai:Partial<Record<string,Review>> = {
  PE:review('amber','Decree 115-2025-PCM','Horizontal · AI governance','The government approved implementing regulations for Law 31814 on AI.','Application by sector and enforcement notices require further review.','https://cdn.www.gob.pe/uploads/document/file/8619777/7133522-decreto-supremo-n-115-2025-pcm.PDF?v=1757422328'),
  KZ:review('amber','AI law','Horizontal · AI law','The government confirms commencement of its AI law.','Only the commencement announcement was reviewed.','https://www.gov.kz/org/zhetysu-karatal-aitu-bi/press/news/details/1143945?lang=ru'),
  BR:review('teal','PL 2338/2023','Horizontal · National AI bill','The federal chamber records the proposed national AI framework.','Latest procedural status and separate sectoral requirements need verification.','https://www.camara.leg.br/proposicoesWeb/fichadetramitacao?idProposicao=2487262'),
  VN:review('amber','VN-AI-134-2025','Horizontal · AI law','The national AI law took effect on 1 March 2026, supplemented by Decree 142 from 1 May. Three risk tiers, synthetic-content labelling and serious-incident reporting verified.','Existing systems have transitional periods. Enforcement and the later high-risk list need further review.','https://congbao.chinhphu.vn/van-ban/luat-so-134-2025-qh15-468694.htm'),
  MX:review('teal','Senate · 11 Feb 2026','Horizontal · National AI initiative','The Senate published a proposal for a national AI framework in February 2026.','Historical proposal. Its later legislative progress needs verification.'),
  KR:review('amber','AI Basic Act · Art. 31','Horizontal · AI transparency','The ministry issued guidance on the transparency duties in Article 31 of the AI Basic Act.','This assessment excludes later provisions of Act 22076 scheduled for 2027.'),
  EU:review('amber','EU-AIA-2024','Horizontal · EU AI Act','The Act sets risk-based duties for AI providers and deployers. Prohibited practices already apply.','Phased application. National enforcement files have not been systematically checked.','https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai'),
  JP:review('purple','b23666a9e0f990c5691d15dd809371be','Horizontal · AI promotion law','Japan’s AI Act took full effect in September 2025. It establishes a governance and promotion framework.','The reach of government guidance and investigations requires separate review.'),
  IN:review('teal','70383be5657cdf8d16d39138a21b123e','Horizontal · AI framework','A national consultation opened on 24 December 2026 on a proposed framework for AI accountability.','Covers the consultation paper only. Sectoral rules may already apply.'),
  MY:review('teal','0274f244bffd2d04f850685af651315d','Sectoral · Personal data','The data protection authority consulted on an AI and personal data framework in October 2026.','Final adoption has not been verified. Existing privacy law is separate.','https://www.pdp.gov.my/en/public-consultation-paper-no-1-2026-artificial-intelligence-ai-and-personal-data-protection-framework/'),
  PH:review('purple','c972cefc058072bb7119bb8d408cb8cf','Sectoral · Personal data','Privacy guidance explains how the Data Privacy Act applies to AI systems processing personal data.','The guidance does not independently establish a new sanction regime.'),
  US:review('purple','1a4c69c7ff82f89e3fc2de27bb844099','Sectoral · Federal procurement','OMB memorandum M-25-22 addresses federal agency acquisition and monitoring of AI.','Agency policy only. Contract remedies and later amendments require review.'),
  'US-CA':review('amber','e59bbf31477fc834e74ecdf4aada32bd','Frontier models · SB 53','Large frontier developers must disclose their safety frameworks and report specified risks.','Limited to this statute and the state Attorney General’s guidance.')
}
const safety:Partial<Record<string,Review>> = {
  VN:review('amber','VN-CYBER-116-2025','Internet services · current cyber law and Decree 147','Current domestic and foreign internet service duties include child account protection, safety and takedown requirements.','2022 game penalty and 2024 app-store removals shown separately; current cybersecurity-law enforcement remains unverified.','https://congbao.chinhphu.vn/van-ban/luat-so-116-2025-qh15-468678.htm'),
  PH:review('purple','RA 11930','Child safety · Online services','The Act places prevention and reporting duties on internet intermediaries.','Scope varies by intermediary. Enforcement has not been systematically reviewed.','https://lawphil.net/statutes/repacts/ra2022/ra_11930_2022.html'),
  NZ:review('purple','2015 No. 63','Digital communications · Hosts','The Harmful Digital Communications Act includes procedures for online content hosts.','Application to individual services and judicial decisions need review.','https://www.legislation.govt.nz/act/public/2015/0063/latest/DLM5711838.html'),
  ZA:review('purple','GN 2432 of 2022','Online distribution · Classification','The classification regulations address online distribution of content.','Current exemptions and enforcement practice remain uncertain.','https://www.gov.za/sites/default/files/gcis_document/202209/46839gon2432.pdf'),
  EG:review('purple','SCMR / NTRA','Social media · Age checks','A joint direction requires platforms to take measures to protect minors and verify age.','The precise sanction process and implementation timeline remain unclear.'),
  ID:review('purple','ID-PERMEN-9-2026','Child protection · Digital services','Ministerial Regulation 9 of 6 March 2026 implements child protection requirements for electronic services.','Service-specific implementation and enforcement decisions require review.'),
  'US-TX':review('red','D-1-GN-26-000981','Gaming · Child protection','The state secured an agreed judgment with child safety commitments from a gaming platform.','Case-specific consumer protection action. It does not establish enforcement of every platform statute.','https://www.texasattorneygeneral.gov/sites/default/files/images/press/Roblox%20Settlement.pdf'),
  'US-SC':review('purple','Act 237 of 2026','Social media · Addictive design','The legislature enacted restrictions on addictive social media features.','Commencement and possible litigation need a separate check.'),
  EU:review('red','EU-DSA-2022','Platform safety · Digital Services Act','The European Commission imposed a €120 million fine for breaches of platform transparency obligations in December 2025.','EU-level action only. National cases and appeals are outside this assessment.','https://ec.europa.eu/commission/presscorner/detail/en/ip_25_2934'),
  GB:review('red','UK-OSA-2023','Online Safety Act · Age checks','Ofcom imposed a £450,000 penalty for failures to protect children from online pornography.','The decision establishes enforcement history. Collection of the penalty was not checked.','https://www.ofcom.org.uk/online-safety/illegal-and-harmful-content/4chan-fined-450000-for-not-protecting-children-from-online-pornography'),
  US:review('red','US-COPPA-RULE-2025','Federal · Children’s privacy','A court approved a $10 million settlement over alleged COPPA violations in December 2025.','History under COPPA generally. State duties and individual 2025 amendments are separate.','https://www.ftc.gov/news-events/news/press-releases/2025/12/court-approves-order-requiring-disney-pay-10-million-settle-ftc-allegations-firm-enabled-unlawful'),
  AU:review('red','AU-OSA-2021','Online Safety Act · Reporting','The eSafety Commissioner initiated civil penalty proceedings concerning non-compliance with a transparency notice.','Proceedings count as enforcement. No final liability is inferred.','https://www.esafety.gov.au/newsroom/media-releases/esafety-initiates-civil-penalty-proceedings-against-x-corp'),
  CA:review('teal','CA-C34-2026','Social media · Bill C-34','The House of Commons referred the proposed Safe Social Media Act to committee.','The bill is one element of the wider Canadian framework.'),
  IN:review('teal','f11ce3e0727a3bdbce80cb72cdee4bff','Child safety · Gaming and chatbots','The child rights commission proposed age assurance, safer defaults and age-based chatbot safeguards on 18 December 2026.','Draft only. Existing intermediary rules are outside this assessment.','https://ncpcr.gov.in/suggestion/'),
  KR:review('teal','KR-BILL-2221679-2026','Social networks · Age verification','The proposal would introduce age checks and guardian consent for younger users.','November register snapshot. Later legislative action needs review.'),
  SG:review('amber','SG-OSO-2024','Designated social media services','The safety code requires systems to reduce exposure to harmful content, particularly for children.','Reviewed the code and assessment report only. A compliance assessment alone is not a sanction.','https://www.imda.gov.sg/-/media/imda/files/regulations-and-licensing/regulations/online-safety/online-safety-assessment-report-2024-designated-social-media-services.pdf'),
  BR:review('amber','BR-ECA-2025','Digital child protection · games and services','The ECA Digital is in force, including paid loot-box restrictions and interactive game protections.','Age-assurance inspection from 18 March 2027; no game-specific final infringement finding verified.','https://www.gov.br/anpd/pt-br/assuntos/eca-digital'),
  AE:review('purple','AE-FD-26-2025','Child digital safety','The decree introduces duties for services used by children with a transition period.','The end of the grace period and enforcement practice require confirmation.'),
  MY:review('amber','MY-CPC-2026','Online Safety Act · Licensed services','MCMC confirms Child Protection and Risk Mitigation Codes effective 1 June 2026, with under-16 safeguards and systemic risk mitigation.','Full operative code text, transition mechanics and individual platform enforcement remain unverified.','https://www.mcmc.gov.my/skmmgovmy/media/General/pdf2/MEDIA-STATEMENT_MCMC-INTRODUCES-NEW-ONLINE-SAFETY-CODES-220526.pdf'),
  MX:review('amber','MX-EDS-2026','Children’s digital environments','The 14 October decree imposes binding age assurance, design, moderation and reporting duties on digital platforms, explicitly including video games.','Effective 14 October 2026; compliance reporting within 30 days. Platform enforcement remains unverified.','https://dof.gob.mx/nota_detalle.php?codigo=5801237&fecha=14%2F10%2F2026'),
  TR:review('purple','TR-LAW-7578-2026','Youth access · Social networks','The amendment addresses access by younger users on social networks.','Implementation dates and litigation require a fresh check.'),
  KP:review('grey','KP','State-controlled access','The UN reports that public internet access is almost entirely unavailable and the national intranet is tightly controlled.','This describes access conditions. It does not imply few restrictions.','https://seoul.ohchr.org/sites/default/files/2025-12/g2512795_0.pdf#page=4'),
  'US-CA':review('amber','US-CA-SB243-2025','AI companions · SB 243','State law requires chatbot disclosures and protocols for self-harm risks.','Only companion-specific duties were reviewed.','https://www.gov.ca.gov/2025/10/13/governor-newsom-signs-bills-to-further-strengthen-californias-leadership-in-protecting-children-online/'),
  'US-NY':review('amber','US-NY-GBL47-2025','AI companions · Article 47','Operators must maintain safeguards addressing suicidal ideation and self-harm.','Limited to the companion model provisions.','https://www.nysenate.gov/legislation/laws/GBS/1701'),
  'US-MD':review('purple','US-MD-AADC-2024','Age-appropriate design','The register identifies a legal challenge to the design code.','Current judicial orders need verification.','https://mgaleg.maryland.gov/mgawebsite/Legislation/Details/HB0603?ys=2024RS'),
  'US-AR':review('purple','US-AR-SB396-2023','Social media access','The register records an injunction against the social media law.','Current appeal status and separate statutes need review.','https://arkleg.state.ar.us/Bills/Detail?chamber=Senate&ddBienniumSession=2023%2F2023R&id=SB396')
}
export const members = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE'.split(' ')
const names = new Intl.DisplayNames(['en'],{type:'region'})
const countries = baseline.markets.map(x=>({id:x.id,name:x.country}))
const geographies = {
  world:[...countries.filter(c=>!members.includes(c.id)),{id:'EU',name:'European Union'}],
  eu:members.map(id=>({id,name:names.of(id)!})),
  us:Object.entries(states).map(([id,s])=>({id,name:s.name}))
}
export const sectors=['Social media','Video games','AI companions','General / other'] as const
export type Sector=typeof sectors[number]
const [social,games,companion,general]=sectors
const bySector:Record<string,Sector[]>={
  'EU-DSA-2022':[social,general], 'UK-OSA-2023':[social,general], 'AU-OSA-2021':[social,general],
  'US-COPPA-RULE-2025':[general], 'BR-ECA-2025':[social,games,general,companion], 'BR-ANPD-DISCORD-20261118':[social], 'BR-WOMEN-12976-2026':[social,companion], 'SG-OSO-2024':[social],
  'VN-DECREE-147-2024':[social,games], 'VN-CYBER-116-2025':[social,games], 'VN-218-QD-XPVPHC-2022':[games], 'ID-PERMEN-9-2026':[social,games],
  'MY-ONSA-2025':[social], 'MY-CPC-2026':[social], 'CA-PIPEDA-2000':[social,games,companion,general], 'CA-C36-2026':[social,games,companion,general], 'CA-INTERNET-REPORT-2011':[social,general], 'MX-EDS-2026':[social,games], 'TR-LAW-7578-2026':[social,games],
  'AE-FD-26-2025':[social,general], 'SCMR / NTRA':[social], 'CA-C34-2026':[social],
  'KR-YOUTH-2024':[social,general], 'KR-BILL-2221679-2026':[social], 'KR-PIPC-META-20241104':[social], 'KR-PIPC-2K-20251210':[games], 'KR-KFTC-NEXON-20240103':[games], 'KR-PIPA-2011':[social,games,companion,general], 'KR-PIPC-CHILD-PLAN-2026':[social,games,general],
  'IN-IT-RULES-2026':[social,general], 'IN-PROGA-2025':[games],
  'f11ce3e0727a3bdbce80cb72cdee4bff':[social,games,companion],
  'US-NY-GBL47-2025':[companion], 'US-CA-SB243-2025':[companion],
  'US-AR-SB396-2023':[social], 'US-MD-AADC-2024':[social],
  'D-1-GN-26-000981':[games], 'Act 237 of 2026':[social],
  'SA-CHILD-M14-2014':[social,general], 'SA-SHURA-CHILD-ART12-2026':[social,games], 'PK-TELCO-CHILD-BILL-2026':[social,general], 'PK-PECA-2016':[social,games,general], 'PK-BLOCKING-SRO1343-2021':[social,general], 'PK-PDP-DRAFT-2023':[social,games,companion,general], 'SA-CST-DCP-2023':[social,games,general], 'SA-GAMR-GAME-RATING':[games], 'SA-CITC-COMPETITION-DRAFT-2022':[social,games,general],
  'AE-MEDIA55-2023':[social,games], 'AE-MEDIA68-2024':[social,games], 'KH-PRAKAS170-2018':[social,general], 'KH-PDP-DRAFT-2026':[social,games,companion], 'LA-ECOM31-2022':[social,games], 'LA-CYBER-AMEND-2026':[social,companion],
  'RA 11930':[general], 'PH-NPC-SCO-20260922':[social,games], 'ID-PSE-BLOCK-20220730':[games], 'ID-YOUTUBE-TUNAS-20260409':[social], '2015 No. 63':[general], 'GN 2432 of 2022':[general],
  'CP 1706':[companion], '2011 c. 4':[general],
}
const additions: Record<Lens,Partial<Record<string,Review[]>>>={
  ai:{IN:[review('purple','IN-IT-RULES-2026','Sectoral · Synthetic content','The intermediary rules impose duties relating to synthetically generated information alongside the broader AI proposal.','The extent of intermediary enforcement requires review.','https://www.meity.gov.in/static/uploads/2026/02/f55fe52418b03f58b0669f6a8bc03b6d.pdf')]},
  safety:{
    AE:[review('amber','AE-MEDIA55-2023','Game distribution and digital media · binding licence and content framework','Media Regulation and executive rules specify video game trading/sales licensing, age rating and content standards; successor NMA since 1 January 2026.','No specific game provider penalty confirmed; child safety compliance deadlines are separate.','https://uaelegislation.gov.ae/en/legislations/2145/download')],
    KH:[review('purple','KH-PRAKAS170-2018','Social media and ISP controls','Signed Prakas 170 requires ISP filtering/blocking and ministry coordination for unlawful content.','Current consolidated text and provider-specific enforcement unverified; national gateway rollout uncertain.','https://data.opendevelopmentmekong.net/dataset/d3c74cc8-3aaa-4b5f-b0ca-3ede7aeb1b12/resource/112a2521-dde1-4079-9294-5786d3ffdaf9/download/prakas_no_170_en__28.05.2018.pdf'),review('teal','KH-PDP-DRAFT-2026','Draft personal data protection','31 July 2026 draft proposes under-16 dual consent and age/guardian verification for consent-based processing.','Formal submission/enactment not verified.','https://new.mptc.cloud/en/2026/08/ministry-of-post-and-telecommunications-holds-validation-workshop-on-the-draft-law-on-personal-data-protection/')],
    LA:[review('purple','LA-ECOM31-2022','Intermediary obligations · electronic transactions law','Amended law sets knowledge-based removal and reporting duties, alongside no general monitoring in Article 45.','Official trade registry text in Lao; exact effective date and current enforcement status unresolved.','https://www.laotradeportal.gov.la/upload/files/Legal_1679902214lo_LA.pdf'),review('teal','LA-CYBER-AMEND-2026','Cybercrime amendment approved at Assembly stage','October Assembly approved revised cybercrime law addressing emerging digital harms.','Final promulgation and effective text not verified.','https://kpl.gov.la/En/Detail.aspx?id=110307')],
    SA:[review('amber','SA-CST-DCP-2023','Digital platform regulatory framework','CST confirmed digital content platform regulations took effect on 1 January 2024 with compliance by 8 October; social media, gaming and esports scope.','Direct full official text unavailable; no specific provider enforcement verified.','https://www.spa.gov.sa/en/N1990945'),review('amber','SA-GAMR-GAME-RATING','Video game age classification','Official report confirms mandatory game ratings with six categories through 21+.','Exact original instrument date and provider enforcement not established.','https://www.spa.gov.sa/fa/N2383209'),review('purple','SA-CHILD-M14-2014','Child-directed content · general Child Protection Law','Existing Article 12 prohibits qualifying harmful child-directed works.','No dedicated platform age verification obligation or enforcement finding established by current reviewed provision.','https://www.hrsd.gov.sa/sites/default/files/2024-10/Child%20Protection%20Law.pdf'),review('teal','SA-SHURA-CHILD-ART12-2026','Draft digital age controls · Shura approved proposal','Shura approved a proposed Article 12 amendment addressing digital channels connecting children to unknown social environments on 21 December.','Pending final enactment; gaming-specific application not expressly determined.','https://spa.gov.sa/N2761689')],
    PK:[review('red','PK-PECA-2016','Historical game platform suspension and judicial review','Islamabad High Court set aside PTA PUBG Mobile suspension on 24 July 2020 and directed a reasoned order.','Historical regulatory action under PECA, not current block or violation finding.','https://mis.ihc.gov.pk/attachments/judgements/W.P-1788-2020_______________________637312044522790192.pdf'),review('amber','PK-REVIEW-PECA-II-2025','Social media platform obligations · PECA amendment','Official 2025 Gazette establishes enlistment when prescribed, blocking directions and complaints mechanism.','Operational rules, authority transition and current sanctions remain unverified.','https://www.senate.gov.pk/uploads/documents/1738226500_897.pdf'),review('teal','PK-TELCO-CHILD-BILL-2026','Child online safety · proposed telecom licensee duties','Private member bill proposes PTA powers, parental controls and proportionate network safeguards; report deadline extended 18 December.','Not enacted, existing PECA and other provider duties remain separate.','https://senate.gov.pk/uploads/documents/1792477216_478.pdf')],
    ID:[review('red','ID-PSE-BLOCK-20220730','Gaming · PSE registration blocking','A Jakarta administrative court judgment documents the July 2022 blocking of game distribution services under PSE registration rules.','Historical registration action; some access restored. Not a general gaming or PP Tunas outcome. Appeal status unverified.','https://jdih-ujicoba.komdigi.go.id/storage/files/1701853177-salinan_putusan_424_G_TF_2022_PTUN_JKT.pdf'),review('red','ID-YOUTUBE-TUNAS-20260409','Social platforms · PP Tunas written warning','The ministry reported an initial written warning to Google/YouTube in April 2026.','Indexed official notice; no fine or final liability inferred. Direct release retrieval blocked.','https://eppid.komdigi.go.id/berita/detail/kemkomdigi-apresiasi-kepatuhan-meta-pemberian-sanksi-bagi-platform-digital-lain')],
    PH:[review('red','PH-NPC-SCO-20260922','Privacy enforcement · platform registration','The NPC issued registration show-cause orders to Meta, Roblox, Reddit and Discord.','Formal enforcement process only; merits, subsequent compliance and penalties not established. Not an enacted social media age ban.','https://privacy.gov.ph/public-advisory-npc-calls-on-digital-platforms-to-ensure-compliance/')],
    BR:[review('red','BR-ANPD-DISCORD-20261118','Child safety · Discord preventive order','ANPD retained the preventive suspension of live-streaming functionality on 18 November 2026 after an administrative appeal.','Platform-specific interim enforcement; not a finding of final liability or a general game prohibition. Subsequent status unverified.','https://www.gov.br/anpd/pt-br/assuntos/noticias/conselho-diretor-da-anpd-rejeita-recurso-do-discord-e-mantem-interrupcao-das-transmissoes-ao-vivo-no-brasil'),review('amber','BR-WOMEN-12976-2026','AI-enabled intimate content safeguards','Decree 12.976 prohibits generation or alteration of third-party intimate content and provides for graduated safeguards.','Implementing rules and individual AI-provider merits decisions not verified.','https://www2.camara.leg.br/legin/fed/decret/2026/decreto-12976-20-maio-2026-799137-publicacaooriginal-179397-pe.html')],
    VN:[review('red','VN-218-QD-XPVPHC-2022','Gaming · G1 licensing enforcement','The regulator issued Decision 218 on 4 November 2022, fining a game provider VND50m for advertising before content approval.','Historic game-specific action, not enforcement of the 2026 Cybersecurity Law. Separate 2024 app-store removals reported in 2026.','https://game.gov.vn/tin-tuc/quang-cao-tro-choi-dien-tu-g1-khi-chua-duoc-cap-phep-cong-ty-tepaylink-bi-phat-k8t4')],
    IN:[review('purple','IN-IT-RULES-2026','Intermediary obligations','Existing intermediary duties cover synthetic content. The child safety proposal remains a separate draft.','The enforcement history of the amended rules needs verification.'),
        review('purple','IN-PROGA-2025','Online gaming','The online gaming statute establishes restrictions on online money games.','Implementation and court proceedings require review.')],
    KR:[review('red','KR-PIPC-META-20241104','Social platform privacy · Meta sensitive data','PIPC imposed KRW21.6232bn combined penalties and corrective orders in November 2024; sensitive targeting options removed per December 2025 implementation check.','Provider-level privacy enforcement; not proof of a universal social-media age mandate.','https://pipc.go.kr/np/cop/bbs/selectBoardArticle.do?bbsId=BS074&mCode=C020010000&nttId=10726'),review('red','KR-PIPC-2K-20251210','Game provider privacy · 2K Games','PIPC imposed KRW201.71m combined penalties and fine for helpdesk security and delayed breach notice in December 2025.','Historic case under then-applicable PIPA; do not apply current timing retrospectively.','https://pipc.go.kr/np/cop/bbs/selectBoardArticle.do?bbsId=BS074&nttId=11672'),review('red','KR-KFTC-NEXON-20240103','Game monetisation · loot-box transparency','KFTC announced an approximately KRW11.6bn provisional penalty and corrective order in January 2024.','Contested administrative order. December 2026 revised amount and hearing status are secondary leads pending official docket.','https://www.korea.kr/briefing/policyBriefingView.do?newsId=156609050'),review('amber','KR-PIPA-2011','Cross-sector personal data protection','PIPA regulates personal data of social, game and AI services, including guardians’ consent for under-14s where consent required.','Gaming and social provider enforcement documented separately; no dedicated companion law inferred.','https://www.law.go.kr/LSW/lsInfoR.do?efYd=20260911&lsiSeq=283839'),review('purple','KR-PIPC-CHILD-PLAN-2026','Proposed child privacy reform roadmap','PIPC proposes age-appropriate defaults and consent/deletion reform for child-heavy services including games.','No formal legislation or consultation verified; 2027 work planned.','https://pipc.go.kr/np/cop/bbs/selectBoardArticle.do?bbsId=BS074&mCode=C020010000&nttId=12760'),review('purple','KR-YOUTH-2024','Youth protection · Harmful media','Existing age restrictions apply to media designated harmful to minors. The wider age verification bill is separate.','Enforcement by service type has not been established.','https://www.law.go.kr/LSW/lsInfoP.do?ancYnChk=0&chrClsCd=010202&efYd=20261008&lsiSeq=289973&urlMode=lsInfoP')],
    CA:[review('red','CA-PIPEDA-2000','Existing privacy law · platform child privacy','The 2025 joint federal/provincial TikTok investigation found age-assurance and consent deficiencies and secured commitments.','Privacy enforcement only; findings conditionally resolved, not a fine or proof C-34 passed.','https://www.priv.gc.ca/en/opc-actions-and-decisions/investigations/investigations-into-businesses/2025/pipeda-2025-003/'),review('teal','CA-C36-2026','Proposed privacy reform','Bill C-36 would replace Part 1 of PIPEDA and strengthen data rights.','At second reading, no binding new duties.','https://www.parl.ca/legisinfo/en/bill/45-1/c-36'),review('purple','CA-INTERNET-REPORT-2011','Mandatory reporting','Canada brought mandatory reporting obligations for Internet services into force in 2011. Bill C-34 is separate.','Current scope and enforcement of reporting duties need review.','https://www.canada.ca/en/news/archive/2011/12/legislation-protecting-children-line-sexual-exploitation-comes-into-force.html')],
    GB:[review('teal','CP 1706','Chatbot safety · Consultation','Proposals would address gaps in illegal content duties for chatbots.','Only the extension is proposed. Existing online safety duties are separate.','https://www.gov.uk/government/consultations/ai-chatbots-closing-gaps-and-updating-the-online-safety-acts-illegal-content-duties')]
  }
}
const order:Band[]=['red','amber','purple','teal','grey']
export function markets(area:Area|'inventory',lens:Lens,selected:Sector[]=[]) {
  const assessments = lens==='ai'?ai:safety
  return (area==='inventory'?countries:geographies[area]).map(({id,name})=>{
    const shared=members.includes(id)
    const key=shared?'EU':id
    const matches=[assessments[key],...additions[lens][key]||[]]
      .filter((item):item is Review=>!!item)
      .map(item=>({...item,sectors:bySector[item.ref]??(lens==='ai'?[general]:[])}))
      .filter(item=>!selected.length||item.sectors.some(x=>selected.includes(x)))
      .sort((a,b)=>order.indexOf(a.band)-order.indexOf(b.band))
    const review=matches.at(0)
    const band:Band = review?.band ?? 'none'
    const refs = sources.filter(s=>s.lens===lens&&s.market===id)
    function resolve(item:Review){
      const law=instruments.regulations.find(x=>x.id===item.ref)
      const signal=weekly.events.find(x=>x.id===item.ref)
      const primary=refs.find(s=>s.status==='Assessed'&&item.ref===assessments[key]?.ref)
      const history=reviewedHistory.profiles.find(x=>x.id===item.ref)
      const evidenceEvent=reviewedHistory.items.find(x=>x.id===item.ref)
      const title=primary?.title||law?.name||signal?.title||history?.title||evidenceEvent?.title||(item.ref==='KP'?'UN report on internet access':item.ref)
      const url=item.evidence||primary?.url||law?.source_url||signal?.url||history?.sources[0]||evidenceEvent?.url
      return {title,url}
    }
    const {title,url}=review?resolve(review):{}
    const related=refs.filter(x=>x.status!=='Assessed'&&!(x.market==='GB'&&x.title.includes('chatbot')))
    const other=matches.slice(1).map(item=>({...resolve(item),item}))
    const historical=baseline.markets.find(x=>x.id===id)
    const register=instruments.regulations.filter(r=>[id,key].includes(r.jurisdiction_id)
      &&!matches.some(x=>x.ref===r.id)&&!r.id.startsWith('REG-')
      &&(lens==='ai'?['EU-AIA-2024','IN-IT-RULES-2026'].includes(r.id):r.id!=='EU-AIA-2024'))
    return {id,name,review,band,title,url,related,other,historical,register,shared,
      sectors:[...new Set(matches.flatMap(m=>m.sectors))]}
  }).filter(row=>!selected.length||!!row.review).sort((a,b)=>a.name.localeCompare(b.name))
}
export type Market = ReturnType<typeof markets>[number]
export function counts(rows:Market[]) {
  return (Object.keys(bands) as Band[]).map(band=>({band,count:rows.filter(x=>x.band===band).length}))
}
