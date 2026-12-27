# Phase 1 review and engineering contract

This is a local pilot. Only the Overview and its inventory are implemented. The legacy map, register, review queue, stored edits and historical archive remain independent. No collection, classification schedule or deployment changes are part of this work.

## Sources and coverage at 26 December 2026

The directory covers both lenses for all 158 baseline markets. The world map collapses the 20 listed EU members into one entry, producing 139 entries. Seven additional members appear only in the EU drilldown. All 27 entries show the shared framework, never an inference of 27 national cases. The US federal rating excludes the 50 states and DC. Country, state and grouped totals must never be summed.

| Scope | Lens | Verified action | No action verified | Uncertain | Draft | Minimal or controlled | Unassessed |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| World | AI | 0 | 5 | 4 | 3 | 0 | 127 |
| World | Safety and companions | 4 | 1 | 14 | 0 | 1 | 119 |
| Baseline with shared EU coverage | AI | 0 | 24 | 4 | 3 | 0 | 127 |
| Baseline with shared EU coverage | Safety and companions | 23 | 1 | 14 | 0 | 1 | 119 |
| US states and DC | AI | 0 | 1 | 0 | 0 | 0 | 50 |
| US states and DC | Safety and companions | 1 | 2 | 3 | 0 | 0 | 45 |

The July 16 baseline classified 55 as enforced, 4 passed, 51 effective, 18 under review and 30 proposed. The reference distribution of 35 red, 38 amber, 15 purple, 7 teal and 63 grey also totals 158. Neither supplies per-lens enforcement evidence or 63 findings of minimal regulation. No conversion or imputation is valid. EU-wide coverage does not complete domestic review. No market is certified as having no applicable rules.

The inventory starts from the July market roster, November 27 instrument register, reviewed weekly evidence and relevant original-document indexes. The latter supplied public citations for horizontal laws, policy papers, consultations and companion safety material. Only public source references and independent summaries are included. Public URLs, legal identifiers and existing register or weekly event IDs resolve the assessments. See dashboard/src/overview/assessments.ts and references.json. Dates on the map are review dates. Older sources are not fresh developments. Secondary leads, nonbinding guidance and policy positions do not independently justify a binding-law rating. Some historical links and national-language sources still need verification. Archived enforcement labels alone do not prove action.

A rating is a provisional summary of reviewed instruments. Match any selected sector, deduplicate by jurisdiction, then prioritise verified enforcement under a relevant regulation, established rules without a verified action in the reviewed sources, uncertain implementation or enforcement, and finally proposals. An enforceable regime takes precedence over new drafts. Enforcement includes formal proceedings and orders, not just paid fines. Describe the procedural stage. A red regime is not proof that every obligation or sector has been enforced. Grey requires affirmative evidence and a sublabel distinguishing minimal rules from state control. No assessment gets a blue hatch. Unspecified sectors remain visible under All only. General AI does not imply companion use. A cross-cutting intermediary rule can be relevant both to synthetic media and platform obligations. Source-specific gaps apply even when one instrument is well documented.

Use the linked evidence and historical leads to complete each market, including domestic layers, in batches. Check original statutes, consolidated amendments, subordinate instruments, commencement instruments, enforcement dockets and stays. Resolve duplicates, mark stale or conflicting dates, require independent review of each rating and record the search boundary for negative findings. Keep progress denominators fixed at 158 and 51, independently per lens. Do not remove unassessed markets. A complete inventory of rows is not a complete legal survey.

World polygons use the repository geography. The state paths derive from the Census-based us-atlas 3.0.1 states-albers-10m dataset with Alaska and Hawaii insets. License in dashboard/public/maps/us-license.txt. Small territories are also accessible through the directory.

## Phase 2 contract — intake and structural segmentation

1. Weekly high-priority discovery uses only configured key markets, the existing Monday schedule and the existing seven-day UTC window. Zoned timestamps use [T minus 168 hours, T). Date-only sources use the seven complete calendar dates before T. Unknown dates and delayed historical submissions enter a verification queue. Preserve the full archive, including prior versions.
2. Within that scope, collect complete chamber sittings, committees, hearings, oral and written questions and answers, plus consultation registers, bill versions, amendments, regulator decisions and enforcement releases. Never keyword-filter before structural segmentation. Preserve original order, pagination, sitting ID, official language, timestamps, speaker labels, turn offsets and source revision. Record gaps, failed access and partial OCR separately from confirmed empty results.
3. Segment by sitting, agenda item, committee panel and ordered speaker turn. Represent questions, supplementary questions, replies, written follow-ups, deferrals and corrections as separate events. Link answers to questions with official identifiers or reviewed explicit context. Attribute the questioner and responding minister or department separately. Distinguish unanswered, pending, withheld, deferred and transcript incomplete. Never invent a reply or infer support from a question.
4. Only then rank relevance and priority, link actors and instruments, enrich from official evidence, deduplicate, review, publish approved fields and retain an audit trail. First acceptance fixture must reproduce one complete sitting and one committee session in order, including an interruption, supplementary question, delayed written answer and unanswered question. Compare turn totals and citations with the originals.

