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
   p(G,'Art. 20','Prohibit paid loot boxes as defined in Art. 2(IV) in games directed at or likely accessed by minors, taking age classification into account.'),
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

 'SG-OSO-2024': {
  source:'https://www.imda.gov.sg/-/media/imda/files/regulations-and-licensing/regulations/codes-of-practice/codes-of-practice-media/code-of-practice-for-online-safety-social-media-services.pdf',
  scope:'Designated social media services under Broadcasting Act; substantive code obligations, not a general social media ban.',authority:'IMDA',
  tierNote:'All users receive baseline safeguards; child accounts (under 18) require additional protection. The separate proposed age tiers and future legislation are not treated as current duties.',
  points:[
   p(S,'Code · user safety','Maintain content standards and systems to reduce exposure to the specified harmful content categories.'),
   p(S,'Code · moderation','Proactively detect and rapidly address child sexual exploitation and abuse content and related activity, including grooming; livestreams are within scope.'),
   p(S,'Code · user tools','Enable users to restrict harmful material, unwanted interactions and inappropriate contact.'),
   p(S,'Code · child safety','Do not target children with material reasonably expected to harm their physical or mental welfare.'),
   p(S,'Code para. 18','Where children are not excluded, differentiate child accounts and apply stronger, age-appropriate protective defaults.'),
   p(S,'Code para. 20','Explain the effect of opting out of child safeguards to children or guardians as appropriate.'),
   p(S,'Code · user reporting','Offer accessible reporting and take diligent, timely action on reports of harmful content violating published standards.'),
   p(S,'Code · accountability','Submit annual online safety reports detailing mitigation and user safety measures for IMDA public assessment.'),
  ],supplemental:[
   {title:'MDDI: safeguards and yearly reporting',url:'https://www.mddi.gov.sg/newsroom/pq-on-powers-to-review-content-algorithms-of-social-media-companies/'},
   {title:'MDDI: response on livestreams and detection',url:'https://www.mddi.gov.sg/newsroom/mddi-s-pq-response-to-government-s-assessment-of-social-media-s-efforts-to-detect-child-sexual-exploitation-and-abuse-in-livestreams/'}
  ]},
 'SG-ADS-COP-2025':{
  source:'https://www.imda.gov.sg/-/media/imda/files/regulations-and-licensing/regulations/codes-of-practice/code-of-practice-app-distribution-services/code-of-practice-for-online-safety-app-distribution-services.pdf',
  scope:'Designated app distribution services; code effective 31 March 2025, age assurance required from 1 April 2026.',authority:'IMDA',
  tierNote:'Base safeguards for every user; children below 18 receive differentiated account protection unless child users are excluded. App rating determines age suitability, including games.',
  points:[
   p(G,'Code paras. 19–22','Apply robust age assurance so under-18 users cannot access or download apps assessed as inappropriate for their age, including gaming apps.'),
   p(G,'Code · harmful content safeguards','Minimise exposure to harmful material found in distributed apps, including games; this is an app-store duty, not a general game publisher age ban.'),
   p(O,'Code paras. 19–22','Determine account holder age or age range with reasonable accuracy, using proportionate data collection.'),
   p(O,'Code · child accounts','Provide stronger age-appropriate default settings for minors unless excluded from the service; warn about opting out of protective defaults.'),
   p(O,'Code · proactive safety','Use systems to reduce harmful content exposure and proactively detect and swiftly address online child sexual exploitation and abuse activity.'),
   p(O,'Code · accountability','Submit an annual online safety report to IMDA detailing protective measures.'),
  ],supplemental:[
   {title:'MDDI: compliance and timing',url:'https://www.mddi.gov.sg/newsroom/mddi-s-response-to-pq-on-app-stores--compliance-with-age-assurance-measures-and-enforcement-actions-against-non-compliant-stores/'},
   {title:'MDDI: gaming applicability',url:'https://www.mddi.gov.sg/newsroom/mddi-s-response-to-pq-on-holding-gaming-platforms-accountable-for-addictive-algorithmic-design-targeting-minors-and-mandating-reporting-on-usage-data-and-duty-of-care-obligations/'}
  ]},
 'IN-DPDP-2023':{
  source:'https://www.meity.gov.in/static/uploads/2024/02/Digital-Personal-Data-Protection-Act-2023.pdf',
  scope:'Digital personal data processing in India and qualifying overseas processing offering goods or services in India. Main child duties phased to 13 May 2027.',
  authority:'Data Protection Board of India',tierNote:'General data fiduciaries have baseline duties; notified Significant Data Fiduciaries face additional governance requirements based on sensitivity, volume and risk. Children are under 18. Exact statutory exemptions and commencement must be checked.',
  points:[
   p(S,'S. 9(1), Rule 10','Obtain verifiable parental or lawful guardian consent before processing a child’s data; use appropriate safeguards to establish that the parent is an identifiable adult.'),
   p(S,'S. 9(2)–(3)','Avoid processing detrimental to child welfare; prohibit tracking, behaviour monitoring and targeted advertising to children, subject to prescribed exceptions.'),
   p(G,'S. 9(4)–(5), Rule 12/Fourth Schedule','Apply child-specific safeguards to game accounts and purchases where data is processed. Exceptions concern consent and tracking/advertising in specified contexts, not the child-welfare duty.'),
   p(O,'Ss. 4–6','Process for lawful consented purposes or specified legitimate uses; issue clear notices with rights and complaint routes, and permit withdrawal as easily as consent.'),
   p(O,'S. 8(1)–(4)','Remain responsible for compliant processing, use processors under valid contracts, ensure accuracy where legally required and implement technical and organisational measures.'),
   p(O,'S. 8(5)–(6)','Apply reasonable data security safeguards; notify the Board and affected individuals of breaches as prescribed.'),
   p(O,'S. 8(7)–(10)','Delete data when consent is withdrawn or purpose no longer served unless retention is legally required; provide contact and grievance mechanisms.'),
   p(O,'Ss. 11–13','Enable applicable access, correction, erasure and grievance rights.'),
   p(O,'S. 10(2)','Notified Significant Data Fiduciaries appoint a resident DPO and independent auditor and conduct prescribed periodic impact assessments and audits.'),
  ],supplemental:[{title:'Final DPDP Rules 2025',url:'https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf'}]},
 'IN-IT-RULES-2026':{
  source:'https://www.meity.gov.in/static/uploads/2026/02/f55fe52418b03f58b0669f6a8bc03b6d.pdf',
  scope:'Amendment notified 10 February 2026, effective 20 February; intermediaries and significant social media intermediaries, including those enabling synthetic audiovisual content.',
  authority:'MeitY',tierNote:'General intermediary obligations; additional duties for intermediaries enabling synthetic content; further verification obligations for significant social media intermediaries (SSMIs). Not an AI companion-specific law.',
  points:[
   p(S,'R. 3(1)(c)','Notify users at least quarterly, in clear language, of enforcement consequences for violating terms and potential legal penalties.'),
   p(S,'R. 3(1)(d)','Reduce statutory action period for qualifying unlawful-content notices from 36 hours to three hours.'),
   p(S,'R. 3(2)(a)–(b)','Apply shortened grievance windows under the amended rules: seven days, 36 hours or two hours depending on complaint category.'),
   p(S,'R. 4(1A)','SSMIs require synthetic-content declarations before display or upload, apply proportionate verification tools and prominently identify confirmed synthetic material.'),
   p(S,'R. 4(4)','Deploy appropriate technical measures for the covered content detection obligations rather than merely endeavouring to do so.'),
   p(O,'R. 2(1)(wa)','Identify realistic artificially generated audiovisual depictions; ordinary editing, technical enhancement and specified non-deceptive preparation are excluded.'),
   p(O,'R. 3(3)(a)(i)','Use reasonable technical safeguards against unlawful synthetic content, including exploitation, nonconsensual imagery and deceptive impersonation covered by law.'),
   p(O,'R. 3(3)(a)(ii), (b)','Label permitted synthetic material visibly or through audio disclosure; embed persistent provenance where feasible and do not enable removal.'),
   p(O,'R. 3(1)(ca)–(cb)','Advise users of synthetic-content consequences and act expeditiously on violations; retain evidence and report offences as legally required.'),
  ]},
 'MY-ONSA-2025':{
  source:'https://lom.agc.gov.my/ilims/upload/portal/akta/outputaktap/2867049_BI/Act%20866-Online%20Safety%20Act%202025.pdf',
  scope:'Licensed applications and content applications service providers; Act can extend offshore to licensees serving Malaysia; private messaging features are excluded (ss. 2–3).',authority:'MCMC',
  tierNote:'All covered users: harmful-content mitigation; under-18 child users: additional design protections; priority harmful content: immediate inaccessibility and assessment. No blanket gaming coverage without licence and service scope analysis.',
  points:[
   p(S,'S. 13','Implement code-specified harm mitigation or alternatives demonstrated to MCMC to be better; avoid disproportionate limits on expression.'),
   p(S,'S. 14','Publish clear, accessible, regularly updated user guidelines about safety measures and terms.'),
   p(S,'S. 15','Provide tools to restrict other users from identifying, locating or contacting users.'),
   p(S,'Ss. 16–17','Offer accessible reporting and responsive assistance mechanisms.'),
   p(S,'S. 18(3)','For services likely accessed by children, prevent access to suspected harmful content; limit adult-child contact and adults viewing child personal details.'),
   p(S,'S. 18(3)(c), (e)','Limit features prolonging child use and control personalised recommendation systems for child users.'),
   p(G,'Ss. 2, 18','Apply the above safety-design duties where a game service is a covered licensed service likely accessed by children; private messaging exception and product scope must be checked.'),
   p(O,'Ss. 19, 22','Build an all-user priority-harm blocking mechanism; immediately restrict reported priority content, assess it and permanently restrict confirmed content.'),
   p(O,'S. 20','Prepare, publish, update and submit an Online Safety Plan in the prescribed form, excluding user personal information.'),
   p(O,'Ss. 21–23','Acknowledge, assess and notify reporters of decisions within applicable prescribed time periods; allow review of specified dismissals and actions.'),
  ]},
 'BR-REVIEW-14852-2024':{
  source:'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2024/lei/l14852.htm',
  scope:'Brazil electronic game industry framework; interactive products directed at children/adolescents receive distinct safeguards; ECA Digital extends specified safeguards to likely child access.',
  authority:'Competent classification and child-protection authorities; ANPD oversight under implementing decree',
  tierNote:'Age-indicative classification takes microtransaction risks into account. No general pre-approval for covered game development; games within gambling exclusion are outside the framework.',
  points:[
   p(G,'Art. 3','Observe indicative age classification, including consideration of risks arising from microtransactions.'),
   p(G,'Art. 15 §§2–3','Developers should make efforts to listen to children. Official games, systems and communities must not foster neglect, abuse or discrimination; implement accessibility measures.'),
   p(G,'Art. 16(I–II)','Provide abuse reporting and complaints systems, and inform reporters of the outcome within a reasonable period.'),
   p(G,'Art. 16(III)','Provide ways to seek a moderation decision review or reversal of penalties.'),
   p(G,'Art. 16(IV)','Publish reporting volumes/categories, moderation and risk mitigation methods, sanctions, ban-evasion prevention and proactive education measures.'),
   p(G,'Art. 16(V)','Prohibit interactions, content exchanges and conduct violating children’s rights in terms of use.'),
   p(G,'Art. 16(VI)','Maintain parental supervision and moderation tools respecting developing autonomy; inform child users about their activation and parameters.'),
   p(G,'Art. 16(VII–VIII)','Continuously improve contact-risk safeguards; allow disabling interactions and present reporting/appeal information in accessible Portuguese.'),
   p(G,'Art. 17','Restrict children’s in-game purchases and commercial transactions by default where applicable to ensure guardian consent.'),
  ]},
 'ID-PP-17-2025':{
  source:'https://jdih.bpkp.go.id/dokumen/data_dokumen/Salinan%20PP%20Nomor%2017%20Tahun%202025_compressed.pdf',
  scope:'Electronic system operators supplying connected products, services and features designed for or likely accessed by children.',
  authority:'Komdigi',tierNote:'High or low risk based on stranger contact, harmful content, exploitation as consumers, personal-data safety, addiction and psychological/physiological harm. Age bands and parental approval affect account eligibility; implementation under Regulation 9/2026.',
  points:[
   p(S,'Arts. 4–5','Assess products and features intended for or likely accessed by children, including evidence of child user composition, targeted marketing and child-attractive design.'),
   p(S,'Arts. 5, 20–22','Assess high or low risk and apply age eligibility and appropriate age verification; obtain parental consent where required.'),
   p(G,'Arts. 4–5, 20–22','Evaluate gaming features separately for stranger interaction, harmful content, consumer exploitation, addictive use and data risks, rather than assuming all games are one category.'),
   p(O,'Arts. 20–22','Apply age suitability requirements to covered products and account eligibility; distinguish child-directed, low-risk provisions from high-risk restrictions.'),
   p(O,'Arts. 49–50','Observe the transition for operators to adjust systems, up to two years from promulgation, subject to specific implementing requirements.'),
  ],supplemental:[
   {title:'Komdigi statutory risk-assessment text',url:'https://jdih.komdigi.go.id/produk_hukum/unduh/id/965/t/peraturan%2Bpemerintah%2Bnomor%2B17%2Btahun%2B2025#page=5'},
   {title:'Ministry implementation announcement',url:'https://portal.komdigi.go.id/kanal-publik/berita-kini/permen-komdigi-terbit-pemerintah-mulai-implementasi-perlindungan-anak-di-platform-digital'}
  ]},
 'ID-PERMEN-9-2026':{
  source:'https://peraturan.bpk.go.id/Details/346040/permenkomdigi-no-9-tahun-2026',
  scope:'Implementing rules for PP Tunas; operators of child-directed or likely child-accessible products, services and features.',
  authority:'Komdigi',tierNote:'High/low risk per Art. 8 and PP Tunas; networking and social media default high risk unless ministerial determination changes profile. Under 13 low-risk child-designed accounts only with parental consent; high-risk account minimum 16, under-18 safeguards remain.',
  points:[
   p(S,'Art. 30','Treat covered social networking and social media as high risk unless the documented assessment and ministerial determination establish otherwise.'),
   p(S,'Art. 30(3)','Deactivate accounts of children under 16 on covered high-risk networking/social media services.'),
   p(G,'Art. 8; Ministerial Decree 140/2026','Assess game features and services against the statutory child-risk criteria. The government expressly included Roblox in the initial high-risk group.'),
   p(O,'Arts. 2, 8','Use defined age bands and assess child-designed/likely accessible products; check low-risk age/account conditions and guardian consent.'),
   p(O,'Ch. III','Perform operator self-assessment and submit accurate, complete risk information for government verification and profile determination.'),
   p(O,'Ch. II–III','Implement appropriate safety-by-design, privacy-by-design and age assurance measures and applicable follow-up reporting or reassessment.'),
  ],supplemental:[
   {title:'Komdigi implementation and initial high-risk designations',url:'https://portal.komdigi.go.id/kanal-publik/berita-kini/permen-komdigi-terbit-pemerintah-mulai-implementasi-perlindungan-anak-di-platform-digital'},
   {title:'Government-hosted unofficial translation, age thresholds',url:'https://jdih.komdigi.go.id/index.php/produk_hukum/unduhTerjemahan/id/1007/t/peraturan%2Bmenteri%2Bkomunikasi%2Bdan%2Bdigital%2Bnomor%2B9%2Btahun%2B2026#page=14'}
  ]},
 'KR-AI-FRAMEWORK-2025':{
  source:'https://www.law.go.kr/LSW/lsInfoP.do?ancYnChk=0&lsiSeq=282791',
  scope:'AI businesses supplying covered AI systems or products/services using them; obligations differentiate generative AI, high-impact AI and compute-threshold systems.',
  authority:'Ministry of Science and ICT',tierNote:'Generative or high-impact AI: transparency. High-impact AI: check classification in advance and implement safety/trust measures. Systems at prescribed cumulative training compute threshold: lifecycle risk and reporting. These categories overlap, not a universal ban.',
  points:[
   p(A,'Art. 31(1)–(3)','Notify users in advance of products/services operating with high-impact or generative AI; clearly mark realistic synthetic audio, images or video and generative outputs, with creative exceptions.'),
   p(O,'Art. 32','For systems meeting the prescribed training-compute threshold, identify, assess and mitigate risks throughout the lifecycle; monitor/respond to safety incidents and submit results to MSIT.'),
   p(O,'Art. 33','Review whether AI qualifies as high-impact before provision; seek an official determination where necessary.'),
   p(O,'Art. 34(1)(1)','Establish and operate high-impact AI risk-management measures.'),
   p(O,'Art. 34(1)(2)','To the technically feasible extent, establish methods to explain outputs, principal decision criteria and the overview of training data.'),
   p(O,'Art. 34(1)(3)–(4)','Implement user protection measures and human management/supervision of high-impact AI.'),
   p(O,'Art. 34(1)(5)','Create and retain documentation demonstrating safety and trust measures.'),
   p(O,'Art. 34(3)','Check equivalent sector-law measures deemed compliance under prescribed rules.'),
   p(O,'Art. 36','Covered overseas businesses meeting decree thresholds designate a domestic representative in writing and notify MSIT.'),
  ],supplemental:[{title:'Art. 32 safety duties',url:'https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1031809459'},{title:'Art. 34 high-impact duties',url:'https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1031810809'}]},
 'VN-DECREE-147-2024':{
  source:'https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-147-2024-nd-cp-43155/52693.htm',
  scope:'Internet and online information services including social networks and G1–G4 online gaming services. Original decree effective 25 December 2024; later administrative amendments must be checked.',
  authority:'Government of Vietnam / competent regulators',
  tierNote:'Games are categorised G1–G4 by service model; G1-specific licence and time requirements must not be generalised to every product. Under-16 account supervision and under-18 playtime limits are differentiated age requirements.',
  points:[
   p(S,'Decree 147 · account rules','For users under 16, a parent or guardian registers using their own details and supervises the child’s social media use. This is not the separate proposed under-16 posting ban.'),
   p(G,'Art. 39','G1 providers verify user accounts and manage under-18 playtime: no more than 60 minutes per game per day and 180 minutes across that enterprise’s games per day.'),
   p(G,'Art. 39; Decree account rules','Collect accurate player name, birth date and Vietnamese mobile number; a parent or guardian registers and supervises under-16 players.'),
   p(G,'Decree · player data','Retain player information during service and six months after cessation; enable choices over promotional use or disclosure and connect prescribed verification systems when ordered.'),
   p(G,'Art. 57','Create virtual items, units and reward points consistent with game approval/notification filings. Restrict transfer, trade between players, or conversion into money or externally valuable items.'),
   p(G,'Art. 39','Display required rating and playtime health warnings and implement applicable game/forum moderation and records.'),
  ],supplemental:[
   {title:'Official summary: virtual items, accounts and data',url:'https://xaydungchinhsach.chinhphu.vn/nghi-dinh-147-2024-nd-cp-khong-mua-ban-vat-pham-ao-giua-nhung-nguoi-choi-tro-choi-dien-tu-voi-nhau-119241113161443995.htm'},
   {title:'Subsequent Decree 116/2026 administrative amendments (scope review pending)',url:'https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-116-2026-nd-cp-469315.htm'}
  ]},

 'KR-GAME-7941-2006':{
  source:'https://www.law.go.kr/LSW/lsInfoP.do?lsId=010196',
  scope:'Game makers, publishers and service providers; chance-based item rules apply to covered online games, with decree exceptions.',
  authority:'Ministry of Culture, Sports and Tourism / Game Rating and Administration Committee',tierNote:'Game ratings (including youth/age categories) and activity-specific duties; chance-based items require probability transparency, not a blanket loot-box prohibition. Later October 2026 amendment effective April 2027 must be tracked separately.',
  points:[
   p(G,'Art. 33(1)','Display producer or publisher business name, game rating and content information on distributed games.'),
   p(G,'Art. 33(2)','Disclose chance-based item types and supply probabilities for each type in the game, its website and relevant advertising/promotional material.'),
   p(G,'Enforcement Decree Art. 19-2','Disclose total quantity or supply period where limited, and additional notified information material to purchasing decisions. Observe prescribed display formats and exceptions.'),
   p(G,'Art. 33-2','Compensate users harmed by omitted or false probability disclosures; intentional breaches can attract enhanced damages up to three times the recognised loss.'),
   p(G,'Art. 31-2','Qualifying offshore distributors/providers without a Korean place of business appoint a domestic representative and include prescribed information in terms.'),
   p(G,'Art. 33(3)–(4)','Attach game-operating information devices when prescribed and follow decree display methods and scope.'),
  ],supplemental:[
   {title:'Art. 33 official provision',url:'https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1025570491'},
   {title:'Enforcement Decree Art. 19-2',url:'https://www.law.go.kr/LSW/lsLinkCommonInfo.do?lspttninfSeq=56614'},
   {title:'2025 consolidated version with civil remedies',url:'https://www.law.go.kr/LSW/lsInfoR.do?ancYnChk=0&chrClsCd=010202&efYd=20251023&lsiSeq=265811&urlMode=lsInfoP'},
   {title:'Future version, effective 21 April 2027',url:'https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=291207'}
  ]},

 'NP-SOCIAL-2080':{
  source:'https://giwmscdnone.gov.np/media/app/public/22/posts/1701329617_14.pdf#page=3',
  scope:'Social network platforms operating in Nepal. Government-stamped English translation and official notices; exact consolidated status and commencement remain under review.',
  authority:'Ministry of Communication and Information Technology',tierNote:'Section 5 distinguishes small platforms below 100,000 users and large platforms above 100,000 users. Large operators require resident grievance and compliance officers; the English translation leaves the exact boundary at 100,000 unclear.',
  points:[
   p(S,'S. 3(4)–(9)','Enlist with the ministry using Schedule 1 documents. Update registration details every three years; unlisted platforms may be banned, subject to the civic education/social empowerment exception.'),
   p(S,'Ss. 5–6','Establish a point of contact in Nepal; where no local office exists, designate a contact or establish an office within the stated three months from commencement.'),
   p(S,'S. 5(2)–(3)','Large services arrange resident grievance handling and self-regulation compliance officers and notify the management unit of specified contact or officer changes.'),
   p(S,'S. 7','The local contact identifies prohibited material, coordinates temporary or permanent inactivation and informs relevant bodies.'),
   p(S,'S. 8(1)(a)','Develop moderation methods and other measures to prevent material and advertising contrary to applicable law.'),
   p(S,'S. 8(1)(b)–(c)','Remove covered prohibited content within 24 hours of identified complaint or instruction from the management unit/relevant body.'),
   p(S,'S. 8(1)(d)','Use security standards to protect personal details, avoiding publicity or unrelated uses.'),
   p(S,'S. 14','Prioritise complaints involving women, children and sexual minorities.'),
   p(S,'Separate ministry notice','Implement local-language filtering and moderation and cooperate with authorities on unlawful material; distinguish additional Council responsibilities from original directive provisions.'),
  ],supplemental:[
   {title:'Government-stamped text: classification and contact',url:'https://giwmscdnone.gov.np/media/app/public/22/posts/1701329617_14.pdf#page=6'},
   {title:'Government-stamped text: moderation duties',url:'https://giwmscdnone.gov.np/media/app/public/22/posts/1701329617_14.pdf#page=7'},
   {title:'Separate MoCIT implementation notice',url:'https://giwmscdnone.gov.np/media/pdf_upload/en_ynregh7.pdf'}
  ]},
 'NP-PRIVACY-2075-14':{
  source:'https://lawcommission.gov.np/content/12261/the-privacy-act-2075/',
  scope:'Personal privacy and protection of personal information, including covered public and corporate bodies. Authenticated and immediately commenced 18 September 2018 per reviewed official text.',
  authority:'Relevant Nepal authorities and courts',tierNote:'General privacy rights and consent rules; special guardian consent for disclosures involving children under 18 or persons covered by the statutory protected categories. Not a gaming-specific tier regime.',
  points:[
   p(O,'S. 12(2)–(3)','Obtain consent to collect covered personal/family data and use consent-based information for the purpose for which it was collected.'),
   p(O,'S. 12(4)–(5)','Do not disclose specified personal data to others without consent, subject to statutory exceptions including legally authorised investigation and court requirements.'),
   p(O,'Ch. 5 and Individual Privacy Rules','Protect listed personal documents; this does not establish a general requirement to collect identity documents.'),
   p(O,'Ch. 12 · guardian consent','Where disclosure may be made by consent under the Act, child-related confidentiality may be waived only where in the child’s interest and the guardian or authorised caretaker has consented.'),
  ],supplemental:[{title:'Official English Privacy Act, s.12',url:'https://nic.gov.np/files/new_files/the-privacy-act-2075-2018.pdf#page=8'},{title:'Law Commission chapter on protected data',url:'https://repository.lawcommission.gov.np/np/documents/prevailing-law/statutes-acts/%E0%A4%B5%E0%A5%88%E0%A4%AF%E0%A4%95%E0%A5%8D%E0%A4%A4%E0%A4%BF%E0%A4%95-%E0%A4%97%E0%A5%8B%E0%A4%AA%E0%A4%A8%E0%A5%80%E0%A4%AF%E0%A4%A4%E0%A4%BE-%E0%A4%B8%E0%A4%AE%E0%A5%8D%E0%A4%AC%E0%A4%A8%E0%A5%8D/%E0%A4%AA%E0%A4%B0%E0%A4%BF%E0%A4%9A%E0%A5%8D%E0%A4%9B%E0%A5%87%E0%A4%A6-%E0%A5%AC-%E0%A4%A4%E0%A4%A5%E0%A5%8D%E0%A4%AF%E0%A4%BE%E0%A4%99%E0%A5%8D%E0%A4%95-%E0%A4%B8%E0%A4%AE%E0%A5%8D%E0%A4%AC/'}]},
 'TH-DPS-2565':{
  source:'https://www.etda.or.th/getattachment/Regulator/DigitalPlatform/law/Clean-Royal-Decree-on-DP-Corrected-1.pdf.aspx?lang=th-TH',
  scope:'Electronic intermediary services connecting parties for electronic transactions, with exclusions for single operator/affiliate offerings and specified regulated services. Official ETDA translation; Thai text authoritative.',
  authority:'ETDA',tierNote:'Brief notification for below-threshold/exempt services; full notice for revenue above THB1.8m natural person, THB50m juristic person or over 5,000 monthly users. Large designated: revenue >THB300m/type, THB1bn total or >10% population. Specified high-impact/risk and critical-sector operators carry added duties.',
  points:[
   p(S,'Ss. 16–17','Covered paid intermediation/search services publish clear terms, fees, suspension, ranking/recommendation and ad parameters, reviews, data handling, disputes, suitability ratings and unlawful-content policies.'),
   p(G,'S. 3','Assess game marketplaces/intermediation features against the statutory transaction scope; sale of only a single operator’s own services is excluded from the definition.'),
   p(O,'Ss. 8, 12–13','Notify ETDA before commencing business in the prescribed full or brief form with operator, service, users and other applicable information.'),
   p(O,'Ss. 9–11','Overseas operators serving Thai users must notify and appoint a local point of contact; a Thai business establishment is not inherently required.'),
   p(O,'S. 15','Report annually within 60 days of year end and notify specified changes within 30 days.'),
   p(O,'Ss. 17, 22','Submit annual compliance reports and notify changes to terms for covered services.'),
   p(O,'Ss. 18–21','Designated large platforms implement risk mitigation, security, crisis response, compliance officers and external audit; specified platforms assess and mitigate risk.'),
   p(O,'S. 23','Specified designated operators consult users for at least 15 days before covered terms changes unless statutory exceptions apply.'),
   p(O,'Ss. 25–26','Provide complaint, support and remedy mechanisms; covered operators state redress procedures in terms.'),
   p(O,'S. 28','Notify ETDA 60 days before cessation, or 120 days and submit a user-care plan for designated/section 16 operators.'),
  ]},
 'TH-CCA-2550':{
  source:'https://cpd.go.th/images2/CPD-Computer-Crime-Act-2560.pdf',
  scope:'Computer-related offences and service providers under the 2007 Act as amended in 2017. Thai Gazette amendment; provider duties distinct from individual criminal prohibitions.',
  authority:'Ministry of Digital Economy and Society / competent officials and courts',
  tierNote:'No platform-size or AI-risk tiers. Liability differs by involvement in specified offences, lawful orders and applicability of traffic-data retention obligations.',
  points:[
   p(S,'Ss. 14–15','A service provider cooperating, consenting or conniving in specified section 14 computer-content offences within its systems may face the corresponding penalty.'),
   p(S,'S. 15','Follow the ministerial notice, suppression and removal procedure; demonstrated compliance can exempt the provider from section 15 punishment.'),
   p(S,'S. 20','Comply with lawful orders to block dissemination or remove computer data, within the prescribed court-order and implementation process.'),
   p(O,'S. 26','Retain covered computer traffic data for at least 90 days from its entry into the system; a case-specific competent official order may require up to two years.'),
   p(O,'Ss. 18–19','Provide applicable data or assistance when lawfully required under statutory investigative powers; certain intrusive powers require court approval.'),
  ],supplemental:[{title:'Government summary and legal register',url:'https://mdes.go.th/law/detail/3618-COMPUTER'}]},

 'PH-RA-11930':{
  source:'https://elibrary.judiciary.gov.ph//thebookshelf//showdocs/2/95572',
  scope:'Enacted law covering online child sexual abuse or exploitation and child sexual abuse or exploitation material. Duties distinguish internet intermediaries, access providers and other service providers.',
  authority:'Competent authorities including PNP, NBI and NTC',
  tierNote:'No size tiers; obligations are function-specific. Participative network providers, including social media, fall within the intermediary definition; games may qualify by their services, not merely their label.',
  points:[
   p(S,'S. 9(a)(1)','Prohibit covered abusive livestreams and material in third-party users’ and creators’ terms of service.'),
   p(S,'S. 9(a)(3)','Block or remove covered material or streams within 24 hours after competent authority notice or an adequately identifying notice. Additional 24 hours may be available on written justification for specified notices.'),
   p(S,'S. 9(a)(2)','Preserve specified subscriber/registration information and traffic data for six months; content data for one year. Observe applicable extensions and pending proceedings, protect integrity, and apply longer foreign-corporation retention periods when required.'),
   p(G,'Ss. 3(p), 9(a)','Apply intermediary obligations to covered third-party content and interactive services in games where the provider meets the definition; this Act does not regulate loot-box purchases generally.'),
   p(O,'S. 9(b)','Internet access providers must report knowledge of suspected covered abuse activity occurring or likely through their servers to law enforcement within 48 hours.'),
   p(O,'S. 9(a)(3)','Removal does not erase the separate obligation to preserve evidence specified by competent authorities.'),
  ],supplemental:[{title:'Implementing rules',url:'https://elibrary.judiciary.gov.ph//thebookshelf//showdocs/2/97582'}]},
 'PH-RA-11930-IRR':{
  source:'https://elibrary.judiciary.gov.ph//thebookshelf//showdocs/2/97582',
  scope:'Implementing rules of RA 11930; read jointly with the statute, especially section 9.',
  authority:'Competent authorities under RA 11930',
  tierNote:'Function-based obligations; not a standalone general online safety or gaming law.',
  points:[
   p(S,'S. 110(a)','Incorporate prohibitions on covered child exploitation streams and material into service terms for third-party users and creators.'),
   p(S,'S. 110(b)','Retain covered subscriber and traffic records for six months and content for one year; follow statutory evidence specification, extensions, integrity and longer applicable retention requirements.'),
   p(S,'S. 110(c)','Remove or block qualifying material within 24 hours of relevant notice; a justified first extension may be available under the statute.'),
   p(S,'S. 110(c), final proviso','A further single 24-hour extension may be requested in writing for incomplete identifying information or valid reasons such as high content volume or length. For incomplete notices, that period begins on receiving complete information.'),
   p(O,'S. 110(b)–(c)','Preserve specified evidence independently of blocking or removal; do not destroy it merely because access is disabled.'),
  ],supplemental:[{title:'Parent statute',url:'https://elibrary.judiciary.gov.ph//thebookshelf//showdocs/2/95572'}]},
 'AE-FD-26-2025':{
  source:'https://www.uaelegislation.gov.ae/en/legislations/3912/download',
  scope:'Federal child digital safety decree, including digital platforms operating in or directed to UAE users. Exact transition and detailed classification requirements must be checked separately.',
  authority:'Child Digital Safety Council / TDRA and competent entities',
  tierNote:'Article 6 classification determines applicable controls; article 10 differentiates protections by age group. Detailed implementing classifications are not inferred from the decree alone.',
  points:[
   p(S,'Art. 10(1)(a)','Make high-privacy and protective settings the initial defaults for child accounts.'),
   p(S,'Art. 10(1)(b)','Implement age-sensitive controls, access restrictions and suitable age verification.'),
   p(S,'Art. 10(1)(c)','Operate content filters, age classification and targeted advertising controls; switch off excessive engagement features as appropriate to age.'),
   p(G,'Arts. 1, 9(1)','Prevent children from accessing, participating in or opening accounts for defined online commercial gaming, directly or indirectly, including through promotion and data exploitation. Definition covers games primarily designed to generate financial return for operators, including wagering; not a blanket ban on every video game.'),
   p(G,'Art. 9(2)','Platforms and internet access providers implement technical and organisational measures against children’s access to prohibited commercial games, including age checks, guardian tools and harmful-content blocking.'),
   p(O,'Art. 10(1)(d)','Apply privacy and data protection measures suited to different child age groups.'),
   p(O,'Art. 10(1)(e)','Provide parents guidance and controls, including limits on daily usage.'),
  ],supplemental:[{title:'Official definition',url:'https://www.uaelegislation.gov.ae/en/legislations/3912/download#page=4'},{title:'Articles 9 and 10',url:'https://www.uaelegislation.gov.ae/en/legislations/3912/download#page=10'}]},
 'AE-CR-106-2026':{
  source:'https://uaelegislation.gov.ae/en/legislations/4506',
  scope:'Cabinet resolution on children’s social-media access; detailed applicability/commencement must be checked against official transition provisions.',
  authority:'National Media Authority (content) / TDRA (technical); Child Digital Safety Council',
  tierNote:'Below 15: no personal accounts and restricted features. 15 to under 16: access conditional on enhanced safeguards. Do not extrapolate the same account ban to all games or standalone chatbots.',
  points:[
   p(S,'Art. 3(1)–(2), (5)','Prevent personal accounts for under-15s; guardian consent cannot override the restrictions.'),
   p(S,'Art. 3(2)','Restrict access to full interactive functions for under-15s, such as posting, comment, sharing, open groups and large interactive spaces.'),
   p(S,'Art. 3(3)–(4)','For ages 15 to under 16, restrict harmful/unsuitable content, public sharing and contact with strangers.'),
   p(S,'Art. 3(4)(d)–(e)','Provide guardian controls and restrict risky features including unrestricted messaging, livestreams and intensive recommendations, or deploy approved safe-design measures.'),
   p(S,'Arts. 4–5','Implement reliable approved age verification; self-declaration alone is invalid. Detect and suspend or disable underage accounts and prevent circumvention.'),
   p(S,'Art. 3(4)(c)','Provide technical tools for restricting access periods and daily/nighttime usage in line with approved standards.'),
   p(S,'Art. 4(4)','Comply with applicable personal data and privacy laws when implementing age checks.'),
   p(S,'Art. 5(4)','Prohibit targeted advertising based on child tracking or profiling and commercial exploitation of tracked data; non-profiling contextual advertising and necessary safety processing excepted.'),
   p(S,'Art. 5(5)–(7)','Integrate safety education for children and caregivers; periodically assess child digital risks and report implementation to authorities.'),
  ],supplemental:[{title:'Official age restrictions',url:'https://uaelegislation.gov.ae/en/legislations/4506/download#page=3'},{title:'Age verification',url:'https://uaelegislation.gov.ae/en/legislations/4506/download#page=5'}]},
 'US-COPPA-RULE-2025':{
  source:'https://www.govinfo.gov/content/pkg/FR-2025-04-22/html/2025-05904.htm',
  scope:'Federal COPPA Rule amended in 2025, generally effective June 23, 2025 with compliance by April 22, 2026 (specified safe-harbor provisions excepted). Applies to child-directed websites/services and operators with actual knowledge of collection from children under 13.',
  authority:'Federal Trade Commission',
  tierNote:'Child-directed services and actual-knowledge operators are covered; mixed-audience services may distinguish age before most collection. Not a universal age-verification mandate.',
  points:[
   p(S,'16 CFR 312.4','Give clear online privacy notice and direct notice to parents about collection, use, disclosures and relevant third parties.'),
   p(S,'16 CFR 312.5','Obtain verifiable parental consent before collecting, using or disclosing children’s personal data, except narrow rule exceptions.'),
   p(S,'16 CFR 312.5(a)(2)','Obtain separate parental consent for third-party disclosure unless integral to the service; avoid conditioning access on unnecessary third-party disclosures.'),
   p(G,'16 CFR 312.7','Do not require a child to disclose more personal information than reasonably necessary to participate in a game, prize or other activity.'),
   p(A,'16 CFR 312.2–3','Assess whether child-facing AI services or actual-knowledge operators process covered identifiers, including biometric and government identifiers under the amended definition.'),
   p(O,'16 CFR 312.6','Enable parents to inspect, refuse further processing and request deletion of collected personal information.'),
   p(O,'16 CFR 312.8','Maintain a written information-security programme, risk assessment, safeguards and appropriate third-party protections.'),
   p(O,'16 CFR 312.10','Retain child data only as necessary for the specified purposes; securely delete when no longer needed and disclose a written retention policy.'),
  ],supplemental:[{title:'Codified general duties',url:'https://www.govinfo.gov/content/pkg/CFR-2026-title16-vol1/xhtml/CFR-2026-title16-vol1-sec312-3.html'},{title:'Retention rule',url:'https://www.govinfo.gov/content/pkg/CFR-2026-title16-vol1/xhtml/CFR-2026-title16-vol1-sec312-10.html'}]},
 'US-TAKEITDOWN-2025':{
  source:'https://www.govinfo.gov/content/pkg/PLAW-119publ12/html/PLAW-119publ12.htm',
  scope:'Public Law 119-12, enacted May 19, 2025; covered platforms must establish the statutory notice and removal process within one year. Includes qualifying real and digitally fabricated intimate depictions.',
  authority:'Federal Trade Commission (platform duties)',
  tierNote:'Coverage depends on the statutory covered-platform definition, rather than subscriber tiers. Not a general content-monitoring obligation for all websites or games.',
  points:[
   p(S,'S. 3(a)(1)','Establish a procedure allowing depicted individuals or authorised representatives to request removal of qualifying nonconsensual intimate imagery.'),
   p(S,'S. 3(a)(2)','Give clear and accessible public notice of the removal process and relevant responsibilities.'),
   p(S,'S. 3(a)(3)','After receiving a valid request, promptly remove qualifying imagery within 48 hours and take reasonable steps to identify and remove known identical copies.'),
   p(A,'Ss. 2–3','Include qualifying digitally fabricated intimate imagery in the process where the service meets the covered-platform definition.'),
   p(O,'S. 3(a)(1)','Process requests according to statutory identification and good-faith declaration requirements; preserve the distinction between a qualifying complaint and an unrelated content report.'),
   p(O,'S. 3(b)','Failure to comply with these platform duties is subject to FTC enforcement as specified in the Act.'),
  ]},
 'CA-C34-2026':{
  source:'https://www.parl.ca/DocumentViewer/en/45-1/bill/C-34/first-reading',
  scope:'Proposed Digital Safety Act in Bill C-34, introduced June 10, 2026. The points below describe first-reading text, not current binding duties or a commencement date.',
  authority:'Proposed Digital Safety Commission of Canada',
  tierNote:'Proposed distinct regulated social media, chatbot and other designated online services. Regulations, exemptions, thresholds and service definitions determine scope; private messaging feature exclusion and no general proactive search duty.',
  points:[
   p(S,'Bill ss. 26–30','Would require age assurance to prevent under-16 accounts on specified social media, subject to regulations and statutory exemption mechanism.'),
   p(S,'Bill ss. 31–38','Would require risk mitigation for harmful content, user blocking/reporting functions and synthetic-content labelling.'),
   p(S,'Bill ss. 39–42','Would regulate automated communication, mandate a resource person, preserve specified harmful content and submit a digital safety plan.'),
   p(S,'Bill ss. 43–47','Would require certain child sexual exploitation and nonconsensual intimate content to be inaccessible in Canada, with specified notice, representations and reconsideration procedures.'),
   p(G,'Bill ss. 5–8, 59','Games would be affected only where they meet regulated service definitions or future designated categories; no blanket gaming or loot-box prohibition in the reviewed text.'),
   p(A,'Bill ss. 48–54','Regulated chatbot operators would mitigate harmful content and behaviour and implement crisis intervention arrangements.'),
   p(A,'Bill ss. 56–58','Would provide harmful-content reporting tools, a resource person and a digital safety plan.'),
   p(O,'Bill ss. 20–25','All regulated services would protect children through required design features, age measures for pornographic content and records of compliance.'),
  ]},
 'JP-REVIEW-ACT25-2024':{
  source:'https://www.shugiin.go.jp/Internet/itdb_housei.nsf/html/housei/21320240517025.htm',
  scope:'2024 amendment of the Information Distribution Platform Act, as originally enacted. Later 2026 election amendment requires separate consolidation and commencement check.',
  authority:'Ministry of Internal Affairs and Communications (MIC)',
  tierNote:'Detailed Chapter IV duties apply to designated large-scale telecommunications service providers. Citations refer to the 2024 amendment text; later renumbering may alter consolidated references.',
  points:[
   p(S,'Arts. 20–21','Designated services provide required operator and domestic representative details and notify MIC of changes.'),
   p(S,'Art. 22','Publish an accessible electronic channel for alleged rights infringements, without imposing excessive burden; show when applications were received.'),
   p(S,'Art. 23','Investigate reported rights-infringing information without delay.'),
   p(S,'Art. 24','Appoint appropriately qualified investigators in numbers prescribed according to posting volume and service type; notify MIC.'),
   p(S,'Art. 25','Notify applicants of decisions and, if no removal, reasons within the ordinance period (statutory maximum 14 days); exceptions and delayed decision notices apply.'),
   p(S,'Art. 26','Publish standards governing measures against information transmission and handle changes according to statutory procedures.'),
   p(S,'Art. 27','Explain content restrictions to affected posters and link reasons to published standards, subject to specified exceptions.'),
   p(S,'Art. 28','Publish annual figures and self-assessment on complaints, responses, notifications and information restriction measures.'),
   p(O,'Arts. 29–30','Provide required reports to MIC and comply with lawful corrective orders following statutory recommendation procedures.'),
  ],supplemental:[{title:'2026 election amendment; distinct later text',url:'https://www.shugiin.go.jp/internet/itdb_housei.nsf/html/housei/22120260717058.htm'}]},
 'MX-SEGOB-5606047':{
  source:'https://sidof.segob.gob.mx/notas/docFuente/5606047',
  scope:'2020 Mexican video game content classification equivalence guidelines, with a focus on physical product labelling and sale. Current digital-only applicability requires separate verification.',
  authority:'SEGOB, Directorate General of Radio, Television and Cinematography',
  tierNote:'Content ratings: A (all), B (12+), B15 (15+), C (18+) and D (adult-only). These are age/content classifications, not risk tiers.',
  points:[
   p(G,'Classification guidelines','Use Mexican age classification and prescribed labelling for covered physical games distributed in Mexico.'),
   p(G,'Sales restrictions','For C and D classifications, confirm purchaser adulthood as required rather than selling to minors.'),
   p(G,'Interactive elements','Identify in-game purchases, including random items where the buyer does not know the reward before purchase. This includes paid virtual currencies purchased with real money.'),
   p(G,'Content classification','Use the corresponding content descriptors alongside the age classification, as required by the guidelines.'),
  ],supplemental:[{title:'Official Gazette publication',url:'https://sidof.segob.gob.mx/notas/5606047'}]},

 'PK-REVIEW-PECA-II-2025':{
  source:'https://na.gov.pk/uploads/documents/679b243193585_457.pdf',
  scope:'Prevention of Electronic Crimes (Amendment) Act II of 2025, amending PECA 2016. Focus is statutory platform obligations, not individual offences.',
  authority:'Social Media Protection and Regulatory Authority',
  tierNote:'Social media platform function and specific regulatory directions determine obligations; implementation and conditions may depend on prescriptions.',
  points:[
   p(S,'S. 2Q(1)','When required by the Authority, enlist the social media service in the prescribed form and manner and pay the prescribed fee.'),
   p(S,'S. 2Q(2)','Comply with additional conditions imposed as part of platform enlistment.'),
   p(S,'S. 2R(1)','Respond to lawful Authority directions to remove or block content on statutory grounds, including specified incitement, intimidation and interference with public order.'),
  ],supplemental:[{title:'Gazette page covering enlistment and removal',url:'https://na.gov.pk/uploads/documents/679b243193585_457.pdf#page=10'}]},
 'KH-REVIEW-ECOM-2019':{
  source:'https://www.khmersme.gov.kh/wp-content/uploads/2022/06/Law-on-E-commerce-EN.pdf',
  scope:'Electronic Commerce Law, government-hosted English text. Providers of electronic communications or electronic commerce may fall within the intermediary definition.',
  authority:'Ministry of Commerce / Ministry of Posts and Telecommunications',
  tierNote:'No platform-size tiers. Obligations depend on intermediary role, knowledge, competent authority directions and applicable licensing exemptions.',
  points:[
   p(S,'Art. 24','Conditional protection from liability for third-party records; eligibility depends on lack of knowledge or action under Article 25. No general monitoring duty unless otherwise provided.'),
   p(S,'Art. 25(1)','Once aware information gives rise to civil or criminal liability, promptly remove it from controlled systems and cease related services.'),
   p(S,'Art. 25(1)–(2)','Preserve relevant evidence and notify competent authorities, including when known facts or circumstances may give rise to liability.'),
   p(S,'Art. 25(3)','Comply with competent instructions to remove records, suspend or terminate services to a person, or cease related services. Good-faith directed action has statutory civil protection.'),
   p(O,'Arts. 26–27','Covered intermediaries and commerce providers obtain required permission or licence and online-service certificate, subject to implementing exceptions; comply with approved professional codes and regulations.'),
   p(O,'Art. 24(3)','Observe independent legal, regulatory, court-order and contractual obligations despite the conditional intermediary exemption.'),
  ]},
 'SA-REVIEW-SDAIA-ETHICS-2023-V1':{
  source:'https://dgp.sdaia.gov.sa/wps/wcm/connect/4c56ed1c-1b82-447d-ac29-638f5f99c12e/ai-principles-EN.pdf?MOD=AJPERES',
  scope:'SDAIA published AI ethics principles. Governance recommendations, not evidence of a dedicated binding online safety or AI companion statute; version and statutory force remain under review.',
  authority:'Saudi Data and AI Authority',
  tierNote:'Lifecycle and risk-sensitive guidance, not verified mandatory statutory risk tiers. These points are recommendations.',
  points:[
   p(O,'Principle 1','Design and test for fairness; identify discriminatory outcomes and affected vulnerable groups; use representative training data.'),
   p(O,'Data privacy objective','Protect privacy and data-subject rights in collection and processing.'),
   p(O,'Transparency / explainability','Document datasets and decision processes for traceability; share suitable information with users and stakeholders, respecting privacy and intellectual property.'),
   p(O,'Framework objectives','Assess social, psychological, economic and security harms throughout AI development and operation; adopt responsible development standards.'),
  ],supplemental:[{title:'Official framework and objectives',url:'https://dgp.sdaia.gov.sa/wps/portal/pdp/knowledgecenter/details/AIEthicsAssessment/'}]},

 'JP-ACT58-2026':{
  source:'https://www.shugiin.go.jp/internet/itdb_housei.nsf/html/housei/22120260717058.htm',
  scope:'Act 58 promulgated 17 July 2026; substantive platform/election duties effective 1 March 2027. Not current obligations before that date.',
  authority:'Ministry of Internal Affairs and Communications',
  tierNote:'Designated large-scale telecommunications service providers; existing designations continue. No universal duties on all gaming services or AI companion developers.',
  points:[
   p(S,'Amendment Art. 2; new Art. 27-2','Take measures suited to the service to reduce adverse effects on election fairness from illegal, false, distorted or otherwise damaging information.'),
   p(S,'Amendment Art. 2; Art. 28','Include implementation of election-fairness mitigation measures in annual transparency publication.'),
   p(O,'Amendment Art. 1; election law Art. 142-5','Persons distributing covered online campaign images or videos must label material generated or altered using AI, excluding minor alterations or material unlikely to be mistaken for footage. This is a distributor duty, not automatically a platform duty.'),
   p(O,'Supplementary Arts. 1, 3–4','Apply substantive duties from 1 March 2027; MIC may issue guidance in advance. Existing designation status carries over.'),
  ]},
 'LA-DEC143-2017':{
  source:'https://www.laotradeportal.gov.la/en-gb/site/display/1159',
  scope:'Historical 2017 decision on software and internet content services, provision-level review from government-hosted unofficial English translation; Lao text controls. Current force, amendments and Gazette date remain unverified.',
  authority:'Post and Telecommunications sector, as named in historical text',
  tierNote:'Function-specific licensing for software and internet content centre operations in Laos; no verified risk tiers or automatic application to foreign game providers.',
  points:[
   p(S,'Art. 13(5)','Take responsibility for the operator’s information and ensure it does not harm others.'),
   p(S,'Art. 13(6)','Protect user personal data; do not disclose it except as requested by relevant authorities in the historical text. Check later data-protection law separately.'),
   p(S,'Art. 13(7)','Cooperate in monitoring, inspection and prevention of specified domestic activities affecting public security and societal interests.'),
   p(O,'Arts. 6–7, 15','Obtain required authorisation and meet technical and licensing conditions for the approved service type.'),
   p(O,'Arts. 13(1), (4), 17','Stay within approved service scope, maintain appropriate service quality and do not transfer or lease the licence.'),
   p(O,'Arts. 10, 24–25','Seek required approval for changes, suspension or termination; failure to comply with licensing conditions can lead to fines, suspension or withdrawal under the historical text.'),
  ],supplemental:[{title:'Original Lao text',url:'https://www.laotradeportal.gov.la/upload/files/MPT_Decision-143_20012017-LA.pdf'},{title:'Unofficial English translation',url:'https://www.laotradeportal.gov.la/upload/files/MPT_Decision-143_20012017-EN.pdf'}]},

}
export const wordCount=(s:string)=>s.trim().split(/\s+/).filter(Boolean).length
export type PoliticalDigest={ text:string; source:string; basis:'Reviewed primary source' }
const d=(text:string,source:string):PoliticalDigest=>({text,source,basis:'Reviewed primary source'})
const hansard='https://hansard.parliament.uk/commons/2026-12-08/debates/03AA62D2-258B-4292-B687-162BEE7E6257/SocialMediaAgeOfAccess'
const written=(q:string,date='2026-12-11')=>'https://questions-statements.parliament.uk/written-questions/detail/'+date+'/'+q
// Explicit official cross-references and same-document government answers, preserving original event identities.
export const verifiedGovernmentLinks:Record<string,string[]>={
 'JP-DIET-217-116-A':['JP-DIET-217-116-Q'],
 'JP-DIET-217-123-A':['JP-DIET-217-123-Q'],

 'a43c34e1fde8e10a3e577d75bab907c3':['01589a67c2724a08bcbcdfd530fbdbd4'],
 'efa5e4a42979535022887cc1eaaa98f3':['4dd41ae769a8ed8fb8060fc0369d834c'],
 'SG-PQ-20260505-38-A':['SG-PQ-20260505-38-Q'],
 'SG-PQ-20260506-27-28-A':['SG-PQ-20260506-27-Q','SG-PQ-20260506-28-Q'],
 'SG-PQ-20260908-41-A':['SG-PQ-20260908-41-Q','725238ea0ff95b529a9acee2c983ffba'],
 'SG-PQ-20260908-40-A':['SG-PQ-20260908-40-Q'],
}
const mddi='https://www.mddi.gov.sg/newsroom/'
const sg=(slug:string)=>mddi+slug+'/'
export const politics:Record<string,PoliticalDigest>={
 'JP-DIET-217-116-Q':d("Yahata asked whether existing copyright and competition laws adequately address unauthorized AI alteration of Japanese games, anime and other creative works. She sought dedicated regulation, stronger platform removal obligations and remedies for creators and brands, as well as measures against harmful cross-border misinformation.","https://www.shugiin.go.jp/Internet/itdb_shitsumon.nsf/html/shitsumon/a217116.htm"),
 'JP-DIET-217-116-A':d("The Cabinet said existing laws may apply case by case and favoured combining law with voluntary guidance, reserving regulation for risks industry cannot address. It cited the platform law’s complaint-response obligations and existing IP support. It did not commit to separate deepfake legislation or a compensation scheme.","https://www.shugiin.go.jp/Internet/itdb_shitsumon.nsf/html/shitsumon/b217116.htm"),
 'JP-DIET-217-123-Q':d("Kitano argued that the revised platform law did not protect users against arbitrary moderation. She asked about appeal mechanisms, government review or corrective authority, an independent out-of-court dispute process and whether authorities had investigated unjustified removal decisions or platform rules.","https://www.shugiin.go.jp/Internet/itdb_shitsumon.nsf/html/shitsumon/a217123.htm"),
 'JP-DIET-217-123-A':d("The Cabinet said users could object directly or bring civil proceedings, but the law had no dedicated appeal mechanism. Government lacked authority to adjudicate platform decisions under their published standards and had not investigated them. It was cautious about establishing statutory alternative dispute resolution, citing effectiveness concerns.","https://www.shugiin.go.jp/Internet/itdb_shitsumon.nsf/html/shitsumon/b217123.htm"),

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
 '68923807504614a0744d91cb40831cc4':d('Nandy said young people use YouTube to learn and explore creativity, but the general service was in scope and needed to change. She did not consider YouTube Kids currently in scope, while recognising that the service might still need changes and offering further discussion.',hansard),
 '01589a67c2724a08bcbcdfd530fbdbd4':d('Gabriel Lam asked whether companies carrying out age assurance for social media would be prohibited from retaining identity details beyond verification needs, using them for advertising or profiling, or transferring them to third parties for unrelated purposes. His question concerns how age checks could create secondary privacy risks.',sg('mddi-response-to-pq-on-prohibitions-on-misuse-of-identity-data-collected-by-social-media-age-assurance-providers-for-advertising-profiling-and-third-party-transfers')),
 'a43c34e1fde8e10a3e577d75bab907c3':d('MDDI said age-assurance methods must comply with the PDPA and related guidance. Data should no longer be retained when verification and legitimate legal or business needs end. Other uses or disclosure, including profiling, require applicable consent and notification; the answer did not announce an absolute statutory ban.',sg('mddi-response-to-pq-on-prohibitions-on-misuse-of-identity-data-collected-by-social-media-age-assurance-providers-for-advertising-profiling-and-third-party-transfers')),
 '4dd41ae769a8ed8fb8060fc0369d834c':d('Elysa Chen asked whether all designated app stores met the end-March age-assurance deadline, what enforcement would apply to non-compliance, and when equivalent requirements would reach designated social media. She sought both evidence of compliance and clarity about the next regulatory phase.',sg('mddi-s-response-to-pq-on-app-stores--compliance-with-age-assurance-measures-and-enforcement-actions-against-non-compliant-stores')),
 'efa5e4a42979535022887cc1eaaa98f3':d('MDDI reported that all five designated app stores had implemented age assurance, required from 1 April to reduce under-18 access to unsuitable apps. Government had begun engagement on equivalent social media safeguards and would update when ready; it did not specify separate sanctions or a social-media commencement date.',sg('mddi-s-response-to-pq-on-app-stores--compliance-with-age-assurance-measures-and-enforcement-actions-against-non-compliant-stores')),
 '725238ea0ff95b529a9acee2c983ffba':d('Charlene Chen asked how proposed social-media age-assurance requirements would be evaluated after implementation, and whether public effectiveness statistics would measure reductions in access by underage users. The written reply explicitly directed the member to 8 September Question 41; its shared substantive response is linked.',sg('mddi-response-to-pq-on-effectiveness-of-age-assurance-requirements-for-social-media-services')),
 'SG-PQ-20260505-38-Q':d('Gabriel Lam asked whether Singapore’s online safety redress legislation makes gaming platforms accountable for design choices that foreseeably cause addiction among children, whether companies must report under-18 usage patterns, and whether the ministry would consider a duty of care specifically targeting addictive game mechanics.',sg('mddi-s-response-to-pq-on-holding-gaming-platforms-accountable-for-addictive-algorithmic-design-targeting-minors-and-mandating-reporting-on-usage-data-and-duty-of-care-obligations')),
 'SG-PQ-20260505-38-A':d('MDDI cited designated app-store age assurance and the redress Act’s coverage of specified harms on gaming platforms, with timely response duties after notification. It referenced plans concerning unwanted interactions and excessive use but did not announce mandatory gaming usage metrics or a general addictive-design duty.',sg('mddi-s-response-to-pq-on-holding-gaming-platforms-accountable-for-addictive-algorithmic-design-targeting-minors-and-mandating-reporting-on-usage-data-and-duty-of-care-obligations')),
 'SG-PQ-20260506-27-Q':d('Louis Chua asked whether government had assessed age-based content and communications controls for under-16 users, across both social media and gaming services. He explicitly included platforms outside existing designations, highlighting whether protective measures would extend beyond the current regulated service population.',sg('mddi-s-response-to-pq-on-assessment-of-age-based-restrictions-for-addictive-design-features-on-social-media-and-gaming-platforms')),
 'SG-PQ-20260506-28-Q':d('Elysa Chen asked whether Singapore would revise the social media safety code to limit mechanics such as endless scrolling, autoplay and push notifications for minors. She referenced a United States jury finding on addictive design and sought explicit platform obligations rather than only content safeguards.',sg('mddi-s-response-to-pq-on-assessment-of-age-based-restrictions-for-addictive-design-features-on-social-media-and-gaming-platforms')),
 'SG-PQ-20260506-27-28-A':d('MDDI planned social media age assurance and would consider analogous game safeguards. It was examining direct messaging and autoplay, engaging designated services and planning public consultation involving parents and youth. Future restrictions on age-inappropriate features were possible; the joint answer did not announce enacted game-specific restrictions.',sg('mddi-s-response-to-pq-on-assessment-of-age-based-restrictions-for-addictive-design-features-on-social-media-and-gaming-platforms')),
 'SG-PQ-20260908-41-Q':d('Sharael Taha asked when the government would complete its review of protection for child social media users. Citing grooming concerns, he specifically sought stronger safeguards against unsolicited adult-to-child communications and measures to identify and restrict accounts that may put children at risk.',sg('mddi-response-to-pq-on-strengthening-child-social-media-safeguards-against-online-grooming-of-minors-and-measures-restricting-harmful-accounts')),
 'SG-PQ-20260908-41-A':d('MDDI proposed tiered access: prevent under-13 accounts, strengthen safeguards for users 13–17, and regularly test age-assurance methods. Stranger contact, autoplay, possible time limits and parental settings were in scope. It planned legislative amendments for 2027 and possible age-18 thresholds for services not implementing safeguards.',sg('mddi-response-to-pq-on-strengthening-child-social-media-safeguards-against-online-grooming-of-minors-and-measures-restricting-harmful-accounts')),
 'SG-PQ-20260908-40-Q':d('Choo Pei Ling asked how government evaluates whether successive online child-protection measures achieve their intended results, and which outcome indicators inform future policy. The question sought an outcome-based assessment rather than counting regulations or the existence of platform safeguards.',sg('mddi-response-to-pq-on-evaluating-effectiveness-of-online-child-protection-measures-and-key-outcome-indicators-used')),
 'SG-PQ-20260908-40-A':d('MDDI cited public assessments of designated services’ annual reports and enhanced supervision of X and TikTok after identified weaknesses. It also described parental awareness, confidence and adoption of healthy digital practices as indicators for the parenting campaign. The reply did not specify a single quantitative safety target.',sg('mddi-response-to-pq-on-evaluating-effectiveness-of-online-child-protection-measures-and-key-outcome-indicators-used'))

}
