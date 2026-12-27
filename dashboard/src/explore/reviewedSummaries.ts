// Reviewed primary-source supplements. Original archive remains unchanged.
// Points paraphrase the legal text; section references are not quotations.
export type DutyPoint = { sector: 'Social media' | 'Video games' | 'AI companions' | 'General / other'; provision: string; text: string }
export type DetailedLaw = { source: string; scope: string; authority: string; tierNote: string; points: DutyPoint[]; supplemental?: { title: string; url: string }[] }
const p = (sector: DutyPoint['sector'], provision: string, text: string): DutyPoint => ({sector, provision, text})
const S='Social media', G='Video games', A='AI companions', O='General / other'
export const detailedLaws: Record<string,DetailedLaw> = {
 'BR-ECA-2025': {
  source:'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15211.htm',
  scope:'Digital products and services directed at or likely accessed by children and adolescents; specific duties vary by product.',
  authority:'ANPD', tierNote:'Product and child-access scope, not a formal risk tier system.',
  points:[
   p(S,'Art. 24','Link covered children’s and adolescents’ accounts through age 16 to a legal guardian’s account.'),
   p(S,'Art. 24 §§1–4','For unsuitable social networks, warn users, restrict content expressly attracting minors and improve age checks; suspend suspected noncompliant accounts with accessible appeal.'),
   p(S,'Arts. 25–26','Document child-data rules based on best interests and prohibit behavioural profiling for commercial advertising.'),
   p(G,'Art. 20','Prohibit loot boxes in games directed at or likely accessed by minors, taking age classification into account.'),
   p(G,'Art. 21','For covered games with user interaction, apply Gaming Law Art. 16 safeguards on moderation, harmful contacts and parental control; restrict interaction by default to secure guardian consent.'),
   p(A,'Art. 17 §4(VIII–IX)','Regularly review AI tools for age suitability with expert participation; allow disabling nonessential functions and provide appropriate wellbeing resources where technically feasible.'),
   p(O,'Arts. 17–18','Default to strongest available parental safeguards; restrict unauthorised contacts, excessive-use features and geolocation sharing; give guardians control over purchases, privacy and usage.'),
   p(O,'Art. 22','Prohibit profiling, emotion analysis, augmented, extended or virtual reality for commercial ad targeting of minors.'),
   p(O,'Arts. 23, 27','Prohibit monetisation or paid amplification of sexualised depictions of minors; remove and report apparent exploitation, abuse, abduction and grooming.'),
   p(O,'Arts. 28–29','Provide reporting mechanisms and remove qualifying child-rights-violating content upon authorised notification, without awaiting a court order.'),
  ], supplemental:[{title:'Gaming Law, Art. 16',url:'https://planalto.gov.br/ccivil_03/_ato2023-2026/2024/lei/l14852.htm'}]},
 'EU-DSA-2022': {
  source:'https://eur-lex.europa.eu/eli/reg/2022/2065',scope:'Intermediary services serving EU recipients, with cumulative hosting, platform and designated very large service duties.',authority:'Digital Services Coordinators and European Commission',
  tierNote:'Service tiers: intermediaries (baseline); hosting (notice duties); online platforms (additional user safeguards, small-enterprise exceptions); designated VLOPs/VLOSEs (45 million average monthly EU recipients threshold and designation; systemic-risk duties).',
  points:[
   p(S,'Arts. 14–15','Explain content restrictions, moderation tools and complaint procedures in terms; publish applicable transparency reports.'),
   p(S,'Arts. 16–17','Hosting services provide accessible illegal-content notices and reasoned explanations for restrictions on content or accounts.'),
   p(S,'Arts. 20–21','Covered online platforms offer internal complaints and access to certified out-of-court dispute settlement.'),
   p(S,'Arts. 25–27','Avoid manipulative interfaces; identify advertisements, sponsors and targeting parameters; explain recommender parameters and user options.'),
   p(S,'Art. 28','Protect minors’ privacy, safety and security proportionately; do not use personal-data profiling for adverts when reasonably certain the recipient is a minor.'),
   p(G,'Arts. 2–3, 28','Gaming services are not automatically platforms: apply applicable hosting/platform and child safeguards where the service meets statutory definitions. No general loot-box ban in this regulation.'),
   p(O,'Arts. 34–35','Designated very large platforms/search engines assess systemic risks annually and before critical changes, and adopt effective mitigation, including risks to minors.'),
   p(O,'Arts. 37–38','Designated services undergo independent annual audits; offer at least one recommender option not based on profiling.'),
   p(O,'Arts. 39–40','Designated services maintain advertising repositories and facilitate regulator and eligible researcher data access under conditions.'),
   p(O,'Art. 42','Designated services publish enhanced transparency reports, including moderation resources and systemic risk/audit information subject to safeguards.'),
  ],supplemental:[{title:'Commission Article 28(4) guidance (separate non-legislative instrument)',url:'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A52025XC05519'}]},
 'UK-OSA-2023':{
  source:'https://www.legislation.gov.uk/ukpga/2023/50',scope:'Regulated user-to-user and search services with UK links; additional duties depend on risk, child access and category.',authority:'Ofcom',
  tierNote:'Differentiation: all regulated services; services likely accessed by children (additional age and harm duties); designated Category 1, 2A or 2B (additional transparency and other specified duties). Categories are not a universal risk score.',
  points:[
   p(S,'Ss. 9–10','Assess illegal-content risks, keep assessments current and operate proportionate systems to prevent priority illegal content and reduce identified risk.'),
   p(S,'Ss. 11–13','Where likely accessed by children, assess child harm by age group; prevent primary priority harmful content and protect at-risk children from other harmful content.'),
   p(S,'S. 12(4)–(6)','Use highly effective age verification or estimation as required to prevent children encountering identified primary priority harmful content.'),
   p(S,'Ss. 20–21','Provide content-reporting and accessible complaints processes, including complaints about relevant safety duties.'),
   p(S,'S. 22','Consider freedom of expression and privacy when deciding and implementing safety measures.'),
   p(G,'Ss. 3, 9–12','User-to-user game features such as chat, sharing, multiplayer interactions and livestreams can fall within the same illegal-content and child-safety duties; offline gameplay and studio-created content alone are not the relevant user-generated scope.'),
   p(O,'S. 23','Keep written records of risk assessments and prescribed compliance decisions and review safety measures.'),
   p(O,'Part 3, Ch. 3','Applicable search-service duties address illegal content and protection of children through risk assessment and proportionate search systems.'),
   p(O,'Part 3, Ch. 4','Additional duties apply to designated categories, including transparency and Category 1 user empowerment under specified conditions.'),
   p(O,'Part 5','Providers publishing or displaying regulated pornography must use highly effective age assurance to prevent child access.'),
  ],supplemental:[{title:'Ofcom gaming compliance guidance',url:'https://www.ofcom.org.uk/online-safety/illegal-and-harmful-content/the-online-safety-act-and-gaming-know-the-risks-know-the-rules-know-how-to-comply?language=en'},{title:'Categorised-services register',url:'https://www.ofcom.org.uk/online-safety/illegal-and-harmful-content/register-of-categorised-services-and-list-emerging-category-1-services'}]},
 'EU-AIA-2024':{
  source:'https://eur-lex.europa.eu/eli/reg/2024/1689',scope:'Providers, deployers and other covered AI-system operators; separate rules for general-purpose AI models.',authority:'National competent authorities and European AI Office',
  tierNote:'Prohibited practices (unacceptable risk); high-risk systems (Art. 6 and Annexes I/III, with exceptions); specific transparency duties (Art. 50); other systems generally not subject to the high-risk regime. General-purpose AI models have separate ordinary/systemic-risk obligations. Phased dates must follow current consolidated law.',
  points:[
   p(S,'Art. 5','Prohibit harmful manipulative or deceptive practices and exploitation of vulnerabilities, including age, when statutory harm conditions are met.'),
   p(G,'Art. 5','AI in games is subject to the same prohibited-practice tests, not automatically high risk merely because it is used in a game.'),
   p(A,'Art. 50','Inform people interacting directly with AI unless obvious; label relevant synthetic outputs and disclose deepfakes and specified public-interest AI text, subject to exceptions.'),
   p(O,'Art. 4','Take measures to ensure sufficient AI literacy for staff and operators.'),
   p(O,'Arts. 9–10','High-risk providers maintain a risk-management system and ensure applicable training, validation and testing data governance.'),
   p(O,'Arts. 11–13','Prepare technical documentation, enable logging and give deployers sufficient transparency and operating instructions.'),
   p(O,'Arts. 14–15','Enable human oversight; meet appropriate accuracy, robustness and cybersecurity requirements.'),
   p(O,'Arts. 16, 26, 43, 49','High-risk providers meet conformity, registration and monitoring duties; deployers follow instructions, oversee operation and fulfil applicable monitoring duties.'),
   p(O,'Art. 53','General-purpose model providers maintain technical documentation, downstream information, copyright-compliance policy and training-content summary, with specified exceptions.'),
   p(O,'Art. 55','Systemic-risk general-purpose model providers evaluate models, assess and mitigate systemic risk, report serious incidents and protect cybersecurity.'),
  ], supplemental:[{title:'Commission explainer and current application timelines',url:'https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai'}]},
 'IN-PROGA-2025':{
  source:'https://www.meity.gov.in/static/uploads/2025/10/8a7f103cefc68ed8aaa2ebc9a2ed7c13.pdf',
  scope:'Online games and online money gaming services offered within India, including from offshore.', authority:'Online Gaming Authority of India / Central Government',
  tierNote:'Three game categories: online money games (stake with expectation of enrichment, prohibited regardless of skill/chance); online social games (no stakes for monetary return; eligible access fees); recognised esports (skill-only competitive format with registration, no wagering).',
  points:[
   p(G,'S. 2(g), (j)','Classify money games by fees, money or stakes and expected enrichment; money-equivalent or convertible purchased credits, coins, tokens and objects can constitute other stakes.'),
   p(G,'S. 2(c), 3','Recognised esports must meet competitive, skill-based and registration conditions. Entry or administrative fees and performance prizes may be permitted; betting or staking is excluded.'),
   p(G,'S. 2(i), 4','Social games may charge subscriptions or one-time access fees that are not stakes or wagers, for recreation, education or skill development.'),
   p(G,'S. 5','Do not offer or facilitate online money games or money-gaming services.'),
   p(G,'S. 6','Do not directly or indirectly advertise or induce participation in online money games, including through electronic media.'),
   p(G,'S. 7','Banks and other financial facilitators must not permit or facilitate payment transactions for online money gaming services.'),
   p(G,'S. 8(2)–(3)','Comply with regulator determination, categorisation, registration and directions, orders, guidelines or codes where applicable.'),
   p(G,'Ss. 12–14','Comply with government and authority directions. Noncompliance may trigger fines, registration suspension/cancellation or prohibition; unlawful money-game content may be blocked.'),
  ],supplemental:[{title:'2026 implementing rules',url:'https://www.meity.gov.in/static/uploads/2026/04/7e0b02d37fd07f81fa48578a9996aa85.pdf'}]},
 'IN-PROG-RULES-2026':{
  source:'https://www.meity.gov.in/static/uploads/2026/04/7e0b02d37fd07f81fa48578a9996aa85.pdf',
  scope:'Online gaming service providers and relevant financial intermediaries; effective 1 May 2026 under Rule 1.',
  authority:'Online Gaming Authority of India',tierNote:'Determination required for esports, government-notified social-game categories or when ordered by the Authority. Registration required only for specified games, esports or games identified by the Authority after risk and payment review; online money games are ineligible.',
  points:[
   p(G,'Rules 8–10','Apply for determination when required. Authority examines payment stakes, expected returns, revenue models and external transfer or redemption of assets.'),
   p(G,'Rule 11','Determination remains valid while payments/access-funding features do not change; a modified game may require fresh determination and temporary cessation.'),
   p(G,'Rules 12–13','Register each required game individually for each provider; risk to children, user scale, transactions and country of origin may trigger registration.'),
   p(G,'Rule 14','Certificates last up to ten years unless surrendered, suspended or cancelled. False statements or repeated noncompliance can lead to cancellation.'),
   p(G,'Rule 15','Prominently display determination or registration details; do not misrepresent a game as determined or registered.'),
   p(G,'Rules 16–17','Comply with specified directions on a point of contact and publication of its details, and traffic/metadata retention on computer resources in India.'),
   p(G,'Rules 18–19','Comply with payment and certificate-verification directions; financial facilitators must promptly stop money-game transactions if ordered and provide requested assistance.'),
   p(G,'Rule 20','Maintain a functional grievance redress mechanism for social games and esports; users may appeal to the Authority within the stated 30-day period.'),
   p(G,'Rule 23','Applications must supply identity, licensing, game category, target age, revenue model, safety features, grievance process and accuracy undertaking.'),
   p(G,'Rule 2(i)','Safety features include relevant age checks/restrictions, time limits, parental controls, reporting, counselling and fair-play monitoring; details depend on game risks.'),
  ]},

}
export const wordCount=(s:string)=>s.trim().split(/\s+/).filter(Boolean).length
export type PoliticalDigest={ text:string; source:string; basis:'Reviewed primary source' }
const d=(text:string,source:string):PoliticalDigest=>({text,source,basis:'Reviewed primary source'})
const hansard='https://hansard.parliament.uk/commons/2026-12-08/debates/03AA62D2-258B-4292-B687-162BEE7E6257/SocialMediaAgeOfAccess'
const written=(q:string,date='2026-12-11')=>'https://questions-statements.parliament.uk/written-questions/detail/'+date+'/'+q
export const politics:Record<string,PoliticalDigest>={
 '7e02f82138475e3b643b2cde10ee0a8f':d('Scott Arthur asked the department to assess the risks that in-game gifts and expenditure pose to children. He specifically asked whether those features should be restricted for people below 16, rather than asking solely about loot boxes or the four-point industry plan.',written('49320','2026-12-03')),
 'ece4f904827bfb72e9a0bee8d8e6e8ca':d('Ian Murray said parents should retain the choice over spending by under-16s. He cited PEGI age and purchase descriptors and parental tools for disabling purchases or setting spending limits, and said the department would continue working with industry, the Games Rating Authority and PEGI to strengthen protection.',written('49320','2026-12-03')),
 '5bbbdcb604e43ed9b3b0292094a1b3f3':d('James McMurdock asked what enforcement would be available if publishers failed to comply with monitoring and reporting commitments in the government’s 4 December loot-box protection plan. His question tests whether the industry-led approach has credible consequences if voluntary implementation falls short.',written('52245')),
 '6f1166e448a9d534774dd0276c332014':d('Murray said publishers must deliver the industry plan and comply with existing advertising rules. Ukie was preparing implementation, including parental controls, effective age assurance and clearer risk information. Government would examine formal evidence at six and twelve months to decide whether direct regulation was needed; no new sanction was specified.',written('52245')),
 '740db2db582e54faca9a17525e74c4d0':d('McMurdock asked which measures the department would use to judge whether its four-point action plan had prevented unauthorised purchases of loot boxes by children. He sought a concrete outcome measure of the plan’s effectiveness, beyond simply confirming industry activity.',written('52246')),
 '271b9e2c555f015627419c99a4d8a9da':d('Murray reiterated the goal of preventing child access without informed parental permission and the implementation plan’s monitoring commitments. He said evidence of progress would be expected at six and twelve months, with possible regulatory intervention. The shared reply did not name specific quantitative success metrics.',written('52246')),
 '930107d85800a1431e203851a7c36a3f':d('McMurdock asked whether the department intended to publish recurring reports on publishers’ adherence to the four-point loot-box plan and resulting outcomes for children and parents. This distinguishes public accountability and disclosure from internal government monitoring of industry commitments.',written('52247')),
 'c4cb386cfb67205a8c31a501f3adfa59':d('Murray said the implementation plan would specify monitoring and compliance reporting, with formal progress evidence at six and twelve months to inform possible direct intervention. Although he described reporting responsibilities and existing advertising rules, his reply did not explicitly commit the department to publish regular reports.',written('52247')),
 '7b1633291ebe722e2f46de3d140d3ac9':d('Anna Sabine welcomed a harms-based approach but warned that account-free access and platforms changing their classification could undermine the restrictions. She asked why gaming services were excluded despite user communication in Roblox, and questioned whether Ofcom had sufficient enforcement resources.',hansard),
 '8bb8265b70beab7cebe5539b2eb33f9d':d('Lisa Nandy said the regulations focused on functions rather than branding. She acknowledged the risks from stranger communication and livestreaming, explaining that the social media restrictions were accelerated. She committed to laying a further package covering games, messaging and marketplaces by May at the latest.',hansard),
 '9afea596c0bb217415234ec25d09fa21':d('Alison Bennett relayed a school concern about the misuse of WhatsApp by eleven- and twelve-year-olds. She challenged the exclusion of messaging services and sought action to help families prevent dependence, bullying and harassment through those applications.',hansard),
 'a183c182d563536e9f0ddcb28127a9dc':d('Nandy recognised similar concerns from families. She said the next regulations, intended before May, would address stranger communications and livestreaming, applying across messaging services, gaming and marketplaces rather than only conventional social media. This was a policy commitment, not an enacted rule.',hansard),
 '01a151f52644dd78b4e631bc056474ad':d('Kirsty Blackman welcomed movement on habit-forming design but argued that sites enabling predatory contact deserved greater focus. She asked ministers to meet cross-party colleagues and address predatory behaviour in gaming and other apps alongside measures aimed at addictive features.',hansard),
 'cde7c9571fd83f341d709960f5bccbc7':d('Nandy acknowledged Blackman’s earlier work, agreed to meet and repeated the commitment to introduce further regulations before May. She confirmed the issue was under consideration without providing detailed game-specific safeguards or a separate implementation timetable in that exchange.',hansard),
 'b2229b090264107d7ea11375b440922e':d('Greg Smith asked about YouTube Kids’ position under the restrictions, citing his family’s experience of harmful material passing filters. He highlighted promotion of games such as Roblox and argued that harmful user-generated material, as well as chat, should be addressed.',hansard),
 '68923807504614a0744d91cb40831cc4':d('Nandy said young people use YouTube to learn and explore creativity, but the general service was in scope and needed to change. She did not consider YouTube Kids currently in scope, while recognising that the service might still need changes and offering further discussion.',hansard)
}