## Phase 3 contract — normalized views and manual intake

- Stable IDs for jurisdiction including parent, actor, role tenure, institution, instrument, version, provision, event, source and evidence span. Many-to-many relation tables carry sector, topic, proposition, attribution, question-response, amendment, commencement and enforcement links. A source revision is not a second event. Merge aliases only on verified identity. Keep conflicting claims with provenance and review state.
- Manual URLs and notes for any market enter a private inbox. Preserve the original submission privately, validate the URL, extract and date the source, enrich it, suggest duplicates and require review. Never expose private commentary or uploaded originals by default. Repeated URLs, syndicated notices, translated titles and different sources about the same official act must converge on one instrument and event. Preserve genuine amendments separately.
- Searchable country profiles open from the map. Show a combined timeline over the entire archive for all relevant instruments, consultations, amendments, enforcement, effective dates, deadlines and upcoming duties. Permit timeline filters and drilldown to one law with a return link retaining filters. Never constrain this view to the last seven days.
- Each regulation has a cited point-form obligations overview of at most 200 words. Label binding rules, proposals and guidance separately. Separate adoption or enactment, publication, force, phased compliance, consultation opening and closing dates. Include original timezone, precision, provision and source per fact. Mark unknowns explicitly. Keep historic dates and replaced provisions available without showing obsolete status as current.
- Consultation, legislation, enforcement and political intelligence views use those shared records. Country profiles include a searchable stakeholder directory of legislators, ministers, officials, regulators, committees and other public stakeholders. Show sourced roles, party and dates where available, comments, linked responses and positions by topic and proposition. Each actor profile links back to markets, sources, instruments, questions, government replies and committees. Show position changes over time with dated evidence. A mention or unanswered question cannot establish stance. Keep unsourced positions unknown.
- Acceptance tests must exercise market, multi-sector union, instrument, topic, actor type, role at event date, date range, legislative stage and stance filters individually and in combination. Verify distinct jurisdictions with overlapping sectors, unchanged counts on duplicate reimport, correct name disambiguation and bidirectional navigation with preserved filters. Check a historical amendment, a future compliance date, a non-key market manual submission, two speakers on one proposition and a government answer by a different actor. Reject uncited duties, summaries over 200 words and inferred stances.

## Phase 4 contract — coverage, alerts and release

Expand and validate all market and state assessments. Record evaluation samples, errors by language, confidence, unanswered gaps and model abstentions. Alerts only follow review of a verified new bill or consultation. Use jurisdiction, official ID and event type as an idempotency key. Do not alert on retries, backfills or duplicate evidence. Test amended and withdrawn items separately, with delivery disabled in preview. Require separate approval for integration, deployment, publication and schedule changes.

## Phase 3 revision · 2026 safety reference

The default safety view uses the user-supplied 2026 Heat and Tension Mapping categories. Only the year was supplied. The map records historical assignments separately from the dated evidence review. The July legacy severity and status fields are a third dataset. Neither legacy scores nor apparent map colours establish a missing reference assignment. This revision creates no event or alert.

| Starter colour | Supplied total | Named markets including EU members | Still unidentified |
|---|---:|---:|---:|
| Red | 35 | 31 | 4 |
| Amber | 38 | 13 | 25 |
| Purple | 15 | 10 | 5 |
| Teal | 7 | 7 | 0 |
| Grey | 63 | 0 | 63 |
| Total | 158 | 61 | 97 |

The baseline module records named country codes and the expressly supplied EU group minus the seven exclusions. The 139-entry world view replaces 20 red EU members with a single red group. Its 42 coloured entries are distinct from the 61 assigned countries. Hatching denotes an unknown assignment. The US federal colour never flows to state or district entries. US drilldown and sector filters use the evidence review. AI always uses its own reviewed instruments.

Comparison cards show differences in scope without inferring change over time. India and Canada illustrate why a provisional review can differ from the historical category. No reviewed category automatically overrides a reference value. Reconcile missing rows against an explicit jurisdiction crosswalk before adding them. The reference totals, directory counts, EU exclusions, sector filters and AI isolation are covered in the overview tests.
