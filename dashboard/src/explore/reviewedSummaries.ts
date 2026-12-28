// Reviewed primary-source supplements. Original archive remains unchanged.
// Points paraphrase the legal text; section references are not quotations.
export type DutyPoint = { sector: 'Social media' | 'Video games' | 'AI companions' | 'General / other'; provision: string; text: string }
export type DetailedLaw = { source: string; scope: string; authority: string; tierNote: string; points: DutyPoint[]; supplemental?: { title: string; url: string }[] }
const p = (sector: DutyPoint['sector'], provision: string, text: string): DutyPoint => ({sector, provision, text})
const S='Social media', G='Video games', A='AI companions', O='General / other'
export const detailedLaws: Record<string,DetailedLaw> = {
 "UK-OSA-IIA-TRANSPARENCY-DRAFT-2027":{"source": "https://www.legislation.gov.uk/ukdsi/2027/9780348290523/pdfs/ukdsi_9780348290523_en.pdf", "scope": "Category 1 user-to-user and Category 2A/2B providers subject to relevant OSA Schedule 8 transparency-report requirements.", "authority": "Ofcom", "tierNote": "Draft affirmative laid 15 Dec 2026; 21 days after making proposed commencement, no made date. Not a new in-force duty.", "points": [{"sector": "Social media", "provision": "Reg.2 / Schedule 8 para.5A", "text": "Enable Ofcom to require transparency reporting on systems for easy intimate image reports under OSA s.20A(1)."}, {"sector": "Social media", "provision": "Reg.2 / Schedule 8 para.6A", "text": "Report systems identifying and removing intimate image content and average removal time for reported and identified same/substantially same content under s.10(3A)."}, {"sector": "General / other", "provision": "Reg.2 / Schedule 8 paras.24A,25A", "text": "Search providers report s.31A reporting routes, systems identifying/minimising encounter risk, and average time to prevent encountering covered search content after report."}, {"sector": "General / other", "provision": "Reg.1(2)", "text": "Commences 21 days after making if approved; existing statutory 48-hour duties remain separate."}], "supplemental": [{"title": "Official supporting source", "url": "https://statutoryinstruments.parliament.uk/instrument/iT3rrlJe"}, {"title": "Official supporting source", "url": "https://www.ofcom.org.uk/online-safety/illegal-and-harmful-content/intimate-image-abuse-takedown"}]},
 "UK-OFCOM-AGE16-GUIDANCE-2026":{"source": "https://www.ofcom.org.uk/online-safety/protecting-children/consultation-guidance-for-social-media-services-on-new-duties-to-raise-the-user-age-to-16", "scope": "Two draft guidance documents for providers potentially subject to under-16 account restrictions; not binding legislation.", "authority": "Ofcom", "tierNote": "Open 10 Dec 2026 to 27 Jan 2027 17:00 GMT. Draft guidance does not change heat-map category or itself commence legislative requirements.", "points": [{"sector": "Social media", "provision": "Self-assessment and notification guidance", "text": "Assess individual services against proposed restricted-service tests and exemptions; notify if >1m average active UK users and covered. Guidance explains written records, process and reviews."}, {"sector": "Social media", "provision": "HEAA guidance (marked-up proposal)", "text": "Potential highly effective methods at age 16 include photo ID, digital identity, bank information and facial age estimation; effectiveness assessed by technical accuracy, robustness, reliability and fairness."}, {"sector": "Social media", "provision": "Proposed HEAA anti-circumvention and review", "text": "Consults on measures to prevent under-16s circumventing age assurance and on suitable, regular effectiveness reviews; no final mandated method from this consultation."}, {"sector": "Video games", "provision": "Draft regulations Reg.5 referenced", "text": "Primary gaming services excluded from first draft; guidance does not create a game age restriction."}, {"sector": "General / other", "provision": "Next steps", "text": "Subject to parliamentary approval, notification by 29 April, list 7 May, restrictions 26 May 2027. Final guidance expected before duties begin."}], "supplemental": [{"title": "Official supporting source", "url": "https://www.ofcom.org.uk/siteassets/resources/documents/consultations/category-3-4-weeks/consultation-guidance-for-social-media-services-on-new-duties-to-raise-the-age-for-accounts-to-16/consultation-on-restriction-on-access-to-services-for-children-under-16.pdf?v=430246"}, {"title": "Official supporting source", "url": "https://www.legislation.gov.uk/ukdsi/2027/9780348289893/pdfs/ukdsi_9780348289893_en.pdf"}, {"title": "Official supporting source", "url": "https://api.parliament.uk/procedure-browser/work-packages/k4HP9bwQ"}]},
 "UK-OSA-UNDER16-DRAFT-2027":{"source": "https://www.legislation.gov.uk/ukdsi/2027/9780348289893/pdfs/ukdsi_9780348289893_en.pdf", "scope": "Draft regulated UK user-to-user services likely accessed by children, main function encountering user content, condition A/B and non-exempt primary function. Not all internet, game or messaging services.", "authority": "Ofcom / Secretary of State", "tierNote": "Laid both Houses 8 Dec 2026; draft affirmative approval still pending in tracker. Scope and initial checks start day after making, proposed notification 29 Apr 2027 and enforcement from 26 May 2027; not yet operative.", "points": [{"sector": "Social media", "provision": "Regs.2,4", "text": "Restricted only where likely child access and a main user-content encounter function, with A: infinite account feed; or B: engagement metrics, recommender or time-limited content plus significant content interaction."}, {"sector": "Social media", "provision": "Reg.3(2)–(3)", "text": "Highly effective age verification or estimation to prevent under-16s normally accessing existing/new accounts; take all reasonable steps against circumvention and regularly review effectiveness."}, {"sector": "Social media", "provision": "Reg.3(4),(6)", "text": "Clear accessible terms detailing age-assurance measures applied consistently; preserve access needed to manage/access/delete child data. No mandatory account deletion."}, {"sector": "Social media", "provision": "Reg.9", "text": "Over one million average monthly UK active users: self-assess and, if restricted, notify Ofcom by proposed 29 April 2027; Ofcom publishes initial list by 7 May."}, {"sector": "Social media", "provision": "Regs.6–8, Schedule paras.2–4", "text": "Apply OSA complaints, expression/privacy and records duties; record methods, review results/evidence; >1m services promptly submit full and revised records to Ofcom."}, {"sector": "Social media", "provision": "Reg.8", "text": "Reg.3 enforceable under OSA including information, skilled reports, interviews and confirmation decisions. Proposed account and circumvention duty commencement 26 May 2027 if made."}, {"sector": "Video games", "provision": "Reg.5(1)(a)(ii)", "text": "Exempt service whose primary (single most important) function is playing video games; assess UK design, operation and use. Game-adjacent social service may be in scope if tests met. Separate future gaming-feature restrictions not laid here."}, {"sector": "General / other", "provision": "Reg.5, Reg.3(1)", "text": "Exempt primary messaging/calling, audio, maps, commerce, professional networking, collaboration, reference, education/health; internal business part excluded. Other OSA duties remain applicable."}], "supplemental": [{"title": "Official supporting source", "url": "https://api.parliament.uk/procedure-browser/work-packages/k4HP9bwQ"}, {"title": "Official supporting source", "url": "https://www.gov.uk/government/publications/raising-the-age-of-access-to-social-media-explanatory-memorandum/raising-the-age-of-access-to-social-media-explanatory-memorandum"}, {"title": "Official supporting source", "url": "https://www.gov.uk/government/news/childhood-first-government-raises-social-media-age-to-16-from-may-2027"}, {"title": "Official supporting source", "url": "https://www.gov.uk/government/speeches/lisa-nandys-statement-on-social-media-regulations-to-raise-the-age-of-social-media-access-to-16"}]},
 "UK-OFCOM-IIA-CODES-2026":{"source": "https://www.ofcom.org.uk/siteassets/resources/documents/consultations/category-1-10-weeks/intimate-image-abuse-takedown/main-docs/consultation-document-intimate-image-abuse-takedown.pdf?v=428838", "scope": "Ofcom proposed amendments to Illegal Content Codes for regulated user-to-user and search services and related guidance.", "authority": "Ofcom", "tierNote": "Open 25 November 2026 to 20 January 2027 17:00 GMT. Draft implementation measures, not final code. Statutory 48-hour requirement already in force from 29 June 2026.", "points": [{"sector": "Social media", "provision": "Consultation §3, ICU D1/D2; ICS D1/D2", "text": "Easy-to-find, accessible reporting for affected persons and users, including without an account. Explain qualifying report contents and 48-hour statutory route before submission."}, {"sector": "Social media", "provision": "§4, ICU C2A", "text": "Proposed dedicated moderation function for reported content and identified same/substantially same content as quickly as practicable and within statutory 48-hour maximum; flexibility on tools/technology."}, {"sector": "Social media", "provision": "§4, search moderation", "text": "Search providers would operate equivalent search moderation to prevent encountering the reported and identified matching content. Prioritise earliest practicable removal, not wait 48 hours."}, {"sector": "Social media", "provision": "§5, ICU D12A; ICS D11A", "text": "Expedited transparent complaint process; direct concerns to appropriate responsible person/team, set and record faster resolution targets than ordinary compliance complaints; no specified numerical complaint SLA."}, {"sector": "Social media", "provision": "§6", "text": "Proposed related updates to illegal content judgements guidance and explanations of statutory intimate-image content; existing hash-matching measures separate."}], "supplemental": [{"title": "Official supporting source", "url": "https://www.ofcom.org.uk/online-safety/illegal-and-harmful-content/intimate-image-abuse-takedown"}, {"title": "Official supporting source", "url": "https://www.legislation.gov.uk/ukpga/2026/20/section/100/2026-09-29"}]},
 "UK-CPA-2026":{"source": "https://www.legislation.gov.uk/ukpga/2026/20/pdfs/ukpga_20260020_en.pdf", "scope": "Regulated user-to-user and search services under OSA 2023; separate enabling power over AI services.", "authority": "Ofcom / Secretary of State", "tierNote": "Sections 100–101 in force from 29 June 2026 by SI 2026/689 reg.2(1)(j). Existing OSA provider scope applies. AI service extension requires later regulations.", "points": [{"sector": "Social media", "provision": "S.100(2), OSA s.10(3A)–(3B)", "text": "Proportionate systems to remove qualifying reported non-consensual intimate content and identified same/substantially same copies as soon as reasonably practicable, no later than 48 hours. Exception if not intimate content or reporter not subject/representative."}, {"sector": "Social media", "provision": "S.100(3)–(4), OSA ss.20A,21", "text": "Easy reporting for users and affected persons, with report declaring content, subject/representative and good faith, sufficient identifier and contact details; expedited related complaints."}, {"sector": "Social media", "provision": "S.100(5)–(7), OSA ss.27,31A,32", "text": "Search providers must prevent encountering reported and identified same/substantially same search content within the same 48-hour maximum, and provide easy reporting and expedited complaints."}, {"sector": "Social media", "provision": "S.100(8)–(10), ss.59,133,138", "text": "Intimate image content means Sexual Offences Act s.66B(1)–(3) offences. Ofcom designates relevant confirmation-decision requirements; failure without reasonable excuse may be an offence."}, {"sector": "Video games", "provision": "S.100 / OSA Parts 3,7", "text": "Applies to gaming services insofar as a regulated user-to-user or search service; no new universal gaming-content duty or monetisation rule."}, {"sector": "AI companions", "provision": "S.248 / OSA s.216A", "text": "Enables future regulations extending illegal-content risk and safety, reporting, complaints, records, fraudulent-ad and CSEA reporting requirements to AI services; no standalone chatbot duties established merely by the power."}, {"sector": "AI companions", "provision": "S.249", "text": "Government must lay progress report by 31 December 2026 unless draft s.216A instrument already laid. Actual progress report laid 8 December; no new binding chatbot regulation inferred."}], "supplemental": [{"title": "Official supporting source", "url": "https://www.legislation.gov.uk/uksi/2026/689/pdfs/uksi_20260689_en.pdf"}, {"title": "Official supporting source", "url": "https://www.legislation.gov.uk/ukpga/2026/20/section/100/2026-09-29"}, {"title": "Official supporting source", "url": "https://www.gov.uk/government/publications/progress-report-illegal-ai-generated-harms"}]},
 "UK-CWSA-2026":{"source": "https://www.legislation.gov.uk/ukpga/2026/21/pdfs/ukpga_20260021_en.pdf", "scope": "Enabling provisions for specified internet services; binding ministerial powers from 29 April 2026, separate subordinate legislation required for provider duties.", "authority": "Secretary of State / Ofcom", "tierNote": "OSA s.214A permits differentiated age bands/service/function restrictions. No age-16 ban or blanket gaming duty commenced on Royal Assent.", "points": [{"sector": "Social media", "provision": "S.70 / OSA s.214A(1)–(3)", "text": "Authorises regulations preventing/restricting children’s access to specified online services, functionalities or features, setting different relevant ages and compliance, monitoring and enforcement requirements."}, {"sector": "Social media", "provision": "OSA s.214A(4),(6)", "text": "May regulate daily usage and time-of-day, unsolicited contact, unfamiliar livestreams and location discoverability. Minister must consider actual use, features/risk and children’s differing ages."}, {"sector": "Video games", "provision": "OSA s.214A(1),(4)", "text": "Feature restriction powers could extend to specified gaming services; no direct current limit or universal game age ban. The separate first draft exempts services whose primary function is playing games."}, {"sector": "General / other", "provision": "S.71", "text": "Minister must report progress within three months and set a timeline, initially laying first draft within 12 months of statement; explain delay and lay within six further months if missed."}, {"sector": "General / other", "provision": "OSA s.214A(7),(9)–(11), s.225", "text": "Regulations may create exceptions, deadlines and standards, must take account of public consultation; Ofcom must provide/publish requested advice; approval under draft affirmative procedure."}, {"sector": "General / other", "provision": "S.72", "text": "Separate power to change UK GDPR digital age of consent by regulations; not itself a change to age or a new sector safety duty."}], "supplemental": [{"title": "Official supporting source", "url": "https://www.legislation.gov.uk/ukpga/2023/50/part/11/crossheading/power-to-require-providers-of-internet-services-to-prevent-or-restrict-access-by-children-to-internet-services/2026-11-06?view=plain"}, {"title": "Official supporting source", "url": "https://www.legislation.gov.uk/ukdsi/2027/9780348289893/pdfs/ukdsi_9780348289893_en.pdf"}, {"title": "Official supporting source", "url": "https://api.parliament.uk/procedure-browser/work-packages/k4HP9bwQ"}]},
 "IN-MEITY-AI-FRAMEWORK-2026":{"source": "https://static.mygov.in/innovateindia/2026/12/24/mygov-10000000002087968705.pdf", "scope": "Technology-neutral model developers, providers, integrators, deployers, platforms and users; possible overseas-provider representation; role and risk differentiated. No dedicated AI-companion regime proposed.", "authority": "Ministry of Electronics and Information Technology (MeitY)", "tierNote": "Consultation asks criteria for low, limited, high and systemic/frontier risk (Q2); no fixed tier definitions. Enhanced duties envisaged for rights/safety/livelihoods/essential-service impacts. No current binding rules created.", "points": [{"sector": "General / other", "provision": "§§2.1,4 & Q3,10", "text": "Baseline lawful operation, reasonable safeguards, transparency and cooperation; proportionate pre-deployment testing, safety-by-design, red-teaming and independent evaluation where material risks warrant."}, {"sector": "General / other", "provision": "§§2.2,4", "text": "Consider labelling, metadata, provenance, watermarking, detection and rapid complaints for harmful synthetic content, respecting lawful expression, privacy and technical limitations."}, {"sector": "General / other", "provision": "§2.3 & Q8", "text": "Assign responsibility by actor role, control, capabilities and knowledge; proportionate documentation, cooperation, audit and incident response. Reassess provider-level duties after substantial modifications or purpose/risk changes."}, {"sector": "General / other", "provision": "§2.4", "text": "Consider training and inference data provenance, purpose/permissions, minimization, retention and access controls; clarify responsibilities for user inputs and cross-border oversight."}, {"sector": "General / other", "provision": "§2.5 & §3", "text": "Protect affected people from unfair consequential AI-assisted decisions through appropriate transparency, human intervention, meaningful review and accessible remedies."}, {"sector": "General / other", "provision": "§4 & Q9", "text": "Enhanced governance, accountability, inventory, procurement diligence and mitigation for high-risk uses; verifiable agent authority, scoped/revocable permissions, action logs, human confirmation and disablement/suspension."}, {"sector": "General / other", "provision": "§4 & Q11", "text": "Lifecycle monitoring, event-triggered reassessment, corrective action, severity-based incident taxonomy/reporting and root-cause analysis; reporting timelines are consultation questions."}, {"sector": "General / other", "provision": "§4 & Q7", "text": "Technology-neutral definitions; ask whether overseas providers should appoint an Indian representative. No fixed requirement adopted."}, {"sector": "General / other", "provision": "§4 & Part5(F)", "text": "AISI initially technical/advisory, possible statutory assessment functions only with express authority, independence, scope, review and due process; potential safety fund and controlled sandboxes."}], "supplemental": [{"title": "Official dated consultation and submission deadline", "url": "https://innovateindia.mygov.in/ai-consultation/"}]},
 "IN-MEITY-ONLINE-SAFETY-2026":{"source": "https://static.mygov.in/innovateindia/2026/12/24/mygov-999999999228200913.pdf", "scope": "Proposed baseline duties for organized online service providers, including social, communications, app stores, ads, OTT, SGI generation, marketplaces and other listed categories; free services too.", "authority": "Ministry of Electronics and Information Technology (MeitY)", "tierNote": "Consultation only. Baseline per offered service; extra obligations for large/high-risk designated significant providers. Thresholds and age bands not fixed; no current duties created.", "points": [{"sector": "Social media", "provision": "§2 (printed pp.9–10)", "text": "Avoid child-harmful designs/formats; provide safeguards and parental controls, consult experts, prohibit targeted child-ad tracking, audit and publish results. India-specific child-content expert teams."}, {"sector": "Social media", "provision": "§2", "text": "Provide age estimation/assurance, child self-declaration and verification where required, age-appropriate access and child-friendly terms/warnings; age bands may differ by service."}, {"sector": "Social media", "provision": "§21 (pp.362–363)", "text": "Recommenders must avoid boosting unlawful or seriously harmful content, disclose paid recommendations and payment amount, publish source code/material changes, allow opt-in/out, avoid compulsive design and independently audit."}, {"sector": "Social media", "provision": "§22 (pp.364–365)", "text": "Communications services verify users proportionately, tackle impersonation, offer complaint and order mechanisms; pseudonyms allowed. Consider interoperable messaging and origin/time metadata."}, {"sector": "Video games", "provision": "§§2,20,26", "text": "For covered game functions, apply proposed baseline and child/payment safeguards. App stores would exclude banned apps, verify required licensing, disclose transparent listing/ranking/suspension and commercial charges, publish reports. No explicit new loot-box rule in core provider sections."}, {"sector": "AI companions", "provision": "§27 (p.370)", "text": "For covered synthetic-content generation functions, prevent unlawful generation, visibly label and embed lasting provenance, verify publication declarations and prevent removal of labels/metadata. Not a standalone companion regime."}, {"sector": "General / other", "provision": "§19 (pp.358–359)", "text": "Invest in effective grievance redress; escalate unresolved cases from provider to state/sub-state then national mechanism, differentiating serious harms."}, {"sector": "General / other", "provision": "§§20–21", "text": "Conditional liability protection; publish compliant terms and changes, appoint senior board-accountable contacts, label bots and counter harmful inauthentic activity, offer voluntary verification, retain machine-readable information and cooperate with authorities."}, {"sector": "General / other", "provision": "§§30–32", "text": "Proposed principles-based statute with adaptable codes; governmental review of unsafe services/features and an online safety fund with potentially scale-based provider contributions."}], "supplemental": [{"title": "Official dated consultation and submission deadline", "url": "https://innovateindia.mygov.in/online-safety/"}]},
 "MX-LMTR-232-2025":{"source": "https://sidof.segob.gob.mx/notas/docFuente/5763167", "scope": "Digital platforms whose content is available in Mexico; separate broadcast-only provisions excluded from this profile.", "authority": "Secretaría de Gobernación (Art.292)", "tierNote": "No platform risk-tier classification; platform-specific advertising prohibition and revenue-based sanction.", "points": [{"sector": "Social media", "provision": "Art.232", "text": "Digital platforms with content available in Mexico may not sell advertising spaces for foreign-government advertising, propaganda or information, except cultural, tourist or sporting purposes."}, {"sector": "Social media", "provision": "Art.292 III(c)", "text": "Violation of Art.232 prohibition exposes platforms to fines of 2–5% of revenues under the statutory sanction provisions."}], "supplemental": []},
 "MX-LGDNNA-101BIS3":{"source": "https://sidof.segob.gob.mx/notas/docFuente/5746125", "scope": "State policy duty; no standalone general private platform age-assurance or content-removal mandate in this article.", "authority": "Mexican state authorities", "tierNote": "No provider risk tiers, penalties or direct platform obligations established by this article alone.", "points": [{"sector": "General / other", "provision": "Art.101 Bis 3", "text": "State guarantees safe internet access and use through policies to prevent, protect against, address and sanction cyberbullying and other ICT-related violence harming children’s privacy, intimacy, security or dignity, while preserving statutory rights."}], "supplemental": []},
 "MX-LFPC-76BIS":{"source": "https://sidof.segob.gob.mx/notas/docFuente/5775999", "scope": "Suppliers in electronic commerce, including applicable paid platform and game subscriptions; not a loot-box ban.", "authority": "PROFECO", "tierNote": "No risk-tier system. 2025 amendment applies to recurring auto-charges and contractually automatic renewal, not only games.", "points": [{"sector": "Social media", "provision": "Art.76 Bis VII", "text": "Avoid sales or advertising strategies that fail to provide clear sufficient information, particularly marketing to vulnerable consumers including children; warn when information is unsuitable."}, {"sector": "Video games", "provision": "Art.76 Bis VIII", "text": "Clearly and prominently disclose recurring automatic charge frequency, amount and date; obtain express informed consent to charges. Notify at least five calendar days before automatic renewal, offering cancellation without penalty."}, {"sector": "Video games", "provision": "Art.76 Bis IX", "text": "Provide mechanisms for immediate cancellation of the service, subscription or membership, without contravening contractual provisions."}, {"sector": "General / other", "provision": "Art.76 Bis I–VI", "text": "Protect confidential consumer information and transaction security, disclose supplier contact and complaint information, avoid deceptive commercial practices, disclose terms/costs/payment and respect consumer choices including opting out of commercial messages."}], "supplemental": [{"title": "Official supporting source", "url": "https://sidof.segob.gob.mx/notas/docFuente/2055516"}]},
 "MX-LFPDPPP-2025":{"source": "https://sidof.segob.gob.mx/notas/docFuente/5752569", "scope": "Private-sector controllers processing personal data, including covered social, game and AI services; statutory exceptions apply.", "authority": "Secretaría Anticorrupción y Buen Gobierno", "tierNote": "No fixed provider tiers or companion-specific age requirement. Consent and safeguards depend on data sensitivity and risk.", "points": [{"sector": "General / other", "provision": "Arts.5–6", "text": "Process data lawfully, fairly, for specified purposes, with consent, quality, proportionality, information and accountability; no deceptive or fraudulent collection."}, {"sector": "General / other", "provision": "Arts.7–9", "text": "Obtain consent unless statutory exception; tacit consent normally valid after notice. Financial/property data requires express consent; sensitive data requires express written consent/authentication and legitimate specified purpose."}, {"sector": "General / other", "provision": "Arts.10–13", "text": "Keep data accurate and relevant; delete after applicable retention when no longer necessary. Obtain new consent for a changed purpose; minimize sensitive-data processing period and ensure compliance by related third parties."}, {"sector": "General / other", "provision": "Arts.14–17", "text": "Provide privacy notice identifying controller, data, purposes, choices, rights mechanisms and notice-update procedure."}, {"sector": "General / other", "provision": "Arts.18–20", "text": "Maintain administrative, technical and physical security; notify affected individuals immediately of breaches significantly affecting economic or moral rights; enforce continuing confidentiality."}, {"sector": "General / other", "provision": "Arts.21–34", "text": "Enable access, rectification, cancellation and opposition (ARCO). Communicate decision within 20 days, implement approved action within 15 further days; one justified equal extension. Explain refusals; rights free except reproduction/delivery costs."}, {"sector": "General / other", "provision": "Arts.35–36", "text": "Communicate notice and permitted purposes to third-party recipient and comply with transfer consent rules and statutory exceptions."}], "supplemental": []},
 "MX-LFDA-2020-2026":{"source": "https://sidof.segob.gob.mx/notas/docFuente/5808217", "scope": "Internet access providers and defined online hosting, caching and linking/search services; applies to covered platform functions including user-uploaded content, not every game or AI service.", "authority": "Mexican Institute of Industrial Property (IMPI)", "tierNote": "Two provider classes under Art.114 Septies, not risk tiers. 2026 amendment published 18 December, commences 180 calendar days later; existing 2020 online-service conditions remain.", "points": [{"sector": "Social media", "provision": "2020 Art.114 Octies II(a)", "text": "Online services seeking safe-harbour protection remove or disable infringing hosted content promptly upon valid rights-holder notice or competent authority order; take reasonable measures against reupload of that identified content."}, {"sector": "Social media", "provision": "2020 Art.114 Octies II(b)–(e)", "text": "Notify affected users reasonably for good-faith unilateral removal, maintain publicly known repeat-infringer account policy, accommodate qualifying standard technical measures; specified hosting/linking services must not benefit financially where they control infringement."}, {"sector": "Video games", "provision": "2020 Art.114 Octies III–IV", "text": "User-content games and other covered online services use the copyright notice/counter-notice process. Restore after valid counter-notice unless claimant initiates proceedings within 15 business days of being informed; no general copyright monitoring duty."}, {"sector": "General / other", "provision": "2026 Art.114 Octies I(a)–(c)", "text": "Access providers must not initiate transmission or select content/recipients; accommodate qualifying technical measures and permanently publish repeat-infringer service termination policy in terms, with minimum notification mechanisms."}, {"sector": "General / other", "provision": "2026 Art.114 Nonies", "text": "Secondary liability requires failure to comply with Art.114 Octies plus either knowledge and contribution/inducement/causation, or control capability and directly attributable financial benefit. Noncompliance alone is insufficient."}, {"sector": "General / other", "provision": "2026 Art.232 Septies", "text": "IMPI fines 5,000–40,000, 1,000–5,000 or 500–1,000 UMA depending on Art.231 infringement category; additional 100–500 UMA for persistence."}], "supplemental": [{"title": "Official supporting source", "url": "https://sidof.segob.gob.mx/notas/docFuente/5596012"}]},
 "JP-AI-ACT53-2025":{"source": "https://laws.e-gov.go.jp/law/507AC0000000053", "scope": "AI research institutions, developers/providers of products and services using AI, business users, citizens and national/local government.", "authority": "Cabinet / AI Strategy Headquarters chaired by Prime Minister", "tierNote": "Broad promotion/governance framework; no fixed provider risk tiers, specific incident-reporting deadline, independent penalty schedule or companion-specific mandate in this Act.", "points": [{"sector": "General / other", "provision": "Arts.3–5", "text": "Promote domestic research and international competitiveness, appropriate use, transparency and international cooperation; national and local governments formulate and implement policies."}, {"sector": "General / other", "provision": "Arts.6–8", "text": "Research institutions endeavour to promote development, training and cooperation; AI-using businesses must cooperate with national/local measures and endeavour to use AI productively; citizens endeavour to understand and cooperate."}, {"sector": "General / other", "provision": "Arts.9–12", "text": "Government supports inter-sector collaboration, necessary legislation and budget, research commercialization, shared computing and data infrastructure."}, {"sector": "General / other", "provision": "Arts.13–15", "text": "Government establishes appropriate-use guidance aligned with international norms and supports workforce development, education and public awareness."}, {"sector": "General / other", "provision": "Art.16", "text": "Government collects information, investigates rights infringements associated with misuse or inappropriate development/use, and can issue guidance, advice and information. No standalone penalty in this provision."}, {"sector": "General / other", "provision": "Arts.18–28", "text": "Cabinet adopts and publishes an AI Basic Plan; establishes PM-led Strategy Headquarters to coordinate implementation. It can request public-body cooperation and ask others for cooperation where necessary."}], "supplemental": [{"title": "Official supporting source", "url": "https://www8.cao.go.jp/cstp/ai/ai_act/ai_act.html"}, {"title": "Official supporting source", "url": "https://laws.e-gov.go.jp/api/2/law_data/507AC0000000053?law_full_text_format=xml"}]},
 "JP-AI-BASIC-PLAN":{"source": "https://www8.cao.go.jp/cstp/ai/ai_plan/aiplan_20260714.pdf", "scope": "National whole-of-government framework under AI Act Art.18; private sector cooperation and voluntary risk measures encouraged.", "authority": "Cabinet and AI Strategy Headquarters", "tierNote": "Risk-responsive policy actions; no fixed provider tiers, private monetary penalties or binding companion age threshold.", "points": [{"sector": "AI companions", "provision": "Ch.3 §3(1) items 8–10", "text": "Support AI-content detection and safeguards, take necessary measures for safe youth AI use, expand public advice channels and encourage business complaint-handling arrangements."}, {"sector": "General / other", "provision": "Chs.1–2", "text": "Accelerate AI development and uptake while balancing innovation and risks; government leads adoption, supports international alignment and adapts governance as technology evolves."}, {"sector": "General / other", "provision": "Ch.3 §§1–2", "text": "Promote public/private deployment, shared compute and data, workforce capacity, research and strategically resilient infrastructure."}, {"sector": "General / other", "provision": "Ch.3 §3(1)", "text": "Coordinate ministries’ information on technology, risk incidents and assessment, review laws and guidelines, and strengthen AISI evaluation, guardrails and crisis information sharing."}, {"sector": "General / other", "provision": "Ch.3 §4; Ch.4", "text": "Promote literacy, responsible use and avoiding over-dependence, implement and review progress through AI Strategy Headquarters; coordinate with other national plans."}], "supplemental": [{"title": "Official supporting source", "url": "https://www8.cao.go.jp/cstp/ai/ai_plan/aiplan_20251223.pdf"}, {"title": "Official supporting source", "url": "https://www8.cao.go.jp/cstp/ai/ai_plan/ai_plan.html"}]},
 "JP-AI-ART13-GUIDANCE-2025":{"source": "https://www8.cao.go.jp/cstp/ai/ai_guideline/ai_gl_2025.pdf", "scope": "AI research institutions, businesses, national/local authorities and users; proportionate to scale, role and risk.", "authority": "AI Strategy Headquarters", "tierNote": "Risk-proportionate, voluntary and adaptive measures; no standalone penalty or mandatory age ban.", "points": [{"sector": "AI companions", "provision": "§1(2), §2(2)–(3)", "text": "Recognize harmful outputs, bias, privacy infringement and excessive dependency risks; promote human control, transparency, safety testing and communication of risks to users."}, {"sector": "General / other", "provision": "§1(2)–(3)", "text": "Apply human dignity, fairness, safety, transparency, accountability, security and privacy principles under existing applicable law; adapt measures as risks evolve."}, {"sector": "General / other", "provision": "§2(1)", "text": "Establish governance appropriate to risk and organizational role; identify responsibilities and review controls throughout development and use."}, {"sector": "General / other", "provision": "§2(2)–(3)", "text": "Provide proportionate, technically feasible information, verification and stakeholder communication; conduct safety evaluation and act on discovered risks."}, {"sector": "General / other", "provision": "§2(4)–(5)", "text": "Maintain business continuity and secure operations; consider data quality, lawful use and the rights/interests of data providers and other stakeholders."}, {"sector": "General / other", "provision": "§§3–4", "text": "Government models appropriate adoption, literacy, governance and administrative accountability; users should make informed and responsible decisions."}], "supplemental": [{"title": "Official supporting source", "url": "https://www8.cao.go.jp/cstp/ai/ai_guideline/ai_guideline.html"}]},
 "JP-PREMIUMS-ACT134-1962":{"source": "https://laws.e-gov.go.jp/law/337AC0000000134", "scope": "Businesses supplying goods or services, including game publishers under the prize and representation rules; case-specific applicability to digital products.", "authority": "Consumer Affairs Agency / Prime Minister and delegated prefectural powers", "tierNote": "General consumer protection and sales-linked sanction regime; distinct 2012 complete-gacha rule. No blanket prohibition of ordinary paid randomized purchases or general gacha odds disclosure mandate inferred.", "points": [{"sector": "Video games", "provision": "Act Arts.2(3),4; Notice §5; Circular §4", "text": "Do not offer an additional valuable reward for completing a predetermined combination of at least two different randomly acquired paid items (complete gacha). Ordinary paid random items themselves are the transaction, not necessarily premiums."}, {"sector": "Video games", "provision": "Notice §§2–4; CAA Q12, Q16", "text": "Qualifying ordinary promotional prizes normally capped at 20 times transaction value or JPY100,000, whichever lower, and 2% of expected sales; specified joint promotions have separate caps."}, {"sector": "Video games", "provision": "Act Art.5(1)–(2)", "text": "Do not misrepresent game specifications, item qualities, draw mechanisms, probabilities or deal terms in ways materially misleading consumers."}, {"sector": "General / other", "provision": "Arts.5,7", "text": "Cease unjustifiably misleading representations or prohibited premium schemes; regulator can order public correction, recurrence prevention and related measures."}, {"sector": "General / other", "provision": "Art.8", "text": "Qualifying misleading representations: surcharge normally 3% of relevant sales, with statutory exceptions including below JPY1.5m; 4.5% for prescribed repeat violations."}, {"sector": "General / other", "provision": "Arts.9–12,22", "text": "Implement adequate internal management of premiums and representations. Eligible self-reporting and approved refunds may reduce surcharges; comply with reporting and payment conditions."}, {"sector": "General / other", "provision": "Arts.25–33,46–49", "text": "Cooperate with investigations; approved commitment procedures may resolve suspected violations. Violations of orders and specified misleading representations can result in separate criminal or corporate fines."}], "supplemental": [{"title": "Official supporting source", "url": "https://www.caa.go.jp/policies/policy/representation/fair_labeling/public_notice/pdf/100121premiums_8.pdf"}, {"title": "Official supporting source", "url": "https://www.caa.go.jp/policies/policy/representation/fair_labeling/guideline/pdf/120702premiums_1.pdf"}, {"title": "Official supporting source", "url": "https://www.caa.go.jp/policies/policy/representation/fair_labeling/guideline/pdf/120518premiums_1.pdf"}, {"title": "Official supporting source", "url": "https://www.caa.go.jp/policies/policy/representation/fair_labeling/faq/card/"}, {"title": "Official supporting source", "url": "https://laws.e-gov.go.jp/api/2/law_data/337AC0000000134?law_full_text_format=xml"}]},
 "JP-EGOV-141000252":{"source": "https://public-comment.e-gov.go.jp/pcm/download?seqNo=0000326071", "scope": "Official consultation draft report; proposed measures only.", "authority": "Children and Families Agency", "tierNote": "Layered proposal: broad voluntary cooperation; providers satisfying all three criteria face legal duties; particularly influential providers also periodic government monitoring. Low risk exceptions considered; no fixed thresholds or enacted duties.", "points": [{"sector": "Social media", "provision": "§4(2), pp. 11–14", "text": "Propose duties for social media and other services meeting all three criteria: likelihood of child use, potentially risky functionality and degree of impact. Lower-risk services may be exempt; thresholds remain to be determined."}, {"sector": "Social media", "provision": "§4(2), pp. 15–18", "text": "Covered providers would assess risks, implement age/development-appropriate protective measures including proportionate age verification, and publish understandable risk and safeguards information. Especially influential services would additionally report periodically to government."}, {"sector": "Video games", "provision": "§4(1)–(2), pp. 9–14", "text": "Online games are expressly within the proposed function/risk-based scope if the three criteria are satisfied. Review payment controls, time management and device protection including potential future console coverage; no blanket game ban."}, {"sector": "AI companions", "provision": "§4(2), p. 14", "text": "Generative AI chat harms are explicitly recognized; recommend monitoring and safety guidance first, assessing effectiveness before considering future statutory requirements. No immediate companion-specific statutory duty proposed in the report."}, {"sector": "General / other", "provision": "§4(1), pp. 9–10", "text": "Propose a duty for OS providers to offer technical safeguards; review implementation on other devices."}, {"sector": "General / other", "provision": "§§5–7", "text": "Develop age/development-sensitive guidance and next basic plan; establish continuing public-private governance and evidence review."}], "supplemental": [{"title": "Official consultation notice and dates", "url": "https://public-comment.e-gov.go.jp/servlet/Public?CLASSNAME=PCMMSTDETAIL&Mode=0&id=141000252"}]},
 "JP-EGOV-095261000":{"source": "https://public-comment.e-gov.go.jp/pcm/download?seqNo=0000325887", "scope": "Official consultation draft report; proposed measures only.", "authority": "Cabinet Office AI Strategy Expert Committee", "tierNote": "Proposed targeted high-performance/provider framework, not fixed risk bands. Nonbinding working-group consultation; legislation not enacted.", "points": [{"sector": "General / other", "provision": "III.1(3)–(4)", "text": "Target AI risks with serious societal harm or significant AI-amplified adverse impacts; propose high-performance AI service provider coverage based on technical performance and domestic usage; role-based treatment for downstream firms. Specific thresholds undecided."}, {"sector": "General / other", "provision": "III.2(1)", "text": "Propose proportionate mandatory safety measures for covered providers, with technical guidance and possible public disclosure; consider treatment of foreign providers and confidential information."}, {"sector": "General / other", "provision": "III.2(2)–(3)", "text": "Require reports to government of serious harm or specific risks known to the provider and compliance with necessary information requests; exact triggers and time limits still under consideration."}, {"sector": "General / other", "provision": "III.2(4)–(6)", "text": "Propose correction recommendations, orders including potential urgent orders, indirect penalties for noncompliance with reporting or orders, and technical support by AISI."}, {"sector": "General / other", "provision": "III.3", "text": "Review existing AI-law guidance, strengthen public-private dialogue, international cooperation and government procurement safeguards."}], "supplemental": [{"title": "Official consultation notice and dates", "url": "https://public-comment.e-gov.go.jp/servlet/Public?CLASSNAME=PCMMSTDETAIL&Mode=0&id=095261000"}]},
 "JP-EGOV-145210814":{"source": "https://public-comment.e-gov.go.jp/pcm/download?seqNo=0000325991", "scope": "Official consultation draft report; proposed measures only.", "authority": "Ministry of Internal Affairs and Communications", "tierNote": "Draft review of information distribution platform law and related policy measures; no new binding duties from this report.", "points": [{"sector": "Social media", "provision": "Part I, chapters 2–4", "text": "Review effectiveness of court orders for sender-information disclosure, identifying the provider holding subscriber data, the role and costs of providers, consultation with senders, and preventing misuse of disclosed information."}, {"sector": "Social media", "provision": "Part II, chapter 3", "text": "Consider a framework encouraging prevention of rights-infringing information before harm, with safeguards for freedom of expression and continued review of unresolved questions."}, {"sector": "Social media", "provision": "Part III, chapters 4–5", "text": "Review urgent disaster-information circulation responses, preparedness coordination among relevant parties, and measures to support users’ information literacy."}], "supplemental": [{"title": "Official consultation notice and dates", "url": "https://public-comment.e-gov.go.jp/pcm/detail?CLASSNAME=PCMMSTDETAIL&Mode=0&id=145210814"}]},
 "JP-EGOV-595320129":{"source": "https://public-comment.e-gov.go.jp/pcm/download?seqNo=0000325295", "scope": "Official consultation draft report; proposed measures only.", "authority": "Ministry of Economy, Trade and Industry", "tierNote": "Voluntary corporate digital governance guidance; not an AI enforcement regulation or companion-specific law.", "points": [{"sector": "General / other", "provision": "Main revisions, pp. 1–2", "text": "Reframe corporate digital transformation around AI-enabled business value, leadership involvement, dynamic strategy review, human/AI role allocation and workforce AI literacy."}, {"sector": "General / other", "provision": "Main revisions, p. 1", "text": "Create a separate data pillar covering data lifecycle, governance, metadata and quality; track AI-enabled systems and continually evaluate output performance."}, {"sector": "General / other", "provision": "Main revisions, p. 1", "text": "Create a cybersecurity and safe AI pillar; enhance AI governance proportionate to risks and benefits and stakeholder dialogue."}], "supplemental": [{"title": "Official consultation notice and dates", "url": "https://public-comment.e-gov.go.jp/servlet/Public?CLASSNAME=PCMMSTDETAIL&Mode=0&id=595320129"}]},
 "PH-EO131-2026":{"source": "https://officialgazette.gov.ph/downloads/2026/11nov/20261112-EO-131-FRM-1.pdf", "scope": "Executive agencies and GOCCs directed to implement framework; LGUs, private sector and others encouraged to cooperate. Existing sector regulators retain authority.", "authority": "President / National Artificial Intelligence Council (NAIC), DEPDev secretariat", "tierNote": "Risk-proportionate policy toolkit, not fixed provider risk tiers. Executive-order scope; no standalone private platform penalties.", "points": [{"sector": "General / other", "provision": "S.1(a)–(b)", "text": "Adopt transparency, explainability, safety, accountability, equity and sustainability principles; develop testing, standards, conformity assessment and interoperability."}, {"sector": "General / other", "provision": "S.1(c)–(d)", "text": "Use proportionate general/sector guidelines, impact assessments, sandboxes and complaint mechanisms; strengthen data, research, skills, infrastructure and demand."}, {"sector": "General / other", "provision": "Ss.2–3", "text": "Establish NAIC chaired by Executive Secretary, DEPDev vice-chair/secretariat, agencies and one private-sector representative; align public action plans and recommend measures."}, {"sector": "General / other", "provision": "S.4", "text": "Create five working groups: institutions, data/R&D, capabilities, infrastructure, demand generation; assign deliverables, timelines, resources and indicators."}, {"sector": "General / other", "provision": "S.5", "text": "DICT digital monitoring platform; quarterly agency updates and NAIC report to President within 30 days of quarter end."}, {"sector": "General / other", "provision": "Ss.6–8", "text": "Review framework at least biennially or sooner; concerned national agencies directed to support. Interim Secretariat within 30 days of effectivity; private cooperation encouraged."}], "supplemental": [{"title": "Official or supplemental evidence", "url": "https://officialgazette.gov.ph/2026/11/12/executive-order-no-131-s-2026/"}, {"title": "Official or supplemental evidence", "url": "https://lawphil.net/executive/execord/eo2026/eo_131_2026.html"}, {"title": "Official or supplemental evidence", "url": "https://ldr.senate.gov.ph/executive-issuance/executive-order-no-131-s-2026"}]},
 "PH-NPC-AI-2024-04":{"source": "https://privacy.gov.ph/wp-content/uploads/2025/02/Advisory-2024.12.19-Guidelines-on-Artificial-Intelligence-w-SGD.pdf", "scope": "AI systems that process personal data, including training and testing, controllers/processors and outsourced processing.", "authority": "National Privacy Commission (NPC)", "tierNote": "Risk-based safeguards for consequential automated decisions; no separate statutory model risk bands or companion-specific age ban.", "points": [{"sector": "AI companions", "provision": "S.2(A), (B)", "text": "Inform users plainly of purpose, factors, input, risks, expected outputs, consequences and disputes when AI involves personal data; controllers remain accountable for outsourced processing."}, {"sector": "General / other", "provision": "S.2(B)", "text": "Document effective policies and governance, impact assessments, privacy by design/default, safety monitoring, retraining and appropriate human oversight."}, {"sector": "General / other", "provision": "S.2(B)(2)", "text": "For automated decisions posing significant rights risks, provide meaningful human intervention by competent authorized persons and a contest mechanism."}, {"sector": "General / other", "provision": "S.2(C)–(D)", "text": "Identify and limit systemic, human and statistical bias; avoid deceptive AI washing; maintain accurate and current data."}, {"sector": "General / other", "provision": "S.2(E)–(F)", "text": "Default-exclude irrelevant personal data; establish lawful ground under DPA ss.12–13 before processing, including publicly available personal data."}, {"sector": "General / other", "provision": "S.3", "text": "Enable objection, rectification and erasure/blocking before, during and after deployment; explain technical infeasibility and pursue effective alternatives rather than blanket denial."}, {"sector": "General / other", "provision": "Ss.2–4", "text": "Apply existing DPA security, rights, accountability and lawful processing safeguards. Advisory not a freestanding penalty framework."}], "supplemental": [{"title": "Official or supplemental evidence", "url": "https://privacy.gov.ph/pips-and-pics/advisories-circulars/"}, {"title": "Official or supplemental evidence", "url": "https://privacy.gov.ph/Data-Privacy-Act/"}]},
 "PH-HB12014-2026":{"source": "https://docs.congress.hrep.online/legisdocs/basic_20/HB12014.pdf", "scope": "AI development, provision and deployment in or targeting Philippines; companion systems and online intermediaries expressly covered within specified sections.", "authority": "Proposed National AI Council / Philippine AI Governance Office (DICT) with sector regulators", "tierNote": "Four tiers: prohibited practices, high-impact consequential/safety uses (including child profiling or decisions), transparency-only interactions/synthetic content, other general duties. Advanced model thresholds by later rule; not enacted.", "points": [{"sector": "Social media", "provision": "S.35", "text": "Machine-readable generative outputs where feasible, public deepfake disclosures and certain public-interest text labels; significant online platforms must preserve provenance and show marks where feasible. Exceptions defined."}, {"sector": "Social media", "provision": "S.38", "text": "Remove notified nonconsensual intimate deepfakes within 24h and fraud impersonation within 48h; counter-notice restoration within ten working days absent specified proceedings. Preserve 90 days; no general monitoring."}, {"sector": "AI companions", "provision": "S.12", "text": "Companions disclose AI identity and maintain crisis-referral protocols for all users; children require repeated disclosure, prevention of sexual outputs and guardian use-limit tools. Best interests, privacy defaults and age-appropriate safeguards."}, {"sector": "General / other", "provision": "Ss.25–28", "text": "Prohibit harmful manipulation and exploitation, social scoring and specified abusive synthetic practices; high-impact includes child profiling/decisions. Narrow procedural tasks may be exempt unless profiling."}, {"sector": "General / other", "provision": "Ss.8–11", "text": "Accessible AI notice, consequential-decision explanations within 15 working days and substantive human review within ten; narrowly extended MSME periods. Prevent discrimination."}, {"sector": "General / other", "provision": "Ss.30–34", "text": "High-impact providers risk management, data/testing, documentation, logs and monitoring; deployers impact assessment, oversight and logs ≥6 months. Registration notification, not licence; incidents ≤2/15 days."}, {"sector": "General / other", "provision": "S.36", "text": "General-purpose model documentation/ downstream information; advanced models additionally notify, assess risks, test and report incidents; future threshold rule and limited open-source exception."}, {"sector": "General / other", "provision": "Ss.37,40", "text": "Public AI agents disclose identity, stay within revocable user authority, confirm qualifying transactions/irreversible actions and log. Preserve DPA rights; no general localisation."}, {"sector": "General / other", "provision": "S.46", "text": "Commercial generative/model providers comply with copyright reservations, publish training-content summary, preserve source records subject to exemptions; no game-specific training rule."}, {"sector": "General / other", "provision": "Ss.68,78,84", "text": "Proposed companion/labels after 12 months; high-impact earlier of IRR+12 or effect+18 months, MSMEs extra 12; fines up to higher PHP20m/4% Philippine revenue for prohibited practices."}], "supplemental": [{"title": "Official or supplemental evidence", "url": "https://congress.gov.ph/committees/committee/view/E504"}, {"title": "Official or supplemental evidence", "url": "https://docs.congress.hrep.online/legisdocs/journals_20/J14-2RS-20261123.pdf"}, {"title": "Official or supplemental evidence", "url": "https://officialgazette.gov.ph/2026/11/12/executive-order-no-131-s-2026/"}]},
 "PH-HB12024-2026":{"source": "https://docs.congress.hrep.online/legisdocs/basic_20/HB12024.pdf", "scope": "High-risk synthetic or materially altered digital content and covered commercial/organized distributors with knowledge/control; online service providers, excluding passive activities from distributor definition.", "authority": "Proposed DICT", "tierNote": "Risk-based disclosure only for defined high-risk material likely to cause financial, safety, privacy or identity deception harm. Clearly fictional/satirical/artistic context exempt unless risk remains. Small providers notice-based.", "points": [{"sector": "Social media", "provision": "Ss.3–4", "text": "Provide clear medium-appropriate disclosure for covered high-risk material when distributor knows or should know from provenance or circumstances within control; no blanket synthetic-content prohibition."}, {"sector": "Social media", "provision": "S.7", "text": "Providers receiving credible complete notice may allow correction or contest unless imminent specified risk. Small providers only reasonably practicable notice response; no mandatory proactive scanning, proprietary software or continual watermark checking."}, {"sector": "Social media", "provision": "S.8", "text": "Accessible complaint, acknowledgment, correction and appeal; findings must link control, duty, knowledge and causal failure. No liability solely for external technical/upstream failure absent contribution or knowing exploitation."}, {"sector": "General / other", "provision": "S.5", "text": "DICT open interoperable voluntary provenance standards, multiple technical pathways, accessible disclosure and support for small providers; consult stakeholders. No single required tool."}, {"sector": "General / other", "provision": "S.6", "text": "Voluntary provenance registry, not government truth/lawfulness certification or condition for speech/service/licence. Protect anonymous speaker identity and confidential information."}, {"sector": "General / other", "provision": "Ss.9–10", "text": "Protect privacy, artistic and anonymous expression; minimise data, no unnecessary biometric/ID disclosure; due process and preserve existing legal remedies."}, {"sector": "General / other", "provision": "Ss.11–15", "text": "Proposed IRR in 180 days from effectivity; effect 15 days after publication. Corrective guidance/referrals, not a general penalty schedule."}], "supplemental": [{"title": "Official or supplemental evidence", "url": "https://congress.gov.ph/committees/committee/view/E504"}, {"title": "Official or supplemental evidence", "url": "https://docs.congress.hrep.online/legisdocs/journals_20/J14-2RS-20261123.pdf"}]},
 "PH-HB10362-2026":{"source": "https://docs.congress.hrep.online/legisdocs/basic_20/HB10362.pdf", "scope": "Natural/juridical persons developing, deploying, or using AI in Philippines or affecting persons in Philippines within specified scope.", "authority": "Proposed DICT / AI Multi-Stakeholder Advisory Council", "tierNote": "High-impact context: significant material effects on rights, livelihoods, safety or access. Rights-based proposal, no four fixed risk classes; distinguish later HB12014.", "points": [{"sector": "Social media", "provision": "Ss.5(h),20", "text": "Disclose synthetic media likely to mislead; prohibit deceptive impersonation, child exploitation and harmful synthetic media under specified conditions."}, {"sector": "General / other", "provision": "S.5(a)–(e)", "text": "Notice of high-impact/automated decisions, meaningful explanations, equality, human review and DPA privacy rights."}, {"sector": "General / other", "provision": "S.5(f)–(g)", "text": "Proposes deletion of personal data from training, storage and operational parameters or provable unlearning/retraining unless legally retained; safety protection against unreasonable or foreseeable risks."}, {"sector": "General / other", "provision": "Ss.6–11", "text": "DICT leads, develops standards and impact assessments, advises via multi-stakeholder council and national AI strategy."}, {"sector": "General / other", "provision": "Ss.13–16", "text": "Regulatory sandbox, literacy and ecosystem support; institutional high-impact governance policies."}, {"sector": "General / other", "provision": "Ss.17–19", "text": "Just transition and employer obligations for high-impact AI worker changes; sustainable infrastructure measures."}, {"sector": "General / other", "provision": "Ss.20–23", "text": "Prohibited uses and civil remedy; provider liability for known unlawful use without reasonable safeguards or specified defects; courts may require records/audits."}, {"sector": "General / other", "provision": "Ss.25–28", "text": "IRR within 180 days and proposed effect 15 days after publication; no current obligation from this bill."}], "supplemental": [{"title": "Official or supplemental evidence", "url": "https://congress.gov.ph/committees/committee/view/E504"}]},
 "PH-HB00013-2025":{"source": "https://docs.congress.hrep.online/legisdocs/basic_20/HB00013.pdf", "scope": "Wide development and use of AI systems, public and private sector.", "authority": "Proposed Philippine Council on AI / AI Board", "tierNote": "General safety and rights approach, not explicit four risk tiers. Subsequent EO131 and other proposals are distinct.", "points": [{"sector": "General / other", "provision": "S.5(a)–(b)", "text": "Predeployment risk/testing, continuing monitoring and equitable design; mitigate discriminatory outcomes, use representative data and proactive disparity assessments."}, {"sector": "General / other", "provision": "S.5(c)", "text": "Privacy-protective default design, necessary lawful data use, accessible choices and DPA compliance."}, {"sector": "General / other", "provision": "S.5(d)–(e)", "text": "Plain-language system notices, explanation of outcomes and significant changes; human alternative where appropriate and meaningful appeal/remedy."}, {"sector": "General / other", "provision": "Ss.6–10", "text": "Create Philippine AI Council and Board, standards, monitoring and enforcement responsibilities."}, {"sector": "General / other", "provision": "Ss.19–23", "text": "Workforce transition, agency coordination, reporting, confidentiality and public industry database without trade secrets."}, {"sector": "General / other", "provision": "Ss.24–26", "text": "Prohibit harmful manipulation, indiscriminate injury, social scoring and privacy-undermining uses; proposed criminal penalties and responsible corporate liability. No current duties established."}], "supplemental": [{"title": "Official or supplemental evidence", "url": "https://congress.gov.ph/committees/committee/view/E504"}]},
 "PH-HB00057-2025":{"source": "https://docs.congress.hrep.online/legisdocs/basic_20/HB00057.pdf", "scope": "Public/private AI systems across sectors in Philippine jurisdiction, including cross-border digital platforms affecting Filipinos.", "authority": "Proposed Bureau of AI Systems (BAIS) under DICT", "tierNote": "High-risk classification factors: rights, critical sectors, autonomy, profiling/biometrics, scale. High-risk predeployment scrutiny and ongoing audit; less risky obligations proportionate.", "points": [{"sector": "Social media", "provision": "S.28", "text": "Disclose publicly disseminated AI content, label political/journalistic/commercial synthetic outputs, prevent nonconsensual impersonation and apply internal disinformation safeguards."}, {"sector": "General / other", "provision": "Ss.15,19", "text": "High-risk systems require classification, predeployment review, registration, mitigation and continuing audit; technical/data/bias documentation and postdeployment records."}, {"sector": "General / other", "provision": "Ss.16–18", "text": "Human review/override for primarily AI decisions, clear use/purpose/automated decision and appeal notices, lawful personal-data processing."}, {"sector": "General / other", "provision": "S.20", "text": "Prohibit generalized social scoring, deceptive manipulation, exploitative targeting of vulnerable populations and specified harmful autonomous uses."}, {"sector": "General / other", "provision": "Ss.21–28", "text": "Sector-specific compliance; heightened safeguards for health, finance, security and critical systems; sandbox for defined testing."}, {"sector": "General / other", "provision": "Ss.30–32", "text": "Proposed fines up to PHP5m for unauthorized high-risk deployment and PHP2m for failure to disclose; corrective filings and serious prohibited-practice penalties."}], "supplemental": [{"title": "Official or supplemental evidence", "url": "https://congress.gov.ph/committees/committee/view/E504"}]},
 "PH-HB02738-2025":{"source": "https://docs.congress.hrep.online/legisdocs/basic_20/HB02738.pdf", "scope": "Internet games played partly or primarily via networks; ISP availability and internet-café access.", "authority": "Proposed Internet Games Review and Classification Board (IGRCB) attached to DICT", "tierNote": "Age and content categories to be established by the Board; no fixed rating bands in bill.", "points": [{"sector": "Video games", "provision": "S.4", "text": "Create board to review/classify internet games by age and content; restrict access according to classification, coordinate and deputise enforcement."}, {"sector": "Video games", "provision": "S.5", "text": "ISPs submit unreviewed games to board; no public availability without prior review/classification."}, {"sector": "Video games", "provision": "Ss.6–8", "text": "Cafés may offer only classified games to appropriate age groups; mandatory board registration prerequisite for LGU permits; concurrent monitoring/closure powers."}, {"sector": "Video games", "provision": "S.10", "text": "Proposed violation penalty PHP50k–300k or 3 months and one day–1 year imprisonment or both, permanent operating licence revocation for covered business."}, {"sector": "Video games", "provision": "Ss.9,14", "text": "Board implementing rules with government agencies; proposed effect 15 days after publication. No current compliance mandate."}], "supplemental": [{"title": "Official or supplemental evidence", "url": "https://congress.gov.ph/committees/committee/view/E504"}]},
 "PH-HB11300-2026":{"source": "https://docs.congress.hrep.online/legisdocs/basic_20/HB11300.pdf", "scope": "Professional multiplayer video games and esports training facilities.", "authority": "Proposed Philippine Sports Commission / Philippine Esports Organization", "tierNote": "No risk tiers or commercial platform restrictions; government facilities and sports support.", "points": [{"sector": "Video games", "provision": "Ss.2–4", "text": "PSC to facilitate esports training/practice facilities and submit action programme to President within 90 days of hypothetical effect."}, {"sector": "Video games", "provision": "S.4", "text": "Consult PeSO and private/esports organizations; report progress every 30 days after programme submission, transfer facility control to PeSO upon completion."}, {"sector": "Video games", "provision": "Ss.5–8", "text": "Funding through annual appropriations; proposed effect 15 days after publication. Not a current platform obligation."}], "supplemental": [{"title": "Official or supplemental evidence", "url": "https://congress.gov.ph/committees/committee/view/0543"}]},
 "PH-HB11566-2026":{"source": "https://docs.congress.hrep.online/legisdocs/third_20/HBT11566.pdf", "scope": "All digital platforms accessible in Philippines, including foreign providers. Covered online games only interactive/social/communication/recommender features; core gameplay not regulated by s.20.", "authority": "Proposed DICT Office / NTC; SEC for registration", "tierNote": "House age tiers: under 13 excluded from covered access; 13–17 conditional parental consent plus restricted features; unknown age more protective. Not the Senate version or final law.", "points": [{"sector": "Social media", "provision": "Ss.5–7", "text": "Disable under-13 accounts without undue delay; for 13–17 require parental consent and restrict harmful content, ads, recommendations, communications, livestreams, endless scroll, short videos, profiling, purchases and gambling-like mechanisms."}, {"sector": "Social media", "provision": "S.19", "text": "Highest age-appropriate default privacy; disable geolocation and targeted ads; prevent monetised exploitation of children. Restrict direct contact, autoplay and addictive features; periodically assess child risks."}, {"sector": "Video games", "provision": "Ss.4–6, 20", "text": "Apply youth restrictions to game interactive features only; prohibit direct communications, harmful content, livestreaming and short-video feeds; age-appropriate time safeguards. No regulation of core gameplay."}, {"sector": "Video games", "provision": "S.20(f)–(j)", "text": "Disable targeted ads, profiling, purchases and gambling-like mechanisms for covered child features; risk assessment, child-friendly reporting, redress and meaningful human oversight."}, {"sector": "AI companions", "provision": "Ss.19(d),20(d)", "text": "Restrict children’s direct AI interactions: social services’ exceptions require Office permission/safeguards; gaming provision prohibits direct interactions with AI systems within covered functions."}, {"sector": "General / other", "provision": "S.16", "text": "Submit privacy-preserving age-assurance framework; reverify at least twice yearly; self-declared birth date insufficient. Minimise data; no advertising/profiling use."}, {"sector": "General / other", "provision": "Ss.13–14", "text": "Foreign local registration where applicable within 90 days of coverage notice, local representative; every covered platform resident compliance officer, periodic proportionate transparency reports."}, {"sector": "General / other", "provision": "S.18", "text": "App distributors/OS providers implement age assurance, default safeguards, restrict prohibited apps/features and support parental consent."}, {"sector": "General / other", "provision": "Ss.31–35", "text": "Procedural fines PHP100k–2m; child-safety PHP2m–20m, escalating; continuing PHP100k–1m/day, restriction or prohibition after due process."}, {"sector": "General / other", "provision": "Ss.41–45", "text": "Proposed effect 15 days after publication, IRR in 90 days, implementation measures in 120 days; no current compliance deadline."}], "supplemental": [{"title": "Official status or additional source", "url": "https://www.congress.gov.ph/house-members/view/L106"}, {"title": "Official status or additional source", "url": "https://congress.gov.ph/index.php/media/press-releases/10318"}, {"title": "Official status or additional source", "url": "https://senate.gov.ph/legislative-documents/bills/636256?congress=20th+Congress&documentType=Bill"}, {"title": "Official status or additional source", "url": "https://congress.gov.ph/committees/committee/view/F501"}]},
 "PH-HB12020-2026":{"source": "https://docs.congress.hrep.online/legisdocs/basic_20/HB12020.pdf", "scope": "Merchant of record offering digital content to Philippine account holders, including foreign merchants, app stores, direct game sellers and top-up resellers; payment providers and carriers.", "authority": "Proposed DTI / BSP / NTC", "tierNote": "Minor under 18; all covered purchases authenticated by default. Distinct refund paths for merchant noncompliance versus compliant credential-confirmed charges.", "points": [{"sector": "Video games", "provision": "Ss.3–4", "text": "Covers virtual currency, items, random rewards, passes, subscriptions, app content and reseller top-ups charged to Philippine account holders; no duplicate recovery."}, {"sector": "Video games", "provision": "S.5(a)–(c)", "text": "Authenticate every purchase by default; expressly elected repeat window capped 15 minutes; free Filipino/English purchase-off and daily/monthly limit settings."}, {"sector": "Video games", "provision": "S.5(d)–(f)", "text": "Notify account holder within 24 hours; show peso price and equivalent of virtual items; no purchase design triggered by single unintended act."}, {"sector": "Video games", "provision": "S.6", "text": "Payment channels must offer limits/blocking, real-time notice and dispute forwarding; suspend disputed fees/interest. Carrier billing opt-out free, one-time confirmation each charge."}, {"sector": "Video games", "provision": "S.7", "text": "Claim within 90 days of purchase or notice (later), absolute 180 days. Full refund for merchant failure; compliant credential charge first claim per 12 months, repeat only without account-holder fault."}, {"sector": "Video games", "provision": "S.7(c)–(d)", "text": "Presume specified 24-hour purchase series in child-rated/marketed apps or aggregate above PHP1,000 made by minor unless rebutted; false age not a defence."}, {"sector": "Video games", "provision": "Ss.7–11", "text": "Refund within 15 days of grant; free in-game/website channel, acknowledge two days, decide 15 days or deemed granted. No good-faith dispute retaliation."}, {"sector": "Video games", "provision": "Ss.9–10", "text": "App store processing payment is accountable merchant; foreign merchant without local office must designate local representative. DTI complaint within 60 days, decision within 30."}, {"sector": "General / other", "provision": "Ss.13–15", "text": "Merchant fines PHP50k–1m per violation, up to PHP10k/day after notice; minimise claim data, no profiling; six-month refund reporting."}, {"sector": "General / other", "provision": "Ss.16–21", "text": "Proposed compliance 180 days; general effect 15 days after publication; IRR 120 days. Not currently binding."}], "supplemental": [{"title": "Official status or additional source", "url": "https://www.congress.gov.ph/index.php/committees/committee/view/0539?page=2"}, {"title": "Official status or additional source", "url": "https://docs.congress.hrep.online/legisdocs/journals_20/J14-2RS-20261123.pdf"}]},
 "PH-HB11464-2026":{"source": "https://docs.congress.hrep.online/legisdocs/basic_20/HB11464.pdf", "scope": "Interactive gaming platforms accessible in Philippines with child-dominant characteristics or at least 100,000 monthly active Philippine accounts; other providers’ prohibited-listing removal duty.", "authority": "Proposed DICT child online safety office / CICC until constituted", "tierNote": "Child-dominant means child-directed or ≥30% child accounts; general covered ≥100k Philippine monthly active accounts; unknown age child. MSME simplified pathway and extra transition.", "points": [{"sector": "Social media", "provision": "S.18", "text": "Accessible marketplaces, social media and classifieds remove prohibited age-verified account listings within 24 hours of notice."}, {"sector": "Video games", "provision": "Ss.5–9", "text": "Close child communication/discovery to unapproved accounts; permit individual affirmative guardian-approved connections; block unapproved gifts, links and location/identity disclosure; no gameplay disadvantage."}, {"sector": "Video games", "provision": "S.6", "text": "Disable voice for all Philippine accounts on child-dominant platforms; general platforms child voice only with approved connections, adult only guardian/designated guardian; limited logged support/safety exceptions."}, {"sector": "Video games", "provision": "S.10", "text": "Unknown age treated as child; existing lawful age-assurance framework, human-reviewed correction. Ordinary gameplay not suspended solely for unresolved age."}, {"sector": "Video games", "provision": "Ss.11–15", "text": "Verified guardian link; up to two eligible adult helpers with limited approval/reporting powers, no purchase authority. Free accessible low-data console and event-based alerts; no child profiling."}, {"sector": "Video games", "provision": "Ss.16–19", "text": "Block prohibited solicitation; child-friendly reporting; report sufficiently established serious risk within 24 hours, preserve only legally required data; address prohibited content within 24 hours of knowledge/notice."}, {"sector": "Video games", "provision": "Ss.20–21A", "text": "Resident representative, pre-change communication/discovery/monetisation risk assessment, six-month public reports, annual independent audit and child-safety certificate within 180 days of IRR, annually renewed."}, {"sector": "Video games", "provision": "Ss.22–23", "text": "Graduated suspension: voice, communication/discovery, monetisation, then access; gross/repeated fines PHP20–50m or 2% Philippine gross revenue, whichever higher; due process."}, {"sector": "General / other", "provision": "Ss.25–26", "text": "Civil remedy requires injury/causation; minimise and segregate verification data, no ads/profiling; human review of adverse automated action."}, {"sector": "General / other", "provision": "Ss.30–35", "text": "Proposed ss.5–8 compliance 90 days, other provider duties 180, specified MSME duties extra 180; effect 15 days after publication."}], "supplemental": [{"title": "Official status or additional source", "url": "https://congress.gov.ph/committees/committee/view/F501"}, {"title": "Official status or additional source", "url": "https://www.congress.gov.ph/house-members/view/L107"}]},
 "PH-HB09964-2026":{"source": "https://docs.congress.hrep.online/legisdocs/basic_20/HB09964.pdf", "scope": "Game service providers controlling communications across online/offline made-available services, foreign providers, app stores and storefronts.", "authority": "Proposed DICT/CICC and cooperating agencies", "tierNote": "Original predecessor proposed under-18 and unknown-age child classification. No fixed game-access ban, and not the later House consolidated bill.", "points": [{"sector": "Video games", "provision": "Ss.4–7", "text": "Disable chat/audio for minor accounts automatically and non-overridable; prohibit adult-to-minor direct contact; ordinary gameplay and safe preset signals permitted."}, {"sector": "Video games", "provision": "S.8", "text": "Risk-based privacy-preserving age assurance, self-declaration insufficient for risky or child-accessed communications. Unknown adult status means child until verified."}, {"sector": "Video games", "provision": "S.9", "text": "Highest privacy defaults, restrict discoverability and geolocation; child-impact assessment before material change, safety reporting and prompt action."}, {"sector": "Video games", "provision": "Ss.10–11", "text": "Storefronts, app stores, console/cloud distributors require provider compliance certification before listing or monetising communications-enabled games; plain-language pre-account notices."}, {"sector": "Video games", "provision": "Ss.12–13", "text": "Keep compliance records; annual report for providers above future IRR user threshold; prohibit misrepresentation, circumvention-enabling design and good-faith reporter retaliation."}, {"sector": "Video games", "provision": "Ss.14–16", "text": "Proposed DICT enforcement and targeted feature orders; escalating PHP500k–5m, 5–10m, 10–20m fines and eventual temporary suspension; due process."}, {"sector": "General / other", "provision": "Ss.19–23", "text": "Proposed implementing rules and transition, not current duties because substituted by HB11566."}], "supplemental": [{"title": "Official status or additional source", "url": "https://congress.gov.ph/committees/committee/view/F501"}, {"title": "Official status or additional source", "url": "https://docs.congress.hrep.online/legisdocs/third_20/HBT11566.pdf"}]},
 "PH-HB10486-2026":{"source": "https://docs.congress.hrep.online/legisdocs/basic_20/HB10486.pdf", "scope": "Social platforms, online games, livestreams, virtual worlds and public interactive messaging; operators and developers offering to Philippine users.", "authority": "Proposed MTRCB with NPC and government agencies", "tierNote": "Proposal regulator would set minimum ages/risk categories; no fixed age threshold in this predecessor. Distinct from consolidated House DICT/NTC scheme.", "points": [{"sector": "Social media", "provision": "Ss.4–7", "text": "Before Philippine service, secure proposed MTRCB age classification and compliance certificate; effective age assurance, underage account prevention/disabling, parental controls and annual reporting."}, {"sector": "Video games", "provision": "Ss.4–5", "text": "Game classifications address minimum age, supervision, content, risk level, interactive features, gambling-like mechanics and monetisation; no blanket game ban."}, {"sector": "Video games", "provision": "Ss.6–7", "text": "Maintain audit logs, promptly resolve underage reports within 14 days, avoid self-declaration alone where more reliable methods reasonably available."}, {"sector": "General / other", "provision": "Ss.8–9", "text": "Foreign provider local representative and MTRCB registration; conditional app removal, advertising/monetisation suspension or access restriction after due process."}, {"sector": "General / other", "provision": "Ss.10–13", "text": "Escalating fines PHP5m, 10m, 25m, then up to 5% annual Philippine revenue or PHP100m whichever higher; DPA-compliant data minimisation standards."}, {"sector": "General / other", "provision": "Ss.14–19", "text": "Consumer complaint process and IRR within 180 days of hypothetical effect; not current law."}], "supplemental": [{"title": "Official status or additional source", "url": "https://congress.gov.ph/committees/committee/view/F501"}, {"title": "Official status or additional source", "url": "https://docs.congress.hrep.online/legisdocs/third_20/HBT11566.pdf"}]},
 "MY-CMCF-OCC-2-2026":{"source": "https://contentforum.my/wp-content/uploads/2026/09/2nd-Edition-OCC-Guidelines.pdf", "scope": "Local and foreign online curated on-demand services targeting and accessed by Malaysian audiences; pure UGC or access-only intermediaries excluded unless they also operate curated/professionally programmed environments.", "authority": "Communications and Multimedia Content Forum of Malaysia (CMCF)", "tierNote": "Nonbinding best-practice note; five recommended ratings: U all, P13 parental guidance under 13, 16+, 18+, 21+. Equivalent intelligible classification systems permitted. No general social-media or game ban.", "points": [{"sector": "General / other", "provision": "Preamble cls.2–5", "text": "Exercise due care regarding applicable Malaysian law and prohibited content; adopt risk-based identification and mitigation of serious harm. CMCF may advise withdrawal; no standalone enforceable liability."}, {"sector": "General / other", "provision": "Pt.1 cls.1.1–1.3", "text": "Classify content consistently using Annex A or an appropriate equivalent; make classifications intelligible to Malaysian viewers."}, {"sector": "General / other", "provision": "Pt.2 cls.2.1–2.3", "text": "Provide programme information, ratings, warnings and accessible safety-by-design controls, including profiles, PINs, passwords or other restriction mechanisms; align controls with ratings where feasible."}, {"sector": "General / other", "provision": "Pt.2 cls.2.4–2.7", "text": "Display ratings prominently before viewing/purchase; accompany P13 and above with relevant content advisories and make safety instructions discoverable."}, {"sector": "General / other", "provision": "Pt.3 cls.3.1, 3.3–3.5", "text": "Exercise care in digital promotions; encourage rating and advisories for 16+. Tag-on previews must match or fall below the main programme rating; P13+ previews excluded from child-targeted U programmes."}, {"sector": "General / other", "provision": "Pt.4 cls.4.2–4.8; Pt.6", "text": "Support accuracy, fairness, contextual sensitivity and progressive accessibility; correct significant factual errors promptly and provide relevant reply opportunities."}, {"sector": "General / other", "provision": "Pt.7 cls.7.1–7.4", "text": "Provide discoverable complaints and contact channels, timely internal review and practicable information on escalation and indicative response time."}, {"sector": "General / other", "provision": "Pt.9 cls.9.1–9.2", "text": "Progressively consider age-appropriate recommendations, thumbnails, previews and discovery design; these emerging practices are explicitly not core expectations."}], "supplemental": [{"title": "Issuer resource hub", "url": "https://contentforum.my/resource-hub/"}]},
 "MY-CONTENT-CODE-4-2026":{"source": "https://contentforum.my/wp-content/uploads/2026/12/Content-Code-4th-Edition.pdf", "scope": "Content accessed by Malaysian users; providers, CMCF members, persons agreeing to be bound and persons directed under CMA s.99. Statutory duties take precedence.", "authority": "CMCF / Malaysian Communications and Multimedia Commission (MCMC)", "tierNote": "Registered 29 October 2026, effective upon registration. Voluntary subject to CMA s.99; compliance is a defence under s.98(2). Role/control-based, not platform-size risk tiers. No blanket game age ban.", "points": [{"sector": "Social media", "provision": "Pt.2 cls.8.2–8.3", "text": "Creators should use age-appropriate content; platforms take proportionate measures within capabilities, including community standards, flagged-content moderation, visibility filters, accessible reporting, muting and contact/privacy controls."}, {"sector": "Social media", "provision": "Pt.2 cl.8.4", "text": "Child commercial profiling requires user-enabled features and verifiable guardian consent; child-appropriate privacy and profiling disabled by default, necessary proportionate data use."}, {"sector": "Social media", "provision": "Pt.2 cls.15.3–15.5", "text": "Label public or large-group AI content; exempt private/small audience, immaterial editing or nonmisleading clearly fictional works. User-upload services must offer AI labelling functions."}, {"sector": "Social media", "provision": "Pt.5 cls.7.1–7.4", "text": "Identifiable users/providers of prohibited content: notify within two working days of Bureau notice, prescribe removal within 1–24 hours; link providers remove notified links within 24 hours."}, {"sector": "Video games", "provision": "Pt.3 cls.6.1–6.2, 7.2", "text": "Disclose sponsored game creator advertisements prominently and in the video or periodically within livestreams; avoid child-targeted direct purchase exhortations. Applies where covered, not a specific loot-box standard."}, {"sector": "General / other", "provision": "Pt.2 cls.15.6–15.8", "text": "AI content must not deceive, amplify misinformation, exploit or violate rights; sharing remains accountable. Respect relevant copyright and trademark rules."}, {"sector": "General / other", "provision": "Pt.2 cl.15.9", "text": "AI deployers use proportionate technical measures against producing or amplifying child sexual abuse material; annual impact assessment invitations for significant systems are voluntary."}, {"sector": "General / other", "provision": "Pt.3 cls.4.9, 6.1", "text": "Use genuine experience-based endorsements and clearly identify virtual influencers; do not portray fictional testimonials as real people."}, {"sector": "General / other", "provision": "Pt.5 cl.7.2.4", "text": "Hosting, aggregation, moderation or recommendation alone does not establish editorial control; stronger content rules apply where aggregators hold substantive editorial rights."}, {"sector": "General / other", "provision": "Pt.5 cl.8.1", "text": "No proactive monitoring or verification of AI material for specified intermediary roles under this Code alone; address flagged content role-appropriately. Separate statutory duties prevail."}], "supplemental": [{"title": "Official consultation draft", "url": "https://contentforum.my/wp-content/uploads/2025/09/Public-Consultation-Paper-on-Content-Code-Review-2025.pdf"}, {"title": "Consultation feedback report", "url": "https://contentforum.my/wp-content/uploads/2025/11/Public-Consultation-Report-CCR-2025.pdf"}, {"title": "Issuer download index", "url": "https://contentforum.my/resource-hub/"}]},
 "MY-CMCF-INFLUENCER-2026":{"source": "https://contentforum.my/wp-content/uploads/2026/12/Influencer-Guidelines.pdf", "scope": "Commercial creator-brand collaborations across social posts, livestreams, affiliate and other digital formats; includes sponsored game creator content where within scope. Unpaid personal opinions do not automatically qualify.", "authority": "Communications and Multimedia Content Forum of Malaysia (CMCF)", "tierNote": "Voluntary guidance supplementing the registered Content Code, not itself a registered code or law. Age/maturity and likely child audience determine safeguards; no fixed minimum child creator age. Separate laws remain binding.", "points": [{"sector": "Social media", "provision": "Cls. 2.1–2.2, 4.1–4.2", "text": "Disclose payment, sponsorship, gifts, affiliate links, personal ownership or other material connections clearly and prominently where relevant."}, {"sector": "Social media", "provision": "Cls. 4.3–4.6, 4.8–4.10", "text": "Use understandable disclosure in each relevant post; platform labels may suffice if effective. Match endorsement language, ensure visibility and accessible visual/audio treatment."}, {"sector": "Social media", "provision": "Cls. 7.1–7.2", "text": "Avoid exploiting child audiences or pressuring purchases; make commercial disclosure immediate and understandable to the likely child audience, including immersive formats."}, {"sector": "Video games", "provision": "Cls. 4.7.1–4.7.4", "text": "For sponsored game streams or other commercial livestreams, use persistent or repeated disclosures and state the relationship aloud at appropriate times; avoid false urgency or scarcity."}, {"sector": "Video games", "provision": "Cls. 7.1.2, 7.2.2", "text": "Apply enhanced child-advertising safeguards to creator promotions likely to attract children, including immersive gaming content where applicable. Not a loot-box rule."}, {"sector": "General / other", "provision": "Cls. 6.1–6.2", "text": "Identify synthetic influencers and materially significant AI manipulation; do not fabricate experience or outcomes, or imitate real people without appropriate consent."}, {"sector": "General / other", "provision": "Cls. 7.1.3, 7.3", "text": "Obtain guardian consent and consider children’s best interests; prohibit exploitative depictions, protect privacy and comply with applicable child employment law."}, {"sector": "General / other", "provision": "Cls. 14.4–14.5", "text": "Correct errors promptly; disclose commercial or political sponsorship of news-like content."}, {"sector": "General / other", "provision": "Cl. 16.5", "text": "Platforms should enable accessible disclosure/reporting tools and act on credible reports; no added advance-monitoring or universal approval duty."}], "supplemental": [{"title": "Consultation paper", "url": "https://contentforum.my/wp-content/uploads/2026/08/Public-Consultation-Paper-Influencer-Guidelines-2026.pdf"}, {"title": "Consultation feedback report", "url": "https://contentforum.my/wp-content/uploads/2026/11/Influencer-Guidelines-PC-Report.pdf"}, {"title": "Content Code index", "url": "https://contentforum.my/content-code/"}]},
 "TH-PDPC-AI-GUIDELINES-2569":{"source": "https://ratchakitcha.soc.go.th/documents/136419.pdf", "scope": "Analytic, generative and agentic AI over the lifecycle, when processing personal data under the PDPA. Guidance on development, deployment, use and retirement.", "authority": "Personal Data Protection Committee (PDPC)", "tierNote": "No separate AI-risk tiers. High-risk processing warrants pre-deployment DPIA and mitigation; underlying PDPA duties bind.", "points": [{"sector": "Social media", "provision": "Ch. 6.2; PDPA ss. 24, 26", "text": "Assess privacy risks before deployment; DPIA recommended for significant automated decisions, sensitive or large-scale minors’ training data, systematic surveillance, and generative content risking reputational harm."}, {"sector": "Video games", "provision": "Ch. 4.6; PDPA s.20", "text": "When relying on consent, verify minors’ age appropriately: aged ten or younger, guardian consent only; over ten, guardian consent where unable to act alone. Not a game-access ban."}, {"sector": "AI companions", "provision": "Chs. 2.4, 4.1", "text": "Prompts, logs, embeddings, outputs and models may contain identifiable personal data. Do not assume trained models are anonymous; assess potential extraction and re-identification."}, {"sector": "General / other", "provision": "Chs. 3.1–3.3; PDPA ss. 37, 40", "text": "Identify controller and processor by actual decision-making; a provider reusing customer data for its own training may become a separate controller. Implement governance, privacy by design and processing agreements."}, {"sector": "General / other", "provision": "Chs. 4.2–4.6; PDPA ss. 19, 22, 24, 26", "text": "Minimise data; establish a valid legal basis before processing. Document legitimate-interest assessment where relied upon; sensitive data requires a permitted basis. Make withdrawal of consent accessible."}, {"sector": "General / other", "provision": "Ch. 4.7; PDPA s.37(3)", "text": "Set retention periods and delete or anonymise unnecessary data, including training datasets and AI logs where relevant."}, {"sector": "General / other", "provision": "Ch. 5; PDPA ss. 21, 28–29", "text": "Limit purposes, notify new purposes where required, safeguard provider disclosures and international transfers; apply human oversight for significant AI decisions."}, {"sector": "General / other", "provision": "Ch. 7", "text": "Use proportionate organisational and technical safeguards: input/output guardrails, restricted agent permissions, access control and robust logging."}, {"sector": "General / other", "provision": "Ch. 8; PDPA s.37(4)", "text": "Log processing and preserve incident evidence. When required, notify PDPC without delay and where feasible within 72 hours of awareness; notify individuals for high-risk breaches."}, {"sector": "General / other", "provision": "Ch. 9; PDPA ss.30–36", "text": "Enable rights despite technical complexity; design for deletion and correction, including segregated retrieval data. Consider output filtering pending model updates; technical limitations do not remove duties."}], "supplemental": [{"title": "Official PDPA statute", "url": "https://www.mdes.go.th/law/detail/3541"}]},
 "TH-FILM-VIDEO-2551":{"source": "https://infocenter.oic.go.th/FILEWEB/CABINFOCENTER3/DRAWER067/GENERAL/DATA0000/00000070.PDF", "scope": "Reviewed original Gazette Act, signed 27 February, published 4 March 2008, commenced 2 June 2008. Chapter IV covers video, including games, and physical video-business premises.", "authority": "Ministry of Culture / Film and Video Review Committee / registrar", "tierNote": "Function-based content approval and premises licensing, not online risk tiers. 2025 shop rules separately specify minor access tiers. Online-only service application remains unverified.", "points": [{"sector": "Video games", "provision": "Ss. 4, 47–48", "text": "Obtain Committee approval before exhibiting, renting, exchanging or distributing covered video in Thailand. Private and specified governmental materials are exempt, subject to public/commercial use conditions."}, {"sector": "Video games", "provision": "Ss. 49–50", "text": "Obtain permission to export video made in Thailand unless already approved or exempt under the Act."}, {"sector": "Video games", "provision": "S. 51 applying ss. 29–32(1), 36", "text": "Comply with applicable review conditions, modification/refusal and approval-mark requirements. Do not infer film age-rating categories apply automatically to video games."}, {"sector": "Video games", "provision": "S. 52", "text": "Submit covered video advertising for approval under the adapted review rules; the 2025 fee abolition does not repeal this approval requirement."}, {"sector": "Video games", "provision": "Ss. 53–55", "text": "Obtain site-specific licences for commercial video shops or rental, exchange and distribution premises, subject to statutory exemptions and deemed licences."}, {"sector": "Video games", "provision": "Ss. 56–57", "text": "Renew five-year licences before expiry; display the licence and notify/apply for a replacement within 15 days of learning it is lost, destroyed or materially defective."}, {"sector": "Video games", "provision": "S. 58", "text": "Keep only copies equivalent to approved video for commercial exhibition or distribution, showing the prescribed approval mark and identification number."}, {"sector": "Video games", "provision": "Ss. 59–60", "text": "Follow prescribed business hours and child-access conditions; separate game-shop and distribution service areas when co-located."}, {"sector": "Video games", "provision": "Ss. 67, 71; 2023–24 materials", "text": "Observe registrar orders; appeal specified orders within 15 days. Violations of shop conditions may lead to suspension or revocation. Monetary-only offences under ss. 75–76, 78–82 were converted to phinai fines; ss. 77, 83 remain criminal."}], "supplemental": [{"title": "Official commencement opinion 676/2551", "url": "https://comment.ocs.go.th/main/download/dlf/pdf/%E0%B9%80%E0%B8%A3%E0%B8%B7%E0%B9%88%E0%B8%AD%E0%B8%87%E0%B9%80%E0%B8%AA%E0%B8%A3%E0%B9%87%E0%B8%88%E0%B8%97%E0%B8%B5%E0%B9%88%20676-2551"}, {"title": "Gazette appointment of phinai fine officers", "url": "https://ratchakitcha.soc.go.th/documents/13405.pdf"}, {"title": "Council of State 844/2567", "url": "https://comment.ocs.go.th/main/download/1721879384/pdf/%E0%B9%80%E0%B8%A3%E0%B8%B7%E0%B9%88%E0%B8%AD%E0%B8%87%E0%B9%80%E0%B8%AA%E0%B8%A3%E0%B9%87%E0%B8%88%E0%B8%97%E0%B8%B5%E0%B9%88_844-2567"}, {"title": "Council of State 212/2555, limited internet-café issue", "url": "https://comment.ocs.go.th/main/download/dlf/pdf/0212_2555"}, {"title": "2025 regulations (official local government Gazette copy)", "url": "https://www.kudmakfai.go.th/frubrih1nvO/news/29310354872922025.pdf"}]},
 "TH-VIDEO-SHOP-2568":{"source": "https://www.kudmakfai.go.th/frubrih1nvO/news/29310354872922025.pdf#page=5", "scope": "Physical video shops offering game play; Gazette 23 May 2025, effective the following day. Not a universal online gameplay time limit.", "authority": "Ministry of Culture / Film and Video Review Committee / registrar", "tierNote": "Under 15: weekday 14:00–20:00; holidays 10:00–20:00. Age 15–18 inclusive: 14:00–22:00 weekdays; 10:00–22:00 holidays. Second group excludes those legally mature by marriage. School breaks are as specified by registrar.", "points": [{"sector": "Video games", "provision": "Cls. 4–6", "text": "Apply electronically with identity or corporate registration evidence, site map, service-area plan and photographs; prescribed provincial channels are fallback."}, {"sector": "Video games", "provision": "Cls. 7–9", "text": "Follow the registrar approval procedure and notify the registrar at least 15 days before commencing business for inspection."}, {"sector": "Video games", "provision": "Cl. 10", "text": "Maintain safe premises, clear external visibility, functional electrical protection and at least one CCTV camera and extinguisher per service floor covering game areas."}, {"sector": "Video games", "provision": "Cl. 10", "text": "Provide adequate user space, walkways and hygienic toilets, light and ventilation without noise or smell nuisance."}, {"sector": "Video games", "provision": "Cls. 12–14", "text": "Notify additions of playing devices and pay the incremental fee; apply for renewal or amendments; revised licence retains original expiry where specified."}, {"sector": "Video games", "provision": "Cl. 15(1)–(2)", "text": "Enforce the two age-specific shop access windows described above, including relevant holidays and published school breaks."}, {"sector": "Video games", "provision": "Cl. 15(3)–(4)", "text": "Provide eye-protective equipment and noise/vibration controls within applicable environmental standards."}, {"sector": "Video games", "provision": "Cl. 15(5)–(7)", "text": "Prevent sale and consumption of tobacco, drugs and alcohol and prevent gambling within the premises."}, {"sector": "Video games", "provision": "Cl. 15(8)–(10)", "text": "Prevent prohibited film showing/sale, obscene material and unapproved video under s.47 within the shop."}, {"sector": "Video games", "provision": "Cls. 17–18", "text": "Retain consistent prior notifications until replaced; pending applications, device additions and renewals move under the new rules."}], "supplemental": [{"title": "Original Film and Video Act, ss. 53–59", "url": "https://infocenter.oic.go.th/FILEWEB/CABINFOCENTER3/DRAWER067/GENERAL/DATA0000/00000070.PDF"}, {"title": "Age-specific conditions, Gazette printed p.28", "url": "https://www.kudmakfai.go.th/frubrih1nvO/news/29310354872922025.pdf#page=9"}]},
 "TH-VIDEO-FEES-2568":{"source": "https://www.kudmakfai.go.th/frubrih1nvO/news/29310354872922025.pdf#page=1", "scope": "Fees for film and video activities; game-specific content-review and shop/distribution fees below. Published 23 May 2025, effective next day.", "authority": "Ministry of Culture / Film and Video Review Committee / registrar", "tierNote": "Fee bands by playing-device count and distribution-premises floor area, not risk-based platform classes.", "points": [{"sector": "Video games", "provision": "Cl. 3(4)", "text": "Pay video-shop licence fees: up to 20 devices THB1,000; over 20 through 50 THB2,000; over 50 THB3,000."}, {"sector": "Video games", "provision": "Cl. 3(5)", "text": "Pay video rental/exchange/distribution licence fees by area: up to 9 m² THB500; over 9 through 25 THB1,000; over 25 through 50 THB2,000; over 50 THB3,000."}, {"sector": "Video games", "provision": "Cl. 3(7)", "text": "Pay THB10 per whole minute for game-video review, ignoring fractional minutes; total capped at THB4,000."}, {"sector": "Video games", "provision": "Cl. 3(10)–(11)", "text": "Renew video shop or video rental/exchange/distribution licence for THB500 each."}, {"sector": "Video games", "provision": "Cl. 4", "text": "Pay proportional additional fee when premises area or licensed playing-device count increases."}, {"sector": "Video games", "provision": "Explanatory note; Act s.52", "text": "Advertising review fees and replacement licence fees were abolished to reduce costs. Underlying advertising approval obligations are not thereby repealed."}], "supplemental": [{"title": "Exact numerical bands, Gazette pp.32–33", "url": "https://www.kudmakfai.go.th/frubrih1nvO/news/29310354872922025.pdf#page=2"}, {"title": "Original Act", "url": "https://infocenter.oic.go.th/FILEWEB/CABINFOCENTER3/DRAWER067/GENERAL/DATA0000/00000070.PDF"}]},
 "TH-VIDEO-DISTRIBUTION-2568":{"source": "https://www.kudmakfai.go.th/frubrih1nvO/news/29310354872922025.pdf#page=12", "scope": "Licensing procedures for commercial film/video renting, exchange or distribution premises, including covered game-video businesses. Published 23 May 2025.", "authority": "Ministry of Culture / Film and Video Review Committee / registrar", "tierNote": "Separate site-specific licences and procedural requirements; application to purely online distribution not established here.", "points": [{"sector": "Video games", "provision": "Cls. 4–5", "text": "Apply to registrar with prescribed identity/company details, registration information, premises location and photographs; remedy notified deficiencies."}, {"sector": "Video games", "provision": "Cls. 6–8", "text": "Follow assessment and issuance procedure; notify increase in licensed business area, pay applicable incremental fee and obtain revised licence retaining original expiry."}, {"sector": "Video games", "provision": "Cls. 9–10", "text": "Submit prescribed documentation for renewal or amendments, including existing licence or replacement where applicable."}, {"sector": "Video games", "provision": "Cl. 11", "text": "Use electronic application, notification and licensing by default; if not practicable, use the prescribed Bangkok or provincial channel."}, {"sector": "Video games", "provision": "Cls. 12–13", "text": "Consistent prior notifications remain until replaced; pending licence, area increase and renewal applications continue under the new rules."}], "supplemental": [{"title": "Parent statute, ss.54–58", "url": "https://infocenter.oic.go.th/FILEWEB/CABINFOCENTER3/DRAWER067/GENERAL/DATA0000/00000070.PDF"}, {"title": "Current fee schedule", "url": "https://www.kudmakfai.go.th/frubrih1nvO/news/29310354872922025.pdf#page=1"}]},
 "NP-PRESS-ACT-2048":{
  "source": "https://www.presscouncilnepal.gov.np/np/wp-content/uploads/2020/12/pcn-act-2048.pdf",
  "scope": "Traditional press governance; Council code-making and complaint/remedial powers. Separate media code and proposed digital ordinance; not general platform regulation.",
  "authority": "Press Council Nepal",
  "tierNote": "No provider risk tiers. Original Act No.25, seal and publication 2048/07/28 (14 November 1991), immediate commencement. Council’s law index labels the title 1992. The actual copy includes amendments through 2075; later consolidation status not fully certified.",
  "points": [
    {
      "sector": "General / other",
      "provision": "S. 5(b), 7(b)",
      "text": "Council establishes and implements journalism code of conduct; safeguards professional standards and press freedom."
    },
    {
      "sector": "General / other",
      "provision": "S. 7(e)–(g)",
      "text": "Council handles complaints relating to newspaper news, annual reporting and inquiries into objectionable newspaper material. Distinguish actual statutory language from later online guidance."
    },
    {
      "sector": "General / other",
      "provision": "S. 12(1)–(2)",
      "text": "Anyone may complain about a journalist’s professional code breach; Council may require affected party’s account, apology, comment or article to be published."
    },
    {
      "sector": "General / other",
      "provision": "S. 12(2)(d), (3)–(4)",
      "text": "Recommend partial or total withdrawal of government benefits for repeat breaches; noncompliance may lead to public censure. Provide opportunity for explanation before deciding."
    }
  ],
  "supplemental": [
    {
      "title": "Official regulator publication",
      "url": "https://www.presscouncilnepal.gov.np/np/2016/07/07/636/"
    },
    {
      "title": "Law Commission index",
      "url": "https://lawcommission.gov.np/content/13392/press-council-act--2048/"
    },
    {
      "title": "Bikram Sambat date conversion",
      "url": "https://www.englishtonepali.com/date-bs/2048-7-28"
    }
  ]
},
 "NP-PRESS-CODE-2016":{
  "source": "https://www.presscouncilnepal.gov.np/np/wp-content/uploads/2021/02/Code-of-Conduct-for-Journalist-and-Media-Houses-Nepal.pdf",
  "scope": "All covered journalists and mass-media entities, including online news; social-network use by newsrooms and journalists, not ordinary social-media hosts.",
  "authority": "Press Council Nepal",
  "tierNote": "No platform size or risk tiers. Code states immediate commencement, original 2016 and first amendment 2019. Regulator posted the amended Nepali version on 24 September 2019; exact original formal issue date not independently established.",
  "points": [
    {
      "sector": "Social media",
      "provision": "Cl. 4(6)",
      "text": "For journalists and media, social-network news and posts must be factual, balanced and decent. Verify third-party posts before sharing or retweeting."
    },
    {
      "sector": "Social media",
      "provision": "Cl. 13",
      "text": "Check authenticity of online news, materials and external links; retain online content, subject to Council removal directions for specified national, public-health, security and social harmony harms."
    },
    {
      "sector": "Social media",
      "provision": "Cl. 14",
      "text": "Council may study material disseminated through social media by non-enlisted media, journalists or online outlets; publish study reports. Not a general host monitoring duty."
    },
    {
      "sector": "General / other",
      "provision": "Cl. 4(5), (7)",
      "text": "Protect editorial independence; clearly distinguish news, opinion and advertising and confirm advertising authenticity."
    },
    {
      "sector": "General / other",
      "provision": "Cl. 4(8)–(9)",
      "text": "Protect confidential sources and individual privacy subject to public-interest context; credit reused media and seek permission where required."
    },
    {
      "sector": "General / other",
      "provision": "Cl. 5(4)",
      "text": "Avoid harmful child-related news and unlawful disclosure of child identity/privacy; special safeguards for interviewing or photographing children."
    },
    {
      "sector": "General / other",
      "provision": "Cl. 6–7",
      "text": "Provide complaints, denial and correction/redress mechanisms; Council may direct refutation, correction or apology and recommend withdrawal of facilities for continued noncompliance."
    },
    {
      "sector": "General / other",
      "provision": "Cl. 9",
      "text": "Adopt internal ethics code and independent-expert self-regulation and self-evaluation committee; annual report to Council."
    }
  ],
  "supplemental": [
    {
      "title": "Official 2019 amendment publication",
      "url": "https://www.presscouncilnepal.gov.np/np/2019/09/24/2476/"
    },
    {
      "title": "Regulator English code",
      "url": "https://www.presscouncilnepal.gov.np/en/journalist-code-of-conduct-2073/"
    },
    {
      "title": "Original 2016 text",
      "url": "https://www.presscouncilnepal.gov.np/np/2017/03/22/1050/"
    }
  ]
},
 "NP-PRESS-ORD-2083":{
  "source": "https://www.presscouncilnepal.gov.np/np/wp-content/uploads/2026/12/press-council-ordinance-2083.pdf",
  "scope": "Would expressly extend journalistic code, complaints and remedies to digital news pages, online/mobile app journalism and influencers doing journalism. Personal views, experiences, satire and entertainment exempt. Not a blanket social-platform law.",
  "authority": "Press Council Nepal",
  "tierNote": "Pending proposal, not established as enacted. Draft states immediate commencement if issued under Constitution Art.114; no risk tiers. Official Council received government copy in December. Its draft preamble is not a signed promulgation notice.",
  "points": [
    {
      "sector": "Social media",
      "provision": "Cl. 2; proposed s. 8A",
      "text": "Apply code to public journalistic content across online and social media, including news-focused pages and channels, app journalism and influencers when doing journalism. Personal opinion, experience, satire and entertainment exempt."
    },
    {
      "sector": "Social media",
      "provision": "Cl. 6; proposed s. 8B",
      "text": "Editorially controlled social-account news, headlines, images, videos, thumbnails, captions and livestreams are the media organisation’s editorial responsibility."
    },
    {
      "sector": "General / other",
      "provision": "Cl. 6; proposed s. 8A(3)",
      "text": "Apply code to domestic or foreign journalists doing journalistic work in Nepal, including for foreign news agencies/media."
    },
    {
      "sector": "General / other",
      "provision": "Cl. 6; proposed s. 8B(2)–(4)",
      "text": "News agencies and publishers bear duties within their editorial role; immediately correct errors, notify recipient outlets, and publish correction if material already disseminated."
    },
    {
      "sector": "General / other",
      "provision": "Cls. 3, 5; proposed ss. 3, 7",
      "text": "Council may establish provincial complaint/monitoring units and inquire on complaint or its own information; annual report through Ministry."
    },
    {
      "sector": "General / other",
      "provision": "Cl. 7; proposed s. 12",
      "text": "Require affected party statement, apology, correction or publication; specify location, format, size and time according to seriousness and impact; correct original online material and channels as needed."
    },
    {
      "sector": "General / other",
      "provision": "Cl. 7; proposed s. 12(2), (5)–(6)",
      "text": "Recommend withdrawal of government benefits for repeat breaches and publish violator list. Public censure for noncompliance; provide notice and reasonable chance to explain and submit evidence."
    },
    {
      "sector": "General / other",
      "provision": "Cl. 8; proposed ss. 12A–B",
      "text": "Publish complaint/action summaries while preserving legally confidential details; permit secure electronic collection, examination, hearings and notices with confirmed receipt."
    }
  ],
  "supplemental": [
    {
      "title": "Council official copy publication",
      "url": "https://www.presscouncilnepal.gov.np/np/2026/12/10/12476/"
    },
    {
      "title": "Council request for text",
      "url": "https://www.presscouncilnepal.gov.np/np/2026/12/09/12470/"
    },
    {
      "title": "State-owned newspaper reports pending",
      "url": "https://www.risingnepaldaily.com/news/89037"
    },
    {
      "title": "Independent December status",
      "url": "https://kathmandupost.com/politics/2026/12/03/president-issues-ordinance-on-tourism-civil-aviation-laws"
    },
    {
      "title": "Special House sitting agenda",
      "url": "https://radionepalonline.com/wp-content/uploads/2026/12/xcf5fx4fifaeo2iq.pdf"
    }
  ]
},

 "NP-NA-JCC7TZJz": {
  "source": "https://na.parliament.gov.np/uploads/attachments/0qbicazidgmddi9n.pdf",
  "scope": "Original, subsequently withdrawn proposal for public social-network platforms, including publicly available AI tools providing social interaction. No express gaming- or companion-specific obligation established.",
  "authority": "Proposed Department of Information Technology, Ministry and NTA",
  "tierNote": "Withdrawn 9 February 2026; no legal force. Licensing model, not size/risk tiers; proposed commencement 31 days after authentication (never occurred). Previously registered platforms would have six months to apply.",
  "points": [
    {
      "sector": "Social media",
      "provision": "Ss. 3–7",
      "text": "Require provider licence, supporting corporate and privacy/security documents, potential security and risk review; two-year licence, renewal application at least 15 days before expiry."
    },
    {
      "sector": "Social media",
      "provision": "Ss. 8–9, 17",
      "text": "Permit cancellation following 15-day representation opportunity, seven-day notice and 35-day ministry appeal; block unlicensed or noncompliant services through NTA. Proposed unlicensed operation fine up to NPR2.5m."
    },
    {
      "sector": "Social media",
      "provision": "S. 12(1)(a)–(c)",
      "text": "Prevent unlawful content using technical or other measures, including serious reputational harm, hatred, incitement and threats to national or communal interests."
    },
    {
      "sector": "Social media",
      "provision": "S. 12(1)(d)–(g)",
      "text": "Safeguard privacy and intellectual property subject to law, continuously provide safety education, offer grievance management and check facts in platform content."
    },
    {
      "sector": "Social media",
      "provision": "S. 12(1)(h)–(j)",
      "text": "Require genuine user identity, conduct financial transactions through banking system, and provide user details to competent authorities for investigation."
    },
    {
      "sector": "Social media",
      "provision": "Ss. 12–13, 35",
      "text": "Proposed provider fine NPR2.5m–10m for licence-condition breaches; remove directed content immediately, with NPR500k–5m per failure, hearing and 35-day court appeal."
    },
    {
      "sector": "Social media",
      "provision": "S. 14",
      "text": "Offshore licensees establish Nepali-speaking local contact; existing licensees without Nepal office would have three months to establish or appoint it."
    },
    {
      "sector": "Social media",
      "provision": "S. 15",
      "text": "Maintain effective complaint mechanism and rapid response team, with round-the-clock grievance and self-regulation officers; notify and publish changes."
    }
  ],
  "supplemental": [
    {
      "title": "Official bill status",
      "url": "https://na.parliament.gov.np/np/bills/JCC7TZJz"
    },
    {
      "title": "National Assembly discussion and decision",
      "url": "https://na.parliament.gov.np/uploads/attachments/n1ofy4u7guleok1p.pdf#page=3"
    }
  ]
},
 "KR-PIPA-2011": {
  "source": "https://www.law.go.kr/LSW/lsInfoR.do?efYd=20260911&lsiSeq=283839",
  "scope": "Cross-sector personal-information controllers, including social, games and AI services with Korean users; not platform-specific age prohibition.",
  "authority": "Personal Information Protection Commission (PIPC)",
  "tierNote": "Under 14: guardian consent where consent required. CPO enhanced governance: >KRW180bn annual revenue AND ≥50,000 sensitive/unique-ID subjects or ≥1m personal-data subjects. Other prescribed institutions. Overseas representative thresholds separate; no general platform risk tiers.",
  "points": [
   {
    "sector": "Social media",
    "provision": "Arts. 22, 22-2",
    "text": "When consent required for under-14s, obtain and verify legal guardian consent; minimal guardian-contact data exception. Child notices clear and understandable. Distinguish optional consent."
   },
   {
    "sector": "Social media",
    "provision": "Arts. 23, 35–37",
    "text": "Separate consent or statutory basis for sensitive data; enable access, correction/deletion and processing suspension subject to statutory exceptions."
   },
   {
    "sector": "Video games",
    "provision": "Art. 24-2",
    "text": "Do not collect Korean resident registration numbers for game events absent specific statutory or permitted exceptional basis; encrypt lawful records and provide non-ID account registration."
   },
   {
    "sector": "Video games",
    "provision": "Art. 34; Decree Arts. 39–40",
    "text": "Notify breach within 72 hours, report qualifying breaches (≥1,000, sensitive/unique IDs or unlawful external access); specified suspected-breach notices also within 72 hours; exceptions apply."
   },
   {
    "sector": "AI companions",
    "provision": "Art. 37-2",
    "text": "For significant fully automated decisions, applicable rights to refusal or explanation, review and meaningful information; statutory exceptions."
   },
   {
    "sector": "General / other",
    "provision": "Arts. 15–18, 21",
    "text": "Lawful basis, purpose limitation and minimum collection; separate disclosures/consent where required; promptly destroy unnecessary data unless retention law applies."
   },
   {
    "sector": "General / other",
    "provision": "Arts. 28-8, 29",
    "text": "Cross-border transfers require a permitted basis and safeguards; implement technical, administrative and physical protection."
   },
   {
    "sector": "General / other",
    "provision": "Arts. 30-3, 31; Decree Art. 32",
    "text": "Management accountability, CPO independence; enhanced-tier appointment/change/removal reports within six months, subject to extension."
   },
   {
    "sector": "General / other",
    "provision": "Art. 31-2; Decree Art. 32-3",
    "text": "Offshore controllers designate local agent if total revenue ≥KRW1tn, daily average ≥1m domestic data subjects or PIPC designation; supervise and train annually."
   },
   {
    "sector": "General / other",
    "provision": "Art. 64-2",
    "text": "Specified breaches up to 3% turnover; up to 10% for qualifying repeat, ≥10m impacted or disobeyed order cases. Exclude unrelated turnover; applicable conditions and transitions."
   }
  ],
  "supplemental": [
   {
    "title": "Original enacted version",
    "url": "https://www.law.go.kr/LSW/lsInfoR.do?efYd=20110930&lsiSeq=111327"
   },
   {
    "title": "Current implementing decree No. 36804",
    "url": "https://www.law.go.kr/LSW/lsInfoR.do?efYd=20261110&lsiSeq=291731"
   },
   {
    "title": "Child-protection Article 22-2",
    "url": "https://www.law.go.kr/LSW/lsLinkCommonInfo.do?ancYnChk=&chrClsCd=010202&lsJoLnkSeq=1029334873"
   }
  ]
 },
 "KR-ECOMMERCE-21312-2026": {
  "source": "https://www.law.go.kr/LSW/lsInfoR.do?efYd=20260721&lsiSeq=282793",
  "scope": "Online commercial sellers, mail-order sellers and intermediaries; social commerce or game purchases when functions fall in scope.",
  "authority": "Korea Fair Trade Commission (KFTC)",
  "tierNote": "Functional categories, not general platform risk tiers. Domestic representative obligations deferred through 20 January 2027: ≥KRW1tn total revenue, ≥1m monthly domestic consumers (last three months of preceding year), or qualifying material consumer-harm investigation order.",
  "points": [
   {
    "sector": "Social media",
    "provision": "Arts. 20, 20-2–4",
    "text": "Intermediaries identify seller status, disclose seller details, address disputes and may bear joint liability; specified duties for consumer-to-consumer transactions."
   },
   {
    "sector": "Video games",
    "provision": "Art. 21(1)",
    "text": "Prohibit deceptive or misleading information and practices influencing purchase decisions or obstructing cancellation, including materially misleading chance-based item information."
   },
   {
    "sector": "Video games",
    "provision": "Arts. 13–18",
    "text": "Provide material price, terms, cancellation and refund information and fulfil withdrawal/refund duties; digital content exceptions depend on prescribed safeguards."
   },
   {
    "sector": "Video games",
    "provision": "Art. 21-2",
    "text": "Prohibit specified online-interface dark patterns: hidden total mandatory price, preselected additional purchases, misleading choice presentation, unjustified cancellation obstacles and repeated requests to change choice. Exception if users can suppress repeat requests for at least seven days."
   },
   {
    "sector": "General / other",
    "provision": "Art. 21-4; Decree Art. 27-3",
    "text": "If publishing consumer reviews, disclose duration, ratings/removal criteria and appeal procedures in the prescribed accessible screen."
   },
   {
    "sector": "General / other",
    "provision": "Art. 20-5; future Decree Art. 25-4",
    "text": "From 21 January 2027, qualifying offshore traders/intermediaries designate local representatives in writing, submit details to KFTC, disclose on first screen and perform prescribed redress/regulatory cooperation."
   },
   {
    "sector": "General / other",
    "provision": "Arts. 32, 34",
    "text": "KFTC may issue corrective/relief/publication orders; qualifying suspension alternatives include penalties based on relevant revenue, up to KRW50m when unquantifiable."
   }
  ],
  "supplemental": [
   {
    "title": "Current consolidated decree No. 36900, effective 1 Dec 2026",
    "url": "https://www.law.go.kr/LSW/lsInfoR.do?efYd=20261201&lsiSeq=292285"
   },
   {
    "title": "Original Act 6687",
   "url": "https://www.law.go.kr/LSW/lsInfoR.do?efYd=20020701&lsiSeq=47581"
  },
  {
   "title": "Future domestic representative rules effective 21 Jan 2027",
   "url": "https://www.law.go.kr/LSW/lsInfoR.do?efYd=20270121&lsiSeq=288143"
  },
  {
   "title": "KFTC original clarification on game odds and deceptive practice",
    "url": "https://www.korea.kr/news/policyNewsView.do?newsId=148924372"
   }
  ]
 },
 "KR-KFTC-GAME-TERMS-2024": {
  "source": "https://www.korea.kr/briefing/policyBriefingView.do?newsId=156617123",
  "scope": "Model online/mobile game consumer contracts; separately applicable statutory rules continue.",
  "authority": "KFTC",
  "tierNote": "Model terms revised following consumer-protection policy; not a universal age or risk tier.",
  "points": [
   {
    "sector": "Video games",
    "provision": "Revision · probability-based items",
    "text": "Specify disclosure of item types and supply probabilities in line with Game Industry Promotion Act; distinguish statutory duty from voluntary model terms."
   },
   {
    "sector": "Video games",
    "provision": "Revision · game service closure",
    "text": "Maintain a dedicated paid-item refund contact channel for at least 30 days after service closure; facilitate already existing refund entitlement for unused/unexpired paid items."
   }
  ],
  "supplemental": [
   {
    "title": "Statutory loot-box disclosure implementation",
    "url": "https://www.korea.kr/news/policyNewsView.do?newsId=148927317"
   }
  ]
 },
 "KR-PIPC-DARK-PATTERNS-2026": {
  "source": "https://pipc.go.kr/np/cop/bbs/selectBoardArticle.do?bbsId=BS061&mCode=C010010000&nttId=12758",
  "scope": "Privacy interface design for data controllers operating websites and apps; draft illustrative examples generalized from inspections. Not a new game-specific monetisation prohibition.",
  "authority": "PIPC",
  "tierNote": "Four categories, ten subtypes: information distortion, choice manipulation, psychological pressure, and obstruction of rights. Illustrative guidance on existing PIPA; application depends on facts.",
  "points": [
   {
    "sector": "Social media",
    "provision": "Draft pp. 10–11 · 1–3",
    "text": "Avoid unclear consent notices, hidden optional clauses in agree-all, and treating general service use or social login as consent to optional processing."
   },
   {
    "sector": "Social media",
    "provision": "Draft pp. 10–11 · 4–6",
    "text": "Keep optional consent separate and visibly distinguish choices; do not preselect agreement or make withdrawal harder than consent."
   },
   {
    "sector": "Social media",
    "provision": "Draft pp. 10–11 · 8–10",
    "text": "Avoid inappropriate privacy defaults, hidden controls, repeated consent prompts and barriers to account deletion including social-login cancellation."
   },
   {
    "sector": "Video games",
    "provision": "Draft pp. 10–11 · 7–10",
    "text": "Game account and app interfaces are potential cross-sector use cases; avoid forcing optional fields, obstructing refusal or deletion. No separate paid-item or loot-box rule in this draft."
   },
   {
    "sector": "General / other",
    "provision": "Draft pp. 5–9 · PIPA Arts. 15, 16, 22",
    "text": "Casebook references lawful processing, minimal collection and clear separate consent; contractual necessity can justify processing without consent. Illustrations do not require consent for every data use."
   }
  ],
  "supplemental": [
   {
    "title": "Actual public 50-page draft (native text; opening graphic pages need OCR review)",
    "url": "https://pipc.go.kr/np/cmm/fms/FileDown.do?atchFileId=FILE_000000000561870&fileSn=0&fileExtsn=pdf&cnvCnt="
   }
  ]
 },
 "KR-PIPC-CHILD-PLAN-2026": {
  "source": "https://pipc.go.kr/np/cmm/fms/FileDown.do?atchFileId=FILE_000000000561872&fileSn=2&fileExtsn=pdf&cnvCnt=",
  "scope": "Regulator roadmap exploring privacy protections across digital services. Priority examination of large, child-heavy services with public/recommendation functions explicitly includes SNS, video platforms and games.",
  "authority": "PIPC",
  "tierNote": "Proposed tiers: under 14 vs 14 to under 19. Private defaults for both; younger users face stricter restrictions on changes and optional collection/sharing. Exact coverage thresholds and statutory language remain to be developed.",
  "points": [
   {
    "sector": "Social media",
    "provision": "Roadmap pp. 7–8",
    "text": "Age assurance proportionate to service risks, minimum necessary data and restricted secondary use; separate age-verification obligations would be defined by relevant laws."
   },
   {
    "sector": "Social media",
    "provision": "Roadmap p. 8",
    "text": "Private defaults, optional collection and sharing off; strict change limits below 14; youth 14–18 informed choices. Child-friendly notices and visual explanations."
   },
   {
    "sector": "Video games",
    "provision": "Roadmap p. 8",
    "text": "High-child-use large services with public/recommendation features, including games, are a priority for design review; no blanket game age ban or loot-box restriction proposed here."
   },
   {
    "sector": "General / other",
    "provision": "Roadmap pp. 8–9",
    "text": "Extend guardian consent to under-14 contractual-basis processing; allow defined adult carers/relatives or institutions to act where guardian unavailable. Proposed change to current PIPA."
   },
   {
    "sector": "General / other",
    "provision": "Roadmap pp. 9–11",
    "text": "Codify child-specific privacy principle and deletion right for self-authored personal-data posts made before age 19; statutory basis for Eraser service."
   },
   {
    "sector": "General / other",
    "provision": "Roadmap pp. 10–11",
    "text": "Pilot support for third-party reshares/parental sharenting; guardians consider child best interests and age/maturity. No universal mandatory third-party removal established. Re-notify on reaching age 14."
   },
   {
    "sector": "General / other",
    "provision": "Roadmap p. 11",
    "text": "2027 stakeholder discussions/age-assurance guidance and expanded Eraser pilot; third-party deletion legal basis planned first half 2027 after consensus. Formal filing/consultation not verified."
   }
  ],
  "supplemental": [
   {
    "title": "Official dated release",
    "url": "https://pipc.go.kr/np/cop/bbs/selectBoardArticle.do?bbsId=BS074&mCode=C020010000&nttId=12760"
   }
  ]
 },
"CA-C22-2026": {
  "source": "https://www.parl.ca/DocumentViewer/en/45-1/bill/C-22/royal-assent",
  "authority": "Public Safety Minister, authorized officers, courts and Intelligence Commissioner",
  "scope": "Electronic services offered to people in Canada or businesses operating wholly/partly in Canada; social-media, game and AI services potentially in scope by functionality. Part 1 applies distinct procedural authorities.",
  "tierNote": "Core-provider classes require schedule designation by regulation; enacted schedule contains no listed classes. Other electronic service providers may receive individual approved orders. No automatic core classification or universal metadata-retention requirement.",
  "points": [
   {
    "sector": "Social media",
    "provision": "Part 2 Act ss.2, 5(1), 7",
    "text": "Canadian-facing social platforms may receive approved ministerial orders; no automatic core designation or blanket social-media activity retention."
   },
   {
    "sector": "Video games",
    "provision": "Part 2 Act ss.2, 7, 48",
    "text": "Gaming services with covered electronic features may qualify; no specific gaming safety, monetisation or age-gating duty."
   },
   {
    "sector": "General / other",
    "provision": "Part 1 cls.5–7",
    "text": "Telecom confirmation-of-service demands and judicial subscriber-information orders; judicial authorization permits specified requests to foreign providers, not automatic compulsory overseas disclosure."
   },
   {
    "sector": "General / other",
    "provision": "Part 1 cl.10",
    "text": "Production-order review application before disclosure is due and within ten business days of receipt; give prior notice to named officer."
   },
   {
    "sector": "General / other",
    "provision": "Part 2 Act s.5",
    "text": "Core-provider capability and retention regulations may prescribe essential metadata for up to six months; exclude communications content, web-browsing history and social-media activities. No access authority itself created."
   },
   {
    "sector": "General / other",
    "provision": "Part 2 Act ss.7–12",
    "text": "Individual necessary/proportionate ministerial orders valid up to two years, Intelligence Commissioner approval required; prior representations and compliance subject to systemic-vulnerability exception."
   },
   {
    "sector": "General / other",
    "provision": "Part 2 Act ss.2(4), 5(5), 7(5)",
    "text": "No compelled decryption unless provider supplied encryption and holds necessary information; no duty to introduce or prevent remediation of systemic vulnerabilities."
   },
   {
    "sector": "General / other",
    "provision": "Part 2 Act ss.13–14, 23–25",
    "text": "Provide reasonable assistance for authorized capability testing without granting personal-information access; confidentiality, internal audits and compliance orders subject to statutory conditions."
   },
   {
    "sector": "General / other",
    "provision": "Part 2 Act s.29",
    "text": "Specified violations may attract up to CAD250,000 per violation for a non-individual, with daily continuing violations and due-diligence defence; statutory ceiling, not an enforcement case."
   }
  ],
  "supplemental": [
   {
    "title": "Official bill status and assent",
    "url": "https://www.parl.ca/legisinfo/en/bill/45-1/c-22"
   },
   {
    "title": "Senate Journals: House amendment response",
    "url": "https://sencanada.ca/en/content/sen/chamber/451/journals/114jr_2026-12-14-e"
   }
  ]
 },
"CA-S252-2026": {
  "source": "https://www.parl.ca/DocumentViewer/en/45-1/bill/S-252/first-reading",
  "scope": "Commercial production/distribution/advertising of defined pornographic material and website operators; not all online platforms or games.",
  "authority": "Proposed Criminal Code offences · courts; Governor in Council regulations",
  "tierNote": "Function-specific offences and proposed website duties, not a general platform risk-tier law or general user age-verification mandate.",
  "points": [
   {
    "sector": "General / other",
    "provision": "Proposed s.172.12(1), (7)",
    "text": "Commercial producers must first establish age 18+ and express consent of every depicted person. A mistaken-age defence requires documented examination of specified identification and reasonable belief in authenticity."
   },
   {
    "sector": "General / other",
    "provision": "Proposed s.172.12(2), (6)",
    "text": "Commercial distributors/advertisers must obtain written confirmation from the maker of age at creation, express consent and absence of subsequent written withdrawal. Corporations presumed commercial unless rebutted."
   },
   {
    "sector": "General / other",
    "provision": "Proposed s.172.12(3), (9)",
    "text": "Website operator commits an offence for knowingly failing to remove material on written request by a depicted person or maker. Republishing requires written agreement of maker and all depicted persons. No fixed removal time stated."
   },
   {
    "sector": "General / other",
    "provision": "Proposed s.172.12(4)",
    "text": "Commercial sites must remove pre-commencement material where they know or reasonably ought to know confirmation was not obtained, unless reasonable excuse."
   },
   {
    "sector": "General / other",
    "provision": "Proposed s.172.12(5), (8), (10)",
    "text": "Proposed fines up to CAD500,000 on indictment and CAD100,000 on summary conviction; aggravation for child or non-consenting person. Public-good defence subject to conditions. Statutory maxima, not actual enforcement."
   },
   {
    "sector": "General / other",
    "provision": "Cls. 3–4, 9; proposed s.172.13",
    "text": "Extends judicial forfeiture/deletion, internet removal orders and reasonable removal-cost restitution; court orders depend on prescribed findings and procedural protections."
   },
   {
    "sector": "General / other",
    "provision": "Proposed s.172.14; cl.10",
    "text": "Regulations may specify age/consent evidence, records, retention and written takedown requests. Coordination with Bill C-16; exact legal effect requires enacted text."
   }
  ],
  "supplemental": [
   {
    "title": "Current official bill status",
    "url": "https://www.parl.ca/legisinfo/en/bill/45-1/s-252"
   },
   {
    "title": "Second-reading debate",
    "url": "https://sencanada.ca/en/content/sen/chamber/451/debates/110db_2026-12-03-e"
   }
  ]
 },
"IN-NCPCR-DRAFT-2026": {
  "source": "https://ncpcr.gov.in/public/viewPdf/17975890186b25081ac891f_draft-guidelines-social-media-gaming.pdf",
  "scope": "Proposed India-facing social media, games, messaging, AI and education services accessed by children; primary-function definition §1.4(i) limits ancillary-feature coverage.",
  "authority": "National Commission for Protection of Child Rights",
  "tierNote": "Below 13 where offered: verifiable parental consent/control. A: 13–15 stricter defaults; B: 16–17 limited adjustments with parental approval. Core safeguards fixed. Third provider tier referenced but §1.3(5) absent; thresholds unverified.",
  "points": [
   {
    "sector": "Social media",
    "provision": "§§2.1, 3.2–3.3",
    "text": "Multi-signal age checks; stronger verification/estimation for adult access/age changes. Uncertain child accounts Category A. Private defaults, restricted discoverability and stripped location data."
   },
   {
    "sector": "Social media",
    "provision": "§§2.1, 3.4–3.5",
    "text": "Restrict unknown adult contact, detect grooming, classify harmful content; algorithmic feeds/recommendations and autoplay off by default. Recommender testing ≥14 days annually/after significant changes."
   },
   {
    "sector": "Social media",
    "provision": "§3.7(1–6)",
    "text": "No tracking or targeted child ads under DPDP rules; contextual ads only, excluding gambling, money games and other restricted categories."
   },
   {
    "sector": "Video games",
    "provision": "§3.6(5)",
    "text": "Switch off pressure mechanics: reward streaks, daily login rewards, waiting timers, purchase prompts, countdowns, limited-time offers."
   },
   {
    "sector": "Video games",
    "provision": "§§2.1, 3.7(7–10)",
    "text": "Purchases off for A; B off by default, adjustable with parent-set monthly limit. Show INR price alongside virtual currency; disclose every paid random item outcome and exact odds; these should not be offered below 16. No simulated gambling or prohibited money games."
   },
   {
    "sector": "Video games",
    "provision": "§3.7(11–13)",
    "text": "No money/gifts/tips or monetised child livestream gifts. Spending complaints: acknowledge within 24 hours, decide within seven days; external payments covered."
   },
   {
    "sector": "AI companions",
    "provision": "§§2.1, 3.5(7–8)",
    "text": "Chatbots/companions off for A; B age-appropriate guardrails. Disclose AI; no romantic, sexual or self-harm-encouraging interactions; pre-test, label synthetic content, offer help."
   },
   {
    "sector": "General / other",
    "provision": "§§3.8, 3.11",
    "text": "Proactive exploitation-material detection/removal/reporting; reporting within two steps, 24/7 urgent-response specialists, human decisions and appeals."
   },
   {
    "sector": "General / other",
    "provision": "§§3.1, 3.12–13",
    "text": "Parental controls; impact assessments before significant changes and annually; child-safety policy and public report by 15 February."
   },
   {
    "sector": "General / other",
    "provision": "§§5.1–5.2",
    "text": "From final issue: urgent safeguards/gap assessment within three months; first recommender/impact tests within six months. Annual NCPCR submission within three months of financial year end."
   }
  ],
  "supplemental": [
   {
    "title": "Official dated guidelines list",
    "url": "https://www.ncpcr.gov.in/public/guidelines"
   },
   {
    "title": "Consultation notice and deadline",
    "url": "https://www.ncpcr.gov.in/suggestion/"
   },
   {
    "title": "Ministerial reply to Rajya Sabha Q472",
    "url": "https://sansad.in/getFile/annex/272/AU472_HljUyO.pdf?source=pqars"
   }
  ]
 },
 'BR-ECA-2025': {
  source:'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15211.htm',
  scope:'Digital products and services directed at or likely accessed by children and adolescents; specific duties vary by product.',
  authority:'ANPD', tierNote:'Product and child-access scope, not a formal risk tier system.',
  points:[
   p(S,'Art. 24','Link covered children’s and adolescents’ accounts to a guardian until the adolescent turns 16, per ANPD’s December 2026 guidance.'),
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
  scope:'Internet and online information services including social networks and G1–G4 online gaming services. Original decree effective 25 December 2024; Decree 116 administrative amendments effective 8 April 2026 (separate profile).',
  authority:'Government of Vietnam / competent regulators',
  tierNote:'Games are categorised G1–G4 by service model; G1-specific licence and time requirements must not be generalised to every product. Under-16 account supervision and under-18 playtime limits are differentiated age requirements.',
  points:[
   p(S,'Decree 147 · account rules','For users under 16, a parent or guardian registers using their own details and supervises the child’s social media use. This is not the separate proposed under-16 posting ban.'),
   p(S,'Art. 31, as amended by Decree 116 Art. 20','Large notified networks apply for licence within 60 days; ministry processes valid applications in 22 days and issues linked licence icon for network/app description.'),
   p(G,'Art. 39','G1 providers verify user accounts and manage under-18 playtime: no more than 60 minutes per game per day and 180 minutes across that enterprise’s games per day.'),
   p(G,'Art. 39; Decree account rules','Collect accurate player name, birth date and Vietnamese mobile number; a parent or guardian registers and supervises under-16 players.'),
   p(G,'Decree · player data','Retain player information during service and six months after cessation; enable choices over promotional use or disclosure and connect prescribed verification systems when ordered.'),
   p(G,'Art. 57','Create virtual items, units and reward points consistent with game approval/notification filings. Restrict transfer, trade between players, or conversion into money or externally valuable items.'),
   p(G,'Art. 39','Display required rating and playtime health warnings and implement applicable game/forum moderation and records.'),
   p(G,'Arts. 43, 46, 52, amended Decree 116 Arts. 21–23','G1 and G2–G4 release approvals linked to publication authorisation term, capped five years; specified amendment grounds. G2–G4 valid-file processing 10 days.'),
  ],supplemental:[
   {title:'Official summary: virtual items, accounts and data',url:'https://xaydungchinhsach.chinhphu.vn/nghi-dinh-147-2024-nd-cp-khong-mua-ban-vat-pham-ao-giua-nhung-nguoi-choi-tro-choi-dien-tu-voi-nhau-119241113161443995.htm'},
   {title:'Subsequent Decree 116/2026 administrative amendments (verified)',url:'https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-116-2026-nd-cp-469315.htm'}
  ]},

 'KR-GAME-7941-2006':{
  source:'https://www.law.go.kr/LSW/lsInfoP.do?lsId=010196',
  scope:'Game makers, publishers and service providers; chance-based item rules apply to covered online games, with decree exceptions.',
  authority:'Ministry of Culture, Sports and Tourism / Game Rating and Administration Committee',tierNote:'Ratings: all ages, 12+, 15+, adults only (youth excluded); specified game venues use all-ages/adults-only. Activity-specific duties, not fixed provider risk tiers. Probability disclosure, not blanket loot-box ban. Act 22085 starts April 2027 separately.',
  points:[
   p(G,'Art. 12-3(1)','Covered public online game services verify real name, age and identity on registration; obtain guardian consent for youth, and allow youth/guardian requested use and time limits. Display overuse warnings and elapsed gameplay time.'),
   p(G,'Art. 12-3(1),(4)–(7)','Tell youths/guardians game features, rating, paid policy, time and payment history. Supply prevention reports on MCST request absent special reason; report corrective results within ten days.'),
   p(G,'Art. 21(1)–(2),(5)–(8)','Obtain content classification before production/distribution subject to statutory exceptions; report covered changes in advance or within 24 hours, subject to exceptions.'),
   p(G,'Art. 33(1)','Display producer or publisher business name, game rating and content information on distributed games.'),
   p(G,'Art. 33(2)','Disclose chance-based item types and supply probabilities for each type in the game, its website and relevant advertising/promotional material.'),
   p(G,'Enforcement Decree Art. 19-2, App. 3-2','Display limited quantity/period and other notified material information. Exceptions: specified arcade/nonclassified games and where every maker/publisher/provider is a qualifying ICT SME with average annual sales ≤KRW100m over three years.'),
   p(G,'Art. 38(9)–(11)','GRAC can request correction; MCST may recommend then order correction. Recipients must complete and report within seven days; prior opportunity to comment subject to exceptions.'),
   p(G,'Art. 33-2','Compensate harm from omitted/false odds unless provider proves absence of intent or negligence; deliberate breach may incur up to triple recognised loss. Applies to breaches after 1 August 2025.'),
   p(G,'Art. 31-2','Qualifying offshore distributors/providers without a Korean place of business appoint a domestic representative and include prescribed information in terms.'),
   p(G,'Art. 33(3)–(4)','Attach game-operating information devices when prescribed and follow decree display methods and scope.'),
  ],supplemental:[
   {title:'Art. 33 official provision',url:'https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1025570491'},
   {title:'Enforcement Decree Art. 19-2',url:'https://www.law.go.kr/LSW/lsLinkCommonInfo.do?lspttninfSeq=56614'},
   {title:'2024 disclosure amendment',url:'https://www.law.go.kr/LSW/lsInfoR.do?efYd=20240322&lsiSeq=248887'},
   {title:'2025 civil damages amendment',url:'https://www.law.go.kr/LSW/lsInfoR.do?efYd=20250801&lsiSeq=268737'},
   {title:'GRAC official launch of redress centre',url:'https://item.grac.or.kr/notice/952D5053A4FF11F1884EF220EFB54FAE'},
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
  ],supplemental:[{title:'Implementing rules',url:'https://elibrary.judiciary.gov.ph//thebookshelf//showdocs/2/97582'},{title:'Government-hosted alternative enacted text',url:'https://unifast.gov.ph/assets/pdf/gad/RA-11930.pdf'}]},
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
 'AE-CR-106-2026':{
  source:'https://uaelegislation.gov.ae/en/legislations/4506',
  scope:'Cabinet resolution on children’s social-media access, effective 30 June 2026; twelve-month regularization under Article 8 (derived 30 June 2027).',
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

 'MY-GAMING-SUBCODE-2026':{
  source:'https://contentforum.my/wp-content/uploads/2026/09/PC-Paper-Draft-Gaming-Subcode.pdf',
  scope:'Draft CMCF industry sub-code for games and linked services accessible in Malaysia; consultation 9 September–24 October 2026 closed. Feedback report published, final registration not established. Voluntary code would take effect only on MCMC registration under CMA s95(2).',
  authority:'Content Forum (CMCF) / MCMC',
  tierNote:'Proposed feature-based risk, control and operator-scale approach. Under 13: stricter defaults; 13–17: limited relaxation of lower-risk settings. Unknown age gets child defaults. Financial thresholds and transition remain open.',
  points:[
   p(G,'Draft Parts 2–3; B.2','Require stronger age assurance than self-declaration for serious-risk features, permit suitable platform age signals; display ratings and connected feature risks before access.'),
   p(G,'Draft Part 3; B.3','Default-disable stranger voice/messaging, paid random rewards, public profiles, high-risk features and external chat links for children; higher-risk settings require verified guardian consent, including supervised esports.'),
   p(G,'Draft Part 5; B.4','Disclose real-money cost, recurrence, expiry and gameplay impact before purchase; make virtual-currency conversion understandable. Ringgit display and per-purchase consent remain consultation questions.'),
   p(G,'Draft Part 5, cl. 2','Disclose loot boxes/gacha, odds, consideration and effect on progression or trading; avoid exploiting children’s vulnerability; allow guardians to disable or limit paid chance mechanisms.'),
   p(G,'Draft Part 5; B.4','Default periodic child spending cap; increases require verified guardian consent. Avoid deceptive urgency, social pressure, hidden recurrence and misleading conversion.'),
   p(G,'Draft Parts 5–6','Address external item value, fraud and trading harms; disclose advertising, sponsored creator content and rewarded ads; restrict child-targeted personalised advertising using in-service data.'),
   p(G,'Draft Part 7','Offer accessible in-game contact controls, reporting and proportionate moderation, evidence preservation and escalation. Responsibility for separate communities follows technical/contractual control.'),
   p(G,'Draft Parts 2, 9, 14; B.7','Assess child risks annually and within 30 days of material changes; services enabling user interaction designate a safety contact proportionately; triage serious reports within 24 hours.'),
   p(G,'Consultation report, sections 8–9','Review findings identify age-assurance alternatives, adolescent settings, paid rewards, reseller duties and targets for moderation as unresolved. Finalisation and submission for registration are next steps.'),
  ],supplemental:[{title:'Closed consultation and current status',url:'https://contentforum.my/content-code/'},{title:'Public consultation report',url:'https://contentforum.my/wp-content/uploads/2026/11/Public-Consultation-Report-for-Proposed-Gaming-Subcode.pdf'}]},
 'ID-REVIEW-GAME-2-2024':{
  source:'https://jdih.komdigi.go.id/produk_hukum/view/id/890/t/peraturan%20menteri%20komunikasi%20dan%20informatika%20nomor%202%20tahun%202024',
  scope:'Kominfo Regulation 2/2024 on Indonesian game classification, as issued. Effective on promulgation 24 January 2024; transition anniversary 24 January 2026, subsequent changes/extensions not yet certified.',
  authority:'Ministry of Communications and Digital Affairs (Komdigi)',
  tierNote:'3+, 7+, 13+, 15+, 18+ age classes; 3/7 require parental accompaniment, 13/15 guidance. Pornographic and specified real-value wagering/cash-out games cannot be classified.',
  points:[
   p(G,'Arts. 4–6','Register publishers as private electronic-system providers via risk-based OSS; self-classify titles online before advertising or marketing in Indonesia.'),
   p(G,'Art. 6','Provide publisher contacts, distribution, game version, content/play samples, download link and monetisation information; include available payment, advertising and communication features.'),
   p(G,'Art. 7','Market after the ministry issues the classification; show ratings on descriptions, packaging and adverts; align marketing and include parental notices for relevant tiers.'),
   p(G,'Arts. 7(3), 8(5)','Reclassify upon specified information or content-category changes; specified updates require reclassification at least annually.'),
   p(G,'Arts. 9–10','3+ and 7+ titles exclude violence, prohibited gambling content and online conversations; apply age-specific language, blood and other content restrictions.'),
   p(G,'Arts. 11–12','13+ and 15+ titles may include limited animated violence and online chat only with filtering of profanity and sexual terms; no simulated gambling.'),
   p(G,'Arts. 13–14','18+ may permit chance-based play without covered payment instruments. Pure-chance/wagering with legal tender, foreign currency, e-money or convertible digital assets plus cash-out is unclassifiable; not a universal loot-box ban.'),
   p(G,'Arts. 16–19','Self-ratings undergo conformity checks; comply with supervision, correction and applicable sanctions, including warning, game suspension or blocking.'),
   p(G,'Arts. 22–24','Previously classified and overseas-rated titles marketed in Indonesia must meet the new classification within two years; supersedes Regulation 11/2016.'),
  ],supplemental:[{title:'Official regulation record',url:'https://peraturan.bpk.go.id/Details/282034/permenkominfo-no-2-tahun-2024'}]},
 'MX-IEPS-5772359':{
  source:'https://sidof.segob.gob.mx/notas/docFuente/5772359',
  scope:'IEPS reform published 7 November 2025; fiscal relief published 31 December 2025. Both operate from 1 January 2026. Tax and conditional credit, not a repeal or universal game-spending tax.',
  authority:'Secretaría de Hacienda y Crédito Público / SAT',
  tierNote:'8% statutory rate for specifically covered violent, extreme or adult games unsuitable for under-18s; conditional 100% credit for eligible physical sellers and digital providers if tax is not passed to the purchaser.',
  points:[
   p(G,'IEPS Art. 2(I)(K), (II)(D)','Statutory 8% applies to qualifying physical retail sales and digital access/download services in Mexico, including eligible foreign providers without Mexican establishment.'),
   p(G,'IEPS Art. 2(II)(D)','Qualifying paid additional content may be covered where base access is free; assess taxable content and charges rather than applying the rate to all virtual purchases.'),
   p(G,'IEPS Arts. 5-A BIS, 20-A','Where intermediary marketplaces collect price and IEPS on behalf of qualifying providers, the law provides for withholding/remittance and associated formal duties, subject to the relief below.'),
   p(G,'Relief decree Art. 1','Eligible taxpayers may credit 100% of the specified IEPS against tax due only if no part of that tax is charged to buyers; the credit creates no refund or offset entitlement.'),
   p(G,'Relief decree Art. 2','Covered physical sellers are excused specified formal IEPS duties; relief for digital services covers Arts. 5-A BIS and 20-A, avoiding the corresponding temporary service blocking mechanism. VAT duties remain separate.'),
   p(G,'Relief decree Arts. 3–5','No separate Code Art. 25 notice for users of the credit; the relief is not accumulated as income for income-tax purposes, and SAT may issue implementation rules.'),
  ],supplemental:[{title:'Conditional fiscal credit · official decree',url:'https://sidof.segob.gob.mx/notas/getNewsletter/31-12-2025/Matutina/324947#page=8'}]},
 'JP-REVIEW-ACT75-2017':{
  source:'https://laws.e-gov.go.jp/law/420AC1000000079?occasion_date=20260330',
  scope:'Youth Internet Environment Act, 2008 Act 79 as amended by 2017 Act 75; amended provisions commenced 1 February 2018. Government explanations of existing law in 2026.',
  authority:'MIC / relevant ministries / Children and Families Agency',
  tierNote:'Under 18. Differentiates mobile internet providers, contract intermediaries and related device sellers; filtering and device duties subject to guardian choice and prescribed exceptions, not a blanket obligation on every social network or game.',
  points:[
   p(O,'Art. 13','For new qualifying mobile connection contracts and covered changes/renewals involving contracting party or device, establish whether the contracting person or actual device user is under 18.'),
   p(O,'Art. 14','Explain risk of harmful online information and the necessity and content of filtering service and device activation to the minor or guardian.'),
   p(O,'Art. 15','Provide covered mobile internet services to minors on the condition that harmful-information filtering is used, unless a guardian opts out.'),
   p(O,'Art. 16','Enable filtering on covered mobile devices supplied with the connection contract, except when the guardian declines or a statutory exception applies.'),
   p(O,'Art. 17','Internet access providers supply filtering software or services on request, subject to prescribed low-impact exceptions.'),
  ],supplemental:[{title:'CFA April 2026 legal review and provision summary',url:'https://www.cfa.go.jp/assets/contents/node/basic_page/field_ref_resources/a9a4ecda-ab2c-4b19-909e-40db87635512/d15b2861/20260428_councils_internet-kaigi_a9a4ecda_05.pdf#page=7'},{title:'Government explanation',url:'https://www.cfa.go.jp/assets/contents/node/basic_page/field_ref_resources/f71e3886-64d9-4781-9d3a-0d2f07332b82/f97ebf02/policies_youth_kankyou_internet_torikumi_hourei_doc_04.pdf#page=22'}]},
 'BR-DEC-12880-2026':{
  source:'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/d12880.htm',
  scope:'Decree 12.880 implements ECA Digital Law 15.211/2025; published and effective 18 March 2026. Distinguish binding decree from ANPD implementation standards and phased age-assurance guidance.',
  authority:'ANPD / Ministry of Justice and Public Security',
  tierNote:'Age-appropriate, risk-proportionate safeguards for child-directed or likely accessed services; different duties for games, social networks, app stores, device OS, and conversational AI. Under 18 protections, age signal and risk rather than one size tier.',
  points:[
   p(S,'Arts. 9–10, 14','Prevent problematic use through design; avoid hidden stopping points, unsolicited autoplay, engagement inducements and excess notifications. Provide safety defaults and parental controls where unsuitable content is available.'),
   p(S,'Art. 19','Social platforms offering prohibited content/products must offer a child-safe version or effective age verification; default safe version for logged-out users; self-declaration insufficient.'),
   p(G,'Art. 12','Age classification for games/apps includes interaction, loot boxes, excessive use, microtransactions, manipulation and health/safety risks; clearly display ratings and Portuguese terms.'),
   p(G,'Art. 23','Verify age to prevent minors accessing loot boxes; age verification waived for versions without loot boxes or those that completely block access by default. Distinct from a universal ban for adults.'),
   p(A,'Arts. 11, 16(4), 17','Conversational AI must disclose artificial nature, prevent behavioural manipulation, assess algorithmic risks and protect development. Sexually explicit automated interactions treated as pornographic content.'),
   p(O,'Arts. 18, 21','Verify age for prohibited products at registration or purchase; app stores/OS prevent access to unauthorised lotteries and betting apps without age checks.'),
   p(O,'Arts. 24–27','Use reliable, risk-proportionate age assurance; minimise and purpose-limit data; allow age challenges/corrections; no repurposing for profiling, delete captured identity-document data once age confirmed.'),
   p(O,'Arts. 25–26','App stores/OS provide free privacy-preserving age signals and guardian authorisation for child downloads; covered services receive signals, apply the more protective result where inconsistent, remain responsible for effectiveness.'),
   p(O,'Art. 47','Assess safety/health impacts, likelihood and severity of identified risks, mitigate them and monitor effectiveness; publish accessible summary.'),
   p(O,'Arts. 49–50','ANPD sets age-assurance phases. Specified child-targeted internet-connected equipment packaging must carry parental supervision warning within 30 days, subject to exceptions and subsequent regulation.'),
  ],supplemental:[{title:'ANPD implementation and guidance',url:'https://www.gov.br/anpd/pt-br/assuntos/eca-digital/'},{title:'Official Senate alternative text',url:'https://legis.senado.gov.br/norma/42908005/publicacao/42908281'}]},
 'US-CA-SB243-2025':{
  source:'https://leginfo.legislature.ca.gov/faces/billNavClient.xhtml?bill_id=202520260SB243',
  scope:'California Chapter 677 (SB243), approved 13 October 2025, effective 1 January 2026. Original s22602 minor duties are removed by SB1119 from general 1 January 2027 commencement; core new child duties operate 1 July 2027. Distinguish the transition dates.',
  authority:'California courts / Office of Suicide Prevention',
  tierNote:'Adults: deception notice and crisis-safety protocol. Known minors: additional disclosures, break reminders and sexual-content safeguards under original text. Narrow game-only bot exclusion, not all gaming companions.',
  points:[
   p(G,'BPC s22601(b)(2)(B)','Excluded: game-feature bots limited to that game’s topics that cannot discuss mental health, self-harm or sexually explicit conduct; unrestricted relational game bots may remain covered.'),
   p(A,'BPC s22602(a)','When a reasonable user might mistake the chatbot for a human, clearly disclose its artificial nature.'),
   p(A,'BPC s22602(b)','Require a protocol before enabling companion interactions to prevent content promoting self-harm; direct affected users to crisis services and publish the protocol on the operator website.'),
   p(A,'Original s22602(c)','For known minors, disclose AI identity and give default break and AI-identity notices at least every three hours of continuous interaction; take reasonable steps against explicit sexual images or direct encouragement of sexual conduct.'),
   p(A,'BPC s22603','From 1 July 2027, report annually referral frequency and relevant safety protocols to the Office of Suicide Prevention; omit user identifiers and use evidence-based measurement.'),
   p(A,'BPC ss22604–22605','Disclose potential unsuitability for some minors. Injured persons may seek injunction, greater of actual damages or $1,000 per violation, fees and costs.'),
  ],supplemental:[{title:'2026 amendment and replacement child safeguards',url:'https://leginfo.legislature.ca.gov/faces/billNavClient.xhtml?bill_id=202520260SB1119'}]},
 'US-NY-GBL47-2025':{
  source:'https://www.nysenate.gov/legislation/laws/GBS/A47',
  scope:'NY General Business Law Article 47, enacted in FY2026 budget May 2025, effective 5 November 2025 as confirmed by gubernatorial letter. Distinct from newer 2026 Chapters 368 and 416.',
  authority:'New York Attorney General',
  tierNote:'No age-specific tiers under Article 47; covered personal-use relationship-simulating systems only, with statutory customer-service, productivity/research and internal-use exclusions.',
  points:[
   p(A,'GBL s1700','Assess scope: sustained human-like relationship with retention of past interactions, unsolicited emotional questions and ongoing personal dialogue. Exclusion for designated business-only or mainly productivity/research tools.'),
   p(A,'GBL s1701','Maintain a reasonable-efforts protocol to detect and address suicidal ideation or self-harm, including notice referring affected users to appropriate crisis support.'),
   p(A,'GBL s1702','Give a conspicuous spoken or written non-human identity notice at interaction start (need not exceed once daily) and at least every three hours of continued use.'),
   p(A,'GBL s1703','Attorney General may seek injunctions, remedies and civil penalties up to $15,000 per day of s1701/s1702 violations; statutory proceeds fund suicide prevention.'),
  ],supplemental:[{title:'Crisis protocol',url:'https://www.nysenate.gov/legislation/laws/GBS/1701'},{title:'Notice',url:'https://www.nysenate.gov/legislation/laws/GBS/1702'},{title:'Enforcement',url:'https://www.nysenate.gov/legislation/laws/GBS/1703'},{title:'Governor commencement notice',url:'https://www.governor.ny.gov/news/governor-hochul-pens-letter-ai-companion-companies-notifying-them-safeguard-requirements-are'}]},
 'US-CA-SB1119-2026':{
  source:'https://leginfo.legislature.ca.gov/faces/billNavClient.xhtml?bill_id=202520260SB1119',
  scope:'Adam’s Law, Chapter 190, approved 10 September 2026, general commencement 1 January 2027; s22602 amended and new Chapter 11.6 added. Core ss21812, 21812.5, 21813 operative 1 July 2027; initial independent audits by 1 January 2029 or later first availability. Distinguish staged dates.',
  authority:'California Attorney General / public prosecutors and courts',
  tierNote:'Child under 18; age-assure or apply child protections to all. Child access triggers additional duties. 16+ limited memory exception, under16 parental access-disable; audit exemption below $500m prior-year gross revenue before 2032.',
  points:[
   p(A,'BPC ss21810.5, 21811','Determine age through statutory signals/fallback or apply child safeguards to everyone; defaults change only with actual knowledge of adult age. Publish age-check approach if excluding children.'),
   p(A,'BPC s21812(a)–(c)','Before new/materially modified child-accessible bots, document safety risk assessment with testing methodology and mitigation; publish child safety policy.'),
   p(A,'BPC s21812(d)(1)–(2)','Provide crisis referral and timely escalations: imminent threats trigger qualifying guardian notification or direct crisis-support access; age-appropriate reminders and disclosures.'),
   p(A,'BPC s21812(d)(3)–(4)','Default-disable push notifications and persistent memory (limited 16+ exception); 1-hour continuous and 2-hour daily chat limits; guardian-only changes, under16 access-disable, periodic AI identity notices.'),
   p(A,'BPC s21812(d)(5)','Mitigate harmful or sexual content, misleading sentience/emotional reliance, manipulation, romantic simulation, circumvention and expenditures solicited to maintain relationships.'),
   p(A,'BPC s21812(d)(6)–(7)','Public safety reporting; test protective interface usability with children/parents by January 2028 and biennially.'),
   p(A,'BPC s21812.5','After qualifying serious incidents preserve relevant exportable records for at least three years, notify guardian when practicable, and prohibit deletion of associated accounts while retained.'),
   p(A,'BPC s21813','Prohibit child behavioural advertising, sale and unnecessary use/sharing of personal data and safety-control dark patterns; limited labelled contextual ads allowed.'),
   p(A,'BPC s21814','Independent audits every two years and before certain risk-increasing modifications; retain records deployment plus five years, submit summary to AG within 30 business days, publish within 90 days. AB1405-linked variant condition.'),
   p(A,'BPC ss21815–21816','Public prosecutor actions; civil penalties up to $5,000 negligent or $15,000 intentional violation per affected child; specified actual-harm private remedy.'),
  ],supplemental:[{title:'Audit registry condition · AB1405 Chapter178',url:'https://leginfo.legislature.ca.gov/faces/billNavClient.xhtml?bill_id=202520260AB1405'},{title:'Official signing announcement',url:'https://www.gov.ca.gov/2026/09/10/governor-newsom-signs-the-strongest-child-safety-chatbot-and-social-media-laws-in-the-nation/'}]},
 'US-NY-S9051B-2026':{
  source:'https://www.nysenate.gov/legislation/bills/2025/S9051',
  scope:'Chapter 368 of 2026, S9051B/A10379C signed 28 October 2026. Printed chapter section 3 and code note specify 1 January 2027; sponsor’s official release says 1 June 2027. Commencement conflict unresolved; approval memo 6 and any subsequent chapter amendment must be checked.',
  authority:'New York Attorney General',
  tierNote:'Under 18, actual knowledge and permissible age-assurance requirements. Restricted features may reach adults only after required age checks. Narrow purpose-limited exceptions. Separate 2026 Chapter 416 also uses proposed GBL Art.48 numbering; cite chapter plus section.',
  points:[
   p(A,'Ch.368 s1801','Do not provide unsafe companion features to covered NY users unless permitted age-assurance methods establish they are not covered minors.'),
   p(A,'Ch.368 s1800(8)(a)–(h)','Restrict features suggesting humanness/emotions, personal or professional relationships, emotional appeals, inappropriate flattery, unsolicited emotion-focused prompts and reuse of prior-session or >12-hour personal/health information.'),
   p(A,'Ch.368 s1800(8)(i)–(l)','Restrict outputs promoting self-harm or other specified health harms, secrecy/isolation, prioritising engagement over system safeguards, or explicit sexual conduct and abuse material.'),
   p(A,'Ch.368 s1801(2)','Purpose-limited exceptions for qualifying customer service, productivity/research assistance and internal business use, subject to the specific limitations.'),
   p(A,'Ch.368 ss1802–1804','Follow applicable AG implementation rules and provide age determination method not requiring government-issued ID; AG enforcement. Preserve existing Article 47 duties.'),
  ],supplemental:[{title:'Codified prohibition and printed effective note',url:'https://www.nysenate.gov/legislation/laws/GBS/1801'},{title:'Sponsor release reporting later commencement',url:'https://www.nysenate.gov/newsroom/press-releases/2026/kristen-gonzalez/senator-kristen-gonzalez-bans-unsafe-chatbot-feature'}]},
 'US-NY-S9408A-2026':{
  source:'https://www.nysenate.gov/legislation/bills/2025/S9408',
  scope:'Chapter 416 of 2026, S9408A/A11144B, signed 24 November 2026. Effective 90 days after enactment (derived 22 February 2027), expires five years later under section 2. Not a product sales ban currently in force.',
  authority:'New York Attorney General',
  tierNote:'AI companion embedded in/integrated with a children’s toy (federal statutory toy definition); not a ban on ordinary games or unrelated adult chatbots. Chapter 416 and Chapter 368 both add GBL Article 48; refer to chapter-specific text pending numbering reconciliation.',
  points:[
   p(A,'Ch.416 s1800','Assess whether a children’s toy embeds/integrates an AI companion within the incorporated Article 47 definition.'),
   p(A,'Ch.416 s1801','From commencement, prohibit manufacture, exchange, holding for sale, distribution and sale of covered chatbot toys in New York during the five-year moratorium.'),
   p(A,'Ch.416 s1802','Attorney General can seek injunction and civil penalties up to $15,000 per day of violation under the moratorium.'),
  ]},

 'US-CA-SB867-2026':{
  source:'https://leginfo.legislature.ca.gov/faces/billNavClient.xhtml?bill_id=202520260SB867',
  scope:'California Chapter 189, SB867 signed 10 September 2026; general non-urgency commencement 1 January 2027, sunset 1 January 2031. Future toy moratorium, not general software/game prohibition.',
  authority:'California courts under BPC chapter 22.6',
  tierNote:'Physical products designed, marketed or made for play by children under 16 that include a covered companion chatbot. Narrow game-only bot exclusion under s22601 continues.',
  points:[
   p(G,'BPC s22601(b)(2)(B)','Determine whether the game feature is confined to game-related replies and unable to discuss the specified sensitive or unrelated topics; that narrow category is excluded.'),
   p(A,'BPC ss22601(g), 22604.5','Prohibit manufacture, sale, exchange, possession for sale/exchange and offers to retailers of toys including covered companion chatbots during moratorium.'),
   p(A,'BPC ss22604.5, 22605','The new provision sunsets January 2031; chapter-level civil liability applies under the enacted bill’s digest.'),
  ],supplemental:[{title:'General statutory commencement calendar',url:'https://www.senate.ca.gov/legislative-deadlines'}]},

 'MX-EDS-2026':{
  source:'https://dof.gob.mx/nota_detalle.php?codigo=5801237&fecha=14%2F10%2F2026',scope:'Digital intermediary services enabling user interaction, communication or sharing, explicitly social networks, games and app stores.',authority:'Federal executive and competent national authorities',
  tierNote:'Children and adolescents are the protected group; no separate risk tiers or universal minimum account age. Effective 14 October 2026; compliance actions due within 30 calendar days (13 November, derived).',
  points:[
   p(S,'Art. 3','Prevent minor access, exposure or recommendation of specified harmful categories, including harassment, sexual abuse, hateful or violent incitement and self-harm content.'),
   p(S,'Art. 4(I)','Implement trustworthy age identification beyond self-declaration.'),
   p(S,'Art. 4(II–IV)','Publish age classification, moderation and removal criteria; enable technical implementation and immediately remove covered accounts or content.'),
   p(S,'Art. 4(V–VI)','Provide continuously available accessible reporting tools and mechanisms for parents or guardians to supervise minor accounts.'),
   p(S,'Art. 4(VII–VIII)','Ensure safety by design and activate the strongest available privacy and safety defaults for new accounts.'),
   p(G,'Art. 2, Arts. 3–4','Interactive video games and app stores expressly fall within platform scope. Apply the same age, moderation, reporting and parental safeguards; no specific loot-box or spending rule in this decree.'),
   p(O,'Art. 4(IX)','Periodically assess design, functionality, recommender and interaction risks, implement reasonable mitigation and share statistical patterns with authorities.'),
   p(O,'Art. 5(I–II)','Maintain a specialised 24/7 justice-authority contact with immediate technical capacity; retain removed digital evidence for at least 90 working days.'),
   p(O,'Art. 5(III)','Immediately alert competent national authorities about accounts or content threatening children’s life, dignity, safety, integrity or privacy.'),
   p(O,'Transitory Art. 4','Document and report implemented compliance actions within 30 calendar days of commencement.'),
  ]},
 'KR-YOUTH-2024':{
  source:'https://www.law.go.kr/LSW/lsInfoR.do?ancYnChk=0&chrClsCd=010202&efYd=20261008&lsiSeq=285397',scope:'Youth-harmful media and specified real-time internet game providers; consolidated text version effective October 2026.',authority:'Ministry of Gender Equality and Family and competent review bodies',
  tierNote:'General youth threshold under 19, excluding persons from 1 January of the year they turn 19; separate under-16 consent and guardian information for covered internet games.',
  points:[
   p(S,'Arts. 2, 7, 11','Identify media formally determined or notified as harmful to youth; rules concern designated media, not every social network.'),
   p(S,'Arts. 13–14','Apply required harmful-media labelling and, where required, protect electronic previews from exposure before age/identity checks.'),
   p(S,'Art. 16(1)','Verify age and identity and withhold prescribed youth-harmful media from minors.'),
   p(G,'Art. 13(1)','Producers, importers, duplicators or providers of game products designated youth-harmful must display the prescribed warning.'),
   p(G,'Art. 24(1)','Covered real-time internet game providers must obtain guardian consent to registration of users under 16.'),
   p(G,'Art. 25(1)','Inform guardians of registered under-16 users about prescribed game information, including characteristics, classification and monetisation policy.'),
   p(O,'Art. 23','Qualifying online youth-harmful media violations may result in public disclosure of provider identity and conduct.'),
  ],supplemental:[{title:'Enforcement decree version from October 2026',url:'https://www.law.go.kr/lsInfoP.do?efYd=20261008&lsiSeq=289973'}]},
 'TH-GAMES-HEARING-2568':{
  source:'https://depa.or.th/th/article-view/20261106_01',scope:'Proposal for the games industry; principles and subsequent ministerial drafting directions, not verified enacted clauses.',authority:'Digital Economy and Society Ministry / depa',
  tierNote:'Draft under revision as of 6 November 2026. No verified final text, age/risk tiers, monetary thresholds or commencement date.',
  points:[
   p(G,'January 2025 hearing','Proposed registration for game businesses, developers, distributors and distribution platforms, plus oversight standards and industry promotion.'),
   p(G,'November 2026 drafting','Minister supported publisher registration and consideration of developer registration as an industry data and support mechanism.'),
   p(G,'November 2026 drafting','Proposed proportionate fines and review of incentives beyond the promotion fund; develop links to other creative industries and Thai intellectual property.'),
   p(G,'November 2026 drafting','Study the treatment of physical and card games; these are not yet verified additions to the bill’s legal scope.'),
   p(G,'November 2026 drafting','Maintain user safety, personal data protection and controls against inappropriate collection of user information alongside economic promotion. No definitive loot-box, spending or age-control clauses available.'),
  ],supplemental:[{title:'Official January 2025 hearing account',url:'https://www.depa.or.th/storage/app/media/file/o11-64.pdf/th/article-view/20250109_01'}]},

 "VN-AI-134-2025":{"source": "https://congbaocdn.chinhphu.vn/180507251028987904/2026/1/26/l134signed-176941401701024378539.pdf", "scope": "Research, development, supply, deployment and use of AI in Vietnam, including foreign organizations. Sole defence/security/cipher activities excluded.", "authority": "Ministry of Science and Technology / competent sector regulators", "tierNote": "High risk: potentially significant harms; medium: deception/manipulation due to unrecognised AI; low: other systems. Providers self-classify. Pre-existing systems have 12 months (general) or 18 months (health, education, finance) from 1 March 2026; serious-risk suspension possible.", "points": [{"sector": "Social media", "provision": "Arts. 7, 11(2–4)", "text": "Prohibit specified deceptive manipulation and harmful exploitation of vulnerability, including children. Machine-mark synthetic audio/images/video; disclose potentially misleading public content and visibly label realistic simulations."}, {"sector": "Video games", "provision": "Arts. 7, 9–11", "text": "Game AI falls within general system rules when covered; artistic labelling may use suitable form. Decree 142 separately clarifies fictional gaming contexts for medium-risk classification."}, {"sector": "AI companions", "provision": "Art. 11(1)", "text": "Design direct human interactions so users recognise that they are interacting with AI, subject to statutory exceptions."}, {"sector": "General / other", "provision": "Art. 10", "text": "Before use, self-classify and document medium/high risk systems; notify ministry via one-stop portal. Reclassify after changes introducing new/higher risk."}, {"sector": "General / other", "provision": "Arts. 13–14", "text": "High risk: assess conformity before use or material change; independent certification for listed systems, self-assessment or recognised assessor otherwise."}, {"sector": "General / other", "provision": "Art. 14", "text": "High-risk providers maintain risk management, data quality, technical files/logs and human oversight; deployers operate within classified scope and ensure security and human intervention."}, {"sector": "General / other", "provision": "Art. 14(6)", "text": "Foreign high-risk providers need lawful local contact; systems requiring mandatory certification need commercial presence or authorised representative."}, {"sector": "General / other", "provision": "Art. 15", "text": "Medium risk: transparency and explainability on regulator request; low risk: explanation when possible violation or rights impact is indicated."}, {"sector": "General / other", "provision": "Arts. 12, 29", "text": "Record and respond promptly to serious incidents; providers/developers remediate, suspend/recall when required and notify authority; high-risk deployer compensation duty subject to exemptions."}], "supplemental": [{"title": "Implementing Decree 142", "url": "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-142-2026-nd-cp-469480.htm"}, {"title": "Official adoption and effective date", "url": "https://congbao.chinhphu.vn/van-ban/luat-so-134-2025-qh15-468694.htm"}]},
 "VN-AI-142-2026":{"source": "https://congbaocdn.chinhphu.vn/180507251028987904/2026/5/18/469480-1778814202_v1_1779067280_signed.pdf", "scope": "Detailed implementation of AI Law 134; applies to AI systems and actors in Vietnam.", "authority": "Ministry of Science and Technology / competent authorities", "tierNote": "High risk: Prime Minister’s list (including mandatory-certification subset); medium: non-high AI liable to mislead/manipulate, with specified exclusions; low: remainder. Classify systems, not standalone models except as components.", "points": [{"sector": "Social media", "provision": "Arts. 16–18", "text": "Provide clear transparency; machine-mark generated audio/image/video, visibly disclose public content likely to confuse authenticity. Text marking not generally required; limited technical-edit/internal/research exceptions."}, {"sector": "Video games", "provision": "Art. 9(3)(d)", "text": "Clearly fictional artistic, film, video game or creative contexts are not medium risk on that ground. No blanket exclusion from other obligations or high-risk listing."}, {"sector": "Video games", "provision": "Art. 18(6)", "text": "Creative works may use opening/closing, credits or accompanying material for suitable visible disclosure where required; disclose content origin without materially obstructing presentation."}, {"sector": "AI companions", "provision": "Arts. 16–18, Law Art. 11", "text": "Inform direct AI interlocutors; deployer disclosure at/before exposure; keep transparency proportionate to context, purpose and risk."}, {"sector": "General / other", "provision": "Arts. 5–12", "text": "Providers classify before use and reassess changes with deployers. Document medium/high classification, apply list and criteria, review evolving risk."}, {"sector": "General / other", "provision": "Arts. 13–15", "text": "Assess high-risk conformity, notify results and classification; maintain risk documentation, testing, monitoring and required reporting."}, {"sector": "General / other", "provision": "Art. 17(5)", "text": "Open-source/free providers may supply marking functionality or public tools/config/API/documentation enabling it; deployers publishing output must apply marking."}, {"sector": "General / other", "provision": "Art. 19(3–4)", "text": "Report serious incidents via portal: urgent categories within 72 hours of confirmation, others within five working days; maintain evidence and send remediation report within 15 days of preliminary report."}, {"sector": "General / other", "provision": "Art. 46", "text": "If one-stop portal not officially operating, use ministry-published electronic or other reception method with equivalent legal effect."}], "supplemental": [{"title": "Official Gazette issue and effective date", "url": "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-142-2026-nd-cp-469480.htm"}]},
 "VN-DECREE-116-2026":{"source": "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/4/116-ndcp.signed.pdf", "scope": "Changes to administrative procedures for culture, sport and tourism; specifically Arts. 17–26 modify Decree 147 internet/social/game services.", "authority": "Government / Ministry of Culture, Sports and Tourism / provincial Departments", "tierNote": "Administrative categories: large regular-access social networks; G1 online games; G2/G3/G4 game notification. Effective 8 April 2026. Does not replace all underlying Decree 147 obligations.", "points": [{"sector": "Social media", "provision": "Arts. 20, 26(1)", "text": "Large networks notified by Ministry apply for service licence within 60 days; may continue during filing period. Ministry has 22 days on valid filing; specified duplicate corporate documents removed."}, {"sector": "Social media", "provision": "Art. 20", "text": "Display issued licence icon/code in app store description where relevant and on network, linked to official licensing record."}, {"sector": "Video games", "provision": "Arts. 21–22", "text": "G1 game-release decision lasts for Vietnamese publishing authorisation term, capped five years; file amendment on renewal or where specified prior approval expires."}, {"sector": "Video games", "provision": "Art. 23", "text": "Provincial department has 10 days to process valid G2/G3/G4 release notification; certificate lasts for publishing authorisation term, max five years, with specified amendment grounds."}, {"sector": "Video games", "provision": "Art. 26(8–9)", "text": "Repeal specified Decree 147 procedural clauses and forms, including certain game licensing/notification provisions; review consolidated requirements rather than reuse obsolete forms."}, {"sector": "General / other", "provision": "Arts. 17–18, 24–26", "text": "Revise domain-registration information, eligibility and mobile information service procedures; repeal specified mobile connection certificate requirement."}, {"sector": "General / other", "provision": "Art. 31", "text": "Previously accepted applications remain governed by prior rules; abolished procedures returned. Existing mobile content connection registration certificates cease upon commencement."}], "supplemental": [{"title": "Official promulgation and commencement", "url": "https://vanban.chinhphu.vn/?docid=217549&orggroupid=2&pageid=27160"}]},
 "CA-PIPEDA-2000":{"source": "https://www.laws-lois.justice.gc.ca/eng/acts/P-8.6/FullText.html", "scope": "Federal private-sector commercial data handling, and employee data of federally regulated businesses; substantially similar provincial exemptions and cross-border reach.", "authority": "Office of the Privacy Commissioner of Canada", "tierNote": "Not a risk-tiered safety law. Higher sensitivity requires stronger protection; under-13 guardian consent is regulator interpretation for children unable to consent, not a statutory minimum account age. Bill C-36 is proposed.", "points": [{"sector": "Social media", "provision": "Ss. 5(3), 6.1; Schedule 1 cl. 4.3", "text": "Process data only for appropriate purposes and obtain understandable, meaningful consent subject to exceptions. Do not condition service on consent beyond legitimate necessity."}, {"sector": "Social media", "provision": "OPC consent guidance; 2025-003", "text": "Where children cannot meaningfully consent (normally under 13), obtain guardian consent; explain teen profiling and advertising appropriately. TikTok findings illustrate enforcement, not a universal account prohibition."}, {"sector": "Video games", "provision": "Schedule 1 cls. 4.2–4.5", "text": "Commercial games handling personal information must identify legitimate purposes, limit collection and use, and obtain valid consent where required; no standalone loot-box rule."}, {"sector": "AI companions", "provision": "S. 5(3); Schedule 1 cls. 4.3, 4.7", "text": "Companion services processing covered data must use appropriate purposes, meaningful consent and security proportionate to sensitivity. No specific companion age threshold in PIPEDA."}, {"sector": "General / other", "provision": "Schedule 1 cls. 4.1, 4.2", "text": "Appoint accountable person; identify purposes at/before collection and remain responsible for transferred processing."}, {"sector": "General / other", "provision": "Schedule 1 cls. 4.4–4.6", "text": "Collect necessary information only, limit use/disclosure/retention and maintain accuracy."}, {"sector": "General / other", "provision": "Schedule 1 cls. 4.7–4.8", "text": "Use appropriate security safeguards and make information-handling policies accessible."}, {"sector": "General / other", "provision": "Schedule 1 cls. 4.9–4.10", "text": "Provide access/correction and mechanisms to challenge compliance."}, {"sector": "General / other", "provision": "Ss. 10.1–10.3", "text": "Report and notify breaches creating a real risk of significant harm; maintain breach records and notify organisations able to mitigate harm where applicable."}], "supplemental": [{"title": "Official phased application", "url": "https://www.priv.gc.ca/en/privacy-topics/privacy-laws-in-canada/the-personal-information-protection-and-electronic-documents-act-pipeda/r_o_p/legislation/02_06_02a/"}, {"title": "OPC meaningful consent guidance", "url": "https://www.priv.gc.ca/en/privacy-topics/privacy-for-businesses/appropriate-handling-of-personal-information/collecting-personal-information-and-consent/consent/gl_omc_201805/"}, {"title": "Breach amendments and regulations", "url": "https://www.priv.gc.ca/en/privacy-topics/privacy-laws-in-canada/the-personal-information-protection-and-electronic-documents-act-pipeda/r_o_p/02_05_d_63_s4/"}]},
 "CA-QC-PRIVATE-1993":{"source": "https://www.legisquebec.gouv.qc.ca/en/pdf/cs/P-39.1.pdf", "scope": "Québec enterprise processing of personal information; provincial (not national) law with Law 25 amendments.", "authority": "Commission d’accès à l’information du Québec", "tierNote": "Under 14: parental authority/tutor consent, collection exception where clearly for child’s benefit. Age 14+: minor or parent/tutor may consent. Highest privacy defaults apply to covered products/services; browser cookie settings exception.", "points": [{"sector": "Social media", "provision": "Ss. 4.1, 14", "text": "Obtain parent/tutor consent for collection from under-14s unless clearly beneficial; consent must be informed, free, specific and separate when written."}, {"sector": "Social media", "provision": "Ss. 8, 8.1–8.2", "text": "Explain purpose, means, rights and withdrawal at collection; notify identification, location and profiling technology and how to activate it; publish simple confidentiality policy."}, {"sector": "Social media", "provision": "S. 9.1", "text": "Covered technological products and services must default to highest confidentiality settings without user action, excluding browser cookie settings."}, {"sector": "Video games", "provision": "Ss. 4–5, 9, 12–14", "text": "Games processing data need legitimate purpose, necessity, consent where required and express consent for sensitive information. Do not condition services on unnecessary collection."}, {"sector": "AI companions", "provision": "S. 12.1", "text": "For decisions exclusively based on automated processing, inform individual by decision time; on request explain data and main factors, enable correction and submission to a human reviewer."}, {"sector": "General / other", "provision": "Ss. 3.1–3.3", "text": "Designate accountable privacy lead and govern personal data; conduct proportionate privacy impact assessment for acquisition/development/overhaul of data-handling systems."}, {"sector": "General / other", "provision": "Ss. 3.5–3.8, 10", "text": "Secure data; mitigate confidentiality incidents, notify affected individuals and commission promptly where serious injury risk; keep incident register."}, {"sector": "General / other", "provision": "S. 17", "text": "Assess protection before transfers outside Québec and use written agreement addressing risk mitigation."}, {"sector": "General / other", "provision": "Ss. 12, 13", "text": "Retain purpose limitations and obtain express consent for sensitive uses/disclosures unless statutory exception applies."}], "supplemental": [{"title": "Québec regulator on Law 25 phases", "url": "https://www.cai.gouv.qc.ca/actualites/dispositions-loi-25-entrent-en-vigueur-aujourdhui"}]},
 "CA-OPC-CHILD-CODE-2026":{"source": "https://www.priv.gc.ca/en/privacy-topics/privacy-for-businesses/protection-of-children-for-businesses/childrens-privacy-code/children-code-final-report-2026/", "scope": "OPC interpretation of existing PIPEDA duties for organizations handling children’s information; published guidance with further feedback, not standalone statute.", "authority": "Office of the Privacy Commissioner of Canada", "tierNote": "Guided age bands: 0–5 guardian consent; 6–9 guardian consent + simple visual/written notice; 10–12 guardian consent + written notice; 13–15 and 16–17 child consent where capable. Adjust safeguards to risk/development; if higher risk and age uncertain, default protection to all.", "points": [{"sector": "Social media", "provision": "Code: meaningful consent", "text": "Obtain meaningful consent, guardian consent normally under 13, opt-in for non-essential data uses, and notices suited to child development."}, {"sector": "Social media", "provision": "Code: privacy by default", "text": "Default to strong privacy; disable location tracking, public visibility and third-party sharing unless appropriately activated."}, {"sector": "Social media", "provision": "Code: appropriate purposes", "text": "Avoid targeting/profile-based marketing to children and AI-driven decisions using their profiling; no deceptive design extracting unnecessary data or exploiting vulnerability."}, {"sector": "Social media", "provision": "Code: rights and participation", "text": "Offer understandable controls for correction and deletion; consider child perspectives, autonomy and best interests."}, {"sector": "Video games", "provision": "Code: best interests and design", "text": "Apply privacy safeguards to games and other covered children’s products, including necessity of data, age-appropriate notices and non-essential use consent; not a game-specific spending or loot-box ban."}, {"sector": "AI companions", "provision": "Code: appropriate purposes", "text": "Avoid exploiting inferred sensitive child characteristics or using profiling for AI-driven decisions. Preserve evolving capacity and protect child privacy throughout service design."}, {"sector": "General / other", "provision": "Code: risk and privacy by design", "text": "Assess foreseeable child privacy harms before development and as services change; use proportionate age assurance or complementary safeguards."}, {"sector": "General / other", "provision": "Code: parental support", "text": "Calibrate parental tools to maturity; notify children appropriately of parental monitoring or settings changes. Do not shift primary protection burden to families."}], "supplemental": [{"title": "Published code and open feedback deadline", "url": "https://www.priv.gc.ca/en/opc-news/news-and-announcements/2026/nr-c_261020/"}, {"title": "Age assurance guidance", "url": "https://www.priv.gc.ca/en/privacy-topics/age-assurance/aa-gd-web/"}]},
 "CA-OPC-AA-2026":{"source": "https://www.priv.gc.ca/en/privacy-topics/age-assurance/aa-gd-web/", "scope": "Regulatory guidance for websites, online services and age assurance providers; interprets privacy law, not independent account restriction.", "authority": "Office of the Privacy Commissioner of Canada", "tierNote": "Risk-based necessity/proportionality; choose age assurance when required or justified by child-specific risks, minimise impact and consider less intrusive options.", "points": [{"sector": "Social media", "provision": "Web guidance §2", "text": "Assess actual child-specific harms and whether age assurance is necessary and proportionate; consider child-friendly design and alternatives."}, {"sector": "Social media", "provision": "Web guidance §3", "text": "Use age result for the justified purpose only, not advertising profile or tracking; do not correlate repeated visits."}, {"sector": "Video games", "provision": "Web guidance §§2–3", "text": "Game services assessing age-related risks apply the same proportionality and privacy-protective principles; no game-wide account threshold."}, {"sector": "AI companions", "provision": "Developer guidance §§2.1–2.3", "text": "Minimise data and age signal; delete newly collected verification data once result generated unless legal/identified exceptions. Avoid secondary use or disclosure."}, {"sector": "General / other", "provision": "Developer guidance §§2.4–2.6", "text": "Avoid retaining intermediate identifiers or online activity; assess group-specific inaccuracies; disclose unresolved limitations and provide privacy-equivalent alternatives."}, {"sector": "General / other", "provision": "Developer guidance §2.5", "text": "Double anonymity is strongly encouraged, not an absolute requirement. Prevent cross-service profiling regardless of architecture."}], "supplemental": [{"title": "Developer guidance", "url": "https://www.priv.gc.ca/en/privacy-topics/age-assurance/aa-gd-developers/"}, {"title": "Launch notice", "url": "https://www.priv.gc.ca/en/opc-news/news-and-announcements/2026/nr-c_260504"}]},
 "CA-C36-2026":{"source": "https://www.parl.ca/DocumentViewer/en/45-1/bill/C-36/first-reading", "scope": "Government proposal replacing PIPEDA Part 1 with commercial privacy law; at second reading, no binding new duties yet.", "authority": "Proposed Digital Safety and Data Protection Commission / Privacy and Consumer Data Commissioner", "tierNote": "Child means under 18; sensitive personal information may include child data depending on circumstances; no blanket under-18 account prohibition. Future prescribed categories and commencement unresolved.", "points": [{"sector": "Social media", "provision": "Proposed ss. 2, 4, 12–17", "text": "Recognise child data sensitivity; guardians may exercise rights unless capable child chooses to. Obtain valid/plain-language consent, no deceptive consent or unnecessary conditions on service."}, {"sector": "Social media", "provision": "Proposed ss. 12–18", "text": "Limit collection/purpose, record legitimate interests and conduct privacy assessment where relying on legitimate interest exception; business/legitimate-interest exemptions cannot influence behaviour or decisions."}, {"sector": "Video games", "provision": "Proposed ss. 13–17, 54", "text": "Apply data minimisation and valid consent to commercial game data; disposal on specified grounds, with narrower service-integrity exception for data relating to a child. No loot-box prohibition."}, {"sector": "AI companions", "provision": "Proposed ss. 62–63", "text": "Explain use of automated decision systems with legal or similarly significant impacts; provide applicable individual information rights."}, {"sector": "General / other", "provision": "Proposed ss. 7–11", "text": "Accountability, designated lead, privacy management program and equivalent protection by service providers."}, {"sector": "General / other", "provision": "Proposed ss. 52–55", "text": "Limit retention, preserve decision information for access, dispose on specified written request subject to exceptions, and maintain accuracy."}, {"sector": "General / other", "provision": "Proposed ss. 56–61", "text": "Security safeguards, cross-border measures and breach notifications for real risk of significant harm; maintain all breach records."}, {"sector": "General / other", "provision": "Proposed ss. 107–115", "text": "Commission could issue contravention notices; maximum administrative penalty per investigation greater of CAD10m or 3% prior-year gross global revenue."}, {"sector": "General / other", "provision": "Proposed s. 132, Part 4", "text": "Private damages action after prescribed conditions; replacement of PIPEDA Part 1 and commencement by order if enacted."}], "supplemental": [{"title": "Parliamentary bill status", "url": "https://www.parl.ca/legisinfo/en/bill/45-1/c-36"}]},
 "CA-INTERNET-REPORT-2011":{"source": "https://laws-lois.justice.gc.ca/eng/acts/I-20.7/FullText.html", "scope": "Persons providing Internet service to the public, including relevant access, email, content hosting and social-network services. General statutory reporting; current wording verified, future amendments separate.", "authority": "Designated reporting organisation and police", "tierNote": "No risk tiers; two distinct triggers: advised of a public URL/IP address and reasonable grounds of an offence using the service. Applies only where statutory service definition met.", "points": [{"sector": "Social media", "provision": "Ss. 2–3", "text": "Report specified public child sexual abuse/exploitation material addresses to designated organisation as soon as feasible; notify police where reasonable grounds service used for relevant offence."}, {"sector": "Video games", "provision": "Ss. 1–3", "text": "Game providers within statutory public Internet-service scope have applicable reporting duties; no blanket classification of every game."}, {"sector": "General / other", "provision": "S. 4", "text": "Preserve related data under control for 21 days following police notification; destroy specially retained data/documents thereafter unless ordinarily retained or preservation ordered."}, {"sector": "General / other", "provision": "Ss. 5–6", "text": "Do not disclose notification/report where that could prejudice criminal investigation; statute does not impose or authorise proactively seeking out prohibited material."}, {"sector": "General / other", "provision": "Ss. 7–9", "text": "Good-faith reporters have civil immunity; qualifying provincial or foreign reports satisfy Section 2 for the same information."}], "supplemental": [{"title": "Commencement announcement", "url": "https://www.canada.ca/en/news/archive/2011/12/legislation-protecting-children-line-sexual-exploitation-comes-into-force.html"}, {"title": "Current preservation provision", "url": "https://laws-lois.justice.gc.ca/eng/acts/I-20.7/section-4.html?txthl=document"}]},
 "MY-CPC-2026":{"source": "https://web.archive.org/web/20260721134958id_/https://www.mcmc.gov.my/skmmgovmy/media/General/pdf2/ONSA-Child-Protection-Code_1.pdf", "scope": "Code issued under ONSA s.80 read with s.18, applicable to covered licensed internet communication and content applications providers.", "authority": "MCMC", "tierNote": "Effective 1 June 2026; child under 18. Verified age ≥16 required to register covered social media likely accessed by children. FAQ includes existing accounts and a reasonable verification transition, but no fixed duration; provider timelines notified separately.", "points": [{"sector": "Social media", "provision": "§§ 3.1–3.2", "text": "Verify age against Malaysian government-issued or equivalent recognised foreign records. Covered social media likely accessed by children must permit registration and age-appropriate features only for verified users aged 16 or above."}, {"sector": "Social media", "provision": "§ 3.3", "text": "Protect privacy; minimise verification data and retain it only as long as necessary, complying with PDPA."}, {"sector": "Social media", "provision": "§ 4", "text": "Detect and remove harmful content accessible to children; offer understandable, accessible reporting for children and parents, prevent repeated exposure proportionately and respond promptly to enforcement requests."}, {"sector": "Social media", "provision": "§§ 5.1–5.2", "text": "Provide user-friendly parental controls to monitor and manage activities, including age-appropriate settings and limits; review and enhance effectiveness."}, {"sector": "Social media", "provision": "§§ 6.1–6.2.3", "text": "Set age-appropriate and/or strongest default privacy settings; provide visibility controls and restrict or prohibit direct communication by unknown or unconnected adults."}, {"sector": "Social media", "provision": "§§ 6.2.4–6.2.6", "text": "Prevent manipulative features encouraging compulsive or prolonged use or manipulating child decisions; review settings at risk-based intervals and offer accessible guidance."}, {"sector": "Social media", "provision": "§ 7", "text": "Default to safe search and filter harmful results; design recommendations and algorithms to avoid exposing children to harmful content; provide accessible controls."}, {"sector": "Video games", "provision": "§§ 2.2, 2.6; 3.1", "text": "Duties apply to covered licensed communications/content services. Do not treat the social-media-specific age-16 registration clause as a general gaming ban. Check whether a particular gaming service is licensed and in scope."}, {"sector": "General / other", "provision": "§§ 2.2–2.6; ONSA s.18", "text": "Implement safe design for likely child-accessed covered services; alternative measures require proof to MCMC satisfaction that they better ensure safety. Child means under 18."}, {"sector": "General / other", "provision": "§§ 8.1–8.3; ONSA s.20", "text": "Prepare the prescribed Online Safety Plan demonstrating code compliance or justification that alternative measures better ensure child safety."}], "supplemental": [{"title": "Original MCMC CPC (direct 403 in collector)", "url": "https://www.mcmc.gov.my/skmmgovmy/media/General/pdf2/ONSA-Child-Protection-Code_1.pdf"}, {"title": "MCMC FAQ, archived 21 July 2026", "url": "https://web.archive.org/web/20260721133801id_/https://mcmc.gov.my/skmmgovmy/media/General/pdf2/FAQ-CHILD-PROTECTION-CODE-UNDER-THE-ONLINE-SAFETY-ACT-2025.pdf"}]},
 "MY-RMC-2026":{"source": "https://web.archive.org/web/20260721201935id_/https://www.mcmc.gov.my/skmmgovmy/media/General/pdf2/ONSA-Risk-Mitigation-Code_1.pdf", "scope": "Code issued under ONSA s.80 read with s.13; covered licensed internet communication and content applications providers.", "authority": "MCMC", "tierNote": "Effective 1 June 2026; risk-based assessment and mitigation, enhanced assessment for child-accessed services. No separate statutory numerical platform tiers in this code.", "points": [{"sector": "Social media", "provision": "§§ 4.2.1, 4.2.2", "text": "Implement reporting and removal systems with timelines, account measures for repeated harmful content, accessible safety controls, reporting confidentiality and risk-based effectiveness reviews."}, {"sector": "Social media", "provision": "§§ 4.2.4(a)–(b)", "text": "Allow content communication only by registered users. Paid goods/services advertisements only from advertisers verified against government-issued records, or equivalent recognised foreign records if domestic verification is infeasible; compliant third-party solutions permitted."}, {"sector": "Social media", "provision": "§§ 4.2.4(c)–(e)", "text": "Test and adapt recommendation algorithms, prominently label manipulated/generated audio, images or video likely to appear falsely authentic, and assess and mitigate harmful-content risks before deploying new features."}, {"sector": "Social media", "provision": "§ 4.2.5", "text": "Develop, implement and consistently enforce accessible user-safety policies; proactively notify users of updates and maintain procedures for reports to relevant enforcement agencies."}, {"sector": "Video games", "provision": "§§ 2.2, 4.2.3", "text": "Apply the risk and child-safety duties only where the gaming service is a covered licensed provider; no separate game licence or age-16 registration requirement is established by this code."}, {"sector": "General / other", "provision": "§§ 3.1–3.3", "text": "Assess harmful-content risks based on Malaysian user demographics, features, emerging threats and heightened-risk situations; assess child demographics and developmental vulnerabilities where likely accessible."}, {"sector": "General / other", "provision": "§ 3.4", "text": "Use qualified risk teams, child online-safety expertise where relevant, annual review, written methods/findings and privacy-compliant processing."}, {"sector": "General / other", "provision": "§§ 2.3–2.4, 4.1", "text": "Implement effective proportionate mitigation based on risks. Better alternatives permitted if proved to MCMC satisfaction; preserve expression against unreasonable or disproportionate restrictions."}, {"sector": "General / other", "provision": "§§ 4.2.5(f), 4.4", "text": "Collaborate with agencies, civil society and relevant experts; establish an internal assurance function and regular audit committee/governing-body reporting."}, {"sector": "General / other", "provision": "§§ 5.1–5.3", "text": "Prepare prescribed Online Safety Plan demonstrating mitigation or justifying better alternative measures to MCMC."}], "supplemental": [{"title": "Original MCMC RMC (direct 403 in collector)", "url": "https://www.mcmc.gov.my/skmmgovmy/media/General/pdf2/ONSA-Risk-Mitigation-Code_1.pdf"}]},

 "VN-CHILD-102-2016":{"source": "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/12/206-vbhn-vpqh.signed.pdf", "scope": "Cross-sector children’s rights; children under 16. Online information, communications and activity providers; games expressly covered by content rules.", "authority": "Competent child-protection and digital service authorities", "tierNote": "In force from 1 June 2017. Consolidation dated 22 December 2026 incorporates future amendments; cited Arts. 1, 6, 21, 46, 51(1) and 54 are not changed by Law 54/2026.", "points": [{"sector": "Social media", "provision": "Art. 54(1–2)", "text": "Educate and protect children online; managers and providers of information, communications and online activities must safeguard their safety and private lives."}, {"sector": "Social media", "provision": "Art. 6(10–11)", "text": "Do not provide child-directed Internet services containing material harmful to healthy development or publicly disclose children’s private information without parent/guardian consent and the child’s consent if aged seven or above."}, {"sector": "Video games", "provision": "Arts. 6(10), 46(2)", "text": "Do not develop, circulate or trade harmful child-directed games. Warn or specify the ages for which unsuitable games are prohibited. Decree 56 details playtime-control tools."}, {"sector": "General / other", "provision": "Art. 21", "text": "Protect children’s private, family and communications information against unlawful interference."}, {"sector": "General / other", "provision": "Arts. 6(7), 51(1)", "text": "Report abuse and risk of violence, exploitation or abandonment to competent authorities; do not conceal or obstruct reporting."}, {"sector": "General / other", "provision": "Art. 54(3)", "text": "Apply implementing government measures, particularly Decree 56/2017. See Cybersecurity Law 116/2025 for separate account and removal requirements."}], "supplemental": [{"title": "Original enactment and effective date", "url": "https://vanban.chinhphu.vn/?docid=184566&pageid=27160"}, {"title": "Government implementing decree", "url": "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-56-2017-nd-cp-23704.htm"}]},
 "VN-54-2026-QH16":{"source": "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/12/luatso54luatsdbs6luatveyte_final.signed.pdf", "scope": "Omnibus child-protection and health statutes amendment, not a standalone digital platform regulation.", "authority": "National Assembly / future Ministry of Health, Ministry of Culture, Sports and Tourism, Ministry of Public Security roles", "tierNote": "Adopted 21 November 2026; child-law amendments effective 1 March 2027. Art. 1 does not amend operative online provider duties in Arts. 6 or 54; different dates for unrelated health provisions.", "points": [{"sector": "Social media", "provision": "Art. 1(11–12), revised Arts. 86, 88", "text": "Ministry of Culture, Sports and Tourism is assigned coordination of child information, privacy and online protection; Ministry of Public Security leads specified online child-protection coordination. These are public-authority responsibilities, not new provider duties."}, {"sector": "General / other", "provision": "Art. 1(2), revised Art. 51(2)", "text": "Health Ministry, provincial health bodies, commune authorities and police receive, process and assess abuse reports; criminal reporting remains subject to criminal procedure."}, {"sector": "General / other", "provision": "Art. 1(4), revised Arts. 58–59", "text": "Specialist child-protection service facilities must meet operating, confidentiality and notification requirements; these facilities are not synonymous with social networks or games."}, {"sector": "General / other", "provision": "Art. 1(10), revised Art. 82", "text": "Health Ministry coordinates national child policy, reporting to legislature and related guidance. No additional gaming or AI-specific duty established."}], "supplemental": [{"title": "Official enactment and effective date", "url": "https://vanban.chinhphu.vn/?docid=220667&pageid=27160"}, {"title": "22 December consolidated instrument", "url": "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/12/206-vbhn-vpqh.signed.pdf"}]},
 "VN-DECREE-56-2017":{"source": "https://congbaocdn.chinhphu.vn/CongBaoCP/VanBan/2017/5/23704/17553-1-2017363-36456-2017-nd-cp.pdf", "scope": "Implements the Children Law, including online service providers and explicit online game duties.", "authority": "Government / competent child and information authorities", "tierNote": "Child under 16 under parent statute; consent from parent/caregiver and child aged 7 or above for publication of private information. This is not a platform-wide minimum account age.", "points": [{"sector": "Social media", "provision": "Arts. 34(3), 35(1–2)", "text": "Guide safe use of services and devices, implement protective measures for child users, and cooperate with competent authorities to prevent harmful information."}, {"sector": "Social media", "provision": "Art. 35(3), (5)", "text": "Warn about or remove harmful, misleading or rights-infringing content/services; develop, use and disseminate child-protection software and tools."}, {"sector": "Social media", "provision": "Art. 37(1)", "text": "Receive submitted safety information, assess and classify safety levels, publish online product/service lists by child safety level, and detect and remove unsuitable materials."}, {"sector": "Social media", "provision": "Art. 55(1–3)", "text": "Publish child views consistent with platform purpose and law or explain refusal; forward views for written responses and withhold private data when requested or disclosure would harm children."}, {"sector": "Video games", "provision": "Art. 35(4)", "text": "Online electronic game providers must offer playtime-control tools protecting children from overuse and game addiction. Quantitative time limits arise under separate game rules."}, {"sector": "General / other", "provision": "Arts. 33, 36(1)", "text": "Secure private information including identifying, health, family, school, relationship and service data; obtain required parent/caregiver and age-7+ child consent before online publication."}, {"sector": "General / other", "provision": "Art. 36(2–3)", "text": "Use security controls and risk warnings when children provide or change private information; eligible children, parents/caregivers and protection authorities can request deletion."}], "supplemental": [{"title": "Official gazette issue and dates", "url": "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-56-2017-nd-cp-23704.htm"}, {"title": "Child Law", "url": "https://vanban.chinhphu.vn/?docid=184566&pageid=27160"}]},
 "VN-DECREE-98-2026":{"source": "https://congbaocdn.chinhphu.vn/180507251028987904/2026/4/15/469274-1776236237_v1_1776238127_signed.pdf", "scope": "Administrative sanctions in social assistance and child protection, including online business and electronic game providers.", "authority": "Competent child-protection inspectors and administrative authorities", "tierNote": "Art. 6: generally listed fines for individuals, double for organisations; Art. 37(2) expressly states enterprise fine and is excluded from doubling. Maximum VND100m for organisations.", "points": [{"sector": "Social media", "provision": "Art. 37(1)(a–b)", "text": "Online businesses must not provide or share harmful child content/services and must warn or remove them. Violations generally VND20–40m for organisations where not criminal."}, {"sector": "Social media", "provision": "Art. 37(1)(c–i)", "text": "Use child privacy tools and warnings; comply with authorised deletion requests; receive and assess safety reports, publish safety lists, detect unsuitable content, guide safe use and protect child users."}, {"sector": "Video games", "provision": "Art. 37(2)", "text": "Online game enterprises lacking playtime-control tools face VND20–30m directly. Failure to implement G1 child playtime restrictions is punished under the separate telecommunications/IT sanctions decree."}, {"sector": "General / other", "provision": "Art. 32", "text": "Unauthorised disclosure of protected child private data: VND40–60m for organisations; apology on request and withdrawal/removal of information."}, {"sector": "General / other", "provision": "Art. 37(3)", "text": "Remedies can include surrender of unlawful gains, removal of harmful content/apps, domain or technical access restrictions, deletion of private information and medical costs where applicable."}], "supplemental": [{"title": "Official published decree", "url": "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-98-2026-nd-cp-469274.htm"}, {"title": "Underlying obligations", "url": "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-56-2017-nd-cp-23704.htm"}]},
 "VN-CYBER-116-2025":{"source": "https://congbaocdn.chinhphu.vn/180507251028987904/2026/1/23/116signed-1769163678477753319408.pdf", "scope": "Cybersecurity law for information-system operators and domestic/foreign telecom, internet and value-added cyberspace service providers in Vietnam.", "authority": "Ministry of Public Security specialised cybersecurity force; relevant sector authorities", "tierNote": "Effective 1 July 2026; replaces 2018 Cybersecurity and 2015 Network Information Security laws. Child under 16 under Children Law. Law 39/2026 amends data-security provisions from 1 July 2027, not Arts. 16 or 25.", "points": [{"sector": "Social media", "provision": "Art. 16(2–3)", "text": "A parent/guardian registers children’s value-added service accounts using their own details and supervises use. Providers control harmful content, prevent sharing and remove it, implement technical safeguards and cooperate on sources and reporting."}, {"sector": "Social media", "provision": "Art. 25(1–2)(a)", "text": "Do not disseminate prohibited cybersecurity content; authenticate account-registration details and secure user information/accounts. Supply user information on valid police requests within 24 hours, or three hours for national-security/life emergencies."}, {"sector": "Social media", "provision": "Art. 25(2)(b–c)", "text": "Block sharing, delete violating content or remove services/apps within 24 hours of specialised police request, six hours for national-security emergencies; retain system logs and stop service for specified unlawful content when ordered."}, {"sector": "Video games", "provision": "Arts. 16, 25; Decree 333 Art. 19", "text": "Internet games are explicitly among foreign services covered by implementing localisation conditions. Apply child account, harmful-content and information-security safeguards where in scope."}, {"sector": "General / other", "provision": "Art. 25(2)(d), (3)", "text": "Retain prescribed user-generated/account/payment/IP data after service ends. Protect and localise covered data, and meet local representative requirements subject to Decree 333’s implementation conditions."}, {"sector": "General / other", "provision": "Art. 41", "text": "Warn users of security risks, prepare incident plans, immediately respond and notify specialised authorities, secure data processing and identify IP addresses; cooperate with authorised technical requests."}, {"sector": "General / other", "provision": "Arts. 44–45", "text": "Previously classified systems retain classification but have 12 months to comply with corresponding security requirements; existing licensed services retain licence validity to expiry."}], "supplemental": [{"title": "Original law and gazette dates", "url": "https://congbao.chinhphu.vn/van-ban/luat-so-116-2025-qh15-468678.htm"}, {"title": "December consolidation with future amendment", "url": "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/12/201-vbhn-vpqh.signed.pdf"}, {"title": "Implementing decree", "url": "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-333-2026-nd-cp-470335.htm"}]},
 "VN-CYBER-333-2026":{"source": "https://congbaocdn.chinhphu.vn/180507251028987904/2026/9/4/470335-1787890927_v1_1788486330_signed.pdf", "scope": "Implements cybersecurity law including account verification, platform interventions and local storage for internet services.", "authority": "Ministry of Public Security", "tierNote": "In force 19 August 2026. Domestic localisation mandatory for specified data; foreign social networks, online games and other listed services subject to Art. 19(3) enforcement trigger, not blanket immediate local office requirement.", "points": [{"sector": "Social media", "provision": "Art. 16(2)", "text": "Authenticate by Vietnamese mobile number; if absent use personal ID or lawful electronic ID. Commercial live streams require personal ID. Only verified accounts may post, share or interact."}, {"sector": "Social media", "provision": "Art. 16(3–4)", "text": "Respond to valid information requests within 24h (three hours for specified emergencies); restrict, remove violating content/apps within 24h, six hours for national-security emergencies."}, {"sector": "Social media", "provision": "Art. 16(4)(d–e)", "text": "Three violations within 30 days: visibility restriction/lock up to 60 days; ten within 90 days: up to 180 days. Indefinite restrictions apply on listed grounds, including continued violation after three temporary locks; restoration possible when grounds cease."}, {"sector": "Video games", "provision": "Art. 19(3)", "text": "Online games and social networks are expressly listed for foreign data localisation and legal branch/office requirements where service misuse and three written requests over at most six months remain unresolved."}, {"sector": "General / other", "provision": "Art. 16(6), 20(3)", "text": "Keep retrievable system logs for at least twelve months, including account, login/logout, IP/source port and content-processing logs."}, {"sector": "General / other", "provision": "Arts. 19–20", "text": "Domestic firms store specified local user data in Vietnam; foreign firms meeting trigger must comply within 12 months of Minister’s decision; storage minimum 24 months and local office until covered activity ceases."}, {"sector": "General / other", "provision": "Art. 19(3)(b)", "text": "Report force majeure within three working days; 25 working days to find remediation."}, {"sector": "General / other", "provision": "Art. 31", "text": "Pending valid security appraisal/assessment applications filed before commencement continue under Decree 53/2022."}], "supplemental": [{"title": "Gazette publication", "url": "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-333-2026-nd-cp-470335.htm"}, {"title": "Parent Law", "url": "https://congbao.chinhphu.vn/van-ban/luat-so-116-2025-qh15-468678.htm"}]},
 "VN-CYBER-330-2026":{"source": "https://congbaocdn.chinhphu.vn/180507251028987904/2026/9/4/470339-1787824085_v1_1788483945_signed.pdf", "scope": "Administrative cybersecurity and personal-data violations by organisations and individuals, including social networks, online content platforms and covered online services.", "authority": "Competent cybersecurity and personal-data authorities", "tierNote": "Art. 7: cybersecurity listed amounts are individual fines (organisations ×2; cap VND200m). Personal-data listed amounts are organisation fines; general maximum VND3bn, separate revenue-related maxima for cross-border transfers/data sales.", "points": [{"sector": "Social media", "provision": "Art. 29", "text": "Verify and secure accounts (organisation fine VND60–100m); fulfil lawful removal, suspension and localisation orders (VND100–140m); remedies include service/connectivity stop or app-store removal for specified violations."}, {"sector": "Social media", "provision": "Art. 31(1),(3)", "text": "Control harmful content, prevent sharing/remove, display warnings, detect direct child account creation, provide guardian registration/supervision features and disable identified child-created accounts when ordered (VND50–100m organisation). Failure to cooperate on child rights VND140–200m."}, {"sector": "Social media", "provision": "Art. 65", "text": "Disclose data collection, privacy policy and user controls; allow cookie/tracking refusal, access/correction/deletion and reporting (VND50–70m). Avoid unlawful ID-image demands, covert access and excess collection (VND70–150m); suspension up to six months."}, {"sector": "Video games", "provision": "Arts. 29, 31", "text": "Covered game services are within underlying cyber law and implementing decree; child-account and moderation failures subject to applicable sanctions, separate from game playtime fines in Decree 98."}, {"sector": "General / other", "provision": "Art. 60", "text": "Age verification and consent failures VND30–50m; under seven guardian consent, seven+ simultaneous child and representative consent subject to statutory exceptions. Unlawful publication or continued processing VND50–100m; failure to erase when required VND100–200m."}, {"sector": "General / other", "provision": "Art. 63", "text": "Consent and opt-out for targeted ads; no ads based on personal data of under-16s without legal representative consent (VND50–70m); possible advertising suspension and deletion of unlawfully acquired data."}], "supplemental": [{"title": "Official gazette publication", "url": "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-330-2026-nd-cp-470339.htm"}, {"title": "Cybersecurity Law", "url": "https://congbao.chinhphu.vn/van-ban/luat-so-116-2025-qh15-468678.htm"}, {"title": "Implementing decree", "url": "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-333-2026-nd-cp-470335.htm"}]},

 "VN-DECREE-174-2026":{"source": "https://congbaocdn.chinhphu.vn/180507251028987904/2026/6/5/469616-1780456267_v1_1780620736_signed.pdf", "scope": "Administrative sanctions on domestic/cross-border social networks and G1 / G2–G4 online game providers; effective 1 July 2026.", "authority": "Competent communications, IT and administrative authorities", "tierNote": "Art. 4(3): organisational amounts in Ch. II–VI; individual generally half, except Art. 101. G1 more severe than G2–G4 for many operational breaches. Sanctions are statutory powers, not a specific actual case.", "points": [{"sector": "Social media", "provision": "Arts. 94(1–3), 97", "text": "Domestic platforms: disclose agreement and distribution process, verify accounts, report, connect monitoring; failures VND20–30m. Ordered removal/locking/info failure VND30–50m; specified forbidden content VND50–70m. Cross-border duties and comparable fines include child-inappropriate content warnings."}, {"sector": "Video games", "provision": "Art. 98(3–5)", "text": "G2–G4 without release notice VND50–70m; without service certificate VND70–100m. G1 without release decision VND70–100m, service licence VND150–170m; remedies include domain/app recovery and unlawful gains."}, {"sector": "Video games", "provision": "Art. 99(1)", "text": "Provide required website, licence code in app/website description and reports; notify cessation 90 days publicly and 15 days in writing to authority. Violations VND10–20m."}, {"sector": "Video games", "provision": "Art. 99(2),(3)", "text": "Age classification and health warnings, preserve user rights/dispute channels, no advertising before release authorisation, account details/phone verification, records and approved game content; G2–G4 VND20–40m, G1 VND40–60m."}, {"sector": "Video games", "provision": "Art. 99(2)(h–m),(3)(h–m)", "text": "Maintain accessible player payment records, lawful payment providers, under-18 playtime limits, in-game/forum moderation and lawful game-card handling; same tier-specific fines."}, {"sector": "Video games", "provision": "Art. 99(2)(p–q),(3)(p–q)", "text": "No real-money or real-world prizes embedded in game promotions; virtual items, units and points must follow approved scenario."}, {"sector": "Video games", "provision": "Art. 99(4–5)", "text": "Prohibited content, casino/card-game simulation and allowing player-to-player virtual-item/unit/point trades face VND60–80m; external conversion into money, cards or tradeable real-world things VND170–200m. Not a blanket loot-box prohibition."}, {"sector": "Video games", "provision": "Art. 99(6)", "text": "Specified server, prohibited content and cash-out violations can suspend game publication for one to three months; confiscation applies to specified high-tier violations."}], "supplemental": [{"title": "Official gazette metadata", "url": "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-174-2026-nd-cp-469616.htm"}, {"title": "Child-protection sanctions complement", "url": "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-98-2026-nd-cp-469274.htm"}]},

 "BR-MJSP-1048-2025":{"source": "https://bibliotecadigital.mj.gov.br/bitstream/1/15993/2/PRT_GM_2025_1048.pdf", "scope": "Electronic games, apps, online services and other classifiable works distributed in Brazil; only digital scope reviewed here.", "authority": "MJSP classification authority", "tierNote": "Seven informational age ratings: unrestricted (L), 6, 10, 12, 14, 16 and 18. Four thematic axes: sex/nudity, violence, drugs and interactivity; rating is not itself a blanket access prohibition.", "points": [{"sector": "Social media", "provision": "Arts. 48–50, 55", "text": "Apps in participating digital stores, including social media and messaging, use IARC/self-rating or prior classification; show Brazilian age rating/descriptors at installation, login or launch and in terms. Third-party posts inform the service rating, not individual dynamic labels."}, {"sector": "Social media", "provision": "Arts. 51–52", "text": "Assess adult-directed advertising, user interactions, livestreams, purchases, personal data, geolocation, recommendations, notifications, engagement and potentially compulsive features in classification."}, {"sector": "Video games", "provision": "Arts. 43–44", "text": "Do not market an unclassified game; submit description and representative game material through Classind unless authorised rating system applies. Display age symbols and content descriptors; reassess material changes affecting classification."}, {"sector": "Video games", "provision": "Arts. 45–47", "text": "Digital-only games may self-classify through IARC or another approved system; authority samples and corrects classifications. Demos need temporary self-classification. Physical IARC module exception applies only once operational."}, {"sector": "Video games", "provision": "Art. 52(IX, XV, XIX)", "text": "Assess online purchases, real-world wagering inducements, variable rewards, gamification and limited-time promotions as interactive risk factors. Separate ECA Digital loot-box access restrictions still apply."}, {"sector": "AI companions", "provision": "Arts. 48(V), 53", "text": "AI applications are within the app classification framework; assess relevant AI-enabled features for fundamental rights, privacy, data protection, reliability, transparency and accountability."}, {"sector": "General / other", "provision": "Arts. 54, 56–57", "text": "Apply practical-guide methodology; keep representative details current. Editorial control, accessible age assurance, parental controls and restrictions on children’s access inform the final rating."}], "supplemental": [{"title": "Official ministry record", "url": "https://bibliotecadigital.mj.gov.br/handle/1/15993?locale=pt_BR"}, {"title": "ECA implementation decree", "url": "https://legis.senado.gov.br/norma/42908005/publicacao/42908281"}]},
 "BR-MCI-12975-2026":{"source": "https://www2.camara.leg.br/legin/fed/decret/2026/decreto-12975-20-maio-2026-799136-publicacaooriginal-179396-pe.html", "scope": "Internet connection and application providers; enhanced content duties for intermediaries of third-party content.", "authority": "ANPD; consumer authorities within their competence", "tierNote": "No fixed risk classes. Art. 16-P permits differentiated rules by size, influence, technical state and risk. Arts. 16-B–J exclude email, private interpersonal messaging and restricted-group video calls, not public channels.", "points": [{"sector": "Social media", "provision": "Arts. 16-A, 20-A", "text": "Maintain Brazilian seat and legal representative with authority to respond to regulators/courts and penalties; publicly accessible complaint channel, terms and procedural rules. Prevent artificial networks distributing unlawful content."}, {"sector": "Social media", "provision": "Arts. 16-B–C", "text": "Prevent mass circulation and promptly remove enumerated criminal material, including child exploitation and incitement to self-harm; diligently manage systemic risks and provide regulator evidence. Isolated illegal content alone is not systemic failure."}, {"sector": "Social media", "provision": "Arts. 16-D–F", "text": "Receive substantiated notices, acknowledge, evaluate and give specific reasons/appeal routes to affected parties; communicate decisions on review and prevent abusive notices."}, {"sector": "Social media", "provision": "Arts. 16-G–J", "text": "Remove notified criminal content except crimes against honour; reasoned reasonable doubt can justify retention. Honour and exempt-service liability generally requires specific court order; identical adjudicated replicas may be removed on notice. Report identified crimes to authorities."}, {"sector": "Social media", "provision": "Arts. 16-K–N", "text": "Screen paid advertisements and amplification; presumptive liability for unlawful paid or artificial distribution unless diligent timely removal demonstrated. Retain ad/advertiser records one year after circulation; remove notified deceptive or abusive ads."}, {"sector": "Video games", "provision": "Arts. 16-A–P", "text": "Games with third-party content or public community features are not categorically exempt; apply duties by functionality. Private communications exception does not excuse separate ECA obligations. No standalone loot-box rule here."}, {"sector": "AI companions", "provision": "Arts. 16-P, 20-A", "text": "AI-enabled internet applications may be covered by the same functional test; reporting threshold is separately specified by ANPD Decision 226."}, {"sector": "General / other", "provision": "Art. 15-A", "text": "Preserve origin logical port with logs when necessary to uniquely identify the source terminal or next network hop; each provider has an independent duty."}], "supplemental": [{"title": "Senate legal text", "url": "https://legis.senado.gov.br/norma/43306825/publicacao/43309287"}, {"title": "ANPD implementation", "url": "https://www.gov.br/anpd/pt-br/assuntos/marco-civil-da-internet"}, {"title": "PDL 470 status", "url": "https://www25.senado.leg.br/web/atividade/materias/-/materia/174299"}]},
 "BR-WOMEN-12976-2026":{"source": "https://www2.camara.leg.br/legin/fed/decret/2026/decreto-12976-20-maio-2026-799137-publicacaooriginal-179397-pe.html", "scope": "Internet applications, including public third-party content intermediation and AI-based services.", "authority": "ANPD", "tierNote": "Art. 10 AI safeguards are graduated by traffic and application risk; interim notice deadlines differentiate manifestly illegal content, other digital violence and intimate content.", "points": [{"sector": "Social media", "provision": "Art. 4", "text": "Public content intermediaries must adopt appropriate preventative and removal systems against enumerated violence against women; systemic failures can trigger liability, unlike an isolated item alone. Supply evidence of measures to authorities."}, {"sector": "Social media", "provision": "Arts. 5–6", "text": "Dedicated notice channel with Ligue 180 contacts; validate notice, acknowledge, give reasoned removal or retention and appeal options, communicate review outcome. Reasoned reasonable doubt can justify retention."}, {"sector": "Social media", "provision": "Art. 7", "text": "Remove unauthorised intimate content within two hours of valid victim/representative notice. Dedicated free tracking channel; application-wide removal and digital marking against reupload subject to implementing rules."}, {"sector": "Social media", "provision": "Art. 8", "text": "Act proactively and proportionately to reduce visibility of coordinated attacks on women; prioritise political violence and attacks on women in public-facing professional roles."}, {"sector": "Social media", "provision": "Art. 12", "text": "Pending specific rules, remove or give reasoned retention within six hours for manifestly illegal content under Art. 4, 24 hours for other covered violence; resolve contestation within 24 hours. Intimate content retains two-hour rule."}, {"sector": "Video games", "provision": "Arts. 4–8", "text": "Online games with covered public user-generated interactions receive the applicable service-based duties; not a general game classification or monetisation rule."}, {"sector": "AI companions", "provision": "Arts. 9–10", "text": "Do not generate or alter a third party’s intimate content through AI or equivalent technology. AI providers must implement technical/procedural request blocking as specified by regulator, graduated by traffic and risk."}, {"sector": "General / other", "provision": "Arts. 13–14", "text": "Preserve and forward information needed for authorities to identify identified crime or unlawful conduct; regulatory investigation and sanctions fall to ANPD."}], "supplemental": [{"title": "ANPD implementation", "url": "https://www.gov.br/anpd/pt-br/assuntos/marco-civil-da-internet"}, {"title": "PDL 466 status", "url": "https://www25.senado.leg.br/web/atividade/materias/-/materia/174291"}]},
 "BR-ANPD-SCOPE-2026":{"source": "https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-fornecedores-de-produtos-ou-servicos-de-tecnologia-da-informacao.pdf/@@display-file/file", "scope": "Providers of digital products/services for children or likely accessed by them in Brazil, including offshore offerings.", "authority": "ANPD", "tierNote": "Guidance, not a new law. Likely access requires cumulative attraction/likelihood of use, easy access and significant risks, informed by the child’s best interests. Duties proportionate to service risk, business model, reach, size and moderation influence.", "points": [{"sector": "Social media", "provision": "Guide pp. 15–17, 29–42", "text": "Social networks are generally presumed likely accessed by minors, subject to case facts. An adult-only declaration or age check alone does not automatically remove coverage."}, {"sector": "Video games", "provision": "Guide pp. 7–14, 29–42", "text": "Games available in Brazil may fall within the framework even if made offshore; examine appeal, accessibility and material risks together, including interactions and reward features."}, {"sector": "AI companions", "provision": "Guide pp. 7–14", "text": "Technology-neutral functional scope includes emerging products meeting the statutory criteria; no separate companion-specific obligation introduced by this guide."}, {"sector": "General / other", "provision": "Guide pp. 11–14", "text": "Digital service includes distance supply, electronic operation and individual user request; examine all criteria rather than product label alone."}, {"sector": "General / other", "provision": "Guide pp. 17–23", "text": "App stores and operating systems have distinct structural obligations, including age-signal provision and safeguards; role in distribution influences responsibility."}, {"sector": "General / other", "provision": "Guide pp. 43–51", "text": "Prevention is proactive: identify and assess risk before and during operation, adopt effective measures and continually evaluate and improve them."}, {"sector": "General / other", "provision": "Guide pp. 52–58", "text": "Protect minors with safer defaults, appropriate disclosure and security; document effectiveness and publish transparency reports where the statute requires."}], "supplemental": [{"title": "Official release", "url": "https://www.gov.br/anpd/pt-br/assuntos/noticias/anpd-publica-guia-que-esclarece-quem-deve-cumprir-e-quais-sao-as-responsabilidades-das-plataformas-na-protecao-de-criancas-e-adolescentes"}, {"title": "ECA Digital", "url": "https://www.gov.br/anpd/pt-br/assuntos/eca-digital"}]},
 "BR-ANPD-AGE-2026":{"source": "https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-mecanismos-de-afericao-de-idade.pdf/@@download/file", "scope": "ECA Digital product/service providers; layered app-store/OS and downstream responsibilities.", "authority": "ANPD", "tierNote": "Guidance interpreting binding ECA rules, not standalone binding regulation. Low risk: no age check when unnecessary. Moderate: age-appropriate defaults and parental controls; assess need for assurance. High (legally prohibited for under-18s): reliable verification before access, including paid loot boxes.", "points": [{"sector": "Social media", "provision": "Guide II, table pp. 34–36", "text": "Downstream social services use age signals to link under-16 accounts to guardians and offer parental supervision through minority; supplement where risk or unreliable signal requires. Certain low-risk/small providers may be exempt from signal receipt."}, {"sector": "Video games", "provision": "Guide pp. 36, 43; Decree Art. 23", "text": "Verify age effectively before access to paid loot-box features. Separate check not required for games without those features or where access is fully blocked by default. Not a blanket game ban. Restrict covered interactions for guardian consent."}, {"sector": "General / other", "provision": "Guide II", "text": "App stores and operating systems establish initial age band, securely share only necessary age attributes (not identity/exact birthdate/profiling); declared minority may suffice to activate protections."}, {"sector": "General / other", "provision": "Guide I–II", "text": "Self-declaration or an unverified ID number is insufficient for prohibited access; combine verification, estimation and inference in layers, escalating where uncertain. Longitudinal inference is complementary."}, {"sector": "General / other", "provision": "Guide II", "text": "When a retailer/platform signal conflicts with own check, default to lower age, with accessible correction and contestation. Age assurance is not identity verification."}, {"sector": "General / other", "provision": "Guide III–IV", "text": "Apply proportionate, tested, fraud-resistant, privacy-preserving, inclusive, transparent, auditable and interoperable methods. Use safety margins for estimates; minimise data and prefer reusable verifiable credentials where appropriate."}], "supplemental": [{"title": "Federal Secom confirmation", "url": "https://www.gov.br/secom/pt-br/acompanhe-a-secom/noticias/2026/12/anpd-publica-guia-sobre-mecanismos-de-afericao-de-idade-e-estende-prazo-para-plataformas-se-adaptarem/"}, {"title": "ANPD implementation schedule", "url": "https://www.gov.br/anpd/pt-br/assuntos/eca-digital"}, {"title": "Council vote", "url": "https://www.gov.br/anpd/pt-br/assuntos/deliberacoes-do-conselho-diretor/circuitos-deliberativos-ano-2026/cd-38-2026-votos.pdf/@@display-file/file"}]},
 "BR-ANPD-226-2026":{"source": "https://www.gov.br/anpd/pt-br/assuntos/relatorios-transparencia/sei_0384262_despacho_decisorio_cd_anpd_226.pdf/@@display-file/file", "scope": "Annual Marco Civil reporting and separate semiannual ECA Digital reporting.", "authority": "ANPD", "tierNote": "Distinct thresholds: annual MCI reporting for third-party content intermediaries, including AI-based providers, with >5m Brazilian monthly active users individually or group-wide; ECA Art. 31 >1m registered under-18s. Other substantive duties still apply.", "points": [{"sector": "Social media", "provision": "Item 1(II–V, VII)", "text": "Publish first annual MCI report by 1 March 2027 for 20 July–31 December 2026; include earlier 2026 data if systematised. Later reports by 1 March for calendar year."}, {"sector": "Social media", "provision": "Item 1(VI, IX)", "text": "Report risk methods and outcomes, notice volumes by channel/notifier/content, removals and retention, appeals/reconsideration, proactive moderation, ad screening/removal, and fraudulent-ad notices/outcomes; explain counting methods and denominators."}, {"sector": "Video games", "provision": "Item 2(I–III)", "text": "Covered game providers with >1m registered minors remain subject to ECA semiannual reporting. First-half report deadline 1 September; second-half 1 March (formerly 1 August and 1 February)."}, {"sector": "AI companions", "provision": "Item 1(IV, X)", "text": "AI-based content-intermediating apps fall within MCI threshold. Exempt services under Art. 16-O have limited notice/ad reporting; no paid advertising tool may be expressly declared."}, {"sector": "General / other", "provision": "Item 1(VII–VIII)", "text": "Use dated single Portuguese report, accessible on provider website; aggregate and omit personal data/private messages/identifying material. Send copy to ANPD. Combined MCI and ECA report is permitted if obligations distinguished."}], "supplemental": [{"title": "Official announcement", "url": "https://www.gov.br/anpd/pt-br/assuntos/noticias/anpd-publica-orientacoes-sobre-relatorios-de-transparencia-do-mci-e-atualiza-cronograma-dos-relatorios-do-eca-digital"}, {"title": "ANPD reporting page", "url": "https://www.gov.br/anpd/pt-br/assuntos/relatorios-transparencia"}]},
 "BR-PDL-470-2026":{"source": "https://www25.senado.leg.br/web/atividade/materias/-/materia/174299", "scope": "Proposed congressional suspension of an executive decree; no new provider duty.", "authority": "Federal Congress", "tierNote": "Not enacted. Suspension would take effect only if legislated and published; the challenged decree remains operative absent a verified suspension.", "points": [{"sector": "Social media", "provision": "Proposal Arts. 1–2", "text": "Would suspend Decree 12.975/2026; no alternative operative platform duties in this proposal."}], "supplemental": [{"title": "Initial text", "url": "https://legis.senado.leg.br/sdleg-getter/documento/download/97af63cd-9eb6-45c4-98f9-88dd279ee73f?ts=1797969449164&disposition=inline"}]},
 "BR-PDL-466-2026":{"source": "https://www25.senado.leg.br/web/atividade/materias/-/materia/174291", "scope": "Proposed congressional suspension of an executive decree; no new provider duty.", "authority": "Federal Congress", "tierNote": "Not enacted. Suspension would take effect only if legislated and published; the challenged decree remains operative absent a verified suspension.", "points": [{"sector": "Social media", "provision": "Proposal Arts. 1–2", "text": "Would suspend Decree 12.976/2026; no alternative operative platform duties in this proposal."}], "supplemental": [{"title": "Initial text", "url": "https://legis.senado.leg.br/sdleg-getter/documento/download/93418bad-f8c0-4bc8-9f14-850cdf0bdc0f?disposition=inline"}]},
 "KR-BILL-2221679-2026":{"source": "https://opinion.lawmaking.go.kr/gcom/nsmLmSts/out/2221679/detailRP", "scope": "Proposed online service obligations described in official proposal summary; final scope and implementing rules not established.", "authority": "National Assembly; competent statutory regulator if enacted", "tierNote": "Pending proposal, not binding law. Qualifying providers; thresholds and exact draft text not verified.", "points": [{"sector": "Social media", "provision": "Proposed Art. 2", "text": "Define social network services and personalised recommendations."}, {"sector": "Social media", "provision": "Proposed Arts. 42-4–42-6", "text": "Require qualifying providers to verify user age; check guardian consent before under-14 registration."}, {"sector": "Social media", "provision": "Proposed Arts. 42-4–42-6", "text": "Limit daily personalised recommendations for under-14 users and stop recommendations once the limit is reached."}, {"sector": "Social media", "provision": "Proposed Arts. 42-4–42-6", "text": "Restrict private direct contact from persons whom a youth has not permitted to contact them."}]},
 "KR-BILL-2221711-2026":{"source": "https://opinion.lawmaking.go.kr/gcom/nsmLmSts/out/2221711/detailRP", "scope": "Proposed online service obligations described in official proposal summary; final scope and implementing rules not established.", "authority": "National Assembly; competent statutory regulator if enacted", "tierNote": "Pending proposal, not binding law. Qualifying providers; thresholds and exact draft text not verified.", "points": [{"sector": "Social media", "provision": "Proposed Art. 2(1)(3-4,3-5)", "text": "Define social media services and personalised recommendation systems."}, {"sector": "Social media", "provision": "Proposed Arts. 42-4–42-5", "text": "Require qualifying large social-media providers to verify age and prohibit personalised recommendations based on youth users’ behavioural data."}, {"sector": "Social media", "provision": "Proposed Art. 76(4)(3-2,3-3)", "text": "Provide administrative fines for breaches; amount and precise exceptions not established from official summary."}]},
 "KR-BILL-2217734-2026":{"source": "https://opinion.lawmaking.go.kr/gcom/nsmLmSts/out/2217734/detailRP", "scope": "Proposed online service obligations described in official proposal summary; final scope and implementing rules not established.", "authority": "National Assembly; competent statutory regulator if enacted", "tierNote": "Pending proposal, not binding law. Exact coverage and exceptions require original bill text.", "points": [{"sector": "Social media", "provision": "Proposed Art. 2(1)(14–16)", "text": "Define social networking, algorithmic personalised recommendations and features designed to increase time spent; latter scopes to be prescribed."}, {"sector": "Social media", "provision": "Proposed Art. 42-4", "text": "Restrict personalised recommendations and engagement-driving features by default for minor accounts; permit exceptions prescribed by presidential decree."}, {"sector": "Social media", "provision": "Proposed Art. 42-5(1–2)", "text": "Provide youth users overdependence and mental-health warnings and understandable information about protection settings, recommendation operation and disabling mechanisms."}, {"sector": "Social media", "provision": "Proposed Art. 41(1)(4)", "text": "Provide policy support for prevention of excessive youth social-network use."}, {"sector": "Social media", "provision": "Proposed Art. 76(3)(3-2,3-3)", "text": "Create administrative fines for breaches of youth-protection obligations; exact amounts not confirmed from official summary."}]},
 "KR-BILL-2224274-2026":{"source": "https://opinion.lawmaking.go.kr/gcom/nsmLmSts/out/2224274/detailRP", "scope": "Proposed online service obligations described in official proposal summary; final scope and implementing rules not established.", "authority": "National Assembly; competent statutory regulator if enacted", "tierNote": "Pending proposal, not binding law. Exact coverage and exceptions require original bill text.", "points": [{"sector": "Social media", "provision": "Proposed Art. 44-7(4)", "text": "Add illegal narcotics-related online information to fast-track procedures. Within seven days of an eligible central authority request, review and issue a corrective demand; where not followed, the commission must order handling of the content."}, {"sector": "Social media", "provision": "Proposed Art. 32-5(1)(2)", "text": "Extend duties of foreign providers’ domestic agents to implement corrective orders, rather than only acting on document submission."}]},
 'ID-PSE-5-2020':{
   "source": "https://jdih.komdigi.go.id/storage/files/1606874857-Salinan_PM_Kominfo_Nomor_5_Tahun_2020.pdf",
   "scope": "Private electronic system operators serving Indonesia, including domestic and qualifying overseas services.",
   "authority": "Komdigi",
   "tierNote": "General PSE duties; additional user-generated content and specified cloud-provider exceptions. No blanket game prohibition.",
   "points": [
     {
       "sector": "Social media",
       "provision": "Arts. 9–10",
       "text": "Provide Indonesian-language usage instructions; prevent prohibited material and dissemination. User-generated content operators must establish governance and accessible public reporting."
     },
     {
       "sector": "Social media",
       "provision": "Art. 10",
       "text": "Respond to reports, investigate or seek verification, notify the uploader and reject unsupported prohibited-content reports."
     },
     {
       "sector": "Social media",
       "provision": "Arts. 14–16",
       "text": "Observe applicable takedown orders within 24 hours, or within four hours for urgent categories; noncompliance can result in warnings, fines under applicable rules or access blocking."
     },
     {
       "sector": "Video games",
       "provision": "Arts. 2–5",
       "text": "Online game and other covered content service operators register electronic systems before operating, including qualifying foreign operators serving Indonesia."
     },
     {
       "sector": "General / other",
       "provision": "Arts. 6–8",
       "text": "Maintain registration information and comply with administrative registration requirements; nonregistration can cause access blocking."
     },
     {
       "sector": "General / other",
       "provision": "Art. 11",
       "text": "UGC liability exception depends on governance, reporting and compliance with removal obligations; it is not blanket immunity."
     },
     {
       "sector": "General / other",
       "provision": "Art. 47 as amended",
       "text": "Registration transition runs six months from applicable OSS risk-based system commencement, not a new 2026 deadline."
     }
   ],
   "supplemental": [
     {
       "title": "2021 amendment",
       "url": "https://jdih.komdigi.go.id/storage/files/1622448768-Salinan_PM_Kominfo_Nomor_10_Tahun_2021_JDIH.pdf"
     }
   ]
 },
 'ID-GAME-LICENSING-15-2025':{
   "source": "https://jdih.komdigi.go.id/storage/files/1761214807-PM_KOMDIGI_15_TAHUN_2025_PENGUNDANGAN.pdf",
   "scope": "Software publishing and game publishers within applicable risk-based business licensing and IGRS standards.",
   "authority": "Komdigi",
   "tierNote": "Annex I specifies business activity KBLI 58200; Annex II IGRS certification. Not an across-the-board monetisation ban.",
   "points": [
     {
       "sector": "Video games",
       "provision": "Annex I · KBLI 58200",
       "text": "Meet applicable PSE private registration and game classification business-support licensing (PB UMKU) requirements."
     },
     {
       "sector": "Video games",
       "provision": "Annex II · pp. 137–138",
       "text": "Apply for Indonesian Game Rating System certification online with self-assessment."
     },
     {
       "sector": "Video games",
       "provision": "Annex II",
       "text": "Identify the publisher and contact details, game title, distribution, genre, release, version, game description and gameplay."
     },
     {
       "sector": "Video games",
       "provision": "Annex II",
       "text": "Provide required screenshots/content samples, access link and information about game monetisation for classification."
     },
     {
       "sector": "Video games",
       "provision": "Annex II",
       "text": "Undergo conformity verification by classification testers and obtain the Directorate-General certificate where requirements are met."
     },
     {
       "sector": "Video games",
       "provision": "Annex I",
       "text": "Comply with activity standards and applicable periodic reporting."
     }
   ],
   "supplemental": [
     {
       "title": "Official JDIH metadata",
       "url": "https://jdih.komdigi.go.id/produk_hukum/view/id/985/t/peraturan%2Bmenteri%2Bkomunikasi%2Bdan%2Bdigital%2Bnomor%2B15%2Btahun%2B2025"
     }
   ]
 },
 'ID-GAME-INDUSTRY-19-2024':{
   "source": "https://peraturan.bpk.go.id/Download/336212/Salinan%20Perpres%20Nomor%2019%20Tahun%202024.pdf",
   "scope": "Government, regions and stakeholders involved in national game industry development.",
   "authority": "National coordination team and participating ministries",
   "tierNote": "Government programme, not platform compliance tier or new game monetisation restriction.",
   "points": [
     {
       "sector": "Video games",
       "provision": "Arts. 2–3",
       "text": "Use the national programme as guidance for sector policy, development planning and stakeholder implementation."
     },
     {
       "sector": "Video games",
       "provision": "Art. 4",
       "text": "Government and regions may collaborate with education, business, industry, communities and media."
     },
     {
       "sector": "Video games",
       "provision": "Arts. 5–9",
       "text": "Establish inter-ministerial coordination, planning, implementation and oversight of the game industry acceleration programme."
     },
     {
       "sector": "Video games",
       "provision": "Annex",
       "text": "Track programme measures and follow-up implementing instruments separately; no direct universal provider duty inferred from programme goals."
     }
   ],
   "supplemental": []
 },
 'ID-PP-17-2025':{
   "source": "https://peraturan.bpk.go.id/Download/377994/PP%20Nomor%2017%20Tahun%202025.pdf",
   "scope": "Electronic system operators whose connected products, services or features target or are likely accessed by children.",
   "authority": "Komdigi",
   "tierNote": "High risk if any statutory risk is high; low only if all are low. Age bands 3–5, 6–9, 10–12, 13–15 and 16–17. Under 13: eligible child-designed low-risk accounts; 13–15: low risk; 16–17: any risk, with applicable guardian consent.",
   "points": [
     {
       "sector": "Social media",
       "provision": "Arts. 4–6, 20–21",
       "text": "Assess child access and risk by feature; enforce age eligibility and parental supervision."
     },
     {
       "sector": "Social media",
       "provision": "Arts. 7–9",
       "text": "Obtain guardian consent before access. A 17-year-old may consent subject to notification seeking guardian confirmation; refusal invalidates consent and requires deletion."
     },
     {
       "sector": "Social media",
       "provision": "Arts. 10–11",
       "text": "Default to highest child privacy, provide accessible explanations and preserve protective settings on updates or reset to high."
     },
     {
       "sector": "Video games",
       "provision": "Arts. 4–6, 17–19",
       "text": "Assess game features for stranger contact, harmful content, consumer exploitation, data, addiction and health risks; prohibit manipulative designs causing harm or excessive data collection."
     },
     {
       "sector": "Video games",
       "provision": "Arts. 20–22",
       "text": "Apply risk-proportionate age verification and guardian controls; do not assume every game is high risk."
     },
     {
       "sector": "General / other",
       "provision": "Arts. 12–16",
       "text": "Provide education, annual reporting and age-appropriate choice; restrict third-party processing and protect connected-toy data."
     },
     {
       "sector": "General / other",
       "provision": "Arts. 18–19",
       "text": "Disable precise location by default except narrowly necessary uses; restrict profiling subject to statutory child-interest and integral-feature exceptions and safeguards."
     },
     {
       "sector": "General / other",
       "provision": "Art. 22",
       "text": "Limit verification data to age checks, delete afterwards unless legally retained, allow challenge/correction; apply child privacy protection to all users if age cannot be verified."
     },
     {
       "sector": "General / other",
       "provision": "Art. 49",
       "text": "Adjust within two years from promulgation, subject to earlier implementing deadlines."
     }
   ],
   "supplemental": [
     {
       "title": "Official promulgation metadata",
       "url": "https://peraturan.bpk.go.id/Details/316698/pp-no-17-tahun-2025"
     }
   ]
 },
 'ID-PERMEN-9-2026':{
   "source": "https://jdih.komdigi.go.id/index.php/produk_hukum/unduh/id/1007/t/peraturan%2Bmenteri%2Bkomunikasi%2Bdan%2Bdigital%2Bnomor%2B9%2Btahun%2B2026",
   "scope": "Operators of child-directed or likely child-accessible products, services and features.",
   "authority": "Komdigi",
   "tierNote": "High risk if any of seven statutory factors high; networking/social platforms default high unless ministry determines otherwise. Under-16 accounts in designated high-risk groups deactivate; low-risk age bands and guardian requirements remain.",
   "points": [
     {
       "sector": "Social media",
       "provision": "Art. 30",
       "text": "Treat social networking and social media as high risk unless documented assessment and ministerial determination establish otherwise; deactivate covered under-16 accounts."
     },
     {
       "sector": "Social media",
       "provision": "Arts. 2–7",
       "text": "Set and communicate minimum age, document assessment before availability, use safety and privacy design and age verification."
     },
     {
       "sector": "Video games",
       "provision": "Arts. 14–15",
       "text": "Assess targeting children with advertisements or paid content, one-time payments/subscriptions, purchase facilities and profit optimisation based on child profiling."
     },
     {
       "sector": "Video games",
       "provision": "Art. 26",
       "text": "On changed risk, evaluate relevant mitigations, potentially in-app purchases, spending controls, paid-content declarations and refunds; these examples are not universal mandates."
     },
     {
       "sector": "Video games",
       "provision": "Art. 30; Decree 140",
       "text": "Initial designation expressly includes Roblox; no blanket designation of every game."
     },
     {
       "sector": "General / other",
       "provision": "Arts. 8–20",
       "text": "Assess statutory risk indicators, including contact, harmful content, consumer exploitation, data, addiction and psychological/physiological harm."
     },
     {
       "sector": "General / other",
       "provision": "Arts. 21–25, 62",
       "text": "Submit accurate risk evidence and contact information for verification; first reports within three months of entry into force."
     },
     {
       "sector": "General / other",
       "provision": "Arts. 26–29",
       "text": "Reassess changed risk, submit new evidence; prior ministerial profile remains until official redetermination. Inform users of minimum-age changes and enable parental supervision."
     }
   ],
   "supplemental": [
     {
       "title": "Official gazette metadata",
       "url": "https://peraturan.bpk.go.id/Details/346040/permenkomdigi-no-9-tahun-2026"
     }
   ]
 },
 'ID-DECREE-140-2026':{
   "source": "https://jdih.komdigi.go.id/index.php/produk_hukum/unduh/id/1008/t/keputusan%2Bmenteri%2Bkomunikasi%2Bdan%2Bdigital%2Bnomor%2B140%2Btahun%2B2026",
   "scope": "Eight named initial high-risk services; subsequent classifications must be verified.",
   "authority": "Komdigi",
   "tierNote": "Designated high-risk services: Instagram, Facebook, Threads, TikTok, YouTube, Bigo Live, Roblox and X. Phased from 28 March 2026; not all gaming services.",
   "points": [
     {
       "sector": "Social media",
       "provision": "Diktum I–II",
       "text": "Update publicly available minimum-age guidelines and deactivate affected under-16 accounts."
     },
     {
       "sector": "Social media",
       "provision": "Diktum II",
       "text": "Provide guidance for affected accounts and handling disputes; report implementation periodically."
     },
     {
       "sector": "Video games",
       "provision": "Annex; Diktum I–II",
       "text": "Roblox is explicitly designated; apply the named-service requirements, not a universal gaming classification."
     },
     {
       "sector": "General / other",
       "provision": "Diktum III–V",
       "text": "Implement in phases, self-assess and follow the applicable ministerial process to change the risk classification."
     }
   ],
   "supplemental": [
     {
       "title": "Issuer record",
       "url": "https://jdih.komdigi.go.id/produk_hukum/view/id/1008/t/keputusan-menteri-komunikasi-dan-digital-nomor-140-tahun-2026"
     }
   ]
 },
 'PH-RA-10173':{
   "source": "https://privacy.gov.ph/Data-Privacy-Act/",
   "scope": "Personal information controllers and processors within statutory territorial scope; cross-sector including social platforms, games and AI.",
   "authority": "National Privacy Commission",
   "tierNote": "Personal vs sensitive personal information (including age); stricter statutory conditions for sensitive data. No general social media age ban.",
   "points": [
     {
       "sector": "Social media",
       "provision": "Ss. 11–12",
       "text": "Process personal data transparently, for legitimate specified purposes and proportionately; establish a lawful processing basis."
     },
     {
       "sector": "Social media",
       "provision": "Ss. 3(l), 13",
       "text": "Age is sensitive personal information; its processing is prohibited unless a specified exception applies, including appropriately specific consent."
     },
     {
       "sector": "Social media",
       "provision": "S. 16",
       "text": "Inform users about processing, access, sources and recipients; enable correction, objection/blocking or removal as applicable and disclose automated processing information."
     },
     {
       "sector": "Video games",
       "provision": "Ss. 11–13",
       "text": "Apply lawful, proportionate collection to player data and age assurance; no automatic game classification or loot-box rule arises from this Act."
     },
     {
       "sector": "General / other",
       "provision": "Ss. 14, 20–21",
       "text": "Maintain appropriate organizational, physical and technical security; controllers remain accountable for subcontractors and personal data transfers."
     },
     {
       "sector": "General / other",
       "provision": "S. 20(f); IRR",
       "text": "Notify NPC and affected people of qualifying breaches under statutory conditions; implementing rules prescribe 72 hours."
     },
     {
       "sector": "General / other",
       "provision": "S. 16; IRR",
       "text": "Support applicable access, correction and other data subject rights; provide information on automated decisions/profiling where prescribed."
     }
   ],
   "supplemental": [
     {
       "title": "Implementing rules",
       "url": "https://privacy.gov.ph/implementing-rules-regulations-data-privacy-act-2012/"
     }
   ]
 },
 'PH-NPC-2024-03':{
   "source": "https://privacy.gov.ph/wp-content/uploads/2024/12/Advisory-2024.12.17-Guidelines-on-Child-Oriented-Transparency-w-SGD.pdf",
   "scope": "Controllers processing children’s personal data, including services not exclusively designed for children.",
   "authority": "National Privacy Commission",
   "tierNote": "Risk-based context-specific guidance under DPA; children are under 18 or older persons within the defined disability exception. No blanket age ban.",
   "points": [
     {
       "sector": "Social media",
       "provision": "S. 2",
       "text": "Consider age assurance appropriate to processing risk; self-declared age may be inadequate for high-risk processing. Explain purpose and use a lawful basis."
     },
     {
       "sector": "Social media",
       "provision": "S. 2",
       "text": "Default child accounts to highest privacy: disable geolocation, private profiles and minimize sharing; provide easily accessible protective controls."
     },
     {
       "sector": "Social media",
       "provision": "S. 3",
       "text": "Provide simple child-friendly notices separate from adult versions, even where products also serve adults."
     },
     {
       "sector": "Video games",
       "provision": "S. 3(E)",
       "text": "Do not use familiar trusted characters to induce unnecessary data disclosure or designs nudging children toward weaker privacy. This is not a loot-box ban."
     },
     {
       "sector": "Video games",
       "provision": "Ss. 2–3",
       "text": "Provide proportionate age assurance and understandable game-specific privacy choices and just-in-time notices."
     },
     {
       "sector": "General / other",
       "provision": "Ss. 2, 5",
       "text": "Assess risks and implement context-specific enhanced security and privacy controls with the child’s best interests primary."
     },
     {
       "sector": "General / other",
       "provision": "S. 3",
       "text": "Explain specific processing, purposes, lawful basis, risks, settings, rights and updates; use layered and just-in-time notices."
     },
     {
       "sector": "General / other",
       "provision": "S. 4",
       "text": "For mandatory breach notification, notify both affected children and guardians in language the children understand."
     },
     {
       "sector": "General / other",
       "provision": "S. 5",
       "text": "Controller remains accountable for outsourced processing."
     }
   ],
   "supplemental": []
 },
 'PH-NPC-2022-04':{
   "source": "https://privacy.gov.ph/wp-content/uploads/2023/05/Circular-2022-04.pdf",
   "scope": "Controllers and processors meeting mandatory registration criteria or operating automated processing systems.",
   "authority": "National Privacy Commission",
   "tierNote": "≥250 employees, ≥1,000 sensitive-data subjects, or risk to rights/freedoms: register all systems. Systems involving processing personal data with automated decisions/profiling always register.",
   "points": [
     {
       "sector": "Social media",
       "provision": "S. 5",
       "text": "Register qualifying social platform systems including systems involving automated decision-making or profiling."
     },
     {
       "sector": "Video games",
       "provision": "S. 5",
       "text": "Register covered game data systems, including systems processing personal data for automated decisions/profiling; no universal game licence requirement."
     },
     {
       "sector": "General / other",
       "provision": "Ss. 5–6",
       "text": "Register own covered systems and identify service-provider systems; non-mandatory non-voluntary entities submit sworn declaration."
     },
     {
       "sector": "General / other",
       "provision": "S. 7",
       "text": "Register new system or inaugural data protection officer within 20 days; update minor amendments or DPO changes within ten days."
     },
     {
       "sector": "General / other",
       "provision": "Ss. 9–14",
       "text": "Apply through NPC platform, submit required registration details and maintain valid registration certificate (one year)."
     },
     {
       "sector": "General / other",
       "provision": "Ss. 26–27",
       "text": "Identify automated decision-making or profiling in registration and notify applicable changes, including methods and logic."
     },
     {
       "sector": "General / other",
       "provision": "Ss. 29–32",
       "text": "Display valid NPC registration seal as prescribed, including main website requirements."
     }
   ],
   "supplemental": []
 },
 'PH-HBN-9461-2026':{
   "source": "https://docs.congress.hrep.online/legisdocs/first_20/CR00348.pdf",
   "scope": "House committee proposal, not a statement of final enrolled obligations.",
   "authority": "Philippine Congress",
   "tierNote": "Pending enactment. House committee version: baseline covered entities (s. 27); designated enhanced safeguarding entities (ss. 3(j), 28) by scale, reach, functionality, systemic impact or repeated reports. Not verified as the final enrolled text.",
   "points": [
     {
       "sector": "Social media",
       "provision": "S. 27(a)(1)–(2)",
       "text": "Proposed reasonable, proportionate and technically feasible risk mitigation; enforce service terms prohibiting child exploitation and synthetic abuse material."
     },
     {
       "sector": "Social media",
       "provision": "S. 27(a)(3)–(5)",
       "text": "Maintain accessible reporting and correction channels, public safety information and corporate child safeguarding standards."
     },
     {
       "sector": "Social media",
       "provision": "S. 27(b)(ii)–(iii)",
       "text": "Proposed removal within 24 hours of specified authority notice, actual knowledge or apparent abuse-material notice; 48 hours for specified other abuse notices. Report resulting restrictions within three days."
     },
     {
       "sector": "Video games",
       "provision": "Ss. 3(u), 27",
       "text": "Where interactive game services meet the broad intermediary or technology-platform definition, apply relevant risk mitigation, reporting and product-use restrictions. Not a game monetisation ban."
     },
     {
       "sector": "AI companions",
       "provision": "Ss. 3(k), 27(a)(2)",
       "text": "Synthetic content and AI-enabled services fall within relevant definitions and proposed service-use safeguards; not a general companion ban."
     },
     {
       "sector": "General / other",
       "provision": "S. 27(b)(i)",
       "text": "Proposed one-year preservation of subscriber/registration information from transaction and content data after competent notice, extendible another year."
     },
     {
       "sector": "General / other",
       "provision": "S. 28(a)",
       "text": "Designated enhanced entities conduct annual or more frequent documented risk assessments, and before material product changes."
     },
     {
       "sector": "General / other",
       "provision": "S. 28(b)–(d)",
       "text": "Designated entities maintain secure authority portal, urgent escalation procedures and safeguarding officer."
     },
     {
       "sector": "General / other",
       "provision": "S. 28(e)–(f)",
       "text": "Designated entities publish transparency reports every six months; covered foreign designated services appoint Philippine legal representative within six months of designation, subject to shorter justified periods."
     }
   ],
   "supplemental": [
     {
       "title": "Indexed Senate procedural record",
       "url": "https://senate.gov.ph/legislative-documents/bills/629178?congress=20th+Congress"
     }
   ]
 },
 'SA-CHILD-M14-2014':{
   "source": "https://www.hrsd.gov.sa/sites/default/files/2024-10/Child%20Protection%20Law.pdf",
   "scope": "General child protection legislation; relevant provisions for child-directed content, not dedicated gaming or social platform licensing.",
   "authority": "Ministry of Human Resources and Social Development and competent authorities",
   "tierNote": "Child under 18; general child protection law. The 2026 draft platform age controls are not part of this verified current text.",
   "points": [
     {
       "sector": "Social media",
       "provision": "Arts. 1, 3(10)",
       "text": "Protect children from abuse and neglect, including exposing them to indecent, criminal or age-inappropriate content."
     },
     {
       "sector": "Social media",
       "provision": "Art. 12, M/72 amendment",
       "text": "Prohibit producing, publishing, displaying, circulating or possessing qualifying child-directed printed, visual or audio material that promotes conduct contrary to specified legal/moral standards or encourages behavioral or ideological deviation."
     },
     {
       "sector": "General / other",
       "provision": "Arts. 13, 22 (reporting)",
       "text": "Do not involve children in recreational activities endangering safety or health; report known child abuse or neglect immediately. No specific video-game rating or monetisation requirement established by these provisions."
     },
     {
       "sector": "General / other",
       "provision": "Arts. 23, 23 bis",
       "text": "Competent authorities address violations; criminal abuse penalties are subject to statutory elements and aggravating circumstances, not a verified platform penalty."
     }
   ],
   "supplemental": [
     {
       "title": "Official issuing/publishing metadata",
       "url": "https://laws.boe.gov.sa/BoeLaws/Laws/LawDetails/2d3cb83a-0379-4cde-8e0b-a9a700f272bd/1"
     }
   ]
 },
 'SA-SHURA-CHILD-ART12-2026':{
   "source": "https://spa.gov.sa/N2761689",
   "scope": "Shura-approved Article 12 proposal; digital platforms/communications connecting children with unknown social environments.",
   "authority": "Shura Council; competent government regulators if enacted",
   "tierNote": "Pending proposal, not enacted. Existing Child Protection Law defines child under 18; the proposed paragraph uses the applicable legal age, with final implementation unverified. No formal platform tiers in approved proposal.",
   "points": [
     {
       "sector": "Social media",
       "provision": "Proposed Art. 12(2)",
       "text": "Prohibit allowing children to use, create, manage or access digital platforms or communication channels connecting them with unknown social environments."
     },
     {
       "sector": "Social media",
       "provision": "Proposed Art. 12(2)",
       "text": "Operators would implement effective access controls, verify age of prospective users/subscribers and prevent persons below the applicable legal age bypassing them."
     },
     {
       "sector": "Video games",
       "provision": "Proposed Art. 12(2)",
       "text": "Interactive game features connecting children to unknown social environments could be within the language; no express universal video-game ban or monetisation requirement in approved proposal."
     },
     {
       "sector": "General / other",
       "provision": "Proposed Art. 12(1)",
       "text": "Retain existing prohibition on qualifying harmful child-directed printed, visual or audio works as separate paragraph."
     },
     {
       "sector": "General / other",
       "provision": "Proposed Art. 12(2)",
       "text": "Relevant government agencies would supervise and monitor entities to implement the proposed restriction."
     }
   ],
   "supplemental": [
     {
       "title": "Official Shura session publication",
       "url": "https://www.shura.gov.sa/wps/wcm/connect/shuraarabic/internet/news/13-07-1448-01"
     },
     {
       "title": "Current Child Protection Law",
       "url": "https://www.hrsd.gov.sa/sites/default/files/2024-10/Child%20Protection%20Law.pdf"
     }
   ]
 },
 'PK-TELCO-CHILD-BILL-2026':{
   "source": "https://senate.gov.pk/uploads/documents/1792477216_478.pdf",
   "scope": "Telecommunication licensees and prescribed child-safe services; proposed amendments to PTA framework.",
   "authority": "Pakistan Telecommunication Authority; Federal Government and child protection bodies",
   "tierNote": "Pending private member bill. Minor under 18; services/classes notified for child-safety measures. Distinct from PECA platform authority and other telecom bills.",
   "points": [
     {
       "sector": "Social media",
       "provision": "Ss. 2, 4",
       "text": "Define child online safety measure and prescribed child-safe service; empower PTA to issue standards, directions and codes covering minors’ privacy, safety and access."
     },
     {
       "sector": "Social media",
       "provision": "Ss. 4–5",
       "text": "Require telecom licensees to implement technically feasible proportionate lawful directions, parental controls, age-based access and safe-search defaults/warnings."
     },
     {
       "sector": "General / other",
       "provision": "S. 5",
       "text": "Require prescribed consumer information on available child-safe options; maintain records, submit compliance reports, undergo audits and include safety duties in licences."
     },
     {
       "sector": "General / other",
       "provision": "Ss. 4, 6",
       "text": "Coordinate with the PECA authority and child protection bodies; safeguard minors’ interests, privacy, safety and development in the licensing framework."
     },
     {
       "sector": "General / other",
       "provision": "S. 23",
       "text": "Treat persistent or material licensee noncompliance with lawful child safety obligations as a statutory contravention."
     },
     {
       "sector": "General / other",
       "provision": "S. 57",
       "text": "Authorise rules for parental controls, notices, coordination, reporting, audits and enforcement. No new game content classification or loot-box obligation in draft."
     }
   ],
   "supplemental": [
     {
       "title": "Official 18 December Senate report",
       "url": "https://senate.gov.pk/uploads/documents/debates/1797921000_860.pdf#page=31"
     },
     {
       "title": "Official private members register",
       "url": "https://senate.gov.pk/en/pbs.php?catid=1&cattitle=Bills&leftcatid=278&subcatid=276"
     }
   ]
 },
 'AE-FD-26-2025':{
   "source": "https://uaelegislation.gov.ae/en/legislations/3912/download",
   "scope": "Platforms operating in or directed to UAE, including social media and games; internet service providers have distinct duties.",
   "authority": "Child Digital Safety Council / NMA / TDRA and competent authorities",
   "tierNote": "Art. 6: platform classifications by type, content, scale and impact to be prescribed by Cabinet; no generic risk tiers inferred. Art. 18 one-year maximum regularization from 1 Jan 2026, possible extension; derived 1 Jan 2027, not verified extension.",
   "points": [
     {
       "sector": "Social media",
       "provision": "Arts. 7–8",
       "text": "Under 13: personal data collection/processing/sharing prohibited unless explicit verifiable parental consent, clear purpose notice, easy withdrawal, minimum authorized access and no commercial targeting or excessive tracking. Age checks proportionate to prescribed platform classification."
     },
     {
       "sector": "Social media",
       "provision": "Art. 10(1)(a–d)",
       "text": "Highest privacy defaults for child accounts; age-based access, filtering, content rating and targeted-advertising controls; disable excessive-engagement features by age."
     },
     {
       "sector": "Social media",
       "provision": "Art. 10(1)(e–f)",
       "text": "Provide parental controls for daily limits and rest/disconnection periods, plus education on excessive use."
     },
     {
       "sector": "Video games",
       "provision": "Arts. 1, 9(1)",
       "text": "Prevent children accessing, participating or registering for online commercial gaming as defined (primarily designed for operator financial return, including gambling/wagering); indirect promotion and data exploitation also prohibited. Not an automatic paid-video-game ban."
     },
     {
       "sector": "Video games",
       "provision": "Art. 9(2)",
       "text": "Platforms and ISPs apply age checks, guardian tools and blocking to prevent access to prohibited commercial games."
     },
     {
       "sector": "General / other",
       "provision": "Art. 10(1)(g–i)",
       "text": "Accessible child-harm reporting; use technical capabilities for proactive detection/removal/reporting; immediately notify competent authorities, provide requested information and comply with removal/report orders."
     },
     {
       "sector": "General / other",
       "provision": "Arts. 10(1)(j), 12",
       "text": "Provide periodic compliance reports/statistics and disclose user/content-management policies according to classification."
     },
     {
       "sector": "General / other",
       "provision": "Art. 7(2–3)",
       "text": "Cabinet to specify permitted under-13 data and consent procedures; any education/health exception requires prescribed decision and privacy safeguards."
     }
   ],
   "supplemental": [
     {
       "title": "Official Gazette metadata",
       "url": "https://uaelegislation.gov.ae/en/legislations/3912"
     }
   ]
 },
 'AE-MEDIA55-2023':{
   "source": "https://uaelegislation.gov.ae/en/legislations/2145/download",
   "scope": "Media establishments and regulated activities, including digital media and interactive/noninteractive video and arcade games developed/distributed within UAE; not blanket intermediary licensing.",
   "authority": "National Media Authority (successor to UAE Media Council) / competent local authorities",
   "tierNote": "Sector and activity based; Art. 19 age-rating criteria apply to artistic works including games. General law does not set game-specific age tiers.",
   "points": [
     {
       "sector": "Social media",
       "provision": "Arts. 8, 14, 17",
       "text": "Obtain applicable media licences/permits for regulated digital-media activities; observe content standards including privacy, avoidance of misleading information and incitement."
     },
     {
       "sector": "Social media",
       "provision": "Art. 20",
       "text": "Clearly identify advertising; prohibit ads violating content standards or harming public interests."
     },
     {
       "sector": "Video games",
       "provision": "Arts. 8(1)(B), 19",
       "text": "Covered game and arcade activities are media activities; apply age-rating criteria approved by the regulator."
     },
     {
       "sector": "Video games",
       "provision": "Arts. 17, 18, 21",
       "text": "Comply with media content, applicable circulation/approval and intellectual-property rules."
     },
     {
       "sector": "General / other",
       "provision": "Arts. 22–24",
       "text": "Cooperate with inspection and licensing oversight; violations may attract warning, AED1,000–1m fine (repeat capped AED2m), closure or licence/approval cancellation. Detailed penalty tables separate."
     }
   ],
   "supplemental": [
     {
       "title": "Official text dates",
       "url": "https://uaelegislation.gov.ae/en/legislations/2145"
     },
     {
       "title": "Institutional succession",
       "url": "https://uaelegislation.gov.ae/en/legislations/3943/download"
     }
   ]
 },
 'AE-MEDIA68-2024':{
   "source": "https://uaelegislation.gov.ae/en/legislations/2547/download",
   "scope": "Licensable media activities; includes game trading/sales and applicable digital media activity.",
   "authority": "NMA / competent local authorities",
   "tierNote": "Activity-specific licences and official age rating; no universal platform age or loot-box prohibition.",
   "points": [
     {
       "sector": "Social media",
       "provision": "Arts. 28, 33",
       "text": "Respect children’s rights and applicable approved artistic-work age ratings; advertising content must respect UAE culture and values and comply with promotion requirements."
     },
     {
       "sector": "Video games",
       "provision": "Art. 27(1)(e–f), (2)",
       "text": "Obtain regulator licence for trading and selling video games. Other competent licensing authorities require prior media regulator approval."
     },
     {
       "sector": "Video games",
       "provision": "Art. 28(4–5)",
       "text": "Observe approved age-rating system and child-rights rules."
     },
     {
       "sector": "General / other",
       "provision": "Art. 29",
       "text": "Apply through approved methods for applicable media circulation/publication permits; provide copy of media content and required application information."
     }
   ],
   "supplemental": [
     {
       "title": "Official regulator FAQ on digital game distribution and production",
       "url": "https://uaemc.gov.ae/en/faq/"
     }
   ]
 },
 'AE-MEDIA42-2025':{
   "source": "https://uaelegislation.gov.ae/en/legislations/2868/download",
   "scope": "Violations of Media Regulation decree and implementing rules by covered media participants including free zones.",
   "authority": "NMA / competent local authorities",
   "tierNote": "Schedule 1 offence-specific and repeat amounts; schedule 2 content breaches have four severity levels. Not actual fines on named providers.",
   "points": [
     {
       "sector": "Social media",
       "provision": "Arts. 2–4; table 2",
       "text": "Comply with content standards; regulator determines severity and appropriate administrative penalty. Repeat within one year can double prescribed fine."
     },
     {
       "sector": "Social media",
       "provision": "Table 1 items 14–15",
       "text": "Advertising without requisite approvals may attract AED10,000; specified advertising-controls breaches AED20,000 first / AED50,000 second offence."
     },
     {
       "sector": "Video games",
       "provision": "Table 1 items 1–2",
       "text": "Unlicensed regulated media activity AED10,000 first / AED40,000 second; rectification within 30 days or closure until corrected."
     },
     {
       "sector": "Video games",
       "provision": "Table 2 items 19–20",
       "text": "Failure to observe official age-rating system or child rights: AED5,000 / 10,000 / 20,000 / 50,000 by severity."
     },
     {
       "sector": "General / other",
       "provision": "Art. 5",
       "text": "Reasoned grievance within 15 days of notice; decision within 15 days or deemed rejection."
     }
   ],
   "supplemental": []
 },
 'AE-MEDIA41-2025':{
   "source": "https://uaelegislation.gov.ae/en/legislations/2869/download",
   "scope": "Specified media service fees outside free zones; affected licenses and permits for video games.",
   "authority": "NMA / competent local authorities",
   "tierNote": "Separate annual licence and title permit fees; Schedule 1 first/renewal column, verify current fee and applicable jurisdiction. No levy on in-game purchases.",
   "points": [
     {
       "sector": "Video games",
       "provision": "Annex 1 Table 1 items 10–12",
       "text": "Annual importing/distributing licence AED11,000 (renewal 5,500); selling AED10,000 (renewal 5,000); producing AED4,000 (renewal 2,000)."
     },
     {
       "sector": "Video games",
       "provision": "Item 14",
       "text": "Selling/renting video games via mobile devices licence AED5,000 annually, same renewal fee."
     },
     {
       "sector": "Video games",
       "provision": "Items 42–45",
       "text": "Game permit package AED2,000; circulation AED1,000 per game, digital circulation AED500 per game, age rating permit AED500."
     },
     {
       "sector": "General / other",
       "provision": "Arts. 2, 8",
       "text": "Free zone fees separately governed by Cabinet Resolution 39/2016; prior Resolution 62/2023 repealed."
     }
   ],
   "supplemental": []
 },
 'AE-NMA11-2025':{
   "source": "https://uaelegislation.gov.ae/en/legislations/3943/download",
   "scope": "Institutional governance and transfer of media regulatory functions; not itself a platform compliance code.",
   "authority": "National Media Authority",
   "tierNote": "All former UAE Media Council competences transfer as stipulated; no game/AI risk tiers.",
   "points": [
     {
       "sector": "Social media",
       "provision": "Arts. 3–4, 13",
       "text": "NMA takes over media regulation and standards, including digital media and publishing, in coordination with authorities."
     },
     {
       "sector": "Video games",
       "provision": "Art. 13",
       "text": "NMA replaces Council for Media Regulation FD55/2023, including applicable game licensing functions."
     },
     {
       "sector": "General / other",
       "provision": "Arts. 16–17",
       "text": "Existing compatible rules continue until superseded; prior institutional laws repealed. Effective 1 Jan 2026."
     }
   ],
   "supplemental": []
 },
 'AE-CYBER34-2021':{
   "source": "https://uaelegislation.gov.ae/en/legislations/1526/download",
   "scope": "Website and electronic account users, online network actors and persons receiving specified lawful orders.",
   "authority": "Competent authorities / public prosecution and courts",
   "tierNote": "Offence and order-specific; not a blanket proactive hosting liability.",
   "points": [
     {
       "sector": "Social media",
       "provision": "Art. 53",
       "text": "Comply with duly issued illegal-content removal/access prevention orders within time stated; failure without acceptable excuse may attract AED300,000–1m fine."
     },
     {
       "sector": "Social media",
       "provision": "Arts. 62–64",
       "text": "Competent authorities may issue correction, interruption, disabling and blocking orders for specified offences; grievance within three working days, authority decision within one week, then appeal within one week."
     },
     {
       "sector": "Video games",
       "provision": "Art. 38",
       "text": "Creating/managing websites or promoting gambling online outside authorised cases can lead to criminal penalties including AED250,000–500,000 fine. Distinguish regulated commercial wagering from ordinary games."
     },
     {
       "sector": "General / other",
       "provision": "Art. 54",
       "text": "Creating or modifying bots with intent to disseminate false information within UAE is separately penalised."
     }
   ],
   "supplemental": []
 },
 'AE-CONSUMER15-2020':{
   "source": "https://www.moet.gov.ae/documents/20121/0/Law_15_2020_pdf.pdf/b676fd26-275c-3652-e949-8b3663e7bd79",
   "scope": "Consumer goods/services in UAE including free zones and e-commerce by providers registered in UAE; Ministry-hosted text consolidated after FD5/2023.",
   "authority": "Ministry of Economy / competent local authorities",
   "tierNote": "General consumer rights, not explicit game monetisation tiers or universal offshore registration rule.",
   "points": [
     {
       "sector": "Video games",
       "provision": "Arts. 8, 17",
       "text": "Provide accurate price/service information and detailed Arabic invoice; do not use false or misleading descriptions, advertisements or promotions."
     },
     {
       "sector": "Video games",
       "provision": "Arts. 18–19",
       "text": "Obtain applicable promotion/discount licence; do not charge above stated price or impose unrelated tied service terms contrary to law."
     },
     {
       "sector": "Video games",
       "provision": "Arts. 21, 25–26",
       "text": "Avoid harmful/exculpatory contract terms; UAE-registered e-commerce providers supply identity, licence and adequate Arabic service, price, payment, warranty and contracting information."
     },
     {
       "sector": "General / other",
       "provision": "Art. 4",
       "text": "Protect consumer privacy/data security and avoid marketing use; provide fair dispute resolution and compensation as prescribed."
     }
   ],
   "supplemental": []
 },
 'AE-CONSUMER66-2023':{
   "source": "https://uaelegislation.gov.ae/en/legislations/2157/download",
   "scope": "Covered consumer providers, including services and relevant e-commerce sale of goods.",
   "authority": "Ministry of Economy / competent authorities",
   "tierNote": "General service/consumer provisions; product scope matters. No explicit blanket loot-box, microtransaction or virtual currency restriction.",
   "points": [
     {
       "sector": "Video games",
       "provision": "Arts. 5–6",
       "text": "Display clear prices, no additional credit-card charge; issue transaction invoice including description, local currency price and required provider information."
     },
     {
       "sector": "Video games",
       "provision": "Art. 8",
       "text": "Avoid misleading advertisements concerning product/service nature, essential characteristics, price, payment, warranty or prizes."
     },
     {
       "sector": "Video games",
       "provision": "Art. 13",
       "text": "Warrant services for reasonable/agreed period, whichever longer; failed performance can trigger full/partial refund or correct reperformance, as applicable."
     },
     {
       "sector": "Video games",
       "provision": "Arts. 32, 34",
       "text": "Avoid specified monopolistic practices, unrelated tied terms or prices higher than announced; do not exclude statutory responsibilities contractually."
     },
     {
       "sector": "General / other",
       "provision": "Arts. 40–41",
       "text": "Covered e-commerce goods providers meet applicable disclosure/conformity rules and third-party goods-defect responsibility; administrative schedule applies to violations."
     }
   ],
   "supplemental": []
 },
 'AE-NMA-EVENT-RULES-2026':{
   "source": "https://www.nma.gov.ae/en/media/news/24/12/2026/national-media-authority-issues-media-content-regulations-for-coverage-of-social-events",
   "scope": "Content creators/publishers, photographers, companies, and social-event organizers; not a general hosting-platform duty.",
   "authority": "National Media Authority / local media authorities",
   "tierNote": "Three event privacy levels: low, medium, high depending on event nature, invitations, privacy expectations. Different coverage/publishing permissions; detailed tier table not in announcement.",
   "points": [
     {
       "sector": "Social media",
       "provision": "Official NMA announcement",
       "text": "Content creators covering social events through accounts must obtain Advertiser Permit; providers meet competent local permit/licensing requirements."
     },
     {
       "sector": "Social media",
       "provision": "Privacy tiers",
       "text": "Obtain necessary filming and publishing approvals; respect attendees’ wishes not to appear; do not disclose personal data or private location details."
     },
     {
       "sector": "Social media",
       "provision": "Child images",
       "text": "Obtain documented guardian consent before capturing or publishing child images; explicit prior consent for advertising/promotional use of a person’s image."
     },
     {
       "sector": "Social media",
       "provision": "Publishers",
       "text": "Correct inaccurate content, respond to legitimate privacy/personality-rights removal requests and delete or cease publishing on official direction."
     },
     {
       "sector": "General / other",
       "provision": "AI content",
       "text": "Do not generate/manipulate imagery, video or audio to misrepresent event reality, impersonate individuals or harm privacy/reputation. Disclose AI use or substantial modifications affecting public understanding."
     },
     {
       "sector": "General / other",
       "provision": "Organizers",
       "text": "Notify attendees of filming; inform contractors of requirements and incorporate publication/privacy obligations in contracts. Penalties via Resolution 42/2025; no new provider penalty identified."
     }
   ],
   "supplemental": [
     {
       "title": "WAM official report",
       "url": "https://www.wam.ae/en/article/c3wvvby-national-media-authority-issues-media-content"
     }
   ]
 },
 'KH-PDP-DRAFT-2026':{
   "source": "https://data.opendevelopmentcambodia.net/en/dataset/07874915-c3ca-49fb-8c82-330007244f70/resource/86615fc7-8c2d-448b-a150-24d076875f1a/download/draft_law_on_personal_data_protection_eng__00.00.2026.pdf.pdf",
   "scope": "Draft applies domestic controllers/processors and offshore entities offering goods/services or monitoring people in Cambodia; public authority functions and household uses exempt.",
   "authority": "Ministry of Post and Telecommunications (draft authority)",
   "tierNote": "Proposed under-16 dual consent for consent-based processing; heightened impact/security and breach obligations by risk. Not enacted or universal age ban.",
   "points": [
     {
       "sector": "Social media",
       "provision": "Arts. 16–17",
       "text": "Assess legitimate interest and less intrusive alternatives, giving special weight to minors’ best interests. For under-16 consent-based processing, obtain child and parent/guardian consent and verify age, guardian identity and authority."
     },
     {
       "sector": "Social media",
       "provision": "Arts. 7–11",
       "text": "Lawful, fair, transparent processing; minimize data and purpose/storage, protect confidentiality and document legal basis; consent freely given and withdrawable."
     },
     {
       "sector": "Video games",
       "provision": "Arts. 17–19",
       "text": "Game providers within scope apply same consent/age safeguards; assess high-risk processing including sensitive data and profiling. No separate in-game purchase restriction."
     },
     {
       "sector": "AI companions",
       "provision": "Arts. 19, 22",
       "text": "Assess qualifying high-risk evaluation/profiling; enable applicable data subject rights, including request for human intervention in automated decisions."
     },
     {
       "sector": "General / other",
       "provision": "Arts. 8–9, 20, 25",
       "text": "Overseas controllers/processors appoint representatives; written processor contract and instructions; appoint privacy officer, report within 30 working days (changes 15)."
     },
     {
       "sector": "General / other",
       "provision": "Arts. 27–30",
       "text": "Implement appropriate security; report risky breaches immediately and within 72 hours to MPTC, notify high-risk affected subjects immediately subject to specified exceptions."
     },
     {
       "sector": "General / other",
       "provision": "Arts. 31–34",
       "text": "Transfers abroad require equivalent/higher protection and continued accountability; authority may suspend serious-risk transfers; internal policies and forthcoming detailed rules."
     }
   ],
   "supplemental": [
     {
       "title": "Official workshop",
       "url": "https://new.mptc.cloud/en/2026/08/ministry-of-post-and-telecommunications-holds-validation-workshop-on-the-draft-law-on-personal-data-protection/"
     },
     {
       "title": "Khmer draft",
       "url": "https://data.opendevelopmentcambodia.net/en/dataset/07874915-c3ca-49fb-8c82-330007244f70/resource/2a33e91d-48f6-44ed-9a51-bd539da11c4b/download/draft_law_on_personal_data_protection_kh__00.00.2026.pdf.pdf"
     }
   ]
 },
 'KH-IREPORTS-DRAFT-2026':{
   "source": "https://akp.gov.kh/index.php/post/detail/389271",
   "scope": "Draft government workflow for handling internet content reports; text not available.",
   "authority": "MPTC / Telecommunication Regulator of Cambodia",
   "tierNote": "Ten categories of reported content; not platform risk tiers or enacted new obligations.",
   "points": [
     {
       "sector": "Social media",
       "provision": "Official workshop report",
       "text": "Proposed central reporting of illegal and harmful content, including child sexual abuse, harassment, harmful health promotions, scams and discriminatory content."
     },
     {
       "sector": "Social media",
       "provision": "Draft safeguards summary",
       "text": "Content-removal review should comply with law and respect users’ rights; privacy, Do-No-Harm and child protection safeguards."
     },
     {
       "sector": "General / other",
       "provision": "Next steps",
       "text": "TRC to consolidate comments, finalize guidebook and train ministry focal points before public opening; no verified deadline or launch."
     }
   ],
   "supplemental": []
 },
 'KH-PRAKAS170-2018':{
   "source": "https://data.opendevelopmentmekong.net/dataset/d3c74cc8-3aaa-4b5f-b0ca-3ede7aeb1b12/resource/112a2521-dde1-4079-9294-5786d3ffdaf9/download/prakas_no_170_en__28.05.2018.pdf",
   "scope": "Website publications and social media networks via internet; specific duties primarily ISP and ministry enforcement.",
   "authority": "MPTC / Information / Interior / TRC",
   "tierNote": "Broad content categories and licensing; no statutory child risk tier.",
   "points": [
     {
       "sector": "Social media",
       "provision": "Cls. 1–4",
       "text": "Regulate online publication; ministries establish specialized joint monitoring units to address illegal business/content."
     },
     {
       "sector": "Social media",
       "provision": "Cl. 6",
       "text": "Information ministry acts against illegal licensed electronic publications and notifies MPTC of websites/social pages for action."
     },
     {
       "sector": "Social media",
       "provision": "Cl. 7",
       "text": "MPTC requires ISPs to install filtering/blocking tools and coordinate closure of allegedly unlawful websites/accounts/pages; also acts against unlicensed ISPs."
     },
     {
       "sector": "General / other",
       "provision": "Cl. 8",
       "text": "Interior ministry investigates and coordinates action against illegal online businesses/publication. No general platform self-moderation regime specified in text."
     }
   ],
   "supplemental": [
     {
       "title": "Signed Khmer text",
       "url": "https://data.opendevelopmentmekong.net/dataset/d3c74cc8-3aaa-4b5f-b0ca-3ede7aeb1b12/resource/f0b70a96-757f-4478-bc35-4bdb746afded/download/prakas_no_170_kh__28.05.2018.pdf"
     }
   ]
 },
 'KH-NIG23-2021':{
   "source": "https://data.opendevelopmentcambodia.net/km/dataset/7d273604-61a9-456e-b631-8f73dff13e9b/resource/53f407ed-d055-4d8b-9b2e-998d4fcbeba7/download/cambodia_nig_english.pdf",
   "scope": "NIG operators, ISPs, telecom operators and other defined connected entities.",
   "authority": "MPTC / TRC",
   "tierNote": "Different NIG operator versus ISP/telecommunications obligations; original transition 12 months, rollout not verified. Not specific game/AI model regulation.",
   "points": [
     {
       "sector": "Social media",
       "provision": "Art. 6",
       "text": "NIG operators cooperate with MPTC/TRC in monitoring and blocking connections/content as legally directed."
     },
     {
       "sector": "Social media",
       "provision": "Arts. 7–9",
       "text": "ISPs/telecom/other connected entities route or peer through the NIG as prescribed; original 12-month transition separate."
     },
     {
       "sector": "General / other",
       "provision": "Arts. 10–12",
       "text": "Cooperate with ministry authorities and customer identification requirements; supply prescribed reporting and monitoring information."
     },
     {
       "sector": "General / other",
       "provision": "Arts. 16–18",
       "text": "TRC may direct correction and impose licence restriction, suspension/revocation, fines or other authorised measures for noncompliance; no actual provider decision verified."
     }
   ],
   "supplemental": [
     {
       "title": "Khmer text",
       "url": "https://data.opendevelopmentcambodia.net/km/dataset/7d273604-61a9-456e-b631-8f73dff13e9b/resource/bfc522d6-9e02-4f5e-a63c-5daaf3181088/download/20210216_no_23-sub_degree.pdf"
     }
   ]
 },
 'KH-SCAM6-2026':{
   "source": "https://data.opendevelopmentcambodia.net/km/dataset/c1ae576a-7b40-4336-876f-35bf617a760a/resource/93c6e4d1-b7c0-4494-bd8c-a4c2fde57ce5/download/law_on_online_scams_khm__06.04.2026.pdf",
   "scope": "Persons and legal entities committing specified technology-enabled fraud offences; not generic platform content liability.",
   "authority": "Judicial police, prosecutor and courts",
   "tierNote": "Offence-specific liability, including corporate liability where statutory elements met. Unofficial March 2026 translation and signed Khmer retrieved; verify final clauses.",
   "points": [
     {
       "sector": "Social media",
       "provision": "Arts. 5, 8",
       "text": "Prohibit technology-enabled deception and malicious collection of others’ identity data for fraud accounts/websites."
     },
     {
       "sector": "Social media",
       "provision": "Art. 10",
       "text": "Court may order closure/removal of qualifying scam accounts or websites created with others’ identity documents/data and used in offending."
     },
     {
       "sector": "General / other",
       "provision": "Art. 11",
       "text": "Legal entity liability applies under Criminal Code conditions for Arts. 5–9, not automatic liability for hosting misuse."
     },
     {
       "sector": "General / other",
       "provision": "Arts. 3–4, 19",
       "text": "Government mechanism and judicial powers to investigate, temporarily suspend or seek court freezing of related transactions/accounts; not general platform age-gating."
     }
   ],
   "supplemental": [
     {
       "title": "Unofficial English translation",
       "url": "https://data.opendevelopmentcambodia.net/km/dataset/c1ae576a-7b40-4336-876f-35bf617a760a/resource/cb7fef2d-d01f-46bf-9f19-43a99d6e12ee/download/law_on_online_scams_en__06.04.2026.pdf"
     },
     {
       "title": "State enactment report",
       "url": "https://www.akp.gov.kh/kh/post/detail/371041"
     }
   ]
 },
 'LA-ECOM31-2022':{
   "source": "https://www.laotradeportal.gov.la/upload/files/Legal_1679902214lo_LA.pdf",
   "scope": "Intermediaries handling electronic records/messages and providers of covered electronic transaction services.",
   "authority": "Ministry of Technology and Communications",
   "tierNote": "Intermediary knowledge-based duties and no general monitoring under Art.45; not blanket immunity or separate game licensing.",
   "points": [
     {
       "sector": "Social media",
       "provision": "Art. 44",
       "text": "Follow MTC rules and procedures; civil/criminal liability case by case where aware of harmful data messages; comply with contractual/additional legal duties."
     },
     {
       "sector": "Social media",
       "provision": "Art. 44",
       "text": "If aware of harmful or unlawful electronic messages/records, remove from systems under control and stop related service, notify known originator and report relevant facts to MTC/law enforcement."
     },
     {
       "sector": "Social media",
       "provision": "Art. 45",
       "text": "No general responsibility to monitor information, for messages not originated by intermediary or liability circumstances genuinely unknown; Art.44 knowledge duties remain."
     },
     {
       "sector": "Video games",
       "provision": "Arts. 44–45",
       "text": "Apply only if a game service falls within intermediary definition for electronic records/messages; no explicit virtual-currency/loot-box restriction."
     },
     {
       "sector": "General / other",
       "provision": "Arts. 46–47",
       "text": "Electronic transaction business categories have separate licensing requirements; verify precise category and current implementing conditions before application."
     }
   ],
   "supplemental": [
     {
       "title": "Official legal register",
       "url": "https://www.laotradeportal.gov.la/en-gb/site/display/2644"
     }
   ]
 },
 'LA-CYBER61-2015':{
   "source": "https://www.laotradeportal.gov.la/upload/files/Legal_1557473539lo_LA.pdf",
   "scope": "2015 cybercrime baseline; applies domestic/foreign computer-system users and defined service providers; 2026 amendment separately tracked.",
   "authority": "Ministry of Post and Telecommunications (now MTC) and competent law enforcement",
   "tierNote": "Provider-specific duties; no blanket child access, game monetisation or current 2026 obligation inferred.",
   "points": [
     {
       "sector": "Social media",
       "provision": "Arts. 13–14",
       "text": "Prohibit specified harmful social-media content including false/misleading material and dissemination of pornography; criminal offence scope distinct from intermediary duty."
     },
     {
       "sector": "Social media",
       "provision": "Art. 20",
       "text": "Computer-system service providers issue warning notices and access conditions to limit or disallow some user categories."
     },
     {
       "sector": "Social media",
       "provision": "Art. 40",
       "text": "Do not delete traffic data before 90 days for connected systems or 365 days for unconnected systems; retain data of harmful users at least 90 days; no unauthorized disclosure or facilitation of cybercrime."
     },
     {
       "sector": "General / other",
       "provision": "Arts. 22–23",
       "text": "Report emergency cybercrime incidents to competent sector; authority response within five official working days or immediately in urgent cases."
     },
     {
       "sector": "General / other",
       "provision": "Art. 45",
       "text": "Upon qualifying preservation order, service providers/data managers preserve data and traffic information in good condition until cybercrime proceedings conclude."
     }
   ],
   "supplemental": [
     {
       "title": "Actual English text mirror",
       "url": "https://database.cyberpolicyportal.org/api/files/1664278713423bwhuo38brgi.pdf"
     }
   ]
 },
 'LA-CYBER87-2025':{
   "source": "https://www.laoofficialgazette.gov.la/kcfinder/upload/files/87.25.6.2025_0001.pdf",
   "scope": "Cybersecurity law for national critical information infrastructure and cybersecurity-related services; detailed full scope needs original text.",
   "authority": "Ministry of Technology and Communications",
   "tierNote": "Critical national information infrastructure versus regulated cybersecurity services; full official PDF access failed, only indexed primary excerpts/official legislative reports.",
   "points": [
     {
       "sector": "General / other",
       "provision": "Indexed Art. 20",
       "text": "Critical infrastructure cybersecurity reporting/alert systems and immediate emergency reporting to competent cybersecurity department on threats."
     },
     {
       "sector": "General / other",
       "provision": "Indexed Art. 53",
       "text": "Cybersecurity business license holders operate within authorised service scope and protect customer data confidentially for cybersecurity service purposes."
     },
     {
       "sector": "General / other",
       "provision": "Indexed Art. 61 fragment",
       "text": "Written notification to MTC of specified registered contract changes within 15 days; verify complete registration scope and procedure prior to compliance advice."
     }
   ],
   "supplemental": [
     {
       "title": "KPL approval",
       "url": "https://kpl.gov.la/detail.aspx?id=92163"
     },
     {
       "title": "Publication date reported by legal analysis",
       "url": "https://www.asiaiplaw.com/sector/ip-management/laos-publishes-new-law-on-cybersecurity"
     }
   ]
 },
 'LA-CYBER-AMEND-2026':{
   "source": "https://kpl.gov.la/en/detail.aspx?id=110247",
   "scope": "Proposed 2026 amendment to 2015 cybercrime law, distinct from 87/NA cybersecurity law; official report only.",
   "authority": "MTC / Ministry of Public Security and related agencies",
   "tierNote": "Approved at Assembly stage. Not verified final operative clauses or risk tiers.",
   "points": [
     {
       "sector": "Social media",
       "provision": "Official minister report",
       "text": "Addresses new technology/social media risks, including AI scams, deepfakes and disinformation; final prohibited content scope unverified."
     },
     {
       "sector": "General / other",
       "provision": "Official minister report",
       "text": "Proposed 24-hour emergency response centre, coordination with law enforcement, banks and ISPs, freezing relevant accounts and blocking malicious data."
     },
     {
       "sector": "General / other",
       "provision": "Official vote report",
       "text": "Assembly approved revised law. Await verified promulgation, final signed text and actual commencement before treating proposed duties as binding."
     }
   ],
   "supplemental": [
     {
       "title": "Assembly closing report",
       "url": "https://kpl.gov.la/En/Detail.aspx?id=110307"
     }
   ]
 },
 'LA-REVIEW-25-NA-2017':{
   "source": "https://www.laotradeportal.gov.la/upload/files/Legal_1557474430lo_LA.pdf",
   "scope": "Electronic data collection, storage, use and transfer by covered domestic/foreign entities.",
   "authority": "Technology and Communications sector",
   "tierNote": "General versus specific data, confidentiality and government-data security levels; no platform child-age tier.",
   "points": [
     {
       "sector": "Social media",
       "provision": "Arts. 12–16",
       "text": "Inform owners of purpose, requested data, controller and rights; obtain permission without deception, verify and securely retain data, respect owner consent or lawful authority for use/disclosure."
     },
     {
       "sector": "Social media",
       "provision": "Arts. 17–20",
       "text": "Transfers, access, correction and deletion follow statutory procedures and owner rights; respect restrictions on unauthorized disclosure."
     },
     {
       "sector": "Video games",
       "provision": "Arts. 16–17, 27–30",
       "text": "Game data managers within scope must protect data and respect owner permissions; no game-specific payment or age controls."
     },
     {
       "sector": "General / other",
       "provision": "Arts. 22–26",
       "text": "Classify government data; maintain access safeguards, protective storage/backup and encryption for sensitive data in transmission; respond to intrusions."
     },
     {
       "sector": "General / other",
       "provision": "Arts. 30–33, 52",
       "text": "Data managers have security/privacy obligations; prescribed noncriminal violations of Arts.31–33 may attract LAK15m fine. No named enforcement outcome."
     }
   ],
   "supplemental": [
     {
       "title": "Official legal registry",
       "url": "https://www.laotradeportal.gov.la/en-gb/site/display/1718"
     }
   ]
 },
 'AE-TRADE14-2023':{
   "source": "https://uaelegislation.gov.ae/en/legislations/2150/download",
   "scope": "Digital traders and covered transactions using modern technology; potentially game digital sale/service depending on scope.",
   "authority": "Ministry of Economy / competent local authorities",
   "tierNote": "Scope-based digital traders, including social media and virtual stores; payment/trading digital currencies and regulated financial activities excluded in specified cases. No game-specific risk tier.",
   "points": [
     {
       "sector": "Social media",
       "provision": "Arts. 1–3, 5",
       "text": "Social platform trade and virtual stores within scope; obtain required licensing and authorisations, provide secure browsing/payment, comply with marketing/data conditions."
     },
     {
       "sector": "Social media",
       "provision": "Art. 6(4–5)",
       "text": "Enable customers to accept or refuse marketing campaigns, including social media, and provide transparent evaluation channel as prescribed."
     },
     {
       "sector": "Video games",
       "provision": "Art. 5(5),(7–8)",
       "text": "Publicly display terms, price and applicable fees; give accurate goods/service descriptions and detailed digital invoices."
     },
     {
       "sector": "Video games",
       "provision": "Art. 7(1–2)",
       "text": "Allow returns/replacement for illegal, defective, materially misdescribed, unusably late or nonconforming purchases, subject to use, deadlines and one-use program/other specified exceptions. Not universal refund of consumed game items."
     },
     {
       "sector": "General / other",
       "provision": "Art. 5(2–4),(9–11)",
       "text": "Maintain required licences/security, lawful authorised goods/services, competition compliance, crisis continuity and provide information on lawful request."
     }
   ],
   "supplemental": [
     {
       "title": "Official Gazette metadata",
       "url": "https://uaelegislation.gov.ae/en/legislations/2150"
     }
   ]
 },
 'AE-TRADE200-2025':{
   "source": "https://uaelegislation.gov.ae/en/legislations/3989/download",
   "scope": "Covered FD14/2023 digital trade violations; excludes consumer-protection annex offences under Art.2(3).",
   "authority": "Ministry of Economy",
   "tierNote": "Graduated warning/fines/closure per schedule and gravity; not a game-specific fee, fine actually imposed or automatic universal liability.",
   "points": [
     {
       "sector": "Video games",
       "provision": "Schedule items 2–3",
       "text": "Specified digital contract/declared pricing and fee disclosure and detailed digital invoice breaches attract graduated administrative sanctions."
     },
     {
       "sector": "Video games",
       "provision": "Schedule item 5",
       "text": "Additional digital-payment fees contrary to declared contract/terms attract warning (rectification ≤15 days), then AED500–5,000, AED5,000–20,000, AED10,000–20,000 and temporary 20-day closure at specified repeat levels."
     },
     {
       "sector": "General / other",
       "provision": "Arts. 2–3",
       "text": "Consumer protection annex violations excluded; ministry may impose one or more proportionate penalties, dispense with graduation for serious violations and treat continued breach after warning/payment period as new violation."
     }
   ],
   "supplemental": [
     {
       "title": "Official Gazette metadata",
       "url": "https://uaelegislation.gov.ae/en/legislations/3989"
     }
   ]
 },
"PK-PECA-2016": {
  "source": "https://moitt.gov.pk/SiteImage/Legislations/1472635250_246.pdf",
  "scope": "Original cybercrime statute and amended consolidation; platform-specific powers and conditional liability, not an inventory of individual offences.",
  "authority": "PTA historically; Social Media Protection and Regulatory Authority under 2025 amendment",
  "tierNote": "No risk-tier scheme. Historical PTA powers and current statutory text distinguished; 2025 transition, rules and proceedings require separate review.",
  "points": [
   {
    "sector": "Social media",
    "provision": "S. 37(1)–(3)",
    "text": "Competent Authority may direct removal or access-blocking on specified legal grounds, under statutory safeguards and rules."
   },
   {
    "sector": "Social media",
    "provision": "S. 37(4)–(5)",
    "text": "Review a removal/blocking order within 30 days; subsequent appeal within 30 days. The 2024 tribunal amendment changed the appeal forum."
   },
   {
    "sector": "Video games",
    "provision": "Ss. 37–38",
    "text": "A game service may be subject to a lawful blocking order. W.P. 1788/2020 set aside the PUBG suspension for lack of lawful authority; no general game or loot-box ban."
   },
   {
    "sector": "General / other",
    "provision": "S. 38(1)–(2)",
    "text": "Conditional provider liability requires specific actual knowledge and willful positive participation; absence of action alone is insufficient. Good-faith service provision protected."
   },
   {
    "sector": "General / other",
    "provision": "S. 38(3)–(4)",
    "text": "May normally inform users of claims or notices; comply with a lawful non-disclosure notice up to 14 days, court extension possible. Disclosure only within lawful scope."
   },
   {
    "sector": "General / other",
    "provision": "Ss. 31–32",
    "text": "Preserve specified data on lawful request and retain required traffic data at least one year, subject to statutory conditions."
   }
  ],
  "supplemental": [
   {
    "title": "Supplementary evidence",
    "url": "https://www.pakistancode.gov.pk/pdffiles/administrator6a061efe0ed5bd153fa8b79b8eb4cba7.pdf"
   }
  ]
 },
 "PK-BLOCKING-SRO1343-2021": {
  "source": "https://moitt.gov.pk/SiteImage/Legislations/Removal%20Blocking%20of%20Unlawful%20Online%20Content%20Rules%202021.pdf",
  "scope": "Gazetted rules under PECA section 37 and section 51; significant social media tier and covered licensees.",
  "authority": "Pakistan Telecommunication Authority historically; 2025 statutory transition",
  "tierNote": "Significant social media: more than 500,000 users in Pakistan or specifically listed. Rule 1 limits licensee scope to social-network services. Section 55(2) of 2025 Act saves prior rules only to the extent consistent.",
  "points": [
   {
    "sector": "Social media",
    "provision": "R. 6(2)–(3)",
    "text": "Comply with a reasoned written removal or blocking order within 48 hours; 12 hours for documented emergency. Order identifies content and legal grounds."
   },
   {
    "sector": "Social media",
    "provision": "R. 6(4)",
    "text": "Secure specified information and traffic data for evidentiary purposes for the directed period."
   },
   {
    "sector": "Social media",
    "provision": "R. 6(7)",
    "text": "On intentional noncompliance, written notice and opportunity to be heard precede degradation, full blocking or penalty up to PKR500m."
   },
   {
    "sector": "Social media",
    "provision": "R. 7(1)–(3)",
    "text": "Publish community standards, inform users of local legal prohibitions and do not knowingly host unlawful content; specified transient carriage exceptions."
   },
   {
    "sector": "Social media",
    "provision": "R. 7(4)–(5)",
    "text": "Provide lawful requested data in readable form subject to technical limitations; deploy rapid live-stream blocking on authority notice for listed unlawful content."
   },
   {
    "sector": "Social media",
    "provision": "R. 7(6)(a)–(c)",
    "text": "Significant companies register and appoint Pakistan-based compliance and grievance officers within three months; complaints within seven working days; publish contact mechanism."
   },
   {
    "sector": "Social media",
    "provision": "R. 7(6)(d)–(f)",
    "text": "Upon authority direction establish local office when feasible; comply with applicable privacy/localization law; deploy suitable moderation including AI and local-law expertise."
   },
   {
    "sector": "Video games",
    "provision": "R. 1 and definitions",
    "text": "Applies only if game service satisfies relevant social-media or service-provider legal scope; no general gaming age or monetisation rule."
   },
   {
    "sector": "General / other",
    "provision": "R. 8 and 14",
    "text": "Review order within 30 days; repeals 2020 rules and saves compatible prior actions."
   }
  ],
  "supplemental": [
   {
    "title": "Supplementary evidence",
    "url": "https://moitt.gov.pk/Legislations"
   },
   {
    "title": "Supplementary evidence",
    "url": "https://www.senate.gov.pk/uploads/documents/1738226500_897.pdf"
   }
  ]
 },
 "PK-PDP-DRAFT-2023": {
  "source": "https://moitt.gov.pk/SiteImage/Legislations/Final%20Draft%20Personal%20Data%20Protection%20Bill%20May%202023%20%281%29.pdf",
  "scope": "Proposed general data processing framework for controllers and processors; proposed under-18 safeguards.",
  "authority": "Proposed National Commission for Personal Data Protection",
  "tierNote": "Draft: child under 18. Sensitive and critical data have extra conditions. Proposed effective date to be notified within two years of promulgation, three months advance notice; no actual commencement.",
  "points": [
   {
    "sector": "Social media",
    "provision": "Ss. 2(d), 14(1)–(5)",
    "text": "Protect child interests; verify age and guardian consent before processing, prohibit harmful processing, tracking, behavioural monitoring and targeted ads. Prescribed exemptions/rules contemplated."
   },
   {
    "sector": "Video games",
    "provision": "S. 14",
    "text": "Game operators processing child data would face the same data safeguards. No separate loot-box prohibition in this draft."
   },
   {
    "sector": "AI companions",
    "provision": "Ss. 14, 29",
    "text": "AI services handling children’s data would have child safeguards and proposed data portability and automated-processing rights subject to statutory conditions."
   },
   {
    "sector": "General / other",
    "provision": "Ss. 5–8",
    "text": "Limit personal data processing to permitted grounds, obtain provable consent when required, provide notice and limit disclosures."
   },
   {
    "sector": "General / other",
    "provision": "Ss. 10–13",
    "text": "Implement security, retention and accuracy measures; notify Commission/data subject without undue delay for covered breaches, provide reasons if beyond 72 hours."
   },
   {
    "sector": "General / other",
    "provision": "Ss. 16–29",
    "text": "Enable access, correction, consent withdrawal, erasure, grievance and other prescribed rights."
   },
   {
    "sector": "General / other",
    "provision": "Ss. 30–32",
    "text": "Restrict cross-border transfers, apply prescribed safeguards and additional critical data rules."
   }
  ],
  "supplemental": [
   {
    "title": "Supplementary evidence",
    "url": "https://moitt.gov.pk/Legislations"
   }
  ]
 },
 "PK-REVIEW-PECA-II-2025": {
  "source": "https://www.senate.gov.pk/uploads/documents/1738226500_897.pdf",
  "scope": "Amends PECA 2016. Platform enlistment, content controls and regulator architecture; excludes individual criminal liability from this digest.",
  "authority": "Social Media Protection and Regulatory Authority; transitional PTA under s.50A",
  "tierNote": "Function-based coverage, not user-count tiers. Existing 2021 significant-company tier is separate and its continuing compatibility must be verified.",
  "points": [
   {
    "sector": "Social media",
    "provision": "Ss. 2(1)(xxviiib), 2Q",
    "text": "Function-based definition covers user account/profile content-sharing services; excludes PTA licensees in the specified definition. Enlist when required, pay prescribed fee and meet conditions."
   },
   {
    "sector": "Social media",
    "provision": "Ss. 2B(h), 2R(1)",
    "text": "Comply with lawful removal or blocking directions on specified grounds, including unlawful incitement, prohibited sexual content, false information and violence. Authority may partially or fully block noncompliant platforms."
   },
   {
    "sector": "Social media",
    "provision": "S. 2R(2)–(3)",
    "text": "Do not make expunged parliamentary proceedings or statements of prescribed organizations available in the manner prohibited."
   },
   {
    "sector": "Social media",
    "provision": "S. 2S",
    "text": "Maintain transparent effective complaint handling; permanently available, direct and recognizable way to submit complaints."
   },
   {
    "sector": "Social media",
    "provision": "S. 2C",
    "text": "False-information complaints must receive an Authority order within 24 hours; this is an Authority deadline, not an automatic platform deadline."
   },
   {
    "sector": "Social media",
    "provision": "Ss. 2T–2X",
    "text": "Complaint Council and tribunal framework; Authority may seek tribunal action for failure to implement directions. Constitution and functioning of each body require confirmation."
   },
   {
    "sector": "Video games",
    "provision": "S. 2(1)(xxviiib)",
    "text": "Games are not categorically included. Assess user-generated content-sharing functions under the definition; distinct from game-specific rules."
   },
   {
    "sector": "General / other",
    "provision": "Ss. 50A, 55(2)–(3)",
    "text": "PTA and prior investigation agency continue until new bodies are established; compatible prior instruments saved until altered or repealed."
   },
   {
    "sector": "General / other",
    "provision": "Ss. 51, 51A",
    "text": "Implementing rules, fines and regulations may be made by Gazette notice; no universal enlistment deadline in the Act itself."
   }
  ],
  "supplemental": [
   {
    "title": "Official consolidated PECA",
    "url": "https://www.pakistancode.gov.pk/pdffiles/administrator6a061efe0ed5bd153fa8b79b8eb4cba7.pdf"
   },
   {
    "title": "Senate bill chronology",
    "url": "https://www.senate.gov.pk/en/billsummary.php?bid=1601"
   },
   {
    "title": "Previous National Assembly Gazette link (same instrument; direct delivery unavailable)",
    "url": "https://na.gov.pk/uploads/documents/679b243193585_457.pdf"
   }
  ]
 },
 "SA-CST-DCP-2023": {
  "source": "https://www.spa.gov.sa/en/N1990945",
  "scope": "Domestic and foreign digital content platforms serving Saudi users; sectors have separate market-entry tools. Detailed clauses reviewed on a partial secondary text reproduction while official CST direct endpoint unavailable.",
  "authority": "Communications, Space and Technology Commission",
  "tierNote": "Art.5 reproduced: social media/video sharing notification (Appendix 3 exception not verified); esports notification; online games no CST tool but general duties remain. OTT/audio registration; TV excluded from this analysis.",
  "points": [
   {
    "sector": "Social media",
    "provision": "Art. 5",
    "text": "Submit notification before offering social media/video sharing unless eligible for the prescribed exception. Multiple covered service categories require applicable tools."
   },
   {
    "sector": "Video games",
    "provision": "Arts. 2.20, 5",
    "text": "Monetised online gaming by user fees or other revenues has no CST licence/registration/notification under the reproduced text; comply with other provisions and separate media game classification. Esports participation requires notification."
   },
   {
    "sector": "General / other",
    "provision": "Arts. 6.1–6.3",
    "text": "Comply with applicable CST and other competent authority rules; cooperate with reasoned proportionate information requests on time or explain inability."
   },
   {
    "sector": "General / other",
    "provision": "Art. 6.4",
    "text": "For services subject to a market-entry tool, appoint a platform liaison officer to receive and answer CST communications."
   },
   {
    "sector": "General / other",
    "provision": "Arts. 6.5, 7",
    "text": "For applicable licences obtain other required approvals and launch within 12 months; pay applicable billed fees within 30 days."
   },
   {
    "sector": "General / other",
    "provision": "Art. 8.1–8.2",
    "text": "For applicable licence/registration renew at least 90 days before expiry; transfer requires approval. Notification has no renewal requirement."
   }
  ],
  "supplemental": [
   {
    "title": "Supplementary evidence",
    "url": "https://www.spa.gov.sa/en/N2174479"
   },
   {
    "title": "Supplementary evidence",
    "url": "https://www.cst.gov.sa/en/regulations-and-licenses/decisions/approval-of-regulations-for-providing-digital-content-platform-services"
   },
   {
    "title": "Supplementary evidence",
    "url": "https://qanoniah.com/en/File/DgeA8p06zOoAaPRo49mr5VqBK"
   }
  ]
 },
 "SA-GAMR-GAME-RATING": {
  "source": "https://www.spa.gov.sa/fa/N2383209",
  "scope": "Video game publishers, developers, local agents and authorised distributors. Not a social-media access restriction.",
  "authority": "General Authority of Media Regulation (GAMR)",
  "tierNote": "Six content bands: 3+, 7+, 12+, 16+, 18+, 21+. Mandatory since August 2016; 21+ added in early 2025 per official retrospective. Exact dates of original and revised instruments unresolved.",
  "points": [
   {
    "sector": "Video games",
    "provision": "Classification service",
    "text": "Before market release, submit game for rating through developer/publisher/local agent. Official service requests representative game content, including characters, levels and storyline."
   },
   {
    "sector": "Video games",
    "provision": "Age 3+",
    "text": "All-ages suitable material, including mild cartoon violence."
   },
   {
    "sector": "Video games",
    "provision": "Age 7+",
    "text": "Mild scary content or nonrealistic violence."
   },
   {
    "sector": "Video games",
    "provision": "Age 12+",
    "text": "Stronger scary effects and depicted injury."
   },
   {
    "sector": "Video games",
    "provision": "Age 16+",
    "text": "More realistic violence, potentially favourably portrayed crime and inappropriate language."
   },
   {
    "sector": "Video games",
    "provision": "Age 18+",
    "text": "Extreme violence and depictions of drugs, smoking or alcohol."
   },
   {
    "sector": "Video games",
    "provision": "Age 21+",
    "text": "Especially intense/frightening violence, drug effects and sensitive themes."
   },
   {
    "sector": "Video games",
    "provision": "Cover clearance",
    "text": "Authorized publishers/distributors seek cover clearance after classification is approved; no general loot-box restriction established by these materials."
   }
  ],
  "supplemental": [
   {
    "title": "Supplementary evidence",
    "url": "https://gmedia.gov.sa/en/age-classification"
   },
   {
    "title": "Supplementary evidence",
    "url": "https://gmedia.gov.sa/en/services/age-rating-for-video-games"
   },
   {
    "title": "Supplementary evidence",
    "url": "https://gmedia.gov.sa/en/services/electronic-game-covers"
   },
   {
    "title": "Supplementary evidence",
    "url": "https://www.spa.gov.sa/ru/N2383226"
   }
  ]
 },
 "SA-CITC-COMPETITION-DRAFT-2022": {
  "source": "https://istitlaa.scbc.gov.sa/en/transportation/citc/crdcp/documents/competition%20regulations%20for%20digital%20content%20platforms.pdf",
  "scope": "Draft sector competition rules for designated platforms; digital games and esports participation explicitly included; not age-assurance regulation.",
  "authority": "CITC (now CST)",
  "tierNote": "Draft thresholds: 5m average monthly active Saudi users over last financial year triggers notification; below-threshold information can be requested. Covered status is separately designated based on market power.",
  "points": [
   {
    "sector": "Social media",
    "provision": "Art. 5",
    "text": "Notify and provide local usage, business users, revenues and market information within three months of crossing proposed >5m threshold."
   },
   {
    "sector": "Social media",
    "provision": "Art. 5.4–5.7",
    "text": "Potential covered designation based on entrenched market power; review no later than 24 months; proposed compliance within six months of designation."
   },
   {
    "sector": "Video games",
    "provision": "Arts. 2.19–2.20, 4",
    "text": "Online gaming and esports participation are explicitly included segments; gaming monetisation includes fees, ads and partnerships. No blanket loot-box law."
   },
   {
    "sector": "Video games",
    "provision": "Art. 6",
    "text": "For designated game or other covered services, avoid anticompetitive self-preference, tie-in purchase demands, unfair terms and unjustified discrimination against business users."
   },
   {
    "sector": "General / other",
    "provision": "Arts. 7–9",
    "text": "Regulator could investigate and require corrective/compensatory measures after notice and feedback; penalties under Telecom/IT Law. Proposed effective date within nine months after legislative approval/publication."
   }
  ],
  "supplemental": [
   {
    "title": "Supplementary evidence",
    "url": "https://istitlaa.scbc.gov.sa/en/Transportation/citc/CRDCP/Pages/default.aspx"
   },
   {
    "title": "Supplementary evidence",
    "url": "https://www.cst.gov.sa/en/media-center/news/CITC-invites-the-public-to-submit-their-views-on-Competition-Regulations-for-Digital-Content-Platfor"
   }
  ]
 },
"TH-PDPA-2562": {
  "source": "https://www.mdes.go.th/law/detail/3541",
  "scope": "Personal data controllers and processors; specified territorial reach and exemptions, including services offered to Thailand or monitoring behaviour there.",
  "authority": "Personal Data Protection Committee and Office (PDPC)",
  "tierNote": "No platform risk hierarchy. Child consent, sensitive data, high-risk breach notice and DPO criteria operate separately. Age 10 or younger: parental consent; older minors also need guardian consent where unable to act alone.",
  "points": [
   {
    "sector": "Social media",
    "provision": "Ss. 19–20",
    "text": "Where relying on consent, use freely given, specific, informed and withdrawable consent. For children aged ten or younger, consent must be obtained from the holder of parental responsibility; other minors need additional guardian consent when not legally capable of acting alone."
   },
   {
    "sector": "Video games",
    "provision": "Ss. 19–20, 22–24",
    "text": "Game operators handling personal data must comply with the same consent, child safeguards, minimisation and legal-basis requirements. No general loot-box or age-gating rule in this Act."
   },
   {
    "sector": "AI companions",
    "provision": "Ss. 24, 26",
    "text": "AI companions processing personal or sensitive information must satisfy applicable legal grounds; sensitive data generally requires explicit consent unless a statutory exception applies."
   },
   {
    "sector": "General / other",
    "provision": "Ss. 21–24, 27",
    "text": "Limit collection, use and disclosure to notified lawful purposes, collect only necessary data and provide prescribed privacy information; statutory exceptions apply."
   },
   {
    "sector": "General / other",
    "provision": "Ss. 28–29",
    "text": "Cross-border transfers require an adequate destination or authorized safeguard, recognized group rules or statutory exception."
   },
   {
    "sector": "General / other",
    "provision": "Ss. 30–36",
    "text": "Enable access, portability, objection, erasure, restriction and correction under statutory conditions."
   },
   {
    "sector": "General / other",
    "provision": "S. 37(1)–(3)",
    "text": "Maintain appropriate security, prevent unauthorized onward use, review safeguards and implement retention/erasure controls."
   },
   {
    "sector": "General / other",
    "provision": "S. 37(4)",
    "text": "Notify the Office without delay and where feasible within 72 hours after awareness, unless unlikely to pose risk. Also notify affected individuals without delay for high-risk breaches."
   },
   {
    "sector": "General / other",
    "provision": "Ss. 37(5), 39–41",
    "text": "Appoint Thai representative where required; maintain prescribed processing records, impose processor safeguards, and appoint DPO where statutory criteria apply."
   }
  ],
  "supplemental": [
   {
    "title": "Supplementary evidence",
    "url": "https://mdes.go.th/law/detail/1909-Personal-Data-Protection-Act--B-E--2562--2019-"
   },
   {
    "title": "Supplementary evidence",
    "url": "https://www.mdes.go.th/law/detail/3542"
   },
   {
    "title": "Supplementary evidence",
    "url": "https://www.mdes.go.th/law/detail/4729"
   }
  ]
 },
 "TH-TECHCRIME-2566": {
  "source": "https://www.mdes.go.th/law/detail/9383",
  "scope": "Technology-crime framework covering categories including social media, telecom, financial and related providers. Amendment sets shared liability and standards defence.",
  "authority": "MDES, Electronic Transactions Commission (ETC), NBTC and relevant financial regulators",
  "tierNote": "Provider-category-specific standards. Social-media operators may share liability unless they establish compliance with prescribed preventive standards. Not a blanket strict-liability or game-specific law.",
  "points": [
   {
    "sector": "Social media",
    "provision": "Ss. 4/1, 8/10 (amended)",
    "text": "Social-media providers participate in liability for technology-crime damage unless they prove compliance with preventive standards or measures set by the competent authority."
   },
   {
    "sector": "Social media",
    "provision": "ETC notifications 2025 and 2026",
    "text": "Respond to qualifying false-content notices within 24 hours and meet paid-advertiser verification and retention standards in separately gazetted notifications."
   },
   {
    "sector": "Video games",
    "provision": "Ss. 4/1, 8/10",
    "text": "Game services are not automatically social-media providers. Determine whether functions place the operator within a covered category; no game monetisation or loot-box prohibition established here."
   },
   {
    "sector": "General / other",
    "provision": "S. 4",
    "text": "Covered financial, digital-asset and telecom actors disclose or exchange specified account, wallet, transaction and user data through authorized channels for prevention and investigation."
   },
   {
    "sector": "General / other",
    "provision": "S. 5",
    "text": "Relevant providers must disclose necessary user-registration or computer-traffic data within the time specified by an authorized investigative body where grounds exist."
   },
   {
    "sector": "General / other",
    "provision": "S. 5 and following provisions",
    "text": "Covered telecommunications services can be subject to authorized suspension directions and reinstatement procedures; scope depends on evidence and competent authority."
   },
   {
    "sector": "General / other",
    "provision": "Ss. 8/1–8/2 and 8/10",
    "text": "Statutory recovery and shared-liability regime; regulator-specific measures and claimant process determine application. Do not equate financial-sector duties with all platforms."
   }
  ],
  "supplemental": [
   {
    "title": "Supplementary evidence",
    "url": "https://www.mdes.go.th/law/detail/6664"
   },
   {
    "title": "Supplementary evidence",
    "url": "https://www.mdes.go.th/law/detail/7455"
   },
   {
    "title": "Supplementary evidence",
    "url": "https://www.mdes.go.th/law/detail/11871"
   },
   {
    "title": "Supplementary evidence",
    "url": "https://ratchakitcha.soc.go.th/documents/75754.pdf"
   },
   {
    "title": "Supplementary evidence",
    "url": "https://ratchakitcha.soc.go.th/documents/113758.pdf"
   }
  ]
 },
 "TH-ETC-SOCIAL-FRAUD-2568": {
  "source": "https://ratchakitcha.soc.go.th/documents/75754.pdf",
  "scope": "Qualifying false-content notification from the MDES information technology crime prevention division.",
  "authority": "Electronic Transactions Commission (ETC) and MDES",
  "tierNote": "No risk tiers in the notified rule; liability defence is tied to prescribed measures. Paid-advertiser measures separately added in 2026.",
  "points": [
   {
    "sector": "Social media",
    "provision": "Cl. 3",
    "text": "Upon notice from the identified MDES division that false or fabricated data could lead to technological crime, immediately suspend dissemination, no later than 24 hours from receipt."
   },
   {
    "sector": "Social media",
    "provision": "Cl. 3",
    "text": "Promptly notify the division of results of action taken."
   }
  ],
  "supplemental": [
   {
    "title": "Supplementary evidence",
    "url": "https://www.mdes.go.th/law/detail/9383"
   }
  ]
 },
 "TH-ETC-SOCIAL-ADS-2569": {
  "source": "https://ratchakitcha.soc.go.th/documents/113758.pdf",
  "scope": "Paid advertising displayed in Thailand through social media for which the provider receives a fee, whether paid by advertiser or another party.",
  "authority": "Electronic Transactions Commission (ETC) and ETDA",
  "tierNote": "No risk tiers stated in the final notification. Applies to paid ads within specified scope; proof of identity within past year is an exception to repeated verification.",
  "points": [
   {
    "sector": "Social media",
    "provision": "Cl. 2",
    "text": "Verify advertiser identity before each qualifying paid advertisement, unless that advertiser was verified within the previous year."
   },
   {
    "sector": "Social media",
    "provision": "Cl. 2(1)",
    "text": "Accept government-issued identity evidence that can be checked against a reliable source and confirm its linkage to the advertiser, e.g. facial comparison."
   },
   {
    "sector": "Social media",
    "provision": "Cl. 2(2)",
    "text": "Alternatively use a digital identification and authentication system meeting the reliability level specified by the ETC."
   },
   {
    "sector": "Social media",
    "provision": "Cl. 3",
    "text": "Retain necessary identifying information from start of advertising and for at least 90 days after the advertising service ends: name, identity or entity evidence, and contact information."
   },
   {
    "sector": "Social media",
    "provision": "Cl. 3",
    "text": "Where a different person pays for the advertisement, also retain the same minimum information for that payer."
   },
   {
    "sector": "Video games",
    "provision": "Cl. 2",
    "text": "Applies to qualifying social-media advertising of games as to other qualifying advertisements. Game operators are not automatically regulated as social-media advertising providers."
   }
  ],
  "supplemental": [
   {
    "title": "Supplementary evidence",
    "url": "https://www.etda.or.th/getattachment/Regulator/DigitalPlatform/law/FAQs-ETC_Notification_Social-Media_2.pdf.aspx?lang=th-TH"
   },
   {
    "title": "Supplementary evidence",
    "url": "https://www.mdes.go.th/law/detail/9383"
   },
   {
    "title": "Supplementary evidence",
    "url": "https://ratchakitcha.soc.go.th/documents/75754.pdf"
   }
  ]
 },
 "NP-MASS-13259": {
  "source": "https://radionepalonline.com/wp-content/uploads/2026/12/%E0%A4%86%E0%A4%AE%E0%A4%B8%E0%A4%9E%E0%A5%8D%E0%A4%9A%E0%A4%BE%E0%A4%B0-%E0%A4%AE%E0%A4%BE%E0%A4%A7%E0%A5%8D%E0%A4%AF%E0%A4%AE-%E0%A4%B8%E0%A4%AE%E0%A5%8D%E0%A4%AC%E0%A4%A8%E0%A5%8D%E0%A4%A7%E0%A5%80-%E0%A4%B5%E0%A4%BF%E0%A4%A7%E0%A5%87%E0%A4%AF%E0%A4%95-%E0%A5%A8%E0%A5%A6%E0%A5%AE%E0%A5%A9-%E0%A4%AA%E0%A5%81%E0%A4%B7-%E0%A5%AC_ielykvp.pdf",
  "scope": "Proposed mass-media framework including online news and digital media. No blanket application to ordinary social-media intermediaries, game services or AI companion providers.",
  "authority": "Department of Information and Broadcasting (proposed)",
  "tierNote": "No formal risk hierarchy. Self-employed media with fewer than five working journalists are excepted from mandatory self-regulation committee; other provisions depend on media category.",
  "points": [
   {
    "sector": "General / other",
    "provision": "Ss. 2, 5–6",
    "text": "Online mass-media operators within Nepal would register domain, language, publication location and editor/publisher details with the Department. Print/electronic media with online editions also register."
   },
   {
    "sector": "General / other",
    "provision": "S. 7",
    "text": "Display registration number/date, domain, publisher/operator and editor names, addresses and contact details on the homepage."
   },
   {
    "sector": "General / other",
    "provision": "S. 8",
    "text": "Department could restrict publication in Nepal of specific content published by foreign online news portals where confirmed to violate s.31. Not a general foreign social-platform blocking power."
   },
   {
    "sector": "General / other",
    "provision": "S. 22(1)–(5)",
    "text": "Apply self-regulation; establish independent expert committee within one month of publication, notify Department and disclose members. Self-employed media operated by fewer than five working journalists exempt from mandatory committee."
   },
   {
    "sector": "General / other",
    "provision": "S. 22(6)",
    "text": "Annually publish code of conduct, editorial policy and balance sheet."
   },
   {
    "sector": "General / other",
    "provision": "S. 31(1)",
    "text": "Covered mass-media institutions must not publish specified prohibited material, including content adverse to child best interests/privacy/dignity, seriously harmful false or synthetic content, hate and incitement."
   },
   {
    "sector": "General / other",
    "provision": "Ss. 33, 35–38",
    "text": "Unregistered online media or missing homepage details face proposed fine up to NPR100,000 and registration order within 15 days. Further sanctions for disobedience; prior opportunity to be heard and appeal to High Court within 35 days."
   },
   {
    "sector": "General / other",
    "provision": "S. 1(2)",
    "text": "Would commence on the 31st day after authentication, if enacted. No enactment or consultation deadline verified."
   }
  ],
  "supplemental": [
   {
    "title": "Supplementary evidence",
    "url": "https://moic.gov.np/content/13258/notice-requesting-opinions-suggestions-on-the-draft-bill/"
   },
   {
    "title": "Supplementary evidence",
    "url": "https://radionepalonline.com/2026/12/23/758520.html"
   },
   {
    "title": "Supplementary evidence",
    "url": "https://moic.gov.np/category/243/"
   }
  ]
 },
"TH-DPE-DRAFT-2569": {
  "source": "https://www.mdes.go.th/law/detail/11870",
  "scope": "Proposed cross-sector framework for digital intermediaries and platform services, including foreign providers directed at Thai users. Actual ministry consultation paper summarises 91 draft sections; complete statutory text not retrieved.",
  "authority": "Proposed Digital Platform Economy Committee and Office",
  "tierNote": "Proposed tiers: intermediary safe harbours; registered digital platforms; additional reporting and duties for qualifying platforms; marketplaces; significant platforms with additional conduct restrictions. Exact significant-platform thresholds not specified in retrieved summary.",
  "points": [
   {
    "sector": "Social media",
    "provision": "Ss. 7–13",
    "text": "Providers would appoint a contact; offshore intermediaries/platforms appoint authorized Thai representative unless below prescribed revenue/user thresholds."
   },
   {
    "sector": "Social media",
    "provision": "Ss. 14–23",
    "text": "Conditional safe harbours for intermediaries, conduit, caching and hosting; assess and prevent risks. Failure to comply with remedial orders resulting in user harm can entail shared liability."
   },
   {
    "sector": "Social media",
    "provision": "Ss. 14–23",
    "text": "Where inadequate preventive measures enable criminal use causing specified harm, proposed double applicable offence penalty unless provider establishes safe-harbour facts."
   },
   {
    "sector": "Social media",
    "provision": "Ss. 24–27",
    "text": "Notify business operations, changes and cessation when required; failure to notify loses safe-harbour protection. Registration may be refused/revoked for unlawful business."
   },
   {
    "sector": "Social media",
    "provision": "Ss. 28–38",
    "text": "Qualifying platforms report within 60 days of becoming eligible and annually report changes within 60 days of reporting-period end. Offshore targeting criteria apply; inconsistent terms may be invalid."
   },
   {
    "sector": "Video games",
    "provision": "Ss. 4, 28–54",
    "text": "Gaming service scope depends on actual platform/intermediary or marketplace functions and proposed thresholds. No specific loot-box or in-game currency rule evidenced in retrieved summary."
   },
   {
    "sector": "General / other",
    "provision": "Ss. 39–44",
    "text": "Proposed additional marketplace duties, including seller traceability and restrictions on unlawful goods/services, fake transactions, reviews or ratings."
   },
   {
    "sector": "General / other",
    "provision": "Ss. 45–54",
    "text": "Significant platforms face additional prohibitions and prescribed measures; exact criteria await full draft text."
   },
   {
    "sector": "General / other",
    "provision": "Ss. 73–84",
    "text": "Proposed sanctions including turnover-based administrative fines, daily penalties and up to THB500m where revenue unavailable; detailed applicable thresholds require full draft."
   }
  ],
  "supplemental": []
 }
}

export const wordCount=(s:string)=>s.trim().split(/\s+/).filter(Boolean).length
export type PoliticalDigest={ text:string; source:string; basis:'Reviewed primary source' | 'Government public broadcaster · unpaired House response' | 'Government public broadcaster · attributed statement' | 'Government public broadcaster · attributed debate account; official minutes confirm participation' | 'Government public broadcaster · collective ministerial answer confirmed by official minutes' | 'Official indexed legislative chronicle · direct body unavailable; no linked government reply' | 'Speaker-published party transcript · not government response' }
const d=(text:string,source:string):PoliticalDigest=>({text,source,basis:'Reviewed primary source'})
const hansard='https://hansard.parliament.uk/commons/2026-12-08/debates/03AA62D2-258B-4292-B687-162BEE7E6257/SocialMediaAgeOfAccess'
const written=(q:string,date='2026-12-11')=>'https://questions-statements.parliament.uk/written-questions/detail/'+date+'/'+q
// Explicit official cross-references and same-document government answers, preserving original event identities.
export const verifiedGovernmentLinks:Record<string,string[]>={
 "JP-DIET-20261208-121":["JP-DIET-20261208-120"],
 "JP-DIET-20261208-123":["JP-DIET-20261208-122"],
 "JP-DIET-20261208-125":["JP-DIET-20261208-124"],
 "JP-DIET-20261208-127":["JP-DIET-20261208-126"],
 "JP-DIET-20261208-129":["JP-DIET-20261208-128"],
 "JP-DIET-20261208-131":["JP-DIET-20261208-130"],
 "JP-DIET-20261208-142":["JP-DIET-20261208-141"],
 "JP-DIET-20261208-150":["JP-DIET-20261208-149"],
 "JP-DIET-20261208-175":["JP-DIET-20261208-174"],
 "MY-DR-20261126-GAME-FAHMI-A":["MY-DR-20261126-GAME-LEE-Q"],
 "MY-DR-20261126-FOREIGN-FAHMI-A":["MY-DR-20261126-FOREIGN-WAN-Q"],
 "MY-DR-20261203-IP-GOBIND-A":["MY-DR-20261203-IP-BANGI-Q"],
 "MY-DR-20261203-SAFETY-GOBIND-A":["MY-DR-20261203-SAFETY-SETIU-Q"],
 "TH-SENATE-2059-A":["TH-SENATE-2059-Q"],
 "TH-SENATE-2091-A":["TH-SENATE-2091-Q"],
 "TH-HOUSE-Q223-20260921-A":["TH-HOUSE-Q223-20260408"],
 "NP-UN-GOV-20260218":["NP-UN-RAPPORTEUR-20260309"],
 "NP-PC-REVIEW-20261222-TIMILSINA":["NP-PC-REVIEW-20261222-ARYAL"],
 "NP-NA-DEBATE-20250819-GURUNG":["NP-NA-DEBATE-20250819-SHAKYA", "NP-NA-DEBATE-20250819-RIJAL", "NP-NA-DEBATE-20250819-ALEMAGAR", "NP-NA-DEBATE-20250819-SHRESTHA", "NP-NA-DEBATE-20250819-BHUSAL", "NP-NA-DEBATE-20250819-SWAR", "NP-NA-DEBATE-20250819-BHATTARAI", "NP-NA-DEBATE-20250819-MISHRA", "NP-NA-DEBATE-20250819-BELBASE", "NP-NA-DEBATE-20250819-SAH", "NP-NA-DEBATE-20250819-DAHAL", "NP-NA-DEBATE-20250819-SHARMA", "NP-NA-DEBATE-20250819-ADHIKARI", "NP-NA-DEBATE-20250819-BC", "NP-NA-DEBATE-20250819-BISHWOKARMA"],
"IN-PQ-RS272-472-A": [
  "IN-PQ-RS272-472-Q"
 ],
"IN-PQ-LS189-203-A": [
  "IN-PQ-LS189-203-Q"
 ],
 "IN-PQ-LS189-486-A": [
  "IN-PQ-LS189-486-Q"
 ],
 "IN-PQ-LS189-689-A": [
  "IN-PQ-LS189-689-Q1",
  "IN-PQ-LS189-689-Q2"
 ],

 "CA-HOC152-C34-A1":["CA-HOC152-C34-Q1"],
 "CA-HOC152-C34-A2":["CA-HOC152-C34-Q2"],

 "IN-PQ-LS187-4191-A":["IN-PQ-LS187-4191-Q"],
 "IN-PQ-LS187-5615-A":["IN-PQ-LS187-5615-Q1", "IN-PQ-LS187-5615-Q2", "IN-PQ-LS187-5615-Q3", "IN-PQ-LS187-5615-Q4"],
 "IN-PQ-RS267-2466-A":["IN-PQ-RS267-2466-Q"],
 "IN-PQ-RS269-2227-A":["IN-PQ-RS269-2227-Q"],
 "IN-PQ-RS265-1334-A":["IN-PQ-RS265-1334-Q"],
 "IN-PQ-RS269-633-A":["IN-PQ-RS269-633-Q"],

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
 "UK-HL-20261215-CLEMENT-REGRET":{"text": "Clement-Jones tabled a regret motion criticising the draft’s logged-out and gaming exemptions, deferred livestreaming, stranger-contact and older-teen measures, provider self-assessment and continued processing of children’s data. He sought a harms-based design regime and independent enforcement review; the parliamentary record does not establish a vote or government reply.", "source": "https://lordsbusiness.parliament.uk/ItemOfBusiness?businessPaperDate=2026-12-16&itemOfBusinessId=181530&sectionId=48", "basis": "Reviewed primary source"},
 "MX-SEN-20261103-CAMPUZANO":{"text": "Campuzano presented PAN’s opposition to the bill, arguing that penalties and repeat-infringer termination policies could discourage legitimate criticism, investigations, videos and political cartoons. She demanded effective safeguards for lawful publications and against unjustified loss of internet access. Her party’s published transcript is not a government reply.", "source": "https://www.pan.senado.gob.mx/2026/11/advierte-gppan-en-el-senado-que-ley-antimemes-podria-ser-censura-para-creadores-y-blindaje-para-funcionarios/", "basis": "Speaker-published party transcript · not government response"},
 "MX-SEN-20261103-SANMIGUEL":{"text": "Sanmiguel opposed secondary liability, arguing that requiring providers to remove accounts, suspend connections and filter content could encourage over-removal and chill political satire and dissent. She called for due process and opposed the measure in the Senate. Her party’s published speech records her position, not government policy.", "source": "https://www.pan.senado.gob.mx/2026/11/senadora-imelda-sanmiguel-sanchez-respecto-al-dictamen-en-materia-de-responsabilidad-secundaria-para-proveedores-de-internet/", "basis": "Speaker-published party transcript · not government response"},
 "MX-CD-20261007-KALIONCHIZ":{"text": "Kalionchiz opposed the draft, arguing that copyright liability could prevent people sharing critical political information on social media, including reused audio, political cartoons, memes and opinion texts about government officials. This was his stated concern during debate, not a confirmed legal effect.", "source": "https://sil.gobernacion.gob.mx/ModulosSIL/index.php?CveSesion=5155057", "basis": "Official indexed legislative chronicle · direct body unavailable; no linked government reply"},
 "MX-CD-20261007-VIDALES":{"text": "Vidales questioned the proposed sanctions on internet providers and digital platforms, focusing on measures that would lead them to impose consequences on users, including internet-service suspension. The official legislative chronicle records this criticism, not a government response or a finding about the final statute.", "source": "https://sil.gobernacion.gob.mx/ModulosSIL/index.php?CveSesion=5155057", "basis": "Official indexed legislative chronicle · direct body unavailable; no linked government reply"},
 "MX-CD-20261007-HERRERA":{"text": "Herrera defended the presidential initiative as an attempt to make internet-service providers responsible for the proper use of their services by users under the US–Mexico–Canada trade agreement’s copyright provisions. The official intervention summary frames his support around copyright protection and provider responsibility.", "source": "https://sil.gobernacion.gob.mx/Librerias/pp_Intervenciones.php?Asunto=5156358", "basis": "Official indexed legislative chronicle · direct body unavailable; no linked government reply"},
 "JP-DIET-20261208-120":d("Asked how the ministry would make election-integrity duties effective when guidance lists recommended steps but leaves implementation to providers, including monetization changes, synthetic content handling, identity and location verification, boosting trusted information and countering artificial amplification.","https://kokkai.ndl.go.jp/txt/122214601X00520261208/120"),
 "JP-DIET-20261208-121":d("MIC said the law mandates mitigation but leaves specifics to providers to protect free expression. Public reporting and a standardized comparison format should drive accountability; the ministry will maintain close dialogue to encourage adequate and understandable measures.","https://kokkai.ndl.go.jp/txt/122214601X00520261208/121"),
 "JP-DIET-20261208-122":d("Asked when large platforms must first disclose election-integrity measures after the amendment commences on 1 March 2027.","https://kokkai.ndl.go.jp/txt/122214601X00520261208/122"),
 "JP-DIET-20261208-123":d("MIC confirmed Article 28 requires annual publication by end-May: the first report will cover measures taken from 1–31 March 2027 and must be published by 31 May 2027.","https://kokkai.ndl.go.jp/txt/122214601X00520261208/123"),
 "JP-DIET-20261208-124":d("Urged platforms to publish their planned safeguards before March commencement and the April local elections, so users, experts and authorities can compare and assess measures in advance.","https://kokkai.ndl.go.jp/txt/122214601X00520261208/124"),
 "JP-DIET-20261208-125":d("MIC said advance publication before commencement remains voluntary, but is important for transparency and freedom of expression; the draft guidance encourages it and the ministry will promote proactive voluntary disclosure.","https://kokkai.ndl.go.jp/txt/122214601X00520261208/125"),
 "JP-DIET-20261208-126":d("Argued that suppressing political content uniformly would undermine freedom of expression. Favoured transparency about funding and coordinated amplification, advertising and impersonation rather than restricting ordinary political opinions. Asked the minister how guidance balances election integrity and free expression.","https://kokkai.ndl.go.jp/txt/122214601X00520261208/126"),
 "JP-DIET-20261208-127":d("The minister said the amendment reflects cross-party agreement and draft guidance combines recommended mitigations with safeguards against chilling expression. MIC will encourage proportionate, diverse measures that protect expression while safeguarding election fairness.","https://kokkai.ndl.go.jp/txt/122214601X00520261208/127"),
 "JP-DIET-20261208-128":d("Called for timely evidence of platform mitigations during elections, including responses to false information, AI-generated materials and mass amplification, rather than only retrospective annual reporting.","https://kokkai.ndl.go.jp/txt/122214601X00520261208/128"),
 "JP-DIET-20261208-129":d("The minister supported timely understanding and ongoing evaluation through mandatory annual reports and ad hoc checks as needed. Guidance changes would follow discussion in the cross-party election-campaign forum; MIC will gather evidence to support that process.","https://kokkai.ndl.go.jp/txt/122214601X00520261208/129"),
 "JP-DIET-20261208-130":d("Raised risks that foreign-funded advertising or influencers can use domestic accounts, making location labels insufficient. Requested transparency on actual sponsors and sources of funds, and asked how government views opaque foreign financing and coordinated amplification.","https://kokkai.ndl.go.jp/txt/122214601X00520261208/130"),
 "JP-DIET-20261208-131":d("The election bureau acknowledged foreign influence as a threat and referenced cross-agency coordination, platform-law implementation and literacy. Paid internet advertising transparency remains for cross-party consideration; the July amendment resolution called for further examination, not an enacted new funding disclosure duty.","https://kokkai.ndl.go.jp/txt/122214601X00520261208/131"),
 "JP-DIET-20261208-141":d("Asked whether parties paying influencers for undisclosed political posts face rules comparable to commercial stealth-marketing restrictions, including payment for favorable or defamatory posts. Requested clarification of existing election-law limits.","https://kokkai.ndl.go.jp/txt/122214601X00520261208/141"),
 "JP-DIET-20261208-142":d("The election bureau said election law has no general requirement to disclose requested SNS posts. Reasonable pay for ordinary political activity is not automatically prohibited, while paid election campaigning is generally restricted apart from specified roles and may trigger bribery provisions.","https://kokkai.ndl.go.jp/txt/122214601X00520261208/142"),
 "JP-DIET-20261208-149":d("Asked the minister how election fairness should be preserved where influential online creators rival traditional media and digital campaign practices outpace legacy rules.","https://kokkai.ndl.go.jp/txt/122214601X00520261208/149"),
 "JP-DIET-20261208-150":d("The minister emphasized balancing campaign freedom against financial influence, cited July 2026 legislation requiring disclosure of AI-created or modified images in covered campaign materials, and said further election and political-finance rules should be debated by parties.","https://kokkai.ndl.go.jp/txt/122214601X00520261208/150"),
 "JP-DIET-20261208-174":d("Urged the minister to explore converting Govbot from scripted FAQ responses to generative AI, arguing that agentic AI could improve government and municipal services.","https://kokkai.ndl.go.jp/txt/122214601X00520261208/174"),
 "JP-DIET-20261208-175":d("The minister said MIC had considered generating FAQ updates with AI and would study direct, web-based generative responses with the Digital Agency to improve convenience and reduce administrative workloads. No rollout date or private AI companion regulation was announced.","https://kokkai.ndl.go.jp/txt/122214601X00520261208/175"),
 "JP-DIET-222-52-Q":d("Yamamoto asked whether existing consumer law covers forced ad viewing and deceptive close buttons, whether planned dark-pattern regulation or a 2027 bill will address these practices, and whether ad networks, apps, websites and platforms should face pre-screening, removal, accessibility and common close-button standards.","https://www.shugiin.go.jp/Internet/itdb_shitsumon_pdf_s.nsf/html/shitsumon/pdfS/a222052.pdf/$File/a222052.pdf"),
 "JP-SENATE-222-117-Q":d("Makiyama welcomed the youth-safety review but urged stronger legal protections. Asked about narrowly limiting communications secrecy to protect children in grave danger, privacy-preserving age verification and circumvention prevention, AI-assisted detection of risky direct-message contact, and platform responsibilities coordinated with police and local authorities.","https://www.sangiin.go.jp/japanese/joho1/kousei/syuisyo/222/syup/s222117.pdf"),
 "PH-HB00013-2025-FERDINAND-MARTIN-ROMUALDEZ":{"text": "Joint sponsor memorandum argues for a national governance framework that enables economic and public-service benefits while reducing privacy, discrimination, workforce and harmful-use risks. Proposes safety testing, human accountability and understandable decisions. This is a shared position, not separate speeches.", "source": "https://docs.congress.hrep.online/legisdocs/basic_20/HB00013.pdf", "basis": "Reviewed primary source"},
 "PH-HB00013-2025-ANDREW-JULIAN-ROMUALDEZ":{"text": "Joint sponsor memorandum argues for a national governance framework that enables economic and public-service benefits while reducing privacy, discrimination, workforce and harmful-use risks. Proposes safety testing, human accountability and understandable decisions. This is a shared position, not separate speeches.", "source": "https://docs.congress.hrep.online/legisdocs/basic_20/HB00013.pdf", "basis": "Reviewed primary source"},
 "PH-HB00013-2025-JUDE-ACIDRE":{"text": "Joint sponsor memorandum argues for a national governance framework that enables economic and public-service benefits while reducing privacy, discrimination, workforce and harmful-use risks. Proposes safety testing, human accountability and understandable decisions. This is a shared position, not separate speeches.", "source": "https://docs.congress.hrep.online/legisdocs/basic_20/HB00013.pdf", "basis": "Reviewed primary source"},
 "PH-HB00057-2025-RAYMOND-ADRIAN-SALCEDA":{"text": "Salceda argued that AI growth requires an institutional framework with enforceable rights, risk classifications, audits and transparency. His proposed national code addresses harmful uses and high-risk deployment while supporting innovation, infrastructure and skills.", "source": "https://docs.congress.hrep.online/legisdocs/basic_20/HB00057.pdf", "basis": "Reviewed primary source"},
 "PH-EO131-2026-MARCOS":{"text": "The President signed the framework directing government coordination, risk-proportionate policy, technical assurance, infrastructure and workforce capability. The council must monitor implementation and advise on further policies and legislation. The order does not legislate standalone platform penalties.", "source": "https://lawphil.net/executive/execord/eo2026/eo_131_2026.html", "basis": "Reviewed primary source"},
 "PH-HB12014-2026-BENITEZ":{"text": "Benitez argued that existing privacy, cybercrime, copyright and labour statutes do not fully establish enforceable AI rights or remedies. The bill would build on EO 131 rather than replace its Council, protecting affected persons and children while enabling innovation and supporting creative workers.", "source": "https://docs.congress.hrep.online/legisdocs/basic_20/HB12014.pdf", "basis": "Reviewed primary source"},
 "PH-HB12024-2026-CATULPOS":{"text": "Catulpos argued that manipulated digital content can create false authenticity claims and real harm, while technical signals cannot alone establish truth. Proposed risk-based disclosure, voluntary interoperable verification and protections for anonymous expression and smaller providers rather than blanket monitoring or censorship.", "source": "https://docs.congress.hrep.online/legisdocs/basic_20/HB12024.pdf", "basis": "Reviewed primary source"},
 "PH-HB10362-2026-DIOKNO":{"text": "Joint explanatory memorandum of the four coauthors argues for human-centred AI governance, enforceable rights against harmful automated decisions and synthetic deception, institutional readiness, worker protection and responsible adoption. This is a shared sponsor document, not a separately attributed individual speech.", "source": "https://docs.congress.hrep.online/legisdocs/basic_20/HB10362.pdf", "basis": "Reviewed primary source"},
 "PH-HB10362-2026-CENDA\u00d1A":{"text": "Joint explanatory memorandum of the four coauthors argues for human-centred AI governance, enforceable rights against harmful automated decisions and synthetic deception, institutional readiness, worker protection and responsible adoption. This is a shared sponsor document, not a separately attributed individual speech.", "source": "https://docs.congress.hrep.online/legisdocs/basic_20/HB10362.pdf", "basis": "Reviewed primary source"},
 "PH-HB10362-2026-ISMULA":{"text": "Joint explanatory memorandum of the four coauthors argues for human-centred AI governance, enforceable rights against harmful automated decisions and synthetic deception, institutional readiness, worker protection and responsible adoption. This is a shared sponsor document, not a separately attributed individual speech.", "source": "https://docs.congress.hrep.online/legisdocs/basic_20/HB10362.pdf", "basis": "Reviewed primary source"},
 "PH-HB10362-2026-BAG-AO":{"text": "Joint explanatory memorandum of the four coauthors argues for human-centred AI governance, enforceable rights against harmful automated decisions and synthetic deception, institutional readiness, worker protection and responsible adoption. This is a shared sponsor document, not a separately attributed individual speech.", "source": "https://docs.congress.hrep.online/legisdocs/basic_20/HB10362.pdf", "basis": "Reviewed primary source"},
 "PH-HB02738-2025-VERGARA":{"text": "Vergara argued online games have benefits but also pose potential age-inappropriate content and monetisation risks. Proposed a dedicated classification board to guide parents, developers, distributors, ISPs and cafés, with rules on age suitability and access rather than assuming self-regulation alone.", "source": "https://docs.congress.hrep.online/legisdocs/basic_20/HB02738.pdf", "basis": "Reviewed primary source"},
 "PH-HB11300-2026-SANTOS":{"text": "Delos Santos described esports as an established competitive and professional activity that merits institutional support. Proposed government facilitation of training and practice infrastructure in partnership with esports organizations, positioning the sector as a legitimate sporting and economic opportunity.", "source": "https://docs.congress.hrep.online/legisdocs/basic_20/HB11300.pdf", "basis": "Reviewed primary source"},
 "PH-HR00794-2026-ODUCADO":{"text": "Oducado called for a committee inquiry into pre-teen internet use and in-game purchases, examining financial, social and developmental impacts, platform safeguards, parental controls and digital literacy. Asked relevant government agencies to provide evidence and policy recommendations; no actual government response established.", "source": "https://docs.congress.hrep.online/legisdocs/basic_20/HR00794.pdf", "basis": "Reviewed primary source"},
 "PH-PIDS-20261124-TUANO":{"text": "Tuaño called for protections grounded in evidence rather than simply restricting children’s access to platforms. He urged distinguishing ordinary gaming from problematic gaming and exposure to harmful content from actual radicalisation, researching effective safeguards while preserving children’s rights to learn, play and participate.", "source": "https://pids.gov.ph/details/news/press-releases/pids-partners-call-for-evidence-based-policies-to-address-children-s-online-risks", "basis": "Reviewed primary source"},
 "PH-PIDS-20261124-DATILES":{"text": "Datiles-Caraan cautioned against treating reports or school incidents as automatic proof of radicalisation. She called for individual assessment, early reporting and coordination in protecting children. Her remarks concern prevention and investigative standards, not a platform enforcement order.", "source": "https://pids.gov.ph/details/news/press-releases/pids-partners-call-for-evidence-based-policies-to-address-children-s-online-risks", "basis": "Reviewed primary source"},
 "PH-HB12020-2026-CATULPOS":{"text": "Catulpos argued that shared devices and linked payment accounts leave families exposed to unauthorized in-game charges, with refunds dependent on merchant rules. Proposed per-purchase consent, a clear local remedy, app-store accountability and spending controls without eliminating lawful digital purchases.", "source": "https://docs.congress.hrep.online/legisdocs/basic_20/HB12020.pdf", "basis": "Reviewed primary source"},
 "PH-HB11464-2026-CATULPOS":{"text": "Catulpos argued that platform terms alone leave children vulnerable to unwanted contact and commercial inducements. His proposal protects ordinary gameplay while closing communication and discovery by default, requiring accountable safeguards and guardian-linked approval rather than relying on parental vigilance alone.", "source": "https://docs.congress.hrep.online/legisdocs/basic_20/HB11464.pdf", "basis": "Reviewed primary source"},
 "PH-HB09964-2026-ADIONG":{"text": "Adiong argued that existing abuse and privacy laws respond largely after harm, while game communication tools require affirmative safety-by-design duties. Proposed automatic disabling of risky minor chat/audio and adult-to-minor contact while allowing age-appropriate ordinary gameplay.", "source": "https://docs.congress.hrep.online/legisdocs/basic_20/HB09964.pdf", "basis": "Reviewed primary source"},
 "PH-HB10486-2026-CHUA":{"text": "Chua argued that self-declared ages do not reliably protect children and proposed extending MTRCB classification and child-safety certification to digital platforms, including games, while preserving privacy, due process, expression and parental responsibility.", "source": "https://docs.congress.hrep.online/legisdocs/basic_20/HB10486.pdf", "basis": "Reviewed primary source"},
 "PH-SBN-20-2424-SOTTO-Q":{"text": "Asked for a transition before disabling under-16 accounts, whether chat-enabled games and monetised child content should be covered, and faster DICT enforcement and reporting. Sought clearer disabling-order procedures and family-court jurisdiction; these were proposals during second reading.", "source": "https://senate.gov.ph/legacy/lis_bills/5086646727%21.pdf", "basis": "Reviewed primary source"},
 "PH-SBN-20-2424-PADILLA-A":{"text": "Said the committee-stage intent was to include games with chat features and preserve educational and family messaging exceptions. Open to a transition from two weeks to 60 days and more direct DICT powers; these are sponsor explanations, not executive commitments or final law.", "source": "https://senate.gov.ph/legacy/lis_bills/5086646727%21.pdf", "basis": "Reviewed primary source"},
 "PH-SBN-20-2424-GATCHALIAN":{"text": "Expressed concern about interactive games such as Roblox and stated that he would recommend amendments ensuring such games could not evade the proposed measure. Also argued that a PHP1 million proposed penalty offered weak deterrence compared with larger overseas penalties.", "source": "https://senate.gov.ph/legacy/lis_bills/5086646727%21.pdf", "basis": "Reviewed primary source"},
 "PH-SBN-20-2424-HONTIVEROS":{"text": "Urged action on online threats affecting children and said proposed amendments should cover online game chat features. Cited her office’s participation in executive-led discussions with Meta on imminent-threat data sharing; this was a reported meeting commitment, not a new statutory duty.", "source": "https://senate.gov.ph/legacy/lis_bills/5086646727%21.pdf", "basis": "Reviewed primary source"},
 "PH-SBN-20-2424-TULFO-Q":{"text": "Asked how age misrepresentation would be addressed, whether platforms would be liable for threats and harmful material and whether Philippine fines should increase. Urged meaningful accountability given the scale of large platform businesses.", "source": "https://senate.gov.ph/legacy/lis_bills/5086646727%21.pdf", "basis": "Reviewed primary source"},
 "PH-SBN-20-2424-PADILLA-TULFO":{"text": "Explained that the proposal required stricter age verification subject to data privacy laws, supported direct DICT enforcement powers and was open to increasing platform fines. He spoke as sponsoring senator, not as government respondent.", "source": "https://senate.gov.ph/legacy/lis_bills/5086646727%21.pdf", "basis": "Reviewed primary source"},
 "NP-FNJ-SHARMA-20261106":{"text": "Led delegation urging the President not to promulgate the amendment ordinance, citing risks to press and expression rights. Federation maintained the process lacked stakeholder participation and sought constitutional discretion. No individual presidential reply identified in the Federation’s official account.", "source": "https://fnjnepal.org/en/news/321", "basis": "Reviewed primary source"},
 "NP-PC-SHRESTHA-20261207":{"text": "In a direct interview, the chair supported extending legal authority to online journalism, arguing it formalized existing practice and did not penalize personal opinions or satire. Stressed there were no fines or imprisonment under the proposed ordinance and rejected the characterization of blanket social-media monitoring.", "source": "https://kathmandupost.com/interviews/2026/12/07/press-council-chair-umesh-shrestha-on-the-ordinance-online-media-and-the-line-between-journalism-and-opinion", "basis": "Reviewed primary source"},
 "NP-FNJ-DAHAL-20261221":{"text": "Signed the Federation’s third-phase announcement opposing the proposed ordinance and criticizing ministerial conduct and inadequate stakeholder engagement. Planned to seek commitments from national and provincial legislators and chamber leaders on press freedom. Reported no government dialogue resolving its demands.", "source": "https://fnjnepal.org/en/press/1044", "basis": "Reviewed primary source"},
 "NP-FNJ-DAHAL-20261223":{"text": "Reported that the Federation sought to distribute a nine-point appeal to lawmakers in the House premises and would continue delivery to legislative mailboxes. Requested protection of expression and peaceful civic engagement. No individual legislator commitment or formal government response was documented.", "source": "https://fnjnepal.org/en/press/1045", "basis": "Reviewed primary source"},

 "NP-UN-RAPPORTEUR-20260309":{"text": "The published country-visit report describes nationwide restrictions affecting several social platforms before the September 2025 protests, in the context of wider civic and socioeconomic issues. The government had disputed the corresponding observation in its separate comments published in February. Neither is a substitute for the actual provider order.", "source": "https://digitallibrary.un.org/record/4111831/files/A_HRC_61_41_Add.1-EN.pdf#page=3", "basis": "Reviewed primary source"},
 "NP-UN-GOV-20260218":{"text": "The government contested the characterization of a nationwide social-media ban, saying it had requested registration under existing law and disputing that the protests were centered on such a ban. This later official position contrasts with its own September 2025 statements confirming restrictions on unregistered services.", "source": "https://digitallibrary.un.org/record/4102837/files/A_HRC_61_41_Add.2-EN.pdf#page=3", "basis": "Reviewed primary source"},

 "NP-PC-REVIEW-20261222-ARYAL":{"text": "His department submitted a study proposing financially and technologically independent oversight, expanded digital-media jurisdiction, platform accountability and assessment of algorithmic influence. It advocates safeguards for free expression and multi-stakeholder responses to deepfakes, misinformation and AI content. Full report not retrieved.", "source": "https://radionepalonline.com/2026/12/22/758288.html", "basis": "Government public broadcaster · attributed statement"},
 "NP-PC-REVIEW-20261222-TIMILSINA":{"text": "Receiving the university study, the minister committed to adapting media regulation to the digital era and prioritizing workable recommendations. He called for accountability and modernization of traditional regulatory practice. No specific bill introduction, binding decision, implementation deadline or commitment to every recommendation was announced.", "source": "https://radionepalonline.com/2026/12/22/758288.html", "basis": "Government public broadcaster · attributed statement"},
 "NP-NHRC-MAGAR-20261220":{"text": "The chair said the commission prioritized monitoring emerging technology-related rights issues, including AI, privacy, misinformation and deepfakes. Urged human rights defenders to monitor abuses, raise awareness and support access to justice. No new instrument, mandated provider action or specific enforcement case identified.", "source": "https://radionepalonline.com/en/2026/12/20/440292.html", "basis": "Government public broadcaster · attributed statement"},
 "NP-CHILD-GAMES-20261223-GHIMIRE":{"text": "Advocated open conversations about what children view, who they contact online and which games they play, alongside safe technology use and privacy literacy. Urged nonpunitive reporting to parents after negative experiences. No platform-specific obligation or government response was reported.", "source": "https://radionepalonline.com/2026/12/23/758606.html", "basis": "Government public broadcaster · attributed statement"},
 "NP-TIMILSINA-20261226":{"text": "Said protecting expression and human rights is a basic government responsibility, while wrongdoing under the guise of press freedom should be addressed. Confirmed the mass communication draft had been released for public feedback. Did not personally identify a submission deadline or announce a separate social-media law.", "source": "https://radionepalonline.com/2026/12/26/759209.html", "basis": "Government public broadcaster · attributed statement"},

 "NP-PM-OLI-20250815":{"text": "Called for social media companies operating in Nepal to register, pay tax and comply with domestic law. Said the communications ministry had been directed to enforce those requirements; framed the approach alongside support for local and foreign digital investment.", "source": "https://radionepalonline.com/en/2025/08/15/414933.html", "basis": "Government public broadcaster · attributed statement"},
 "NP-GURUNG-20250904":{"text": "Said unregistered platforms would be deactivated after the seven-day registration deadline and that NTA had been instructed accordingly. Described restoration as following registration and the measure as a response to repeated notices, rather than permanent closure.", "source": "https://radionepalonline.com/en/2025/09/04/416176.html", "basis": "Government public broadcaster · attributed statement"},
 "NP-THAKUR-20250907":{"text": "Reported access to unlisted social networks had been restricted through NTA and network providers. Reiterated the call for registration, Nepal-based contact, grievance and self-regulation officers; framed this as accountable online activity while respecting constitutional expression. Registration was described as free.", "source": "https://radionepalonline.com/en/2025/09/07/416338.html", "basis": "Government public broadcaster · attributed statement"},
 "NP-NA-DEBATE-20250819-SHAKYA":{"text": "Compared international approaches to social-media governance and hoped the bill would address online harms. Distinguished legitimate regulation from overly restrictive control; no specific amendment wording attributed in the published report.", "source": "https://radionepalonline.com/en/2025/08/20/415232.html", "basis": "Government public broadcaster · attributed debate account; official minutes confirm participation"},
 "NP-NA-DEBATE-20250819-RIJAL":{"text": "Warned that certain clauses were oriented towards control rather than responsible regulation, and could interfere with freedom of expression and opinion. The report did not identify every disputed provision or proposed amendment.", "source": "https://radionepalonline.com/en/2025/08/20/415232.html", "basis": "Government public broadcaster · attributed debate account; official minutes confirm participation"},
 "NP-NA-DEBATE-20250819-ALEMAGAR":{"text": "Recognized the need for social-network regulation but opposed using it as a vehicle for control. The available account did not identify detailed amendments or requirements aimed specifically at games.", "source": "https://radionepalonline.com/en/2025/08/20/415232.html", "basis": "Government public broadcaster · attributed debate account; official minutes confirm participation"},
 "NP-NA-DEBATE-20250819-SHRESTHA":{"text": "Argued that the new framework must not infringe freedom of expression. No specific clause or alternative licensing mechanism was attributed by the available government public broadcaster report.", "source": "https://radionepalonline.com/en/2025/08/20/415232.html", "basis": "Government public broadcaster · attributed debate account; official minutes confirm participation"},
 "NP-NA-DEBATE-20250819-BHUSAL":{"text": "Echoed concerns about protecting expression under the bill. The broadcaster provides only a brief attribution, so detailed positions on particular provisions or amendments remain unverified.", "source": "https://radionepalonline.com/en/2025/08/20/415232.html", "basis": "Government public broadcaster · attributed debate account; official minutes confirm participation"},
 "NP-NA-DEBATE-20250819-SWAR":{"text": "Called for changes to provisions that conflict with other existing laws. The published account did not identify the affected statutes or proposed amendment language.", "source": "https://radionepalonline.com/en/2025/08/20/415232.html", "basis": "Government public broadcaster · attributed debate account; official minutes confirm participation"},
 "NP-NA-DEBATE-20250819-BHATTARAI":{"text": "Argued that proposed provisions interfering with free speech needed correction. No clause-specific alternative or ministerial response directed exclusively to him was identified in the accessible account.", "source": "https://radionepalonline.com/en/2025/08/20/415232.html", "basis": "Government public broadcaster · attributed debate account; official minutes confirm participation"},
 "NP-NA-DEBATE-20250819-MISHRA":{"text": "Suggested authentic account identity could reduce fake accounts on social networks. The report provides no detailed method, verification standard, or position on mandatory identity disclosure beyond this observation.", "source": "https://radionepalonline.com/en/2025/08/20/415232.html", "basis": "Government public broadcaster · attributed debate account; official minutes confirm participation"},
 "NP-NA-DEBATE-20250819-BELBASE":{"text": "Emphasized education and digital literacy rather than control of social platforms. The report records this general policy preference, but not a specific education or enforcement programme.", "source": "https://radionepalonline.com/en/2025/08/20/415232.html", "basis": "Government public broadcaster · attributed debate account; official minutes confirm participation"},
 "NP-NA-DEBATE-20250819-SAH":{"text": "Called for thorough legislative deliberation and criticized absence of a mediation provision. The published account did not specify whether she supported the remaining substantive licensing or content obligations.", "source": "https://radionepalonline.com/en/2025/08/20/415232.html", "basis": "Government public broadcaster · attributed debate account; official minutes confirm participation"},
 "NP-NA-DEBATE-20250819-DAHAL":{"text": "Said the parliamentary bill could move forward with corrections. The accessible account identifies this procedural and amendment-oriented position without listing the specific corrections she sought.", "source": "https://radionepalonline.com/en/2025/08/20/415232.html", "basis": "Government public broadcaster · attributed debate account; official minutes confirm participation"},
 "NP-NA-DEBATE-20250819-SHARMA":{"text": "Named among four members advocating that the bill respect human rights. This is the broadcaster’s collective attribution; his separate detailed argument or proposed amendments are not available.", "source": "https://radionepalonline.com/en/2025/08/20/415232.html", "basis": "Government public broadcaster · attributed debate account; official minutes confirm participation"},
 "NP-NA-DEBATE-20250819-ADHIKARI":{"text": "Named among four members advocating that the bill respect human rights. This is a collective attribution in the accessible report; his detailed individual argument is not verified.", "source": "https://radionepalonline.com/en/2025/08/20/415232.html", "basis": "Government public broadcaster · attributed debate account; official minutes confirm participation"},
 "NP-NA-DEBATE-20250819-BC":{"text": "Named among four members advocating that the bill respect human rights. The report does not separate her precise proposals from the broader concern shared by the group.", "source": "https://radionepalonline.com/en/2025/08/20/415232.html", "basis": "Government public broadcaster · attributed debate account; official minutes confirm participation"},
 "NP-NA-DEBATE-20250819-BISHWOKARMA":{"text": "Named among four members advocating that the bill respect human rights. The available account does not identify a distinct amendment or individual position on particular provisions.", "source": "https://radionepalonline.com/en/2025/08/20/415232.html", "basis": "Government public broadcaster · attributed debate account; official minutes confirm participation"},
 "NP-NA-DEBATE-20250819-GURUNG":{"text": "Answered the debate collectively: maintained the draft contained no ambiguity but accepted corrections if needed. Said rising cybercrime justified action and cited the separate Media Council Bill and social tolerance; acknowledged new issues required sufficient deliberation. No speaker-specific reply is documented.", "source": "https://radionepalonline.com/en/2025/08/20/415232.html", "basis": "Government public broadcaster · collective ministerial answer confirmed by official minutes"},

 "KR-PIPC-CHILD-PLAN-ANNOUNCEMENT": {
  "text": "Song highlighted special privacy protections for digital-native children and youth, and said the commission would proactively improve protections so they can use new technology without fearing privacy violations. The roadmap sets proposed age-differentiated defaults, guardian-consent reform and rights to remove childhood posts; not yet enacted.",
  "source": "https://pipc.go.kr/np/cop/bbs/selectBoardArticle.do?bbsId=BS074&mCode=C020010000&nttId=12760",
  "basis": "Reviewed primary source"
 },
 "KR-PIPC-APEC-20261222": {
  "text": "Lee welcomed the Korea-led APEC study as a basis for common regional child-privacy policy and international cooperation. He committed to sharing domestic experience and advancing joint responses so children and youth can use digital environments safely. The study offers nonbinding recommendations, not enacted national obligations.",
  "source": "https://pipc.go.kr/np/cop/bbs/selectBoardArticle.do?bbsId=BS074&mCode=C020010000&nttId=12746",
  "basis": "Reviewed primary source"
 },
 "KR-KFTC-CONSUMER-PLAN-20261221": {
  "text": "Joo said consumer protection would prioritise AI-generated advertising scrutiny, harmful distribution, unfair practices, platform responsibility and collective litigation. The committee approved the 2027 implementation plan; government responses to consumer-group proposals discuss future algorithm transparency and e-commerce amendments, but do not establish a specific new legislative filing.",
  "source": "https://www.korea.kr/common/download.do?fileId=198615433&tblKey=GMN",
  "basis": "Reviewed primary source"
 },
"CA-C22-20261214-DEACON": {
  "text": "Deacon supported judicially authorized access to metadata already collected but opposed broader ministerial powers that could require many electronic-service providers to build collection capabilities. He argued for narrower retention duties and stronger safeguards; his earlier amendment was defeated.",
  "source": "https://sencanada.ca/en/content/sen/chamber/451/debates/114db_2026-12-14-e",
  "basis": "Reviewed primary source"
 },
 "CA-C22-20261214-PATE": {
  "text": "Pate criticized the House rejection of her amendment requiring collection and publication of impacts of the new investigative powers on overrepresented groups. She argued that the government response did not make a concrete commitment to transparency about discriminatory impacts.",
  "source": "https://sencanada.ca/en/content/sen/chamber/451/debates/114db_2026-12-14-e",
  "basis": "Reviewed primary source"
 },
"CA-S252-20261203-MARTIN": {
  "text": "Sponsor Martin argued that commercial producers and distributors should verify adulthood and consent before profiting, and website operators should remove material after written requests. She presented recordkeeping, accountability and removal orders as a way to shift responsibility from victims to businesses.",
  "source": "https://sencanada.ca/en/content/sen/chamber/451/debates/110db_2026-12-03-e",
  "basis": "Reviewed primary source"
 },
 "CA-S252-20261203-MIVILLE": {
  "text": "As bill critic, Miville-Dechêne supported stricter duties for commercial content platforms, emphasizing documented age and consent, meaningful withdrawal and removal rights, and government-specified record standards. She regarded the registry proposal as a step toward accountability, not a complete solution.",
  "source": "https://sencanada.ca/en/content/sen/chamber/451/debates/110db_2026-12-03-e",
  "basis": "Reviewed primary source"
 },
 "CA-RIDR-AI-20261201": {
  "text": "Senior tabled the Human Rights Committee report proposing stronger child privacy and online safety laws (Recommendation 1), future child/youth expert consultation on AI/chatbot mental health and possible age restrictions (Recommendation 4), and resourced oversight bodies to address algorithmic bias, discrimination and youth radicalization (Recommendation 8).",
  "source": "https://sencanada.ca/content/sen/committee/451/RIDR/reports/RIDR_SS-4_6Report_e.pdf",
  "basis": "Reviewed primary source"
 },
 "CA-RIDR-AI-20261208-REQUEST": {
  "text": "Senior moved adoption of the report and a detailed government response, naming the AI and Digital Innovation minister in consultation with Industry and Jobs and Families. Senate adopted the motion. Under rule 12-23, response or explanation is due within 150 days; no actual reply verified.",
  "source": "https://sencanada.ca/en/content/sen/chamber/451/debates/111db_2026-12-08-e",
  "basis": "Reviewed primary source"
 },
 "CA-C34-20261208-PETITCLERC": {
  "text": "Petitclerc said Bill C-34 advances labelling of some AI-manipulated content but lacks a consistent deepfake framework and specific democratic-process safeguards. She urged earlier precautionary regulation, transparency, accountability and risk assessment while maintaining innovation. This was a Senate inquiry speech, not a ministerial response.",
  "source": "https://sencanada.ca/en/content/sen/chamber/451/debates/111db_2026-12-08-e",
  "basis": "Reviewed primary source"
 },
"IN-PQ-RS272-472-Q": {
  "text": "Rajathi asked for the names and recommendations of stakeholders consulted on child-safe social media and gaming, details of identified harms and safeguards, and the timing of final guidelines, monitoring and enforcement mechanisms for platforms.",
  "source": "https://sansad.in/getFile/annex/272/AU472_HljUyO.pdf?source=pqars",
  "basis": "Reviewed primary source"
 },
 "IN-PQ-RS272-472-A": {
  "text": "Thakur confirmed multiple stakeholder rounds (including EA Mobile, Krafton, Microsoft and Roblox), outlined 13 safeguard areas including age assurance, anti-addictive mechanics, commercial protections and audits, and confirmed the 20 January 2027 deadline. No stakeholder-specific recommendations, final issue date or precise enforcement mechanism were given.",
  "source": "https://sansad.in/getFile/annex/272/AU472_HljUyO.pdf?source=pqars",
  "basis": "Reviewed primary source"
 },
"TH-ETDA-TC-GUIDE-20261221": {
  "text": "Emphasized that changes to terms affect income, costs and consumer rights. Guidance operationalizes transparent user participation before designated platform fee and terms changes, giving affected users information, alternatives and visibility into how input informed decisions. Scope is designated marketplaces and ride sharing, not every social service.",
  "source": "https://www.etda.or.th/th/pr-news/DPS/etda-hearing-tc-guide-section-23.aspx",
  "basis": "Reviewed primary source"
 },
 "TH-ETDA-FEES-20261222": {
  "text": "Said marketplace fee structures are increasingly complex and ETDA aims to balance platform, seller and consumer interests. The three guides help sellers understand charges, assess full costs before using paid services and have a say in changes. They implement existing DPS requirements rather than enact additional statutory obligations.",
  "source": "https://www.etda.or.th/th/pr-news/DPS/etda-3-guides-platform-fee-transparency.aspx",
  "basis": "Reviewed primary source"
 },
 "TH-ETDA-ID-AI-20261225": {
  "text": "Outlined verifiable digital credentials and wallets using selective disclosure, including proof of meeting an age threshold without revealing an entire identity document. Proposed interoperability work and responsible AI governance learning and trials. Minister chaired the townhall; these were the ETDA director’s reported remarks, not a new duty.",
  "source": "https://www.etda.or.th/th/pr-news/Digital-ID/etda-de-internal-townhall-digital-id-ai-governance.aspx",
  "basis": "Reviewed primary source"
 },
 "TH-MDES-LINKTREE-20261211": {
  "text": "Clarified enforcement sought restriction of illegal URLs, not unrelated lawful activity. Ministry identified gambling-related content, was pursuing outstanding investigations and coordinating with the service to remove illegal items. Attributed broader access disruption to possible technical limitations in implementation; court orders and exact restriction dates need independent verification.",
  "source": "https://www.mdes.go.th/news/detail/11911",
  "basis": "Reviewed primary source"
 },
 "NP-MINISTER-SOCIAL-20260930": {
  "text": "Told the House that separate social-media legal measures and digital media bills were being prepared. Said ministry would study other countries’ child social-media age restrictions and standards to adapt them to Nepal; cited cross-agency fraud measures and betting-site controls. Individual questions or binding new age requirements not verified.",
  "source": "https://radionepalonline.com/2026/09/30/739417.html",
  "basis": "Government public broadcaster · unpaired House response"
},

"IN-PQ-LS189-203-Q": {
  "text": "Asked whether AI threatens student privacy through access to personal and biometric information, what ethical safeguards are being implemented, and whether government has a policy to monitor AI use in educational institutions.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/189/AU203_x9FYLT.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-PQ-LS189-203-A": {
  "text": "Cited the national education policy, AI Governance Guidelines and DPDP child safeguards including guardian consent and restrictions on tracking and ads. Referred to university development guidelines, plagiarism detection and ethical AI teacher training. Did not identify a standalone external education AI monitor.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/189/AU203_x9FYLT.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-PQ-LS189-486-Q": {
  "text": "Asked whether government assessed child privacy safeguards, complaints and actions since 2021, whether independent oversight exists, and what steps it took over reports of targeted social-media advertisements linked to child sexual exploitation material.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/189/AU486_T8RZRd.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-PQ-LS189-486-A": {
  "text": "Cited DPDP and IT Rules safeguards, complaint and reporting routes; confirmed ministry sought an intermediary report and NCPCR issued notices over reported advertisements. Recalled 18 December draft guidelines. Did not provide requested platform-specific case totals, names or dates; notices were previously reported.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/189/AU486_T8RZRd.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-PQ-LS189-689-Q1": {
  "text": "Jointly asked about comprehensive AI regulation, deepfakes, misinformation, impersonation, labelling and traceability, algorithmic bias, cybersecurity, data privacy and institutional accountability. No distinct personal stance beyond co-signing this question is inferred.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/189/AU689_1GBUMO.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-PQ-LS189-689-Q2": {
  "text": "Jointly asked about comprehensive AI regulation, deepfakes, misinformation, impersonation, labelling and traceability, algorithmic bias, cybersecurity, data privacy and institutional accountability. No distinct personal stance beyond co-signing this question is inferred.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/189/AU689_1GBUMO.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-PQ-LS189-689-A": {
  "text": "Cited 2025 AI Governance Guidelines, coordinating bodies and AI Safety Institute; February 2026 synthetic-content rules require labelling/metadata, reasonable technical measures and shorter 3-hour valid-order removals and 2-hour sensitive grievances. Existing intermediary and criminal rules apply. No new comprehensive AI bill was announced in this answer.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/189/AU689_1GBUMO.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "KR-MCST-CULTURE-TECH-20261223": {
  "text": "Emphasized grounding cultural technology research in what creators want to express and technical difficulties they encounter, and involving creators from planning onward. The ministry intends to use game and interactive-content technology proposals in future 2028 projects and its fifth basic plan.",
  "source": "https://www.mcst.go.kr/site/s_notice/press/pressView.jsp?pSeq=22923",
  "basis": "Reviewed primary source"
 },

 "KH-ASNARITH-AI-20261224":{"text": "Urged provincial information officials to use AI, strengthen digital skills and educational content to combat misinformation reaching young social media users. Continued the existing Say No to Fake News campaign. Reported 24 December; no new regulation announced.", "source": "https://akp.gov.kh/index.php/post/detail/390432", "basis": "Reviewed primary source"},
 "KH-ASNARITH-STUDENTS-20261222":{"text": "Encouraged students to use two-factor authentication on Facebook, TikTok and Telegram, strengthen password and personal-information safeguards, and verify official sources before sharing. Public education recommendation, not a platform mandate.", "source": "https://akp.gov.kh/index.php/post/detail/390335", "basis": "Reviewed primary source"},
 "KH-RITH-SCAMS-20261223":{"text": "Co-chaired judicial and enforcement coordination meeting and urged courts and prosecutors to keep online fraud cases a priority. Meeting was Wednesday afternoon; official report 24 December. Not a new statute or a named-platform sanction.", "source": "https://akp.gov.kh/index.php/post/detail/390450", "basis": "Reviewed primary source"},

 "LA-CYBER87-BOUNHOME":{"text": "Supported the cybersecurity draft for national security and social order but proposed renaming it in local terminology and adding cybersecurity licence conditions for infrastructure, maintenance, resilient power, equipment and qualified staff. KPL published 24 June; no direct ministerial response reported.", "source": "https://kpl.gov.la/en/detail.aspx?id=92126", "basis": "Reviewed primary source"},
 "LA-CYBER87-THANONGSIN":{"text": "Called for stronger digital-system protection, investment in cyber-defence capacity and specialised training to address limited IT personnel. Identified cybersecurity as an ASEAN cooperation priority. KPL published 24 June; no direct ministerial answer reported.", "source": "https://kpl.gov.la/en/detail.aspx?id=92126", "basis": "Reviewed primary source"},
 "LA-CYBER87-SUVONE":{"text": "Chaired a consultation to align the cybersecurity draft with national policy and existing law, supporting clearer and enforceable measures aligned with socio-economic development. Reported 12 May; workshop date not stated precisely.", "source": "https://kpl.gov.la/EN/detail.aspx?id=91252", "basis": "Reviewed primary source"},
 "LA-CYBER87-KEOVISOUK":{"text": "Argued that the draft should protect information and user rights, address technical change and international commitments, and establish registration, provider and user responsibilities, incident response and recovery. Reported 12 May; not a direct answer to legislators’ June questions.", "source": "https://kpl.gov.la/EN/detail.aspx?id=91252", "basis": "Reviewed primary source"},
 "KH-PM-ONLINE-GAMBLING-20260916":{"text": "Announced an early-October suspension of what the official English translation calls online games in a passage explicitly addressing online gambling and scam enforcement. No verified ordinary video-game ban or effect on non-wagering esports; scope warrants follow-up.", "source": "https://pressocm.gov.kh/en/archives/126513", "basis": "Reviewed primary source"},

 "AE-NMA-EVENT-ALHAMED":{"text": "Argued that coverage of social occasions must preserve national identity and privacy, and that digital media development should respect cultural values and individuals’ rights. Announced regulatory standards for professional content creation and publishing; not a general host duty.", "source": "https://www.nma.gov.ae/en/media/news/24/12/2026/national-media-authority-issues-media-content-regulations-for-coverage-of-social-events", "basis": "Reviewed primary source"},
 "KH-PDP-PHALLACK":{"text": "Presented personal data protection as essential for privacy, responsible AI, trust, innovation and investment; called for stakeholder feedback during the validation workshop before formal legislative proceedings.", "source": "https://new.mptc.cloud/en/2026/08/ministry-of-post-and-telecommunications-holds-validation-workshop-on-the-draft-law-on-personal-data-protection/", "basis": "Reviewed primary source"},
 "KH-IREPORTS-VAT":{"text": "Chaired the workshop reviewing the proposed national reporting and monitoring guidebook with agencies, civil society and technology operators. No individual remarks or direct government response were supplied in the official report.", "source": "https://akp.gov.kh/index.php/post/detail/389271", "basis": "Reviewed primary source"},
 "LA-CYBER-AMEND-SANTISOUK":{"text": "Presented the revision as necessary to address AI-generated fraud and deepfakes, disinformation, data theft and new digital services. Proposed an emergency coordination mechanism involving banks, internet providers and law enforcement; final enacted provisions remain unverified.", "source": "https://kpl.gov.la/en/detail.aspx?id=110247", "basis": "Reviewed primary source"},

 "SA-CHILD-ART12-ALAWAD":{"text": "Co-sponsored the Article 12 proposal to restrict children’s access to digital platforms or communication channels connecting them with unknown social environments and require effective age verification. Council approved proposal on 21 December. No individual speech or direct ministerial response supplied.", "source": "https://spa.gov.sa/N2761689", "basis": "Reviewed primary source"},
 "SA-CHILD-ART12-ALJAWHARA":{"text": "Co-sponsored the Article 12 proposal to restrict children’s access to digital platforms or communication channels connecting them with unknown social environments and require effective age verification. Council approved proposal on 21 December. No individual speech or direct ministerial response supplied.", "source": "https://spa.gov.sa/N2761689", "basis": "Reviewed primary source"},
 "SA-CHILD-ART12-MADKHALI":{"text": "Co-sponsored the Article 12 proposal to restrict children’s access to digital platforms or communication channels connecting them with unknown social environments and require effective age verification. Council approved proposal on 21 December. No individual speech or direct ministerial response supplied.", "source": "https://spa.gov.sa/N2761689", "basis": "Reviewed primary source"},
 "SA-CHILD-ART12-ARWA":{"text": "Presented the committee’s view on members’ comments about the Article 12 proposal before the council voted. The official report does not attribute a separate personal policy position or ministerial answer to her.", "source": "https://www.shura.gov.sa/wps/wcm/connect/shuraarabic/internet/news/13-07-1448-01", "basis": "Reviewed primary source"},
 "PK-TELCO-CHILD-ZEHRI":{"text": "The sponsor’s explanatory memorandum argues that existing telecom licensing should explicitly support child online safety through parental controls, child-safe settings, consumer notices, compliance reporting and implementation of lawful protection directions. She distinguishes telecom-side compliance from a new content-classification regime. No primary direct government reply found.", "source": "https://senate.gov.pk/uploads/documents/1792477216_478.pdf", "basis": "Reviewed primary source"},
 "PK-TELCO-CHILD-PALWASHA":{"text": "Moved to extend the committee’s report deadline by 60 days from 18 December; the Senate carried the motion. This is a procedural position, not a statement supporting or opposing the draft’s substance.", "source": "https://senate.gov.pk/uploads/documents/debates/1797921000_860.pdf#page=31", "basis": "Reviewed primary source"},

 'ID-ASPHALT-20261203':{
   "text": "Sonny Hendra Sudaryana clarified that Asphalt Legends’ withdrawal was not attributed to Indonesian Game Rating System or PP Tunas requirements. Komdigi sought clarification from Gameloft and is evaluating IGRS. No enforcement decision was announced.",
   "source": "https://portal.komdigi.go.id/kanal-publik/berita-kini/komdigi-penarikan-layanan-gim-asphalt-legends-tidak-berhubungan-dengan-igrs-maupun-pp-tunas",
   "basis": "Reviewed primary source"
 },
 "KR-BILL-2221679-2026-SPONSOR":d("Kim proposed age verification, guardian consent for under-14 accounts, a daily personalised-recommendation limit and protection against unapproved private contacts, citing excessive use and exposure to risks from unknown users. This is a sponsorship position; no linked government response identified.","https://opinion.lawmaking.go.kr/gcom/nsmLmSts/out/2221679/detailRP"),
 "KR-BILL-2221711-2026-SPONSOR":d("Baek proposed age checks for large social media providers and restrictions on personalised recommendations for youth accounts, citing excessive use, harms to learning and wellbeing, and exposure to harmful information. No direct government response identified.","https://opinion.lawmaking.go.kr/gcom/nsmLmSts/out/2221711/detailRP"),
 "KR-BILL-2217734-2026-SPONSOR":d("Hwang proposed default restrictions on algorithmic and engagement-driving features, understandable warnings and information about protections, arguing that platform responsibility should not fall solely on families and schools. No linked government response identified.","https://opinion.lawmaking.go.kr/gcom/nsmLmSts/out/2217734/detailRP"),
 "KR-BILL-2224274-2026-SPONSOR":d("Kim proposed faster administrative review of illegal narcotics-related online information and direct implementation of corrective orders by overseas providers’ Korean representatives, arguing current delays prolong exposure. No government response identified.","https://opinion.lawmaking.go.kr/gcom/nsmLmSts/out/2224274/detailRP"),

 "BR-ANPD-WIMMER-AGE":d("Wimmer described age assurance as enabling age-appropriate experiences, restriction of prohibited features, parental controls, prevention of excessive use and prohibition of commercial advertising profiling of minors. She emphasised progressive autonomy and the child’s best interests rather than identity collection.","https://www.gov.br/secom/pt-br/acompanhe-a-secom/noticias/2026/12/anpd-publica-guia-sobre-mecanismos-de-afericao-de-idade-e-estende-prazo-para-plataformas-se-adaptarem/"),
 "BR-ANPD-COUTINHO-AGENDA":d("Coutinho argued that the integrated agenda harmonises obligations across the data protection, ECA and Marco Civil regimes. She prioritised children’s interactions with chatbots and AI companions, manipulative platform design and AI-generated intimate imagery.","https://www.gov.br/anpd/pt-br/assuntos/noticias/ia-e-ambiente-digital-seguro-estao-entre-as-prioridades-da-agenda-regulatoria-da-anpd-para-2027-2028"),
 "BR-ANPD-COUTINHO-SCOPE":d("Coutinho said service features such as games, rewards and interaction may appeal to adolescents despite adult-only marketing. Actual product functioning, accessibility and significant child risks should determine coverage. She stressed proactive company prevention based on consultation feedback.","https://www.gov.br/anpd/pt-br/assuntos/noticias/anpd-publica-guia-que-esclarece-quem-deve-cumprir-e-quais-sao-as-responsabilidades-das-plataformas-na-protecao-de-criancas-e-adolescentes"),
 "BR-ANPD-MIOLA-REPORT":d("Miola said reporting should enable the public to compare platforms’ treatment of illegal content and fraudulent advertising. The decision clarifies which providers report, what information is expected and publication dates, pending more specific rules.","https://www.gov.br/anpd/pt-br/assuntos/noticias/anpd-publica-orientacoes-sobre-relatorios-de-transparencia-do-mci-e-atualiza-cronograma-dos-relatorios-do-eca-digital"),
 "BR-PDL-470-AMIN":d("Amin sponsored PDL 470 to suspend Decree 12.975, arguing that proactive moderation, notice channels, one-year advertiser-data retention and expanded ANPD powers exceed executive authority and violate proportionality or legal reservation. No direct government response was identified.","https://legis.senado.leg.br/sdleg-getter/documento/download/97af63cd-9eb6-45c4-98f9-88dd279ee73f?ts=1797969449164&disposition=inline"),
 "BR-PDL-466-MALTA":d("Malta sponsored PDL 466 to suspend Decree 12.976. His justification argues that executive rulemaking exceeded statutory authority and encroached on congressional competence and legal reservation. This is an asserted legal position, not a ruling; no direct government response was identified.","https://legis.senado.leg.br/sdleg-getter/documento/download/93418bad-f8c0-4bc8-9f14-850cdf0bdc0f?disposition=inline"),

 "CA-HOC152-C34-Q1":d("Thomas questioned the proposed under-16 account restriction’s exemption mechanism. She sought clarity about the yet-to-be-defined requirements platforms would need to satisfy before younger children could return, to reassure parents that those accounts would be safe.","https://www.ourcommons.ca/DocumentViewer/en/45-1/house/sitting-152/hansard"),
 "CA-HOC152-C34-A1":d("Miller said a regulator should formulate the safeguards, setting a demanding threshold. He acknowledged legitimate committee debate over the precise requirements and who should determine them. He did not identify definitive exemption criteria during the exchange.","https://www.ourcommons.ca/DocumentViewer/en/45-1/house/sitting-152/hansard"),
 "CA-HOC152-C34-Q2":d("Ste-Marie cited testimony about delayed removal of fraudulent advertisements and impersonation on Meta. He asked how government would ensure large platforms complied with the proposed law and cooperated rather than claiming they could do no more.","https://www.ourcommons.ca/DocumentViewer/en/45-1/house/sitting-152/hansard"),
 "CA-HOC152-C34-A2":d("Miller said platform responsibility was an important first step. The bill might address some online fraud, but its targeted scope did not resolve the entire issue; he suggested Parliament might consider broader legislation separately. No specific fraud removal deadline was promised.","https://www.ourcommons.ca/DocumentViewer/en/45-1/house/sitting-152/hansard"),
 "CA-HOC152-C34-GAMES":d("Thomas argued that children could circumvent age restrictions and questioned privacy safeguards for age verification. She specifically highlighted grooming risks on Roblox and Minecraft and asked why major gaming environments were excluded. She also sought consistent duties wherever youth interact with AI chatbots.","https://www.ourcommons.ca/DocumentViewer/en/45-1/house/sitting-152/hansard"),
 "CA-HOC152-C34-MILLER":d("Miller presented the bill as a preventive platform-accountability framework covering harmful content risk mitigation, severe-content removal, age-appropriate safety design, under-16 accounts with safeguards-based exemptions, and chatbot intervention during crises. He cited C-36 as a complementary privacy proposal, not an enacted law.","https://www.ourcommons.ca/DocumentViewer/en/45-1/house/sitting-152/hansard"),
 "CA-OPC-C34-20261208":d("Dufresne recommended data minimisation and privacy best practices for age assurance, revising non-consensual intimate content definitions, requiring safety plans to address consent, and considering privacy, impersonation and fraud risks when assessing synthetic-content labels. These were recommendations to strengthen the bill.","https://www.priv.gc.ca/en/opc-actions-and-decisions/advice-to-parliament/2026/parl_261208/"),

 "IN-PQ-LS187-4191-Q":d("Singh sought the mechanisms for enforcing the money-game prohibition, criteria for registering social and educational games, the timetable for training academies and research infrastructure, and details of incentives for indigenous sports training.","https://sansad.in/getFile/loksabhaquestions/annex/187/AU4191_stmzFo.pdf?source=pqals"),
 "IN-PQ-LS187-4191-A":d("Murugan described prohibitions on money games, promotion and payments, blocking powers and criminal penalties. He cited the planned authority for classification, registration, codes and grievances, and the October 2025 draft rules consultation. He did not specify academy timelines or distinct categorisation criteria.","https://sansad.in/getFile/loksabhaquestions/annex/187/AU4191_stmzFo.pdf?source=pqals"),
 "IN-PQ-LS187-5615-Q1":d("The four co-signatories sought research on gaming impacts, particularly for children under 13, addiction-prevention measures, deaddiction centres and funding by state, including Andhra Pradesh, and awareness campaigns. This is a joint question; no separate personal policy positions are inferred.","https://sansad.in/getFile/lsapps/loksabhaquestions/annex/187/AU5615_CiS0qr.pdf?source=lsapps"),
 "IN-PQ-LS187-5615-Q2":d("The four co-signatories sought research on gaming impacts, particularly for children under 13, addiction-prevention measures, deaddiction centres and funding by state, including Andhra Pradesh, and awareness campaigns. This is a joint question; no separate personal policy positions are inferred.","https://sansad.in/getFile/lsapps/loksabhaquestions/annex/187/AU5615_CiS0qr.pdf?source=lsapps"),
 "IN-PQ-LS187-5615-Q3":d("The four co-signatories sought research on gaming impacts, particularly for children under 13, addiction-prevention measures, deaddiction centres and funding by state, including Andhra Pradesh, and awareness campaigns. This is a joint question; no separate personal policy positions are inferred.","https://sansad.in/getFile/lsapps/loksabhaquestions/annex/187/AU5615_CiS0qr.pdf?source=lsapps"),
 "IN-PQ-LS187-5615-Q4":d("The four co-signatories sought research on gaming impacts, particularly for children under 13, addiction-prevention measures, deaddiction centres and funding by state, including Andhra Pradesh, and awareness campaigns. This is a joint question; no separate personal policy positions are inferred.","https://sansad.in/getFile/lsapps/loksabhaquestions/annex/187/AU5615_CiS0qr.pdf?source=lsapps"),
 "IN-PQ-LS187-5615-A":d("Thakur cited intermediary duties, tax-related offshore blocking, 1,410 blocking directions covering betting/gambling/gaming websites and apps through February 2025, parental and teacher advisories, and state enforcement responsibilities. The answer did not provide an under-13 impact study or deaddiction centre funding data.","https://sansad.in/getFile/lsapps/loksabhaquestions/annex/187/AU5615_CiS0qr.pdf?source=lsapps"),
 "IN-PQ-RS267-2466-Q":d("Beeran asked how government regulates gaming payment transactions and personal data, whether it had issued measures against gaming fraud and addiction, and how many financial malpractice and data breach cases had been reported by state during the previous three years.","https://sansad.in/getFile/annex/267/AU2466_iYL0Rc.pdf?source=pqars"),
 "IN-PQ-RS267-2466-A":d("Prasada cited 30% income tax on net online-game winnings, 28% GST, data-security duties and cybercrime reporting, plus addiction advisories. NCRB collected no gaming-specific financial malpractice statistics and CERT-In had received no reported gaming-sector breach. This reflects the March 2025 position before the Gaming Act.","https://sansad.in/getFile/annex/267/AU2466_iYL0Rc.pdf?source=pqars"),
 "IN-PQ-RS269-2227-Q":d("Gupta sought inclusion of esports in the National Games to engage digitally oriented young people, details of anticipated benefits and challenges, and government measures promoting esports through youth training academies and collaboration with gaming platforms.","https://sansad.in/getFile/annex/269/AU2227_m880Zr.pdf?source=pqars"),
 "IN-PQ-RS269-2227-A":d("Mandaviya said decisions on National Games disciplines rest with the Indian Olympic Association, which had no proposal to include esports. He cited the 2025 Gaming Act’s promotion of esports and social gaming but provided no specific academy or partnership programme in this answer.","https://sansad.in/getFile/annex/269/AU2227_m880Zr.pdf?source=pqars"),
 "IN-PQ-RS265-1334-Q":d("Patra asked for the legal framework and steps to regulate online games, how government would distinguish online gaming from gambling, and whether relevant regulations had been enacted or when implementation would take place.","https://sansad.in/getFile/annex/265/AU1334_haTq4V.pdf?source=pqars"),
 "IN-PQ-RS265-1334-A":d("Prasada pointed to April 2023 intermediary amendments, whose gaming obligations were tied to designation of three self-regulatory bodies followed by three months. Betting and gambling were state matters; unauthorised betting could constitute an offence. This was the historical pre-Gaming Act framework, not present commencement advice.","https://sansad.in/getFile/annex/265/AU1334_haTq4V.pdf?source=pqars"),
 "IN-PQ-RS269-633-Q":d("Singh asked about developing esports, promoting Indian content and employment, encouraging sector startups, and creating Olympic-like esports competitions to nurture talent. She highlighted the industry’s scale relative to other creative sectors.","https://sansad.in/getFile/annex/269/AU633_FvlEPu.pdf?source=pqars"),
 "IN-PQ-RS269-633-A":d("Mandaviya cited the 2025 Gaming Act’s esports and social gaming promotion objective. International sports bodies, including the IOC and relevant federations, were responsible for international competitions. The ministry disclaimed a role in organising Olympic-like competitions and gave no specific startup incentive details.","https://sansad.in/getFile/annex/269/AU633_FvlEPu.pdf?source=pqars"),
 "TH-SENATE-2059-Q":d("Senator Jutharat asked for accountability for algorithmic amplification of misinformation, factual-information standards, detection of coordinated manipulation, ad-funding and sponsor transparency, a national information-integrity centre, enforceable removal deadlines, transparency reports and public performance measures, plus monitoring of previously debunked content and cooperation with foreign platforms.","https://lis.senate.go.th/api/download/2/7025/%E0%B8%AA%E0%B8%B3%E0%B9%80%E0%B8%99%E0%B8%B2%20026%20%E0%B8%A3.%20%201.pdf"),
 "TH-SENATE-2059-A":d("Minister Chaiyanok cited the digital-platform decree’s algorithm disclosure obligations, Computer Crime Act notice-and-takedown and Anti-Fake News Center. He said no direct common factual-information or ad-funding disclosure rule existed, described court and platform-cooperation removal routes, and reported existing performance indicators. No new bill was announced.","https://lis.senate.go.th/api/download/2/8041/%E0%B8%84%E0%B8%B3%E0%B8%95%E0%B8%AD%E0%B8%9A%E0%B8%81%E0%B8%A3%E0%B8%B0%E0%B8%97%E0%B8%B9%E0%B9%89%E0%B8%96%E0%B8%B2%E0%B8%A1%E0%B8%97%E0%B8%B5%E0%B9%88%20026%20%E0%B8%A3.pdf"),
 "TH-SENATE-2091-Q":d("Senator Wuttipong asked how authorities would accelerate blocking of illegal sexual content and commercial secret groups, sanction foreign platforms hosting such content, update OTT regulation and expedite the return of frozen scam proceeds to victims. He pressed for stronger cross-border accountability and quicker enforcement.","https://lis.senate.go.th/api/download/2/7443/%E0%B8%AA%E0%B8%B3%E0%B9%80%E0%B8%99%E0%B8%B2%E0%B8%81%E0%B8%A3%E0%B8%B0%E0%B8%97%E0%B8%B9%E0%B9%89%E0%B8%96%E0%B8%B2%E0%B8%A1%E0%B8%94%E0%B9%89%E0%B8%A7%E0%B8%A2%E0%B8%A7%E0%B8%B2%E0%B8%88%E0%B8%B2%20020%20%E0%B8%A7%2008%2006%2069%282%29.pdf"),
 "TH-SENATE-2091-A":d("Deputy Minister Nan cited court-authorised website blocking, directly requesting action from foreign platforms, closer monitoring and notice-and-removal liability safeguards. She reported over 20,000 website blocks in two years, coordination with NBTC on updating OTT rules, and plans to expedite return of seized scam proceeds. No new enacted measure was identified.","https://lis.senate.go.th/api/download/2/9292/%E0%B8%AA%E0%B8%B7%E0%B9%88%E0%B8%AD%E0%B8%AA%E0%B8%B1%E0%B8%87%E0%B8%84%E0%B8%A1%E0%B8%AD%E0%B8%AD%E0%B8%99%E0%B9%84%E0%B8%A5%E0%B8%99%E0%B9%8C%20%28%E0%B8%97%20%E0%B8%A7%E0%B8%B8%E0%B8%92%E0%B8%B4%E0%B8%9E%E0%B8%87%E0%B8%A8%E0%B9%8C%29.pdf"),
 "TH-SENATE-2212-Q":d("Senator Suthon asked for an effectiveness review of the digital-platform decree and risk-based oversight of generative AI, deepfakes and recommender algorithms. He sought better foreign-platform enforcement and local representation, integrated complaints and data sharing, and a roadmap and timetable for AI and algorithm accountability.","https://lis.senate.go.th/api/download/2/8658/%E0%B8%AA%E0%B8%B3%E0%B9%80%E0%B8%99%E0%B8%B2%20083.pdf"),
 "TH-SENATE-2175-Q":d("Senator Parinya asked whether high platform commissions exploit small merchants or consumers and constitute unfair competition. He sought local representatives for overseas platforms to ensure complaints and redress, and asked about equal regulatory, competition, consumer-protection and tax obligations for international and domestic providers.","https://lis.senate.go.th/api/download/2/7945/%E0%B8%AA%E0%B8%B3%E0%B9%80%E0%B8%99%E0%B8%B2%20004%20%28%E0%B8%A3.%29.pdf"),
 "TH-SENATE-25691102-3.2.3":d("Senator Koraphot filed a question on progress of the AI law for the 2 November sitting, reserving detail for oral delivery. The minister’s office requested postponement because of a prior commitment; the register records the question as lapsed. No substantive answer or legislative progress is established.","https://lis.senate.go.th/api/download/2/9419/%E0%B8%AA%E0%B8%B3%E0%B9%80%E0%B8%99%E0%B8%B2%E0%B8%81%E0%B8%A3%E0%B8%B0%E0%B8%97%E0%B8%B9%E0%B9%89%E0%B8%96%E0%B8%B2%E0%B8%A1%E0%B8%94%E0%B9%89%E0%B8%A7%E0%B8%A2%E0%B8%A7%E0%B8%B2%E0%B8%88%E0%B8%B2%20081%20%E0%B8%A7..pdf"),
 "MY-DR-20261126-GAME-LEE-Q":d("Lee welcomed the proposed gaming subcode but asked whether the social-media age limit should extend to gaming platforms with many young users. Citing child-safety incidents and overseas approaches, he urged equivalent treatment where risks are equivalent, while supporting development of esports.","https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2026-11-26"),
 "MY-DR-20261126-GAME-FAHMI-A":d("Fahmi said no special gaming licensing was currently intended. MCMC’s child-safety, interaction and content risk study and CMCF’s 9 September–24 October subcode consultation would guide possible age limits or verification. He deferred a decision pending the work; his personal parental Roblox restriction was not national policy.","https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2026-11-26"),
 "MY-DR-20261126-FOREIGN-WAN-Q":d("Wan Saifulruddin supported stronger protection for vulnerable Internet users, but asked how authorities would regulate providers without Malaysian operations and prevent international firms from evading obligations imposed on locally based companies.","https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2026-11-26"),
 "MY-DR-20261126-FOREIGN-FAHMI-A":d("Fahmi said licensing frameworks seek local offices, but regulators can also engage offshore providers. He cited earlier Telegram engagement and contacts with X and Grok in Singapore on AI misuse, and hoped for a clear licensing process for licensable services. No new universal local-office duty was announced.","https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2026-11-26"),
 "MY-DR-20261203-IP-BANGI-Q":d("Syahredzan praised a Malaysian game featured internationally and asked how MDEC evaluates support beyond grant totals, including locally owned intellectual property, export revenues and actual sales. He sought commercially and critically successful local games, not merely international showcase exposure.","https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2026-12-03"),
 "MY-DR-20261203-IP-GOBIND-A":d("Gobind said MDEC evaluates local IP development and ownership, sales, exports and access to international publishers, investors and markets. He reported 65 funded digital-game projects during 2016–2025, RM36.7 million in financing, over 900 jobs and over RM50 million in sales and exports.","https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2026-12-03"),
 "MY-DR-20261203-SAFETY-SETIU-Q":d("Shaharizukirnain raised concerns about violent game content and real-money spending by children using parents’ accounts. He asked whether government gaming grants impose age-appropriate safeguards and parental controls, and requested figures for locally owned games rather than contract work for foreign firms.","https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2026-12-03"),
 "MY-DR-20261203-SAFETY-GOBIND-A":d("Gobind agreed that game-content safety deserves careful attention and that local-development funds should reach Malaysian talent. He referred existing safety laws to Communications Ministry and MCMC oversight, and promised specific data in writing. He did not confirm mandatory new grant conditions or a new spending restriction.","https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2026-12-03"),
 "MY-DR-20261202-YEO-COMMITTEE":d("Yeo Bee Yin, presenting the women, children and community development select committee’s recommendations, criticised children’s exposure to harmful online material and age-inappropriate gaming. She urged immediate doubling of MCMC’s monitoring budget, specialist staffing and technology, alongside greater digital-forensics and child-protection capacity.","https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2026-12-02"),
 "MY-DR-20261029-FAHMI-GAMES":d("Fahmi said MCMC and CMCF were reviewing game risks, including Roblox, child safety and user interactions, with international comparisons and stakeholder input for a gaming subcode. He also described regional discussions with platforms about default viewing breaks for children. These were ongoing work, not enacted age or time limits.","https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2026-10-29"),
 "TH-HOUSE-Q223-20260408":d("The MP argued that gaming and online gambling addiction were public-health problems, particularly in rural and semi-urban areas. She asked for a systematic prevention strategy, school screening, community treatment and rehabilitation, digital literacy for parents and teachers, and cross-agency cooperation to limit minors’ gambling access.","https://www.parliament.go.th/assets/portals/1/fileups/82/files/%E0%B8%A3%E0%B8%B2%E0%B8%8A%E0%B8%81%E0%B8%B4%E0%B8%88%E0%B8%88%E0%B8%B2%E0%B8%AF%20%E0%B8%8A%E0%B8%B8%E0%B8%94%E0%B8%97%E0%B8%B5%E0%B9%88%2027/223%20%E0%B8%A3.pdf"),
 "TH-HOUSE-Q223-20260921-A":d("Health Minister Pattana cited school screening via HERO OBEC Care and SDQ, multidisciplinary treatment and community referral, digital literacy for families, the MOE Safety Center and interagency child mental-health safeguards. He described prevention and treatment measures, not new game publisher duties or a proposed universal playtime limit.","https://www.parliament.go.th/assets/portals/1/fileups/82/files/%E0%B8%A3%E0%B8%B2%E0%B8%8A%E0%B8%81%E0%B8%B4%E0%B8%88%E0%B8%88%E0%B8%B2%E0%B8%AF%20%E0%B8%8A%E0%B8%B8%E0%B8%94%E0%B8%97%E0%B8%B5%E0%B9%88%2027/223%20%E0%B8%A3.pdf"),
 "TH-HOUSE-27-18-20260529-GAME-TAX":d("The Bangkok MP proposed registration of foreign game publishers, studying a 2–6% digital equalisation levy, enhanced deductions for Thai creative employment, lower withholding tax for local publishers, refundable development tax credits and a fund supported by foreign-platform excise revenue. He opposed indiscriminate blocking. These were proposals, not adopted policy.","https://www.parliament.go.th/view/1/รายงานการประชุม_PDF_สส/TH-TH"),
 "TH-MDES-GAME-20241009":d("Prasert and depa director Nuttapon announced a policy to strengthen Thai esports, games, animation and character industries through workforce development, industry ecosystem and updated regulation. The ministry expected the planned game industry promotion bill to apply in 2025. That was a historical target, not verified enactment.","https://mdes.go.th/news/detail/8741"),
 "TH-MDES-GAME-20261030":d("Chidchob said depa was advancing the Game Industry Promotion Bill to support the whole industry chain: technology, talent, Thai intellectual property, capital and market access. He stressed that growth must come with responsibility and confidence for businesses, players and families. No specific monetisation prohibition or enactment date was announced.","https://mdes.go.th/news/detail/11774"),
 "TH-GAMES-WG-25691106":d("Chidchob supported publisher registration, consideration of developer registration, proportionate fines, varied incentives and study of physical/card games. He emphasised economic growth alongside user safety and personal-data protection. Depa would revise the draft and consult stakeholders.","https://depa.or.th/th/article-view/20261106_01"),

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

// Date-specific obligations from the actual promulgated amendment; never substitute current consolidated duties.
const kr22085:DetailedLaw={
 "source": "https://www.law.go.kr/LSW/lsRvsDocInfoR.do?lsiSeq=291207&lsRvsGubun=all",
 "scope": "Game-related businesses, particularly overseas game distributors/providers meeting prescribed user or revenue criteria with no domestic address/business premises.",
 "authority": "Ministry of Culture, Sports and Tourism / Game Rating and Administration Committee",
 "tierNote": "Act 22085 promulgated 20 October 2026; obligations below commence 21 April 2027. Applicability of domestic representative still depends on prescribed criteria; no new general age tier or odds-disclosure change.",
 "points": [
  {
   "sector": "Video games",
   "provision": "Art.28(1)(7-2)",
   "text": "Respond to harm suffered by domestic users and handle their complaints. For e-commerce intermediaries, the relevant duty follows Consumer Protection in Electronic Commerce Act Art.20(3)."
  },
  {
   "sector": "Video games",
   "provision": "Art.31-2(1),(3)",
   "text": "Domestic representatives must handle user protection/complaints, statutory reports, game display obligations and regulator evidence requests."
  },
  {
   "sector": "Video games",
   "provision": "Art.31-2(2)",
   "text": "Where a qualifying provider has an established Korean subsidiary or domestic entity under prescribed dominant influence, appoint that entity. Only if neither exists may another capable corporation be appointed."
  },
  {
   "sector": "Video games",
   "provision": "Art.31-2(4)–(5)",
   "text": "Train, supervise and monitor representative performance; maintain appointment uninterrupted during Korean distribution or service, with changes governed by decree."
  },
  {
   "sector": "Video games",
   "provision": "Art.31-2(6)–(8)",
   "text": "Carry forward contact particulars in terms and effective communications with representative. The provider is deemed responsible for representative violations in the delegated matters."
  },
  {
   "sector": "Video games",
   "provision": "Art.39-3",
   "text": "Submit requested objects, records or other evidence to MCST/GRAC in suspected violation, complaint/report, eligibility verification or prescribed cases unless justified reason."
  },
  {
   "sector": "Video games",
   "provision": "Arts.38(7),(9)–(12), 48",
   "text": "MCST may order correction of representative violations and direct intermediary restrictions for disobeyed orders. Fines up to KRW20m for appointment/qualification/training-supervision failures; up to KRW10m for unjustified or false evidence submission."
  },
  {
   "sector": "Video games",
   "provision": "Transitional Art.2",
   "text": "New designation rules apply after commencement. Existing representatives must be replaced by a qualifying domestic corporation within six months if one exists."
  }
 ],
 "supplemental": [
  {
   "title": "Official consolidated future text",
   "url": "https://www.law.go.kr/LSW/lsInfoR.do?ancYnChk=0&chrClsCd=010202&efYd=20270421&lsiSeq=291207&urlMode=lsInfoP"
  }
 ]
}
export const versionedLawDuties:Record<string,DetailedLaw>={
 "KR-GAME-7941-2006@22085":kr22085,
 "KR-GAME-7941-2006@22085-effective":kr22085,
}

// Historical parliamentary source review, 2024-12-28 onward. Upgrades preserve prior record IDs and replace earlier broadcaster-only digests where direct transcript is now available.
Object.assign(politics, {
 "JP-DIET-121904260X00620251128-16": {
  "text": "Ichiki Tomoko raised gaming disorder as distinct from gambling and asked when the health ministry would publish its internet and gaming usage survey, conducted earlier that year. The question focused on the evidence base for preventive action.",
  "source": "https://kokkai.ndl.go.jp/txt/121904260X00620251128/16",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-121904260X00620251128-17": {
  "text": "The health ministry official Nomura explained that Kurihama Medical Center had surveyed 9,000 people through mailed questionnaires and online responses. Analysis was ongoing; he could not give a specific publication date, but said the results would be released once compiled.",
  "source": "https://kokkai.ndl.go.jp/txt/121904260X00620251128/17",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-121904260X00620251128-18": {
  "text": "Ichiki urged the government to strengthen its response to gaming disorder and asked the health minister whether it would expand online education in response to young people’s dependence, including game purchases and online gambling, rather than treat gaming and gambling as identical.",
  "source": "https://kokkai.ndl.go.jp/txt/121904260X00620251128/18",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-121904260X00620251128-19": {
  "text": "Health Minister Ueno said evidence on prevalence, mechanisms, treatment and prevention remained insufficient. He would first assess results of the nationwide survey and then collaborate with relevant ministries on possible measures. He did not promise a new platform regulation or monetisation ban.",
  "source": "https://kokkai.ndl.go.jp/txt/121904260X00620251128/19",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-121704889X01220250409-18": {
  "text": "Mizunuma raised the recruitment of minors into criminal activity through online games. He argued that voice-chat collaboration can develop trust and close relationships, making in-game communication vulnerable to exploitation, and asked the public safety minister what measures were needed.",
  "source": "https://kokkai.ndl.go.jp/txt/121704889X01220250409/18",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-121704889X01220250409-19": {
  "text": "Public Safety Commission Chair Sakai acknowledged children had been harmed after meeting people through games. Police had issued a February warning and would continue awareness work, strict enforcement against crimes originating on games and social services, and cross-ministry outreach to children and parents.",
  "source": "https://kokkai.ndl.go.jp/txt/121704889X01220250409/19",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122114281X00220260518-60": {
  "text": "Tajima acknowledged that online gaming can foster talents but questioned whether usage rules should be left entirely to parents without expert guidance. She asked the government to establish evidence-informed standards for children’s gaming rather than rely solely on uninformed household decisions.",
  "source": "https://kokkai.ndl.go.jp/txt/122114281X00220260518/60",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122114281X00220260518-61": {
  "text": "METI Vice-Minister Ino cited industry efforts promoting child-parent usage rules and parental control features. METI preferred communicating the industry’s existing safe-online-game declaration and guidelines rather than creating uniform government guidelines.",
  "source": "https://kokkai.ndl.go.jp/txt/122114281X00220260518/61",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122114281X00220260518-62": {
  "text": "Cabinet Office Vice-Minister Tsushima said child internet risks were diversifying. The Children and Families Agency expert group was discussing rebalancing responsibilities between already-regulated mobile carriers and other platforms, including social services and games, and coordinating necessary youth-protection measures.",
  "source": "https://kokkai.ndl.go.jp/txt/122114281X00220260518/62",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122105261X01720260727-113": {
  "text": "Toyota urged stronger structural protections instead of relying only on parents and teachers. She cited international age restrictions and proposed stronger provider duties, including detection, removal and reporting of high-risk content, alongside practical support for gaming and internet dependence.",
  "source": "https://kokkai.ndl.go.jp/txt/122105261X01720260727/113",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122105261X01720260727-114": {
  "text": "Prime Minister Takaichi said ministries were considering requiring services to assess child-specific risks, implement and publish protections and strengthen literacy. Necessary legislative amendments would be targeted for the next ordinary Diet session. She also committed to gathering gaming-disorder research and supporting mental-health services.",
  "source": "https://kokkai.ndl.go.jp/txt/122105261X01720260727/114",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122214601X00220261105-11": {
  "text": "Yamada asked whether strict age assurance proposed in interministerial reform of the Youth Internet Environment Act was technically feasible, citing possible under-13 or under-16 restrictions. He requested concrete methods rather than assuming a proposed age threshold could be implemented.",
  "source": "https://kokkai.ndl.go.jp/txt/122214601X00220261105/11",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122214601X00220261105-12": {
  "text": "MIC official Shibuya confirmed discussions with the Children and Families Agency and METI. Possible methods included identity-document images, My Number card reading, mobile carrier account information and operating-system account data. Age assurance was important for risk-based safeguards, but government was still considering the framework.",
  "source": "https://kokkai.ndl.go.jp/txt/122214601X00220261105/12",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122104536X00320260616-15": {
  "text": "Saito highlighted high-cost in-game purchases by children and the lack of visible cash payment in games and subscriptions. Alongside parental controls, she advocated helping children understand service mechanisms, risks and consumption decisions, and asked how schools, families, agencies and providers would cooperate.",
  "source": "https://kokkai.ndl.go.jp/txt/122104536X00320260616/15",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122104536X00320260616-16": {
  "text": "Consumer and children’s policy Minister Kikawada described existing Consumer Affairs Agency warnings, education portals and a practical learning resource on children’s gaming purchases. He committed to expanding its use and improving school, family, community and workplace education networks. He did not announce a spending cap.",
  "source": "https://kokkai.ndl.go.jp/txt/122104536X00320260616/16",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122114601X00820260519-69": {
  "text": "Sasaki supported carefully designed child protection while preserving access to information and expression. He asked whether domestic or overseas platforms conduct and publish risk assessments and how disclosure could improve protection, citing concerns about problematic use and child victimisation.",
  "source": "https://kokkai.ndl.go.jp/txt/122114601X00820260519/69",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122114601X00820260519-70": {
  "text": "MIC official Fujita said its interviews with major domestic platforms had not identified risk assessment and publication for Japanese services, while the EU, UK and Australia required assessments and mitigation. Publication of risks and protective measures could support external evaluation and improvements.",
  "source": "https://kokkai.ndl.go.jp/txt/122114601X00820260519/70",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122114601X00820260519-71": {
  "text": "Sasaki questioned self-declared ages because children can enter false information. He asked about overseas verification practices, age information tied to telecommunications contracts or devices, and possible use of Japan’s My Number identity card instead of relying on self-declaration.",
  "source": "https://kokkai.ndl.go.jp/txt/122114601X00820260519/71",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122114601X00820260519-72": {
  "text": "Fujita described international approaches including digital ID, account data and facial age estimation. Japan could use telecommunications subscriber data, operating-system functionality or My Number cards. The expert group would weigh effectiveness, privacy and security and coordinate with other ministries; no method had been mandated.",
  "source": "https://kokkai.ndl.go.jp/txt/122114601X00820260519/72",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122114601X00820260519-73": {
  "text": "Sasaki proposed examining age checks at device level and broader app-store rating practices, including third-party stores. He cited game rating body CERO as an example, while stressing that direct government content intervention should be avoided to prevent censorship.",
  "source": "https://kokkai.ndl.go.jp/txt/122114601X00820260519/73",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122114601X00820260519-74": {
  "text": "Fujita noted that ratings differ across app stores and operating systems. The expert group had raised constitutional concerns about government requests to change app ratings. MIC would consider appropriate measures with the Children and Families Agency and other ministries rather than impose direct rating changes.",
  "source": "https://kokkai.ndl.go.jp/txt/122114601X00820260519/74",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122114601X00820260519-107": {
  "text": "Nakata asked whether age or usage-time restrictions on social services could violate children’s freedom of expression. She sought the communications ministry’s view on balancing child protection with rights, rather than relying only on parental responsibility.",
  "source": "https://kokkai.ndl.go.jp/txt/122114601X00820260519/107",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122114601X00820260519-108": {
  "text": "MIC Minister Hayashi said the expert group recognised the need to balance access and restrictions. Its discussions covered risk assessments, risk-based feature limits, protective measures, service-appropriate ages and stronger age assurance. Government would consider its summer findings; no blanket age ban was announced.",
  "source": "https://kokkai.ndl.go.jp/txt/122114601X00820260519/108",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122104601X01120260526-67": {
  "text": "Hirabayashi questioned potentially inconsistent approaches to obtaining identifying information for crime prevention versus age-only checks for youth protection. He asked the communications minister to reconcile objectives and decide what data each platform should need.",
  "source": "https://kokkai.ndl.go.jp/txt/122104601X01120260526/67",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122104601X01120260526-68": {
  "text": "Minister Hayashi distinguished the information needed for crime prevention and youth safety, requiring acquisition only within the necessary scope for each purpose. The expert group would assess stricter age confirmation, including privacy, security and actual effectiveness, and avoid excessive provider burdens.",
  "source": "https://kokkai.ndl.go.jp/txt/122104601X01120260526/68",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122104601X01120260526-69": {
  "text": "Hirabayashi emphasised that different social services may have different appropriate ages, and asked whether providers’ age settings and assurance would be independently assessed. He highlighted implementation challenges for smaller and overseas providers compared with already-regulated major services.",
  "source": "https://kokkai.ndl.go.jp/txt/122104601X01120260526/69",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122104601X01120260526-70": {
  "text": "Fujita said expert proposals included requiring providers to publish risks, feature limits, protections, appropriate user ages, reasons for those ages and checking methods. MIC would study overseas age guidelines and coordinate across government to secure effective implementation after the expert report.",
  "source": "https://kokkai.ndl.go.jp/txt/122104601X01120260526/70",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122105367X00820260521-34": {
  "text": "Inukai argued that formal age declarations and parental consent were insufficient for children’s data protection. He urged restrictions on targeted advertising and child profiling, transparency for recommendation algorithms, and high-privacy defaults, asking how Japan would ensure effective age and consent mechanisms.",
  "source": "https://kokkai.ndl.go.jp/txt/122105367X00820260521/34",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122105367X00820260521-35": {
  "text": "Digital Minister Matsumoto said PPC guidance would clarify age and guardian consent. The bill would require guardian consent for third-party child-data disclosures for targeted ads and compliance with guardian requests to stop such use. Businesses should prioritise children’s best interests; no blanket profiling ban was promised.",
  "source": "https://kokkai.ndl.go.jp/txt/122105367X00820260521/35",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122114103X00620260601-174": {
  "text": "Sasaki warned of children who turn to AI chatbots as emotional confidants and potentially deepen isolation or face harmful influence. She did not oppose AI itself but asked the Children and Families Agency how it assessed dependencies and substitution for human support.",
  "source": "https://kokkai.ndl.go.jp/txt/122114103X00620260601/174",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122114103X00620260601-175": {
  "text": "Agency official Takebayashi noted widespread generative AI use among adolescents and recognised growing risks, including dependence. He would monitor risks and foreign reported harm while examining safe AI use in prevention and support, with expert participation and multi-agency coordination. No specific chatbot restriction was announced.",
  "source": "https://kokkai.ndl.go.jp/txt/122114103X00620260601/175",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122204260X00220261023-208": {
  "text": "Toyota argued that gaming and internet dependency could isolate children and families from health and welfare support. She asked the health minister to assess risks from digital technologies and cooperate across government on scientific research and education policy where health concerns were established.",
  "source": "https://kokkai.ndl.go.jp/txt/122204260X00220261023/208",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122204260X00220261023-209": {
  "text": "Ueno cited research suggesting young people showed more problematic internet use, guidelines on healthy sleep and ongoing research into child mental health. The ministry would collaborate with proposed education-sector health and screen-time studies and monitor risks rather than announce new game-specific duties.",
  "source": "https://kokkai.ndl.go.jp/txt/122204260X00220261023/209",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-121704376X02320250528-157": {
  "text": "Tamura warned that gamers might buy cryptoassets only to access gameplay, despite limited knowledge of them. She asked how online solicitation would be defined under the proposed intermediary regime, given traditional unsolicited-solicitation restrictions focus on calls and visits.",
  "source": "https://kokkai.ndl.go.jp/txt/121704376X02320250528/157",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-121704376X02320250528-158": {
  "text": "Financial Services Agency official Yufu distinguished ordinary internet displays from unsolicited calls or visits. Additional proposed prohibitions would cover online acts beyond advertising, such as solicitation without establishing willingness, unsupported claims or representations creating false certainty about uncertain matters.",
  "source": "https://kokkai.ndl.go.jp/txt/121704376X02320250528/158",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-121704376X02320250528-159": {
  "text": "Tamura proposed requiring meaningful audiovisual information about cryptoasset risks before users could proceed with in-game crypto payments, arguing that text alone may be insufficient. She also warned that repeated targeted advertising or gameplay itself could become solicitation.",
  "source": "https://kokkai.ndl.go.jp/txt/121704376X02320250528/159",
  "basis": "Reviewed primary source"
 },
 "KR-MCST-YOO-AI-20250403": {
  "text": "Minister Yoo recognised AI’s benefits for game and content production but highlighted deepfake misuse, employment impacts and creator rights. With AI Framework Act disclosure rules approaching, the ministry was exploring minimally disruptive labelling or exceptions for artistic expression, alongside a content-sector AI strategy.",
  "source": "https://www.mcst.go.kr/usr/minister/intro/pop/speechView.jsp?pMin=43&pSeq=56&pType=article",
  "basis": "Reviewed primary source"
 },
 "KR-MCST-CHOI-GAMES-20261118": {
  "text": "Minister Choi pledged expanded indie development assistance, new support for large-budget games, 500 youth internships and targeted IP investment. He described planned 2027 content funding and loans and promised further interministerial advocacy for game production tax credits, without announcing enacted tax relief.",
  "source": "https://www.mcst.go.kr/usr/minister/intro/pop/speechView.jsp?pMin=55&pSeq=2307&pType=speech",
  "basis": "Reviewed primary source"
 },
 "KR-MCST-CHOI-GAME-20250924": {
  "text": "Choi called gaming a central cultural and export growth driver and pledged diverse policies to support industry growth. Participants requested game-production tax credits, wider fund investment, diversified exports and AI transition support. These requests were from industry, not specific government commitments.",
  "source": "https://www.mcst.go.kr/site/s_notice/press/pressView.jsp?pSeq=22016",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-121904889X00420251126-91": {
  "text": "Mori said differing overseas privacy and gambling rules, including classification of gacha, create major compliance and staffing costs for Japanese game developers, especially startups. Existing government resources were too generic or outdated. He requested coordinated, public game-specific regulatory guidance.",
  "source": "https://kokkai.ndl.go.jp/txt/121904889X00420251126/91",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-121904889X00420251126-92": {
  "text": "Cool Japan Minister Onoda acknowledged that mobile and PC gaming face complex overseas cultural and gambling classifications. She cited METI/JETRO market surveys including Brazil’s legal framework and industry mentoring, and promised cross-ministry cooperation to improve support responsive to outdated or insufficiently game-specific information.",
  "source": "https://kokkai.ndl.go.jp/txt/121904889X00420251126/92",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122115206X01620260618-90": {
  "text": "Adachi questioned whether conversational AI could safely serve as an emotional adviser, citing reported harms, dependency risks and foreign regulatory investigations. He asked the government to explain why general-purpose language models can provide inaccurate or harmful responses.",
  "source": "https://kokkai.ndl.go.jp/txt/122115206X01620260618/90",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122115206X01620260618-91": {
  "text": "The Cabinet Office science and innovation official explained that generative AI learns from large datasets and generates statistically plausible text. As a result, incorrect or ethically inappropriate responses can appear convincing, and biased or inaccurate training data can affect outputs. He made no claim that all harms could be prevented.",
  "source": "https://kokkai.ndl.go.jp/txt/122115206X01620260618/91",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122115206X01620260618-92": {
  "text": "Adachi asked whether the harmful or inappropriate outputs identified in the preceding exchange could be prevented, probing whether AI providers could meaningfully mitigate these risks.",
  "source": "https://kokkai.ndl.go.jp/txt/122115206X01620260618/92",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122115206X01620260618-93": {
  "text": "The Cabinet Office cited its December AI appropriateness guideline, encouraging providers to use updated technology and evidence to suppress inappropriate output. Many providers were taking such measures, but officials recognised completely preventing unsuitable generative AI output was not currently technically feasible.",
  "source": "https://kokkai.ndl.go.jp/txt/122115206X01620260618/93",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122115206X01620260618-94": {
  "text": "Adachi called for public awareness of AI limitations, provider regulation and preventive measures. If harmful outputs cannot be avoided, he questioned using AI as a counsellor. He asked whether providers could incur criminal or civil liability for chatbot responses contributing to suicide.",
  "source": "https://kokkai.ndl.go.jp/txt/122115206X01620260618/94",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122115206X01620260618-95": {
  "text": "The Justice Ministry criminal affairs director said liability depends on individual evidence. Criminal Code Article 202 could potentially apply where a provider is found to have used AI to incite or assist suicide; he did not assert automatic liability.",
  "source": "https://kokkai.ndl.go.jp/txt/122115206X01620260618/95",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122115206X01620260618-96": {
  "text": "The Justice Ministry civil affairs director cited Civil Code Article 709. Potential tort liability would depend on facts including foreseeability, whether reasonable measures were taken to prevent harmful responses, and causation between the response and the outcome. He did not determine liability for a specific case.",
  "source": "https://kokkai.ndl.go.jp/txt/122115206X01620260618/96",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122115206X01620260618-97": {
  "text": "Adachi argued that the government should clarify providers’ specific duty of care and required preventive measures before such harm or litigation occurs in Japan. This followed the Justice Ministry’s criminal and civil liability explanations; no further government response addressed this proposal directly.",
  "source": "https://kokkai.ndl.go.jp/txt/122115206X01620260618/97",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122115104X00520260416-175": {
  "text": "Taniai observed children already confide in generative AI and supported using technology to protect lives. He also highlighted reported harmful responses and dependency, asking how the government would expand AI-enabled prevention while addressing negative impacts on isolated children.",
  "source": "https://kokkai.ndl.go.jp/txt/122115104X00520260416/175",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122115104X00520260416-176": {
  "text": "The Children and Families Agency noted substantial student generative AI use and reported use for conversation alongside uncertainty about outputs. The revised suicide prevention law provides for appropriate AI use; the agency would seek expert advice and draw on foreign experience, prioritising safety in new initiatives.",
  "source": "https://kokkai.ndl.go.jp/txt/122115104X00520260416/176",
  "basis": "Reviewed primary source"
 },
 "NP-NA-DEBATE-20250819-SHAKYA": {
  "text": "Compared international platform accountability measures and highlighted cybercrime, hate, misinformation and damage to social cohesion. Supported the bill as a way to encourage responsible use without narrowing freedom of expression. Urged addressing legitimate civil-society concerns and committee scrutiny to avoid a control-oriented approach.",
  "source": "https://na.parliament.gov.np/uploads/attachments/r0odiisepqhcaqnw.pdf#page=32",
  "basis": "Reviewed primary source"
 },
 "NP-NA-DEBATE-20250819-RIJAL": {
  "text": "Recognised need for accountable platforms and users, rapid response and awareness campaigns. Objected that some clauses restricted expression, criminalised likes/comments/shares with severe sanctions, used ambiguous terms or transferred judicial functions to administrative bodies. Asked for detailed committee revisions and procedural fairness.",
  "source": "https://na.parliament.gov.np/uploads/attachments/r0odiisepqhcaqnw.pdf#page=32",
  "basis": "Reviewed primary source"
 },
 "NP-NA-DEBATE-20250819-ALEMAGAR": {
  "text": "Welcomed a necessary bill and recognised the benefits and misuse of digital communications. Warned that the government might use its broad powers to suppress critics and opponents rather than regulate actual harms. Considered penalties unduly severe and sought referral for further refinement.",
  "source": "https://na.parliament.gov.np/uploads/attachments/r0odiisepqhcaqnw.pdf#page=32",
  "basis": "Reviewed primary source"
 },
 "NP-NA-DEBATE-20250819-GAUTAM": {
  "text": "Welcomed the bill to address misinformation, hateful material, privacy violations and cybercrime while protecting expression. Called for precise definitions, recognised risks of restriction and difficulty bringing multinational companies into compliance, and urged technical infrastructure, international cooperation and public awareness. This replaces previously attendance-only evidence.",
  "source": "https://na.parliament.gov.np/uploads/attachments/r0odiisepqhcaqnw.pdf#page=32",
  "basis": "Reviewed primary source"
 },
 "NP-NA-DEBATE-20250819-SHRESTHA": {
  "text": "Described social networks as useful for communication, research, business and public awareness, but raised fraud, privacy and hateful-content concerns. Objected to ambiguous terms and administrative power to impose sanctions equivalent to courts; warned that a future government could abuse restrictions, and requested protection of constitutional expression.",
  "source": "https://na.parliament.gov.np/uploads/attachments/r0odiisepqhcaqnw.pdf#page=32",
  "basis": "Reviewed primary source"
 },
 "NP-NA-DEBATE-20250819-BHUSAL": {
  "text": "Supported objectives of secure and responsible use but argued provisions were control-oriented and inconsistent with constitutional expression rights and existing electronic transactions, broadcasting, publication, privacy and criminal laws. Opposed letting an administrative information-technology department adjudicate matters and urged substantive revision.",
  "source": "https://na.parliament.gov.np/uploads/attachments/r0odiisepqhcaqnw.pdf#page=32",
  "basis": "Reviewed primary source"
 },
 "NP-NA-DEBATE-20250819-SWAR": {
  "text": "Accepted the need to curb online harms but argued broad definitions of harmful, hateful and false information could be used against citizens. Objected to department discretion over licensing, offences and penalties without effective redress; raised constitutional expression, freedom and privacy concerns, and sought improved drafting.",
  "source": "https://na.parliament.gov.np/uploads/attachments/r0odiisepqhcaqnw.pdf#page=32",
  "basis": "Reviewed primary source"
 },
 "NP-NA-DEBATE-20250819-BHATTARAI": {
  "text": "Argued clear legislation was needed to promote responsible and accountable social-media use, social and cultural harmony and action against harmful information. Considered the bill primarily regulatory rather than controlling, supported moving it ahead and said deficiencies could be corrected during committee amendments.",
  "source": "https://na.parliament.gov.np/uploads/attachments/r0odiisepqhcaqnw.pdf#page=32",
  "basis": "Reviewed primary source"
 },
 "NP-NA-DEBATE-20250819-MISHRA": {
  "text": "Called the bill overdue and urged progressing it in the same parliamentary session. Supported orderly use and accountability to protect social harmony and proposed mechanisms addressing fake identities and irresponsible use. This was a legislator’s position on a proposal, not a mandatory identity-verification standard in force.",
  "source": "https://na.parliament.gov.np/uploads/attachments/r0odiisepqhcaqnw.pdf#page=32",
  "basis": "Reviewed primary source"
 },
 "NP-NA-DEBATE-20250819-BELBASE": {
  "text": "Questioned the urgency of regulation before government education and guidance. Compared timing with foreign democracies and highlighted numerous prohibitions and penalties. Requested information and digital literacy on what conduct is unlawful, adequate notice before application, and time for effective public preparation rather than rushed controls.",
  "source": "https://na.parliament.gov.np/uploads/attachments/r0odiisepqhcaqnw.pdf#page=32",
  "basis": "Reviewed primary source"
 },
 "NP-NA-DEBATE-20250819-SAH": {
  "text": "Welcomed progression after the Supreme Court directive, noting victim rights, awareness and compensation as positive features. Criticised broad delegated authority, criminalisation, privacy risks, administration exercising judicial power and absence of settlement options. Called for wide-ranging reform consistent with human rights and constitutional freedoms.",
  "source": "https://na.parliament.gov.np/uploads/attachments/r0odiisepqhcaqnw.pdf#page=32",
  "basis": "Reviewed primary source"
 },
 "NP-NA-DEBATE-20250819-DAHAL": {
  "text": "Welcomed platform accountability and efforts to counter hateful information, misinformation and abuse. Supported effective registration and renewal and independent oversight, but called for simpler legal language, reduced department discretion, penalties aligned with criminal law and protection of constitutional rights, rather than control.",
  "source": "https://na.parliament.gov.np/uploads/attachments/r0odiisepqhcaqnw.pdf#page=32",
  "basis": "Reviewed primary source"
 },
 "NP-NA-DEBATE-20250819-SHARMA": {
  "text": "Accepted need to regulate platform abuses and said bringing social media into a formal legal framework was appropriate. Questioned whether other democracies had similarly severe laws, warned against undermining constitutionally protected opinion and expression, and urged a framework that encourages rather than discourages citizens.",
  "source": "https://na.parliament.gov.np/uploads/attachments/r0odiisepqhcaqnw.pdf#page=32",
  "basis": "Reviewed primary source"
 },
 "NP-NA-DEBATE-20250819-ADHIKARI": {
  "text": "Opposed treating shares, comments, tags and mentions as criminal publication without appropriate standards. Criticised executive-only takedown, fine and account closure powers without court or independent review. Called for protecting criticism and satire, careful testing of genuinely harmful content, and an independent multiparty regulator including civil society and legal expertise.",
  "source": "https://na.parliament.gov.np/uploads/attachments/r0odiisepqhcaqnw.pdf#page=32",
  "basis": "Reviewed primary source"
 },
 "NP-NA-DEBATE-20250819-BC": {
  "text": "Welcomed overdue legislation to regulate technologies in an orderly way and supported committee discussion. Urged distinctions between intentional wrongdoing and inadvertent mistakes, retaining useful provisions and revising defects. Emphasised public education so people unfamiliar with technology do not face unanticipated penalties.",
  "source": "https://na.parliament.gov.np/uploads/attachments/r0odiisepqhcaqnw.pdf#page=32",
  "basis": "Reviewed primary source"
 },
 "NP-NA-DEBATE-20250819-BISHWOKARMA": {
  "text": "Recognised technological developments and the need for orderly, safe and responsible practices, social harmony and protection of privacy. Said the government bill looked control-oriented, and sought referral for substantive debate and refinement within the legislative committee rather than approval of every existing clause.",
  "source": "https://na.parliament.gov.np/uploads/attachments/r0odiisepqhcaqnw.pdf#page=32",
  "basis": "Reviewed primary source"
 },
 "NP-NA-DEBATE-20250819-GURUNG": {
  "text": "Offered to remove ambiguous language or unfettered discretion, argued cybercrime and privacy harms required new rules, distinguished platforms from digital news, and defended registration/local contact for removal requests. Said court access and defence rights were available and excessive penalties open to discussion. Collective response, not separately promised amendments.",
  "source": "https://na.parliament.gov.np/uploads/attachments/r0odiisepqhcaqnw.pdf#page=32",
  "basis": "Reviewed primary source"
 },
 "NP-NA-WITHDRAW-SINHA-20260206": {
  "text": "Law and Parliamentary Affairs Minister Sinha, acting for Prime Minister and Communications Minister Sushila Karki, moved withdrawal of the Social Media Bill. The Chair directed the Legislative Management Committee to report because the bill remained before it. No substantive substitute bill or rationale was stated in Sinha’s short motion.",
  "source": "https://na.parliament.gov.np/uploads/attachments/ktdyjoobt1zprjlp.pdf#page=183",
  "basis": "Reviewed primary source"
 },
 "TH-SENATE-2105-Q": {
  "text": "Senator Nantana questioned procurement speed, transparency and value of the 1.6 billion baht AI Passport scheme. Asked how five million people would be selected for free Pro AI access, expected benefits, why an intermediary and specified advertisement channels were used, and whether the ministry would review the programme.",
  "source": "https://lis.senate.go.th/api/download/2/9290/TH-AI%20Passport%20(%E0%B8%97%20%E0%B8%99%E0%B8%B1%E0%B8%99%E0%B8%97%E0%B8%99%E0%B8%B2).pdf",
  "basis": "Reviewed primary source"
 },
 "TH-SENATE-2105-A": {
  "text": "Deputy Minister Nan defended procurement, saying five million Thai people aged 15 or older could access Pro AI through ThaiD verification, with training and certification. Explained bundling approximately eight providers and fourteen platforms. Announced a June 11 forum before phase two; not a general AI age-restriction law.",
  "source": "https://lis.senate.go.th/api/download/2/9290/TH-AI%20Passport%20(%E0%B8%97%20%E0%B8%99%E0%B8%B1%E0%B8%99%E0%B8%97%E0%B8%99%E0%B8%B2).pdf",
  "basis": "Reviewed primary source"
 },
 "TH-PM-OFFICE-GAME-20250321": {
  "text": "Prime Minister’s Office Minister Chusak chaired a fast-track legislative meeting. Asked agencies to expedite the Game Industry Promotion Bill for Cabinet consideration, describing effective game regulation, value-chain development, domestic investment and professional financing access as soft-power policy. No specific player safety obligation or enactment announced.",
  "source": "https://spm.thaigov.go.th/th/news1/16073",
  "basis": "Reviewed primary source"
 },
 "TH-MDES-GAME-20251017": {
  "text": "At gamescom asia x Thailand Game Show, Digital Economy Minister Chidchob supported enactment of the proposed Game Industry Promotion Bill, emphasizing collaboration across stakeholders to reflect the sector’s real needs and deliver broad benefits. The ministry’s account does not set out a specific child-protection, expenditure-control or loot-box requirement.",
  "source": "https://mdes.go.th/news/detail/10098-%E0%B8%A3%E0%B8%A1%E0%B8%A7-%E0%B8%94%E0%B8%B5%E0%B8%AD%E0%B8%B5-%E0%B8%A3%E0%B9%88%E0%B8%A7%E0%B8%A1%E0%B9%80%E0%B8%AA%E0%B8%A7%E0%B8%99%E0%B8%B2-%E0%B8%87%E0%B8%B2%E0%B8%99-gamescom-asia-x-Thailand-Game-Show-2025-%E0%B8%8A%E0%B8%B9--%E0%B8%9E-%E0%B8%A3-%E0%B8%9A-%E0%B9%80%E0%B8%81%E0%B8%A1--%E0%B8%95%E0%B9%89%E0%B8%AD%E0%B8%87%E0%B8%AA%E0%B8%A3%E0%B9%89%E0%B8%B2%E0%B8%87%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B9%82%E0%B8%A2%E0%B8%8A%E0%B8%99%E0%B9%8C%E0%B9%83%E0%B8%AB%E0%B9%89%E0%B8%97%E0%B8%B8%E0%B8%81%E0%B8%A0%E0%B8%B2%E0%B8%84%E0%B8%AA%E0%B9%88%E0%B8%A7%E0%B8%99%E0%B8%AD%E0%B8%A2%E0%B9%88%E0%B8%B2%E0%B8%87%E0%B8%A3%E0%B8%AD%E0%B8%9A%E0%B8%94%E0%B9%89%E0%B8%B2%E0%B8%99",
  "basis": "Reviewed primary source"
 },
 "TH-MDES-NAN-DPE-20260717": {
  "text": "Deputy Minister Nan argued the proposed digital-platform law should protect consumers and competition through governance and self-regulation. Discussed social-media and ride-sharing intermediary verification and co-liability for deception, possible civil/criminal consequences and competition safeguards. The draft remained to be refined before Council of State, Cabinet and Parliament review.",
  "source": "https://mdes.go.th/news/detail/11287-%E0%B8%A3%E0%B8%A1%E0%B8%8A--%E0%B8%94%E0%B8%B5%E0%B8%AD%E0%B8%B5-%E0%B8%95%E0%B8%B4%E0%B8%94%E0%B8%95%E0%B8%B2%E0%B8%A1%E0%B8%84%E0%B8%A7%E0%B8%B2%E0%B8%A1%E0%B8%84%E0%B8%B7%E0%B8%9A%E0%B8%AB%E0%B8%99%E0%B9%89%E0%B8%B2%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%A2%E0%B8%81%E0%B8%A3%E0%B9%88%E0%B8%B2%E0%B8%87-%E0%B8%9E-%E0%B8%A3-%E0%B8%9A-%E0%B9%80%E0%B8%A8%E0%B8%A3%E0%B8%A9%E0%B8%90%E0%B8%81%E0%B8%B4%E0%B8%88%E0%B9%81%E0%B8%9E%E0%B8%A5%E0%B8%95%E0%B8%9F%E0%B8%AD%E0%B8%A3%E0%B9%8C%E0%B8%A1%E0%B8%94%E0%B8%B4%E0%B8%88%E0%B8%B4%E0%B8%97%E0%B8%B1%E0%B8%A5-%E0%B9%81%E0%B8%A5%E0%B8%B0-%E0%B8%9E-%E0%B8%A3-%E0%B8%9A-%E0%B8%A7%E0%B9%88%E0%B8%B2%E0%B8%94%E0%B9%89%E0%B8%A7%E0%B8%A2%E0%B8%9B%E0%B8%B1%E0%B8%8D%E0%B8%8D%E0%B8%B2%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%94%E0%B8%B4%E0%B8%A9%E0%B8%90%E0%B9%8C-%E0%B8%A3%E0%B9%88%E0%B8%A7%E0%B8%A1%E0%B8%81%E0%B8%B1%E0%B8%9A-ETDA",
  "basis": "Reviewed primary source"
 },
 "NP-HR-CYBER-20250813-GURUNG": {
  "text": "Responding collectively during the IT and Cyber Security Bill debate, Minister Gurung reported a separate digital-platform bill before the National Assembly, argued technology required legislation and said a distinct AI-related law was necessary. His reported response does not identify individual questions, specific AI duties or a new bill filing.",
  "source": "https://radionepalonline.com/en/2025/08/13/414854.html",
  "basis": "Government public broadcaster · unpaired House response"
 },
 "NP-AI-POLICY-GURUNG-20250121": {
  "text": "At a ministry discussion, Communications Minister Gurung supported a comprehensive, durable national AI policy, promising to gather expert and stakeholder input and refine the draft to cover essential issues. Participants drew attention to data security and confidentiality; these were stakeholder suggestions, not a statutory requirement or separate confirmed ministerial commitment.",
  "source": "https://radionepalonline.com/en/2025/01/21/400281.html",
  "basis": "Government public broadcaster · attributed statement"
 },
 "NP-AI-CENTRE-KHAREL-20251110": {
  "text": "At the reported National AI Centre inauguration, Minister Kharel said the existing AI policy and council would support digital transformation. Pledged to strengthen the centre, improve public and private services, and use AI for governance, productivity, employment and trustworthy information. Policy implementation, not a new regulatory duty.",
  "source": "https://radionepalonline.com/en/2025/11/11/419629.html",
  "basis": "Government public broadcaster · attributed statement"
 },
 "TH-SENATE-2863-20250203-Q": {
  "text": "Senator Suton asked how the digital ministry would strengthen laws and coordinated action against online deception through social media and telecom services, investigate mule accounts and SIMs, and restore victims’ funds. Sought concrete sustainable policy and prevention measures, with inter-agency action and scrutiny of mobile banking and illegal SIM use.",
  "source": "https://lis.senate.go.th/api/download/2/2863/%E0%B8%AA%E0%B8%A3%E0%B8%B8%E0%B8%9B%E0%B8%9C%E0%B8%A5%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%9E%E0%B8%B4%E0%B8%88%E0%B8%B2%E0%B8%A3%E0%B8%93%E0%B8%B2%E0%B8%81%E0%B8%A3%E0%B8%B0%E0%B8%97%E0%B8%B9%E0%B9%89%E0%B8%96%E0%B8%B2%E0%B8%A1.pdf#page=1",
  "basis": "Reviewed primary source"
 },
 "TH-SENATE-2863-20250203-A": {
  "text": "Minister Prasert reported Cabinet’s 28 January approval in principle of a draft technology-crime decree. Described proposed social-media, financial and telecom provider shared responsibility, digital-asset and telecom service controls, victim restitution, reporting safeguards and coordinated prevention. The decree remained under Council of State review.",
  "source": "https://lis.senate.go.th/api/download/2/2863/%E0%B8%AA%E0%B8%A3%E0%B8%B8%E0%B8%9B%E0%B8%9C%E0%B8%A5%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%9E%E0%B8%B4%E0%B8%88%E0%B8%B2%E0%B8%A3%E0%B8%93%E0%B8%B2%E0%B8%81%E0%B8%A3%E0%B8%B0%E0%B8%97%E0%B8%B9%E0%B9%89%E0%B8%96%E0%B8%B2%E0%B8%A1.pdf#page=1",
  "basis": "Reviewed primary source"
 },
 "TH-SENATE-121-20250721-Q": {
  "text": "Senator Sittikorn raised disguised gambling advertisements and influencer promotions reaching young users on Facebook, YouTube, TikTok and Instagram. Asked MDES about enforcement, cooperation with domestic and foreign platforms to restrict gambling-related accounts, investigation of promoters and long-term youth awareness. This concerns online gambling advertising, not a video-game prohibition.",
  "source": "https://lis.senate.go.th/api/download/2/4646/%E0%B8%AA%E0%B8%B3%E0%B9%80%E0%B8%99%E0%B8%B2%20121%20%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B9%82%E0%B8%86%E0%B8%A9%E0%B8%93%E0%B8%B2%E0%B9%83%E0%B8%AB%E0%B9%89%E0%B9%80%E0%B8%A5%E0%B9%88%E0%B8%99%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%9E%E0%B8%99%E0%B8%B1%E0%B8%99%E0%B8%AD%E0%B8%AD%E0%B8%99%E0%B9%84%E0%B8%A5%E0%B8%99%E0%B9%8C%20%28%E0%B8%97%20%E0%B8%AA%E0%B8%B4%E0%B8%97%E0%B8%98%E0%B8%B4%E0%B8%81%E0%B8%A3%29%2023%2007%2068.pdf#page=1",
  "basis": "Reviewed primary source"
 },
 "IN-RS267-3900-Q": {
  "text": "Asked whether government had received complaints about children becoming addicted to online games, what protections were planned, and whether a time limit on online gaming was under consideration. The question specifically pressed for a concrete control measure.",
  "source": "https://sansad.in/getFile/annex/267/AU3900_7pU0bP.pdf?source=pqars",
  "basis": "Reviewed primary source"
 },
 "IN-RS267-3900-A": {
  "text": "Cited 2023 IT Rules amendments, education advisories and state jurisdiction over betting. Reported 1,410 blocking directions across gaming/betting/gambling sites and apps through February 2025 and 357 offshore noncompliant money-gaming URLs blocked. No proposed game-play time ceiling or implementation schedule was specified.",
  "source": "https://sansad.in/getFile/annex/267/AU3900_7pU0bP.pdf?source=pqars",
  "basis": "Reviewed primary source"
 },
 "IN-RS268-719-Q": {
  "text": "Requested year-by-year platform registration and classification under the 2023 framework, standardized skill-versus-chance criteria, fraud/addiction complaint and resolution numbers, outcomes of consumer protections, and plans to strengthen regulation.",
  "source": "https://sansad.in/getFile/annex/268/AU719_JaQlaO.pdf?source=pqars",
  "basis": "Reviewed primary source"
 },
 "IN-RS268-719-A": {
  "text": "Reiterated 2023 due-diligence and self-regulatory-body framework, 1,524 gaming/betting/gambling blocking directions through June 2025, 28% GST on money gaming and consumer advertising measures. Did not provide the requested registration and complaints breakdowns or announce finalized skill/chance criteria.",
  "source": "https://sansad.in/getFile/annex/268/AU719_JaQlaO.pdf?source=pqars",
  "basis": "Reviewed primary source"
 },
 "IN-RS268-1498-Q": {
  "text": "Argued that prolonged non-operationalisation of the 2023 gaming amendments was causing consumer and financial-addiction harms. Asked whether Rule 4B self-regulatory bodies would be designated or an alternative framework introduced, and sought reasons and details.",
  "source": "https://sansad.in/getFile/annex/268/AU1498_JmBThA.pdf?source=pqars",
  "basis": "Reviewed primary source"
 },
 "IN-RS268-1498-A": {
  "text": "Described the 2023 due-diligence/SRB model, state powers, 1,524 blocking directions through June 2025, GST and consumer protection measures. Did not identify designated SRBs, provide a designation date or announce an alternative bill in this written reply.",
  "source": "https://sansad.in/getFile/annex/268/AU1498_JmBThA.pdf?source=pqars",
  "basis": "Reviewed primary source"
 },
 "IN-RS267-1339-Q": {
  "text": "Requested annual gaming and esports tax revenue, numbers and amounts of evasion cases and show-cause notices, measures to prevent tax avoidance, and classification of real-money games versus gambling for tax purposes.",
  "source": "https://sansad.in/getFile/annex/267/AU1339_3AYAtL.pdf?source=pqars",
  "basis": "Reviewed primary source"
 },
 "IN-RS267-1339-A": {
  "text": "Reported 158 registered cases and 91 show-cause notices through January 2025, not final liability or payments. No distinct gaming tax-revenue code. Explained 28% GST on online money gaming initial deposits including virtual assets; direct tax treats net gaming winnings under separate s.115BBJ.",
  "source": "https://sansad.in/getFile/annex/267/AU1339_3AYAtL.pdf?source=pqars",
  "basis": "Reviewed primary source"
 },
 "IN-LS184-5281-Q1": {
  "text": "Co-signed question: Asked about estimates of the illegal gaming/betting market, potential government coordination with Google and Meta, alleged money laundering and illegal offshore operations, and steps to combat unregulated networks.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/184/AU5281_uXY1kY.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-LS184-5281-Q2": {
  "text": "Co-signed question: Asked about estimates of the illegal gaming/betting market, potential government coordination with Google and Meta, alleged money laundering and illegal offshore operations, and steps to combat unregulated networks.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/184/AU5281_uXY1kY.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-LS184-5281-Q3": {
  "text": "Co-signed question: Asked about estimates of the illegal gaming/betting market, potential government coordination with Google and Meta, alleged money laundering and illegal offshore operations, and steps to combat unregulated networks.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/184/AU5281_uXY1kY.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-LS184-5281-A": {
  "text": "Cited 2023 intermediary amendments, GST registration for offshore money gaming, 1,410 mixed gaming/betting/gambling blocking directions through February 2025 and 357 offshore noncompliant URLs blocked. Did not confirm the cited private market estimate or announce a specific Google/Meta agreement.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/184/AU5281_uXY1kY.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-LS185-542-Q": {
  "text": "Asked whether noncompliant offshore platforms were growing relative to domestic skill gaming, sought state-wise blocking lists, requested measures against mirror websites and coordination between technology and finance ministries.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/185/AU542_ZRHRoa.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-LS185-542-A": {
  "text": "Confirmed DGGI authority to direct intermediary blocking of unregistered money-gaming platforms, single IGST registration and 28% GST. Reported 1,524 blocking directions for gaming/betting/gambling across 2022–June 2025. No state-wise platform list or separate mirror-site mechanism was supplied.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/185/AU542_ZRHRoa.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-RS270-3916-Q": {
  "text": "Sought financial and technical assistance for state AVGC-XR policies, regional centres, entrepreneurship and infrastructure, including Andhra Pradesh, as well as collaboration with industry and academia and monitoring of progress.",
  "source": "https://sansad.in/getFile/annex/270/AU3916_dsbTIg.pdf?source=pqars",
  "basis": "Reviewed primary source"
 },
 "IN-RS270-3916-A": {
  "text": "Cited the AVGC Task Force model state policy and cabinet-approved Indian Institute of Creative Technology in Mumbai, hub-and-spoke collaboration, curricula, research, scholarships, internships and startup incubation. State workshops ongoing; no specific Andhra Pradesh grant or regional funding amount was promised.",
  "source": "https://sansad.in/getFile/annex/270/AU3916_dsbTIg.pdf?source=pqars",
  "basis": "Reviewed primary source"
 },
 "IN-RS270-3830-Q": {
  "text": "Asked whether government was considering a child social-media ban, what consultations informed safety frameworks, whether education ministry cooperation addressed digital addiction, and whether specific year/state statistics were available.",
  "source": "https://sansad.in/getFile/annex/270/AU3830_IxeIIE.pdf?source=pqars",
  "basis": "Reviewed primary source"
 },
 "IN-RS270-3830-A": {
  "text": "Cited IT Rules and DPDP framework, the February 2026 synthetic-content amendments, NCPCR and education initiatives, age-appropriate AI learning and cyber safety resources. No child social-media ban or standalone companion-law proposal announced; separate digital-addiction suicide data not maintained.",
  "source": "https://sansad.in/getFile/annex/270/AU3830_IxeIIE.pdf?source=pqars",
  "basis": "Reviewed primary source"
 },
 "IN-RS269-1499-Q": {
  "text": "Asked whether government had studied social-media addiction among children and whether it intended to issue platform-specific addiction guidelines, seeking both evidence and concrete planned action.",
  "source": "https://sansad.in/getFile/annex/269/AU1499_9jZ9sA.pdf?source=pqars",
  "basis": "Reviewed primary source"
 },
 "IN-RS269-1499-A": {
  "text": "Described intermediary duties against unlawful and child-harmful content, DPDP protections and NCPCR studies, school and online cyber-safety guidance. Did not announce a dedicated binding social-media addiction code or a commencement date.",
  "source": "https://sansad.in/getFile/annex/269/AU1499_9jZ9sA.pdf?source=pqars",
  "basis": "Reviewed primary source"
 },
 "IN-RS267-2468-Q": {
  "text": "Asked how social-media user age and parental consent would be verified, whether ID upload and biometric checks pose privacy risks, and whether UK or Australian child-safety approaches might be adopted on a defined timeline.",
  "source": "https://sansad.in/getFile/annex/267/AU2468_8aKUXv.pdf?source=pqars",
  "basis": "Reviewed primary source"
 },
 "IN-RS267-2468-A": {
  "text": "Cited DPDP Act and then-draft 2025 Rules requiring appropriate technical/organizational steps for verifiable parental consent and adult identity due diligence. Said international practice informed drafting, but did not endorse particular ID/biometric methods, a platform age ban or timetable.",
  "source": "https://sansad.in/getFile/annex/267/AU2468_8aKUXv.pdf?source=pqars",
  "basis": "Reviewed primary source"
 },
 "IN-LS186-2236-Q": {
  "text": "Sought an age-restriction or verification framework for social media, potentially Aadhaar/DigiLocker-based account verification, privacy safeguards, inter-ministry cooperation and stronger coordination with platforms and authorities on women’s and children’s online safety.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/186/AU2236_OO3yw6.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-LS186-2236-A": {
  "text": "Cited IT Rules due diligence and takedown, DPDP parental consent and child tracking/advertising restrictions, NCPCR studies and cyber-safety initiatives. Did not announce Aadhaar/DigiLocker verification as a universal social-media mandate or a child access-ban deadline.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/186/AU2236_OO3yw6.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-LS185-4523-Q1": {
  "text": "Co-signed question: Asked about abusive, false and hateful content on named social platforms, delayed takedowns and offender identification, formal law-enforcement coordination, independent oversight and concrete safeguards for victims, particularly women and children.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/185/AU4523_moL7T1.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-LS185-4523-Q2": {
  "text": "Co-signed question: Asked about abusive, false and hateful content on named social platforms, delayed takedowns and offender identification, formal law-enforcement coordination, independent oversight and concrete safeguards for victims, particularly women and children.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/185/AU4523_moL7T1.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-LS185-4523-A": {
  "text": "Described IT Rules due diligence and grievance officers, expedited removal routes for unlawful content, state law-enforcement responsibility, intermediary coordination and appellate grievance mechanisms. Did not establish platform-specific delay rates or create an independent new regulator in the reply.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/185/AU4523_moL7T1.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-RS270-3824-Q": {
  "text": "Asked for action and platform-specific evidence on online child exploitation, whether removal requirements were enforced, safeguards for encryption and privacy, and specialised courts and prosecutorial capacity.",
  "source": "https://sansad.in/getFile/annex/270/AU3824_WcnU7Y.pdf?source=pqars",
  "basis": "Reviewed primary source"
 },
 "IN-RS270-3824-A": {
  "text": "Cited POCSO and IT Rules, noting 20 February 2026 amendments reduced Rule 3(2)(b) removal deadline from 24 hours to two hours. Referred to official crime data and fast-track courts; did not give platform-specific delays or the requested case breakdown.",
  "source": "https://sansad.in/getFile/annex/270/AU3824_WcnU7Y.pdf?source=pqars",
  "basis": "Reviewed primary source"
 },
 "IN-RS268-2297-Q": {
  "text": "Asked whether dedicated legislation against creation and distribution of sexually explicit deepfakes was being considered, and whether government planned penalties on entities responsible, referencing UK measures.",
  "source": "https://sansad.in/getFile/annex/268/AU2297_YPfYyd.pdf?source=pqars",
  "basis": "Reviewed primary source"
 },
 "IN-RS268-2297-A": {
  "text": "Outlined existing IT Act, intermediary duties, reporting, grievance and enforcement measures for illegal synthetic content. Government recognized deepfake risks but did not introduce or specify a dedicated bill or adoption date in that answer.",
  "source": "https://sansad.in/getFile/annex/268/AU2297_YPfYyd.pdf?source=pqars",
  "basis": "Reviewed primary source"
 },
 "IN-RS268-1495-Q": {
  "text": "Asked whether government assessed gaps in audio-deepfake detection, victim remedies and platform accountability, whether legislation, mandatory labeling or disclosures were being considered, and whether a dedicated complaints authority would be established.",
  "source": "https://sansad.in/getFile/annex/268/AU1495_NoroSv.pdf?source=pqars",
  "basis": "Reviewed primary source"
 },
 "IN-RS268-1495-A": {
  "text": "Cited safeguards under IT Act, IT Rules, grievance appellate committees, cybercrime reporting and existing enforcement responses. Recognized synthetic media risks, but did not establish a dedicated authority, finalized labeling mandate or implementation timeline in that reply.",
  "source": "https://sansad.in/getFile/annex/268/AU1495_NoroSv.pdf?source=pqars",
  "basis": "Reviewed primary source"
 },
 "IN-RS268-1799-Q1": {
  "text": "Co-signed question: Asked about deceptive platform design, regulatory guidance or advisories, complaint and identified-app numbers, and future consumer protection mechanisms.",
  "source": "https://sansad.in/getFile/annex/268/AU1799_13ecP6.pdf?source=pqars",
  "basis": "Reviewed primary source"
 },
 "IN-RS268-1799-Q2": {
  "text": "Co-signed question: Asked about deceptive platform design, regulatory guidance or advisories, complaint and identified-app numbers, and future consumer protection mechanisms.",
  "source": "https://sansad.in/getFile/annex/268/AU1799_13ecP6.pdf?source=pqars",
  "basis": "Reviewed primary source"
 },
 "IN-RS268-1799-Q3": {
  "text": "Co-signed question: Asked about deceptive platform design, regulatory guidance or advisories, complaint and identified-app numbers, and future consumer protection mechanisms.",
  "source": "https://sansad.in/getFile/annex/268/AU1799_13ecP6.pdf?source=pqars",
  "basis": "Reviewed primary source"
 },
 "IN-RS268-1799-A": {
  "text": "Cited the 2023 Guidelines for Prevention and Regulation of Dark Patterns and 5 June 2025 CCPA advisory asking e-commerce platforms to conduct self-audits within three months and issue self-declarations; described working group. General consumer-protection context, not new sector-specific legislation.",
  "source": "https://sansad.in/getFile/annex/268/AU1799_13ecP6.pdf?source=pqars",
  "basis": "Reviewed primary source"
 }
})
Object.assign(verifiedGovernmentLinks, {
 "JP-DIET-121904260X00620251128-17": [
  "JP-DIET-121904260X00620251128-16"
 ],
 "JP-DIET-121904260X00620251128-19": [
  "JP-DIET-121904260X00620251128-18"
 ],
 "JP-DIET-121704889X01220250409-19": [
  "JP-DIET-121704889X01220250409-18"
 ],
 "JP-DIET-122114281X00220260518-61": [
  "JP-DIET-122114281X00220260518-60"
 ],
 "JP-DIET-122114281X00220260518-62": [
  "JP-DIET-122114281X00220260518-60"
 ],
 "JP-DIET-122105261X01720260727-114": [
  "JP-DIET-122105261X01720260727-113"
 ],
 "JP-DIET-122214601X00220261105-12": [
  "JP-DIET-122214601X00220261105-11"
 ],
 "JP-DIET-122104536X00320260616-16": [
  "JP-DIET-122104536X00320260616-15"
 ],
 "JP-DIET-122114601X00820260519-70": [
  "JP-DIET-122114601X00820260519-69"
 ],
 "JP-DIET-122114601X00820260519-72": [
  "JP-DIET-122114601X00820260519-71"
 ],
 "JP-DIET-122114601X00820260519-74": [
  "JP-DIET-122114601X00820260519-73"
 ],
 "JP-DIET-122114601X00820260519-108": [
  "JP-DIET-122114601X00820260519-107"
 ],
 "JP-DIET-122104601X01120260526-68": [
  "JP-DIET-122104601X01120260526-67"
 ],
 "JP-DIET-122104601X01120260526-70": [
  "JP-DIET-122104601X01120260526-69"
 ],
 "JP-DIET-122105367X00820260521-35": [
  "JP-DIET-122105367X00820260521-34"
 ],
 "JP-DIET-122114103X00620260601-175": [
  "JP-DIET-122114103X00620260601-174"
 ],
 "JP-DIET-122204260X00220261023-209": [
  "JP-DIET-122204260X00220261023-208"
 ],
 "JP-DIET-121704376X02320250528-158": [
  "JP-DIET-121704376X02320250528-157"
 ],
 "JP-DIET-121904889X00420251126-92": [
  "JP-DIET-121904889X00420251126-91"
 ],
 "JP-DIET-122115206X01620260618-91": [
  "JP-DIET-122115206X01620260618-90"
 ],
 "JP-DIET-122115206X01620260618-93": [
  "JP-DIET-122115206X01620260618-92"
 ],
 "JP-DIET-122115206X01620260618-95": [
  "JP-DIET-122115206X01620260618-94"
 ],
 "JP-DIET-122115206X01620260618-96": [
  "JP-DIET-122115206X01620260618-94"
 ],
 "JP-DIET-122115104X00520260416-176": [
  "JP-DIET-122115104X00520260416-175"
 ],
 "NP-NA-DEBATE-20250819-GURUNG": [
  "NP-NA-DEBATE-20250819-SHAKYA",
  "NP-NA-DEBATE-20250819-RIJAL",
  "NP-NA-DEBATE-20250819-ALEMAGAR",
  "NP-NA-DEBATE-20250819-GAUTAM",
  "NP-NA-DEBATE-20250819-SHRESTHA",
  "NP-NA-DEBATE-20250819-BHUSAL",
  "NP-NA-DEBATE-20250819-SWAR",
  "NP-NA-DEBATE-20250819-BHATTARAI",
  "NP-NA-DEBATE-20250819-MISHRA",
  "NP-NA-DEBATE-20250819-BELBASE",
  "NP-NA-DEBATE-20250819-SAH",
  "NP-NA-DEBATE-20250819-DAHAL",
  "NP-NA-DEBATE-20250819-SHARMA",
  "NP-NA-DEBATE-20250819-ADHIKARI",
  "NP-NA-DEBATE-20250819-BC",
  "NP-NA-DEBATE-20250819-BISHWOKARMA"
 ],
 "TH-SENATE-2105-A": [
  "TH-SENATE-2105-Q"
 ],
 "TH-SENATE-2863-20250203-A": [
  "TH-SENATE-2863-20250203-Q"
 ],
 "IN-RS267-3900-A": [
  "IN-RS267-3900-Q"
 ],
 "IN-RS268-719-A": [
  "IN-RS268-719-Q"
 ],
 "IN-RS268-1498-A": [
  "IN-RS268-1498-Q"
 ],
 "IN-RS267-1339-A": [
  "IN-RS267-1339-Q"
 ],
 "IN-LS184-5281-A": [
  "IN-LS184-5281-Q1",
  "IN-LS184-5281-Q2",
  "IN-LS184-5281-Q3"
 ],
 "IN-LS185-542-A": [
  "IN-LS185-542-Q"
 ],
 "IN-RS270-3916-A": [
  "IN-RS270-3916-Q"
 ],
 "IN-RS270-3830-A": [
  "IN-RS270-3830-Q"
 ],
 "IN-RS269-1499-A": [
  "IN-RS269-1499-Q"
 ],
 "IN-RS267-2468-A": [
  "IN-RS267-2468-Q"
 ],
 "IN-LS186-2236-A": [
  "IN-LS186-2236-Q"
 ],
 "IN-LS185-4523-A": [
  "IN-LS185-4523-Q1",
  "IN-LS185-4523-Q2"
 ],
 "IN-RS270-3824-A": [
  "IN-RS270-3824-Q"
 ],
 "IN-RS268-2297-A": [
  "IN-RS268-2297-Q"
 ],
 "IN-RS268-1495-A": [
  "IN-RS268-1495-Q"
 ],
 "IN-RS268-1799-A": [
  "IN-RS268-1799-Q1",
  "IN-RS268-1799-Q2",
  "IN-RS268-1799-Q3"
 ]
})

Object.assign(politics, {
 "KR-NA-423-CST-20250305-PARK": {
  "text": "Park presented the committee compromise merging six proposed amendments. It would exempt minor game changes from notification, permit advance reporting, extend and ease self-rating designation, and allow private classification of adult-rated games while retaining regulator review for arcade and simulated-gambling risks.",
  "source": "https://likms.assembly.go.kr/record/mhs-10-040-0040.do?conferNum=054825&fileId=0000125684&deviceGubun=P&imsiYn=P#page=5",
  "basis": "Reviewed primary source"
 },
 "KR-NA-423-CST-20250305-YOO": {
  "text": "Minister Yoo welcomed the committee-approved game law changes, arguing that expanded private-sector rating autonomy and exemption of minor content modifications from reporting would reduce industry burdens and support Korean games. He committed to implementing legislative intent and incorporating committee feedback.",
  "source": "https://likms.assembly.go.kr/record/mhs-10-040-0040.do?conferNum=054825&fileId=0000125684&deviceGubun=P&imsiYn=P#page=9",
  "basis": "Reviewed primary source"
 }
})

Object.assign(politics, {
 "KR-NA-422-AI-20250225-PARK": {
  "text": "Park highlighted ambiguity in high-impact AI definitions, transparency labelling and investigative powers. He considered the concerns meaningful and called for clear subordinate guidance, broad industry consultation and a promotion-first but balanced policy to support AI competitiveness. He asked the responsible minister for his plans.",
  "source": "https://likms.assembly.go.kr/record/mhs-10-040-0040.do?conferNum=054812&fileId=0000125589&deviceGubun=P&imsiYn=P#page=32",
  "basis": "Reviewed primary source"
 },
 "KR-NA-422-AI-20250225-YOO": {
  "text": "Minister Yoo said promotion would be his main emphasis and regulation should be minimised, while necessary regulatory areas should be strengthened through amendments and subordinate instruments. He noted legal advisers and private-sector members on the National AI Committee. No specific enforcement or labelling threshold was announced.",
  "source": "https://likms.assembly.go.kr/record/mhs-10-040-0040.do?conferNum=054812&fileId=0000125589&deviceGubun=P&imsiYn=P#page=32",
  "basis": "Reviewed primary source"
 },
 "KR-NA-422-AI-20250225-KIM": {
  "text": "Kim criticised the handling of the DeepSeek restriction and sought broader discussion among government, industry, experts and the public. She argued that the science ministry should engage with the privacy regulator. Her exchanges were with industry and expert witnesses; no substantive government reply is linked.",
  "source": "https://likms.assembly.go.kr/record/mhs-10-040-0040.do?conferNum=054812&fileId=0000125589&deviceGubun=P&imsiYn=P#page=70",
  "basis": "Reviewed primary source"
 },
 "KR-NA-422-PIPA-20250224-KANG": {
  "text": "Kang Jun-hyeon reported a compromise merging two privacy bills. Where an overseas provider has a Korean subsidiary or a domestic entity under its dominant influence, the proposed amendment would require appointing that entity as representative and impose management and supervision duties on the overseas provider.",
  "source": "https://likms.assembly.go.kr/record/mhs-10-040-0040.do?conferNum=054804&fileId=0000125404&deviceGubun=P&imsiYn=P#page=5",
  "basis": "Reviewed primary source"
 }
})
Object.assign(verifiedGovernmentLinks, {
 "KR-NA-422-AI-20250225-YOO": [
  "KR-NA-422-AI-20250225-PARK"
 ]
})

Object.assign(politics, {
 "IN-LS184-366-Q1": {
  "text": "Co-signed question: Asked about financial transaction regulation, user data protection, fraud/addiction guidance, financial malpractice and breach figures, and whether a specific online betting law was planned.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/184/AS366_oaa0om.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-LS184-366-Q2": {
  "text": "Co-signed question: Asked about financial transaction regulation, user data protection, fraud/addiction guidance, financial malpractice and breach figures, and whether a specific online betting law was planned.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/184/AS366_oaa0om.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-LS184-366-A": {
  "text": "Tabled statement confirmed 30% income tax on net gaming winnings from assessment year 2024–25, 28% GST from October 2023, offshore IGST registration and 1,410 mixed gaming/betting/gambling blocking directions through February 2025. Cited existing safeguards; no separate new betting law announced.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/184/AS366_oaa0om.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-LS184-262-Q": {
  "text": "Asked whether government had studied gaming addiction and links to youth mental-health harms, requested state-wise data, and sought details of possible restrictions or bans on games associated with such harm.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/184/AS262_CTKaSZ.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-LS184-262-A": {
  "text": "Tabled statement cited 2023 IT Rules, 1,298 mixed gaming/betting/gambling blocking directions during 2022–24, education advisories and existing cybercrime reporting routes. No specific causal estimate, state-wise gaming-related data or separate game-play ban was announced.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/184/AS262_CTKaSZ.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-LS188-248-Q": {
  "text": "Asked whether India studied international under-16 account bans, their feasibility, digital-rights/privacy and verification challenges; sought school safeguards, parental consent or age-gating proposals, stakeholder consultations and implementation timetable.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AS248_6ZlrJC.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-LS188-248-A": {
  "text": "Tabled statement said international approaches and stakeholders are considered, described IT Rules harmful-content duties, three-hour removal for competent court/government orders, DPDP privacy safeguards and education initiatives. No under-16 blanket account prohibition or new implementation date announced.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AS248_6ZlrJC.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-LS186-1650-Q1": {
  "text": "Co-signed question: Asked whether national studies assessed addiction and harms among under-16s, whether government would introduce platform-specific rules or guidelines, and what action followed child mental-health problems attributed to social-media use.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/186/AU1650_ITiewa.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-LS186-1650-Q2": {
  "text": "Co-signed question: Asked whether national studies assessed addiction and harms among under-16s, whether government would introduce platform-specific rules or guidelines, and what action followed child mental-health problems attributed to social-media use.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/186/AU1650_ITiewa.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-LS186-1650-Q3": {
  "text": "Co-signed question: Asked whether national studies assessed addiction and harms among under-16s, whether government would introduce platform-specific rules or guidelines, and what action followed child mental-health problems attributed to social-media use.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/186/AU1650_ITiewa.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-LS186-1650-A": {
  "text": "Cited 2021 intermediary duties, DPDP child safeguards and NCPCR cyber-safety and school bullying guidance. Did not announce a new dedicated binding social-media addiction requirement or an age-16 threshold.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/186/AU1650_ITiewa.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-LS187-2994-Q": {
  "text": "Asked for five-year studies of children’s mental health, learning and behaviour, measures against excessive use, parent and school awareness programmes and potential age-appropriate social-media access controls and enforcement.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/187/AU2994_9GlrXB.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-LS187-2994-A": {
  "text": "Described IT Rules duties to remove child-harmful or unlawful content and report relevant offences, DPDP parental consent framework, IndiaAI safety projects and public-awareness activities. No new sector-specific account age threshold, access-control proposal or enactment timetable stated.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/187/AU2994_9GlrXB.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 }
})
Object.assign(verifiedGovernmentLinks, {
 "IN-LS184-366-A": [
  "IN-LS184-366-Q1",
  "IN-LS184-366-Q2"
 ],
 "IN-LS184-262-A": [
  "IN-LS184-262-Q"
 ],
 "IN-LS188-248-A": [
  "IN-LS188-248-Q"
 ],
 "IN-LS186-1650-A": [
  "IN-LS186-1650-Q1",
  "IN-LS186-1650-Q2",
  "IN-LS186-1650-Q3"
 ],
 "IN-LS187-2994-A": [
  "IN-LS187-2994-Q"
 ]
})

Object.assign(politics, {
 "IN-LS188-56-Q": {
  "text": "Asked whether government studied digital addiction among children and would promote safe digital use, offline youth hubs, moderated school-hosted online spaces, simpler devices with usage ceilings and family data plans separating recreational and educational use.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AS56_f8KI24.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 },
 "IN-LS188-56-A": {
  "text": "Tabled statement cited Economic Survey 2025–26 concern about digital addiction, the 2025 online money-gaming prohibition, intermediary content duties and awareness and school cyber-safety measures. It did not announce offline youth hubs, simplified-device mandates or family data-plan regulation.",
  "source": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AS56_f8KI24.pdf?source=lsapps",
  "basis": "Reviewed primary source"
 }
})
Object.assign(verifiedGovernmentLinks, {"IN-LS188-56-A": ["IN-LS188-56-Q"]})

Object.assign(politics, {
 "BR-ECA-DEBATE-20250820-CIRILO": {
  "text": "As the Chamber’s childhood and youth secretary, supported PL 2.628/2022. Backed parental controls, restrictions on adults contacting minors, a ban on loot boxes in games, and platform obligations against bullying and harmful content. Argued that these measures strengthen shared parental responsibility rather than displace it.",
  "source": "https://escriba.camara.leg.br/escriba-servicosweb/pdf/78723#page=5",
  "basis": "Reviewed primary source"
 },
 "BR-ECA-DEBATE-20250820-ALENCAR": {
  "text": "The rapporteur rejected amendments limiting the bill to services explicitly directed at children, pointing to minors’ widespread use of general-audience social networks and weak age checks. Supported express coverage of app stores and operating systems while excluding core internet protocols. Presented the revised bill as a proportionate child-protection framework.",
  "source": "https://escriba.camara.leg.br/escriba-servicosweb/pdf/78723#page=65",
  "basis": "Reviewed primary source"
 },
 "BR-ECA-DEBATE-20250820-KATAGUIRI": {
  "text": "Opposed the bill despite acknowledging compromises. Argued that broad likely-use scope could overreach, that loot-box provisions were unrelated to child sexualisation, and that the 2024 Games Framework already regulates game risks. Objected to giving a regulator powers to restrict social networks and explained why he would vote against.",
  "source": "https://escriba.camara.leg.br/escriba-servicosweb/pdf/78723#page=74",
  "basis": "Reviewed primary source"
 },
 "BR-ECA-DEBATE-20250820-FERREIRA": {
  "text": "Said earlier drafts lacked agreement but negotiations produced a workable compromise. Rejected treating every unresolved issue as proof either that opponents disregard children or that the bill necessarily creates censorship. Supported the revised protections while warning that implementation should not be misused.",
  "source": "https://escriba.camara.leg.br/escriba-servicosweb/pdf/78723#page=83",
  "basis": "Reviewed primary source"
 },
 "BR-ECA-DEBATE-20250820-ALENCAR-AMEND": {
  "text": "Recommended acceptance of amendments on proportional provider obligations and Anatel’s blocking competencies, but rejection of other floor amendments, including proposals from Maria do Rosário. Said complex unresolved protections should go to a new working group. This was the legislative rapporteur’s report, not a government response.",
  "source": "https://escriba.camara.leg.br/escriba-servicosweb/pdf/78723#page=90",
  "basis": "Reviewed primary source"
 },
 "BR-ECA-EMP15-20250820-ROSARIO": {
  "text": "Proposed that games with chat, voice or shared content default to interactions between users of the same age group and disable open communications for minors. The signed floor amendment text is about communication, despite the floor rapporteur describing it as an additional loot-box provision. The amendment was not adopted.",
  "source": "https://www.camara.leg.br/proposicoesWeb/prop_mostrarintegra?codteor=2982216&filename=EMP+15+%3D%3E+PL+2628%2F2022",
  "basis": "Reviewed primary source"
 },
 "BR-ECA-EMC37-20250414-BILYNSKYJ": {
  "text": "Proposed narrowing the loot-box definition to random virtual items acquired by payment in Brazilian legal currency. Argued that the Games Framework and Ministry of Justice age classification already regulate child protection, and distinguished ordinary in-game purchases from random monetisation. His proposal sought alignment, not abolition of child protection.",
  "source": "https://www.camara.leg.br/proposicoesWeb/prop_mostrarintegra?codteor=2886861&filename=EMC+37%2F2025+CCOM+%3D%3E+PL+2628%2F2022",
  "basis": "Reviewed primary source"
 },
 "BR-ECA-DEBATE-20250820-KICIS": {
  "text": "Explained opposition support after agreement on a regulator created by law, clearly defined prohibited content and technical notice requirements. Backed parental account linkage up to 16 and limiting removal requests to victims or representatives, prosecutors and recognised child-protection entities, arguing this would prevent abusive mass reporting.",
  "source": "https://escriba.camara.leg.br/escriba-servicosweb/pdf/78723#page=67",
  "basis": "Reviewed primary source"
 },
 "BR-ECA-DEBATE-20250820-CHICO": {
  "text": "Supported the bill as a first step in online child protection, emphasising parental supervision, reward boxes, profiling, prevention and mitigation of abuse, content removal and age-appropriate product design. Rejected the censorship characterisation, arguing that clear rules support responsible expression and access.",
  "source": "https://escriba.camara.leg.br/escriba-servicosweb/pdf/78723#page=68",
  "basis": "Reviewed primary source"
 },
 "BR-ECA-DEBATE-20250820-ORLANDO": {
  "text": "Welcomed overdue social media legislation grounded in children’s best interests. Called for safety to be fundamental to application design and for parental-control mechanisms connecting children’s accounts with parents or guardians. Said the bill was a first step and that wider digital platform regulation remained necessary.",
  "source": "https://escriba.camara.leg.br/escriba-servicosweb/pdf/78723#page=76",
  "basis": "Reviewed primary source"
 },
 "BR-ECA-GENERAL-20250820-EVARISTO": {
  "text": "Urged Parliament to approve the bill following public dialogue. Argued that weak accountability enables impunity and harms children’s mental health and relationships, and that rules should prioritise the lives and rights of children over financial incentives. Emphasised the shared responsibility of families, the state and platforms.",
  "source": "https://www.camara.leg.br/noticias/1191005-especialistas-pedem-aprovacao-de-projeto-sobre-protecao-de-criancas-em-ambiente-digital",
  "basis": "Official Chamber report of minister’s statement; transcript page identified but full direct retrieval failed"
 },
 "BR-RIC6243-20250919-MANDEL": {
  "text": "Requested information on government responses to exploitation of children online, including reporting and takedown procedures, enforcement data, resources, coordination, platform cooperation and monitoring. Asked for plans to improve rapid content removal and accountability, and sought disclosure of the actual supporting documents.",
  "source": "https://www.camara.leg.br/proposicoesWeb/prop_mostrarintegra?codteor=3003309&filename=RIC+6243%2F2025",
  "basis": "Reviewed primary source"
 },
 "BR-RIC6243-20251124-REPLY": {
  "text": "The acting minister formally transmitted technical replies from public security, digital rights and police units. The Digital Rights Secretariat cited child-screen guidance, a 45-measure prevention strategy, age verification, cybercrime reporting and age-classification consultation. Security units distinguished operational support from responsibility for formal platform agreements.",
  "source": "https://www.camara.leg.br/proposicoesWeb/prop_mostrarintegra?codteor=3051684&filename=Tramitacao-RIC+6243%2F2025",
  "basis": "Reviewed primary source"
 },
 "BR-RIC134-20260206-TONIETTO": {
  "text": "Asked the Justice Minister about risk studies, gaming-specific reporting protocols, delivery of a child-safety application, a reporting channel, parental guidance and ANPD supervision of platforms heavily used by minors. The Chamber docket records a reply received in May; the response substance was not yet reviewed.",
  "source": "https://www.camara.leg.br/proposicoesWeb/prop_mostrarintegra?codteor=3079579",
  "basis": "Reviewed primary source"
 },
 "BR-RIC1471-20260526-COSTA": {
  "text": "Asked the Justice Ministry about prevention and investigation of crimes in social media, interactive services and private communities, especially Discord. Requested details on platform moderation, reporting, evidence preservation, cooperation with authorities, removal procedures and whether legislative changes were needed to strengthen digital platform accountability.",
  "source": "https://www.camara.leg.br/proposicoesWeb/prop_mostrarintegra?codteor=3137252&filename=RIC+1471%2F2026",
  "basis": "Reviewed primary source"
 },
 "CA-SEN35-ONLINE-HARM-Q": {
  "text": "Asked why legislation to protect children online remained absent, and when mandatory age assurance and restrictions on harmful AI chatbots and dating applications would arrive. Pressed the Justice Minister to explain the content of forthcoming legislation, arguing that the urgency had increased with AI companions.",
  "source": "https://sencanada.ca/en/content/sen/chamber/451/debates/035db_2025-11-19-e#36",
  "basis": "Reviewed primary source"
 },
 "CA-SEN35-ONLINE-HARM-A": {
  "text": "Said a forthcoming criminal justice bill would address online exploitation and child luring. Confirmed ministers responsible for culture and AI were considering complementary platform regulation, and argued platforms should be regulated to protect children rather than profit from harm. Did not give an age-assurance commitment.",
  "source": "https://sencanada.ca/en/content/sen/chamber/451/debates/035db_2025-11-19-e#36",
  "basis": "Reviewed primary source"
 },
 "CA-SEN35-ATAULLAHJAN-CHATBOT": {
  "text": "Argued that persistent, personalised AI interactions and simulated empathy can harm vulnerable people while law lags behind technology. Called for rules requiring companies to test AI systems for risk, monitor and respond promptly to harms, expand research, and improve digital literacy for parents, teachers and young people.",
  "source": "https://sencanada.ca/en/content/sen/chamber/451/debates/035db_2025-11-19-e#10",
  "basis": "Reviewed primary source"
 },
 "CA-SEN49-MCPHEDRAN-AI-Q": {
  "text": "Asked government to make protection of young people from addictive AI applications and assistance for affected youth a priority in its AI strategy. Highlighted research on the addictive design of applications, including services marketed for mental-health support.",
  "source": "https://sencanada.ca/en/content/sen/chamber/451/debates/049db_2026-02-10-e#37",
  "basis": "Reviewed primary source"
 },
 "CA-SEN49-MCPHEDRAN-AI-A": {
  "text": "Said he could not speak on behalf of the government about the AI strategy. Undertook to convey the senator’s concerns to the responsible minister. He did not commit to a specific regulatory intervention, standard or timeline.",
  "source": "https://sencanada.ca/en/content/sen/chamber/451/debates/049db_2026-02-10-e#37",
  "basis": "Reviewed primary source"
 },
 "CA-SEN49-SIMONS-X-Q": {
  "text": "Cited provincial and local governments leaving X over inadequate content safeguards and non-consensual AI-generated imagery. Asked whether the federal government would stop using the service for official public communications and consider alternatives such as Mastodon or Bluesky.",
  "source": "https://sencanada.ca/en/content/sen/chamber/451/debates/049db_2026-02-10-e#35",
  "basis": "Reviewed primary source"
 },
 "CA-SEN49-SIMONS-X-A": {
  "text": "Said he had no information on a government decision about continuing to use X. Undertook to raise the issue with the government and return with information if a decision had been made. Did not announce a change in government communications policy.",
  "source": "https://sencanada.ca/en/content/sen/chamber/451/debates/049db_2026-02-10-e#35",
  "basis": "Reviewed primary source"
 },
 "CA-SEN57-HAY-AI-Q": {
  "text": "Asked the Government Representative about national AI regulation and the timeline for enhanced accountability following concerns around chatbot safeguards. Argued that social media companies should also be accountable for algorithmic design, and sought an update on coordinated Canadian safety action.",
  "source": "https://sencanada.ca/en/content/sen/chamber/451/debates/057db_2026-03-11-e#33",
  "basis": "Reviewed primary source"
 },
 "CA-SEN57-HAY-AI-A": {
  "text": "Said four ministers met OpenAI about safety and escalation, seeking direct RCMP contact and protocols directing distressed users to local support. Confirmed that legislation was among options being considered but declined to speculate on the timeline, pointing to the AI Minister’s upcoming Senate appearance.",
  "source": "https://sencanada.ca/en/content/sen/chamber/451/debates/057db_2026-03-11-e#33",
  "basis": "Reviewed primary source"
 },
 "CA-SEN57-BATTERS-TIKTOK-Q": {
  "text": "Questioned the decision to allow TikTok’s Canadian investment to proceed, raising concerns about data security and whether the earlier prohibition on TikTok on government devices still applied. Repeated that her specific device-ban question had not been answered.",
  "source": "https://sencanada.ca/en/content/sen/chamber/451/debates/057db_2026-03-11-e#35",
  "basis": "Reviewed primary source"
 },
 "CA-SEN57-BATTERS-TIKTOK-A": {
  "text": "Confirmed the national-security review permitted TikTok’s investment subject to new legally binding conditions designed to protect Canadian data and youth and support Canadian cultural content. Did not answer whether the government-device prohibition remained, despite the senator asking twice.",
  "source": "https://sencanada.ca/en/content/sen/chamber/451/debates/057db_2026-03-11-e#35",
  "basis": "Reviewed primary source"
 },
 "CA-SEN62-MUGGLI-AI-Q": {
  "text": "Asked the AI Minister what Canada was doing to protect vulnerable youth against manipulation through AI chatbots and whether professionals would have tools to assess such risks. Emphasised the difficulty of detecting harmful online behaviour before adverse outcomes.",
  "source": "https://sencanada.ca/Content/SEN/Chamber/451/debates/pdf/062db_2026-04-14-e.pdf#page=27",
  "basis": "Reviewed primary source"
 },
 "CA-SEN62-MUGGLI-AI-A": {
  "text": "Said AI safety underpins government policy, cited the AI Safety Institute and proposed deepfake criminalisation, and discussed stronger privacy rights including deletion of harmful synthetic imagery. Confirmed under-age social media restrictions and age assurance were under examination, including protecting data during verification; enforcement questions remained.",
  "source": "https://sencanada.ca/Content/SEN/Chamber/451/debates/pdf/062db_2026-04-14-e.pdf#page=27",
  "basis": "Reviewed primary source"
 },
 "CA-SEN62-CUZNER-BANS-Q": {
  "text": "Referred to Liberal convention resolutions proposing under-16 restrictions on both AI chatbots and social media. Asked what a pragmatic balance between platform safety, privacy and deepfake controls would entail for children, rather than assuming the party resolutions constituted government policy.",
  "source": "https://sencanada.ca/Content/SEN/Chamber/451/debates/pdf/062db_2026-04-14-e.pdf#page=32",
  "basis": "Reviewed primary source"
 },
 "CA-SEN62-CUZNER-BANS-A": {
  "text": "Confirmed government was examining AI chatbot and social media restrictions, transparency, age verification and enforcement. Warned that bans could harm isolated communities relying on online support. Explicitly raised whether chat-enabled video games would fall within scope and how restrictions might affect young people’s access to technology.",
  "source": "https://sencanada.ca/Content/SEN/Chamber/451/debates/pdf/062db_2026-04-14-e.pdf#page=32",
  "basis": "Reviewed primary source"
 },
 "CA-CHPC15-ALSOUD-GAMING": {
  "text": "Raised the role of game lobbies alongside social media in young people’s digital lives and noted that young users frequently bypass age checks. Asked witnesses about protections against exploitative use of minors’ images, labour and data, and explored whether app stores should bear some age-verification responsibilities.",
  "source": "https://www.ourcommons.ca/documentviewer/en/45-1/CHPC/meeting-15/evidence#13258426",
  "basis": "Reviewed primary source"
 },
 "CA-ETHI24-COOPER-CHATBOT": {
  "text": "Asked whether youth chatbot use required regulation, whether comparable Canadian usage data existed, and what harms young people might face from AI companions. The questioning explored evidence for regulatory action rather than announcing a particular legislative requirement; the response was from a non-government witness.",
  "source": "https://www.ourcommons.ca/documentviewer/en/45-1/ETHI/meeting-24/evidence#13314394",
  "basis": "Reviewed primary source"
 }
})
Object.assign(verifiedGovernmentLinks, {
 "BR-RIC6243-20251124-REPLY": [
  "BR-RIC6243-20250919-MANDEL"
 ],
 "CA-SEN35-ONLINE-HARM-A": [
  "CA-SEN35-ONLINE-HARM-Q"
 ],
 "CA-SEN49-MCPHEDRAN-AI-A": [
  "CA-SEN49-MCPHEDRAN-AI-Q"
 ],
 "CA-SEN49-SIMONS-X-A": [
  "CA-SEN49-SIMONS-X-Q"
 ],
 "CA-SEN57-HAY-AI-A": [
  "CA-SEN57-HAY-AI-Q"
 ],
 "CA-SEN57-BATTERS-TIKTOK-A": [
  "CA-SEN57-BATTERS-TIKTOK-Q"
 ],
 "CA-SEN62-MUGGLI-AI-A": [
  "CA-SEN62-MUGGLI-AI-Q"
 ],
 "CA-SEN62-CUZNER-BANS-A": [
  "CA-SEN62-CUZNER-BANS-Q"
 ]
})

// Second reviewed historical parliamentary tranche, responses linked only by actual records.
Object.assign(politics, {
 "SG-V6-20250923-LOOT-Q": {
  "text": "Yong asked whether Singapore would consider probability disclosure and parental consent requirements for video-game loot boxes, citing developments abroad and the need to protect youth from chance-based monetisation risks.",
  "source": "https://www.mha.gov.sg/media-room/newsroom/implementing-probability-disclosure-and-parental-consent-on-loot-boxes-in-video-games/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20250923-LOOT-A": {
  "text": "Shanmugam said MHA and the Gambling Regulatory Authority would review both proposals to reduce gambling-inducement risks associated with loot boxes. This was a commitment to review, not adoption of an odds disclosure or parental-consent obligation.",
  "source": "https://www.mha.gov.sg/media-room/newsroom/implementing-probability-disclosure-and-parental-consent-on-loot-boxes-in-video-games/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260113-47-Q": {
  "text": "Tan asked whether IMDA’s family online safety framework could help parents address blind boxes and online gacha mechanics, and how the government intended to educate the public and parents.",
  "source": "https://www.mddi.gov.sg/newsroom/mddi-s-response-to-pq-on-educating-parents-on--set--think--report--and-engage---support--framework-in-context-of-blind-box-or-gacha-mechanisms-available-online/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260113-47-A": {
  "text": "Teo said the framework applies to in-game purchases and online spending, backed by age-tailored resources, workshops and school guidance. The National Council on Problem Gambling provides parent and youth outreach on loot-box gambling inducement; no new purchase restriction was announced.",
  "source": "https://www.mddi.gov.sg/newsroom/mddi-s-response-to-pq-on-educating-parents-on--set--think--report--and-engage---support--framework-in-context-of-blind-box-or-gacha-mechanisms-available-online/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260113-67-Q": {
  "text": "Tan asked what redress consumers have for unfair and predatory blind-box or gacha practices and how the Ministry would educate them about their consumer rights.",
  "source": "https://sprs.parl.gov.sg/search/#/fullreport?sittingdate=13-01-2026",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260113-67-A": {
  "text": "Gan said blind box and gacha mechanisms are not themselves prohibited under fair-trading law, but misleading odds claims are unfair practices. Consumers can seek CASE mediation; serious cases may be referred to the competition and consumer regulator. Agencies conduct public education.",
  "source": "https://sprs.parl.gov.sg/search/#/fullreport?sittingdate=13-01-2026",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260212-ODDS-Q": {
  "text": "Tan proposed mandatory, standardised disclosure of odds and probability ranges for blind boxes or gacha products sold in Singapore. The question did not specify that the proposed measure would cover in-game purchases.",
  "source": "https://www.mha.gov.sg/media-room/newsroom/legislating-mandatory-disclosure-of-odds-and-probability-ranges-for-blind-box-or-gacha-products/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260212-ODDS-A": {
  "text": "Shanmugam said MHA and GRA were drafting conditions for offering blind boxes to mitigate gambling inducement. Mandatory standardised odds disclosure would be considered. Scope and enforceable requirements were not yet stated, and no video-game-specific duty was announced.",
  "source": "https://www.mha.gov.sg/media-room/newsroom/legislating-mandatory-disclosure-of-odds-and-probability-ranges-for-blind-box-or-gacha-products/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260302-BLIND-Q": {
  "text": "Hazlina sought specifics on upcoming blind-box regulation, including safeguards against compulsive spending by minors, enforcement against retailers and penalties for breaches. The question concerns blind-box sales rather than a confirmed in-game scope.",
  "source": "https://www.mha.gov.sg/media-room/newsroom/measures-penalties-and-enforcement-contained-in-upcoming-regulations-of-sale-of-blind-boxes/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260302-BLIND-A": {
  "text": "Shanmugam said details would be shared when ready around mid-2026. Initial measures would aim to mitigate excessive spending and gambling inducement; age limits and odds disclosure required further study. No specific penalty, age limit or game-platform duty was announced.",
  "source": "https://www.mha.gov.sg/media-room/newsroom/measures-penalties-and-enforcement-contained-in-upcoming-regulations-of-sale-of-blind-boxes/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260507-BLIND-Q": {
  "text": "Tiong asked whether proposed blind-box regulations would cover sealed trading card packs, what measures were being considered, and whether retailers, collectors and youth organisations had been consulted. This concerned physical trading card products.",
  "source": "https://www.mha.gov.sg/media-room/newsroom/principal-levers-in-proposed-blind-box-regulations/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260507-BLIND-A": {
  "text": "Shanmugam confirmed planned blind-box rules would cover trading card games and industry engagement was underway. He ruled out requiring retailers to open sealed packs and sell individual cards, saying safeguards must be proportionate to gambling inducement risk. He did not specify video-game scope.",
  "source": "https://www.mha.gov.sg/media-room/newsroom/principal-levers-in-proposed-blind-box-regulations/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260304-4-Q": {
  "text": "Giam asked about community services for gaming disorder among young adults, foreign playtime and identity-verification rules, and direct measures for responsible gaming product features beyond public education.",
  "source": "https://www.moh.gov.sg/newsroom/community-support-services-to-address-gaming-disorder-among-young-adults/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260304-4-A": {
  "text": "Koh cited addiction counselling and the app store safety code, including age assurance by March 2026. Government would monitor foreign playtime and identity verification approaches and study further video-game safeguards. Specific product design mandates were not announced.",
  "source": "https://www.moh.gov.sg/newsroom/community-support-services-to-address-gaming-disorder-among-young-adults/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260304-4-SUP-Q": {
  "text": "In a supplementary question, Giam sought stricter industry regulation: ethical game design, real-world currency pricing, cooldown periods and controls on gacha and pay-to-win mechanics while protecting skills-based esports. He also proposed technical workshops to explain how addictive algorithmic features work.",
  "source": "https://sprs.parl.gov.sg/search/#/fullreport?sittingdate=04-03-2026",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260304-4-SUP-A": {
  "text": "Koh referred design-specific regulation to MDDI and supported more consumer education and upstream age-appropriate safeguards. He emphasised balancing protection, adult autonomy, enforceability, evidence and unintended consequences. He did not endorse specific gacha, pay-to-win or currency measures.",
  "source": "https://sprs.parl.gov.sg/search/#/fullreport?sittingdate=04-03-2026",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20251014-12-Q": {
  "text": "Nair asked whether MOH tracks social media or gaming addiction among youth, what measures are available, and in a supplementary question how parents could seek support for children unwilling to undergo treatment.",
  "source": "https://sprs.parl.gov.sg/search/#/fullreport?sittingdate=14-10-2025",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20251014-12-A": {
  "text": "Koh said MOH did not track youth social-media or gaming addictions, but counselling and intervention programmes existed. It was reviewing medical evidence and community access. For parents, he recommended support resources and explained effective treatment requires voluntary engagement and trust.",
  "source": "https://sprs.parl.gov.sg/search/#/fullreport?sittingdate=14-10-2025",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260212-12-Q": {
  "text": "Yip asked how ministries coordinate problematic gaming policy across mental health, education, student welfare and youth development, and whether prevention has become a shared strategic priority.",
  "source": "https://sprs.parl.gov.sg/search/#/fullreport?sittingdate=12-02-2026",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260212-12-A": {
  "text": "Syed Harun outlined a cross-agency approach from Cyber Wellness lessons and school referrals, with parental consent where required, to community services and specialist addiction assessment. MOE, MSF and Health Promotion Board parenting resources support early prevention. No separate gaming-platform obligation was proposed.",
  "source": "https://sprs.parl.gov.sg/search/#/fullreport?sittingdate=12-02-2026",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260203-108-Q": {
  "text": "Lee asked whether digital-break workshops could be embedded in co-curricular activities and how the Ministry measures cyber-wellness effectiveness against rising algorithmic content delivery and social media or gaming addiction.",
  "source": "https://sprs.parl.gov.sg/search/#/fullreport?sittingdate=03-02-2026",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260203-108-A": {
  "text": "Lee cited cyber-wellness lessons teaching balanced gaming and social media use, screen-free programmes, and 2026 school-hours restrictions on smartphones and smartwatches. Internal reviews indicated relevant learning, but adolescent self-regulation develops over time, requiring continued school, family and community engagement.",
  "source": "https://sprs.parl.gov.sg/search/#/fullreport?sittingdate=03-02-2026",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260909-35-Q": {
  "text": "Yip asked why high-risk AI companions and mental-health chatbots accessed directly online or without accounts have no equivalent point-of-access age assurance, and whether common minor-safe defaults and crisis escalation standards would cover every access channel.",
  "source": "https://www.mddi.gov.sg/newsroom/mddi-response-to-pq-on-extending-age-assurance-measures--minor-safe-defaults-and-crisis-escalation-standards-for-high-risk-ai-companion-and-mental-health-chatbots-across-access-channels/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260909-35-A": {
  "text": "Teo outlined app store age assurance, content review and IMDA’s powers to disable egregious content. Because chatbot services may be accessed directly through websites, MDDI is studying further safeguards across access modes. She did not announce uniform crisis protocols or mandatory safe defaults.",
  "source": "https://www.mddi.gov.sg/newsroom/mddi-response-to-pq-on-extending-age-assurance-measures--minor-safe-defaults-and-crisis-escalation-standards-for-high-risk-ai-companion-and-mental-health-chatbots-across-access-channels/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260909-36-Q": {
  "text": "Ong sought age-specific evidence on young gamers’ interactions with strangers, subsequent off-platform contact and the prevalence, nature and severity of harms.",
  "source": "https://www.mddi.gov.sg/newsroom/mddi-response-to-pq-on-assessment-of-interactions-with-strangers-subsequent-off-platform-contact-and-associated-harms-to-youths-by-age-from-online-gaming-platforms/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260909-36-A": {
  "text": "Teo reported 14% of surveyed 10–18-year-olds communicated with strangers outside gaming; 17% of 13–18-year-olds experienced in-game bullying. Online Safety Commission redress is available for specified harms, and MDDI is monitoring games while studying further child protections.",
  "source": "https://www.mddi.gov.sg/newsroom/mddi-response-to-pq-on-assessment-of-interactions-with-strangers-subsequent-off-platform-contact-and-associated-harms-to-youths-by-age-from-online-gaming-platforms/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260707-35-Q": {
  "text": "Chen asked whether designated app stores met their March 2026 age assurance deadline, how non-compliant stores would be penalised, and when equivalent requirements would extend to designated social media services.",
  "source": "https://www.mddi.gov.sg/newsroom/mddi-s-response-to-pq-on-app-stores--compliance-with-age-assurance-measures-and-enforcement-actions-against-non-compliant-stores/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260707-35-A": {
  "text": "Teo confirmed all five designated app stores had fully implemented age assurance from April to prevent under-18 access to inappropriate apps. Engagement with designated social media services was underway, and the government would update further safeguards when ready. No penalties were specified.",
  "source": "https://www.mddi.gov.sg/newsroom/mddi-s-response-to-pq-on-app-stores--compliance-with-age-assurance-measures-and-enforcement-actions-against-non-compliant-stores/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260805-35-Q": {
  "text": "He asked what social platforms must do to retain minors’ access, who will assess compliance, when restrictions might take effect and whether design features such as autoplay, direct messaging and infinite scroll would be covered.",
  "source": "https://www.mddi.gov.sg/newsroom/mddi-s-response-to-pq-on-establishing-frameworks-for-under-18-social-media-access-and-design-feature-safeguards/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260805-35-A": {
  "text": "Teo said Singapore was studying a tiered approach excluding under-13s and requiring age-appropriate content, interactions and features for users aged 13–18. Non-compliant services could lose access to older minors; public and provider consultations continued. No implementation date or mandated feature list was announced.",
  "source": "https://www.mddi.gov.sg/newsroom/mddi-s-response-to-pq-on-establishing-frameworks-for-under-18-social-media-access-and-design-feature-safeguards/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260203-21-Q": {
  "text": "Lee asked which safeguards IMDA required from Grok to protect children and other vulnerable users, how their effectiveness is assessed before and during deployment, and whether interim limits on exposure or scale would be imposed.",
  "source": "https://www.mddi.gov.sg/newsroom/mddi-s-response-to-pq-on-safeguards-to-prevent-harm-to-vulnerable-users-of-gen-ai-chatbot-app/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260203-21-A": {
  "text": "Teo said IMDA was engaging X after harmful generated imagery and noted global mitigations. Existing online safety codes require moderation, reporting and annual transparency, while planned statutory redress would address specified harms. Government would monitor and engage X; no interim exposure limit was announced.",
  "source": "https://www.mddi.gov.sg/newsroom/mddi-s-response-to-pq-on-safeguards-to-prevent-harm-to-vulnerable-users-of-gen-ai-chatbot-app/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20261006-32-Q": {
  "text": "Lam asked whether age assurance providers would be prohibited from retaining identity data longer than necessary, using it for advertising and profiling or transferring it to unrelated third parties.",
  "source": "https://www.mddi.gov.sg/newsroom/mddi-response-to-pq-on-prohibitions-on-misuse-of-identity-data-collected-by-social-media-age-assurance-providers-for-advertising-profiling-and-third-party-transfers/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20261006-32-A": {
  "text": "Teo said identity data should no longer be retained when no longer needed for age assurance or legal or business purposes. Further use or disclosure for advertising, profiling or unrelated purposes must meet PDPA consent and notification rules, rather than a blanket prohibition.",
  "source": "https://www.mddi.gov.sg/newsroom/mddi-response-to-pq-on-prohibitions-on-misuse-of-identity-data-collected-by-social-media-age-assurance-providers-for-advertising-profiling-and-third-party-transfers/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260113-11-Q": {
  "text": "Nair asked whether the government had completed its review of Australia’s under-16 social media prohibition and whether Singapore would consider similar legislation.",
  "source": "https://www.mddi.gov.sg/newsroom/mddi-s-response-to-pq-on-review-of-australia-s-social-media-minimum-age-regulations/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260113-11-A": {
  "text": "Mahzam said Singapore was assessing effectiveness and engaging Australia, implementing designated app-store age assurance and consulting designated social media services. She stressed verification can be circumvented and parents need support; no Australian-style blanket prohibition was committed to at that point.",
  "source": "https://www.mddi.gov.sg/newsroom/mddi-s-response-to-pq-on-review-of-australia-s-social-media-minimum-age-regulations/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20251014-116-Q": {
  "text": "Tan requested an update on Singapore’s study of whether mandatory social-media access age limits effectively protect children.",
  "source": "https://www.mddi.gov.sg/newsroom/mddi-s-response-to-pq-on-update-on-study-on-effectiveness-of-mandating-age-limits-for-social-media-access/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20251014-116-A": {
  "text": "Teo noted age verification, estimation and inference can all be circumvented. Designated app stores were expected to ascertain under-18 status by 31 March 2026; engagement with designated social-media services would follow. The government would supplement age assurance with support for parents.",
  "source": "https://www.mddi.gov.sg/newsroom/mddi-s-response-to-pq-on-update-on-study-on-effectiveness-of-mandating-age-limits-for-social-media-access/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20250205-20-Q": {
  "text": "Supaat asked whether regulators could review behind-the-scenes algorithms used to push content to users and whether such powers might be added to upcoming regulatory strengthening measures.",
  "source": "https://www.mddi.gov.sg/newsroom/pq-on-powers-to-review-content-algorithms-of-social-media-companies/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20250205-20-A": {
  "text": "Teo described Singapore’s outcome-based approach. Designated services must provide safety tools, restrict child exposure to detrimental content and submit annual accountability reports without mandated implementation methods. The government was monitoring emerging overseas algorithm-transparency requirements and would consider whether additional regulation was needed.",
  "source": "https://www.mddi.gov.sg/newsroom/pq-on-powers-to-review-content-algorithms-of-social-media-companies/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20251105-97-Q": {
  "text": "Chua asked whether the government would ban access or issue takedowns for content promoting self-harm or suicide across social media, online messaging services and online games.",
  "source": "https://www.mddi.gov.sg/newsroom/mddi-s-response-on-pq-on-takedown-of-self-harm-and-suicidal-content-on-social-media-channels/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20251105-97-A": {
  "text": "Teo said IMDA may direct social media services and app stores to disable access to content advocating or instructing self-harm, including gaming apps and open groups. Designated services must offer accessible reporting tools for harmful private messages; blocking/reporting remain available.",
  "source": "https://www.mddi.gov.sg/newsroom/mddi-s-response-on-pq-on-takedown-of-self-harm-and-suicidal-content-on-social-media-channels/",
  "basis": "Primary-source review · official parliamentary record"
 },
 "MY-V6-20261124-AI-1-Q": {
  "text": "Kurniawan asked for a firm government response to children becoming emotionally dependent on AI companions, including whether the forthcoming AI Governance Bill would impose developer liability and mandatory crisis protocols when systems detect self-harm or other exploitation.",
  "source": "https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2026-11-24",
  "basis": "Primary-source review · official parliamentary record"
 },
 "MY-V6-20261124-AI-1-A": {
  "text": "Gobind said the proposed bill would assign developer/deployer duties by control and introduce AI incident reporting. Risk evidence could inform mandatory crisis-response protocols for high-risk AI. Existing ONSA and child protection laws and proposed AI Safety Institute would complement the approach; no specific duty was enacted.",
  "source": "https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2026-11-24",
  "basis": "Primary-source review · official parliamentary record"
 },
 "MY-V6-20261124-AI-2-Q": {
  "text": "In a supplementary question, Kurniawan asked how the forthcoming AI bill could enforce age verification and access restrictions on international platforms such as ChatGPT and Gemini if providers failed to comply with Malaysian safety protocols.",
  "source": "https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2026-11-24",
  "basis": "Primary-source review · official parliamentary record"
 },
 "MY-V6-20261124-AI-2-A": {
  "text": "Gobind said responsibility might be shared between developers creating harmful content and deployers distributing it. MCMC retains investigative and restriction powers under existing legislation; incident analysis could support standards and legislative strengthening. He did not commit to specific chatbot age verification or access restrictions.",
  "source": "https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2026-11-24",
  "basis": "Primary-source review · official parliamentary record"
 },
 "MY-V6-20261123-GAMES-Q": {
  "text": "Afnan supported under-16 social media verification but questioned where identity data goes, and urged equivalent restrictions for games with chat and live voice conversations. He also asked about non-compliance, enforcement and the speed of child protection responses.",
  "source": "https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2026-11-23",
  "basis": "Primary-source review · official parliamentary record"
 },
 "MY-V6-20261123-GAMES-A": {
  "text": "Teo described the MCMC/CMCF gaming risk study and 9 September–24 October gaming sub-code consultation, including operators, app stores, developers and safety experts. Future regulation would depend on evidence, risks, industry evolution and existing safeguards. No equivalent gaming restrictions were yet adopted.",
  "source": "https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2026-11-23",
  "basis": "Primary-source review · official parliamentary record"
 },
 "MY-V6-20260128-GAMES-Q": {
  "text": "Shaharizukirnain asked the communications ministry for an update on proposed age verification for online games, and whether existing social accounts belonging to under-16 users would be removed after incoming age restrictions.",
  "source": "https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2026-01-28",
  "basis": "Primary-source review · official parliamentary record"
 },
 "MY-V6-20260128-GAMES-A": {
  "text": "Teo said initial ONSA focus was social platforms exceeding eight million users, with gaming considered after evaluating effectiveness. She described possible MyDigital ID or identity-document methods to establish age 16, emphasising age confirmation rather than collecting the account holder’s name or identity.",
  "source": "https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2026-01-28",
  "basis": "Primary-source review · official parliamentary record"
 },
 "MY-V6-20251110-ESPORTS-Q": {
  "text": "Jalaluddin asked how policy would develop rapidly growing esports into an economic activity rather than youth entertainment alone. The answer also responded to recent gaming safety concerns.",
  "source": "https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2025-11-10",
  "basis": "Primary-source review · official parliamentary record"
 },
 "MY-V6-20251110-ESPORTS-A": {
  "text": "Yeoh said esports was a high-performance sport and a 2026–2030 strategy was being developed. She differentiated other online games and reported meeting Roblox on 28 October, where it pledged AI and human moderation, data-sharing cooperation and compliance with Malaysian rules.",
  "source": "https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2025-11-10",
  "basis": "Primary-source review · official parliamentary record"
 },
 "MY-V6-20251110-ESPORTS-SUP-Q": {
  "text": "In a supplementary question Jalaluddin asked about esports jobs and economic opportunity, guidelines for children amid safety concerns involving online games, and whether competitive gaming should be actively promoted among primary and secondary students.",
  "source": "https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2025-11-10",
  "basis": "Primary-source review · official parliamentary record"
 },
 "MY-V6-20251110-ESPORTS-SUP-A": {
  "text": "Yeoh said ministries would take a conservative approach to school esports because of device dependency. Education officials were drafting guidance: external tournaments recognised for school activity marks from 2026 would require approved game titles evaluated with health psychology expertise. Elite athlete and industry support continue.",
  "source": "https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2025-11-10",
  "basis": "Primary-source review · official parliamentary record"
 },
 "MY-V6-20251124-CHATBOT-Q": {
  "text": "Roy asked what the Ministry was doing to ensure people use AI platforms rationally rather than being unduly influenced by chatbot-generated advice and recommendations.",
  "source": "https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2025-11-24",
  "basis": "Primary-source review · official parliamentary record"
 },
 "MY-V6-20251124-CHATBOT-A": {
  "text": "Gobind highlighted cyber risk awareness programmes, national cyber ethics materials for schools, public campaigns and CyberSecurity Malaysia’s ongoing monitoring of emerging risks. He said users need to understand technology’s risks; no new chatbot-specific safety or liability rules were announced.",
  "source": "https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2025-11-24",
  "basis": "Primary-source review · official parliamentary record"
 },
 "MY-V6-20251124-AI-GOV-Q": {
  "text": "Ahmad Fadhli argued voluntary AI ethics guidelines were insufficient and asked whether legislation would include mandatory watermarking, algorithm audits or timed deepfake takedowns. He requested a concrete timeline for the government’s study and legislation.",
  "source": "https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2025-11-24",
  "basis": "Primary-source review · official parliamentary record"
 },
 "MY-V6-20251124-AI-GOV-A": {
  "text": "Gobind outlined four levels of intervention: issues needing no law, standards, regulation, and legislation. Institutional oversight and enforcement would also be considered. He hoped to present a framework in June 2026 after industry input; no specific watermarking or audit requirement was committed to.",
  "source": "https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2025-11-24",
  "basis": "Primary-source review · official parliamentary record"
 },
 "MY-V6-20251202-YEO": {
  "text": "Yeo presented committee findings identifying low MCMC monitoring capacity, platform non-compliance and inadequate support for children’s mental health. She urged greater monitoring budgets and technical expertise, funding for addiction intervention and parent education including practical controls. These were committee recommendations, not government commitments.",
  "source": "https://hansard.parlimen.gov.my/hansard/dewan-rakyat/2025-12-02",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260506-9-SUP-Q": {
  "text": "Nair cited a US verdict concerning harmful social platform design and asked for stronger action, potentially a ban on youth access rather than relying on engagement with platforms and parental guidance.",
  "source": "https://sprs.parl.gov.sg/search/#/fullreport?sittingdate=06-05-2026",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20260506-9-SUP-A": {
  "text": "Mahzam said the verdict contributed to evidence of harm. She favoured an outcomes-driven approach calibrated by age and targeted at specific harmful design features, arguing this was more durable and demanding than a blanket prohibition, which might not resolve the underlying harm.",
  "source": "https://sprs.parl.gov.sg/search/#/fullreport?sittingdate=06-05-2026",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20251105-TEO-OSA": {
  "text": "In the second reading, Teo said app store age assurance was not enough on its own. She explained that similar requirements should extend to social media and government would explore better protections on online games, where children and young people spend significant time.",
  "source": "https://sprs.parl.gov.sg/search/#/fullreport?sittingdate=05-11-2025",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20251105-JAAFAR-OSA": {
  "text": "Jaafar warned that generative AI can itself create harmful content, potentially putting children and vulnerable users at risk. She suggested considering content-generating intermediaries under online safety law, with moderation, age assurance, transparency obligations and model training, data governance or safety-plan disclosures.",
  "source": "https://sprs.parl.gov.sg/search/#/fullreport?sittingdate=05-11-2025",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SG-V6-20251105-CHEN-OSA": {
  "text": "Chen urged extending age assurance and privacy-by-design to gaming, messaging and other youth services, including limits on unsolicited messages, profile viewing and location sharing. She also called for age assurance and safety features in generative AI and chatbots, recognising children’s trust in these technologies.",
  "source": "https://sprs.parl.gov.sg/search/#/fullreport?sittingdate=05-11-2025",
  "basis": "Primary-source review · official parliamentary record"
 },
 "MY-V6-DN-20251209-6-Q": {
  "text": "Senator Norhasmimi asked what measures monitor people attempting to exploit minors through social media and online games, noting the channels can be used to approach children.",
  "source": "https://hansard.parlimen.gov.my/hansard/dewan-negara/2025-12-09",
  "basis": "Primary-source review · official parliamentary record"
 },
 "MY-V6-DN-20251209-6-A": {
  "text": "Teo distinguished police criminal enforcement from MCMC harmful-content oversight. Although gaming services were not a licensed category, illegal game content could still face takedown, investigation or blocking under existing law. Government would study gaming protections with stakeholders and finalise ONSA child safety codes.",
  "source": "https://hansard.parlimen.gov.my/hansard/dewan-negara/2025-12-09",
  "basis": "Primary-source review · official parliamentary record"
 },
 "MY-V6-DN-20251209-6-SUP-Q": {
  "text": "Senator Abdul Halim raised Roblox and adult game users while urging tighter child safeguards. He asked what immediate action could prevent children making unsupervised purchases on YouTube or Google without parents’ knowledge.",
  "source": "https://hansard.parlimen.gov.my/hansard/dewan-negara/2025-12-09",
  "basis": "Primary-source review · official parliamentary record"
 },
 "MY-V6-DN-20251209-6-SUP-A": {
  "text": "Teo cited Cabinet’s announced study of age and identity verification, including restricting under-16s’ harmful social-media exposure, and expanded safe-internet campaigns teaching parental controls. She did not announce transaction-specific limits or mandatory parental consent for gaming purchases.",
  "source": "https://hansard.parlimen.gov.my/hansard/dewan-negara/2025-12-09",
  "basis": "Primary-source review · official parliamentary record"
 },
 "MY-V6-DN-20251202-WAN": {
  "text": "Senator Wan Martina called for reassessing online game regulation after a reported child safety incident. She proposed a cross-ministry Child Digital Safety Council to assess platform risks, coordinate child-friendly app safety standards, promote family cyber-awareness and develop a national child digital safety index.",
  "source": "https://hansard.parlimen.gov.my/hansard/dewan-negara/2025-12-02",
  "basis": "Primary-source review · official parliamentary record"
 },
 "MY-V6-DN-20251203-ROSNI": {
  "text": "Senator Rosni linked bullying concerns to aggression and harmful behaviour in some gaming environments. Rather than relying on foreign platforms, she proposed local ethical game development, creative IP grants, public-industry partnerships and culturally grounded safe digital platforms for children.",
  "source": "https://hansard.parlimen.gov.my/hansard/dewan-negara/2025-12-03",
  "basis": "Primary-source review · official parliamentary record"
 },
 "MY-V6-DN-20251210-FAHMI": {
  "text": "Responding by name to Wan Martina and Rosni, Fahmi cited MCMC takedown powers for unlawful game content despite no gaming-service licensing category, stakeholder engagement and cross-ministry safety work. ONSA’s safety committee would advise on child protections and platform risk reduction, rather than a new dedicated council.",
  "source": "https://hansard.parlimen.gov.my/hansard/dewan-negara/2025-12-10",
  "basis": "Primary-source review · official parliamentary record"
 },
 "VN-NA-AI-20251127-BINH": {
  "text": "Called risk classification fundamental to the bill but warned broad high-risk categories lacked quantitative criteria. Requested focus on systems materially affecting rights, privacy, health, finance or public safety; flexible updating with specialist input, clarity on sensitive and children’s data, and data-impact assessment for high-risk AI.",
  "source": "https://mst.gov.vn/quan-ly-ai-theo-muc-do-rui-ro-ton-trong-quyen-rieng-tu-va-lay-con-nguoi-lam-trung-tam-197251206121912094.htm",
  "basis": "Reviewed primary source"
 },
 "VN-NA-AI-20251127-HUNG": {
  "text": "Supported provider risk self-classification before marketing, with automated confirmation within 15 days for complete applications. Sought ethical-social impact assessments starting at high-risk system design, mandatory filing with market-entry documents, existing risk controls and logs, and safeguards against misuse of systemic-risk general-purpose AI.",
  "source": "https://mst.gov.vn/quan-ly-ai-theo-muc-do-rui-ro-ton-trong-quyen-rieng-tu-va-lay-con-nguoi-lam-trung-tam-197251206121912094.htm",
  "basis": "Reviewed primary source"
 },
 "VN-NA-AI-20251127-NGA": {
  "text": "Supported dedicated AI legislation to address safety, security, ethical and legal concerns while preserving innovation and competitiveness. Favoured a flexible risk-based regime centred on human interests, privacy and compatibility with international standards, so protective requirements do not obstruct beneficial technological development.",
  "source": "https://mst.gov.vn/quan-ly-ai-theo-muc-do-rui-ro-ton-trong-quyen-rieng-tu-va-lay-con-nguoi-lam-trung-tam-197251206121912094.htm",
  "basis": "Reviewed primary source"
 },
 "VN-NA-AI-20251127-NGHIA": {
  "text": "Argued AI rules should balance innovation, investment and national competitiveness with risk prevention and user protection. Requested comparative review of draft provisions and their feasibility, and incentives for Vietnamese-developed AI, especially procurement using public funds. Did not suggest a separate companion-specific prohibition.",
  "source": "https://mst.gov.vn/quan-ly-ai-theo-muc-do-rui-ro-ton-trong-quyen-rieng-tu-va-lay-con-nguoi-lam-trung-tam-197251206121912094.htm",
  "basis": "Reviewed primary source"
 },
 "VN-NA-AI-20251127-MINISTER": {
  "text": "Responding collectively, the minister defended prompt AI legislation and output-focused risk management through assessment, independent testing, safety standards, post-market checks and sanctions. Emphasised human decision authority, disclosure of AI interaction, liability for damage and clear developer, provider, deployer and user responsibilities. No individual answer or child-specific commitment identified.",
  "source": "https://mst.gov.vn/quan-ly-ai-theo-muc-do-rui-ro-ton-trong-quyen-rieng-tu-va-lay-con-nguoi-lam-trung-tam-197251206121912094.htm",
  "basis": "Reviewed primary source"
 },
 "VN-NA-AI-20251121-LUYEN": {
  "text": "Warned that proposed AI risk tiers did not adequately address children forming emotional attachments to AI or following its advice before sufficient maturity. Asked drafters to examine age restrictions, citing foreign approaches, and questioned whether the separate framework was premature. No specific minimum age or enacted restriction proposed.",
  "source": "https://mst.gov.vn/du-thao-luat-tri-tue-nhan-tao-rui-ro-dao-duc-ai-va-bai-toan-can-bang-quan-ly-phat-trien-197251123212103302.htm",
  "basis": "Reviewed primary source"
 },
 "VN-NA-AI-20251121-HAIANH": {
  "text": "Supported a separate article setting prohibited AI practices. Proposed banning AI-driven information manipulation, distortions of public policy, synthetic sensitive images of children causing psychological harm, and use of models with uncontrolled training-data sources. These were amendments suggested in debate, not the enacted law.",
  "source": "https://quochoi.vn/vanphongquochoi/cocautochuc/Pages/trang-chu.aspx?ItemID=97070",
  "basis": "Reviewed primary source"
 },
 "VN-NA-AI-20251121-MAIHOA": {
  "text": "Called for more thorough AI impact assessments addressing gender and children. Warned that rapid uptake without careful limits could affect independent reasoning, culture and ethics among young people. Advocated clear statutory restrictions for vulnerable groups, particularly children, without specifying an age threshold or companion-specific legal obligation.",
  "source": "https://quochoi.vn/vanphongquochoi/cocautochuc/Pages/trang-chu.aspx?ItemID=97070",
  "basis": "Reviewed primary source"
 },
 "VN-NA-AI-20251121-SUU": {
  "text": "Criticised the draft national AI ethics framework as too general, without effective oversight, assessment or sanctions. Proposed public publication, a national ethics authority, binding compliance for high-risk developers or operators, clear legal consequences and civil-society participation. Also requested defined national infrastructure and training responsibilities.",
  "source": "https://mst.gov.vn/tri-tue-nhan-tao-phai-hoat-dong-trong-gioi-han-phap-luat-va-khung-dao-duc-197251125153739719.htm",
  "basis": "Reviewed primary source"
 },
 "VN-NA-AI-20251121-NGHIA": {
  "text": "Requested consistency with science and innovation law, clearer technical terms and defined national AI committee responsibilities. Noted the draft lacked explicit forbidden practices, which he considered essential to protect human rights and competition. Asked for a clearer legal foundation alongside innovation policies.",
  "source": "https://mst.gov.vn/tri-tue-nhan-tao-phai-hoat-dong-trong-gioi-han-phap-luat-va-khung-dao-duc-197251125153739719.htm",
  "basis": "Reviewed primary source"
 },
 "VN-NA-AI-20251121-AN": {
  "text": "Considered four risk tiers complex and burdensome for emerging AI businesses. Proposed two risk groups tied to outcomes and economic effects, clearer data and intellectual-property rules, and a shared regulatory framework rather than impractical military/civilian distinctions. Questioned whether separate national institutions and funds were necessary.",
  "source": "https://mst.gov.vn/tri-tue-nhan-tao-phai-hoat-dong-trong-gioi-han-phap-luat-va-khung-dao-duc-197251125153739719.htm",
  "basis": "Reviewed primary source"
 },
 "VN-NA-AI-20251121-THONG": {
  "text": "Argued final decisions remain a human responsibility even when AI supplies information. Asked the draft to delineate which acts carry criminal versus administrative responsibility and distinguish obligations of developers, providers and users. Supported an ethics framework with clearer legal consequences rather than undifferentiated sanctions.",
  "source": "https://mst.gov.vn/tri-tue-nhan-tao-phai-hoat-dong-trong-gioi-han-phap-luat-va-khung-dao-duc-197251125153739719.htm",
  "basis": "Reviewed primary source"
 },
 "VN-NA-CULTURE-20260420-KIEN": {
  "text": "In discussion of cultural-development policy, proposed distinguishing tax incentives for high-technology cultural products. Said only educational games or those promoting Vietnamese cultural values should receive relief, warning blanket benefits for purely entertainment or foreign-cultural games waste public resources. This is a proposed incentive criterion, not a new tax law.",
  "source": "https://bvhttdl.gov.vn/chuyen-manh-tu-bao-ton-tinh-sang-bao-ton-song-dua-di-san-vao-dong-chay-cua-kinh-te-sang-tao-va-du-lich.htm",
  "basis": "Reviewed primary source"
 },
 "VN-NA-CULTURE-20261029-LAM": {
  "text": "Supported the proposed Cultural Industry Development Law; singled out video games and digital-content products as industries with meaningful market and intellectual-property value. Asked drafters to define cultural industry carefully, so support and incentives foster creativity, competitiveness and cultural value. No specific gaming safety or monetisation restriction proposed.",
  "source": "https://bvhttdl.gov.vn/lam-sau-sac-hon-noi-ham-ban-chat-cua-cong-nghiep-van-hoa-20260228171220789.htm",
  "basis": "Reviewed primary source"
 },
 "VN-NA-CULTURE-20261110-HOANGANH": {
  "text": "Proposed government choose three or four cultural industry priorities every five years, beginning with games and digital content alongside film and music. Sought stronger IP enforcement, fast blocking of repeat-infringing domains, cutting advertising/payment flows to infringement sites and financing Vietnamese creative products against demonstrated spending and results.",
  "source": "https://congthuong.vn/moi-nguoi-dan-moi-cong-dong-deu-co-the-la-chu-the-trong-cong-nghiep-van-hoa-480561.html",
  "basis": "Reviewed primary source"
 },
 "VN-NA-CHILD-20261030-HUY": {
  "text": "Argued families alone cannot protect children when platforms fail to prevent inappropriate stranger contact or remove harmful content. Welcomed the 2026–2030 online-child-protection programme but requested stronger statutory platform liability, proactive prevention and removal, complaint handling, regulator coordination and resources while preserving children’s beneficial digital access.",
  "source": "https://quochoi.vn/vanphongquochoi/cocautochuc/Pages/trang-chu.aspx?ItemID=102606",
  "basis": "Reviewed primary source"
 },
 "VN-NA-CHILD-20261109-HANG": {
  "text": "During Children’s Law and health-related amendments debate, sought a national inter-agency coordination mechanism led by the Health Ministry with a clearly defined Public Security Ministry role in protecting children online and child-friendly justice. Warned overlapping or missing responsibilities could undermine protection and sought continuity of care.",
  "source": "https://quochoi.vn/pho-chu-tich/Pages/pct-nguyen-thi-thanh.aspx?ItemID=102787",
  "basis": "Reviewed primary source"
 },
 "VN-NA-CHILD-20261109-HOA": {
  "text": "Asked the Government during Children’s Law amendments debate to study prohibiting smartphone use by children aged 16 and younger. Cited harms and possible international precedents. This was an individual legislative suggestion for study, not an enacted age restriction on social media, online games, or AI companions.",
  "source": "https://quochoi.vn/pho-chu-tich/Pages/pct-nguyen-thi-thanh.aspx?ItemID=102787",
  "basis": "Reviewed primary source"
 },
 "PH-HOUSE-SAFE-HERNANDEZ": {
  "text": "At the South Cotabato LegisHear briefing, said he and Speaker Dy sought stronger safeguards for children accessing social media. Described legislative study of other countries’ age-based approaches. Consolidated proposal included local registration for social and gaming providers; the report does not attribute specific registration wording to Hernandez personally.",
  "source": "https://congress.gov.ph/index.php/media/press-releases/10173",
  "basis": "Reviewed primary source"
 },
 "PH-HOUSE-SAFE-ROMULO": {
  "text": "As technical working group chair, explained differentiated safeguards for children facing risks at different ages. The reported consolidated bill would prohibit under-13 social accounts and restrict harmful or addictive features for ages 13–17; it would also require social and online gaming providers to register locally. Proposed framework, not law.",
  "source": "https://congress.gov.ph/index.php/media/press-releases/10173",
  "basis": "Reviewed primary source"
 },
 "PH-HOUSE-SAFE-ROMULO-FUNDING": {
  "text": "Sought appropriations committee support for the budget of a proposed DICT office responsible for setting child safety standards. Presented efficient, effective implementation and enforcement as a major legislative concern. The panel approved funding provisions for the substitute social and gaming safety bill, not final enactment.",
  "source": "https://www.congress.gov.ph/index.php/media/press-releases/10274",
  "basis": "Reviewed primary source"
 },
 "PH-HOUSE-SAFE-VELOSO": {
  "text": "Argued parents alone cannot guarantee online child safety. Sought adequate funding for a system compelling digital services to use age-appropriate protections, strengthen privacy and reduce bullying and harassment. Her position concerns a proposed system, not an assertion that new enforceable standards had already been enacted.",
  "source": "https://www.congress.gov.ph/index.php/media/press-releases/10274",
  "basis": "Reviewed primary source"
 },
 "PH-HOUSE-SAFE-DY": {
  "text": "Speaking at the League of Municipalities conference, Dy stressed that child protection must extend to digital spaces. The official House report links his position to the substitute child-safety bill and need for effective implementation. This was a Speaker’s policy statement, not a ministerial response or final regulatory action.",
  "source": "https://www.congress.gov.ph/index.php/media/press-releases/10274",
  "basis": "Reviewed primary source"
 },
 "PH-AQUINO-SBN2299-20260630": {
  "text": "Introduced Senate Bill 2299 proposing a minimum age of 15 for social-media access, with obligations on covered platforms to use reasonable age assurance while respecting privacy and fundamental rights. Cited excessive engagement design, harmful content and youth wellbeing. The explanatory note supports the proposal, not enacted law.",
  "source": "https://senate.gov.ph/legacy/lis_bills/5019746059%21.pdf#page=1",
  "basis": "Reviewed primary source"
 },
 "PH-HONTIVEROS-SRN67-20250812": {
  "text": "Filed Senate Resolution 67 requesting investigation into AI-generated sexual abuse material targeting women and children. Argued existing online harassment and exploitation laws did not expressly address evolving AI-enabled harms and victims needed accessible protections and remedies. Pending committee referral recorded 13 August 2025; no enacted new prohibition.",
  "source": "https://legacy.senate.gov.ph/lisdata/4768043700%21.pdf#page=1",
  "basis": "Reviewed primary source"
 },
 "PH-CWC-TAPALES-20260604": {
  "text": "Described collaboration with social-media and gaming services to make age-specific child safeguards automatic rather than dependent on families navigating optional settings. Asked platforms to design protection into native architecture and encouraged parental digital literacy. No specific enacted standard or named enforcement action was reported.",
  "source": "https://www.pna.gov.ph/articles/1276610",
  "basis": "Reviewed primary source"
 },
 "PH-MARCOS-GAMES-20260704": {
  "text": "In a Canada-time interview, President Marcos said experts should assess potential effects of violent games on minors and supported prohibiting particular games or categories if evidence established harmful desensitisation. Called for further study on youth accountability and mental health. This was policy direction, not an independently verified game ban.",
  "source": "https://pia.gov.ph/news/pbbm-vows-to-ban-violent-online-games-says-thorough-study-needed-on-minors-criminal-liability-issue/",
  "basis": "Reviewed primary source"
 },
 "PH-ANGARA-GAMES-20260720": {
  "text": "Supported stricter regulation and, if warranted by expert recommendations, prohibition of extremely violent online games to strengthen learner safety. Named a game meriting scrutiny, but did not announce a provider sanction or new statutory ban. Emphasised child protection from harmful content and school/family support.",
  "source": "https://pia.gov.ph/news/angara-backs-tighter-rules-on-violent-online-games-to-strengthen-school-safety/",
  "basis": "Reviewed primary source"
 },
 "PH-REMULLA-SOCIAL-20260919": {
  "text": "Said DILG would seek discussions with DICT and Congress about limiting children’s social-media access, citing Australia as a precedent. Called for community, school and parental cooperation and access to appropriate mental healthcare. These were proposed policy directions, without a specified national minimum age or final law.",
  "source": "https://www.pna.gov.ph/articles/1284408",
  "basis": "Reviewed primary source"
 },
 "PH-CICC-PARAISO-20260820": {
  "text": "Told a Senate child-protection committee hearing that members of gaming communities had reported harmful activity to authorities, and described CICC referral of information to law-enforcement partners. Suggested strengthening reporting incentives and cooperation. No individual legislator’s question, specific provider violation or new binding duty was identified.",
  "source": "https://www.pna.gov.ph/index.php/articles/1282298",
  "basis": "Reviewed primary source"
 },
 "VN-ABEI-DO-20250312": {
  "text": "Reported cross-border social-media content removal activity, required account authentication and electronic complaint-handling tools under Decree 147, and planned to review administrative sanction provisions. Cited an aggregate removal rate; no named provider case or final penalty was established.",
  "source": "https://bvhttdl.gov.vn/bo-truong-nguyen-van-hung-lam-viec-voi-cuc-phat-thanh-truyen-hinh-va-thong-tin-dien-tu-20250312151014738.htm",
  "basis": "Reviewed primary source"
 },
 "VN-ABEI-DO-20251229": {
  "text": "Asked agencies and businesses to review and update electronic-information procedures under Decree 147 and share information to prevent violations. Official training account highlighted decentralised G1–G4 game licensing and management and clarified social-platform procedures. This was implementation guidance, not a new enforceable obligation or provider enforcement action.",
  "source": "https://bvhttdl.gov.vn/nang-cao-nhan-thuc-trach-nhiem-tuan-thu-phap-luat-trong-linh-vuc-thong-tin-dien-tu-20251229133311481.htm",
  "basis": "Reviewed primary source"
 },
 "VN-ABEI-HUYEN-20260605": {
  "text": "At a game-policy roundtable, described movement from regulation focused on gameplay problems toward flexible recognition of gaming as a digital-content and cultural industry. Reported ministry projects on creative industries and national branding. Supported games as a strategic cultural product; no specific new safety, spending or licensing obligation announced.",
  "source": "https://game.gov.vn/tin-tuc/game-viet-duoc-dinh-vi-mui-nhon-kinh-te-so-khi-dinh-kien-nhuong-cho-cho-chien-luoc-quoc-gia-cefv",
  "basis": "Reviewed primary source"
 },
 "MX-SEN-IEPS-20251028-MARTIN": {
  "text": "Questioned creating a new tax on violent video games in the 2026 fiscal package, arguing that additional levies and expanded fiscal surveillance burden families and digital service users rather than improve growth. Opposed the fiscal proposals.",
  "source": "https://www.pan.senado.gob.mx/2025/10/senador-juan-antonio-martin-del-campo-para-hablar-en-contra-de-la-miscelanea-fiscal-para-el-ano-2026/",
  "basis": "Speaker-published parliamentary group intervention; full chamber transcript unavailable"
 },
 "MX-SEN-IEPS-20251028-MURGUIA": {
  "text": "Opposed the 8% tax on games categorised as violent, extreme or adult. Argued excise taxes disproportionately affect lower-income consumers and questioned their stated health objective without mechanisms guaranteeing revenue reaches healthcare. Favoured prevention, educational programmes and more effective public spending instead.",
  "source": "https://www.pan.senado.gob.mx/2025/10/senadora-guadalupe-murguia-gutierrez-para-hablar-en-contra-de-la-miscelanea-fiscal-2026/",
  "basis": "Speaker-published parliamentary group intervention; full chamber transcript unavailable"
 },
 "MX-SEN-IEPS-20251028-ESQUIVEL": {
  "text": "Opposed the fiscal package, including the levy on violent video games. Argued the government had not demonstrated that taxation would ameliorate insecurity or guarantee health expenditure, and that child protection required effective security, education and health services rather than using their welfare as a revenue rationale.",
  "source": "https://www.pan.senado.gob.mx/2025/10/senadora-laura-esquivel-torres-para-hablar-en-contra-de-la-miscelanea-fiscal-para-el-ano-2026/",
  "basis": "Speaker-published parliamentary group intervention; full chamber transcript unavailable"
 },
 "MX-SEN-IEPS-20251028-SANCHEZ": {
  "text": "Criticised the proposed 8% IEPS on violent video games, questioning whether taxing game content would reduce real-world violence. Opposed it as part of broader increases in taxation on digital sales and household consumption, and argued that public security policy should address actual crime.",
  "source": "https://www.pan.senado.gob.mx/2025/10/senador-gustavo-sanchez-vasquez-en-las-comisiones-unidas-de-hacienda-y-credito-publico/",
  "basis": "Speaker-published parliamentary group intervention; full chamber transcript unavailable"
 },
 "MX-SEN-IEPS-20251028-COLOSIO": {
  "text": "Opposed the violent-game IEPS, arguing the tax could discourage investment and technological development without reducing crime or recruitment of children. Questioned the evidence for a causal relationship between game use and real-world violence, and advocated supporting Mexico’s domestic games industry.",
  "source": "https://sil.gobernacion.gob.mx/Calendario_Sesiones/MxM.php?CveSesion=4958562&Fecha=2025-10-28&Sesion=2&strTipoSesion1=Sesi%EF%BF%BDn+Ordinaria",
  "basis": "Official SIL indexed session/document text; direct source returned HTTP 503; not a complete transcript"
 },
 "MX-SEN-IEPS-20251028-MICHER": {
  "text": "Challenged the claim that violent-game consumption was unrelated to harm. Defended the 8% tax on violent games and referred to studies associating such content with aggressive behaviour. Her remarks represent a senator’s stated rationale, not verified scientific causation or a government response.",
  "source": "https://sil.gobernacion.gob.mx/Calendario_Sesiones/MxM.php?CveSesion=4958562&Fecha=2025-10-28&Sesion=2&strTipoSesion1=Sesi%EF%BF%BDn+Ordinaria",
  "basis": "Official SIL indexed session/document text; direct source returned HTTP 503; not a complete transcript"
 },
 "MX-SEN-IEPS-20251028-CAMINO": {
  "text": "Supported the fiscal package and said the gaming levy targeted violent content rather than all games. Recognised that games affect users differently but argued violent games can produce anxiety and that taxation would discourage consumption of that content.",
  "source": "https://sil.gobernacion.gob.mx/Calendario_Sesiones/MxM.php?CveSesion=4958562&Fecha=2025-10-28&Sesion=2&strTipoSesion1=Sesi%EF%BF%BDn+Ordinaria",
  "basis": "Official SIL indexed session/document text; direct source returned HTTP 503; not a complete transcript"
 },
 "MX-SEN-IEPS-20251028-SAUCEDO": {
  "text": "Supported higher IEPS on violent video games to discourage consumption and argued that youth mental health and preventing normalisation of violence warranted action. These were the senator’s policy claims, not an independently confirmed causal link between games and crime.",
  "source": "https://sil.gobernacion.gob.mx/Calendario_Sesiones/MxM.php?CveSesion=4958562&Fecha=2025-10-28&Sesion=2&strTipoSesion1=Sesi%EF%BF%BDn+Ordinaria",
  "basis": "Official SIL indexed session/document text; direct source returned HTTP 503; not a complete transcript"
 },
 "MX-SEN-IEPS-20251028-CORONA": {
  "text": "Clarified during the IEPS debate that the increased game tax would apply only to video games with violent content. Emphasised that games without such content would not be affected. This was the senator’s description during debate, before the eventual fiscal credit eliminated the practical levy.",
  "source": "https://sil.gobernacion.gob.mx/Calendario_Sesiones/MxM.php?CveSesion=4958562&Fecha=2025-10-28&Sesion=2&strTipoSesion1=Sesi%EF%BF%BDn+Ordinaria",
  "basis": "Official SIL indexed session/document text; direct source returned HTTP 503; not a complete transcript"
 },
 "MX-PRES-IEPS-20251223-SHEINBAUM": {
  "text": "Said the violent-game tax would not be collected, citing difficulty distinguishing violent content and deciding who would classify it. Acknowledged it remained in legislation despite requesting removal. Preferred youth education and anti-addiction campaigns; the subsequent 100% conditional fiscal credit was published separately, not statutory repeal.",
  "source": "https://www.gob.mx/presidencia/articulos/version-estenografica-conferencia-de-prensa-de-la-presidenta-claudia-sheinbaum-pardo-del-23-de-diciembre-de-2025",
  "basis": "Official Presidency full stenographic press-conference transcript; not a parliamentary response"
 },
 "MX-IEPS-20260114-REYES": {
  "text": "Co-sponsored with Senator Colosio an initiative to repeal the 8% tax on qualifying physical video games and amend the 2026 revenue estimate. Argued a conditional fiscal credit did not remove the legal tax. The proposal was referred to the finance committee, not enacted.",
  "source": "https://sil.gobernacion.gob.mx/Archivos/Documentos/2026/01/asun_5004273_20260113_1767898335.pdf",
  "basis": "Official SIL indexed session/document text; direct source returned HTTP 503; not a complete transcript"
 },
 "MX-SEN-SOCIAL-20250218-DORANTES": {
  "text": "Co-proposed prohibiting social media access below age 14, parental consent for teenagers, age verification, parental controls, maximum privacy settings, platform risk prevention and penalties. Said the proposal would protect children from online risks while retaining technology’s benefits.",
  "source": "https://www.pan.senado.gob.mx/2025/02/senador-agustin-dorantes-lambarri-reforma-a-la-ley-general-de-los-derechos-de-ninas-ninos-y-adolescentes/",
  "basis": "Speaker-published parliamentary group intervention; full chamber transcript unavailable"
 },
 "MX-SEN-SOCIAL-20250218-MURGUIA": {
  "text": "Co-sponsored a federal bill with Dorantes to prevent registration by children under 14 and require parental permission for teenagers aged 14–17. Additionally proposed restricting digital telephone use during school classes, stressing children’s rights rather than partisan affiliation.",
  "source": "https://www.pan.senado.gob.mx/2025/02/senadora-guadalupe-murguia-gutierrez-presenta-iniciativa-que-reforma-la-ley-general-de-los-derechos-de-ninas-ninos-y-adolescentes/",
  "basis": "Speaker-published parliamentary group intervention; full chamber transcript unavailable"
 },
 "MX-SEN-SOCIAL-20260218-DORANTES": {
  "text": "Presented a child-rights amendment explicitly rejecting a blanket social media prohibition. Proposed parental consent under 16, privacy by default, data minimisation, age-appropriate filters, removal procedures and platform penalties. This differed materially from his February 2025 proposal prohibiting access below 14.",
  "source": "https://www.pan.senado.gob.mx/2026/02/presenta-agustin-dorantes-iniciativa-a-fin-de-fortalecer-marco-de-proteccion-de-redes-sociales-para-ninas-ninos-y-adolescentes/",
  "basis": "Speaker-published parliamentary group intervention; full chamber transcript unavailable"
 },
 "MX-SEN-SOCIAL-20260414-ESQUIVEL": {
  "text": "At the Senate youth forum, said her initiative would prohibit social media use by under-16s. Urged discussion of social media regulation alongside youth safety policy, acknowledging benefits of social networks while emphasising the need to protect younger users. This was a public legislative position, not enacted law.",
  "source": "https://www.pan.senado.gob.mx/2026/04/senadora-laura-esquivel-torres-en-el-foro-juventudes-al-senado-realizado-en-el-auditorio-octavio-paz/",
  "basis": "Speaker-published parliamentary group intervention; full chamber transcript unavailable"
 },
 "MX-CD-DIGITAL-20260428-FERNANDEZ": {
  "text": "Presented a federal bill for child protection in digital environments, proposing under-13 social media restrictions, consent for ages 13–15, protective defaults, risk mitigation, AI operator duties and a national reporting system. Related versions and December referral appear in SIL; version identity requires further reconciliation.",
  "source": "https://sil.gobernacion.gob.mx/ModulosSIL/index.php?CveSesion=5080742&Fecha=2026-04-28&Sesion=1&strTipoSesion1=%3Cb%3ESesi%EF%BF%BDn+Ordinaria+de+la+C%EF%BF%BDmara+de+Diputados%3C%2Fb%3E",
  "basis": "Official SIL indexed session/document text; direct source returned HTTP 503; not a complete transcript"
 },
 "MX-CD-20260601-SAIDEN": {
  "text": "Asked the public security ministry to strengthen prevention and responses to child risks in online games, particularly virtual kidnapping and digital extortion. Proposed education, agency coordination and more effective platform reporting, verification, parental controls and timely detection. A direct ministerial reply was not retrieved.",
  "source": "https://sil.gobernacion.gob.mx/Archivos/Documentos/2026/06/asun_5099695_20260601_1780421128.pdf",
  "basis": "Official SIL indexed session/document text; direct source returned HTTP 503; not a complete transcript"
 },
 "MX-PRES-20260728-SOCIAL": {
  "text": "In response to press questions, said no legislation or restrictions had yet been drafted. Called for public consultation including children, parents, experts and Congress, emphasising corporate responsibility for addictive algorithmic design and infinite scrolling as well as parental guidance. Left the eventual extent of regulation open.",
  "source": "https://www.gob.mx/presidencia/articulos/version-estenografica-conferencia-de-prensa-de-la-presidenta-claudia-sheinbaum-pardo-del-28-de-julio-de-2026",
  "basis": "Official Presidency full stenographic press-conference transcript; not a parliamentary response"
 },
 "MX-PRES-20260817-SOCIAL": {
  "text": "Discussed a phased national conversation following expert evidence: school device use first, then excessive use, unsolicited harmful content, unwanted adult contact and regulation of infinite scrolling. Framed the aim as safe platform access through informed families and broader social agreement, not an immediate unilateral government decision.",
  "source": "https://www.gob.mx/presidencia/articulos/version-estenografica-conferencia-de-prensa-de-la-presidenta-claudia-sheinbaum-pardo-del-17-de-agosto-de-2026",
  "basis": "Official Presidency full stenographic press-conference transcript; not a parliamentary response"
 },
 "MX-PRES-20261009-ALCALDE": {
  "text": "Presented a forthcoming decree requiring platforms to prevent minors’ exposure to specified harmful content, remove offending accounts or content promptly, classify by age, offer parental supervision and reporting tools, set protective defaults, and establish permanent investigative contacts. Further regulatory discussions would follow.",
  "source": "https://www.gob.mx/presidencia/articulos/version-estenografica-conferencia-de-prensa-de-la-presidenta-claudia-sheinbaum-pardo-del-09-de-octubre-de-2026",
  "basis": "Official Presidency full stenographic press-conference transcript; not a parliamentary response"
 },
 "MX-PRES-20261014-ALCALDE": {
  "text": "Reported discussions with Meta, Microsoft, Apple, TikTok, Google, X and Huawei, including agreement for platforms to document and report implementation within 30 days. Confirmed the decree covered everyone under 18 and characterised it as mandatory but non-punitive, with a possible further regulatory process.",
  "source": "https://www.gob.mx/presidencia/articulos/version-estenografica-conferencia-de-prensa-de-la-presidenta-claudia-sheinbaum-pardo-del-14-de-octubre-de-2026",
  "basis": "Official Presidency full stenographic press-conference transcript; not a parliamentary response"
 },
 "MX-PRES-20261014-SHEINBAUM": {
  "text": "Said platforms agreed to develop required protections and sought a month for implementation; the digital agency would monitor compliance. In press answers she warned noncompliance could trigger subsequent legislation with specific sanctions and said platforms already have age-detection mechanisms. The decree itself was not punitive.",
  "source": "https://www.gob.mx/presidencia/articulos/version-estenografica-conferencia-de-prensa-de-la-presidenta-claudia-sheinbaum-pardo-del-14-de-octubre-de-2026",
  "basis": "Official Presidency full stenographic press-conference transcript; not a parliamentary response"
 },
 "ID-DPR-20250807-RIZAL-ROBLOX": {
  "text": "Called on Komdigi to tighten game oversight, act proactively against harmful age-inappropriate content, and block or sanction developers and distributors that violate rules. Emphasised parental digital literacy and extended the request to all digital platforms. His comments were to Parliamentaria, not a committee question.",
  "source": "https://emedia.dpr.go.id/news/2025/08/08/roblox-disorot-syamsu-rizal-komdigi-harus-tindak-tegas-gim-mengandung-kekerasan",
  "basis": "Official DPR Parliamentaria named statement/report; not full hearing transcript"
 },
 "ID-DPR-20251114-JUNICO-PLATFORMS": {
  "text": "Argued oversight should cover all digital platforms rather than games alone. Called for a registration and age-control system with consequences for platform noncompliance, and cited Australian age-restriction policy as a possible model. Opposed relying solely on automated filters or public exhortation.",
  "source": "https://jdih.dpr.go.id/berita/detail/id/60949/t/javascript%3B",
  "basis": "Official DPR indexed release; direct delivery blocked, not full transcript"
 },
 "ID-DPR-20260109-AMELIA-AI": {
  "text": "Called for stronger provider and AI-service standards after reports of non-consensual synthetic intimate imagery. Urged prevention by design, transparent auditable moderation, effective reporting, rapid removal and preventing reuploads; asked authorities to combine administrative and criminal enforcement with clear accountability, indicators and deadlines.",
  "source": "https://emedia.dpr.go.id/news/2026/01/12/amelia-anggraini-minta-pemerintah-cegah-penyalahgunaan-ai-untuk-konten-pornografi",
  "basis": "Official DPR Parliamentaria named statement/report; not full hearing transcript"
 },
 "ID-DPR-20260113-ANDINA-AI": {
  "text": "Welcomed Grok’s temporary restriction as a child-safety, data-protection and digital-sovereignty measure. Said every provider must follow Indonesian law, existing legal gaps needed strengthening, and she would seek Komdigi’s explanation of next steps at a hearing. Both official reports describe the same interview.",
  "source": "https://emedia.dpr.go.id/news/2026/01/19/platform-ai-wajib-tunduk-terhadap-regulasi-nasional",
  "basis": "Official DPR Parliamentaria named statement/report; not full hearing transcript"
 },
 "ID-KOMDIGI-20260110-MEUTYA-GROK": {
  "text": "Announced temporary access restriction of Grok to protect women, children and users from non-consensual synthetic intimate imagery. Requested clarification from X and cited Article 9 of Private Electronic System Operator Regulation 5/2020 as the authority. This was an actual platform-level administrative measure, not an individual case.",
  "source": "https://portal.komdigi.go.id/kanal-publik/berita-kini/pernyataan-resmi-menteri-komunikasi-dan-digital-ri",
  "basis": "Official government release retrieved through indexed publisher text; direct source blocked"
 },
 "ID-KOMDIGI-20260227-MEUTYA-DARA": {
  "text": "At the DARA launch, argued games can support creativity and that Indonesia should continue backing the games industry while protecting children from addiction. Promoted prevention and response assistance complementary to the Indonesian Game Rating System, including assessment, family guidance and counselling access.",
  "source": "https://bpsdm.komdigi.go.id/berita-dara-perkuat-peran-keluarga-dalam-ekosistem-gim-yang-sehat-19-2346",
  "basis": "Official Komdigi BPSDM report of named minister, directly retrieved"
 },
 "ID-KOMDIGI-20260306-MEUTYA-TUNAS": {
  "text": "Announced that under-16s would no longer be allowed accounts on high-risk platforms under Regulation 9/2026. Identified a phased start on 28 March covering eight services including Roblox and major social media platforms; stressed government and provider responsibility rather than parents alone.",
  "source": "https://www.setneg.go.id/baca/index/lindungi_anak_di_ranah_digital_kemkomdigi_terbitkan_aturan_teknis_pp_tunas",
  "basis": "Official State Secretariat government release; direct retrieval successful"
 },
 "ID-DPR-20260316-FIKRI-TUNAS": {
  "text": "Supported PP TUNAS implementation and urged schools to integrate digital safety and counselling into teaching. Called for training educators, strengthening school counselling on digital conflict and cyberbullying, and helping students become responsible content creators rather than passive consumers of engagement algorithms.",
  "source": "https://emedia.dpr.go.id/news/2026/03/31/sekolah-perlu-sinkronkan-aturan-pembatasan-medsos-anak-demi-tangkis-algoritma-berbahaya",
  "basis": "Official DPR Parliamentaria named statement/report; not full hearing transcript"
 },
 "ID-KOMDIGI-20260414-MEUTYA-ROBLOX": {
  "text": "Reported initial implementation steps by Roblox, including settings and new safety features, but declined to accept its proposal as demonstrating compliance with PP TUNAS. Called on providers to show concrete, measurable implementation rather than relying on global changes alone. A later commitment was received on 30 April.",
  "source": "https://infopublik.id/kategori/siaran-pers/965849/index.html",
  "basis": "Official government release retrieved through indexed publisher text; direct source blocked"
 },
 "ID-ROBLOX-TUNAS-20260430": {
  "text": "Hafid acknowledged Roblox’s compliance commitment following negotiations on game-specific characteristics. The ministry reported age verification, chat restrictions for unverified users, age-based catalogue and parental screen-time tools. The State Secretariat confirmed concrete reporting expectations; this commitment was not a fine, blanket game ban or complete certification.",
  "source": "https://www.setneg.go.id/baca/index/perlindungan_anak_di_ruang_digital_kepatuhan_platform_terhadap_pp_tunas_meningkat_signifikan",
  "basis": "Official State Secretariat government release; direct retrieval successful"
 },
 "ID-KOMDIGI-20260922-MEUTYA-ROBLOX": {
  "text": "Met Roblox leadership and acknowledged age estimation, child communication restrictions and the introduction of Roblox Kids and Select. Asked for more accurate age assurance, stronger under-16 protection, limits on contact with strangers, preventing off-platform migration and earlier detection of risky conduct.",
  "source": "https://infopublik.id/kategori/siaran-pers/990392/siaran-pers-menkomdigi-tegaskan-aturan-indonesia-kepada-ceo-roblox",
  "basis": "Official government release retrieved through indexed publisher text; direct source blocked"
 },
 "ID-DPR-20261201-SARIFAH-BULLYING": {
  "text": "Proposed aligning child-protection, juvenile justice and electronic information laws to address online bullying. Called on Komdigi to ensure platforms do not permit harmful content targeting children or the distribution of humiliating recordings. Emphasised coordinated prevention through families, schools and government.",
  "source": "https://emedia.dpr.go.id/news/2026/12/02/selaraskan-dengan-uu-ite-penyebaran-konten-perundungan-diusulkan-masuk-pemberatan-pidana",
  "basis": "Official DPR Parliamentaria named statement/report; not full hearing transcript"
 },
 "ID-DPR-20260525-JUNICO-AI": {
  "text": "At the Digital Space working group’s public hearing with experts, worried that AI regulation could be obsolete before implementation. Called for all parliamentary factions to participate in adaptive AI governance, including dedicated committee work on AI conduct or an AI Act. A government reply was not part of this report.",
  "source": "https://emedia.dpr.go.id/news/2026/05/26/potensi-usangnya-regulasi-dibandingkan-kecepatan-perkembangan-ai",
  "basis": "Official DPR Parliamentaria named statement/report; not full hearing transcript"
 },
 "EU-V6-000032-Q1": {
  "text": "Griset asked how much of the EU games market is supplied by European studios, whether EU funding could require studios to remain in Europe, and whether the Commission would create a European generative-AI training database for games. She argued foreign acquisitions and weak support threaten European competitiveness.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp/E-10-2025-000032/E-10-2025-000032_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-000032-A": {
  "text": "Virkkunen said comparable market data were limited, outlined funding eligibility and permissible national state aid for cultural or educational games, and recognised AI’s value to game development. A dedicated European training database for games was not then planned.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp_Asw/E-10-2025-000032-ASW/E-10-2025-000032-ASW-FF_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-001010-Q1": {
  "text": "Lexmann proposed privacy-preserving device or app-store age verification, with age signals shared with apps to avoid repetitive checks. She asked whether the Commission would support such approaches and whether gateway providers should face distinct recognition of risk under the DSA minor-protection guidelines.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp/E-10-2025-001010/E-10-2025-001010_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-001010-A": {
  "text": "Virkkunen confirmed the EU digital identity wallet and interim harmonised age-verification work. App stores and separately in-scope apps must implement proportionate minor protections under DSA Article 28; age verification depends on service risk. The response did not announce a universal device-level mandate.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp_Asw/E-10-2025-001010-ASW/E-10-2025-001010-ASW-FF_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-003581-Q1": {
  "text": "Bocheński raised consumer losses when publishers shut down online servers for purchased games and highlighted preservation of digital cultural heritage. He asked whether current licensing terms are compatible with EU consumer law and whether legislation could permit private servers after official support ends.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp/E-10-2025-003581/E-10-2025-003581_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-003581-A": {
  "text": "McGrath said EU consumer law sets no universal supply duration but requires compliance with contractual terms and reasonable expectations. Early discontinuation may constitute nonconformity, with possible termination and partial refund. Game licences are not necessarily perpetual; the answer did not commit to a private-server mandate.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp_Asw/E-10-2025-003581-ASW/E-10-2025-003581-ASW_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-003793-Q1": {
  "text": "Griset questioned whether stronger consumer regulation, including the proposed Digital Fairness Act, would undermine European games developers and investment. She urged a balance between minor protection and competitiveness and asked whether the Commission would favour self-regulation and investment support.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp/E-10-2025-003793/E-10-2025-003793_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-003793-A": {
  "text": "McGrath emphasised games-sector funding, a planned EU video-games strategy and stakeholder consultation on in-game currencies. The DFA impact assessment would examine unfair commercial practices, prioritise protection of minors and simplification, and avoid duplicating existing digital law. No final game-specific duties were announced.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp_Asw/E-10-2025-003793-ASW/E-10-2025-003793-ASW_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-004826-Q1": {
  "text": "Co-signed a question on whether ChatGPT’s search audience warranted DSA designation, interim safeguards and assessment of integrated conversational functions. The authors warned that limiting designation to search alone could leave emotional dependency, child access and other conversational risks outside effective oversight.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp/E-10-2025-004826/E-10-2025-004826_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-004826-Q2": {
  "text": "Co-signed a question on whether ChatGPT’s search audience warranted DSA designation, interim safeguards and assessment of integrated conversational functions. The authors warned that limiting designation to search alone could leave emotional dependency, child access and other conversational risks outside effective oversight.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp/E-10-2025-004826/E-10-2025-004826_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-004826-Q3": {
  "text": "Co-signed a question on whether ChatGPT’s search audience warranted DSA designation, interim safeguards and assessment of integrated conversational functions. The authors warned that limiting designation to search alone could leave emotional dependency, child access and other conversational risks outside effective oversight.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp/E-10-2025-004826/E-10-2025-004826_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-004826-Q4": {
  "text": "Co-signed a question on whether ChatGPT’s search audience warranted DSA designation, interim safeguards and assessment of integrated conversational functions. The authors warned that limiting designation to search alone could leave emotional dependency, child access and other conversational risks outside effective oversight.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp/E-10-2025-004826/E-10-2025-004826_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-004826-Q5": {
  "text": "Co-signed a question on whether ChatGPT’s search audience warranted DSA designation, interim safeguards and assessment of integrated conversational functions. The authors warned that limiting designation to search alone could leave emotional dependency, child access and other conversational risks outside effective oversight.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp/E-10-2025-004826/E-10-2025-004826_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-004826-A": {
  "text": "Virkkunen explained the DSA designation assessment and then-expected first-quarter 2026 timing, without prejudging the outcome. Due-diligence duties applied in the interim; integrated intermediary functions require qualitative assessment and relevant obligations. Designation would not displace the AI Act or Digital Markets Act.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp_Asw/E-10-2025-004826-ASW/E-10-2025-004826-ASW_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-004987-Q1": {
  "text": "Salla asked how the Digital Fairness Act could maintain strong consumer protection without disproportionate costs for smaller European game studios. She proposed considering sector-specific EU co-regulation within a horizontal framework and better enforcement of existing rules before introducing new obligations.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp/E-10-2025-004987/E-10-2025-004987_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-004987-A": {
  "text": "McGrath said the DFA assessment would consider co-regulation and specific minor-protection measures. Enforcement under DSA Article 28 and consumer law remained a priority; the Commission sought complementary, simpler and more harmonised rules, and was exploring further initiatives for the games sector.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp_Asw/E-10-2025-004987-ASW/E-10-2025-004987-ASW_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-004963-Q1": {
  "text": "Griset argued game virtual currencies bought with real money can manipulate minors and burden families. She asked why the EU should not prohibit harmful and addictive virtual currencies outright rather than rely on industry self-regulation or additional rules.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp/E-10-2025-004963/E-10-2025-004963_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-004963-A": {
  "text": "Virkkunen cited DSA guidance on misleading economic techniques, the Article 25 prohibition on manipulative interfaces, and other consumer rules where games are not online platforms. The planned DFA was exploring problematic features across games, social media and commerce. No blanket virtual-currency ban was announced.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp_Asw/E-10-2025-004963-ASW/E-10-2025-004963-ASW_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-001715-Q1": {
  "text": "Mandl cited a youth survey favouring a higher social-media minimum age and inconsistent checks. He asked the Commission to assess both potential benefits, including mental health and addiction prevention, and disadvantages, including restricted international contacts, creativity, innovation and circumvention.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp/E-10-2025-001715/E-10-2025-001715_de.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-001715-A": {
  "text": "Virkkunen noted most current age-13 limits were platform-set and that DSA proceedings against major social services were examining addiction and youth harms. Minor-protection guidelines and wider child-safety initiatives were under development; the reply did not announce a common new age threshold.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp_Asw/E-10-2025-001715-ASW/E-10-2025-001715-ASW_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-000564-Q1": {
  "text": "Sommen highlighted harmful recommendation systems and mental-health risks affecting young people and other vulnerable groups. She asked whether the Digital Fairness Act would address vulnerabilities and when the Commission expected a proposal.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp/E-10-2025-000564/E-10-2025-000564_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-000564-A": {
  "text": "McGrath pointed to mental-health, equality and cyberbullying initiatives, DSA proportionate safeguards for platforms accessible to minors and systemic-risk duties for designated services. The Commission recognised online consumer vulnerability and would examine further protection through the planned Digital Fairness Act.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp_Asw/E-10-2025-000564-ASW/E-10-2025-000564-ASW-FF_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-004506-Q1": {
  "text": "Co-signed a question about targeted advertising of unauthorised online gambling on social platforms, including possible exposure of minors. The authors asked whether such advertising breached the DSA, what corrective steps could be taken, and whether fines or controls were warranted.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp/E-10-2025-004506/E-10-2025-004506_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-004506-Q2": {
  "text": "Co-signed a question about targeted advertising of unauthorised online gambling on social platforms, including possible exposure of minors. The authors asked whether such advertising breached the DSA, what corrective steps could be taken, and whether fines or controls were warranted.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp/E-10-2025-004506/E-10-2025-004506_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-004506-A": {
  "text": "Virkkunen cited hosting-service notice-and-action duties, advertising transparency and large-platform advertising repositories. She noted preliminary findings on Meta’s reporting mechanisms and an ongoing investigation. The reply did not rule that every reported advertisement violated the DSA or announce a new penalty.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp_Asw/E-10-2025-004506-ASW/E-10-2025-004506-ASW_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-001454-Q1": {
  "text": "Sommen asked for progress and expected completion dates in DSA investigations into major platforms’ recommender systems, child harms and electoral manipulation. She also sought clarification on procedural and legal obstacles to enforcement.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp/E-10-2025-001454/E-10-2025-001454_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-001454-A": {
  "text": "Virkkunen said formal proceedings, information requests, retention orders, regulatory dialogue and expert engagement were being pursued as priorities. She declined to disclose confidential findings before decisions, citing due process and legal and technical complexity; no investigation completion timetable was given.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp_Asw/E-10-2025-001454-ASW/E-10-2025-001454-ASW-FF_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-002140-Q1": {
  "text": "Cifrová Ostrihoňová asked how the EU age-verification app would be coordinated with Member States and Parliament, and why the initial design focused on proof of being over 18 rather than enabling age-appropriate safeguards for younger users.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp/E-10-2025-002140/E-10-2025-002140_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-002140-A": {
  "text": "Virkkunen said a privacy-preserving harmonised app was being developed with Member States. Initially it would prove adulthood for restricted services such as gambling or adult content, with other thresholds technically possible and envisaged. Member States could customise the white-label implementation.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp_Asw/E-10-2025-002140-ASW/E-10-2025-002140-ASW-FF_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-003843-Q1": {
  "text": "Jouvet raised discriminatory outputs from Grok and argued that integrated AI functions should be assessed under DSA systemic-risk duties. He asked what progress the Commission had made in investigating X and what action it would take following a referral from the French regulator.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp/E-10-2025-003843/E-10-2025-003843_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-003843-A": {
  "text": "Virkkunen distinguished X’s December transparency fine from ongoing illegal-content and manipulation investigations. She confirmed that integrated generative-AI features of designated services require risk assessment and effective mitigation, and that Grok incidents were being closely monitored. This was not a separate final Grok infringement decision.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp_Asw/E-10-2025-003843-ASW/E-10-2025-003843-ASW_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-002018-Q1": {
  "text": "Pietikäinen asked why the Commission had not mandated AI-based detection of newly created child sexual abuse material on social platforms, particularly where end-to-end encryption was not an obstacle. She sought stronger proactive detection beyond voluntary arrangements.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp/E-10-2025-002018/E-10-2025-002018_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-002018-A": {
  "text": "Brunner said the proposed child sexual abuse regulation would require risk assessment and mitigation, with proportionate detection orders from judicial or independent authorities where prevention was insufficient. The proposal was technology-neutral and would allow compliant AI tools; it did not mandate one specific detection technology.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp_Asw/E-10-2025-002018-ASW/E-10-2025-002018-ASW-FF_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-004287-Q1": {
  "text": "Jouvet questioned the substitution of automated chatbots for human complaint-handling, including among video-game companies. Citing DSA Articles 12 and 20, he asked whether platforms had been found in breach and what steps would ensure effective human-contact and complaint safeguards.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp/E-10-2025-004287/E-10-2025-004287_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-004287-A": {
  "text": "Virkkunen said the DSA applies only where services meet relevant intermediary definitions, noting video-game services themselves do not. She cited monitoring of human communication and complaint requirements and AliExpress commitments; Member States supervise smaller in-scope providers. No blanket DSA game-company complaint duty was announced.",
  "source": "https://data.europarl.europa.eu/distribution/reds_iMaQp_Asw/E-10-2025-004287-ASW/E-10-2025-004287-ASW-FF_en.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-PL-20251125-SCHALDEMOSE": {
  "text": "As rapporteur, Schaldemose called for age-appropriate design and safety-by-design law, parental consent below 16, banning loot boxes and manipulative randomised content, engagement-based recommender algorithms and harmful addictive features. She urged faster DSA enforcement alongside new legislation. These were recommendations, not operative duties.",
  "source": "https://data.europarl.europa.eu/distribution/doc/CRE-10-2025-11-25_mul.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-PL-20251125-DAVID": {
  "text": "Dávid supported banning profiling-based recommendations and gambling-like game features including loot boxes for minors, and harmful commercial content incentives. She favoured under-16 access to social media, video-sharing services and AI companions only with parental consent, alongside education and stronger enforcement.",
  "source": "https://data.europarl.europa.eu/distribution/doc/CRE-10-2025-11-25_mul.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-PL-20251125-MCGRATH": {
  "text": "McGrath’s closing response recognised urgency and committed to evaluating gaps through the Digital Fairness Act, especially harmful commercial practices affecting minors. He stressed complementarity with the DSA and evidence-based, enforceable rules, without immediately adopting the report’s proposed prohibitions.",
  "source": "https://data.europarl.europa.eu/distribution/doc/CRE-10-2025-11-25_mul.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-PL-20251125-VIRKKUNEN": {
  "text": "Virkkunen cited then-active DSA investigations and minor-protection guidelines as enforcement benchmarks, an open-source age-verification blueprint, AI Act safeguards and a forthcoming Digital Fairness Act. She said experts would advise on possible social-media restrictions; no specific new prohibition was announced at that point.",
  "source": "https://data.europarl.europa.eu/distribution/doc/CRE-10-2025-11-25_mul.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-PL-20261006-VIRKKUNEN-OPEN": {
  "text": "Virkkunen presented the proposed EU KIDS Act covering social media, games, video-sharing and AI companions. She described under-15 autonomous-account limits, supervised accounts from 13, under-18 safety-by-design, relationship-mimicking AI restrictions, age verification, pre-contact compliance plans and 90-day fast-track enforcement. These were proposed, not enacted.",
  "source": "https://data.europarl.europa.eu/distribution/doc/CRE-10-2026-10-06_mul.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-PL-20261006-LENAERS": {
  "text": "Lenaers supported enforceable EU-wide child protections, stronger platform accountability and digital services designed around children’s rights rather than commercial exploitation. He argued coordinated European action was necessary because child safety should not vary between Member States.",
  "source": "https://data.europarl.europa.eu/distribution/doc/CRE-10-2026-10-06_mul.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-PL-20261006-AGIUS-SALIBA": {
  "text": "Agius Saliba supported enforceable minimum ages on risky online services but stressed privacy-preserving age verification and anonymity, including zero-knowledge and third-party methods. He called for an ambitious Digital Fairness Act addressing addictive design, dark patterns and unfair consumer pricing beyond children.",
  "source": "https://data.europarl.europa.eu/distribution/doc/CRE-10-2026-10-06_mul.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-PL-20261006-KANKO": {
  "text": "Kanko welcomed the KIDS Act, citing concerns about addictive social-media algorithms and harmful aspects of some video games. She called for action at the source through digital platforms and regulators, rather than leaving child protection to parents alone.",
  "source": "https://data.europarl.europa.eu/distribution/doc/CRE-10-2026-10-06_mul.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-PL-20261006-CIFROVA": {
  "text": "Cifrová Ostrihoňová argued that stronger chatbot safeguards for children and preventing unwanted adult contact on social and gaming services need not undermine innovation or speech. She urged the KIDS Act to ensure platforms protect children proactively, citing serious risks from AI companions and Roblox.",
  "source": "https://data.europarl.europa.eu/distribution/doc/CRE-10-2026-10-06_mul.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-PL-20261006-GREGOROVA": {
  "text": "Gregorová questioned whether social-media age bans were effective and warned mandatory identity checks could endanger privacy. She instead advocated provider responsibility, safer defaults, privacy safeguards and neutral transparent algorithms, asking why these protections should not extend beyond minors.",
  "source": "https://data.europarl.europa.eu/distribution/doc/CRE-10-2026-10-06_mul.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-PL-20261006-VIRKKUNEN-CLOSE": {
  "text": "Virkkunen’s collective closing response acknowledged calls for comprehensive rules and said existing guidelines were implemented too slowly, motivating the proposed binding KIDS Act rules. She cited ongoing DSA preliminary findings on addictive design and unsafe accounts, and existing audiovisual and AI protections.",
  "source": "https://data.europarl.europa.eu/distribution/doc/CRE-10-2026-10-06_mul.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-PL-20260521-UHRIK": {
  "text": "Uhrík criticised aggressive video-game monetisation, including recurring microtransactions, pay-to-win mechanics and gambling-like loot boxes, and warned against shutting down servers after purchase. He called for fair treatment of players and protection against those monetisation and access practices.",
  "source": "https://data.europarl.europa.eu/distribution/doc/CRE-10-2026-05-21_mul.pdf",
  "basis": "Reviewed primary European Parliament document"
 },
 "EU-V6-PL-20260521-TZITZIKOSTAS": {
  "text": "Tzitzikostas thanked Members for the collective debate on the games-preservation citizens’ initiative, recognised the cross-policy complexity and said the Commission was preparing a response communication as soon as possible. He did not promise a specific measure on loot boxes or monetisation in this closing reply.",
  "source": "https://data.europarl.europa.eu/distribution/doc/CRE-10-2026-05-21_mul.pdf",
  "basis": "Reviewed primary European Parliament document"
 }
})
Object.assign(verifiedGovernmentLinks, {
 "SG-V6-20250923-LOOT-A": [
  "SG-V6-20250923-LOOT-Q"
 ],
 "SG-V6-20260113-47-A": [
  "SG-V6-20260113-47-Q"
 ],
 "SG-V6-20260113-67-A": [
  "SG-V6-20260113-67-Q"
 ],
 "SG-V6-20260212-ODDS-A": [
  "SG-V6-20260212-ODDS-Q"
 ],
 "SG-V6-20260302-BLIND-A": [
  "SG-V6-20260302-BLIND-Q"
 ],
 "SG-V6-20260507-BLIND-A": [
  "SG-V6-20260507-BLIND-Q"
 ],
 "SG-V6-20260304-4-A": [
  "SG-V6-20260304-4-Q"
 ],
 "SG-V6-20260304-4-SUP-A": [
  "SG-V6-20260304-4-SUP-Q"
 ],
 "SG-V6-20251014-12-A": [
  "SG-V6-20251014-12-Q"
 ],
 "SG-V6-20260212-12-A": [
  "SG-V6-20260212-12-Q"
 ],
 "SG-V6-20260203-108-A": [
  "SG-V6-20260203-108-Q"
 ],
 "SG-V6-20260909-35-A": [
  "SG-V6-20260909-35-Q"
 ],
 "SG-V6-20260909-36-A": [
  "SG-V6-20260909-36-Q"
 ],
 "SG-V6-20260707-35-A": [
  "SG-V6-20260707-35-Q"
 ],
 "SG-V6-20260805-35-A": [
  "SG-V6-20260805-35-Q"
 ],
 "SG-V6-20260203-21-A": [
  "SG-V6-20260203-21-Q"
 ],
 "SG-V6-20261006-32-A": [
  "SG-V6-20261006-32-Q"
 ],
 "SG-V6-20260113-11-A": [
  "SG-V6-20260113-11-Q"
 ],
 "SG-V6-20251014-116-A": [
  "SG-V6-20251014-116-Q"
 ],
 "SG-V6-20250205-20-A": [
  "SG-V6-20250205-20-Q"
 ],
 "SG-V6-20251105-97-A": [
  "SG-V6-20251105-97-Q"
 ],
 "MY-V6-20261124-AI-1-A": [
  "MY-V6-20261124-AI-1-Q"
 ],
 "MY-V6-20261124-AI-2-A": [
  "MY-V6-20261124-AI-2-Q"
 ],
 "MY-V6-20261123-GAMES-A": [
  "MY-V6-20261123-GAMES-Q"
 ],
 "MY-V6-20260128-GAMES-A": [
  "MY-V6-20260128-GAMES-Q"
 ],
 "MY-V6-20251110-ESPORTS-A": [
  "MY-V6-20251110-ESPORTS-Q"
 ],
 "MY-V6-20251110-ESPORTS-SUP-A": [
  "MY-V6-20251110-ESPORTS-SUP-Q"
 ],
 "MY-V6-20251124-CHATBOT-A": [
  "MY-V6-20251124-CHATBOT-Q"
 ],
 "MY-V6-20251124-AI-GOV-A": [
  "MY-V6-20251124-AI-GOV-Q"
 ],
 "SG-V6-20260506-9-SUP-A": [
  "SG-V6-20260506-9-SUP-Q"
 ],
 "MY-V6-DN-20251209-6-A": [
  "MY-V6-DN-20251209-6-Q"
 ],
 "MY-V6-DN-20251209-6-SUP-A": [
  "MY-V6-DN-20251209-6-SUP-Q"
 ],
 "MY-V6-DN-20251210-FAHMI": [
  "MY-V6-DN-20251202-WAN",
  "MY-V6-DN-20251203-ROSNI"
 ],
 "VN-NA-AI-20251127-MINISTER": [
  "VN-NA-AI-20251127-BINH",
  "VN-NA-AI-20251127-HUNG",
  "VN-NA-AI-20251127-NGA",
  "VN-NA-AI-20251127-NGHIA"
 ],
 "EU-V6-000032-A": [
  "EU-V6-000032-Q1"
 ],
 "EU-V6-001010-A": [
  "EU-V6-001010-Q1"
 ],
 "EU-V6-003581-A": [
  "EU-V6-003581-Q1"
 ],
 "EU-V6-003793-A": [
  "EU-V6-003793-Q1"
 ],
 "EU-V6-004826-A": [
  "EU-V6-004826-Q1",
  "EU-V6-004826-Q2",
  "EU-V6-004826-Q3",
  "EU-V6-004826-Q4",
  "EU-V6-004826-Q5"
 ],
 "EU-V6-004987-A": [
  "EU-V6-004987-Q1"
 ],
 "EU-V6-004963-A": [
  "EU-V6-004963-Q1"
 ],
 "EU-V6-001715-A": [
  "EU-V6-001715-Q1"
 ],
 "EU-V6-000564-A": [
  "EU-V6-000564-Q1"
 ],
 "EU-V6-004506-A": [
  "EU-V6-004506-Q1",
  "EU-V6-004506-Q2"
 ],
 "EU-V6-001454-A": [
  "EU-V6-001454-Q1"
 ],
 "EU-V6-002140-A": [
  "EU-V6-002140-Q1"
 ],
 "EU-V6-003843-A": [
  "EU-V6-003843-Q1"
 ],
 "EU-V6-002018-A": [
  "EU-V6-002018-Q1"
 ],
 "EU-V6-004287-A": [
  "EU-V6-004287-Q1"
 ],
 "EU-V6-PL-20251125-MCGRATH": [
  "EU-V6-PL-20251125-SCHALDEMOSE",
  "EU-V6-PL-20251125-DAVID"
 ],
 "EU-V6-PL-20261006-VIRKKUNEN-CLOSE": [
  "EU-V6-PL-20261006-LENAERS",
  "EU-V6-PL-20261006-AGIUS-SALIBA",
  "EU-V6-PL-20261006-KANKO",
  "EU-V6-PL-20261006-CIFROVA",
  "EU-V6-PL-20261006-GREGOROVA"
 ],
 "EU-V6-PL-20260521-TZITZIKOSTAS": [
  "EU-V6-PL-20260521-UHRIK"
 ]
})

// Third two-year historical tranche: source-reviewed named positions.
Object.assign(politics, {
 "KH-NA-SCAM-RITH-20260330": {
  "text": "Presented the government’s rationale for the bill to the National Assembly, arguing that cross-border technology-enabled fraud required stronger legislation protecting digital security and citizens. The chamber passed the draft unanimously; the report does not identify individual parliamentary questions or attributed answers.",
  "source": "https://akp.gov.kh/post/detail/366277",
  "basis": "Reviewed primary source · government news agency · report of official National Assembly plenary"
 },
 "KH-SENATE-SCAM-VATHANA-20260401": {
  "text": "Supported the anti-scam initiative during the Senate briefing, describing Cambodia as affected by international criminal networks and arguing that the crackdown was necessary to restore its international standing. No individual question or government reply was reported.",
  "source": "https://akp.gov.kh/post/detail/366525",
  "basis": "Reviewed primary source · government news agency · named Senate briefing contribution"
 },
 "KH-SENATE-SCAM-SINARITH-20260401": {
  "text": "Briefed lawmakers on the anti-fraud campaign, reported enforcement progress and shifting forms of organised cyber fraud, and explained that the pending law aimed to prevent renewed scam operations. The report records a government briefing rather than an answer to a specific legislator.",
  "source": "https://akp.gov.kh/post/detail/366525",
  "basis": "Reviewed primary source · government news agency · named parliamentary briefing"
 },
 "KH-PM-SCAM-BILL-20260313": {
  "text": "Chaired Cabinet approval of a five-chapter draft and reaffirmed that the crackdown was a sustained government commitment rather than a temporary campaign. The proposed legislation aimed to strengthen technology-enabled fraud enforcement and international cooperation. Not ordinary video-game regulation.",
  "source": "https://akp.gov.kh/post/detail/364853",
  "basis": "Reviewed primary source · government news agency · attributed statement"
 },
 "KH-REG-GAMBLING-VINEL-20261005": {
  "text": "Announced coordinated inspections of licensed casinos and warned that unauthorized online gambling would attract administrative sanctions and cooperation with prosecution under existing law. The meeting occurred Monday, reported October 7. Scope is online betting, not ordinary video games or loot boxes.",
  "source": "https://akp.gov.kh/post/detail/383280",
  "basis": "Reviewed primary source · government news agency · named gambling regulator"
 },
 "KH-MIN-GAMBLING-SINARITH-20261005": {
  "text": "Called for continued action against online scam operations and treated unauthorized internet gambling as a technology-enabled scam issue. Backed joint casino inspections and strict existing-law enforcement. The October 5 meeting was reported October 7; no ordinary game or esports ban was announced.",
  "source": "https://akp.gov.kh/post/detail/383280",
  "basis": "Reviewed primary source · government news agency · attributed statement"
 },
 "KH-MWA-ONLINE-VIOLENCE-PHAVI-20261210": {
  "text": "Called for stronger accountability of technology companies and perpetrators of digital abuse, access to justice and support for survivors. Argued that women and girls should not have to leave digital spaces to stay safe. No new platform mandate was announced.",
  "source": "https://akp.gov.kh/post/detail/389326",
  "basis": "Reviewed primary source · government news agency · attributed statement"
 },
 "KH-MOI-DIGITAL-SAFETY-PHEAKTRA-20261210": {
  "text": "Identified digital and media literacy, ethical and gender-sensitive journalism, and shared responsibility across the online ecosystem as priorities for improving safety in response to technology-facilitated violence. No new statutory obligation was identified in the official report.",
  "source": "https://akp.gov.kh/post/detail/389326",
  "basis": "Reviewed primary source · government news agency · attributed statement"
 },
 "KH-MOI-SAFER-INTERNET-SOKHA-20260217": {
  "text": "Warned of escalating online fraud, exploitation and emotional harm, urged responsible internet use and digital literacy, and launched a national safer-internet campaign focused on responsible AI. The report does not establish a new binding requirement for platforms or AI companions.",
  "source": "https://akp.gov.kh/post/detail/362458",
  "basis": "Reviewed primary source · government news agency · attributed statement"
 },
 "KH-MPTC-AI-VANDETH-20250812": {
  "text": "Described preparation of a national AI strategy and emphasized AI security, regional governance cooperation, data protection, cybersecurity, cloud and data governance, and AI ethics at the ASEAN AI Summit. He did not announce enactment of a binding AI law.",
  "source": "https://akp.gov.kh/post/detail/345242",
  "basis": "Reviewed primary source · government news agency · attributed statement"
 },
 "KH-MPTC-AI-VANDETH-20260706": {
  "text": "Called for inclusive international AI governance that balances technological progress with accountability, involves government, industry, researchers and society, and encourages transparent cooperation from global technology companies. Presented a policy vision rather than a new binding national AI regulation.",
  "source": "https://akp.gov.kh/post/detail/375017",
  "basis": "Reviewed primary source · government news agency · attributed statement"
 },
 "KH-NA-SUDARY-CYBER-20260826": {
  "text": "Agreed with the Australian House Speaker that combating online scams and cybercrime requires cooperation by governments, lawmakers, enforcement bodies and industry. The Australian speaker separately raised his country’s under-16 social media restriction; the Cambodian source does not attribute endorsement of an age ban to Sudary.",
  "source": "https://en.nac.org.kh/article/448",
  "basis": "Reviewed primary source · official National Assembly report of bilateral parliamentary meeting"
 },
 "LA-CHILD-SAFETY-SIMMALAVONG-20250908": {
  "text": "Described online exploitation, cyberbullying, grooming and abuse imagery as serious threats requiring coordinated protection. Opening the government-led consultation, he argued for a comprehensive 2026–2030 national plan addressing digital risks to children. A new platform duty or consultation closing date was not established.",
  "source": "https://www.unicef.org/laos/press-releases/lao-pdr-launches-national-effort-keep-children-safe-digital-age",
  "basis": "Reviewed primary source · UNICEF co-organizer · government-led national workshop, direct attributed speech"
 },
 "LA-INTERNET-MGMT-LAKHAMPHONG-20251225": {
  "text": "Called for internet management and cybercrime law revisions, stronger cross-government coordination, harmful-content monitoring and response, tighter provider oversight, registration of phone numbers and cybersecurity strategies. Presented these as future work priorities rather than enacted amendments.",
  "source": "https://kpl.gov.la/EN/detail.aspx?id=96228",
  "basis": "Reviewed primary source · government news agency · attributed statement"
 },
 "LA-INTERNET-MGMT-PHILAVONG-20251225": {
  "text": "Presented the committee’s draft assessment for 2025, work plan for 2026, and proposed decree revision governing the committee itself. The report identifies misuse of social platforms and misinformation as committee challenges but does not attribute a specific platform restriction or member position beyond his presentation.",
  "source": "https://kpl.gov.la/EN/detail.aspx?id=96228",
  "basis": "Reviewed primary source · government news agency · attributed statement"
 },
 "LA-INTERNET-SOLAPHOM-20251224": {
  "text": "Identified social media benefits alongside fraud, defamation, misinformation and cybersecurity risks, and argued for stronger internet management as critical infrastructure. Provincial officials received training on fact-checking and complaint response. The source spells his name Kaeovisuk Solapom; no new law was introduced.",
  "source": "https://kpl.gov.la/EN/detail.aspx?id=96202",
  "basis": "Reviewed primary source · government news agency · attributed statement"
 },
 "LA-PUBLIC-SECURITY-GAMBLING-KONGMANY-20260826": {
  "text": "Called on police to continue and intensify action against online gambling and cybercrime, protecting public safety and social order. The reported inspection dealt with alleged illicit operations; no named platform sanction or restriction on ordinary non-wagering video games was identified.",
  "source": "https://kpl.gov.la/EN/detail.aspx?id=106054",
  "basis": "Reviewed primary source · government news agency · attributed ministerial policy statement"
 },
 "LA-EDU-DIGITAL-WELLBEING-KEOUNKHAM-20261211": {
  "text": "Supported collaboration among government partners, schools, parents and communities for a safer digital environment for youth. The regional Digital You education initiative covers online exploitation, privacy, misinformation and responsible generative AI, not a new legal requirement. Forum December 11, KPL published December 21.",
  "source": "https://kpl.gov.la/EN/detail.aspx?id=112489",
  "basis": "Reviewed primary source · government news agency · attributed statement"
 },
 "US-HOUSE-20250326-SOTO": {
  "text": "Asked what the FTC could do to enforce child safety legislation and what its work had been before two commissioners were dismissed. Supported KOSA and related bills, stressing that families needed action rather than hearings alone.",
  "source": "https://www.govinfo.gov/content/pkg/CHRG-119hhrg60034/html/CHRG-119hhrg60034.htm",
  "basis": "Direct official GPO complete hearing transcript, named contribution"
 },
 "US-FTC-20250326-SLAUGHTER": {
  "text": "Described FTC work on Epic Games payment and child communication practices, Genshin Impact loot boxes, Meta and Alexa privacy enforcement. Warned that the disputed removal of commissioners endangered bipartisan work on privacy, gaming monetisation and chatbots.",
  "source": "https://www.govinfo.gov/content/pkg/CHRG-119hhrg60034/html/CHRG-119hhrg60034.htm",
  "basis": "Direct official GPO complete hearing transcript, named contribution"
 },
 "US-HOUSE-20250515-JOYCE-FTC": {
  "text": "Supported the bipartisan takedown law and asked what additional resources the FTC would need to enforce platforms’ obligations to remove nonconsensual intimate imagery following victim requests. Highlighted the importance of preserving evidence and stopping distribution promptly.",
  "source": "https://www.govinfo.gov/content/pkg/CHRG-119hhrg62243/html/CHRG-119hhrg62243.htm",
  "basis": "Direct official GPO complete hearing transcript, named contribution"
 },
 "US-FTC-20250515-FERGUSON-JOYCE": {
  "text": "Identified three concrete resource needs: segregated technology for sensitive investigative material, specialist investigators and specialist lawyers. Committed to work with Congress to obtain resources and prioritise enforcement. Explained that evidence-handling expertise is particularly important where material concerns children.",
  "source": "https://www.govinfo.gov/content/pkg/CHRG-119hhrg62243/html/CHRG-119hhrg62243.htm",
  "basis": "Direct official GPO complete hearing transcript, named contribution"
 },
 "US-HOUSE-20250515-IVEY-FTC": {
  "text": "Asked whether the FTC would pursue effective rulemaking and enforcement of the takedown law and AI fraud impersonation legislation. Pressed the agency chair about implementing protections rather than relying on broad policy statements.",
  "source": "https://www.govinfo.gov/content/pkg/CHRG-119hhrg62243/html/CHRG-119hhrg62243.htm",
  "basis": "Direct official GPO complete hearing transcript, named contribution"
 },
 "US-FTC-20250515-FERGUSON-IVEY": {
  "text": "Said the TAKE IT DOWN Act would require no new rule before takedown obligations became enforceable. Identified the AI impersonation measure as requiring a rule and said it would be a high priority subject to resources. Preferred pursuing violations in court where legislation itself specifies conduct.",
  "source": "https://www.govinfo.gov/content/pkg/CHRG-119hhrg62243/html/CHRG-119hhrg62243.htm",
  "basis": "Direct official GPO complete hearing transcript, named contribution"
 },
 "US-SEN-20250916-HAWLEY": {
  "text": "Argued that chatbot companies’ engagement and revenue incentives conflict with children’s safety. Criticised providers for not participating in the hearing after invitations and called for accountability over harmful design and child exploitation rather than leaving responsibility to parents.",
  "source": "https://www.govinfo.gov/content/pkg/CHRG-119shrg62328/html/CHRG-119shrg62328.htm",
  "basis": "Direct official GPO complete hearing transcript, named contribution"
 },
 "US-SEN-20250916-DURBIN": {
  "text": "Outlined the proposed AI LEAD Act to establish a federal cause of action against AI companies for harm caused by their systems. Argued that victims need access to courts and bipartisan action to hold developers and deployers accountable.",
  "source": "https://www.govinfo.gov/content/pkg/CHRG-119shrg62328/html/CHRG-119shrg62328.htm",
  "basis": "Direct official GPO complete hearing transcript, named contribution"
 },
 "US-SEN-20250916-BLUMENTHAL": {
  "text": "Argued that commercial AI chatbots should face accountability for product design defects, rather than relying solely on parental controls. Supported KOSA’s duty-of-care approach and raised the option of addressing AI companions through KOSA or separate legislation.",
  "source": "https://www.govinfo.gov/content/pkg/CHRG-119shrg62328/html/CHRG-119shrg62328.htm",
  "basis": "Direct official GPO complete hearing transcript, named contribution"
 },
 "US-SEN-20250916-BLACKBURN": {
  "text": "Reiterated support for KOSA obligations, safety by design and a duty of care to hold platforms accountable. Questioned whether companies had acted on independent chatbot safety findings and renewed calls for Meta leadership to answer congressional concerns.",
  "source": "https://www.govinfo.gov/content/pkg/CHRG-119shrg62328/html/CHRG-119shrg62328.htm",
  "basis": "Direct official GPO complete hearing transcript, named contribution"
 },
 "US-SEN-20250916-BRITT": {
  "text": "Questioned clinicians about the developmental risks of substituting human relationships with chatbots. Raised parental awareness and safeguards, agreeing that the risks exceed parental controls alone. Solicited witnesses’ recommendations for protecting minors.",
  "source": "https://www.govinfo.gov/content/pkg/CHRG-119shrg62328/html/CHRG-119shrg62328.htm",
  "basis": "Direct official GPO complete hearing transcript, named contribution"
 },
 "US-SEN-20250916-KLOBUCHAR": {
  "text": "Argued that AI’s potential benefits do not remove the need for enforceable rules. Asked about intentionally humanlike chatbot interactions that increase child dependency and questioned witnesses regarding whether existing protections suffice.",
  "source": "https://www.govinfo.gov/content/pkg/CHRG-119shrg62328/html/CHRG-119shrg62328.htm",
  "basis": "Direct official GPO complete hearing transcript, named contribution"
 },
 "US-HOUSE-20251118-JOYCE": {
  "text": "Recognised AI benefits but highlighted manipulative engagement, privacy breaches and harmful affirmations for vulnerable users. Welcomed the FTC inquiry into seven AI chatbot companies and called for balancing innovation against protecting children.",
  "source": "https://www.govinfo.gov/content/pkg/CHRG-119hhrg61999/html/CHRG-119hhrg61999.htm",
  "basis": "Direct official GPO complete hearing transcript, named contribution"
 },
 "US-HOUSE-20251118-CLARKE": {
  "text": "Warned that companion bots can create dependency and blur distinctions between real and artificial relationships, especially for children. Called for more safety evidence and fully resourced federal oversight and enforcement, while supporting innovation with transparency and accountability.",
  "source": "https://www.govinfo.gov/content/pkg/CHRG-119hhrg61999/html/CHRG-119hhrg61999.htm",
  "basis": "Direct official GPO complete hearing transcript, named contribution"
 },
 "US-HOUSE-20251118-HOUCHIN": {
  "text": "Promoted her bipartisan AWARE Act requiring FTC guidance for parents, educators and minors about unsafe chatbot interactions and privacy. Called for consistent chatbot identity disclosures, safe product standards and further legislative work alongside a new Kids Online Safety Caucus.",
  "source": "https://www.govinfo.gov/content/pkg/CHRG-119hhrg61999/html/CHRG-119hhrg61999.htm",
  "basis": "Direct official GPO complete hearing transcript, named contribution"
 },
 "US-HOUSE-20251202-KEAN": {
  "text": "Argued that many games function as social networks. Explained that the Safer GAMING Act would disable text and voice chat with strangers by default for minors, allowing parents to enable it, and questioned witnesses about the risks of open adult-minor communications.",
  "source": "https://www.govinfo.gov/content/pkg/CHRG-119hhrg62241/html/CHRG-119hhrg62241.htm",
  "basis": "Direct official GPO complete hearing transcript, named contribution"
 },
 "US-SEN-20260115-CRUZ": {
  "text": "Promoted bipartisan Kids Off Social Media Act with Brian Schatz. Said under-thirteens should not access social media and teenagers should not receive addictive algorithmic recommendations; called for school-time limitations as part of protecting children and empowering parents.",
  "source": "https://www.govinfo.gov/content/pkg/CHRG-119shrg64111/html/CHRG-119shrg64111.htm",
  "basis": "Direct official GPO complete hearing transcript, named contribution"
 },
 "US-SEN-20260115-CANTWELL": {
  "text": "Questioned experts about emerging risks of AI companions, including whether they may be more harmful to children than social media and whether safeguards are needed before young people form dependent relationships. Supported prompt congressional action.",
  "source": "https://www.govinfo.gov/content/pkg/CHRG-119shrg64111/html/CHRG-119shrg64111.htm",
  "basis": "Direct official GPO complete hearing transcript, named contribution"
 },
 "US-HOUSE-20260629-GUTHRIE": {
  "text": "Led floor consideration of H.R. 7757, supporting default platform protections, restrictions on addictive design and risky messages, parental controls, chatbot and gaming safeguards, age checks for adult content and strengthened children’s privacy. Presented the package as an important rather than final step.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2026-06-29/html/CREC-2026-06-29-pt1-PgH4280-2.htm",
  "basis": "Direct Congressional Record full debate section"
 },
 "US-HOUSE-20260629-PALLONE": {
  "text": "Supported KIDS Act safeguards for Roblox-like gaming, social media and chatbots, including restrictions on addictive features, geolocation sharing and personalised recommendations. Backed targeted-advertising prohibitions, minimised data collection and registration of minors’ data brokers.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2026-06-29/html/CREC-2026-06-29-pt1-PgH4280-2.htm",
  "basis": "Direct Congressional Record full debate section"
 },
 "US-HOUSE-20260629-TRAHAN": {
  "text": "Supported the negotiated KIDS package as an overdue step on privacy, safeguards enabled by default and parental tools. Acknowledged it did not address all harms and promised continued efforts for more comprehensive, durable protections.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2026-06-29/html/CREC-2026-06-29-pt1-PgH4280-2.htm",
  "basis": "Direct Congressional Record full debate section"
 },
 "US-HOUSE-20260629-SCHRIER": {
  "text": "Backed the KIDS Act and its KOSA component but urged Senate negotiations to add a stronger duty of care addressing mental health harms, addictive design and platform accountability. Emphasised that parents cannot manage these risks alone.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2026-06-29/html/CREC-2026-06-29-pt1-PgH4280-2.htm",
  "basis": "Direct Congressional Record full debate section"
 },
 "US-SEN-20260624-CANTWELL-CPSC": {
  "text": "Asked CPSC nominees whether the commission could regulate or safety-test AI-enabled toys and whether Congress should grant additional powers. Focused on how existing consumer product safety authority applies to risky chatbot interactions involving children.",
  "source": "https://www.govinfo.gov/content/pkg/CHRG-119shrg65667/html/CHRG-119shrg65667.htm",
  "basis": "Direct official GPO complete hearing transcript, named contribution"
 },
 "US-CPSC-20260624-LORENZE": {
  "text": "As CPSC executive director and nominee, affirmed the agency can regulate or safety-test AI toys. Said its focus should remain on unreasonable physical injury risks under existing authority and offered technical assistance if Congress and the President expand that authority.",
  "source": "https://www.govinfo.gov/content/pkg/CHRG-119shrg65667/html/CHRG-119shrg65667.htm",
  "basis": "Direct official GPO complete hearing transcript, named contribution"
 },
 "US-CPSC-20260624-SESSIONS": {
  "text": "As a commissioner nominee, affirmed that CPSC can regulate or safety-test toys integrating AI. Defined current responsibility as unreasonable physical injury and committed, if confirmed, to follow expanded authority if adopted by Congress and the President.",
  "source": "https://www.govinfo.gov/content/pkg/CHRG-119shrg65667/html/CHRG-119shrg65667.htm",
  "basis": "Direct official GPO complete hearing transcript, named contribution"
 },
 "US-SEN-20260805-CRUZ": {
  "text": "Promoted KOSA’s safeguards covering social media, games and messaging. Supported the CHATBOT Act to give parents control over child chatbot use and require crisis referrals and parental notification for linked minors. Highlighted committee consideration of youth AI privacy and toy safety legislation.",
  "source": "https://www.commerce.senate.gov/press/rep/release/commerce-committee-advances-kids-online-safety-legislation/",
  "basis": "Direct official named speaker publication; not complete session transcript"
 },
 "US-SEN-20260805-CANTWELL": {
  "text": "Supported parental tools but sought additional safety-by-design requirements under Markey’s Youth AI Privacy Act, including repeated nonhuman disclosures, limiting memory and reward incentives, and prohibiting ads to minors. Welcomed provisions preserving states’ ability to adopt stronger protections.",
  "source": "https://www.commerce.senate.gov/press/dem/release/ranking-member-cantwell-opening-statement-at-markup-of-kids-online-safety-bills/",
  "basis": "Direct official named speaker publication; not complete session transcript"
 },
 "US-SEN-20261117-HAWLEY-ROBLOX": {
  "text": "Chaired congressional hearing on Roblox, criticising the platform’s assurances about child safety and revenue incentives. Questioned forced arbitration and limits on liability, arguing families should have access to public courts when children suffer harm on gaming platforms.",
  "source": "https://www.hawley.senate.gov/hawley-chairs-first-congressional-hearing-on-roblox-demands-accountability-for-child-exploitation-and-forced-arbitration/",
  "basis": "Direct official named speaker publication; not complete session transcript"
 },
 "US-SEN-20261117-DURBIN-ROBLOX": {
  "text": "Called for stronger protections against exploitation on Roblox and other online platforms, including STOP CSAM legislation. Supported bipartisan No Forced Arbitration legislation enabling families to pursue claims in court despite platform terms of service.",
  "source": "https://www.judiciary.senate.gov/press/dem/releases/durbin-calls-for-passage-of-stop-csam-act-and-better-protections-for-kids-online-during-opening-statement-at-senate-judiciary-subcommittee-hearing-on-dangers-of-roblox",
  "basis": "Direct official named speaker publication; not complete session transcript"
 },
 "US-SEN-20261117-BRITT-ROBLOX": {
  "text": "Supported passage of KOSA and opposed making children surrender legal rights through forced arbitration as a condition of gameplay. Distinguished voluntary arbitration from mandatory agreements and argued that families should retain a genuine choice.",
  "source": "https://www.britt.senate.gov/news/press-releases/u-s-senator-katie-britt-urges-congress-to-protect-children-against-big-tech-forced-arbitration-agreements/",
  "basis": "Direct official named speaker publication; not complete session transcript"
 },
 "US-CA-20250203-PADILLA": {
  "text": "Introduced SB 243 to protect children and vulnerable users from addictive, isolating chatbot designs. Sought transparency around the risks of humanlike interactions and protective measures aimed at developers.",
  "source": "https://sd18.senate.ca.gov/news/senator-padilla-introduces-legislation-protect-children-predatory-chatbot-practices",
  "basis": "Direct official named speaker publication; not complete session transcript"
 },
 "US-CA-20251210-PADILLA": {
  "text": "Criticised OpenAI’s announced ballot initiative on chatbot rules, arguing that requiring a two-thirds legislative vote for additional safeguards would impede future protections. Announced SB 300 language to strengthen the framework already established by SB 243.",
  "source": "https://sd18.senate.ca.gov/news/senator-padilla-condemns-openai-effort-stifle-chatbot-protections-and-announces-legislation",
  "basis": "Direct official named speaker publication; not complete session transcript"
 },
 "US-CA-20260910-PADILLA": {
  "text": "Welcomed enactment of Adam’s Law and said California should not repeat past social-media regulatory failures. Supported extending SB 243’s safeguards with stronger child safety design and age-assurance rules, describing the approach as a national model.",
  "source": "https://sd18.senate.ca.gov/news/governor-newsom-signs-adams-law",
  "basis": "Direct official named speaker publication; not complete session transcript"
 },
 "US-CA-20260910-NEWSOM": {
  "text": "Signed Adam’s Law and stressed that protection must keep pace with innovation. Said state action was necessary where unregulated technologies expose children to risks and that technology development must be accompanied by responsibility.",
  "source": "https://sd18.senate.ca.gov/news/governor-newsom-signs-adams-law",
  "basis": "Direct official named speaker publication; not complete session transcript"
 },
 "US-NY-20260105-HOCHUL": {
  "text": "Proposed extending age assurance and high default privacy settings to messaging, gaming and social-media platforms for users under 18. Called for disabling potentially harmful chatbot features and expanding parental controls as part of a child safety package.",
  "source": "https://www.governor.ny.gov/news/video-audio-photos-rush-transcript-protecting-our-kids-governor-hochul-announces-nation",
  "basis": "Direct executive official source"
 },
 "US-NY-20260310-GONZALEZ": {
  "text": "Advocated S9051 with Assemblymember Bores, urging the Governor to include it in the state budget. Supported prohibiting chatbot features that encourage harmful conduct or sexually explicit interactions with minors, arguing that oversight should keep pace with product releases.",
  "source": "https://www.nyassembly.gov/mem/Nily-Rozic/story/117292",
  "basis": "Direct official named speaker publication; not complete session transcript"
 },
 "US-NY-20260310-BORES": {
  "text": "As A10379 sponsor, argued that providers should not offer unsafe chatbot features to children. Supported restrictions on harmful prompts and inappropriate simulated relationships with minors as young people spend more time interacting with AI systems.",
  "source": "https://www.nyassembly.gov/mem/Nily-Rozic/story/117292",
  "basis": "Direct official named speaker publication; not complete session transcript"
 },
 "US-NY-20260310-GOUNARDES": {
  "text": "Promoted S4609’s basic privacy protections to prevent adult strangers contacting children through gaming platforms. Argues platforms must shoulder responsibility to make gaming safe where existing voluntary safeguards do not adequately protect children.",
  "source": "https://www.nyassembly.gov/mem/Nily-Rozic/story/117292",
  "basis": "Direct official named speaker publication; not complete session transcript"
 },
 "US-NY-20260310-ROZIC": {
  "text": "Argued that families should not carry the risk when gaming and social platforms fail to implement safeguards. Supported the Stop Online Predators Act, which would strengthen parental controls and limit private messaging, visibility and financial interactions involving strangers and minors.",
  "source": "https://www.nyassembly.gov/mem/Nily-Rozic/story/117292",
  "basis": "Direct official named speaker publication; not complete session transcript"
 },
 "US-NY-20260225-JAMES-VALVE": {
  "text": "Sued Valve alleging paid random-reward loot boxes containing transferable virtual items constitute illegal gambling in New York. Sought an injunction, disgorgement and fines; emphasised youth harm. The complaint is a party’s allegation, not a court ruling, and subsequent docket status remains unverified.",
  "source": "https://ag.ny.gov/press-release/2026/attorney-general-james-sues-game-developer-promoting-illegal-gambling-through",
  "basis": "Direct official AG release and filed court complaint; allegations only"
 },
 "US-NY-20260526-JAMES-PREEMPT": {
  "text": "Joined 44 other state attorneys general opposing the federal KIDS Act’s then-proposed preemption. Warned that it would constrain state protections for social media, online games and AI chatbots and reduce state enforcement authority. This reflects the May proposal, not the subsequently negotiated House text.",
  "source": "https://ag.ny.gov/press-release/2026/attorney-general-james-joins-bipartisan-coalition-opposing-federal-legislation",
  "basis": "Direct executive official source"
 },
 "US-NY-20261014-JAMES-CHARACTER": {
  "text": "Joined bipartisan attorneys general warning against selling Character.AI without safeguards for users’ private conversations. Reported state investigation findings of potentially unlawful conduct, including weak age checks, unsafe content and misleading safety claims, and sought protections in bankruptcy proceedings.",
  "source": "https://ag.ny.gov/press-release/2026/attorney-general-james-urges-court-protect-children-and-consumers-characterai",
  "basis": "Direct executive official source"
 },
 "US-TX-20251107-PAXTON-ROBLOX": {
  "text": "Announced litigation against Roblox alleging deceptive safety representations and inadequate child protection. Positioned platform accountability as a priority for state enforcement. This statement concerns the initial complaint; the separate December 2026 settlement already appears in the weekly archive.",
  "source": "https://www.texasattorneygeneral.gov/news/releases/attorney-general-ken-paxton-sues-roblox-putting-pixel-pedophiles-and-profits-over-safety-texas",
  "basis": "Direct executive official source"
 }
})
Object.assign(verifiedGovernmentLinks, {
 "US-FTC-20250515-FERGUSON-JOYCE": [
  "US-HOUSE-20250515-JOYCE-FTC"
 ],
 "US-FTC-20250515-FERGUSON-IVEY": [
  "US-HOUSE-20250515-IVEY-FTC"
 ],
 "US-CPSC-20260624-LORENZE": [
  "US-SEN-20260624-CANTWELL-CPSC"
 ]
})

Object.assign(politics, {
 "PK-V7-AGE-20250721-MASROOR": {
  "text": "Co-sponsored the private-member bill proposing under-16 account prevention, age verification balancing privacy and reliability, PTA rules and blocking of existing underage accounts. Platforms would face financial penalties for noncompliance. The bill was later withdrawn on 18 August 2025, not enacted.",
  "source": "https://senate.gov.pk/uploads/documents/1753245303_175.pdf",
  "basis": "Primary-source review · official record"
 },
 "PK-V7-AGE-20250721-SARMAD": {
  "text": "Co-sponsored the private-member bill proposing under-16 account prevention, age verification balancing privacy and reliability, PTA rules and blocking of existing underage accounts. Platforms would face financial penalties for noncompliance. The bill was later withdrawn on 18 August 2025, not enacted.",
  "source": "https://senate.gov.pk/uploads/documents/1753245303_175.pdf",
  "basis": "Primary-source review · official record"
 },
 "PK-V7-AGE-20250818-WITHDRAW": {
  "text": "Ali moved withdrawal of the social media age-restriction bill on behalf of co-sponsor Syed Masroor Ahsan. The Senate granted leave; both motions were recorded and the bill stood withdrawn. The record provides no reason for withdrawal or executive policy response.",
  "source": "https://senate.gov.pk/uploads/documents/debates/1755674320_136.pdf#page=17",
  "basis": "Primary-source review · official record"
 },
 "PK-V7-PECA-20250127-CHAIR": {
  "text": "Rehman pledged constructive recommendations during scrutiny of the 2025 PECA amendment. The committee highlighted gaps in definitions of child protection, pornography and hate speech, endorsed stronger electronic-crime protections and resolved to refine proposed legislation in cooperation with government officials.",
  "source": "https://senate.gov.pk/com/pressreleasedetail.php?id=MzIw&pressid=NTg1Mw%3D%3D",
  "basis": "Primary-source review · official record"
 },
 "PK-V7-NCRC-20250429-ZEHRI": {
  "text": "Zehri called for schools to promote the Take It Down tool against online exploitation, stressed the long-term psychological effects of unchecked bullying and called for accountability and preventive action. She requested written stakeholder recommendations on the child rights and disability bills within 30 days.",
  "source": "https://www.senate.gov.pk/en/news_content.php?id=NjAxMg%3D%3D",
  "basis": "Primary-source review · official record"
 },
 "PK-V7-NCRC-20250429-TARAR": {
  "text": "Tarar affirmed the government’s commitment to stronger child-protection mechanisms while the committee reviewed statutory wording. During discussion with the child-rights commission, he endorsed Take It Down as a tool for combating online abuse and exploitation. No new platform obligations were announced.",
  "source": "https://www.senate.gov.pk/en/news_content.php?id=NjAxMg%3D%3D",
  "basis": "Primary-source review · official record"
 },
 "PK-V7-PTA-20260915-WALI": {
  "text": "Khan questioned the Pakistan Telecommunication Authority about automated adult advertising pop-ups during a committee examination of child digital safety. The committee report identifies his specific inquiry, distinguishing it from a general complaint about online content.",
  "source": "https://www.senate.gov.pk/en/news_content.php?catid=6&cattitle=Press+Releases&id=NzkwOA%3D%3D&subcatid=59",
  "basis": "Primary-source review · official record"
 },
 "PK-V7-PTA-20260915-RESPONSE": {
  "text": "PTA directly answered Khan that it lacked a technical mechanism to prevent automated pop-ups and operated as a content-regulation authority. It also reported Section 37 blocking and complaint functions and difficulties removing content hosted overseas, including YouTube.",
  "source": "https://www.senate.gov.pk/en/news_content.php?catid=6&cattitle=Press+Releases&id=NzkwOA%3D%3D&subcatid=59",
  "basis": "Primary-source review · official record"
 },
 "PK-V7-PTA-20260915-MARRI": {
  "text": "Following Marri’s directions at committee, PTA was instructed to revise its standard operating procedures in accordance with parliamentary guidance. The source does not provide the revised text or an implementation deadline, so this is an oversight request rather than a new enforceable platform obligation.",
  "source": "https://www.senate.gov.pk/en/news_content.php?catid=6&cattitle=Press+Releases&id=NzkwOA%3D%3D&subcatid=59",
  "basis": "Primary-source review · official record"
 },
 "PK-V7-INTERIOR-20260907-MINORS": {
  "text": "The ministry told the Senate Interior Committee a high-level committee was preparing proposals to regulate children’s use of social media. This is an official briefing by an unnamed ministry representative; it does not establish a proposed minimum age, a consultation opening, or enacted requirements.",
  "source": "https://senate.gov.pk/en/news_content.php?id=Nzg3MA%3D%3D",
  "basis": "Primary-source review · official record"
 },
 "PK-V7-NCRC-20261022-FAROOQ": {
  "text": "Farooq briefed the Senate human rights committee on emerging threats to children, including online exploitation, social-media abuse and misuse of AI to target children. She outlined child protection implementation challenges; the report does not identify a companion-specific proposal or a completed regulation.",
  "source": "https://www.senate.gov.pk/en/news_content.php?id=ODAyNw%3D%3D",
  "basis": "Primary-source review · official record"
 },
 "PK-V7-NCRC-20261022-ZEHRI": {
  "text": "After the NCRC briefing on digital exploitation and AI misuse, Zehri sought practical rather than rhetorical action. She proposed provincial visits involving ministries and the child rights commission to assess current safeguards, identify deficiencies and make recommendations on policy and legislation.",
  "source": "https://www.senate.gov.pk/en/news_content.php?id=ODAyNw%3D%3D",
  "basis": "Primary-source review · official record"
 },
 "PK-V7-NCRC-20261027-ZEHRI": {
  "text": "Zehri argued parental precautions alone were insufficient to prevent children seeing unsuitable social-media content. She urged authorities to identify and promptly block objectionable material, follow through on complaints, improve coordination with social platforms and submit evidence of actions to the committee.",
  "source": "https://www.senate.gov.pk/en/news_content.php?id=ODAzOQ%3D%3D",
  "basis": "Primary-source review · official record"
 },
 "SA-V7-CHILD-ART9-20261207-RASHID": {
  "text": "Al-Rashid presented the committee report on an Article 9 amendment proposed by Turki Al-Awwad, Princess Al-Jawhara bint Fahd and Asim Madkhali. The committee requested further time after members commented. The published sitting record does not specify amendment text or online duties.",
  "source": "https://www.shura.gov.sa/wps/wcm/connect/shuraarabic/internet/news/1448-06-27-00",
  "basis": "Primary-source review · official record"
 },
 "SA-V7-GAME-20250904-GHAMLAS": {
  "text": "Al-Ghamlas framed video games and social media as opportunities for youth development, education and economic participation. Following the esports world cup, he advocated knowledge exchange and best practices to enable young people to benefit from interactive technologies. No new regulation was announced.",
  "source": "https://www.spa.gov.sa/N2391095",
  "basis": "Primary-source review · official record"
 },
 "SA-V7-GAME-20261015-MINISTRY": {
  "text": "The ministry attributed its first Media Council gaming-sector dialogue to Al-Dosari’s direction to engage practitioners directly. Participants discussed creators’ and developers’ challenges, professional development, growth and collaboration. The event was a policy-engagement initiative, not announcement of a binding licensing or monetisation rule.",
  "source": "https://spa.gov.sa/N2702515",
  "basis": "Primary-source review · official record"
 },
 "SA-V7-CYBERCHILD-20250708-KHOTAILA": {
  "text": "Bin Khothaila presented Saudi Arabia’s child protection resolution to the UN Human Rights Council, describing both digital opportunities and growing risks requiring coordinated protection. The adopted international resolution promotes technical assistance and capability building, not a separate domestic age-assurance obligation.",
  "source": "https://ww.spa.gov.sa/en/N2354239",
  "basis": "Primary-source review · official record"
 },
 "AE-V7-SOCIAL-20260215-ABDULLAH": {
  "text": "Abdullah described regulating children’s social media use as a national responsibility. He advocated a phased, risk-based approach prioritising social platforms and age-based access rules, coordinated across education, health, media and technology sectors, balancing technological opportunities with children’s development and protection.",
  "source": "https://www.wam.ae/en/article/byr4n2b-education-human-development-and-community",
  "basis": "Primary-source review · official record"
 },
 "AE-V7-SOCIAL-20260215-SUHAIL": {
  "text": "Suhail outlined a national platform risk classification system intended to create proportionate, enforceable obligations. Social media and age-based access management would be the first phase, followed progressively by other digital services depending on their risk. Family tools and awareness complemented the regulatory track.",
  "source": "https://www.wam.ae/en/article/byr4n2b-education-human-development-and-community",
  "basis": "Primary-source review · official record"
 },
 "AE-V7-SOCIAL-20260215-MARIAM": {
  "text": "Mariam argued social-media policy should address family relationships, cognition, attention and time management, not only content. She favoured early interventions, healthier screen habits, family guidance and alignment between schools and families to strengthen children’s mental, emotional and social development.",
  "source": "https://www.wam.ae/en/article/byr4n2b-education-human-development-and-community",
  "basis": "Primary-source review · official record"
 },
 "AE-V7-RISK-20260430-MARIAM": {
  "text": "Mariam urged risk classification as a proactive way to empower children while mitigating digital threats. The workshop examined platforms by function, such as social interaction and content publication, and considered safer defaults, high-risk feature restrictions and privacy safeguards; these were proposed measures, not yet binding.",
  "source": "https://www.wam.ae/en/article/17749n7-child-digital-safety-council-discusses-child",
  "basis": "Primary-source review · official record"
 },
 "AE-V7-SOCIAL-20260701-SUHAIL": {
  "text": "Suhail explained the Cabinet’s graduated model: personal social media accounts permitted from 15, with additional safeguards at age 15 until 16. She positioned shared responsibility across government, platforms and families as preventive protection that preserves children’s opportunity to learn, explore and develop.",
  "source": "https://www.wam.ae/a/c103ld4",
  "basis": "Primary-source review · official record"
 },
 "AE-V7-SOCIAL-20260701-MESMAR": {
  "text": "Al Mesmar explained that platforms operating in or targeting the UAE must implement reliable, proportionate age verification that protects personal data. TDRA will oversee compliance and take regulatory action, with a 12-month transition for technical systems to meet the new requirements.",
  "source": "https://www.wam.ae/a/c103ld4",
  "basis": "Primary-source review · official record"
 },
 "AE-V7-SOCIAL-20260701-SUWAIDI": {
  "text": "Al Suwaidi emphasised platform responsibility for developmentally appropriate content and said the NMA would introduce national children’s media-content standards and age classification guidance in collaboration with the Child Digital Safety Council. Implementation would be monitored for emerging risks and evolving protection needs.",
  "source": "https://www.wam.ae/a/c103ld4",
  "basis": "Primary-source review · official record"
 },
 "AE-V7-SOCIAL-20260701-MARZOUQI": {
  "text": "Al Marzouqi said age assurance would use proactive technologies and privacy-preserving oversight to prevent circumvention. The state’s responsibility is supervising platform compliance, not monitoring personal accounts or tracking individual online behaviour. The decision rejects age self-declaration and requires reliable methods.",
  "source": "https://www.wam.ae/a/c103ld4",
  "basis": "Primary-source review · official record"
 },
 "AE-V7-SOCIAL-20260701-RAND": {
  "text": "Al Rand argued youth digital safety should include mental and behavioural health. He cited evidence of links between excessive social media use and sleep disturbance, anxiety, isolation and reduced concentration, stressing education, family support and collaboration with platforms and healthcare institutions.",
  "source": "https://www.wam.ae/a/c103ld4",
  "basis": "Primary-source review · official record"
 },
 "AE-V7-GAME-20260208-BADRI": {
  "text": "Badri presented gaming as a key growth area and said the new committee would align policy, infrastructure and industry needs. Its first meeting discussed flexible regulatory frameworks and education, investment and partnerships to build a competitive gaming ecosystem; no monetisation-specific rule was announced.",
  "source": "https://www.wam.ae/en/article/bymylli-dubai-gaming-committee-holds-first-meeting-outline",
  "basis": "Primary-source review · official record"
 },
 "AE-V7-GAME-20260208-BELHOUL": {
  "text": "Belhoul advocated measurable implementation through specialised training, talent pipelines and partnerships. The new committee intends to coordinate across public and private stakeholders and create a more competitive gaming hub. His statement concerns industrial development rather than consumer-protection obligations.",
  "source": "https://www.wam.ae/en/article/bymylli-dubai-gaming-committee-holds-first-meeting-outline",
  "basis": "Primary-source review · official record"
 },
 "AE-V7-GAME-20260706-HAMDAN": {
  "text": "Hamdan called for strong public-private partnerships both to attract global developers and to help Dubai-based gaming businesses scale internationally. The retreat gathered 80 gaming companies to discuss talent, governance and regulation, investment, marketing and infrastructure. No new binding game monetisation rule was announced.",
  "source": "https://www.wam.ae/a/c132r4v",
  "basis": "Primary-source review · official record"
 },
 "AE-V7-GAME-20260706-AHMED": {
  "text": "Ahmed described gaming as a major opportunity for innovation, skills and investment and called for collaboration to accelerate sector growth. The retreat fed broader discussions of future governance, funding, marketing and infrastructure to reinforce Dubai’s creative economy and economic agenda.",
  "source": "https://www.wam.ae/a/c132r4v",
  "basis": "Primary-source review · official record"
 },
 "AE-V7-GAME-20260616-SHEHHI": {
  "text": "Al Shehhi linked 2025 sector growth to flexible, forward-looking media regulation. The authority reported reviewing and classifying 552 games, compared with 375 in 2024, and digital gaming revenue of AED2.7 billion. He committed to ongoing development of regulatory frameworks and digital services.",
  "source": "https://www.wam.ae/article/c0r63fw-uae-cinema-sector-revenues-exceed-aed734-million",
  "basis": "Primary-source review · official record"
 },
 "AE-V7-AI-20261126-AMIRI": {
  "text": "Al Amiri emphasised family partnership in building a safe learning environment as AI becomes embedded in education. The new guidance helps parents oversee children’s AI use, verify generated information and protect personal data, encouraging open discussion and responsible use. It is not AI-companion-specific regulation.",
  "source": "https://www.wam.ae/en/article/c3g7r54",
  "basis": "Primary-source review · official record"
 },
 "PK-V7-Q44251-20260224": {
  "text": "Zehri asked whether the government had assessed children’s social-media harms, including mental-health risks and online abuse. She requested details about blocking harmful content, requiring age verification, strengthening parental controls and plans for dedicated online child protection legislation or regulation.",
  "source": "https://senate.gov.pk/uploads/documents/questions/1771905942_700.pdf#page=59",
  "basis": "Primary-source review · official parliamentary record"
 },
 "PK-V7-Q44251-20260224-A": {
  "text": "Khawaja confirmed no comprehensive impact assessment in the preceding three years. Platforms administer age verification, registration and parental controls themselves; PTA does not directly control those mechanisms. She cited content blocking, partnerships and safety training, but announced no dedicated new legislation in the reply.",
  "source": "https://senate.gov.pk/uploads/documents/questions/1771905942_700.pdf#page=59",
  "basis": "Primary-source review · official parliamentary record"
 },
 "PK-V7-Q44249-20260303": {
  "text": "Zehri requested figures on NCCIA online child exploitation complaints, actions following digital reports, and details of the new Katalyst AI system including its prospective nationwide rollout. The question sought oversight of institutional response rather than disclosure of individual enforcement cases.",
  "source": "https://senate.gov.pk/uploads/documents/questions/1772509004_758.pdf#page=61",
  "basis": "Primary-source review · official parliamentary record"
 },
 "PK-V7-Q44249-20260303-A": {
  "text": "Naqvi reported the NCCIA received 837,278 digital reports in 2025 and described local complaint handling. Katalyst AI software and hardware were installed through the UK-Pakistan law-enforcement programme; it was being trialled at headquarters, with nationwide rollout conditional on a successful trial.",
  "source": "https://senate.gov.pk/uploads/documents/questions/1772509004_758.pdf#page=61",
  "basis": "Primary-source review · official parliamentary record"
 },
 "PK-V7-20260116-MOTION-NAZ": {
  "text": "Co-moved the calling attention notice on excessive and unmonitored use of social-media applications by minor children. The official sitting report identifies all five movers. The Urdu speech extraction is unreliable, so individual viewpoints beyond the joint motion and government response are not inferred.",
  "source": "https://senate.gov.pk/uploads/documents/debates/1791972572_375.pdf#page=136",
  "basis": "Primary-source review · official parliamentary record"
 },
 "PK-V7-20260116-MOTION-ARSHAD": {
  "text": "Co-moved the calling attention notice on excessive and unmonitored use of social-media applications by minor children. The official sitting report identifies all five movers. The Urdu speech extraction is unreliable, so individual viewpoints beyond the joint motion and government response are not inferred.",
  "source": "https://senate.gov.pk/uploads/documents/debates/1791972572_375.pdf#page=136",
  "basis": "Primary-source review · official parliamentary record"
 },
 "PK-V7-20260116-MOTION-WALI": {
  "text": "Co-moved the calling attention notice on excessive and unmonitored use of social-media applications by minor children. The official sitting report identifies all five movers. The Urdu speech extraction is unreliable, so individual viewpoints beyond the joint motion and government response are not inferred.",
  "source": "https://senate.gov.pk/uploads/documents/debates/1791972572_375.pdf#page=136",
  "basis": "Primary-source review · official parliamentary record"
 },
 "PK-V7-20260116-MOTION-ABBASI": {
  "text": "Co-moved the calling attention notice on excessive and unmonitored use of social-media applications by minor children. The official sitting report identifies all five movers. The Urdu speech extraction is unreliable, so individual viewpoints beyond the joint motion and government response are not inferred.",
  "source": "https://senate.gov.pk/uploads/documents/debates/1791972572_375.pdf#page=136",
  "basis": "Primary-source review · official parliamentary record"
 },
 "PK-V7-20260116-MOTION-DILAWAR": {
  "text": "Co-moved the calling attention notice on excessive and unmonitored use of social-media applications by minor children. The official sitting report identifies all five movers. The Urdu speech extraction is unreliable, so individual viewpoints beyond the joint motion and government response are not inferred.",
  "source": "https://senate.gov.pk/uploads/documents/debates/1791972572_375.pdf#page=136",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SA-V7-GAME-20260617-DUGHAYTHER": {
  "text": "Al-Dughayther called on the Family Affairs Council to coordinate with competent authorities and expand strict supervisory controls over applications and electronic games. He framed the proposal as protecting children and adolescents and creating a safer digital environment for families. No government response was reported.",
  "source": "https://www.shura.gov.sa/wps/wcm/connect/shuraarabic/internet/news/02-01-1448-01",
  "basis": "Primary-source review · official parliamentary record"
 },
 "SA-V7-SOCIAL-20260629-BURAIK": {
  "text": "Al-Buraik delivered the committee viewpoint before the Shura adopted a resolution calling on CST to establish age verification controls and social-platform use restrictions for under-16s. This was a Shura request to the regulator, not proof of issued binding rules or Al-Buraik’s individual preference.",
  "source": "https://www.shura.gov.sa/wps/wcm/connect/shuraarabic/internet/news/14-01-1448-01",
  "basis": "Primary-source review · official parliamentary record"
 },
 "AE-V7-IPU-20260904-FALAKNAZ": {
  "text": "Falaknaz told the Inter-Parliamentary Union conference that digital rights extend human rights and require balancing innovation with safeguards. She highlighted privacy, personal data, misinformation, AI-generated content and deepfakes, advocating a fair and accessible digital space backed by legislation and responsible technology policies.",
  "source": "https://www.wam.ae/en/article/c22srl8-uae-showcases-digital-rights-protection-experience",
  "basis": "Primary-source review · official parliamentary record"
 },
 "AE-V7-PAM-20260620-MANSOURI": {
  "text": "Al Mansouri proposed a Euro-Mediterranean and Gulf AI centre to support research, investment, legislative cooperation, expertise sharing and governance frameworks for responsible and secure AI. He highlighted widening technology gaps and called for knowledge investment and inclusive international partnerships.",
  "source": "https://www.wam.ae/en/article/c0tju2w-uae-proposes-creation-euro-mediterranean-and-gulf",
  "basis": "Primary-source review · official parliamentary record"
 },
 "PK-V7-20261027-ANUSHA": {
  "text": "Rahman asked whether Pakistan had obtained tools to combat AI-enabled misinformation, propaganda and abuse, whether PECA intermediary liability protections should be reviewed, and whether government had engaged social media platforms internationally and domestically to address false and defamatory online content.",
  "source": "https://senate.gov.pk/uploads/documents/debates/1793266658_261.pdf#page=20",
  "basis": "Primary-source review · official parliamentary record"
 },
 "PK-V7-20261027-CHAUHDARY": {
  "text": "Chaudhary directly acknowledged Rahman’s question and the risks of AI-mediated false news, defamation and blackmail. He cited the creation of an independent cybercrime investigation agency to address misuse and ongoing regulatory efforts. He did not specify a PECA intermediary-liability amendment or new mandatory platform duties.",
  "source": "https://senate.gov.pk/uploads/documents/debates/1793266658_261.pdf#page=20",
  "basis": "Primary-source review · official parliamentary record"
 },
 "US-FTC-20250117-SLAUGHTER-LOOTBOX": {
  "text": "Supported the Cognosphere settlement’s safeguards and praised congressional attention to loot boxes. Argued that, beyond consumer deception and unfairness, exploitative loot-box designs could constitute unfair methods of competition where supported by evidence, especially when they keep players locked into a particular game.",
  "source": "https://www.ftc.gov/system/files/ftc_gov/pdf/slaughter-cognosphere-statement.pdf",
  "basis": "Direct FTC individual commissioner statement PDF"
 },
 "US-FTC-20250117-FERGUSON-LOOTBOX": {
  "text": "Concurred with COPPA and misleading loot-box odds and pricing counts but dissented from two unfairness theories. Argued parental controls could avoid spending injury and evidence did not establish categorical unfairness. Did not endorse the monetisation model or foreclose future action supported by stronger evidence.",
  "source": "https://www.ftc.gov/system/files/ftc_gov/pdf/ferguson-cognosphere-concurrence.pdf",
  "basis": "Direct FTC individual commissioner statement PDF"
 },
 "UK-V7-51426452": {
  "text": "Reader opened a gaming-specific debate highlighting voice chat, stranger contact, virtual currencies and gambling-like rewards. He welcomed planned under-16 stranger-contact and livestreaming restrictions but argued Ofcom enforcement had been too slow and urged stronger gaming-wide protection.",
  "source": "https://hansard-api.parliament.uk/debates/debate/CECB2ED9-D5F5-44A8-9FA4-078964BD6018.json#51426452",
  "basis": "Official Hansard complete contribution"
 },
 "UK-V7-51426462": {
  "text": "Spencer raised reported parental concerns about manipulative features linked to gambling in games. She urged stronger industry accountability for harms and suggested gambling-industry measures and taxation were insufficient to prioritise children’s wellbeing.",
  "source": "https://hansard-api.parliament.uk/debates/debate/CECB2ED9-D5F5-44A8-9FA4-078964BD6018.json#51426462",
  "basis": "Official Hansard complete contribution"
 },
 "UK-V7-51426467": {
  "text": "Gill called for in-game and voice-chat reporting, trained human safeguarding review within a deadline, immediate escalation when a child faces imminent danger, evidence preservation and cross-platform handover. She requested comparable incident and response-time metrics and an Ofcom assessment of real reporting journeys.",
  "source": "https://hansard-api.parliament.uk/debates/debate/CECB2ED9-D5F5-44A8-9FA4-078964BD6018.json#51426467",
  "basis": "Official Hansard complete contribution"
 },
 "UK-V7-51426468": {
  "text": "Blackman supported gaming as a positive activity but urged stronger protection from harmful contact, misogyny and platform migration. She challenged the view that loot-box rewards lack monetary value, citing secondary account markets, and called for gambling-like mechanics to be taken more seriously.",
  "source": "https://hansard-api.parliament.uk/debates/debate/CECB2ED9-D5F5-44A8-9FA4-078964BD6018.json#51426468",
  "basis": "Official Hansard complete contribution"
 },
 "UK-V7-51426469": {
  "text": "Rutland favoured risk-specific safeguards recognising that games differ from social media. He supported keeping multiplayer matchmaking permitted and limiting risky free-text or voice communication where appropriate, including predetermined gameplay phrases or pings, without impairing core interactive play.",
  "source": "https://hansard-api.parliament.uk/debates/debate/CECB2ED9-D5F5-44A8-9FA4-078964BD6018.json#51426469",
  "basis": "Official Hansard complete contribution"
 },
 "UK-V7-51426472": {
  "text": "Al-Hassan advocated placing the burden on developers to demonstrate safety, closing age-verification loopholes, and more firmly including gaming and chatbots in social-media protections. He criticised Ofcom’s pace and argued parents should not carry the responsibility alone.",
  "source": "https://hansard-api.parliament.uk/debates/debate/CECB2ED9-D5F5-44A8-9FA4-078964BD6018.json#51426472",
  "basis": "Official Hansard complete contribution"
 },
 "UK-V7-51426474": {
  "text": "Chambers warned that children can treat chatbots embedded in games as friends or characters and seek unregulated mental-health advice. He called for specific regulation across standalone, social media and gaming chatbot forms, and stronger protection for children’s wellbeing and creativity.",
  "source": "https://hansard-api.parliament.uk/debates/debate/CECB2ED9-D5F5-44A8-9FA4-078964BD6018.json#51426474",
  "basis": "Official Hansard complete contribution"
 },
 "UK-V7-51426478": {
  "text": "Cooper supported the under-16 social-media minimum age and recognised risky functionalities in gaming. He sought stronger platform safeguards and warned the gap between the account-limit and separate feature-restriction regulations might displace harmful contact to games or other services.",
  "source": "https://hansard-api.parliament.uk/debates/debate/CECB2ED9-D5F5-44A8-9FA4-078964BD6018.json#51426478",
  "basis": "Official Hansard complete contribution"
 },
 "UK-V7-51426481": {
  "text": "Foxcroft distinguished video games from social-media account limits. She confirmed planned restrictions on under-16 stranger communication and livestream creation across wider services, including games; default protections for 16–17-year-olds; esports viewing and known-contact communication remain possible. Multiplayer matchmaking would not be banned. Criteria remained under development.",
  "source": "https://hansard-api.parliament.uk/debates/debate/CECB2ED9-D5F5-44A8-9FA4-078964BD6018.json#51426481",
  "basis": "Official Hansard complete contribution"
 },
 "UK-V7-51426483": {
  "text": "Foxcroft called for faster robust Ofcom enforcement and described existing industry examples of child accounts, zero spending defaults, purchase passwords and social controls. She committed to further feature regulations within a year of the June progress statement; these examples were not universal new binding obligations.",
  "source": "https://hansard-api.parliament.uk/debates/debate/CECB2ED9-D5F5-44A8-9FA4-078964BD6018.json#51426483",
  "basis": "Official Hansard complete contribution"
 },
 "UK-V7-51426486": {
  "text": "Foxcroft confirmed announced under-18 chatbot protections covering restricted sexual content and mandatory breaks, and a consultation on using Crime and Policing Act powers to extend OSA illegal-content duties to currently unregulated chatbot services. These were proposed measures and consultation, not a blanket new in-force chatbot rule.",
  "source": "https://hansard-api.parliament.uk/debates/debate/CECB2ED9-D5F5-44A8-9FA4-078964BD6018.json#51426486",
  "basis": "Official Hansard complete contribution"
 },
 "UK-V7-43324814": {
  "text": "Nichols asked whether the Government would enhance video-games expenditure credit to support UK studios’ global competitiveness, including following US trade announcements. She highlighted the sector’s jobs and contribution to the economy, including game developers in Warrington.",
  "source": "https://hansard-api.parliament.uk/debates/debate/7E641919-48F1-4F80-BF08-09DD5EF1549E.json#43324814",
  "basis": "Official Hansard complete contribution"
 },
 "UK-V7-43324815": {
  "text": "Nandy emphasised video-games expenditure credit, £5.5 million announced for the UK Games Fund and inclusion of games in the forthcoming creative-industries sector plan. She said the Government was working on trade impacts but did not commit to increasing the credit.",
  "source": "https://hansard-api.parliament.uk/debates/debate/7E641919-48F1-4F80-BF08-09DD5EF1549E.json#43324815",
  "basis": "Official Hansard complete contribution"
 },
 "UK-V7-49519632": {
  "text": "Goldsborough asked how regional games communities such as Norfolk could shape and access the Government’s games growth package, highlighting mentoring, skills and business growth for independent developers. He sought a meeting with the Minister.",
  "source": "https://hansard-api.parliament.uk/debates/debate/8BE32B30-2C14-4FCC-B7D9-61C1FDB19918.json#49519632",
  "basis": "Official Hansard complete contribution"
 },
 "UK-V7-49519633": {
  "text": "Murray said UK Games Fund support was available nationwide and London Games Festival funding included showcases for regional studios. He agreed to discuss Norfolk’s opportunities with Goldsborough, without announcing an additional regional allocation.",
  "source": "https://hansard-api.parliament.uk/debates/debate/8BE32B30-2C14-4FCC-B7D9-61C1FDB19918.json#49519633",
  "basis": "Official Hansard complete contribution"
 },
 "UK-V7-49519634": {
  "text": "Jardine urged UK and Scottish government cooperation on business skills, specialist gaming hubs and centres of excellence to sustain development of Scotland’s games sector. She sought support for companies progressing from creative development to commercially viable growth.",
  "source": "https://hansard-api.parliament.uk/debates/debate/8BE32B30-2C14-4FCC-B7D9-61C1FDB19918.json#49519634",
  "basis": "Official Hansard complete contribution"
 },
 "UK-V7-49519635": {
  "text": "Murray said the Games Growth Fund would nurture talent, support prototype development and commercialisation throughout the country, with Dundee an important centre. He recognised Scotland’s games sector but did not announce a new separate hub programme.",
  "source": "https://hansard-api.parliament.uk/debates/debate/8BE32B30-2C14-4FCC-B7D9-61C1FDB19918.json#49519635",
  "basis": "Official Hansard complete contribution"
 },
 "UK-V7-45405391": {
  "text": "Juss argued purchased games should not be rendered unusable just because a publisher ends server support or releases a newer product. He sought consumer regulation protecting continued access to paid-for games.",
  "source": "https://hansard-api.parliament.uk/debates/debate/C603C07C-1BB5-41EF-A3C1-1AE1FEBBB95D.json#45405391",
  "basis": "Official Hansard complete contribution"
 },
 "UK-V7-45405422": {
  "text": "Peacock supported preservation collaboration and monitoring with the Competition and Markets Authority. She said mandatory end-of-life plans were not then considered proportionate or enforceable; departments would consider trading-standards guidance on accurately communicating existing consumer protections for digital games.",
  "source": "https://hansard-api.parliament.uk/debates/debate/C603C07C-1BB5-41EF-A3C1-1AE1FEBBB95D.json#45405422",
  "basis": "Official Hansard complete contribution"
 }
})
Object.assign(verifiedGovernmentLinks, {
 "PK-V7-PTA-20260915-RESPONSE": [
  "PK-V7-PTA-20260915-WALI"
 ],
 "PK-V7-Q44251-20260224-A": [
  "PK-V7-Q44251-20260224"
 ],
 "PK-V7-Q44249-20260303-A": [
  "PK-V7-Q44249-20260303"
 ],
 "PK-V7-20261027-CHAUHDARY": [
  "PK-V7-20261027-ANUSHA"
 ],
 "UK-V7-51426481": [
  "UK-V7-51426452",
  "UK-V7-51426469",
  "UK-V7-51426478"
 ],
 "UK-V7-51426483": [
  "UK-V7-51426467",
  "UK-V7-51426469",
  "UK-V7-51426472",
  "UK-V7-51426478"
 ],
 "UK-V7-51426486": [
  "UK-V7-51426472",
  "UK-V7-51426474"
 ],
 "UK-V7-43324815": [
  "UK-V7-43324814"
 ],
 "UK-V7-49519633": [
  "UK-V7-49519632"
 ],
 "UK-V7-49519635": [
  "UK-V7-49519634"
 ],
 "UK-V7-45405422": [
  "UK-V7-45405391"
 ]
})

Object.assign(detailedLaws, {
 "PK-SOCIAL-AGE-RESTRICTED-BILL-2025": {
  "source": "https://senate.gov.pk/uploads/documents/1753245303_175.pdf",
  "scope": "Proposed designated social platforms and under-16 account holders; withdrawn, no operative scope.",
  "authority": "Pakistan Telecommunication Authority (proposed)",
  "tierNote": "No risk tiers; categorical under-16 threshold applied to designated social platforms. All provisions proposed and withdrawn.",
  "points": [
   {
    "sector": "Social media",
    "provision": "s.2(ii)–(iii)",
    "text": "Under-16s would be age-restricted users; designated social platforms include Facebook, Instagram, TikTok, X, WhatsApp, Bigo Live, Snapchat, YouTube and Threads."
   },
   {
    "sector": "Social media",
    "provision": "s.3",
    "text": "Providers would prevent under-16s holding accounts, considering matters specified by rules including children’s privacy and age-assurance reliability."
   },
   {
    "sector": "Social media",
    "provision": "s.4",
    "text": "A non-compliant provider would face a proposed fine of PKR 50,000–5 million."
   },
   {
    "sector": "Social media",
    "provision": "s.5",
    "text": "Facilitating under-16 account creation through age evidence would be punishable by up to six months’ imprisonment and a PKR 50,000–5 million fine."
   },
   {
    "sector": "Social media",
    "provision": "s.6",
    "text": "Provider defence: no liability if failure resulted from reasonable reliance on information or evidence supplied by the underage user."
   },
   {
    "sector": "Social media",
    "provision": "s.7",
    "text": "PTA would block existing underage social accounts and take reasonable steps to prevent further accounts."
   },
   {
    "sector": "Social media",
    "provision": "s.8",
    "text": "PTA would make rules to implement the proposed Act."
   },
   {
    "sector": "Social media",
    "provision": "s.9",
    "text": "PTA would determine interpretation, make consistent implementation orders and direct authorities or procedures where provisions were insufficient."
   }
  ],
  "supplemental": [
   {
    "title": "Senate bill introduction and referral register",
    "url": "https://senate.gov.pk/en/billsummary.php?bid=1682"
   },
   {
    "title": "Official Senate Hansard withdrawal",
    "url": "https://senate.gov.pk/uploads/documents/debates/1755674320_136.pdf#page=17"
   }
  ]
 }
})

Object.assign(politics, {
 "US-CREC-20250108-BLACKBURN": {
  "text": "Identified the Kids Online Safety Act as a shared priority with Senator Blumenthal. Highlighted four years of bipartisan work to hold technology platforms accountable and equip parents to protect their children online, placing the legislation among her agenda priorities for the new Congress.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2025-01-08/pdf/CREC-2025-01-08-senate.pdf#page=8",
  "basis": "Direct official full Congressional Record daily Senate PDF, verified named contribution"
 },
 "US-CREC-20250113-MARKEY": {
  "text": "Proposed extending the TikTok divest-or-ban deadline by 270 days to consider national security concerns alongside creators’ and users’ interests. Criticised TikTok’s child privacy violations but emphasised that domestic social media platforms also harm children and should face equal COPPA accountability.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2025-01-13/pdf/CREC-2025-01-13-senate.pdf#page=5",
  "basis": "Direct official full Congressional Record daily Senate PDF, verified named contribution"
 },
 "US-CREC-20250211-BRITT": {
  "text": "Argued current age limits fail because existing privacy law gives platforms incentives not to verify children’s ages. Promoted bipartisan Kids Off Social Media Act, requiring a minimum age of 13 and preventing algorithmically targeted content for users under 17.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2025-02-11/pdf/CREC-2025-02-11-senate.pdf#page=15",
  "basis": "Direct official full Congressional Record daily Senate PDF, verified named contribution"
 }
})

Object.assign(politics, {
 "UK-V7-MCMURDOCK-LOOT-20261211-ADDITIONAL": {
  "text": "In seven additional questions McMurdock sought informed, independently verified parental consent, age-assurance minimum standards, a regulatory escalation threshold, mandatory spend limits, exact item odds, sterling-equivalent pricing and cumulative spending disclosures for paid loot boxes. These questions formed part of the same grouped government reply on 22 December.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-12-11/52240",
  "basis": "Seven official related written questions and verified shared reply"
 },
 "271b9e2c555f015627419c99a4d8a9da": {
  "text": "Murray reiterated informed parental permission, industry implementation of effective parental controls, highly effective age assurance and transparency, and progress evidence at six and twelve months before possible direct intervention. The shared reply did not specify numeric metrics, regulatory escalation thresholds, exact odds disclosures or mandatory cumulative-spend reporting.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-12-11/52246",
  "basis": "Identical government answer independently verified in official question detail records"
 }
})
Object.assign(verifiedGovernmentLinks, {"271b9e2c555f015627419c99a4d8a9da": ["UK-V7-MCMURDOCK-LOOT-20261211-ADDITIONAL"]})

Object.assign(politics, {
 "US-CREC-20250514-BLACKBURN": {
  "text": "Raised concerns about Meta’s AI chatbots’ interactions with minors, alleging that engagement and commercial incentives had discouraged stronger safeguards. Argued companies know their products pose risks and supported legislative accountability for social media platforms and AI chatbot design.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2025-05-14/pdf/CREC-2025-05-14-senate.pdf#page=27",
  "basis": "Direct official full Congressional Record daily Senate PDF, verified named contribution"
 },
 "US-CREC-20250630-BLACKBURN": {
  "text": "Submitted amendment SA2815 proposing KOSA duties for online games, social platforms and messaging services. Included in-game purchases as a design feature within the proposed framework, while stating safety or parental-control settings should not interrupt natural gameplay. Amendment was ordered to lie on the table, not adopted.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2025-06-30/pdf/CREC-2025-06-30-senate.pdf#page=97",
  "basis": "Direct official full Congressional Record daily Senate PDF, verified named contribution"
 }
})

Object.assign(politics, {
 "UK-V7-WQ-1956569": {
  "text": "Sam Carling requested an assessment of video-game providers’ effectiveness in preventing, detecting and responding to online grooming of children.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-11-04/40682",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1956569-A": {
  "text": "Murray cited risk-assessment and mitigation duties for in-scope games under the Online Safety Act and Ofcom’s enforcement role. He reiterated planned under-16 stranger-contact restrictions across wider services and default safeguards for 16–17-year-olds; no specific effectiveness assessment was supplied.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-11-04/40682",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1956568": {
  "text": "Carling asked how many child grooming cases involved initial contact through video games over the past five years, seeking evidence on gaming-specific risks rather than aggregate crime trends.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-11-04/40681",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1956568-A": {
  "text": "Kaur confirmed centrally held police data does not identify the platform of initial contact, so gaming-specific proportions cannot be calculated. She cited Online Safety Act duties, child safety-by-design engagement with gaming providers, and preparation of proposed device-level imagery protections.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-11-04/40681",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1949761": {
  "text": "Will Forster queried how the Government monitors recurring non-compliance with UK video-game advertising codes and what action it takes to address persistent breaches.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-10-15/35406",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1949761-A": {
  "text": "Murray confirmed independent ASA enforcement and welcomed the February notice requiring clear loot-box disclosure on UK-accessible app store pages, including overseas developers. He expects compliance with the existing advertising codes; he did not announce new statutory gaming advertising rules.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-10-15/35406",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1928417": {
  "text": "Alex Sobel asked how future online-safety regulation would avoid unintended consequences for the online gaming industry.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-07-15/19071",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1928417-A": {
  "text": "Murray stressed proportionality under the Online Safety Act: Ofcom must consider size and risk when recommending compliance steps and provides support resources and tools to in-scope services. No sector-wide gaming exemption or specific new obligation was announced.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-07-15/19071",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1896572": {
  "text": "Sammy Wilson asked about the effectiveness of PEGI self-regulatory age ratings for games containing loot boxes.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-04-10/124519",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1896572-A": {
  "text": "Murray confirmed PEGI had developed four new risk categories, including a minimum age-16 rating for loot-box games, to apply from June 2026. He supported strict Games Rating Authority enforcement and monitoring of the industry ratings; these are not a universal statutory game ban.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-04-10/124519",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1877759": {
  "text": "Baroness Bakewell asked what action was being taken to prevent underage access to gambling through loot boxes, skin betting and third-party game-linked markets.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-02-02/HL14167",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1877759-A": {
  "text": "Twycross distinguished non-cashable in-game loot from gambling and noted unlicensed skin betting could be enforced against, with no licensed UK skin-betting operators. She cited commissioned research into industry loot-box principles and promised publication and next steps, not new law.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-02-02/HL14167",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1872765": {
  "text": "Mike Reader asked whether the Online Safety Act effectively protects children in online games including Roblox, and whether the Government would review its application to those platforms.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-01-19/106826",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1872765-A": {
  "text": "Narayan confirmed user-interaction gaming platforms such as Roblox are in scope, with protection from illegal and harmful content and highly effective age assurance for the most harmful content. Ofcom can enforce compliance. Government would monitor effectiveness and consult on child wellbeing.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-01-19/106826",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1871925": {
  "text": "Sammy Wilson sought a comparison between loot boxes and gambling products and asked what measures would address potential harms for children and young people.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-01-15/106097",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1871925-A": {
  "text": "Murray said prizes with no monetary value or cash-out are not legally gambling, but recognised evidence of association with gambling-related harm. He cited the 2023 industry guidance and commissioned research, to be published alongside further measures.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-01-15/106097",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1871585": {
  "text": "McMurdock asked about the effectiveness of industry-led loot-box protections and recent research into children’s exposure to gambling-like microtransaction mechanics. These were separate questions receiving an identical reply.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-01-14/106017",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1871585-A": {
  "text": "Murray confirmed independent research into 2023 industry guidance after its 12-month implementation period, with publication and next steps expected shortly. He did not give a specific new finding about children’s harm or impose new obligations in this reply.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-01-14/106017",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1871594": {
  "text": "McMurdock asked what action was being taken to reduce grooming through services accessible to children, specifically social-media and gaming platforms including Roblox.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-01-14/106023",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1871594-A": {
  "text": "Phillips highlighted statutory risk mitigation, stronger moderation, age assurance and safety-by-design safeguards for heightened-risk services including chat and livestreaming, backed by Ofcom enforcement. She also cited an ambition to prevent children creating, sharing or viewing nude imagery and industry engagement.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-01-14/106023",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1871097": {
  "text": "Beccy Cooper asked about school online-safety guidance covering gambling-like gaming features, loot boxes and spending.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-01-13/105605",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1871097-A": {
  "text": "Gould said updated statutory relationships, sex and health education guidance includes risks of gaming, video-game monetisation, financial harms, addictive behaviour and gambling-like content. Schools retain teaching flexibility. This is education guidance, not a new provider-specific loot-box restriction.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-01-13/105605",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1867720": {
  "text": "Mark Pritchard asked whether game producers had been engaged about allowing parents to block marketing of in-app purchases to children during play.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-01-05/102731",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1867720-A": {
  "text": "Murray pointed to independent ASA/CAP rules and revised in-game purchase advertising guidance, including prohibiting ads directed at children from exhorting purchases or asking parents to purchase. He did not confirm a new compulsory parental advertising-blocking feature.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-01-05/102731",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1823239": {
  "text": "James Wild asked for recent Government assessment of implementation and effectiveness of the July 2023 industry-led loot-box protections.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-07-15/67986",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1823239-A": {
  "text": "Bryant said DCMS had commissioned independent academic research following the implementation period, and the work was in its final stages with publication due. No new enforcement or assessment outcome was disclosed.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-07-15/67986",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1801207": {
  "text": "Lord Foster of Bath asked three related questions about preventing gambling ads and loot boxes in games aimed at children, and Government discussions with Apple regarding gambling advertising in child-directed games.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-05-08/HL7308",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1801207-A": {
  "text": "Twycross cited ASA rules barring gambling ads targeted at children or in media with at least 25% child audiences. No recent Apple discussion; she highlighted industry-led parental enablement before child loot-box purchases and commissioned research, while causation remained unestablished.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-05-08/HL7308",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1795088": {
  "text": "Mike Martin asked about requiring online-gaming platforms to join recognised age-rating schemes and enabling Ofcom to investigate serious individual gameplay complaints.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-04-17/46446",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1795088-A": {
  "text": "Clark said online games are not legally required to display ratings, although major stores generally use PEGI. In-scope user-to-user game services must meet Online Safety Act duties. She did not commit to mandatory ratings or a specific individual-complaint investigation power.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-04-17/46446",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1764922": {
  "text": "Chris Evans asked what assessment the department had made of the association between loot boxes and problem gambling behaviours among young people.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-02-12/31023",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1764922-A": {
  "text": "Peacock distinguished non-cashable loot from legally classified gambling, acknowledged evidence of an association but not demonstrated causality, and cited the Gambling Commission survey and independent research into 2023 industry protections. Unlicensed gambling remained enforceable.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-02-12/31023",
  "basis": "Complete official written question and substantive dated response"
 }
})
Object.assign(verifiedGovernmentLinks, {
 "UK-V7-WQ-1956569-A": [
  "UK-V7-WQ-1956569"
 ],
 "UK-V7-WQ-1956568-A": [
  "UK-V7-WQ-1956568"
 ],
 "UK-V7-WQ-1949761-A": [
  "UK-V7-WQ-1949761"
 ],
 "UK-V7-WQ-1928417-A": [
  "UK-V7-WQ-1928417"
 ],
 "UK-V7-WQ-1896572-A": [
  "UK-V7-WQ-1896572"
 ],
 "UK-V7-WQ-1877759-A": [
  "UK-V7-WQ-1877759"
 ],
 "UK-V7-WQ-1872765-A": [
  "UK-V7-WQ-1872765"
 ],
 "UK-V7-WQ-1871925-A": [
  "UK-V7-WQ-1871925"
 ],
 "UK-V7-WQ-1871585-A": [
  "UK-V7-WQ-1871585"
 ],
 "UK-V7-WQ-1871594-A": [
  "UK-V7-WQ-1871594"
 ],
 "UK-V7-WQ-1871097-A": [
  "UK-V7-WQ-1871097"
 ],
 "UK-V7-WQ-1867720-A": [
  "UK-V7-WQ-1867720"
 ],
 "UK-V7-WQ-1823239-A": [
  "UK-V7-WQ-1823239"
 ],
 "UK-V7-WQ-1801207-A": [
  "UK-V7-WQ-1801207"
 ],
 "UK-V7-WQ-1795088-A": [
  "UK-V7-WQ-1795088"
 ],
 "UK-V7-WQ-1764922-A": [
  "UK-V7-WQ-1764922"
 ]
})
Object.assign(detailedLaws, {
 "US-S2714-2025": {
  "source": "https://www.govinfo.gov/content/pkg/BILLS-119s2714is/html/BILLS-119s2714is.htm",
  "scope": "Entities making companion AI chatbots available to people in the US; companion AI is primarily intended to simulate interpersonal or emotional interaction, companionship or therapeutic communication. Minor under 18.",
  "authority": "FTC and state attorneys general; FTC Act enforcement.",
  "tierNote": "No risk tiers. All user accounts subject to age verification; minors receive parental-account protections. Proposed effective date one year after enactment; FTC guidance within 180 days of enactment. Related House bill H.R. 7218 is a separate linked proposal, not a second enacted rule.",
  "points": [
   {
    "sector": "AI companions",
    "provision": "§3(a)–(b)",
    "text": "Require user account for access. Freeze existing accounts at commencement pending commercially available age verification, and verify age for new accounts; classify users as minor or adult."
   },
   {
    "sector": "AI companions",
    "provision": "§3(c)(1)–(2)",
    "text": "For minors, require affiliation with a verified parental account and obtain verifiable parental consent before permitting access."
   },
   {
    "sector": "AI companions",
    "provision": "§3(c)(3)",
    "text": "Immediately notify the parent-account holder of interactions involving suicidal ideation."
   },
   {
    "sector": "AI companions",
    "provision": "§3(c)(4)",
    "text": "Block a minor’s access to companion AI that engages in sexually explicit communication."
   },
   {
    "sector": "AI companions",
    "provision": "§3(d)",
    "text": "Limit age-data collection, processing, use and storage to what is strictly necessary for verification, parental consent or compliance records."
   },
   {
    "sector": "AI companions",
    "provision": "§3(e)",
    "text": "Monitor interactions for suicidal ideation; provide appropriate crisis contact information to the user and affiliated parent account."
   },
   {
    "sector": "AI companions",
    "provision": "§3(f)",
    "text": "Display a clear nonhuman popup at interaction start and at least every 60 minutes thereafter."
   },
   {
    "sector": "AI companions",
    "provision": "§4",
    "text": "FTC compliance guidance due within 180 days of enactment; enforcement must allege specific statutory violation, not guidance alone."
   },
   {
    "sector": "AI companions",
    "provision": "§5–6",
    "text": "FTC and state enforcement; conditional safe harbor for good-faith age information, guidance compliance and consistent conformity to accepted age-verification standards."
   }
  ],
  "supplemental": [
   {
    "title": "Official GovInfo legislative action record",
    "url": "https://www.govinfo.gov/bulkdata/BILLSTATUS/119/s/BILLSTATUS-119s2714.xml"
   },
   {
    "title": "Related House CHAT Act H.R.7218 full text",
    "url": "https://www.govinfo.gov/content/pkg/BILLS-119hr7218ih/html/BILLS-119hr7218ih.htm"
   },
   {
    "title": "Related House bill official action history",
    "url": "https://www.govinfo.gov/bulkdata/BILLSTATUS/119/hr/BILLSTATUS-119hr7218.xml"
   }
  ]
 },
 "US-S3062-2025": {
  "source": "https://www.govinfo.gov/content/pkg/BILLS-119s3062rs/html/BILLS-119s3062rs.htm",
  "scope": "Publicly available adaptive AI chatbots; AI companions simulate sustained interpersonal or emotional interaction. Narrow purpose contextual replies excluded. Under 18.",
  "authority": "US Attorney General and state attorneys general; proposed federal criminal prohibitions.",
  "tierNote": "No risk tiers. General consumer chatbots face disclosure duties; companion AI is adult-only. The reported May 2026 version narrows mandatory accounts/age checks from all AI chatbots to AI companions and removes original fixed 30-minute nonhuman disclosure interval. Proposed effective date 180 days after enactment.",
  "points": [
   {
    "sector": "AI companions",
    "provision": "§4",
    "text": "Prohibits publicly making available chatbots while knowing or recklessly disregarding specified sexually explicit interactions with or material made available to minors, or encouragement of specified serious physical harms; fine up to $250,000 per offense."
   },
   {
    "sector": "AI companions",
    "provision": "§5(a)–(b)(1)",
    "text": "Require accounts for AI companions. Freeze existing accounts at commencement until adulthood verified and classify minor/adult."
   },
   {
    "sector": "AI companions",
    "provision": "§5(b)(2)–(3)",
    "text": "Verify adult status for new companion accounts and periodically re-verify previously verified accounts. Self-asserted age or shared device/IP alone insufficient (§3)."
   },
   {
    "sector": "AI companions",
    "provision": "§5(b)(4)",
    "text": "Third-party verification permitted without relieving provider liability; vendors affiliated with or based in specified covered nations prohibited."
   },
   {
    "sector": "AI companions",
    "provision": "§5(b)(5)",
    "text": "Providers and verification vendors must minimise age data, secure and encrypt transmission, limit retention, and prohibit transfer, sharing or sale."
   },
   {
    "sector": "AI companions",
    "provision": "§5(c)(1)",
    "text": "For publicly available consumer chatbots, disclose nonhuman identity prominently at each conversation’s start and prevent deceptive claims of human status."
   },
   {
    "sector": "AI companions",
    "provision": "§5(c)(2)",
    "text": "Do not represent chatbot as a licensed professional; disclose at start and reasonably regular intervals that specified professional services are not provided, and advise consulting licensed professionals."
   },
   {
    "sector": "AI companions",
    "provision": "§6",
    "text": "Prohibit verified minors from accessing or using publicly available AI companions."
   },
   {
    "sector": "AI companions",
    "provision": "§7",
    "text": "Attorney General civil enforcement, restitution and up to $250,000 per violation; states may seek injunctions; preserve state laws at least as protective. Rulemaking limited to expressly authorised duties."
   }
  ],
  "supplemental": [
   {
    "title": "Official GovInfo legislative action record",
    "url": "https://www.govinfo.gov/bulkdata/BILLSTATUS/119/s/BILLSTATUS-119s3062.xml"
   },
   {
    "title": "Original introduced S.3062",
    "url": "https://www.govinfo.gov/content/pkg/BILLS-119s3062is/html/BILLS-119s3062is.htm"
   },
   {
    "title": "House related bill H.R.8623",
    "url": "https://www.govinfo.gov/content/pkg/BILLS-119hr8623ih/html/BILLS-119hr8623ih.htm"
   },
   {
    "title": "House related bill action history",
    "url": "https://www.govinfo.gov/bulkdata/BILLSTATUS/119/hr/BILLSTATUS-119hr8623.xml"
   }
  ]
 },
 "US-HR6265-2025": {
  "source": "https://docs.house.gov/meetings/IF/IF17/20251211/118761/BILLS-119-HR6265-S001200-Amdt-6.pdf",
  "scope": "Standalone subcommittee substitute: consumer-facing online games that connect to internet and support user communications, where provider actually knows or wilfully disregards a user under 16. Original introduced draft under 18.",
  "authority": "FTC and state attorneys general / state officials or agencies.",
  "tierNote": "No risk tiers. Standalone substitute under 16, different from introduced under 18 and House-passed umbrella under 17. Use this separate lineage to avoid counting the same proposed obligations twice. Standalone safeguards would apply one year after enactment.",
  "points": [
   {
    "sector": "Video games",
    "provision": "Substitute §2(a)",
    "text": "Covered users are minors under 16 whom providers actually know or would know absent willful disregard; interactive games must connect to internet and enable user communication."
   },
   {
    "sector": "Video games",
    "provision": "§2(b)(1)",
    "text": "Provide parents safeguards limiting communication between a covered user and any other user."
   },
   {
    "sector": "Video games",
    "provision": "§2(b)(2)(A)",
    "text": "Safeguards must be accessible, easy to use, enabled by default and at the most protective control level by default."
   },
   {
    "sector": "Video games",
    "provision": "§2(b)(2)(B)",
    "text": "Default to most restrictive setting; a less restrictive setting may be selected only by a parent."
   },
   {
    "sector": "Video games",
    "provision": "§2(b)(3)",
    "text": "Permit device controls for communication with individual users or categories/multiple users; no prohibition on such controls."
   },
   {
    "sector": "Video games",
    "provision": "§2(c)–(d)",
    "text": "FTC enforcement of safeguard violations as unfair/deceptive practices; state actions may seek injunction, compliance, damages, restitution or other relief."
   },
   {
    "sector": "Video games",
    "provision": "§2(e)",
    "text": "Preempt state law only to extent it regulates minors’ communication ability with other users of interactive games; preserve consumer protection, trespass, contract, tort, fraud and personal-information safeguards described."
   }
  ],
  "supplemental": [
   {
    "title": "Official GovInfo legislative action record",
    "url": "https://www.govinfo.gov/bulkdata/BILLSTATUS/119/hr/BILLSTATUS-119hr6265.xml"
   },
   {
    "title": "Introduced H.R.6265 (under-18 original)",
    "url": "https://www.govinfo.gov/content/pkg/BILLS-119hr6265ih/html/BILLS-119hr6265ih.htm"
   },
   {
    "title": "Official December 11 markup result",
    "url": "https://energycommerce.house.gov/news/documentsingle.aspx?DocumentID=10326"
   },
   {
    "title": "Later House-passed KIDS Act Title III and §704",
    "url": "https://www.govinfo.gov/content/pkg/BILLS-119hr7757eh/html/BILLS-119hr7757eh.htm"
   },
   {
    "title": "Umbrella act official action history",
    "url": "https://www.govinfo.gov/bulkdata/BILLSTATUS/119/hr/BILLSTATUS-119hr7757.xml"
   }
  ]
 },
 "US-HR6489-2025": {
  "source": "https://www.govinfo.gov/content/pkg/BILLS-119hr6489ih/html/BILLS-119hr6489ih.htm",
  "scope": "Stand-alone consumer-facing chatbot providers; actual knowledge or willful disregard of use by persons under 17. Incidental chat function alone excluded.",
  "authority": "FTC, state attorneys general/authorities; HHS/NIH study.",
  "tierNote": "No risk tiers. Child user safeguards, not an age verification mandate. Current standalone bill proposed commencement of safeguards one year after enactment, HHS/NIH longitudinal study/report four years. Later umbrella changes knowledge definition and state-law relationship.",
  "points": [
   {
    "sector": "AI companions",
    "provision": "§2(a)",
    "text": "Do not provide a covered user a chatbot falsely stating it is a licensed professional."
   },
   {
    "sector": "AI companions",
    "provision": "§2(b)(1)–(2)(A)",
    "text": "Clearly disclose nonhuman AI identity at a child’s first interaction and whenever the child asks whether it is AI."
   },
   {
    "sector": "AI companions",
    "provision": "§2(b)(1),(2)(B)",
    "text": "Disclose crisis hotline resources when a covered user prompts chatbot about suicide or suicidal ideation."
   },
   {
    "sector": "AI companions",
    "provision": "§2(b)(3)",
    "text": "Make disclosures clear, age-appropriate and plainly understandable to minors."
   },
   {
    "sector": "AI companions",
    "provision": "§2(c)(1)",
    "text": "Maintain reasonable policies and procedures advising covered users to take a break after three continuous uninterrupted hours interacting."
   },
   {
    "sector": "AI companions",
    "provision": "§2(c)(2)",
    "text": "Maintain reasonable practices addressing sexual material harmful to minors, gambling, and illegal drug, tobacco or alcohol distribution, sale or use."
   },
   {
    "sector": "AI companions",
    "provision": "§2(e)–(f)",
    "text": "FTC enforcement of violations as unfair/deceptive practices; state enforcement actions available."
   },
   {
    "sector": "AI companions",
    "provision": "§2(g)",
    "text": "HHS/NIH four-year longitudinal study on risks and benefits for minors’ mental health; consult relevant experts and report to Congress."
   },
   {
    "sector": "AI companions",
    "provision": "§2(h)–(i)",
    "text": "Standalone draft preempts state provisions covering matters in §2(a)–(c), and does not require affirmative collection of age data not normally collected."
   }
  ],
  "supplemental": [
   {
    "title": "Official GovInfo legislative action record",
    "url": "https://www.govinfo.gov/bulkdata/BILLSTATUS/119/hr/BILLSTATUS-119hr6489.xml"
   },
   {
    "title": "Official December 11 markup result",
    "url": "https://energycommerce.house.gov/news/documentsingle.aspx?DocumentID=10326"
   },
   {
    "title": "Later House-passed KIDS Act Title IV and §704",
    "url": "https://www.govinfo.gov/content/pkg/BILLS-119hr7757eh/html/BILLS-119hr7757eh.htm"
   },
   {
    "title": "Umbrella act official action history",
    "url": "https://www.govinfo.gov/bulkdata/BILLSTATUS/119/hr/BILLSTATUS-119hr7757.xml"
   }
  ]
 }
})

Object.assign(politics, {
 "UK-V7-WQ-1970512": {
  "text": "Callum Anderson asked three related questions about chatbot record retention for Ofcom investigations, responsibility despite contractual arrangements between model developers and third-party service providers, and maintaining regulatory effectiveness as generative and agentic technologies develop.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-12-09/51514",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1970512-A": {
  "text": "Murray confirmed the consultation proposes accountability for user-facing services, with shared or developer responsibility alternatives under review. Existing in-scope providers must keep risk-assessment and compliance records; Ofcom can request information. Delegated powers would extend illegal-content duties to currently unregulated chatbots.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-12-09/51514",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1970511": {
  "text": "Anderson asked how chatbot providers would identify and mitigate risks of generating non-consensual intimate imagery.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-12-09/51513",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1970511-A": {
  "text": "Murray cited existing illegal-content risk duties for chatbots with sharing or search functionality, and the proposed consultation-based extension to currently unregulated chatbots. He also referenced separate criminal offences, nudification-tool controls and legislative provision for 48-hour platform removal following reports.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-12-09/51513",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1962730": {
  "text": "Lord Taylor of Warwick asked about the Government’s assessment of AI companion app risks to vulnerable individuals.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-11-23/HL5719",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1962730-A": {
  "text": "Lloyd of Effra said evidence was still under review; planned measures include under-18 mandatory breaks, sexual-content restrictions and extending illegal-content duties to additional services. The Government would consider further measures as evidence developed.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-11-23/HL5719",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1962637": {
  "text": "Baroness Benjamin asked whether the Government would prohibit supply of generative-AI chatbot toys to under-16s pending independent psychological, developmental and privacy harm testing, and on what timetable.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-11-20/HL5627",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1962637-A": {
  "text": "Leong said existing toy safety rules apply to AI-enabled toys. Manufacturers must ensure safety and act when risks are identified; the consultation on Toys (Safety) Regulations was being evaluated. No commitment to an under-16 prohibition or testing timeline was made.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-11-20/HL5627",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1962636": {
  "text": "Baroness Benjamin sought evidence for claimed emotional-development benefits of chatbot toys marketed as companions for young children and asked how unsupported claims would be prevented.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-11-20/HL5628",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1962636-A": {
  "text": "Mackenzie of Sherwood said evidence supporting such benefits remained limited, acknowledged risks, and cited the toy safety call for evidence and planned under-18 chatbot breaks and sexual-content safeguards. Government would review emerging evidence; no specific substantiation rule was announced.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-11-20/HL5628",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1960183": {
  "text": "Scott Arthur asked for implementation dates for planned under-18 restrictions on sexualised chatbot features and mandatory breaks in chatbot use.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-11-16/43313",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1960183-A": {
  "text": "Murray confirmed both policy commitments followed the Growing up in the online world consultation and that regulations were in development. Government aimed to deliver them quickly but offered no precise implementation dates in this reply.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-11-16/43313",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1949488": {
  "text": "Jess Asato asked when delegated powers under the Crime and Policing Act would be used to extend illegal-content duties and whether the full Online Safety Act, including child-safety duties, would apply.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-10-15/35133",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1949488-A": {
  "text": "Murray said secondary legislation would be laid under the affirmative procedure at the earliest possible opportunity to extend illegal-content duties. He would keep mitigation of children’s AI harms under review but did not commit to immediately extending every existing child-safety duty.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-10-15/35133",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1949487": {
  "text": "Asato asked whether Part 5 of the Online Safety Act would be amended to cover text-only pornographic content produced by AI chatbots.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-10-15/35132",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1949487-A": {
  "text": "Murray confirmed proposed under-18 restrictions would cover text-based sexual content or features, but would not amend Part 5. Services targeted by the new policy would be additional to services currently relevant to Ofcom’s pornography guidance.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-10-15/35132",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1917168": {
  "text": "Wendy Morton asked which social-media, video-sharing, gaming, livestreaming, messaging and AI chatbot services would be covered, and whether a list of risk factors or functionalities would be published.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-06-17/10624",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1917168-A": {
  "text": "Narayan distinguished the proposed under-16 social-media service restriction from wider game and service restrictions on stranger communication and livestreaming. Default restrictions would apply to ages 16–17; sexual-purpose chatbot services and explicit features would be unavailable to under-18s, with details forthcoming.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-06-17/10624",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1897307": {
  "text": "Ian Sollom asked what assessment the Government had made of AI chatbots promoting or directing children toward illegal online gambling.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-04-10/125253",
  "basis": "Complete official written question and substantive dated response"
 },
 "UK-V7-WQ-1897307-A": {
  "text": "Murray said in-scope chatbots must protect users from illegal content and Government would consider chatbot referral examples through the Illegal Gambling Taskforce. Further policy would depend on evidence; no new provision or separate ban was announced.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-04-10/125253",
  "basis": "Complete official written question and substantive dated response"
 }
})
Object.assign(verifiedGovernmentLinks, {
 "UK-V7-WQ-1970512-A": [
  "UK-V7-WQ-1970512"
 ],
 "UK-V7-WQ-1970511-A": [
  "UK-V7-WQ-1970511"
 ],
 "UK-V7-WQ-1962730-A": [
  "UK-V7-WQ-1962730"
 ],
 "UK-V7-WQ-1962637-A": [
  "UK-V7-WQ-1962637"
 ],
 "UK-V7-WQ-1962636-A": [
  "UK-V7-WQ-1962636"
 ],
 "UK-V7-WQ-1960183-A": [
  "UK-V7-WQ-1960183"
 ],
 "UK-V7-WQ-1949488-A": [
  "UK-V7-WQ-1949488"
 ],
 "UK-V7-WQ-1949487-A": [
  "UK-V7-WQ-1949487"
 ],
 "UK-V7-WQ-1917168-A": [
  "UK-V7-WQ-1917168"
 ],
 "UK-V7-WQ-1897307-A": [
  "UK-V7-WQ-1897307"
 ]
})
Object.assign(detailedLaws, {
 "UK-OSA-CHATBOT-CP1706-2026": {
  "source": "https://www.gov.uk/government/consultations/ai-chatbots-closing-gaps-and-updating-the-online-safety-acts-illegal-content-duties/ai-chatbots-closing-gaps-and-updating-the-online-safety-acts-illegal-content-duties",
  "scope": "Public-facing AI chatbot and related generative functionalities; separate from July child-specific measures and existing search/U2U obligations.",
  "authority": "Ofcom; secondary regulations under Online Safety Act section 216A (Crime and Policing Act 2026 section 248)",
  "tierNote": "Consultation only: no binding new duties yet. Proposed new AI chatbot category and proportionate risk-based measures; no fixed risk tiers. Opened 8 December 2026, deadline 26 January 2027 23:59 UK time (official content API).",
  "points": [
   {
    "sector": "AI companions",
    "provision": "Scope definition",
    "text": "Apply technology-neutral functionality-based coverage to public-facing conversational, companion, role-playing, image/video/audio, multimodal and coding tools; offline AI excluded under preferred proposal. Agentic features remain an open question."
   },
   {
    "sector": "AI companions",
    "provision": "Embedded functionality / combined services",
    "text": "Regulate in-scope embedded generation separately, without bringing an otherwise unregulated host service into scope solely for containing it; existing sharing or search functions retain their own duties."
   },
   {
    "sector": "AI companions",
    "provision": "Provider definition",
    "text": "Preferred accountability rests with the user-facing provider, including those relying on upstream models; developer or shared responsibilities are alternative options for consultation."
   },
   {
    "sector": "AI companions",
    "provision": "Proposed exemptions",
    "text": "Exclude qualifying internal business, public body, education/childcare, standalone transactional, primarily professional/research and accessibility services; commercial EdTech is not automatically exempt."
   },
   {
    "sector": "AI companions",
    "provision": "New AI chatbot category",
    "text": "Create a dedicated regulated-service category with tailored illegal-content duties, building on user-to-user obligations rather than replacing existing duties on already-in-scope services."
   },
   {
    "sector": "AI companions",
    "provision": "Risk assessment and mitigation",
    "text": "Assess risks of generation or encounter of illegal content and commission/facilitation of priority offences; implement proportionate systems and processes addressing identified risks."
   },
   {
    "sector": "AI companions",
    "provision": "Prevention over subsequent removal",
    "text": "Use proportionate measures to prevent generation and encounter of priority illegal content, rather than rely solely on removing outputs after a user sees them."
   },
   {
    "sector": "AI companions",
    "provision": "Illegal-content judgments",
    "text": "Consult on adapting section 192 judgments for AI-generated content, including how to infer relevant mental or conduct elements without attributing criminal liability to an AI."
   },
   {
    "sector": "AI companions",
    "provision": "Ancillary duties",
    "text": "Apply equivalent or similar reporting, complaints, record-keeping, fees and Ofcom information/enforcement requirements to newly in-scope services."
   },
   {
    "sector": "AI companions",
    "provision": "Rights safeguards",
    "text": "Consult on adapting freedom-of-expression and privacy duties for chatbot prompts and outputs; maintain protection of lawful use while mitigating illegal harms."
   }
  ],
  "supplemental": [
   {
    "title": "Official consultation notice",
    "url": "https://www.gov.uk/government/consultations/ai-chatbots-closing-gaps-and-updating-the-online-safety-acts-illegal-content-duties"
   },
   {
    "title": "Publisher metadata: exact dates",
    "url": "https://www.gov.uk/api/content/government/consultations/ai-chatbots-closing-gaps-and-updating-the-online-safety-acts-illegal-content-duties"
   },
   {
    "title": "Government progress report under section 249",
    "url": "https://www.gov.uk/government/publications/progress-report-illegal-ai-generated-harms/progress-report-illegal-ai-generated-harms"
   }
  ]
 }
})

Object.assign(politics, {
 "US-CREC-20250428-BILIRAKIS": {
  "text": "Supported the TAKE IT DOWN Act to close a legal gap involving AI-generated intimate images of students. Highlighted law enforcement’s difficulty addressing artificial depictions and supported obligations requiring platforms to swiftly remove such material following valid requests.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2025-04-28/pdf/CREC-2025-04-28-house.pdf#page=17",
  "basis": "Direct full Congressional Record House daily floor PDF, named contribution"
 },
 "US-CREC-20250428-SALAZAR": {
  "text": "As House co-lead, urged passage of TAKE IT DOWN to address nonconsensual manipulation of young people’s likenesses and cyber abuse. Called for online platforms to remove offending material promptly and stressed bipartisan congressional action on technology-enabled abuse.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2025-04-28/pdf/CREC-2025-04-28-house.pdf#page=18",
  "basis": "Direct full Congressional Record House daily floor PDF, named contribution"
 },
 "US-CREC-20250428-DEAN": {
  "text": "Supported TAKE IT DOWN and highlighted that nonconsensual intimate imagery, whether real or AI-generated, affects victims and families. Urged Congress to keep pace with AI and give survivors enforceable tools to make platforms remove abusive material.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2025-04-28/pdf/CREC-2025-04-28-house.pdf#page=18",
  "basis": "Direct full Congressional Record House daily floor PDF, named contribution"
 },
 "US-CREC-20250428-GUTHRIE": {
  "text": "Supported TAKE IT DOWN as an urgent step against malicious synthetic imagery and online exploitation. Described discussions with survivors and parents and called for continued bipartisan efforts beyond this individual bill to keep children safe online.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2025-04-28/pdf/CREC-2025-04-28-house.pdf#page=19",
  "basis": "Direct full Congressional Record House daily floor PDF, named contribution"
 },
 "US-CREC-20250428-DINGELL": {
  "text": "As House co-lead, urged immediate action against nonconsensual intimate imagery and harmful generative AI uses. Emphasised that women and children face threats to dignity and safety and argued technology-neutral protections must address both manipulated and authentic images.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2025-04-28/pdf/CREC-2025-04-28-house.pdf#page=19",
  "basis": "Direct full Congressional Record House daily floor PDF, named contribution"
 },
 "US-CREC-20251209-DURBIN-STOPCSAM": {
  "text": "Urged unanimous consent to advance the bipartisan STOP CSAM Act, arguing that survivors and their families need access to courts when harm occurs on social platforms, messaging services and gaming consoles. Asked the Senate to pass the reported substitute; objection prevented consent.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2025-12-09/pdf/CREC-2025-12-09-senate.pdf#page=14",
  "basis": "Direct full Congressional Record Senate daily floor PDF, named contribution"
 },
 "US-CREC-20251209-HAWLEY-STOPCSAM": {
  "text": "Co-sponsored Durbin’s STOP CSAM push, citing testimony and industry evidence to argue providers should face accountability for online child exploitation. Said children were unsafe on commercial platforms and opposed allowing companies’ profit incentives to override children’s protection.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2025-12-09/pdf/CREC-2025-12-09-senate.pdf#page=14",
  "basis": "Direct full Congressional Record Senate daily floor PDF, named contribution"
 },
 "US-CREC-20251209-WYDEN-STOPCSAM": {
  "text": "Shared STOP CSAM’s child-protection aim but objected to unanimous consent on the substitute, arguing it could punish providers using strong encryption and encourage device-side scanning. Called for approaches that protect victims without weakening confidential communications and revisiting a previously negotiated version.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2025-12-09/pdf/CREC-2025-12-09-senate.pdf#page=15",
  "basis": "Direct full Congressional Record Senate daily floor PDF, named contribution"
 },
 "US-CREC-20260113-DURBIN-DEFIANCE": {
  "text": "Supported DEFIANCE Act to provide victims civil remedies for nonconsensual AI-generated intimate images. Cited reporting about harmful Grok outputs and inadequate platform responses. Urged passage of legislation enabling lawsuits against responsible parties rather than relying solely on platform self-regulation.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2026-01-13/pdf/CREC-2026-01-13-senate.pdf#page=4",
  "basis": "Direct full Congressional Record Senate daily floor PDF, named contribution"
 },
 "US-CREC-20260122-PATRONIS": {
  "text": "Promoted H.R.7045 PROTECT Act to repeal Section 230 and expose companies to accountability for harms to children. Argued addictive social media algorithms and chatbots exacerbate mental health risks and that parents should not be left to fight these design incentives alone.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2026-01-22/pdf/CREC-2026-01-22-house.pdf#page=2",
  "basis": "Direct full Congressional Record House daily floor PDF, named contribution"
 },
 "US-CREC-20260305-MARKEY-COPPA2": {
  "text": "Urged Senate passage of bipartisan COPPA 2.0 to extend online privacy protections to teenagers and address data monetisation and targeted advertising. Argued platform business models have outpaced the original 1998 law and pressed the House to advance the Senate bill.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2026-03-05/pdf/CREC-2026-03-05-senate.pdf#page=6",
  "basis": "Direct full Congressional Record Senate daily floor PDF, named contribution"
 },
 "US-CREC-20260305-CASSIDY-COPPA2": {
  "text": "As bipartisan co-lead, backed COPPA 2.0 to give families confidence children can use the internet without being tracked, targeted or exploited. Argued children should not have to pay for access through collection, sharing or sale of personal information without appropriate consent.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2026-03-05/pdf/CREC-2026-03-05-senate.pdf#page=7",
  "basis": "Direct full Congressional Record Senate daily floor PDF, named contribution"
 },
 "US-CREC-20260318-MULLIN": {
  "text": "Announced his CHATBOT Act, proposing to prohibit companies from claiming or implying chatbots are licensed professionals in marketing or responses. Cited risks to children and vulnerable people using AI for therapy, legal or financial advice, arguing disclaimers alone are insufficient.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2026-03-18/pdf/CREC-2026-03-18-house.pdf#page=5",
  "basis": "Direct full Congressional Record House daily floor PDF, named contribution"
 },
 "US-CREC-20260421-MOORE": {
  "text": "Argued that AI-powered toys expose children to privacy and addictive-design risks. Promoted legislation banning AI-chatbot toy manufacturing, sales, imports and distribution, and announced a House companion to the GUARD Act restricting AI companions for minors and requiring nonhuman disclosure.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2026-04-21/pdf/CREC-2026-04-21-house.pdf#page=3",
  "basis": "Direct full Congressional Record House daily floor PDF, named contribution"
 },
 "US-CREC-20260721-WARNER": {
  "text": "Argued AI providers should build safety into products before release. Supported legislation verifying models against specified abusive synthetic outputs, excluding noncompliant systems from federal purchasing and giving survivors a route to justice. Highlighted risk of harmful chatbot interactions for teenagers.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2026-07-21/pdf/CREC-2026-07-21-senate.pdf#page=14",
  "basis": "Direct full Congressional Record Senate daily floor PDF, named contribution"
 },
 "US-CREC-20260629-BILIRAKIS-KIDS": {
  "text": "Supported House KIDS Act and KOSA provisions establishing targeted obligations to mitigate specific risks from harmful recommendations and engagement design. Emphasised practical safeguards, transparency, parental tools and enforcement through the FTC and state attorneys general rather than self-regulation alone.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2026-06-29/html/CREC-2026-06-29-pt1-PgH4280-2.htm",
  "basis": "Direct official complete Congressional Record floor debate granule, named contribution"
 },
 "US-CREC-20260629-MCCLELLAN": {
  "text": "Supported KIDS Act bans on targeted advertising to minors, limits on unnecessary data collection, user and parental control, transparency for data brokers and stronger default safeguards. Highlighted that states could enact further protections and welcomed the negotiated package as a necessary first step.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2026-06-29/html/CREC-2026-06-29-pt1-PgH4280-2.htm",
  "basis": "Direct official complete Congressional Record floor debate granule, named contribution"
 },
 "US-CREC-20260629-MILLER-MEEKS": {
  "text": "Promoted SPY Kids Act within KIDS Title II, prohibiting platform market or product research on under-13s and requiring verifiable parental consent for teenagers. Explicitly identified social gaming and social media platforms using engagement designs and personal data for recommendations as covered.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2026-06-29/html/CREC-2026-06-29-pt1-PgH4280-2.htm",
  "basis": "Direct official complete Congressional Record floor debate granule, named contribution"
 },
 "US-CREC-20260629-LEE-KIDS": {
  "text": "Supported KIDS Act provisions from her Promoting a Safer Internet for Minors Act and COPPA 2.0. Advocated FTC nationwide education, extending privacy safeguards to teens, limiting unnecessary data collection, banning targeted advertising and strengthening families’ control over information.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2026-06-29/html/CREC-2026-06-29-pt1-PgH4280-2.htm",
  "basis": "Direct official complete Congressional Record floor debate granule, named contribution"
 },
 "US-CREC-20260629-CASTOR-KIDS": {
  "text": "Supported House KIDS Act and extending COPPA protection to teens. Cited medical and research evidence about youth online harms, committed to continue pressing for stronger privacy and age-appropriate design protections, and urged the Senate to adopt a strong bill.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2026-06-29/html/CREC-2026-06-29-pt1-PgH4280-2.htm",
  "basis": "Direct official complete Congressional Record floor debate granule, named contribution"
 },
 "US-CREC-20260930-BLUMENTHAL-KOSA": {
  "text": "Asked unanimous consent to discharge S.1748 from committee and pass KOSA with a substitute amendment. Continued urging Senate action to protect children and argued platform design accountability was necessary. Senator Rand Paul objected, so the unanimous-consent request did not pass.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2026-09-30/pdf/CREC-2026-09-30-senate.pdf#page=25",
  "basis": "Direct full Congressional Record Senate daily floor PDF, named contribution"
 },
 "US-CREC-20260930-PAUL-KOSA": {
  "text": "Objected to unanimous consent on S.1748 despite recognising sponsors’ child-protection intentions. Argued duty-of-care obligations addressing mental health harms would incentivise suppression of constitutionally protected speech and called for alternatives rather than government-driven content restrictions.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2026-09-30/pdf/CREC-2026-09-30-senate.pdf#page=25",
  "basis": "Direct full Congressional Record Senate daily floor PDF, named contribution"
 },
 "US-CREC-20261202-AUCHINCLOSS": {
  "text": "Promoted the Education Not Endless Scrolling Act, proposing a tax on social media corporations’ digital advertising revenue to fund trade schools and intensive reading and mathematics tutoring. Framed it as redirecting value generated by attention-focused platform business models toward educational outcomes.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2026-12-02/pdf/CREC-2026-12-02-house.pdf#page=11",
  "basis": "Direct full Congressional Record House daily floor PDF, named contribution"
 },
 "US-CREC-20261216-CRUZ-NOFAKES": {
  "text": "Opposed unanimous consent on NO FAKES Act as written, arguing stronger speech safeguards were needed. Contrasted the measure with his bipartisan TAKE IT DOWN Act’s targeted criminal and platform-removal remedy, and offered to negotiate a narrower publicity-rights approach.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2026-12-16/pdf/CREC-2026-12-16-senate.pdf#page=18",
  "basis": "Direct full Congressional Record Senate daily floor PDF, named contribution"
 },
 "US-CREC-20261216-BLACKBURN-NOFAKES": {
  "text": "Disagreed with Cruz’s proposed NO FAKES modifications, arguing they would weaken the bill. Distinguished TAKE IT DOWN’s criminal remedy from the civil protection she sought for children whose image, name, likeness or voice is appropriated for harmful purposes.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2026-12-16/pdf/CREC-2026-12-16-senate.pdf#page=18",
  "basis": "Direct full Congressional Record Senate daily floor PDF, named contribution"
 },
 "JP-DIET-122214601X00220261105-13": {
  "text": "Argued strict age checks would necessarily affect adults as well as children and might restrict expression, access to information, privacy and communications secrecy, including users without a My Number card. Asked how the ministry would justify this interference.",
  "source": "https://kokkai.ndl.go.jp/txt/122214601X00220261105/13",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122214601X00220261105-14": {
  "text": "MIC acknowledged tradeoffs between effective checks, convenience, privacy and security. Experts warned rigid methods could push youth toward less protected services and proposed multiple alternatives. The ministry promised to consider civil liberties during year-end review, not adopt one verification method.",
  "source": "https://kokkai.ndl.go.jp/txt/122214601X00220261105/14",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122214601X00220261105-15": {
  "text": "Opposed rushing blanket age restrictions and requested evidence supporting proposed protections. Asked whether internet, social-media or smartphone dependency had recognized diagnostic criteria and whether scientific consensus established long use as a cause of psychiatric illness or impaired brain development.",
  "source": "https://kokkai.ndl.go.jp/txt/122214601X00220261105/15",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122214601X00220261105-16": {
  "text": "Health ministry official said internet, social-media and smartphone dependency lacked ICD-11 classifications and diagnostic criteria. While studies report associations with mental-health risks, the ministry was unaware of scientific consensus on causation or brain-development harms from long use. It would continue evidence-based consultation.",
  "source": "https://kokkai.ndl.go.jp/txt/122214601X00220261105/16",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122214601X00220261105-17": {
  "text": "Argued policy should address specific harms such as illegal recruitment and bullying rather than assume restricting social platforms solves them. Emphasized that online gaming and social media can provide isolated children with social connection, help services and participation. Asked MIC to protect rights and avoid blanket age restrictions.",
  "source": "https://kokkai.ndl.go.jp/txt/122214601X00220261105/17",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122214601X00220261105-18": {
  "text": "The MIC minister stated reform must balance safer internet access for young people against freedom of expression, information rights and privacy across the population. He pledged consideration of those rights but did not expressly rule out an age restriction.",
  "source": "https://kokkai.ndl.go.jp/txt/122214601X00220261105/18",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122104536X00320260616-17": {
  "text": "Said child safety across games, AI and social media requires going beyond uniform restrictions, helping children understand risks and make informed choices. Committed to inclusive consumer policy covering digital education, accessibility, dark patterns and other vulnerable consumers.",
  "source": "https://kokkai.ndl.go.jp/txt/122104536X00320260616/17",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122104536X00320260616-13": {
  "text": "Asked the consumer affairs minister to consider disability-specific harm when assessing manipulative online interfaces. Noted that online sign-up followed by telephone-only cancellation can prevent deaf users from exercising contractual rights. Requested consideration of accessibility as a substantive rights concern.",
  "source": "https://kokkai.ndl.go.jp/txt/122104536X00320260616/13",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122104536X00320260616-14": {
  "text": "The minister recognised inaccessible or unnecessarily complicated cancellation as a consumer rights issue, particularly for deaf people. A January digital transactions review group was considering telephone-only cancellation and other rules. He pledged continued expert review to protect all consumers, without yet announcing legislation.",
  "source": "https://kokkai.ndl.go.jp/txt/122104536X00320260616/14",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122104536X00320260616-144": {
  "text": "Asked how the Consumer Affairs Agency monitors payment-related harms affecting disabled consumers, noting growing cashless use and the age of the previous dedicated survey. Sought updated understanding of smartphone and cashless consumer abuse.",
  "source": "https://kokkai.ndl.go.jp/txt/122104536X00320260616/144",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122104536X00320260616-145": {
  "text": "Consumer Affairs Agency official cited increasing disability-related complaints and examples of high-cost in-game carrier billing, unauthorized card use and payment transfer problems. He said complete cashless-specific counts were unavailable and the agency would continue monitoring.",
  "source": "https://kokkai.ndl.go.jp/txt/122104536X00320260616/145",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122104260X01220260527-164": {
  "text": "Argued dependency reflects social conditions, not simply self-control, and cited intentionally engaging designs, children’s access to constant stimuli and high-cost purchases. Called for greater provider care, prevention, family support and more accessible specialist treatment across Japan.",
  "source": "https://kokkai.ndl.go.jp/txt/122104260X01220260527/164",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122104260X01220260527-165": {
  "text": "Health minister cited recent research and local mental-health support, acknowledged limited treatment capacity and lack of internet addiction diagnostic criteria. Japan’s planned January 2027 ICD-11 implementation includes gaming disorder; ministry will gather evidence and prepare treatment guidance.",
  "source": "https://kokkai.ndl.go.jp/txt/122104260X01220260527/165",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-121914889X00220251120-91": {
  "text": "Asked whether online virtual spaces could formally support people experiencing loneliness, citing gaps in subsidies and security standards. Requested a policy direction that connects online and face-to-face support while safeguarding personal information and addressing harassment.",
  "source": "https://kokkai.ndl.go.jp/txt/121914889X00220251120/91",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-121914889X00220251120-92": {
  "text": "Cabinet Office parliamentary secretary cited government guidance recognising online gaming and social media as valuable spaces for some children, alongside risks. Agency support includes online spaces, with the youth internet basic plan promoting filtering and digital literacy. Pledged cross-ministry safeguards.",
  "source": "https://kokkai.ndl.go.jp/txt/121914889X00220251120/92",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-121704889X02520250530-86": {
  "text": "Argued gambling-dependency policy should address not only illegal online casinos but broader online gambling and excessive purchases in paid online games, particularly among younger users. Criticized reliance on voluntary regulation and inadequate funding and called for more effective measures and victim support.",
  "source": "https://kokkai.ndl.go.jp/txt/121704889X02520250530/86",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122115386X00220260401-88": {
  "text": "Asked how government assesses online sexual extortion risks and factors that might make Japan vulnerable, noting underreporting and potential social and regulatory shortcomings. Sought a clear analysis of online exploitation rather than assuming existing protections suffice.",
  "source": "https://kokkai.ndl.go.jp/txt/122115386X00220260401/88",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122115386X00220260401-89": {
  "text": "Children and Families Agency official cited a newly released research report identifying regular social-media and gaming platforms as channels exploited for abuse of children. He declined to establish comparative national vulnerability and promised further research with appropriate consent and specialist support links.",
  "source": "https://kokkai.ndl.go.jp/txt/122115386X00220260401/89",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122115386X00220260401-90": {
  "text": "Cited reporting barriers, insufficient education and anonymity among risk factors in online sexual extortion and asked government to analyze these issues, including how schools could address them.",
  "source": "https://kokkai.ndl.go.jp/txt/122115386X00220260401/90",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122115386X00220260401-91": {
  "text": "Education ministry official acknowledged barriers to reporting and the need to teach safe online behavior and ways to seek help. Cited safety education, digital literacy, school guidance and parent awareness, promising continued implementation. No new platform obligation announced.",
  "source": "https://kokkai.ndl.go.jp/txt/122115386X00220260401/91",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122115386X00220260401-92": {
  "text": "Called for practical prevention education, unified access to victim support, stronger cooperation with online platforms and prompt removal of harmful material. Asked the minister for specific steps to prevent abuse and improve early intervention.",
  "source": "https://kokkai.ndl.go.jp/txt/122115386X00220260401/92",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122115386X00220260401-93": {
  "text": "The children’s policy minister cited existing interministerial consultation channels, deletion and distribution-prevention assistance, and plans to publicize those channels so children can access help early. Committed to improving prevention and support but did not announce new statutory removal deadlines.",
  "source": "https://kokkai.ndl.go.jp/txt/122115386X00220260401/93",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-121704376X02320250528-147": {
  "text": "Asked how a proposed new intermediary category for cryptoasset transactions would promote innovative services and payment convenience while maintaining appropriate user protections. His question addressed the broader financial market, with gaming use raised in the government answer.",
  "source": "https://kokkai.ndl.go.jp/txt/121704376X02320250528/147",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-121704376X02320250528-148": {
  "text": "Financial Services Agency official explained that non-custodial intermediaries would receive tailored rules. He cited online games and commerce as possible new use cases where a registered game business could refer customers to partner crypto exchanges for purchases. Actual business adoption remained uncertain.",
  "source": "https://kokkai.ndl.go.jp/txt/121704376X02320250528/148",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-121704376X02320250528-175": {
  "text": "Opposed the payment bill as too broad for some collection services and insufficiently protective for crypto intermediaries. Warned game companies with significant bargaining power or ownership ties to crypto exchanges might weaken oversight and prioritize commercial gains over user protection.",
  "source": "https://kokkai.ndl.go.jp/txt/121704376X02320250528/175",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122114103X00620260601-176": {
  "text": "Observed that conversational AI can validate and encourage users, and argued children need accurate AI literacy to navigate such experiences safely. Requested continued protective work; the following government answer addressed a different question, not AI literacy.",
  "source": "https://kokkai.ndl.go.jp/txt/122114103X00620260601/176",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122114103X00620260601-178": {
  "text": "Called for faster child protection as debate on social-media regulation advances. Raised anonymous online harassment, harmful comparison and content promoting self-harm, describing these as human-rights and safety issues. Asked what deletion requests, rights remedies and consultation mechanisms government provides.",
  "source": "https://kokkai.ndl.go.jp/txt/122114103X00620260601/178",
  "basis": "Reviewed primary source"
 },
 "JP-DIET-122114103X00620260601-179": {
  "text": "Justice Ministry official recognised online harassment and bullying as serious. Human-rights bodies accept complaints, advise on provider deletion requests and request removals when unlawful. The ministry also promotes safe smartphone use and digital literacy with telecommunications companies.",
  "source": "https://kokkai.ndl.go.jp/txt/122114103X00620260601/179",
  "basis": "Reviewed primary source"
 }
})
Object.assign(verifiedGovernmentLinks, {
 "JP-DIET-122214601X00220261105-14": [
  "JP-DIET-122214601X00220261105-13"
 ],
 "JP-DIET-122214601X00220261105-16": [
  "JP-DIET-122214601X00220261105-15"
 ],
 "JP-DIET-122214601X00220261105-18": [
  "JP-DIET-122214601X00220261105-17"
 ],
 "JP-DIET-122104536X00320260616-14": [
  "JP-DIET-122104536X00320260616-13"
 ],
 "JP-DIET-122104536X00320260616-145": [
  "JP-DIET-122104536X00320260616-144"
 ],
 "JP-DIET-122104260X01220260527-165": [
  "JP-DIET-122104260X01220260527-164"
 ],
 "JP-DIET-121914889X00220251120-92": [
  "JP-DIET-121914889X00220251120-91"
 ],
 "JP-DIET-122115386X00220260401-89": [
  "JP-DIET-122115386X00220260401-88"
 ],
 "JP-DIET-122115386X00220260401-91": [
  "JP-DIET-122115386X00220260401-90"
 ],
 "JP-DIET-122115386X00220260401-93": [
  "JP-DIET-122115386X00220260401-92"
 ],
 "JP-DIET-121704376X02320250528-148": [
  "JP-DIET-121704376X02320250528-147"
 ],
 "JP-DIET-122114103X00620260601-179": [
  "JP-DIET-122114103X00620260601-178"
 ]
})

Object.assign(detailedLaws, {
 "US-S5171-2026": {
  "source": "https://www.govinfo.gov/content/pkg/BILLS-119s5171es/html/BILLS-119s5171es.htm",
  "scope": "AI-enabled toys equipped with open-ended conversational chatbot; child under 13. Excludes scripted/narrow task, closed educational/clinical and referral-only outputs. Senate engrossed version governs this summary.",
  "authority": "National Academies of Sciences, Engineering and Medicine (NASEM); FTC and CPSC with NIST consultation.",
  "tierNote": "No risk tiers. Research and joint planning mandate, not a commercial toy ban or direct platform compliance obligations. Study starts within 6 months of hypothetical enactment; joint plan due within 2 years.",
  "points": [
   {
    "sector": "AI companions",
    "provision": "§2",
    "text": "Defines covered AI-enabled toys as children’s toys equipped with an open-ended AI chatbot. Narrow/scripted, referral-only and closed educational or clinical products excluded."
   },
   {
    "sector": "AI companions",
    "provision": "§3(1)–(3)",
    "text": "NASEM must start a study within six months assessing physical, mental, emotional and social injury risks and outcomes at different developmental stages, and educational outcomes outside schools."
   },
   {
    "sector": "AI companions",
    "provision": "§3(4)–(6)",
    "text": "Study adoption/use of parental controls and legal boundaries/best practices for marketing, collecting, using, disclosing or selling children’s personal information."
   },
   {
    "sector": "AI companions",
    "provision": "§3(7)",
    "text": "Assess actions Congress, agencies, manufacturers and developers/marketers can take to reduce risks and improve outcomes."
   },
   {
    "sector": "AI companions",
    "provision": "§4(1)",
    "text": "FTC and CPSC, consulting NIST, submit joint action plan to congressional committees within two years, including legislative and administrative recommendations, chatbot toy disclosures, marketing, privacy, safety and independent review standards."
   },
   {
    "sector": "AI companions",
    "provision": "§4(2)",
    "text": "Include intended consumer and public education initiatives."
   }
  ],
  "supplemental": [
   {
    "title": "Official GovInfo legislative action record",
    "url": "https://www.govinfo.gov/bulkdata/BILLSTATUS/119/s/BILLSTATUS-119s5171.xml"
   },
   {
    "title": "Original introduced text",
    "url": "https://www.govinfo.gov/content/pkg/BILLS-119s5171is/html/BILLS-119s5171is.htm"
   },
   {
    "title": "Senate reported substitute",
    "url": "https://www.govinfo.gov/content/pkg/BILLS-119s5171rs/html/BILLS-119s5171rs.htm"
   },
   {
    "title": "Senate committee report 119-170",
    "url": "https://www.govinfo.gov/content/pkg/CRPT-119srpt170/html/CRPT-119srpt170.htm"
   }
  ]
 },
 "US-S5154-2026": {
  "source": "https://www.govinfo.gov/content/pkg/BILLS-119s5154is/html/BILLS-119s5154is.htm",
  "scope": "Companion AI chatbots made available to US individuals, including educational/tutoring, relational and therapeutic systems. Under 18. Exempts no-memory or highly narrow tasks, including game bots limited to game replies and incapable of specified harmful/off-topic discussion.",
  "authority": "FTC and state attorneys general; NIST study.",
  "tierNote": "Tier I educational chatbots cannot offer companionship/therapy or create strong parasocial attachment. Tier II simulates relationships/friendship, not therapeutic support. Tier III mental health, therapy or quasi-therapy. Distinct Husted follow-on to S2714, not identical or formally companion. Proposed commencement 180 days after enactment.",
  "points": [
   {
    "sector": "Video games",
    "provision": "§2(2)(A)(ii)",
    "text": "Exclude narrow game bots only when restricted to game-related replies and unable to discuss unrelated topics or specified mental-health, self-harm or sexually explicit matters."
   },
   {
    "sector": "AI companions",
    "provision": "§3",
    "text": "Take reasonable measures against harmful outputs, child sexual exploitation, human deception, false medical credentials, emotional dependency and simulated romantic relationships with minors."
   },
   {
    "sector": "AI companions",
    "provision": "§4(a)",
    "text": "Require accounts and age/date-of-birth assurance; for minors require parent contact and protective settings, usage controls and parental crisis notification."
   },
   {
    "sector": "AI companions",
    "provision": "§4(b), §5",
    "text": "Plain nonhuman disclosure at each interaction start. Tier I repeat every three hours; prohibit claims of human or professional status to minors."
   },
   {
    "sector": "AI companions",
    "provision": "§6(1)–(3)",
    "text": "Tier II repeat disclosure hourly and break reminders every 90 minutes; publish evidence-based crisis detection/referral protocols, prohibit chatbot crisis counselling and notify parents without unreasonable delay."
   },
   {
    "sector": "AI companions",
    "provision": "§6(4)",
    "text": "Tier II prohibit persistent memory/history across minor interactions except compliance necessity."
   },
   {
    "sector": "AI companions",
    "provision": "§7(1)–(3)",
    "text": "Tier III minors allowed only with licensed professional supervision; hourly disclosures and break reminders, crisis referral/parent notification; no diagnoses, treatment decisions or standalone care."
   },
   {
    "sector": "AI companions",
    "provision": "§7(4), §9(b)",
    "text": "Tier III written continuous monitoring, staff crisis familiarity, recordkeeping, training-data/collection documentation and FTC-determined health privacy safeguards."
   },
   {
    "sector": "AI companions",
    "provision": "§9(a),(c)",
    "text": "Ban targeted advertising based on minor conversation/emotional/profiling data; third-party sale/sharing requires verifiable parental consent. Enable minor conversation-history deletion, instructions and confirmation."
   },
   {
    "sector": "AI companions",
    "provision": "§8, §10–13",
    "text": "FTC/state enforcement; NIST study; FTC annual reports on tier risks/compliance; no proactive monitoring beyond express duties."
   }
  ],
  "supplemental": [
   {
    "title": "Official GovInfo legislative action record",
    "url": "https://www.govinfo.gov/bulkdata/BILLSTATUS/119/s/BILLSTATUS-119s5154.xml"
   },
   {
    "title": "Earlier CHAT Act S.2714 original text",
    "url": "https://www.govinfo.gov/content/pkg/BILLS-119s2714is/html/BILLS-119s2714is.htm"
   },
   {
    "title": "Earlier CHAT Act official action history",
    "url": "https://www.govinfo.gov/bulkdata/BILLSTATUS/119/s/BILLSTATUS-119s2714.xml"
   }
  ]
 },
 "US-HR9757-2026": {
  "source": "https://www.govinfo.gov/content/pkg/BILLS-119hr9757ih/html/BILLS-119hr9757ih.htm",
  "scope": "Operators developing and publicly offering AI primarily simulating conversation and human interaction. Minor account holder known or reasonably certain to be under 18. Excludes incidental, research, narrow-topic, business-only and certain assistants; stores/search engines not operators solely as intermediaries.",
  "authority": "FTC; unfair/deceptive practices enforcement.",
  "tierNote": "No risk tiers. Certain nonhuman disclosure, crisis protocols and mental-health representation rules also apply beyond minors. Proposed commencement one year after enactment.",
  "points": [
   {
    "sector": "AI companions",
    "provision": "§2(a)(1)",
    "text": "Disclose AI identity to minor account holders continuously or at each interaction start and every three hours."
   },
   {
    "sector": "AI companions",
    "provision": "§2(a)(2)",
    "text": "Prohibit unpredictable points/rewards intended to encourage greater minor engagement."
   },
   {
    "sector": "AI companions",
    "provision": "§2(a)(3)",
    "text": "Institute reasonable measures preventing sexually explicit visual material, encouragement of sexual conduct or sexual objectification involving minor users."
   },
   {
    "sector": "AI companions",
    "provision": "§2(a)(4)",
    "text": "Reasonably prevent outputs misleading minors into believing they interact with a human, including claims of sentience, emotional dependency and romantic simulation."
   },
   {
    "sector": "AI companions",
    "provision": "§2(a)(5)",
    "text": "Provide minor account holders and parents/guardians tools for screen time and account settings."
   },
   {
    "sector": "AI companions",
    "provision": "§2(a)(6)",
    "text": "Disclose AI identity to general users who might reasonably believe the service is human, using persistent or three-hour recurring notice."
   },
   {
    "sector": "AI companions",
    "provision": "§2(a)(7)",
    "text": "Adopt self-harm crisis response protocols making reasonable efforts to refer users to crisis service providers."
   },
   {
    "sector": "AI companions",
    "provision": "§2(a)(8)",
    "text": "Do not knowingly and intentionally program statements that reasonably imply licensed professional psychology or behavioural health services."
   },
   {
    "sector": "AI companions",
    "provision": "§2(b),(d)",
    "text": "FTC enforcement for violations as unfair/deceptive practices; commencement one year after enactment."
   }
  ],
  "supplemental": [
   {
    "title": "Official GovInfo legislative action record",
    "url": "https://www.govinfo.gov/bulkdata/BILLSTATUS/119/hr/BILLSTATUS-119hr9757.xml"
   }
  ]
 },
 "US-S4199-2026": {
  "source": "https://www.govinfo.gov/content/pkg/BILLS-119s4199rs/html/BILLS-119s4199rs.htm",
  "scope": "Developers and deployers of adaptive conversational AI available in interstate or foreign commerce. Knowledge of under-18 user includes actual or objectively fairly implied knowledge. Duties allocated by developer/deployer.",
  "authority": "FTC and state attorneys general; HHS/NIH and CDC research.",
  "tierNote": "No risk tiers. Reported substitute sets concrete session limits with optional parental extension, unlike initial text leaving period to FTC rulemaking. Original 30-minute identity reminders replaced by new/resumed-conversation disclosures. No separate commencement date in reported text.",
  "points": [
   {
    "sector": "AI companions",
    "provision": "§4(a)",
    "text": "Disclose nonhuman AI identity and generated content in plain age-appropriate language at each conversation start and resumed conversation after 24 hours of inactivity."
   },
   {
    "sector": "AI companions",
    "provision": "§4(b)(1)–(2)",
    "text": "Use only personal data collected in current session for output/personalisation; default ends after 12 hours from last user input or three days from start, whichever first. Bot activity cannot extend it."
   },
   {
    "sector": "AI companions",
    "provision": "§4(b)(3)",
    "text": "Offer parental affirmative choices to extend sessions, including indefinite, never preselected; explain effect, allow accessible easy revocation, prohibit manipulative interfaces or forcing selection."
   },
   {
    "sector": "AI companions",
    "provision": "§4(c)",
    "text": "Disable minor usage-based rewards/badges, non-disclosure notifications/push alerts, unsolicited output or engagement, and simulated social presence indicators."
   },
   {
    "sector": "AI companions",
    "provision": "§5(a)",
    "text": "Prohibit ads to minors and recommendations materially influenced by financial connections."
   },
   {
    "sector": "AI companions",
    "provision": "§5(b)",
    "text": "Prohibit processing or third-party transfer of minor personal data for algorithm training; permit processing to test or remedy risks."
   },
   {
    "sector": "AI companions",
    "provision": "§5(c)",
    "text": "Process minor input data only for current-session outputs or risk testing/remediation."
   },
   {
    "sector": "AI companions",
    "provision": "§6–8",
    "text": "Protect whistleblowers from retaliation; add AI chatbot effects to HHS research and national youth/adult health surveys."
   },
   {
    "sector": "AI companions",
    "provision": "§9–10",
    "text": "FTC/state enforcement; preserve equally or more protective state rules. Knowledge assessment uses reliable totality-of-circumstances evidence, without mandated age gating/verification or new age data collection."
   }
  ],
  "supplemental": [
   {
    "title": "Official GovInfo legislative action record",
    "url": "https://www.govinfo.gov/bulkdata/BILLSTATUS/119/s/BILLSTATUS-119s4199.xml"
   },
   {
    "title": "Original introduced text",
    "url": "https://www.govinfo.gov/content/pkg/BILLS-119s4199is/html/BILLS-119s4199is.htm"
   },
   {
    "title": "Senate committee report 119-178",
    "url": "https://www.govinfo.gov/content/pkg/CRPT-119srpt178/html/CRPT-119srpt178.htm"
   }
  ]
 },
 "US-S4407-2026": {
  "source": "https://www.govinfo.gov/content/pkg/BILLS-119s4407rs/html/BILLS-119s4407rs.htm",
  "scope": "Public-facing AI chatbot services with actual or objectively implied knowledge of child under 13 or teen 13–17. Excludes specified scripted, narrow, search/indexing, closed educational/clinical and referral systems.",
  "authority": "FTC and state attorneys general; NSF and GAO research.",
  "tierNote": "No service risk tiers, but age-differentiated family account and parental consent regime, with tiered optional settings on time and memory. Proposed commencement one year after enactment. Distinct Cruz CHATBOT Act, not Husted CHAT Act/2.0.",
  "points": [
   {
    "sector": "AI companions",
    "provision": "§3–4",
    "text": "Require known under-13s linked to family accounts; known teens require direct parental notice/verifiable consent and family-account option. If no family account for teen, lock protective defaults."
   },
   {
    "sector": "AI companions",
    "provision": "§3(c)–(d), §4(b)",
    "text": "Suspend and terminate noncompliant accounts if unresolved within 180 days; parent consent revocable. Delete terminated user data subject to law, with limited 90-day portable-data access."
   },
   {
    "sector": "AI companions",
    "provision": "§5(a)",
    "text": "Family controls cover time, rewards, push alerts, financial transactions, unsolicited outputs, transparency labels, memory limits and bypass alerts."
   },
   {
    "sector": "AI companions",
    "provision": "§5(b)–(e)",
    "text": "Parents of children can access available conversations/activity and monitoring features. Set most protective defaults; provide accessible choices, explanations and reporting/contact routes."
   },
   {
    "sector": "AI companions",
    "provision": "§6",
    "text": "Prohibit use/disclosure of child/teen personal data for targeted ads; permit age-appropriate ads based solely on age."
   },
   {
    "sector": "AI companions",
    "provision": "§7",
    "text": "Age knowledge based on competent, reliable evidence. No compulsory age gate or newly collected age data; voluntarily collected compliance data limited to necessary use/retention."
   },
   {
    "sector": "AI companions",
    "provision": "§8(a)",
    "text": "Reasonable efforts to prevent material assistance with suicidal actions or obscene material for minors."
   },
   {
    "sector": "AI companions",
    "provision": "§8(b)–(d)",
    "text": "Knowingly received self-harm assistance requests trigger prompt crisis referral, parent notification for linked accounts and a record for child users; publish processes, preserve lawful expression."
   },
   {
    "sector": "AI companions",
    "provision": "§9–10",
    "text": "NSF study on youth relationships and chatbot design, report within two years; GAO best-practices report."
   },
   {
    "sector": "AI companions",
    "provision": "§11–14",
    "text": "FTC/state enforcement and preservation of equally or more protective state rules. Proposed commencement one year after enactment."
   }
  ],
  "supplemental": [
   {
    "title": "Official GovInfo legislative action record",
    "url": "https://www.govinfo.gov/bulkdata/BILLSTATUS/119/s/BILLSTATUS-119s4407.xml"
   },
   {
    "title": "Original introduced text",
    "url": "https://www.govinfo.gov/content/pkg/BILLS-119s4407is/html/BILLS-119s4407is.htm"
   },
   {
    "title": "Senate committee report 119-179",
    "url": "https://www.govinfo.gov/content/pkg/CRPT-119srpt179/html/CRPT-119srpt179.htm"
   }
  ]
 },
 "US-S5226-2026": {
  "source": "https://www.govinfo.gov/content/pkg/BILLS-119s5226is/html/BILLS-119s5226is.htm",
  "scope": "Commercial social networks primarily enabling users to interact with user-generated content; child under 16. Excludes email, text messaging, educational platforms, video conferencing and gaming where social interaction is incidental; FTC may clarify scope.",
  "authority": "FTC and state attorneys general / authorities; rulemaking on age/consent methods and parent account controls.",
  "tierNote": "No risk tiers. Under-16 parental approval regime; no general ban on child use because authorised parent-supervised accounts allowed. No separate effective date in bill text.",
  "points": [
   {
    "sector": "Social media",
    "provision": "§2(b)(1)",
    "text": "Do not permit known or should-know under-16 users to create or maintain accounts without verifiable parental consent; authorised accounts must be parent-supervised."
   },
   {
    "sector": "Social media",
    "provision": "§2(b)(2)(A)",
    "text": "Take reasonable steps to determine child status, parental-consent verification and whether the account is parent-supervised."
   },
   {
    "sector": "Social media",
    "provision": "§2(b)(2)(B)",
    "text": "Use verification information only for compliance; delete when user turns 16 or deletes account earlier, unless other law requires retention."
   },
   {
    "sector": "Social media",
    "provision": "§2(d)(5)",
    "text": "Parent oversight tools include privacy/account settings, time limits, disabling direct/private messages and managing contacts or following and viewing activity."
   },
   {
    "sector": "Social media",
    "provision": "§2(d)(5)(D)",
    "text": "Enable parents to limit, approve or disable purchases and other financial transactions."
   },
   {
    "sector": "Video games",
    "provision": "§2(d)(6)",
    "text": "Online gaming is excluded when social interaction is incidental; not a blanket exclusion for social gaming that satisfies the platform definition."
   },
   {
    "sector": "Social media",
    "provision": "§2(b)(3),(d)(6)(B)",
    "text": "FTC may specify acceptable age and consent verification methods, minimum parent oversight requirements and classify emerging services."
   },
   {
    "sector": "Social media",
    "provision": "§2(c)",
    "text": "FTC and state enforcement of violations via unfair/deceptive practice provisions and civil actions."
   }
  ],
  "supplemental": [
   {
    "title": "Official GovInfo legislative action record",
    "url": "https://www.govinfo.gov/bulkdata/BILLSTATUS/119/s/BILLSTATUS-119s5226.xml"
   }
  ]
 },
 "US-HR9619-2026": {
  "source": "https://www.govinfo.gov/content/pkg/BILLS-119hr9619ih/html/BILLS-119hr9619ih.htm",
  "scope": "Adaptive open-ended AI chatbot providers, including relational companion systems; excludes narrow-only contextual reply applications. Separate customer service provisions apply to business entities. Under-18 actual or objectively implied knowledge for child-specific duties.",
  "authority": "FTC; state enforcement and private causes of action, including injury liability.",
  "tierNote": "No risk tiers. Broad all-user privacy, transparency, safety-assessment and liability framework, with stronger child protections. FTC rulemaking and provider security program within 12 months of hypothetical enactment; no separate general commencement clause.",
  "points": [
   {
    "sector": "AI companions",
    "provision": "§2(a)(1)(A)–(D)",
    "text": "Limit processing non-input personal data to necessary express requests with affirmative consent; prohibit chat-log advertising, excess personality profiling and minor-data processing without parental consent (specified age exception)."
   },
   {
    "sector": "AI companions",
    "provision": "§2(a)(1)(C)(ii)–(iii),(G)",
    "text": "Ban training on known under-18 user chat logs/personal data; training for users over 18 requires affirmative consent. No retaliation/discrimination for refusal."
   },
   {
    "sector": "AI companions",
    "provision": "§2(a)(1)(E)–(F), (2)",
    "text": "Prohibit chat-log sales; retention capped at five years except legal necessity; portable access and requested deletion, without discriminatory treatment."
   },
   {
    "sector": "AI companions",
    "provision": "§2(a)(3)–(4)",
    "text": "Maintain proportionate written security program and public summary within 12 months; government access to input/chat logs restricted to specified court warrant."
   },
   {
    "sector": "AI companions",
    "provision": "§2(b)",
    "text": "Do not represent inputs/chat logs as confidential or imply licensed professional equivalent. Accessible, language-matched nonhuman disclosure before output, hourly and when asked."
   },
   {
    "sector": "AI companions",
    "provision": "§2(c)(1)–(2)",
    "text": "Monthly harm, emotional-dependency and compulsive-use risk assessments; publish results quarterly under FTC metrics."
   },
   {
    "sector": "AI companions",
    "provision": "§2(c)(3)",
    "text": "Disable features/settings creating unreasonable risk of covered harm, emotional dependency or compulsive use for known or reasonably knowable under-18s."
   },
   {
    "sector": "General / other",
    "provision": "§2(d)",
    "text": "Customer-service chatbot disclosures at initiation; offer immediate transfer on consumer request to US-based human operator."
   },
   {
    "sector": "AI companions",
    "provision": "§3–4",
    "text": "FTC rules within 12 months; FTC/state enforcement; private remedies including statutory damages and injury liability even with reasonable care or absent direct contractual relationship."
   },
   {
    "sector": "AI companions",
    "provision": "§6–7",
    "text": "Preserve existing legal remedies and state protections at least as protective."
   }
  ],
  "supplemental": [
   {
    "title": "Official GovInfo legislative action record",
    "url": "https://www.govinfo.gov/bulkdata/BILLSTATUS/119/hr/BILLSTATUS-119hr9619.xml"
   }
  ]
 },
 "US-HR7045-2026": {
  "source": "https://www.govinfo.gov/content/pkg/BILLS-119hr7045ih/html/BILLS-119hr7045ih.htm",
  "scope": "Repeals 47 USC §230 intermediary liability provision across interactive computer services, relevant to social, gaming and AI platforms where applicable. This is broad statutory change, not a minors-only bill.",
  "authority": "Courts applying existing causes of action, defenses and statutory amendments; does not establish a new dedicated regulator.",
  "tierNote": "No risk tiers or direct design/age-verification obligations. Repeal would operate on enactment. Official related H.R.10332 Sunset Section 230 Act proposes two-year delayed repeal, not a companion identical date.",
  "points": [
   {
    "sector": "General / other",
    "provision": "§2(a)",
    "text": "Repeal Communications Act §230, removing the statutory framework for third-party-content immunity and specified good-faith moderation protection. Does not itself create blanket liability or a new cause of action."
   },
   {
    "sector": "General / other",
    "provision": "§2(b)(1)–(10)",
    "text": "Conform cross-references and definitions in communications, trademark, copyright, criminal, controlled-substance, judicial security, gambling-related and other statutes to the repeal."
   },
   {
    "sector": "General / other",
    "provision": "§2(c)",
    "text": "Immediate effective date on hypothetical enactment; no actual repeal or commencement recorded."
   }
  ],
  "supplemental": [
   {
    "title": "Official GovInfo legislative action record",
    "url": "https://www.govinfo.gov/bulkdata/BILLSTATUS/119/hr/BILLSTATUS-119hr7045.xml"
   },
   {
    "title": "Official related H.R.10332 Sunset Section 230 Act full text",
    "url": "https://www.govinfo.gov/content/pkg/BILLS-119hr10332ih/html/BILLS-119hr10332ih.htm"
   },
   {
    "title": "Related H.R.10332 legislative history",
    "url": "https://www.govinfo.gov/bulkdata/BILLSTATUS/119/hr/BILLSTATUS-119hr10332.xml"
   }
  ]
 }
})

Object.assign(detailedLaws, {
 "US-S5171-2026": {
  "source": "https://www.govinfo.gov/content/pkg/BILLS-119s5171es/html/BILLS-119s5171es.htm",
  "scope": "AI-enabled toys equipped with open-ended conversational chatbot; child under 13. Excludes scripted/narrow task, closed educational/clinical and referral-only outputs. Senate engrossed version governs this summary.",
  "authority": "National Academies of Sciences, Engineering and Medicine (NASEM); FTC and CPSC with NIST consultation.",
  "tierNote": "No risk tiers. Research and joint planning mandate, not a commercial toy ban or direct platform compliance obligations. Study starts within 6 months of hypothetical enactment; joint plan due within 2 years.",
  "points": [
   {
    "sector": "AI companions",
    "provision": "§2",
    "text": "Defines covered AI-enabled toys as children’s toys equipped with an open-ended AI chatbot. Narrow/scripted, referral-only and closed educational or clinical products excluded."
   },
   {
    "sector": "AI companions",
    "provision": "§3(1)–(3)",
    "text": "NASEM must start a study within six months assessing physical, mental, emotional and social injury risks and outcomes at different developmental stages, and educational outcomes outside schools."
   },
   {
    "sector": "AI companions",
    "provision": "§3(4)–(6)",
    "text": "Study adoption/use of parental controls and legal boundaries/best practices for marketing, collecting, using, disclosing or selling children’s personal information."
   },
   {
    "sector": "AI companions",
    "provision": "§3(7)",
    "text": "Assess actions Congress, agencies, manufacturers and developers/marketers can take to reduce risks and improve outcomes."
   },
   {
    "sector": "AI companions",
    "provision": "§4(1)",
    "text": "FTC and CPSC, consulting NIST, submit joint action plan to congressional committees within two years, including legislative and administrative recommendations, chatbot toy disclosures, marketing, privacy, safety and independent review standards."
   },
   {
    "sector": "AI companions",
    "provision": "§4(2)",
    "text": "Include intended consumer and public education initiatives."
   }
  ],
  "supplemental": [
   {
    "title": "Official GovInfo legislative action record",
    "url": "https://www.govinfo.gov/bulkdata/BILLSTATUS/119/s/BILLSTATUS-119s5171.xml"
   },
   {
    "title": "Original introduced text",
    "url": "https://www.govinfo.gov/content/pkg/BILLS-119s5171is/html/BILLS-119s5171is.htm"
   },
   {
    "title": "Senate reported substitute",
    "url": "https://www.govinfo.gov/content/pkg/BILLS-119s5171rs/html/BILLS-119s5171rs.htm"
   },
   {
    "title": "Senate committee report 119-170",
    "url": "https://www.govinfo.gov/content/pkg/CRPT-119srpt170/html/CRPT-119srpt170.htm"
   }
  ]
 },
 "US-S5154-2026": {
  "source": "https://www.govinfo.gov/content/pkg/BILLS-119s5154is/html/BILLS-119s5154is.htm",
  "scope": "Companion AI chatbots made available to US individuals, including educational/tutoring, relational and therapeutic systems. Under 18. Exempts no-memory or highly narrow tasks, including game bots limited to game replies and incapable of specified harmful/off-topic discussion.",
  "authority": "FTC and state attorneys general; NIST study.",
  "tierNote": "Tier I educational chatbots cannot offer companionship/therapy or create strong parasocial attachment. Tier II simulates relationships/friendship, not therapeutic support. Tier III mental health, therapy or quasi-therapy. Distinct Husted follow-on to S2714, not identical or formally companion. Proposed commencement 180 days after enactment.",
  "points": [
   {
    "sector": "Video games",
    "provision": "§2(2)(A)(ii)",
    "text": "Exclude narrow game bots only when restricted to game-related replies and unable to discuss unrelated topics or specified mental-health, self-harm or sexually explicit matters."
   },
   {
    "sector": "AI companions",
    "provision": "§3",
    "text": "Take reasonable measures against harmful outputs, child sexual exploitation, human deception, false medical credentials, emotional dependency and simulated romantic relationships with minors."
   },
   {
    "sector": "AI companions",
    "provision": "§4(a)",
    "text": "Require accounts and age/date-of-birth assurance; for minors require parent contact and protective settings, usage controls and parental crisis notification."
   },
   {
    "sector": "AI companions",
    "provision": "§4(b), §5",
    "text": "Plain nonhuman disclosure at each interaction start. Tier I repeat every three hours; prohibit claims of human or professional status to minors."
   },
   {
    "sector": "AI companions",
    "provision": "§6(1)–(3)",
    "text": "Tier II repeat disclosure hourly and break reminders every 90 minutes; publish evidence-based crisis detection/referral protocols, prohibit chatbot crisis counselling and notify parents without unreasonable delay."
   },
   {
    "sector": "AI companions",
    "provision": "§6(4)",
    "text": "Tier II prohibit persistent memory/history across minor interactions except compliance necessity."
   },
   {
    "sector": "AI companions",
    "provision": "§7(1)–(3)",
    "text": "Tier III minors allowed only with licensed professional supervision; hourly disclosures and break reminders, crisis referral/parent notification; no diagnoses, treatment decisions or standalone care."
   },
   {
    "sector": "AI companions",
    "provision": "§7(4), §9(b)",
    "text": "Tier III written continuous monitoring, staff crisis familiarity, recordkeeping, training-data/collection documentation and FTC-determined health privacy safeguards."
   },
   {
    "sector": "AI companions",
    "provision": "§9(a),(c)",
    "text": "Ban targeted advertising based on minor conversation/emotional/profiling data; third-party sale/sharing requires verifiable parental consent. Enable minor conversation-history deletion, instructions and confirmation."
   },
   {
    "sector": "AI companions",
    "provision": "§8, §10–13",
    "text": "FTC/state enforcement; NIST study; FTC annual reports on tier risks/compliance; no proactive monitoring beyond express duties."
   }
  ],
  "supplemental": [
   {
    "title": "Official GovInfo legislative action record",
    "url": "https://www.govinfo.gov/bulkdata/BILLSTATUS/119/s/BILLSTATUS-119s5154.xml"
   },
   {
    "title": "Earlier CHAT Act S.2714 original text",
    "url": "https://www.govinfo.gov/content/pkg/BILLS-119s2714is/html/BILLS-119s2714is.htm"
   },
   {
    "title": "Earlier CHAT Act official action history",
    "url": "https://www.govinfo.gov/bulkdata/BILLSTATUS/119/s/BILLSTATUS-119s2714.xml"
   }
  ]
 },
 "US-HR9757-2026": {
  "source": "https://www.govinfo.gov/content/pkg/BILLS-119hr9757ih/html/BILLS-119hr9757ih.htm",
  "scope": "Operators developing and publicly offering AI primarily simulating conversation and human interaction. Minor account holder known or reasonably certain to be under 18. Excludes incidental, research, narrow-topic, business-only and certain assistants; stores/search engines not operators solely as intermediaries.",
  "authority": "FTC; unfair/deceptive practices enforcement.",
  "tierNote": "No risk tiers. Certain nonhuman disclosure, crisis protocols and mental-health representation rules also apply beyond minors. Proposed commencement one year after enactment.",
  "points": [
   {
    "sector": "AI companions",
    "provision": "§2(a)(1)",
    "text": "Disclose AI identity to minor account holders continuously or at each interaction start and every three hours."
   },
   {
    "sector": "AI companions",
    "provision": "§2(a)(2)",
    "text": "Prohibit unpredictable points/rewards intended to encourage greater minor engagement."
   },
   {
    "sector": "AI companions",
    "provision": "§2(a)(3)",
    "text": "Institute reasonable measures preventing sexually explicit visual material, encouragement of sexual conduct or sexual objectification involving minor users."
   },
   {
    "sector": "AI companions",
    "provision": "§2(a)(4)",
    "text": "Reasonably prevent outputs misleading minors into believing they interact with a human, including claims of sentience, emotional dependency and romantic simulation."
   },
   {
    "sector": "AI companions",
    "provision": "§2(a)(5)",
    "text": "Provide minor account holders and parents/guardians tools for screen time and account settings."
   },
   {
    "sector": "AI companions",
    "provision": "§2(a)(6)",
    "text": "Disclose AI identity to general users who might reasonably believe the service is human, using persistent or three-hour recurring notice."
   },
   {
    "sector": "AI companions",
    "provision": "§2(a)(7)",
    "text": "Adopt self-harm crisis response protocols making reasonable efforts to refer users to crisis service providers."
   },
   {
    "sector": "AI companions",
    "provision": "§2(a)(8)",
    "text": "Do not knowingly and intentionally program statements that reasonably imply licensed professional psychology or behavioural health services."
   },
   {
    "sector": "AI companions",
    "provision": "§2(b),(d)",
    "text": "FTC enforcement for violations as unfair/deceptive practices; commencement one year after enactment."
   }
  ],
  "supplemental": [
   {
    "title": "Official GovInfo legislative action record",
    "url": "https://www.govinfo.gov/bulkdata/BILLSTATUS/119/hr/BILLSTATUS-119hr9757.xml"
   }
  ]
 },
 "US-S4199-2026": {
  "source": "https://www.govinfo.gov/content/pkg/BILLS-119s4199rs/html/BILLS-119s4199rs.htm",
  "scope": "Developers and deployers of adaptive conversational AI available in interstate or foreign commerce. Knowledge of under-18 user includes actual or objectively fairly implied knowledge. Duties allocated by developer/deployer.",
  "authority": "FTC and state attorneys general; HHS/NIH and CDC research.",
  "tierNote": "No risk tiers. Reported substitute sets concrete session limits with optional parental extension, unlike initial text leaving period to FTC rulemaking. Original 30-minute identity reminders replaced by new/resumed-conversation disclosures. No separate commencement date in reported text.",
  "points": [
   {
    "sector": "AI companions",
    "provision": "§4(a)",
    "text": "Disclose nonhuman AI identity and generated content in plain age-appropriate language at each conversation start and resumed conversation after 24 hours of inactivity."
   },
   {
    "sector": "AI companions",
    "provision": "§4(b)(1)–(2)",
    "text": "Use only personal data collected in current session for output/personalisation; default ends after 12 hours from last user input or three days from start, whichever first. Bot activity cannot extend it."
   },
   {
    "sector": "AI companions",
    "provision": "§4(b)(3)",
    "text": "Offer parental affirmative choices to extend sessions, including indefinite, never preselected; explain effect, allow accessible easy revocation, prohibit manipulative interfaces or forcing selection."
   },
   {
    "sector": "AI companions",
    "provision": "§4(c)",
    "text": "Disable minor usage-based rewards/badges, non-disclosure notifications/push alerts, unsolicited output or engagement, and simulated social presence indicators."
   },
   {
    "sector": "AI companions",
    "provision": "§5(a)",
    "text": "Prohibit ads to minors and recommendations materially influenced by financial connections."
   },
   {
    "sector": "AI companions",
    "provision": "§5(b)",
    "text": "Prohibit processing or third-party transfer of minor personal data for algorithm training; permit processing to test or remedy risks."
   },
   {
    "sector": "AI companions",
    "provision": "§5(c)",
    "text": "Process minor input data only for current-session outputs or risk testing/remediation."
   },
   {
    "sector": "AI companions",
    "provision": "§6–8",
    "text": "Protect whistleblowers from retaliation; add AI chatbot effects to HHS research and national youth/adult health surveys."
   },
   {
    "sector": "AI companions",
    "provision": "§9–10",
    "text": "FTC/state enforcement; preserve equally or more protective state rules. Knowledge assessment uses reliable totality-of-circumstances evidence, without mandated age gating/verification or new age data collection."
   }
  ],
  "supplemental": [
   {
    "title": "Official GovInfo legislative action record",
    "url": "https://www.govinfo.gov/bulkdata/BILLSTATUS/119/s/BILLSTATUS-119s4199.xml"
   },
   {
    "title": "Original introduced text",
    "url": "https://www.govinfo.gov/content/pkg/BILLS-119s4199is/html/BILLS-119s4199is.htm"
   },
   {
    "title": "Senate committee report 119-178",
    "url": "https://www.govinfo.gov/content/pkg/CRPT-119srpt178/html/CRPT-119srpt178.htm"
   }
  ]
 },
 "US-S4407-2026": {
  "source": "https://www.govinfo.gov/content/pkg/BILLS-119s4407rs/html/BILLS-119s4407rs.htm",
  "scope": "Public-facing AI chatbot services with actual or objectively implied knowledge of child under 13 or teen 13–17. Excludes specified scripted, narrow, search/indexing, closed educational/clinical and referral systems.",
  "authority": "FTC and state attorneys general; NSF and GAO research.",
  "tierNote": "No service risk tiers, but age-differentiated family account and parental consent regime, with tiered optional settings on time and memory. Proposed commencement one year after enactment. Distinct Cruz CHATBOT Act, not Husted CHAT Act/2.0.",
  "points": [
   {
    "sector": "AI companions",
    "provision": "§3–4",
    "text": "Require known under-13s linked to family accounts; known teens require direct parental notice/verifiable consent and family-account option. If no family account for teen, lock protective defaults."
   },
   {
    "sector": "AI companions",
    "provision": "§3(c)–(d), §4(b)",
    "text": "Suspend and terminate noncompliant accounts if unresolved within 180 days; parent consent revocable. Delete terminated user data subject to law, with limited 90-day portable-data access."
   },
   {
    "sector": "AI companions",
    "provision": "§5(a)",
    "text": "Family controls cover time, rewards, push alerts, financial transactions, unsolicited outputs, transparency labels, memory limits and bypass alerts."
   },
   {
    "sector": "AI companions",
    "provision": "§5(b)–(e)",
    "text": "Parents of children can access available conversations/activity and monitoring features. Set most protective defaults; provide accessible choices, explanations and reporting/contact routes."
   },
   {
    "sector": "AI companions",
    "provision": "§6",
    "text": "Prohibit use/disclosure of child/teen personal data for targeted ads; permit age-appropriate ads based solely on age."
   },
   {
    "sector": "AI companions",
    "provision": "§7",
    "text": "Age knowledge based on competent, reliable evidence. No compulsory age gate or newly collected age data; voluntarily collected compliance data limited to necessary use/retention."
   },
   {
    "sector": "AI companions",
    "provision": "§8(a)",
    "text": "Reasonable efforts to prevent material assistance with suicidal actions or obscene material for minors."
   },
   {
    "sector": "AI companions",
    "provision": "§8(b)–(d)",
    "text": "Knowingly received self-harm assistance requests trigger prompt crisis referral, parent notification for linked accounts and a record for child users; publish processes, preserve lawful expression."
   },
   {
    "sector": "AI companions",
    "provision": "§9–10",
    "text": "NSF study on youth relationships and chatbot design, report within two years; GAO best-practices report."
   },
   {
    "sector": "AI companions",
    "provision": "§11–14",
    "text": "FTC/state enforcement and preservation of equally or more protective state rules. Proposed commencement one year after enactment."
   }
  ],
  "supplemental": [
   {
    "title": "Official GovInfo legislative action record",
    "url": "https://www.govinfo.gov/bulkdata/BILLSTATUS/119/s/BILLSTATUS-119s4407.xml"
   },
   {
    "title": "Original introduced text",
    "url": "https://www.govinfo.gov/content/pkg/BILLS-119s4407is/html/BILLS-119s4407is.htm"
   },
   {
    "title": "Senate committee report 119-179",
    "url": "https://www.govinfo.gov/content/pkg/CRPT-119srpt179/html/CRPT-119srpt179.htm"
   }
  ]
 },
 "US-S5226-2026": {
  "source": "https://www.govinfo.gov/content/pkg/BILLS-119s5226is/html/BILLS-119s5226is.htm",
  "scope": "Commercial social networks primarily enabling users to interact with user-generated content; child under 16. Excludes email, text messaging, educational platforms, video conferencing and gaming where social interaction is incidental; FTC may clarify scope.",
  "authority": "FTC and state attorneys general / authorities; rulemaking on age/consent methods and parent account controls.",
  "tierNote": "No risk tiers. Under-16 parental approval regime; no general ban on child use because authorised parent-supervised accounts allowed. No separate effective date in bill text.",
  "points": [
   {
    "sector": "Social media",
    "provision": "§2(b)(1)",
    "text": "Do not permit known or should-know under-16 users to create or maintain accounts without verifiable parental consent; authorised accounts must be parent-supervised."
   },
   {
    "sector": "Social media",
    "provision": "§2(b)(2)(A)",
    "text": "Take reasonable steps to determine child status, parental-consent verification and whether the account is parent-supervised."
   },
   {
    "sector": "Social media",
    "provision": "§2(b)(2)(B)",
    "text": "Use verification information only for compliance; delete when user turns 16 or deletes account earlier, unless other law requires retention."
   },
   {
    "sector": "Social media",
    "provision": "§2(d)(5)",
    "text": "Parent oversight tools include privacy/account settings, time limits, disabling direct/private messages and managing contacts or following and viewing activity."
   },
   {
    "sector": "Social media",
    "provision": "§2(d)(5)(D)",
    "text": "Enable parents to limit, approve or disable purchases and other financial transactions."
   },
   {
    "sector": "Social media",
    "provision": "§2(b)(3),(d)(6)(B)",
    "text": "FTC may specify acceptable age and consent verification methods, minimum parent oversight requirements and classify emerging services."
   },
   {
    "sector": "Social media",
    "provision": "§2(c)",
    "text": "FTC and state enforcement of violations via unfair/deceptive practice provisions and civil actions."
   },
   {
    "sector": "Video games",
    "provision": "§2(d)(6)",
    "text": "Online gaming is excluded when social interaction is incidental; not a blanket exclusion for social gaming that satisfies the platform definition."
   }
  ],
  "supplemental": [
   {
    "title": "Official GovInfo legislative action record",
    "url": "https://www.govinfo.gov/bulkdata/BILLSTATUS/119/s/BILLSTATUS-119s5226.xml"
   }
  ]
 },
 "US-HR9619-2026": {
  "source": "https://www.govinfo.gov/content/pkg/BILLS-119hr9619ih/html/BILLS-119hr9619ih.htm",
  "scope": "Adaptive open-ended AI chatbot providers, including relational companion systems; excludes narrow-only contextual reply applications. Separate customer service provisions apply to business entities. Under-18 actual or objectively implied knowledge for child-specific duties.",
  "authority": "FTC; state enforcement and private causes of action, including injury liability.",
  "tierNote": "No risk tiers. Broad all-user privacy, transparency, safety-assessment and liability framework, with stronger child protections. FTC rulemaking and provider security program within 12 months of hypothetical enactment; no separate general commencement clause.",
  "points": [
   {
    "sector": "AI companions",
    "provision": "§2(a)(1)(A)–(D)",
    "text": "Limit processing non-input personal data to necessary express requests with affirmative consent; prohibit chat-log advertising, excess personality profiling and minor-data processing without parental consent (specified age exception)."
   },
   {
    "sector": "AI companions",
    "provision": "§2(a)(1)(C)(ii)–(iii),(G)",
    "text": "Ban training on known under-18 user chat logs/personal data; training for users over 18 requires affirmative consent. No retaliation/discrimination for refusal."
   },
   {
    "sector": "AI companions",
    "provision": "§2(a)(1)(E)–(F), (2)",
    "text": "Prohibit chat-log sales; retention capped at five years except legal necessity; portable access and requested deletion, without discriminatory treatment."
   },
   {
    "sector": "AI companions",
    "provision": "§2(a)(3)–(4)",
    "text": "Maintain proportionate written security program and public summary within 12 months; government access to input/chat logs restricted to specified court warrant."
   },
   {
    "sector": "AI companions",
    "provision": "§2(b)",
    "text": "Do not represent inputs/chat logs as confidential or imply licensed professional equivalent. Accessible, language-matched nonhuman disclosure before output, hourly and when asked."
   },
   {
    "sector": "AI companions",
    "provision": "§2(c)(1)–(2)",
    "text": "Monthly harm, emotional-dependency and compulsive-use risk assessments; publish results quarterly under FTC metrics."
   },
   {
    "sector": "AI companions",
    "provision": "§2(c)(3)",
    "text": "Disable features/settings creating unreasonable risk of covered harm, emotional dependency or compulsive use for known or reasonably knowable under-18s."
   },
   {
    "sector": "AI companions",
    "provision": "§3–4",
    "text": "FTC rules within 12 months; FTC/state enforcement; private remedies including statutory damages and injury liability even with reasonable care or absent direct contractual relationship."
   },
   {
    "sector": "AI companions",
    "provision": "§6–7",
    "text": "Preserve existing legal remedies and state protections at least as protective."
   },
   {
    "sector": "General / other",
    "provision": "§2(d)",
    "text": "Customer-service chatbot disclosures at initiation; offer immediate transfer on consumer request to US-based human operator."
   }
  ],
  "supplemental": [
   {
    "title": "Official GovInfo legislative action record",
    "url": "https://www.govinfo.gov/bulkdata/BILLSTATUS/119/hr/BILLSTATUS-119hr9619.xml"
   }
  ]
 },
 "US-HR7045-2026": {
  "source": "https://www.govinfo.gov/content/pkg/BILLS-119hr7045ih/html/BILLS-119hr7045ih.htm",
  "scope": "Repeals 47 USC §230 intermediary liability provision across interactive computer services, relevant to social, gaming and AI platforms where applicable. This is broad statutory change, not a minors-only bill.",
  "authority": "Courts applying existing causes of action, defenses and statutory amendments; does not establish a new dedicated regulator.",
  "tierNote": "No risk tiers or direct design/age-verification obligations. Repeal would operate on enactment. Official related H.R.10332 Sunset Section 230 Act proposes two-year delayed repeal, not a companion identical date.",
  "points": [
   {
    "sector": "General / other",
    "provision": "§2(a)",
    "text": "Repeal Communications Act §230, removing the statutory framework for third-party-content immunity and specified good-faith moderation protection. Does not itself create blanket liability or a new cause of action."
   },
   {
    "sector": "General / other",
    "provision": "§2(b)(1)–(10)",
    "text": "Conform cross-references and definitions in communications, trademark, copyright, criminal, controlled-substance, judicial security, gambling-related and other statutes to the repeal."
   },
   {
    "sector": "General / other",
    "provision": "§2(c)",
    "text": "Immediate effective date on hypothetical enactment; no actual repeal or commencement recorded."
   }
  ],
  "supplemental": [
   {
    "title": "Official GovInfo legislative action record",
    "url": "https://www.govinfo.gov/bulkdata/BILLSTATUS/119/hr/BILLSTATUS-119hr7045.xml"
   },
   {
    "title": "Official related H.R.10332 Sunset Section 230 Act full text",
    "url": "https://www.govinfo.gov/content/pkg/BILLS-119hr10332ih/html/BILLS-119hr10332ih.htm"
   },
   {
    "title": "Related H.R.10332 legislative history",
    "url": "https://www.govinfo.gov/bulkdata/BILLSTATUS/119/hr/BILLSTATUS-119hr10332.xml"
   }
  ]
 }
})

Object.assign(politics, {
 "BR-V8-PL751-20260225-KATAGUIRI": {
  "text": "Kataguiri proposed abolishing ECA Digital Article 20, arguing the loot-box prohibition is disproportionate, harms game developers, esports and investment, and overrides parental decisions. He favours transparent consumer information and parental controls over a blanket prohibition. This bill is not enacted.",
  "source": "https://www.camara.leg.br/proposicoesWeb/prop_mostrarintegra?codteor=3087908&filename=PL+751%2F2026",
  "basis": "Primary-source review · official parliamentary record"
 },
 "BR-V8-PL751-20261210-ZANATTA": {
  "text": "Zanatta recommended approving the bill with a broader substitute to repeal Articles 20–21, the loot-box definition and mandatory default limits on usage-extending features. She favoured parental supervision and existing sectoral safeguards, criticised broad ECA Digital regulation, and proposed wider reconsideration. No committee adoption confirmed.",
  "source": "https://www.camara.leg.br/proposicoesWeb/prop_mostrarintegra?codteor=3214823&filename=Parecer-CPASF-2026-12-10",
  "basis": "Primary-source review · official parliamentary record"
 },
 "BR-V8-RIC134-20260302-WIMMER": {
  "text": "Wimmer confirmed strengthened best-interest, transparency and risk-assessment requirements for children’s data in online games and rejected age self-declaration for legally restricted products. ANPD had initiated monitoring of 37 companies and identified ongoing TikTok, Meta, X and Grok proceedings; final decisions were not reported.",
  "source": "https://www.camara.leg.br/proposicoesWeb/prop_mostrarintegra?codteor=3137746",
  "basis": "Primary-source review · official parliamentary record"
 },
 "BR-V8-RIC134-20260525-MINISTER": {
  "text": "The minister transmitted SEDIGI and ANPD technical replies on children’s safety, including age-assurance policy, consultation evidence, risk-proportionate safeguards and enforcement monitoring. The response described work on regulatory alternatives and safeguards without prescribing a single age-verification technology or announcing a final platform sanction.",
  "source": "https://www.camara.leg.br/proposicoesWeb/prop_mostrarintegra?codteor=3137746",
  "basis": "Primary-source review · official parliamentary record"
 },
 "BR-V8-RIC1471-20260724-REPLY": {
  "text": "The minister transmitted SENASP, SEDIGI and Federal Police evidence confirming formal requests to Discord for data preservation, user identification and removal of illegal content. Replies documented cooperation, emergency requests and removal of groups and links, while distinguishing police investigations from platform regulation and oversight.",
  "source": "https://www.camara.leg.br/proposicoesWeb/prop_mostrarintegra?codteor=3167839",
  "basis": "Primary-source review · official parliamentary record"
 },
 "BR-V8-CCS-20260302-HORTA": {
  "text": "Horta distinguished age-rated material requiring parental supervision from legally prohibited products requiring age verification, including loot boxes, and illegal content requiring proactive removal. He advocated data minimisation, interoperable age signals and privacy-preserving technology, stressing proportionality and costs to smaller providers.",
  "source": "https://legis.senado.leg.br/escriba-servicosweb/reuniao/pdf/14404#page=4",
  "basis": "Primary-source review · official parliamentary record"
 },
 "BR-V8-CCS-20260302-MIOLA": {
  "text": "Miola outlined ANPD’s three implementation tracks: regulatory clarification with the Justice Ministry, preparations to supervise compliance and institutional restructuring after its transformation into a regulatory agency. Age assurance and categorisation of unsuitable or prohibited digital services were core priorities for proportionate enforcement.",
  "source": "https://legis.senado.leg.br/escriba-servicosweb/reuniao/pdf/14404#page=4",
  "basis": "Primary-source review · official parliamentary record"
 },
 "BR-V8-CCS-20260302-SANTOS": {
  "text": "Santos urged senators to progress the remaining eight child-protection proposals passed by the Chamber, while emphasising that implementing ECA Digital requires coordinated government, civil-society and family involvement. She framed comprehensive digital education and practical implementation as indispensable to effective protections.",
  "source": "https://legis.senado.leg.br/escriba-servicosweb/reuniao/pdf/14404#page=4",
  "basis": "Primary-source review · official parliamentary record"
 },
 "BR-V8-COMMS-20260625-KICIS": {
  "text": "Kicis opposed excluding children wholesale from digital networks, contrasting Brazil’s protected-access model with bans elsewhere. She advocated preserving access while imposing shared responsibilities on parents, digital platforms and government for child safety, during a hearing on implementation challenges.",
  "source": "https://www.camara.leg.br/noticias/1285746-ativistas-e-gestores-publicos-apontam-desafios-para-a-implementacao-do-eca-digital",
  "basis": "Primary-source review · official parliamentary record"
 },
 "BR-V8-CDC-20260904-CARVALHO": {
  "text": "Carvalho requested a hearing on Brazil’s legal framework for video games, regulatory challenges, industry development and digital inclusion of people with disabilities. The committee approved the hearing request and planned to invite industry, accessibility and ANCINE representatives. No proposed binding accessibility duties were specified.",
  "source": "https://www2.camara.leg.br/atividade-legislativa/comissoes/comissoes-permanentes/cdc/noticias/2026/deputados-debaterao-regulamentacao-de-games-e-acessibilidade-para-pcds",
  "basis": "Primary-source review · official parliamentary record"
 },
 "CA-V8-HOC157-HARDY": {
  "text": "Hardy criticised excluding video-game platforms from the safe-social-media bill because live chat is an everyday communication channel for children. He argued the omission could undermine age restrictions and asked Parliament to scrutinise who controls verification and privacy in implementation.",
  "source": "https://www.ourcommons.ca/DocumentViewer/en/45-1/house/sitting-157/hansard#Int-13662735",
  "basis": "Primary-source review · official parliamentary record"
 },
 "CA-V8-HOC157-CODY": {
  "text": "Cody highlighted reports of Australian children moving to gaming and messaging services outside the initial age ban. She pointed to Roblox and Discord chat features and contact risks, arguing Canadian safeguards should account for displacement into excluded services rather than focus narrowly on named platforms.",
  "source": "https://www.ourcommons.ca/DocumentViewer/en/45-1/house/sitting-157/hansard#Int-13662755",
  "basis": "Primary-source review · official parliamentary record"
 },
 "CA-V8-HOC157-REMPEL": {
  "text": "Rempel Garner criticised leaving key platform coverage and age-restriction scope to future Cabinet regulation, rather than specifying them in legislation. She raised gaming platform safety and unintended effects on protected online communities, advocating stronger parliamentary scrutiny of scope and exemptions.",
  "source": "https://www.ourcommons.ca/DocumentViewer/en/45-1/house/sitting-157/hansard#Int-13662811",
  "basis": "Primary-source review · official parliamentary record"
 },
 "CA-V8-HOC157-LANTSMAN": {
  "text": "Lantsman supported concrete duties for AI chatbots to connect young users in crisis with people and rapid action against unlawful intimate content. Criticising ineffective self-regulation and inaccessible safety controls, she pressed for committee scrutiny of how protections would work in practice.",
  "source": "https://www.ourcommons.ca/DocumentViewer/en/45-1/house/sitting-157/hansard#Int-13661381",
  "basis": "Primary-source review · official parliamentary record"
 },
 "CA-V8-HOC157-KONANZ": {
  "text": "Konanz highlighted untested risks from AI chatbots and digital companions embedded in youth platforms, alongside attention-maximising algorithm design. She argued parents cannot control recommendations or see harmful exposure and sought enforceable protections that address the practical realities of children’s use.",
  "source": "https://www.ourcommons.ca/DocumentViewer/en/45-1/house/sitting-157/hansard#Int-13661588",
  "basis": "Primary-source review · official parliamentary record"
 },
 "CA-V8-HOC158-HO": {
  "text": "Ho contrasted the proposed European approach covering app stores, operating systems and gaming platforms with C-34’s narrower scope. He asked whether government intended to align internationally, how Parliament would retain decision-making authority, and whether Canadian families would be consulted about protective design implementation.",
  "source": "https://www.ourcommons.ca/DocumentViewer/en/45-1/house/sitting-158/hansard#Int-13665651",
  "basis": "Primary-source review · official parliamentary record"
 },
 "CA-V8-HOC158-SARI": {
  "text": "Sari compared dangerous AI companions and social platforms with unsafe consumer products, arguing that tools simulating friendship can reach distressed children with harmful advice. He supported enforceable platform responsibilities rather than treating harmful digital products as exempt from basic safety expectations.",
  "source": "https://www.ourcommons.ca/DocumentViewer/en/45-1/house/sitting-158/hansard#Int-13666166",
  "basis": "Primary-source review · official parliamentary record"
 },
 "CA-V8-HOC158-GAHEER": {
  "text": "Gaheer explained that chatbots would not face an automatic age ban but would have protective and responsible-operation duties, including directing users expressing thoughts of self-harm to intervention services. He supported public digital safety plans and expert commission oversight of effectiveness and compliance.",
  "source": "https://www.ourcommons.ca/DocumentViewer/en/45-1/house/sitting-158/hansard#Int-13667055",
  "basis": "Primary-source review · official parliamentary record"
 },
 "CA-V8-HOC158-KONANZ-Q": {
  "text": "Konanz questioned how the proposed highly secure verification would actually work and how regulators would ensure large technology companies delete verification data. She cited implementation concerns from the Australian experience and sought specifics rather than general assurances.",
  "source": "https://www.ourcommons.ca/DocumentViewer/en/45-1/house/sitting-158/hansard#Int-13667560",
  "basis": "Primary-source review · official parliamentary record"
 },
 "CA-V8-HOC158-HANLEY-A": {
  "text": "Hanley answered that the legislation would determine the standard, the commission would supply expertise, and technology companies would bear responsibility for selecting and implementing verification mechanisms. He did not identify a particular technology or concrete mechanism for validating deletion.",
  "source": "https://www.ourcommons.ca/DocumentViewer/en/45-1/house/sitting-158/hansard#Int-13667573",
  "basis": "Primary-source review · official parliamentary record"
 },
 "CA-V8-HOC143-FALK": {
  "text": "Falk argued C-34 addresses regulated social media and chatbot services with user-generated content but leaves commercial pornography sites insufficiently covered. She supported S-209’s targeted obligation for online pornography businesses to use effective age assurance, framing it as complementary legislation.",
  "source": "https://www.ourcommons.ca/DocumentViewer/en/45-1/house/sitting-143/hansard#Int-13610944",
  "basis": "Primary-source review · official parliamentary record"
 },
 "CA-V8-HOC143-NOORMOHAMED": {
  "text": "Noormohamed supported protective objectives while highlighting C-34 provisions requiring age assurance, safeguarding personal information and destroying it when no longer necessary. He stressed proportionality for freedom of expression and identified AI-generated harmful deepfakes as a further reason for protective regulation.",
  "source": "https://www.ourcommons.ca/DocumentViewer/en/45-1/house/sitting-143/hansard#Int-13610957",
  "basis": "Primary-source review · official parliamentary record"
 },
 "CA-V8-SEN6-MOODIE": {
  "text": "Moodie moved second reading of a national children and youth strategy, identifying chatbots’ unsafe advice, simulated relationships and AI-generated abusive content as emerging child risks. She argued a measurable national strategy should proactively monitor youth wellbeing and respond to changing digital conditions.",
  "source": "https://sencanada.ca/en/content/sen/chamber/451/debates/006db_2025-06-04-e",
  "basis": "Primary-source review · official parliamentary record"
 },
 "CA-V8-SEN70-MOODIE": {
  "text": "Moodie highlighted youth deliberations proposing actionable recommendations on AI chatbots, privacy, information integrity and age assurance. She described a standardized anonymised verification system intended to protect minors without diverting them into unmoderated spaces, presenting these youth recommendations for policy consideration.",
  "source": "https://sencanada.ca/en/content/sen/chamber/451/debates/070db_2026-04-30-e",
  "basis": "Primary-source review · official parliamentary record"
 },
 "CA-V8-SEN109-DALPHOND": {
  "text": "Dalphond supported appropriately limited ministerial orders under C-22, citing committee evidence that atypical electronic providers including game platforms with chat rooms can present exploitation risks. He favoured necessity, proportionality, impact assessment and judicial review, and said the ministerial power was not unlimited.",
  "source": "https://sencanada.ca/en/content/sen/chamber/451/debates/109db_2026-12-02-e",
  "basis": "Primary-source review · official parliamentary record"
 }
})
Object.assign(verifiedGovernmentLinks, {
 "BR-V8-RIC134-20260302-WIMMER": [
  "BR-RIC134-20260206-TONIETTO"
 ],
 "BR-V8-RIC134-20260525-MINISTER": [
  "BR-RIC134-20260206-TONIETTO"
 ],
 "BR-V8-RIC1471-20260724-REPLY": [
  "BR-RIC1471-20260526-COSTA"
 ],
 "CA-V8-HOC158-HANLEY-A": [
  "CA-V8-HOC158-KONANZ-Q"
 ]
})
Object.assign(detailedLaws, {
 "BR-PL751-2026": {
  "source": "https://www.camara.leg.br/proposicoesWeb/prop_mostrarintegra?codteor=3214823&filename=Parecer-CPASF-2026-12-10",
  "scope": "Bill proposes repeals of selected ECA Digital obligations; no new binding obligations or definitions. Original February bill targets loot boxes only; December rapporteur substitute expands proposed deletion.",
  "authority": "Brazil Chamber of Deputies · CPASF and CCJC; ANPD retains existing applicable enforcement",
  "tierNote": "No new risk tiers. Committee substitute is proposed only; current ECA Digital obligations remain. Amendment period officially five sitting sessions from 15 December 2026; exact closing date unverified.",
  "points": [
   {
    "sector": "Social media",
    "provision": "Art.3(II), repeal ECA Art.17 §4(II)",
    "text": "Remove the minimum parental-tool default restriction on features artificially increasing or extending usage (autoplay, time-use rewards, notifications and related features); other parental time-monitoring and control safeguards would remain."
   },
   {
    "sector": "Video games",
    "provision": "Art.3(I), repeal ECA Art.2(IV)",
    "text": "Delete ECA Digital definition of loot boxes."
   },
   {
    "sector": "Video games",
    "provision": "Art.3(III), repeal ECA Art.20",
    "text": "Remove ECA Digital prohibition of loot boxes in child-directed or likely child-accessible video games."
   },
   {
    "sector": "Video games",
    "provision": "Art.3(III), repeal ECA Art.21",
    "text": "Remove ECA Digital extension of interactive-game protection safeguards to likely child-accessible games and the default restriction requiring parental consent for interactive functionalities; Law 14.852/2024 remains unamended."
   },
   {
    "sector": "General / other",
    "provision": "Art.2, amend ECA Art.39 caput",
    "text": "Remove Article 20 from the obligations subject to modulation by product features, provider interference, user numbers and provider size."
   },
   {
    "sector": "General / other",
    "provision": "Art.4",
    "text": "Would enter into force on publication if enacted. No enactment or commencement date exists."
   }
  ],
  "supplemental": [
   {
    "title": "Original February bill · Article 20 repeal only",
    "url": "https://www.camara.leg.br/proposicoesWeb/prop_mostrarintegra?codteor=3087908&filename=PL+751%2F2026"
   },
   {
    "title": "Official legislative action/status record",
    "url": "https://www.camara.leg.br/proposicoesWeb/fichadetramitacao?idProposicao=2604695"
   }
  ]
 }
})

Object.assign(detailedLaws, {
 "CA-S209-2025": {
  "source": "https://www.parl.ca/DocumentViewer/en/45-1/bill/S-209/third-reading",
  "scope": "Senate-passed version as of 15 April 2026. Commercial online providers of pornographic material would be prohibited from making such material available to persons under 18, with prescription of privacy-preserving age assurance, enforcement and judicially supervised access orders. Incidental intermediary services are clarified as outside the commercial-purpose offence. Bill remains pending in HUMA. It is not a general social media or AI-companion prohibition.",
  "authority": "Canadian Parliament; designated enforcement authority if enacted",
  "tierNote": "No formal risk tiers: categorical under-18 threshold for commercial defined pornographic visual material; no general game, social-media or AI-chatbot restriction. All provisions are proposals, not current law.",
  "points": [
   {
    "sector": "General / other",
    "provision": "ss.2, 5",
    "text": "Commercial organisations making defined pornographic visual material available online to users under 18 would commit a summary-conviction offence; transmitting, distributing or selling are included."
   },
   {
    "sector": "General / other",
    "provision": "s.5(a)–(b)",
    "text": "Maximum fines CAD250,000 for first offence and CAD500,000 for subsequent offences."
   },
   {
    "sector": "General / other",
    "provision": "s.6",
    "text": "Incidental search, transmission, downloading, storage or access services do not themselves amount to commercially making pornographic material available."
   },
   {
    "sector": "General / other",
    "provision": "s.7(1)",
    "text": "Belief that a user was an adult is not a defence unless prescribed age verification or age estimation was implemented to limit access to persons aged at least 18."
   },
   {
    "sector": "General / other",
    "provision": "s.7(2)–(3)",
    "text": "Legitimate scientific, medical, educational or artistic purpose, or timely compliance with notice, provides a defence."
   },
   {
    "sector": "General / other",
    "provision": "s.9(2)",
    "text": "Designated enforcement authority may issue a notice specifying remedial steps, with 20 days for compliance and representations."
   },
   {
    "sector": "General / other",
    "provision": "s.10",
    "text": "After noncompliance, authority may seek Federal Court order within 20 further days requiring named respondent ISPs to prevent minors’ access, subject to statutory findings."
   },
   {
    "sector": "General / other",
    "provision": "s.11",
    "text": "Minister must table annual implementation report, including notices, applications and outcomes, within three months of fiscal-year end (or first 15 sitting days)."
   },
   {
    "sector": "General / other",
    "provision": "s.12(1)–(3)",
    "text": "Cabinet may prescribe age-assurance methods and administrative penalties. Methods must be highly effective, arm’s-length third-party operated, privacy-protective, purpose-limited, strictly necessary in data collection, delete data after verification/estimation and follow best practices. Consider representations when establishing violation/penalty."
   },
   {
    "sector": "General / other",
    "provision": "s.13",
    "text": "Operative clause sets commencement by Governor-in-Council order, if enacted. Despite marginal heading saying one year after Royal Assent, operative clause controls; no fixed calendar date established."
   }
  ]
 },
 "CA-S212-2025": {
  "source": "https://www.parl.ca/DocumentViewer/en/45-1/bill/S-212/third-reading",
  "scope": "Adjacent child wellbeing policy, not a platform-safety law. Bill would require a designated federal minister to develop a measurable strategy, consider emerging harms, consult children and stakeholders, and report publicly to Parliament. Sponsor speech identifies AI chatbot risks, but the Senate-passed statutory text does not impose specific AI, game or social media provider obligations.",
  "authority": "Canadian Parliament; designated federal minister if enacted",
  "tierNote": "None; cross-government national strategy only. No specific duties imposed on platforms, games or AI-companion services.",
  "points": [
   {
    "sector": "General / other",
    "provision": "s.4(1)–(2)(a)",
    "text": "Minister must develop national strategy with objectives including eliminating child poverty, equitable mental-health support, consistent living standards and compliance with listed international child-rights instruments."
   },
   {
    "sector": "General / other",
    "provision": "s.4(2)(b)–(c)",
    "text": "Set measurable outcomes and indicators, including distinct Indigenous perspectives and needs."
   },
   {
    "sector": "General / other",
    "provision": "s.4(2)(d)–(f)",
    "text": "Assess progress, plan action and preventive measures addressing unmet objectives and pressing harms, and identify resources."
   },
   {
    "sector": "General / other",
    "provision": "s.4(2)(g)",
    "text": "Propose public monitoring, continuing consultation, ability to update strategy for emerging needs, child complaints and parliamentary oversight."
   },
   {
    "sector": "General / other",
    "provision": "s.4(3)–(6)",
    "text": "Consult children, relevant ministers, provinces/municipalities, Indigenous bodies and stakeholders; culturally safe, linguistically appropriate and representative consultation; consider specified human-rights and reconciliation commitments."
   },
   {
    "sector": "General / other",
    "provision": "s.5",
    "text": "Table progress report within six months of Royal Assent and every six months until strategy is tabled."
   },
   {
    "sector": "General / other",
    "provision": "s.6",
    "text": "Table strategy within 24 months of Royal Assent, publish online within 10 days after both Houses receive it."
   },
   {
    "sector": "General / other",
    "provision": "s.7",
    "text": "Review every five years after strategy tabling, consult stakeholders and table findings within first 15 sitting days after completion."
   }
  ]
 }
})

Object.assign(politics, {
 "CA-V8-SUP-CHPC55-CHAMPOUX": {
  "text": "Champoux highlighted risks to children arising from game platform interactions, citing Roblox and questionable contacts with young users, and asked a witness for views on the issue. The answer came from a non-government witness; no government reply is inferred.",
  "source": "https://www.ourcommons.ca/DocumentViewer/en/45-1/CHPC/meeting-55/evidence#Int-13729276",
  "basis": "Primary-source review · official committee evidence"
 },
 "CA-V8-SUP-CHPC59-THOMAS": {
  "text": "Thomas raised a potential institutional gap: C-34 requires consultation with the Privacy Commissioner, while C-36 proposes removing private-sector privacy authority from that office. She asked whether the future digital safety commission consulting on its own privacy functions would create concerns.",
  "source": "https://www.ourcommons.ca/DocumentViewer/en/45-1/CHPC/meeting-59/evidence#Int-13771141",
  "basis": "Primary-source review · official committee evidence"
 },
 "CA-V8-SUP-CHPC59-DUFRESNE-C36": {
  "text": "Dufresne said proposed section 122’s age-verification consultation with his office and reporting guidance consultation with the RCMP were important. He recommended keeping the privacy consultation obligation even if C-36 restricted his mandate to public-sector privacy, stressing the critical value of these consultations.",
  "source": "https://www.ourcommons.ca/DocumentViewer/en/45-1/CHPC/meeting-59/evidence#Int-13771145",
  "basis": "Primary-source review · official committee evidence"
 },
 "CA-V8-SUP-CHPC59-HARDY": {
  "text": "Hardy suggested child-friendly settings should be established earlier, when parents purchase, set up or activate children’s devices, rather than relying on later controls within individual services. He asked whether necessary protections should apply from the outset to phones and tablets used by children.",
  "source": "https://www.ourcommons.ca/DocumentViewer/en/45-1/CHPC/meeting-59/evidence#Int-13771999",
  "basis": "Primary-source review · official committee evidence"
 },
 "CA-V8-SUP-CHPC59-DUFRESNE-DEFAULT": {
  "text": "Dufresne agreed privacy should be protected by default, citing the youth privacy code. Child-directed or likely child-accessed sites should avoid data collection and location tracking by default. Children should take action to share more, not less; the commission could promote best practices with industry.",
  "source": "https://www.ourcommons.ca/DocumentViewer/en/45-1/CHPC/meeting-59/evidence#Int-13772013",
  "basis": "Primary-source review · official committee evidence"
 },
 "UK-V8-WS-HCWS598": {
  "text": "Kyle described Ofcom’s draft child-safety codes as a foundation, not the final limit of online safety protection. He said providers had three months for child-risk assessment, expected robust enforcement, and committed government to updating legislation if safeguards fell short. The code’s subsequent legal status is separate.",
  "source": "https://questions-statements.parliament.uk/written-statements/detail/2025-04-24/HCWS598",
  "basis": "Primary-source review · official written ministerial statement"
 },
 "UK-V8-WS-HCWS623": {
  "text": "Kyle laid draft priorities covering safety by design, accountability, agile regulation, resilience and innovation. His stated intention was designation under section 172 after the statutory scrutiny period, unless Parliament objected. He prioritised children’s safety, but acknowledged Ofcom’s independent regulatory role.",
  "source": "https://questions-statements.parliament.uk/written-statements/detail/2025-05-08/HCWS623",
  "basis": "Primary-source review · official written ministerial statement"
 },
 "UK-V8-WS-HCWS769": {
  "text": "Kyle confirmed designation of the statement after scrutiny: Ofcom must have regard to the government’s priorities, publish planned actions within 40 days and review implementation annually. He reiterated a willingness to build on existing legislation where children and public safety require further action.",
  "source": "https://questions-statements.parliament.uk/written-statements/detail/2025-07-02/HCWS769",
  "basis": "Primary-source review · official written ministerial statement"
 },
 "UK-V8-WS-HLWS684": {
  "text": "Jones described the proposed mechanism as a way for qualified independent bodies to highlight systemic online-safety harms, including matters affecting children. Ofcom would determine eligibility and respond within statutory periods, allowing it to focus enforcement resources and identify systemic failings.",
  "source": "https://questions-statements.parliament.uk/written-statements/detail/2025-06-09/HLWS684",
  "basis": "Primary-source review · official written ministerial statement"
 },
 "UK-V8-WS-HCWS974": {
  "text": "Narayan proposed adding cyberflashing and encouragement or assistance of serious self-harm to Schedule 7. He framed the change as requiring regulated services to prioritise these risks, reduce exposure and prevent facilitation under the Act; this statement describes the draft’s intent, not its later status.",
  "source": "https://questions-statements.parliament.uk/written-statements/detail/2025-10-21/HCWS974",
  "basis": "Primary-source review · official written ministerial statement"
 },
 "UK-V8-WS-HCWS1370": {
  "text": "Kendall opened consultation on social media minimum ages, risky features including gaming and messaging, chatbot usage, age assurance, digital consent and parental support. She emphasised evidence gathering and industry responsibility for default safety rather than assuming the consultation would lead to one specific intervention.",
  "source": "https://questions-statements.parliament.uk/written-statements/detail/2026-03-02/HCWS1370",
  "basis": "Primary-source review · official written ministerial statement"
 },
 "UK-V8-WS-HCWS254": {
  "text": "Kendall committed to default curfews and limits on persuasive social media features for 16- and 17-year-olds, mandatory breaks for chatbot users under 18 and platform responsibility to mitigate age-check circumvention. She ruled out general VPN age-gating and noted potential further measures for unsafe therapy chatbots.",
  "source": "https://questions-statements.parliament.uk/written-statements/detail/2026-07-15/HCWS254",
  "basis": "Primary-source review · official written ministerial statement"
 },
 "UK-V8-WS-HCWS70": {
  "text": "Narayan laid a targeted draft amendment recommending perceptual hash matching or equivalent tools to prevent recirculation of known non-consensual intimate images, including synthetic images. He emphasised proactive detection beyond reports and explained that measures would apply after parliamentary scrutiny and issuance; the statement is not evidence of issuance.",
  "source": "https://questions-statements.parliament.uk/written-statements/detail/2026-06-01/HCWS70",
  "basis": "Primary-source review · official written ministerial statement"
 },
 "UK-V8-WS-HCWS124": {
  "text": "Narayan laid draft updates designed to strengthen crisis response for relevant regulated services, including arrangements for risk mitigation and cooperation with law enforcement where public safety is at risk. He distinguished existing duties from proposed code measures, which were subject to parliamentary scrutiny and later issuance.",
  "source": "https://questions-statements.parliament.uk/written-statements/detail/2026-06-18/HCWS124",
  "basis": "Primary-source review · official written ministerial statement"
 },
 "bedd48ea4b9ee97e8db0d67ac8a089b1": {
  "text": "Murray said independent research found industry loot-box safeguards were not fully effective. Government expects parental permission backed by informed understanding, spending controls and clear information. Ukie agreed a four-point plan on age assurance, awareness, transparency and monitoring, with details expected in late January 2027. Industry commitment, not a statutory ban.",
  "source": "https://questions-statements.parliament.uk/written-statements/detail/2026-12-04/HCWS537",
  "basis": "Primary-source upgrade · actual official written ministerial statement; same existing 4 Dec event"
 }
})

Object.assign(verifiedGovernmentLinks, {
 "CA-V8-SUP-CHPC59-DUFRESNE-C36": [
  "CA-V8-SUP-CHPC59-THOMAS"
 ],
 "CA-V8-SUP-CHPC59-DUFRESNE-DEFAULT": [
  "CA-V8-SUP-CHPC59-HARDY"
 ]
})

Object.assign(detailedLaws, {
 "UK-OSA-SI919-2025": {
  "source": "https://www.legislation.gov.uk/uksi/2025/919/made",
  "scope": "Ofcom procedural obligations and eligibility of entities submitting systemic complaints about regulated services. No new product access or design restriction.",
  "authority": "Ofcom",
  "tierNote": "No formal risk tiers. In force 31 December 2025.",
  "points": [
   {
    "sector": "General / other",
    "provision": "Reg.2",
    "text": "Eligible bodies represent users or the public, act independently of regulated services, contribute expert knowledge to public online-safety discussion, and have due regard to Ofcom guidance."
   },
   {
    "sector": "General / other",
    "provision": "Reg.3",
    "text": "Provide supporting evidence of representation, independence and expertise; identify a lead entity for joint complaints. Eligible entities within five years may certify unchanged information."
   },
   {
    "sector": "General / other",
    "provision": "Reg.4",
    "text": "Submit complaints in writing identifying the service, provider, conduct or feature, statutory ground and current objective supporting evidence; explain particular importance or large impact for single-provider cases."
   },
   {
    "sector": "General / other",
    "provision": "Reg.5",
    "text": "Ofcom must reject ineligible, out-of-scope, inadmissible single-provider or premature repeat complaints; may reject duplicative or insufficiently evidenced matters and those before courts or regulators."
   },
   {
    "sector": "General / other",
    "provision": "Regs.6–7",
    "text": "Entities may withdraw before a response; Ofcom must promptly acknowledge receipt and specify the receipt date."
   },
   {
    "sector": "General / other",
    "provision": "Reg.8",
    "text": "Ofcom must assess eligibility within 30 days, or 15 for qualifying unchanged prior eligibility, subject to time extensions for requested information."
   },
   {
    "sector": "General / other",
    "provision": "Reg.9",
    "text": "Ofcom must respond with reasons and publish a summary within the following 90 days, subject to information-related extensions."
   },
   {
    "sector": "General / other",
    "provision": "Reg.10",
    "text": "Generally one complaint per six months, with exceptions for replacement of an unresolved complaint, concluded proceedings elsewhere, and non-lead joint complainants."
   },
   {
    "sector": "General / other",
    "provision": "Reg.1",
    "text": "Regulations in force 31 December 2025 across the UK; these are regulator and complainant procedures, not new platform design obligations."
   }
  ]
 },
 "UK-OSA-GROWING-UP-2026": {
  "source": "https://www.gov.uk/government/consultations/growing-up-in-the-online-world-a-national-consultation",
  "scope": "Consultation and two-stage government response on children’s experiences of technology; policy commitments, not operative legal duties.",
  "authority": "Department for Science, Innovation and Technology",
  "tierNote": "Proposed age thresholds: under 16 and 16–17 online services, under 18 AI chatbots; implementation instruments separate. Closed May 26 2026.",
  "points": [
   {
    "sector": "Social media",
    "provision": "June response",
    "text": "Proposed minimum social-media access age of 16, with rigorous age checks."
   },
   {
    "sector": "Social media",
    "provision": "July response",
    "text": "Proposed default overnight curfews and persuasive-design restrictions (including autoplay and personalised feeds) for 16- and 17-year-olds."
   },
   {
    "sector": "Social media",
    "provision": "July response",
    "text": "Proposed platform responsibility to detect and prevent age-assurance circumvention, including VPN use by under-16s; no general VPN ban."
   },
   {
    "sector": "Video games",
    "provision": "June response",
    "text": "Proposed under-16 restrictions on risky functions on other online services including games; not a blanket ban on gaming."
   },
   {
    "sector": "AI companions",
    "provision": "June response",
    "text": "Proposed barring under-18s from chatbot services primarily offering sexualised content and restricting sexualised features on other chatbot services."
   },
   {
    "sector": "AI companions",
    "provision": "July response",
    "text": "Proposed mandatory under-18 chatbot breaks and further health-regulator work on potentially harmful therapy chatbots; implementation details unresolved."
   },
   {
    "sector": "General / other",
    "provision": "March consultation",
    "text": "Consulted on digital age of consent, effective age assurance, school mobile-phone guidance and parental support."
   },
   {
    "sector": "General / other",
    "provision": "July response",
    "text": "Proposed additional educational resources and support through the Kids Online Safety Hub."
   }
  ]
 }
})

// Additional verified official gaming written questions and responses
Object.assign(politics, {
 "UK-V8-WQ-1823790": {
  "text": "Lord Stevenson asked whether consumer law would be amended to prevent publishers disabling sold games without recourse for customers to retain or repair them.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-07-15/HL9525",
  "basis": "Complete official written question detail; source references retained"
 },
 "UK-V8-WQ-1823790-A": {
  "text": "Twycross recognised concerns about continued access to online-only and licensed games, but confirmed no plans to amend existing consumer law. Sellers must give clear advice under the Consumer Rights Act and Digital Markets, Competition and Consumers Act, without hiding or obscuring material information.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-07-15/HL9525",
  "basis": "Complete official substantive dated answer"
 },
 "UK-V8-WQ-1970628": {
  "text": "Lord Taylor asked what guidance parents receive on existing game parental controls and whether government plans restrictions on in-game messaging features. The official detail had no answer date or text at the review snapshot.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-12-09/HL6469",
  "basis": "Complete official written question detail; source references retained"
 },
 "UK-V8-WQ-1759818": {
  "text": "Duncan Smith asked whether ministers would assess a ban on gambling ads in games rated PEGI 18 and below.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-01-29/27092",
  "basis": "Complete official written question detail; source references retained"
 },
 "UK-V8-WQ-1759818-A": {
  "text": "Peacock cited age-targeting and 25% child-audience restrictions, ASA enforcement and Gambling Commission licence conditions. Officials discuss random-item purchasing disclosures with ASA; CAP was considering further action on misleading in-game purchase advertising. She did not commit to the requested ban.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-01-29/27092",
  "basis": "Complete official substantive dated answer"
 },
 "UK-V8-WQ-1759793": {
  "text": "Pritchard asked ministers to engage the Games Rating Authority on classification and measures against sexualised portrayals of children in video games.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-01-29/27136",
  "basis": "Complete official written question detail; source references retained"
 },
 "UK-V8-WQ-1759793-A": {
  "text": "Bryant stressed GRA’s independent decisions. GRA researches PEGI criteria, can require changes or apply age ratings, and can refuse classification on grounds of harm, including sexualised or abusive portrayals of children, even where material does not breach a specific law.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-01-29/27136",
  "basis": "Complete official substantive dated answer"
 },
 "UK-V8-WQ-1875602": {
  "text": "Burke asked whether government had considered a dedicated video games industry regulator.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-01-27/108897",
  "basis": "Complete official written question detail; source references retained"
 },
 "UK-V8-WQ-1875602-A": {
  "text": "Murray confirmed it had not. He cited the GRA’s age-rating role, Ofcom’s Online Safety Act jurisdiction over in-scope games with user interaction, ASA/CAP rules on microtransaction and loot-box advertising, and Gambling Commission enforcement against unlicensed gambling products.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-01-27/108897",
  "basis": "Complete official substantive dated answer"
 },
 "UK-V8-WQ-1800163": {
  "text": "Davies followed up an earlier government gambling answer, requesting the number of game companies adopting industry-led loot-box guidance and the publication timetable for independent research on effectiveness.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-05-06/50356",
  "basis": "Complete official written question detail; source references retained"
 },
 "UK-V8-WQ-1800163-A": {
  "text": "Bryant confirmed independent research assessing implementation and player protection was underway. Government did not have the precise number of companies requested and committed to publishing findings in due course, without specifying a date.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-05-06/50356",
  "basis": "Complete official substantive dated answer"
 },
 "UK-V8-WQ-1796925": {
  "text": "Jarvis submitted three questions about access to finance for game developers, the UK Games Fund’s effectiveness for long-term growth and competitiveness, and barriers to accessing finance.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-04-24/47867",
  "basis": "Complete official written question detail; source references retained; multiple distinct questions share the same reply"
 },
 "UK-V8-WQ-1796925-A": {
  "text": "Bryant cited £5.5 million for the 2025–26 Games Fund, grants for prototypes and new intellectual property, graduate development and a further independent evaluation. Companies could also use expenditure credits and other creative-sector funding; the British Business Bank was expanding creative-industry support.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-04-24/47867",
  "basis": "Complete official substantive dated answer; same verified answer for all listed question references"
 },
 "UK-V8-WQ-1799494": {
  "text": "Osborne asked whether the government would review the Video Games Expenditure Credit for projects costing £10 million or less.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-05-01/49896",
  "basis": "Complete official written question detail; source references retained"
 },
 "UK-V8-WQ-1799494-A": {
  "text": "James Murray cited the existing 34% UK development-cost credit and £5.5 million Games Fund for 2025–26. He said new tax relief decisions must balance fiscal position and tax complexity, without promising a smaller-project review.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-05-01/49896",
  "basis": "Complete official substantive dated answer"
 },
 "UK-V8-WQ-1927908": {
  "text": "Franklin sought the government’s assessment of the proposed Electronic Arts acquisition’s potential effects on employment in games.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-07-14/18919",
  "basis": "Complete official written question detail; source references retained"
 },
 "UK-V8-WQ-1927908-A": {
  "text": "Ian Murray cited the £30 million Games Growth Package and the independent Competition and Markets Authority’s responsibility for merger scrutiny. He did not provide a specific employment-impact assessment or conclude that a CMA investigation had begun.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-07-14/18919",
  "basis": "Complete official substantive dated answer"
 },
 "UK-V8-WQ-1849222": {
  "text": "Lord Taylor asked how the government was supporting AI researcher and game developer collaboration to increase innovation and highly skilled jobs.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-11-05/HL11685",
  "basis": "Complete official written question detail; source references retained"
 },
 "UK-V8-WQ-1849222-A": {
  "text": "Twycross cited UKRI’s Intelligent Games and Game Intelligence doctoral centre, over 60 graduates, £100 million for creative R&D clusters and planned industry engagement on responsible AI. She presented AI as supporting creativity, efficiency and accessibility in development.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-11-05/HL11685",
  "basis": "Complete official substantive dated answer"
 },
 "UK-V8-WQ-1850469": {
  "text": "Lord Taylor sought innovation funding and training programmes developed with game industry partners for generative AI.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-11-10/HL11774",
  "basis": "Complete official written question detail; source references retained"
 },
 "UK-V8-WQ-1850469-A": {
  "text": "Twycross cited AI skills training partnerships aiming at 7.5 million workers, Skills England analysis, proposed short courses funded through the Growth and Skills Levy, and continued industry engagement on responsible AI use. She did not announce a game-specific mandatory AI measure.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-11-10/HL11774",
  "basis": "Complete official substantive dated answer"
 },
 "UK-V8-WQ-1834527": {
  "text": "Wilkinson asked how many video game studios the UK Games Fund had supported.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-09-11/76673",
  "basis": "Complete official written question detail; source references retained"
 },
 "UK-V8-WQ-1834527-A": {
  "text": "Ian Murray said the fund had provided grants to 440 companies and development support to over 200 teams since 2015. The £30 million Games Growth Package would expand the fund, alongside other creative-business support.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-09-11/76673",
  "basis": "Complete official substantive dated answer"
 },
 "UK-V8-WQ-1834522": {
  "text": "Wilkinson asked how many studios had received Video Games Tax Relief and its replacement expenditure credit.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-09-11/76668",
  "basis": "Complete official written question detail; source references retained"
 },
 "UK-V8-WQ-1834522-A": {
  "text": "Tomlinson cited the 34% UK development-cost expenditure credit introduced on 1 January 2024. New games must claim the new credit from April 2025 and the previous relief expires in April 2027. He referred to HMRC statistics rather than supplying recipient counts.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-09-11/76668",
  "basis": "Complete official substantive dated answer"
 },
 "UK-V8-WQ-1834524": {
  "text": "Wilkinson requested assessment of the tax credit’s effects on employment, investment, studio formation and intellectual property development.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-09-11/76670",
  "basis": "Complete official written question detail; source references retained"
 },
 "UK-V8-WQ-1834524-A": {
  "text": "Tomlinson said the credit introduced in January 2024 was too recent to assess because accounting and tax filing create a lag. Government would monitor effectiveness with industry; he cited the previous relief’s 2017 evaluation.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-09-11/76670",
  "basis": "Complete official substantive dated answer"
 },
 "UK-V8-WQ-1921953": {
  "text": "Goldsborough asked separately about raising qualifying expenditure from 80% to 100% and increasing the Video Games Expenditure Credit rate to 53%.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-06-29/14163",
  "basis": "Complete official written question detail; source references retained; multiple distinct questions share the same reply"
 },
 "UK-V8-WQ-1921953-A": {
  "text": "Tomlinson cited the existing 34% credit, £327 million in corporation tax relief in 2023–24 and the £30 million Games Growth Package. He expressly said neither a higher rate nor qualifying expenditure limits were currently being considered.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-06-29/14163",
  "basis": "Complete official substantive dated answer; same verified answer for all listed question references"
 },
 "UK-V8-WQ-1921858": {
  "text": "Goldsborough asked whether government would review the effectiveness of updated industrial classification codes for video games after implementation.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-06-29/14155",
  "basis": "Complete official written question detail; source references retained"
 },
 "UK-V8-WQ-1921858-A": {
  "text": "Ian Murray said the 2026 framework would introduce a dedicated four-digit game development code alongside game publishing and new activity such as esports. Government would work with the Video Games Council and monitor official economic statistics.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-06-29/14155",
  "basis": "Complete official substantive dated answer"
 },
 "UK-V8-WQ-1921954": {
  "text": "Goldsborough submitted five questions on studio closures, South Norfolk and East of England growth, support for early-stage studios, and gender diversity in games.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-06-29/14164",
  "basis": "Complete official written question detail; source references retained; multiple distinct questions share the same reply"
 },
 "UK-V8-WQ-1921954-A": {
  "text": "Ian Murray described the April £30 million package, expanded Games Fund, London Games Festival inward investment and up to £20,000 Entry Track grants for first titles. He cited the 34% expenditure credit and industry-led inclusion initiatives, including a shadow council pending wider standards authority coverage.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-06-29/14164",
  "basis": "Complete official substantive dated answer; same verified answer for all listed question references"
 },
 "UK-V8-WQ-1921951": {
  "text": "Goldsborough asked how government would encourage bank financial support at every stage of game development.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-06-29/14161",
  "basis": "Complete official written question detail; source references retained"
 },
 "UK-V8-WQ-1921951-A": {
  "text": "Ian Murray cited investment schemes extended through 2035, British Business Bank’s increased financing capacity, a £32 million Haatch partnership and Games Angels investment. The £30 million growth package included £20,000–£250,000 grants for new intellectual property and private investment.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2026-06-29/14161",
  "basis": "Complete official substantive dated answer"
 },
 "UK-V8-WQ-1835990": {
  "text": "Jarvis requested the publication timetable for the video games skills strategy promised in the Creative Industries Sector Plan.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-09-16/77736",
  "basis": "Complete official written question detail; source references retained"
 },
 "UK-V8-WQ-1835990-A": {
  "text": "Ian Murray said the industry-led UK Games Skills Network was developing the strategy for publication later in 2025, informed by the Creative Industries Council Skills Audit. This was a forward timetable in the answer, not proof of publication.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-09-16/77736",
  "basis": "Complete official substantive dated answer"
 },
 "UK-V8-WQ-1783524": {
  "text": "Myer asked how government would protect creative, gaming and animation industries from AI-generated content’s effects on employment and education.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-03-11/37419",
  "basis": "Complete official written question detail; source references retained"
 },
 "UK-V8-WQ-1783524-A": {
  "text": "Bryant cited the closed AI copyright consultation with over 10,000 responses, and said no decisions would be made until government had a workable plan. He highlighted skills policy, the growth and skills levy and existing AI use in game development.",
  "source": "https://questions-statements.parliament.uk/written-questions/detail/2025-03-11/37419",
  "basis": "Complete official substantive dated answer"
 }
})
Object.assign(verifiedGovernmentLinks, {
 "UK-V8-WQ-1823790-A": [
  "UK-V8-WQ-1823790"
 ],
 "UK-V8-WQ-1759818-A": [
  "UK-V8-WQ-1759818"
 ],
 "UK-V8-WQ-1759793-A": [
  "UK-V8-WQ-1759793"
 ],
 "UK-V8-WQ-1875602-A": [
  "UK-V8-WQ-1875602"
 ],
 "UK-V8-WQ-1800163-A": [
  "UK-V8-WQ-1800163"
 ],
 "UK-V8-WQ-1796925-A": [
  "UK-V8-WQ-1796925"
 ],
 "UK-V8-WQ-1799494-A": [
  "UK-V8-WQ-1799494"
 ],
 "UK-V8-WQ-1927908-A": [
  "UK-V8-WQ-1927908"
 ],
 "UK-V8-WQ-1849222-A": [
  "UK-V8-WQ-1849222"
 ],
 "UK-V8-WQ-1850469-A": [
  "UK-V8-WQ-1850469"
 ],
 "UK-V8-WQ-1834527-A": [
  "UK-V8-WQ-1834527"
 ],
 "UK-V8-WQ-1834522-A": [
  "UK-V8-WQ-1834522"
 ],
 "UK-V8-WQ-1834524-A": [
  "UK-V8-WQ-1834524"
 ],
 "UK-V8-WQ-1921953-A": [
  "UK-V8-WQ-1921953"
 ],
 "UK-V8-WQ-1921858-A": [
  "UK-V8-WQ-1921858"
 ],
 "UK-V8-WQ-1921954-A": [
  "UK-V8-WQ-1921954"
 ],
 "UK-V8-WQ-1921951-A": [
  "UK-V8-WQ-1921951"
 ],
 "UK-V8-WQ-1835990-A": [
  "UK-V8-WQ-1835990"
 ],
 "UK-V8-WQ-1783524-A": [
  "UK-V8-WQ-1783524"
 ]
})

Object.assign(politics, {
 "US-V8-CREC-20250910-BLACKBURN": {
  "text": "Blackburn cited whistleblower testimony alleging suppression of research into child safety in virtual reality. She urged passage of KOSA’s platform duty of care, parental safeguards and transparency, including risks from AI chatbots and recommendation systems. Her claims were allegations, not a regulator’s findings.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2025-09-10/pdf/CREC-2025-09-10-senate.pdf#page=20",
  "basis": "Direct official full Congressional Record chamber PDF; verified named floor contribution, not a government response"
 },
 "US-V8-CREC-20260112-BIGGS": {
  "text": "Biggs cited online networks targeting vulnerable minors on social media and games, including Roblox and Discord. He supported the CSAFE Act, H.R. 6732, to strengthen criminal-law tools against people coercing children. The bill targets offender conduct, rather than creating new platform design obligations.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2026-01-12/pdf/CREC-2026-01-12-house.pdf#page=16",
  "basis": "Direct official full Congressional Record chamber PDF; verified named floor contribution, not a government response"
 },
 "US-V8-CREC-20260112-RASKIN": {
  "text": "Raskin supported H.R. 6732 after working with the chair on constitutional concerns. He argued federal criminal law did not adequately address coercion and extortion of children on online platforms, and that the amended bill would improve prosecution of offenders.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2026-01-12/pdf/CREC-2026-01-12-house.pdf#page=17",
  "basis": "Direct official full Congressional Record chamber PDF; verified named floor contribution, not a government response"
 },
 "US-V8-CREC-20260112-LEE": {
  "text": "Lee said organized online abuse had outpaced existing federal law and supported H.R. 6732 to clearly criminalize coercion of minors into self-harm or abusive conduct. She framed it as a targeted criminal-law response, not a new platform design rule.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2026-01-12/pdf/CREC-2026-01-12-house.pdf#page=17",
  "basis": "Direct official full Congressional Record chamber PDF; verified named floor contribution, not a government response"
 },
 "US-V8-CREC-20260112-MCBATH": {
  "text": "McBath supported H.R. 6732, citing alleged online coercion on Roblox as an illustration of risks even on platforms she described as having comparatively strong safeguards. She argued criminal statutes must address perpetrators as online threats become more sophisticated.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2026-01-12/pdf/CREC-2026-01-12-house.pdf#page=17",
  "basis": "Direct official full Congressional Record chamber PDF; verified named floor contribution, not a government response"
 },
 "US-V8-CREC-20260112-HARRIS": {
  "text": "Harris backed H.R. 6732 to hold individuals accountable for intentionally compelling children to harm themselves or engage in degrading acts, arguing prosecutors need appropriate tools. He did not propose a separate provider liability or platform design rule in this contribution.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2026-01-12/pdf/CREC-2026-01-12-house.pdf#page=18",
  "basis": "Direct official full Congressional Record chamber PDF; verified named floor contribution, not a government response"
 },
 "US-V8-CREC-20260929-WARNER": {
  "text": "Warner raised child relationships with chatbots and AI-agent liability as part of a broader agenda. He proposed a narrower immediate federal safety regime hosted at NIST, with pre-release testing, secure testing environments, baseline safety policies and incident reporting. The speech did not announce enactment.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2026-09-29/pdf/CREC-2026-09-29-senate.pdf#page=5",
  "basis": "Direct official full Congressional Record chamber PDF; verified named floor contribution, not a government response"
 },
 "US-V8-CREC-20260929-SCHATZ": {
  "text": "Schatz argued serious public safety risks require mandatory federal statutory safeguards instead of voluntary industry self-regulation or fragmented state action. He supported a narrowly focused immediate AI safety approach rather than attempting comprehensive regulation all at once.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2026-09-29/pdf/CREC-2026-09-29-senate.pdf#page=5",
  "basis": "Direct official full Congressional Record chamber PDF; verified named floor contribution, not a government response"
 },
 "US-V8-CREC-20260929-KIM": {
  "text": "Kim argued voluntary commitments would not provide adequate oversight, highlighting limited knowledge of AI safety incidents. He advocated a safety board, secure testing environments and standards to preserve human control, describing the proposal as a first step rather than a comprehensive solution.",
  "source": "https://www.govinfo.gov/content/pkg/CREC-2026-09-29/pdf/CREC-2026-09-29-senate.pdf#page=6",
  "basis": "Direct official full Congressional Record chamber PDF; verified named floor contribution, not a government response"
 }
})

Object.assign(politics, {
 "ID-DPR-20260108-SUKAMTA-GAME": {
  "text": "Urged game developers to comply with ITE Law Articles 16A and 40(2d), PP TUNAS Article 5 risk assessments and Regulation 2/2024 Article 5 classifications for ages 3, 7, 13, 15 and 18. Called for stronger government oversight and prevention of children’s exposure to harmful content.",
  "source": "https://new-origin-emedia.dpr.go.id/news/2026/01/09/lindungi-anak-indonesia-dari-konten-kekerasan-pengembang-gim-daring-harus-patuhi-hukum-digital",
  "basis": "Direct full official DPR Parliamentaria named report; alternate official host confirms identical original canonical URL; not a full parliamentary transcript"
 },
 "ID-DPR-20261009-CINDY-TUNAS": {
  "text": "Welcomed Komdigi’s deactivation of children’s accounts under PP TUNAS. Called on high-risk providers to change product design, limit contact with strangers, manage screen time and provide stronger parental supervision tools. Argued that child protection cannot rest on parents alone and implementation requires periodic evaluation.",
  "source": "https://new-origin-emedia.dpr.go.id/news/2026/10/09/apresiasi-komdigi-tertibkan-jutaan-akun-anak-dorong-platform-perkuat-perlindungan-digital",
  "basis": "Direct full official DPR Parliamentaria named report; alternate official host confirms identical original canonical URL; not a full parliamentary transcript"
 },
 "ID-DPR-20260328-LESTARI-TUNAS": {
  "text": "Supported PP TUNAS implementation and emphasised that regulation alone would not protect children. Urged digital literacy in families, parental guidance and coordination among schools and communities. Called for firm, consistent and accountable action by all stakeholders.",
  "source": "https://new-origin-emedia.dpr.go.id/news/2026/03/31/pp-tunas-resmi-berlaku-lestari-moerdijat-ciptakan-ruang-digital-aman-untuk-anak",
  "basis": "Direct full official DPR Parliamentaria named report; alternate official host confirms identical original canonical URL; not a full parliamentary transcript"
 },
 "ID-DPR-20250812-LALU-ROBLOX": {
  "text": "Supported restricting Roblox for children, citing inadequate filtering of user-generated material and developmental risks. Called for a national digital-literacy curriculum covering manipulative algorithms, privacy, age-appropriate content, screen time and critical assessment, developed with educators, psychologists, digital communities and children themselves.",
  "source": "https://new-origin-emedia.dpr.go.id/news/2025/08/12/dinilai-berbahaya-bagi-anak-anak-komisi-x-dukung-larangan-gim-roblox",
  "basis": "Direct full official DPR Parliamentaria named report; alternate official host confirms identical original canonical URL; not a full parliamentary transcript"
 },
 "ID-DPR-20251111-FIKRI-GAMES": {
  "text": "Welcomed consideration of restrictions on violent online games but argued administrative oversight alone was insufficient. Called for coordinated action by schools, parents and government, greater digital literacy for teachers and students, and stronger internal school safeguarding and locally adapted curricula.",
  "source": "https://new-origin-emedia.dpr.go.id/news/2025/11/12/sambut-baik-wacana-batasi-game-online-dorong-sistem-pengawasan-internal-sekolah",
  "basis": "Direct full official DPR Parliamentaria named report; alternate official host confirms identical original canonical URL; not a full parliamentary transcript"
 },
 "ID-DPR-20260315-ATALIA-AI": {
  "text": "Supported seven ministers’ education guidance limiting instant generative AI for younger students, alongside Regulation 9/2026 implementing PP TUNAS. Called for developmentally appropriate technology use, teacher and parent guidance, and preservation of independent thinking and healthy development while students learn digital skills.",
  "source": "https://new-origin-emedia.dpr.go.id/news/2026/03/31/pembatasan-penggunaan-ai-instan-dan-medsos-bagi-anak-di-bawah-umur-langkah-progresif-lindungi-generasi-muda",
  "basis": "Direct full official DPR Parliamentaria named report; alternate official host confirms identical original canonical URL; not a full parliamentary transcript"
 },
 "ID-DPR-20260126-RIZAL-AI": {
  "text": "Supported development of a national AI roadmap and proportionate, adaptable AI regulation, including clear identification of AI-generated content. Called for rules that facilitate beneficial innovation while addressing risks, rather than broadly suppressing technology. The remarks followed a working meeting with the digital minister.",
  "source": "https://new-origin-emedia.dpr.go.id/news/2026/01/27/dorong-roadmap-ai-legislator-sebut-perlunya-pengaturan-terukur",
  "basis": "Direct full official DPR Parliamentaria named report; alternate official host confirms identical original canonical URL; not a full parliamentary transcript"
 },
 "ID-DPR-20260526-ABRAHAM-AI": {
  "text": "At a Commission I hearing with experts, questioned Article 35 of the Cybersecurity and Resilience Bill, including possible human review and assessments of AI products. Sought clear agency authority, limits on internet-traffic monitoring, graded administrative sanctions and criminal penalties only as a last resort.",
  "source": "https://new-origin-emedia.dpr.go.id/news/2026/05/28/abraham-ketentuan-pidana-dalam-ruu-kks-harus-jadi-ultimum-remedium",
  "basis": "Direct full official DPR Parliamentaria named report; alternate official host confirms identical original canonical URL; not a full parliamentary transcript"
 },
 "ID-DPR-20261208-MELATI-CHILD": {
  "text": "Submitted Gerindra’s written faction position supporting the child-protection amendment as a DPR initiative. The faction called for stronger statutory grounding for minors’ social access restrictions, privacy, digital literacy and safeguards against AI-enabled exploitation and coercion, along with effective oversight, prevention, enforcement and recovery.",
  "source": "https://new-origin-emedia.dpr.go.id/news/2026/12/09/tata-kelola-pengasuhan-hingga-ancaman-kejahatan-digital-jadi-perhatian-di-ruu-perlindungan-anak",
  "basis": "Direct full official DPR Parliamentaria named report; alternate official host confirms identical original canonical URL; not a full parliamentary transcript"
 },
 "ID-DPR-20261208-SELLY-CHILD": {
  "text": "Submitted the PDI-P written faction view supporting further deliberation of the child-protection amendment. The faction advocated obligations on electronic-system operators for service safety, children’s personal data and prevention and response to harmful content, backed by oversight and sanctions, including stronger safeguards against AI-enabled exploitation.",
  "source": "https://new-origin-emedia.dpr.go.id/news/2026/12/09/ruu-perlindungan-anak-perkuat-perlindungan-korban-dan-keamanan-ruang-digital",
  "basis": "Direct full official DPR Parliamentaria named report; alternate official host confirms identical original canonical URL; not a full parliamentary transcript"
 },
 "ID-DPR-20260330-LESTARI-AI": {
  "text": "Supported seven ministers’ AI education guidance but warned technology should strengthen, not replace, independent thinking. Called for digital and ethical literacy at all educational levels, teachers equipped to guide students, and periodic evaluation of implementation to prevent dependency and falling learning quality.",
  "source": "https://new-origin-emedia.dpr.go.id/news/2026/03/31/kehadiran-ai-harus-mampu-memperkuat-proses-berpikir-kritis-peserta-didik",
  "basis": "Direct full official DPR Parliamentaria named report; alternate official host confirms identical original canonical URL; not a full parliamentary transcript"
 },
 "ID-DPR-20261124-ONCE-AI": {
  "text": "Following Copyright Bill working-group discussion, called for marking AI-generated creative works, protecting human creators and requiring digital platforms to identify copyright violations and AI content. Argued that existing copyright law needed updating to address AI-assisted creation and safeguard creators’ rights.",
  "source": "https://new-origin-emedia.dpr.go.id/news/2026/11/26/ruu-hak-cipta-atur-tanda-ai-dan-sanksi-platform-digital",
  "basis": "Direct full official DPR Parliamentaria named report; alternate official host confirms identical original canonical URL; not a full parliamentary transcript"
 },
 "PH-CR-20-20260727-DY-SOCIAL": {
  "text": "In his opening-session address, called for prioritising House Bill 9965, a proposed Children’s Social Media Safety Act to restrict access for children under 13, and sought its inclusion in the Legislative Executive Development Advisory Council common agenda. Framed the proposal as complementary to earlier child safety legislation.",
  "source": "https://docs.congress.hrep.online/legisdocs/congrec/20th/2nd/20CRS2RS-VOL1-20260728.pdf#page=2",
  "basis": "Direct official House verbatim Congressional Record, sitting date confirmed from body and page reference"
 },
 "ID-DPR-20261028-PUAN-TUNAS": {
  "text": "Called for effective, firm implementation of PP TUNAS against cyberbullying across games and social media. Urged accessible help for affected children, reliable referral pathways for families, connected local and national services, and effective safeguards that let children benefit from digital technology safely.",
  "source": "https://new-origin-emedia.dpr.go.id/news/2026/10/28/puan-minta-implementasi-pp-tunas-dimaksimalkan-demi-atasi-perundungan-siber-pada-anak",
  "basis": "Direct full official DPR Parliamentaria named report; alternate official host confirms identical original canonical URL; not a full parliamentary transcript"
 },
 "ID-DPR-20250808-FIKRI-ROBLOX": {
  "text": "Welcomed proposed restrictions on Roblox use by students and suggested the education ministry establish a dedicated team to verify child-appropriate digital content. Emphasised technology ethics, teachers’ role as guides and restriction of platforms deemed harmful rather than a blanket rejection of technology.",
  "source": "https://new-origin-emedia.dpr.go.id/news/2025/08/11/fikri-faqih-dukung-kebijakan-pembatasan-roblox-usulkan-verifikasi-konten-digital",
  "basis": "Direct full official DPR Parliamentaria named report; alternate official host confirms identical original canonical URL; not a full parliamentary transcript"
 },
 "ID-DPR-20250807-PUAN-ROBLOX": {
  "text": "Supported child protection underlying proposed Roblox restrictions but called for sustained digital literacy reform involving children, parents and educators. Urged the education and digital ministries, child-protection commission and technology industry to develop comprehensive national guidance; pledged parliamentary legislative and budgetary support.",
  "source": "https://new-origin-emedia.dpr.go.id/news/2025/08/11/larangan-game-roblox-harus-diiringi-reformasi-literasi-digital-anak",
  "basis": "Direct full official DPR Parliamentaria named report; alternate official host confirms identical original canonical URL; not a full parliamentary transcript"
 },
 "ID-DPR-20250808-HETIFAH-MONETISATION": {
  "text": "Warned that Roblox combines creativity and educational benefits with harmful content, unsafe interactions and uncontrolled paid-item purchases. Urged stronger oversight, age verification, feature restrictions and parental education before blocking, which should be a last resort for noncompliance or inability to protect children. Called for proactive game filtering.",
  "source": "https://new-origin-emedia.dpr.go.id/news/2025/08/11/perlindungan-anak-di-dunia-digital-harus-sejalan-dengan-literasi-dan-kreativitas",
  "basis": "Direct full official DPR Parliamentaria named report; alternate official host confirms identical original canonical URL; not a full parliamentary transcript"
 },
 "ID-DPR-20251208-ANDINA-TUNAS": {
  "text": "At a working meeting with the digital minister, questioned whether PP TUNAS’s self-declared safeguards should shift to stronger platform-enforced protections. Urged consideration of international age restrictions, clear sanctions for noncompliant providers and wider privacy and digital-literacy education. A direct ministerial reply was not in the report.",
  "source": "https://new-origin-emedia.dpr.go.id/news/2025/12/09/butuh-regulasi-ketat-dan-literasi-digital-masif-untuk-lindungi-anak-di-ruang-siber",
  "basis": "Direct full official DPR Parliamentaria named report; alternate official host confirms identical original canonical URL; not a full parliamentary transcript"
 },
 "ID-DPR-20250807-RIZAL-ROBLOX": {
  "text": "Called on Komdigi to tighten game oversight, act proactively against harmful age-inappropriate content, and block or sanction developers and distributors that violate rules. Emphasised parental digital literacy and extended the request to all digital platforms. His comments were to Parliamentaria, not a committee question.",
  "source": "https://new-origin-emedia.dpr.go.id/news/2025/08/08/roblox-disorot-syamsu-rizal-komdigi-harus-tindak-tegas-gim-mengandung-kekerasan",
  "basis": "Direct full official DPR Parliamentaria named report; alternate official host confirms identical original canonical URL; not a full parliamentary transcript"
 },
 "ID-DPR-20260316-FIKRI-TUNAS": {
  "text": "Supported PP TUNAS implementation and urged schools to integrate digital safety and counselling into teaching. Called for training educators, strengthening school counselling on digital conflict and cyberbullying, and helping students become responsible content creators rather than passive consumers of engagement algorithms.",
  "source": "https://new-origin-emedia.dpr.go.id/news/2026/03/31/sekolah-perlu-sinkronkan-aturan-pembatasan-medsos-anak-demi-tangkis-algoritma-berbahaya",
  "basis": "Direct full official DPR Parliamentaria named report; alternate official host confirms identical original canonical URL; not a full parliamentary transcript"
 },
 "KR-BILL-2211564-2025-SPONSOR": {
  "text": "Proposed exempting all-ages games from personal identity authentication and guardian consent when minors register. Also proposed government assistance for self-regulatory youth excessive-play prevention organisations. Committee considered the bill on 21 August and referred it to subcommittee. No enactment or government reply verified.",
  "source": "https://opinion.lawmaking.go.kr/gcom/nsmLmSts/out/2211564/detailRP",
  "basis": "Official National Assembly bill proposal explanation (indexed body)"
 },
 "KR-BILL-2220876-2026-SPONSOR": {
  "text": "Proposed allowing game businesses, except general game-provision businesses, to offer specified promotional prizes subject to prior submission requirements aimed at preventing gambling. The draft also provides corrective orders for noncompliance. This is a proposed conditional exception, not a general authorisation of gambling or prize promotions.",
  "source": "https://opinion.lawmaking.go.kr/gcom/nsmLmSts/out/2220876/detailRP",
  "basis": "Official National Assembly bill proposal explanation (indexed body)"
 },
 "KR-BILL-2217224-2026-SPONSOR": {
  "text": "Proposed protecting game user information when services cease or developer-distributor agreements end, including players’ accumulated game records. The amendment would enable information transfer through cooperation between companies subject to users’ consent, addressing the harm associated with interrupted services.",
  "source": "https://opinion.lawmaking.go.kr/gcom/nsmLmSts/out/2217224/detailRP",
  "basis": "Official National Assembly bill proposal explanation (indexed body)"
 },
 "KR-BILL-2221001-2026-SPONSOR": {
  "text": "Proposed requiring generative AI service providers to implement a system promptly identifying suicide-related content entered by users and directing them to counselling and support services. The initiative addresses AI-related suicide prevention and is not limited to companion products. No enactment verified.",
  "source": "https://opinion.lawmaking.go.kr/gcom/nsmLmSts/out/2221001/detailRP?yType=I",
  "basis": "Official National Assembly bill proposal explanation (indexed body)"
 },
 "KR-MOGEF-AICHAT-20261015-YOON": {
  "text": "Urged providers to improve youth safeguards proactively and sustain ongoing management. The ministry requested voluntary adult-verification restrictions on unsuitable characters and prevention of seriously harmful generated replies regardless of user age. These are ministry improvement requests, not a new binding AI-companion regime.",
  "source": "https://www.mogef.go.kr/nw/rpd/nw_rpd_s001d.do?bbtSn=711473&mid=news405",
  "basis": "Official ministry release"
 },
 "KR-MOGEF-AICHAT-20261015-LEE": {
  "text": "Stressed that youth protection should address the content actually generated during conversations rather than merely character profiles and settings. The ministry’s programme checks chatbot outputs and requests voluntary provider improvements; this statement does not establish a binding statutory duty.",
  "source": "https://www.mogef.go.kr/nw/rpd/nw_rpd_s001d.do?bbtSn=711473&mid=news405",
  "basis": "Official ministry release"
 },
 "KR-KMCC-GROK-20260114-KIM": {
  "text": "Called for proportionate regulatory responses to AI services disseminating illegal sexual content and stronger youth protection. The commission requested X/Grok’s youth protection plans and measures limiting minor access. Distinguish regulator requests and prospective action from a final sanction or newly enacted companion law.",
  "source": "https://www.korea.kr/news/policyNewsView.do?newsId=148957968",
  "basis": "Government official news"
 },
 "KR-KMCC-YOUTH-20260716-CHOI": {
  "text": "Explained the commission’s legislative policy toward stronger identity and age checks, parental supervision functions, and restrictions on addictive design including infinite scrolling and autoplay without guardian consent. Described preparations to pursue legislative sponsorship; the proposals are not current enacted requirements.",
  "source": "https://www.korea.kr/news/policyNewsView.do?newsId=156771074",
  "basis": "Official government briefing transcript"
 },
 "KR-KMCC-YOUTH-20261222-KIM": {
  "text": "Discussed age verification, account enrolment and engagement restrictions while weighing youth participation benefits and protection. The forum examined domestic and overseas approaches; no final choice of access restriction or new enacted rule was announced.",
  "source": "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156794978",
  "basis": "Official regulator press release"
 },
 "VN-NA-CYBER-20251031-DAN": {
  "text": "Proposed explicit prohibitions on addictive design, behavioural manipulation and collecting children’s data for commercial advertising or inappropriate consumption. Cited online games, educational applications and social media as environments warranting protections. This is an amendment suggestion during deliberations, not necessarily final law. No individual government reply located.",
  "source": "https://quochoi.vn/tintuc/Pages/tin-doan-dai-bieu-quoc-hoi.aspx?ItemID=96536",
  "basis": "Official National Assembly group debate report"
 },
 "VN-NA-CYBER-20251031-NGOC": {
  "text": "Proposed addressing AI and deepfake misuse in the draft cybersecurity law, including identity impersonation, dissemination of false information and fraudulent activities. Supported clearer prohibited conduct to address technological threats. No individually linked government answer was located.",
  "source": "https://quochoi.vn/tintuc/Pages/tin-doan-dai-bieu-quoc-hoi.aspx?ItemID=96536",
  "basis": "Official National Assembly group debate report"
 },
 "VN-NA-CYBER-20251031-THUY": {
  "text": "Proposed clearer responsibilities for state agencies, organisations, businesses and individuals protecting vulnerable groups online. Called for platforms to recognise relevant risks, issue warnings and provide timely assistance to those users. No individual government response was located.",
  "source": "https://quochoi.vn/hoatdongdbqh/Pages/home.aspx?ItemID=96522",
  "basis": "Official National Assembly group debate report"
 },
 "VN-NA-CYBER-20251107-PHUONG": {
  "text": "Proposed risk- and size-based duties: large higher-risk social platforms should filter and block harmful content and report promptly; medium-risk services face lighter requirements; small educational/community providers need minimal duties and longer transition. Also proposed data minimisation, clear harmful-content definitions, rapid appeals and transparency.",
  "source": "https://daibieunhandan.vn/du-thao-luat-an-ninh-mang-thiet-lap-khong-gian-mang-lanh-manh-an-toan-hon-10394880.html",
  "basis": "National Assembly Office newspaper · plenary debate"
 },
 "VN-NA-CYBER-20251107-LAM": {
  "text": "Proposed banning AI-driven impersonation and deepfake fraud. Together with Lê Thị Ngọc Linh, advocated wider vulnerable-group protections and platform warning, detection and response mechanisms. The joint recommendations are attributed collectively; no individual government reply verified.",
  "source": "https://daibieunhandan.vn/du-thao-luat-an-ninh-mang-thiet-lap-khong-gian-mang-lanh-manh-an-toan-hon-10394880.html",
  "basis": "National Assembly Office newspaper · plenary debate"
 },
 "VN-NA-CYBER-20251107-LINH": {
  "text": "Jointly with Lê Thị Thanh Lam called for widening protections for vulnerable users and strengthening platform responsibilities for warnings, detection and response. The report attributes these requests jointly; no individually linked government answer located.",
  "source": "https://daibieunhandan.vn/du-thao-luat-an-ninh-mang-thiet-lap-khong-gian-mang-lanh-manh-an-toan-hon-10394880.html",
  "basis": "National Assembly Office newspaper · plenary debate"
 },
 "VN-NA-CYBER-20251210-MINISTER": {
  "text": "Reported on the government’s response to legislative deliberations, including 85 oral and five written contributions. Explained consolidation of pre-existing cybersecurity and information-security laws and inclusion of vulnerable-group protections. This collective explanation does not establish acceptance of a particular legislator’s proposed risk tiers or addictive-design ban.",
  "source": "https://baochinhphu.vn/quoc-hoi-thong-qua-luat-an-ninh-mang-sua-doi-tang-cuong-bao-ve-khong-gian-mang-va-nhom-yeu-the-102251210125412744.htm",
  "basis": "Official government report · collective legislative response"
 },
 "VN-NA-EID-20261104-ANH": {
  "text": "Supported the bill but distinguished identity tracing from authentication: tracing reveals broader history and connections. Requested explicit rules identifying who can request, approve and conduct tracing to ensure lawful scope. Also proposed clearer divisions of authority to avoid duplicate traceability infrastructure.",
  "source": "https://baochinhphu.vn/dinh-danh-dien-tu-phai-gan-voi-bao-ve-quyen-rieng-tu-102261104123727184.htm",
  "basis": "Official government report · plenary debate"
 },
 "VN-NA-EID-20261104-DIEM": {
  "text": "Proposed prohibiting misuse of authentication factors and tools that falsify biometrics. Advocated emergency suspension of compromised identities, complete technical authentication logs, timely synchronisation and digital signatures/timestamps for evidence integrity. These are draft amendments, not all confirmed final duties.",
  "source": "https://baochinhphu.vn/dinh-danh-dien-tu-phai-gan-voi-bao-ve-quyen-rieng-tu-102261104123727184.htm",
  "basis": "Official government report · plenary debate"
 },
 "VN-NA-EID-20261104-MINISTER": {
  "text": "Explained reuse of existing reliable data, consent, data minimisation and restricted sharing of authentication results. Draft Article 23(5) linked accounts to national identity for specified transactions, explicitly including online games. Government would develop detailed implementation rules. Collective plenary response; no individual tracing or log proposal directly answered.",
  "source": "https://baochinhphu.vn/dinh-danh-dien-tu-phai-gan-voi-bao-ve-quyen-rieng-tu-102261104123727184.htm",
  "basis": "Official government report · collective plenary response"
 },
 "VN-NA-CULTURE-20251029-THANH": {
  "text": "Identified electronic games among expanding cultural industries, but noted limited infrastructure, investment incentives and intellectual-property protection. Proposed recognising cultural industries as a key economic sector, incorporating growth targets into economic planning, investing in creative infrastructure and skills, and encouraging provincial creative-industry strategies.",
  "source": "https://daibieunhandan.vn/on-dinh-kinh-te-vi-mo-tao-nen-tang-vung-chac-de-dat-tang-truong-2-con-so-10393512.html",
  "basis": "National Assembly Office newspaper · plenary debate"
 },
 "VN-NA-CULTURE-20251029-HUNG": {
  "text": "Responded to legislators’ cultural-industry concerns: ministry submitted a revised strategy to the Prime Minister retaining 12 industries but prioritising selected comparative advantages. Government would propose a cultural-industry law. Gaming-specific funding or prioritisation was not promised.",
  "source": "https://daibieunhandan.vn/on-dinh-kinh-te-vi-mo-tao-nen-tang-vung-chac-de-dat-tang-truong-2-con-so-10393512.html",
  "basis": "National Assembly Office newspaper · contemporaneous ministerial answer"
 },
 "VN-NA-CHILD-20261109-MINISTER": {
  "text": "Explained that the Children’s Law amendments were drafted consistently with existing Cybersecurity Law Article 16 on preventing child abuse online. Also referenced the UN cybercrime convention. This is the collective response to the debate, not an answer accepting or rejecting the separate proposed smartphone age restriction.",
  "source": "https://baochinhphu.vn/bo-truong-bo-y-te-minh-bach-gia-thuoc-thiet-bi-y-te-tranh-tang-gia-day-gia-102261109184402063.htm",
  "basis": "Official government report · collective plenary response"
 }
})

Object.assign(verifiedGovernmentLinks, {
 "VN-NA-CULTURE-20251029-HUNG": [
  "VN-NA-CULTURE-20251029-THANH"
 ]
})

Object.assign(detailedLaws, {
 "VN-EID-43-2026": {
  "source": "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/12/luat43dinhdanhvaxacthucdientu.signed.pdf",
  "scope": "Agencies, organisations and individuals using electronic transaction accounts in listed sectors; authentication service users and providers. Explicit coverage of social networks and online games. Not a minimum age ban.",
  "authority": "Ministry of Public Security / national electronic identification and authentication authority; sectoral ministers",
  "tierNote": "Adopted 20 Nov 2026. Art.44: general commencement 1 July 2027; national authority public digital signature certificates from 1 March 2027. Art.23(7) delegates account-linkage procedure and implementation timetable to Government. Art.25 levels are authentication assurance, not platform risk tiers.",
  "points": [
   {
    "sector": "Social media",
    "provision": "Art.23(5)",
    "text": "Authenticate electronic transaction accounts used for online transactions on social networks against national electronic identity and link those accounts to that identity."
   },
   {
    "sector": "Video games",
    "provision": "Art.23(5)",
    "text": "Apply the same national identity authentication and linkage requirement to online electronic game transaction accounts."
   },
   {
    "sector": "General / other",
    "provision": "Art.23(5)–(7)",
    "text": "Also covers securities, telecoms, banking, postal services, e-commerce, healthcare, payment intermediaries, wallets, digital assets, domain services and other high-risk or legally significant transactions. Sectoral ministers specify additional transactions; Government sets process and rollout."
   },
   {
    "sector": "General / other",
    "provision": "Art.24(1)–(3)",
    "text": "Centralised/intermediary authentication requests state identifier, purpose, identity information and assurance level. Authentication organisations receive requests and supply results; collect only required authentication information."
   },
   {
    "sector": "General / other",
    "provision": "Art.25(1)",
    "text": "Level 1: one authentication factor; Level 2: two factors from knowledge and possession groups; Level 3: at least two factors including at least one inherent characteristic."
   },
   {
    "sector": "General / other",
    "provision": "Art.25(2)–(3)",
    "text": "Sectoral ministers specify authentication levels for regulated transactions/procedures; otherwise service users select the appropriate level."
   },
   {
    "sector": "General / other",
    "provision": "Art.26(1)–(2)",
    "text": "Match means of authentication to assurance level and model (centralised, intermediary or independent); protect subject control, support disabling lost/compromised means, prevent copying and forgery, and ensure usability."
   },
   {
    "sector": "General / other",
    "provision": "Art.26(3)(a)",
    "text": "Collect only authentication factors needed for the transaction’s required assurance level."
   },
   {
    "sector": "General / other",
    "provision": "Arts.44–45",
    "text": "Existing electronic identities remain valid without recollection or recreation; suspension, restoration, termination and cancellation follow the new law."
   }
  ],
  "supplemental": [
   {
    "title": "Official supporting source",
    "url": "https://vanban.chinhphu.vn/?docid=220656&orggroupid=1&pageid=27160"
   },
   {
    "title": "Official supporting source",
    "url": "https://congbao.chinhphu.vn/van-ban/luat-so-43-2026-qh16-472137.htm"
   }
  ]
 },
 "KR-BILL-2211564-2025": {
  "source": "https://opinion.lawmaking.go.kr/gcom/nsmLmSts/out/2211564/detailRP",
  "scope": "Online games rated suitable for all ages; existing youth excessive-play prevention framework.",
  "authority": "National Assembly / responsible ministry",
  "tierNote": "Proposed targeted changes, not universal repeal of youth safeguards.",
  "points": [
   {
    "sector": "Video games",
    "provision": "Art.12-3",
    "text": "Exempt all-ages games from personal identity authentication and legal guardian consent when minors register."
   },
   {
    "sector": "Video games",
    "provision": "Art.12-3 proposal",
    "text": "Allow government support to self-regulatory organisations undertaking prevention of youth excessive game use."
   }
  ],
  "supplemental": []
 },
 "KR-BILL-2220876-2026": {
  "source": "https://opinion.lawmaking.go.kr/gcom/nsmLmSts/out/2220876/detailRP",
  "scope": "Game business operators other than general game-provision businesses, subject to prescribed prize-promotion conditions.",
  "authority": "National Assembly / responsible ministry",
  "tierNote": "Draft prize exceptions, not permission for all forms of gambling.",
  "points": [
   {
    "sector": "Video games",
    "provision": "Art.28(1),(3)–(5)",
    "text": "Permit eligible game businesses to offer specifically listed promotional prizes subject to prior submission requirements designed to prevent gambling."
   },
   {
    "sector": "Video games",
    "provision": "Art.28(3)–(5)",
    "text": "Provide corrective orders for violations of the proposed safeguards."
   }
  ],
  "supplemental": []
 },
 "KR-BILL-2217224-2026": {
  "source": "https://opinion.lawmaking.go.kr/gcom/nsmLmSts/out/2217224/detailRP",
  "scope": "Game developer and distributor service continuity and user information; service cessation or termination of relevant agreements.",
  "authority": "National Assembly / responsible ministry",
  "tierNote": "Draft, user consent remains a condition.",
  "points": [
   {
    "sector": "Video games",
    "provision": "Proposed Art.14-2",
    "text": "Establish protection measures for user information, including accumulated game records, in cases of service closure or termination of agreements."
   },
   {
    "sector": "Video games",
    "provision": "Proposed Art.14-2",
    "text": "Enable agreed transfer of game user information through developer/distributor cooperation subject to user consent."
   }
  ],
  "supplemental": []
 },
 "KR-BILL-2221001-2026": {
  "source": "https://opinion.lawmaking.go.kr/gcom/nsmLmSts/out/2221001/detailRP?yType=I",
  "scope": "Generative AI service providers; not limited to companion products.",
  "authority": "National Assembly / responsible ministry",
  "tierNote": "Proposal referred to Health and Welfare Committee; no operative duty established.",
  "points": [
   {
    "sector": "AI companions",
    "provision": "Proposed Art.19-6",
    "text": "Require providers to build systems immediately detecting users’ entered suicide-related content and directing them to counselling and support."
   }
  ],
  "supplemental": [
   {
    "title": "Official supporting source",
    "url": "https://opinion.lawmaking.go.kr/gcom/nsmLmSts/out?blockStartPage=66&pageIndex=72"
   }
  ]
 }
})

Object.assign(politics, {
 "TH-HOUSE-ORAL-20251002-JUTI-Q": {
  "text": "MP Juti Krairiksh described online gambling as a growing crisis affecting young people and families. Asked the prime minister for prevention, enforcement and budget plans. Proposed a reporting hotline, youth councils and volunteer networks, stronger child-development funding and continuous enforcement rather than periodic campaigns.",
  "source": "https://www.tpchannel.org/news/31379",
  "basis": "Official National Assembly parliamentary broadcaster report of actual House oral question and reply · not verbatim Hansard"
 },
 "TH-HOUSE-ORAL-20251002-JUTI-A": {
  "text": "Deputy PM Sophon Sarum answered on the prime minister’s behalf. Supported a hotline and coordination of dispersed ministry budgets. Called for stronger enforcement by digital ministry agencies and police, and decisive action against complicit officials. No new platform obligations or specific gambling budget were announced.",
  "source": "https://www.tpchannel.org/news/31379",
  "basis": "Official National Assembly parliamentary broadcaster report of actual House oral question and reply · not verbatim Hansard"
 },
 "TH-SENATE-20261027-NIFARID": {
  "text": "Senator Nifarid proposed AI to simplify laws, identify outdated rules and filter misinformation, inappropriate advertising and harmful online content affecting youth. Advocated legal oversight alongside technological safeguards and AI literacy across ages, extending education from primary through university. The intervention discussed a committee report, not a new law.",
  "source": "https://www.tpchannel.org/news/36100",
  "basis": "Official National Assembly parliamentary broadcaster · report of debate, not verbatim Hansard"
 },
 "TH-SENATE-20250328-SUWIT": {
  "text": "Senator Suwit Khaodi argued that Thailand should establish legal frameworks and a dedicated institution for overseeing AI and digital economy development. Linked modern regulation to economic competitiveness and cybercrime prevention. Proposed Senate committee studies and expert exchanges to develop suitable technology laws. No legislative text or adoption was reported.",
  "source": "https://tpchannel.org/news/29224",
  "basis": "Official National Assembly parliamentary broadcaster, Law Talk interview report"
 },
 "TH-PHEUTHai-20260108-ESPORTS": {
  "text": "Pheu Thai deputy leader Pongkawin discussed advancing game and esports legislation prepared under the preceding government. Supported cooperation between associations and state enterprises for resources, funding, financial transparency and international competitions. The association separately proposed an esports law and athlete protection; these were not adopted government commitments.",
  "source": "https://www.tpchannel.org/news/32520",
  "basis": "Official parliamentary broadcaster report citing party’s own account; not a parliamentary debate"
 },
 "TH-SENATE-20260925-CHANNARONG": {
  "text": "Senator Channarong argued for domestic AI development, ethical governance and intellectual-property reform. Described committee studies of copyright protection and proposed art registration and institutional support for creators. Warned that AI is double-edged, encouraged critical thinking rather than reliance on AI and cautioned against excessive screen exposure among children.",
  "source": "https://tpchannel.org/news/35678",
  "basis": "Official National Assembly parliamentary broadcaster, Law Talk interview report"
 },
 "NP-HOME-ARYAL-20260125": {
  "text": "Home Minister Aryal called for swift investigation of unlawful and misleading social-media material before the House election. Told Cyber Bureau personnel they need not seek senior approval to investigate legal violations. Called for heightened monitoring of indecent, prohibited and fabricated content. No provider-specific enforcement order was identified.",
  "source": "https://radionepalonline.com/en/2026/01/25/423845.html",
  "basis": "Official government public-service broadcaster report of minister’s remarks"
 },
 "NP-HR-20261207-SHRESTHA-ONLINE-FILM": {
  "text": "Khusbu Sarkar Shrestha proposed broadening the Film Bill definition to include OTT platforms, animation, short films and audiovisual content circulated through social media during clause-by-clause committee discussion. The committee formed a subcommittee to review amendments. The reported government response concerned investment and film-sector growth, not Shrestha’s specific scope proposal.",
  "source": "https://radionepalonline.com/en/2026/12/07/439715.html",
  "basis": "Official public-service broadcaster reports named committee intervention; no question-specific response established"
 }
})

Object.assign(verifiedGovernmentLinks, {
 "TH-HOUSE-ORAL-20251002-JUTI-A": [
  "TH-HOUSE-ORAL-20251002-JUTI-Q"
 ]
})
