# Historical parliamentary and political-intelligence backfill

This separate opt-in tool supports the approved initial historical interval of
**28 December 2024 through 27 December 2026** (730 completed UTC calendar days).
The production weekly workflow, its seven-day lookback, published timeline, and
its notification logic are untouched. This baseline has no paid provider calls,
no X/LinkedIn login, no real alerts, no automatic legal approval, and no publication.
The private database can be kept alongside the weekly archive without replacing
or trimming it.

## Dry-run first

From the repository, using the same Python environment as the native collectors:

```bash
PYTHONPATH=src python -m ts_monitor.historical_politics
PYTHONPATH=src python -m ts_monitor.historical_politics --market np --market th
PYTHONPATH=src python -m ts_monitor.historical_politics --market gb --from 2025-01-01 --through 2025-01-14
```

Dry-run enumerates actual registered official publisher routes in all 21 priority
markets/regions and US jurisdictions, without networking or writing private
data. It gives exact route IDs, capability, reason, date-window jobs and
uncovered routes. It never claims successful retrieval based on configuration.
The requested inclusive interval is split into adjacent, non-overlapping
seven-day windows (last shortened if necessary).

- **Date-addressable:** native source adapters generate distinct seed URLs for
  distinct historical periods. This covers some historical APIs, month/date
  indexes and official notices, but is not proof of all sittings or all ministry
  statements.
- **Session-routed:** the native publisher session catalogue supports further
  date-dependent queries. Lok Sabha uses literal published session `dates`
  arrays, validates listed dates against stated periods (retains discrepancies),
  queries only listed dates, and caches the actual catalogue snapshot across
  historical windows. No 730-day fabricated enumeration.
- **Session-limited:** Thai Senate period routing and independently verified
  Rajya Sabha session-resume periods. The latter explicitly supports only
  verified sessions 267–270, with source citations in the plan; 271–272 and
  other dates are gaps until separately verified, not inferred. The ordinary
  weekly Rajya Sabha adapter's latest-two-session rule is not used as historical
  evidence.
- **Archive-indexed:** the existing native adapter has an actual dated catalogue
  or date-bearing pagination, but no distinct query seed. It is scheduled once
  per requested interval to avoid repeatedly fetching the same archive. This
  includes selected Thai House, Malaysian, Canadian, Japanese written-question,
  Vietnamese gazette and Korean official board archives. A catalogue boundary,
  missing report or unknown historical session remains a coverage gap.
- **Index-only:** native seed does not demonstrate historical date selection.
  These may show only current/session archive content or undated links. They
  remain gaps; `--sample-index` explicitly allows one bounded sample of each,
  never a fictitious weekly repetition or a completeness claim.
- **Unsupported:** no valid native seed; requires historical adapter repair.

The plan includes non-parliamentary official government, ministry, regulator,
committee and legislative channels because political or enforcement commentary
may appear outside parliamentary records. Independent historical sitting calendars,
ministerial/public-office records, local-language news, official account archives
and uncovered legislative sites require further source engineering. No social
posts are collected by this mode until appropriate public, authorized adapters
are supplied. A published source does not establish the full universe of actors
or every intervention.

## Execute a bounded private batch

```bash
PYTHONPATH=src python -m ts_monitor.historical_politics --market gb \
  --from 2025-01-01 --through 2025-01-07 --execute --requests 20 --seconds 600

# Resume the same window, optionally retry previous failures:
PYTHONPATH=src python -m ts_monitor.historical_politics --market gb \
  --from 2025-01-01 --through 2025-01-07 --execute --requests 20 --seconds 600 --retry-failed

# Status across existing private corpus:
PYTHONPATH=src python -m ts_monitor.historical_politics --status

# Export only high-priority dated private review passages, never dashboard data:
PYTHONPATH=src python -m ts_monitor.historical_politics --review 50

# After actual human source verification:
PYTHONPATH=src python -m ts_monitor.historical_politics --review-decision PASSAGE_ID confirmed
```

Explicit `--execute` and at least one market or exact dry-run source ID are
required. Requests (1–100 per run) count logical task attempts, including cached
session-page processing; native HTTP retries may make actual request counts
higher. The CLI checks a 1–1800 second wall-clock batch budget, limits each
native fetch/parse sequence to a maximum of 120 seconds, and uses a single
private writer lock. Native PDF/OCR limits and source access restrictions still
apply. Errors and missing/undated source records are gaps, not negative findings.
The same source/date window resumes pending tasks; `--retry-failed` explicitly
retries earlier failures once in the next batch. Never loop without reviewing
source health or exceeding authorized access limits.

Data and review exports only live in `out/private/historical-politics/`, an
ignored, owner-only directory (0700; SQLite database 0600, unencrypted). Do not
commit it or its downloaded content. Shared official corpus documents can be
deduplicated by market, exact native URL (including speaker fragment), date and
content; all per-window source/task occurrences are retained. The same URL with
a distinct dated record or changed body remains a separate revision. Listing
metadata and exact parsed bodies, out-of-window context, unknown dates, source
failures and native fetched response bytes are all kept. The result cannot
delete or alter the current weekly archive.

The existing source adapters produce complete speaker turns when available
(e.g. Japan Kokkai, UK Hansard and written official answers). For other sources,
native parsed text and original fetched responses are retained, with unknown
segmentation/partial transcripts explicitly requiring review. Local priority
routing only selects policy-relevant and gaming/monetisation cues for high-priority
human review. Low-priority text is kept, not discarded. Date-only publication
labels use the publisher's calendar date, not an invented UTC timestamp; zoned
timestamps are converted to UTC. Listing date and document date provenance are
distinct; known conflicting official answer/PDF dates are held for verification.
Evidence dated outside the requested interval or with unresolved dates is kept
only as context, not a newly dated development. A dated older question or linked
attachment discovered during a later reply is re-associated with a matching
planned historical slice; it is not lost at the seven-day source window boundary.

Review decisions are private `confirmed`, `irrelevant`, or `needs_evidence`;
they suppress repeat review of an identical passage, but do not publish or
approve a law. Confirmed historical evidence still needs normal dashboard
integration and material-change deduplication, including separate question and
government reply citations, named actor and office-at-date verification. Historical
import must always carry `historical_not_new=true`; no notifications from this
mode. A drained task queue never means that a source, market or period is
certified. Compare against independent session calendars and complete source
registers before reporting historical coverage.

## Second two-year tranche — Singapore, Malaysia, EU and other priority markets

Validated on 28 December 2026 (HKT), historical window 28 Dec 2024–27 Dec
2026. All counts describe retrieved publisher records, **not certification**.

- **Singapore:** the [official Order Paper catalogue](https://www.parliament.gov.sg/parliamentary-business/order-paper)
  exposes a complete server-rendered dataset (2,177 papers). 71 in-window
  papers correspond to 56 unique sitting dates; all 56 full public SPRS
  Hansard reports returned (6,022 speech/Q&A sections). One extra date probe
  outside this census failed. The ordinary Votes and Proceedings UI's date
  and pagination form was not validated; both attempted requests returned
  the same initial ten records. The Order Paper catalogue ends on 4 November
  2026; later sittings, attachments, vernacular materials and committees
  remain gaps. The native adapter validates the catalogue count and exact
  report metadata date, posts only the public read-only report
  request, preserves every speech/question/reply section and identifies
  missing attachments without exposing publisher server paths. It does
  not infer a sitting from an agenda alone.
- **Malaysia:** all 151 catalogue-listed Dewan Rakyat and 58 Dewan Negara
  full digital Hansard sitting bodies retrieved (100,523 and 25,842 speaker
  turns). Respect the publisher's provisional/final labels (one lower-house
  final flag; 21 upper-house final flags); the Senate catalogue ends 4
  August 2026, despite the later sitting calendar. Full archive private.
- **EU:** the [official European Parliament Open Data API](https://data.europarl.europa.eu/en/developer-corner/opendata-api)
  returned 53 2025 and 54 2026 dated plenary sitting references, with
  explicit HTTP 204 on the exact final offsets. All 107 linked original
  multilingual verbatim PDFs were retrieved and text-extracted, approximately
  157 MB total. The separate 2024 and 2025 official annual question metadata
  datasets returned 4 in-window and 4,854 question references; the 2026
  question API year census yielded 5,022 distinct IDs in six pages. The 2026
  IDs do not establish each question date/title or full answer. Fifteen
  selected questions and separate actual Commission replies were retrieved
  as 30 official PDFs (including an original German question). This is not
  whole-corpus manual review. Committee proceedings and social-account
  corpus remain separate gaps. The current weekly question feed is the
  publisher's one-month update index; exact independent question/reply dates
  gate the seven-day evidence archive, never infer answer dates from question
  IDs. Historical collection uses annual question census once per selected
  interval, not a repeated weekly enumeration.
- **Philippines/Vietnam:** named official parliamentary and government source
  reports, signed question/legislative documents and a verified collective
  ministerial plenary response; full chamber indexes and individual replies
  still incomplete.
- **Mexico/Indonesia:** independently recovered opposition and coalition
  parliamentary speech accounts, actual executive press-conference transcripts,
  DPR and government source reports. Indexed-only primary text is explicitly
  labelled. Government press conference responses are not represented as
  replies to legislators; failed full debate/committee routes remain open.
  An existing Roblox commitment milestone was enriched in place.

This tranche adds 186 named source-reviewed political records and one
existing source upgrade, including 52 explicit answer-to-question/debate
link sets. The dashboard shows historical corrections on their original
dates; the weekly alert and seven-day collection policy remain unchanged.
No raw transcripts, personal account material, or private review exports are
published. No X/LinkedIn account or paid provider was activated.

### Third historical tranche: independent full-body checks

- **United Kingdom:** 50 independent calendar requests identified exactly 632
  in-window Commons/Lords house-date pairs, agreeing with unfiltered debate
  metadata. All 632 official whole-day PDFs were acquired and validated.
  Twenty-five monthly indexes yielded 15,117 debate and 3,661 written
  statement references, plus 185,381 distinct written questions across
  overlapping tabled/answered indexes. Selected full bodies: 65 debates
  (2,601 ordered turns), 504 question detail records (498 with dated answer
  text), and 30 ministerial statements. This is not comprehensive manual
  issue/stance review; separate committee PDFs and unselected answer bodies
  remain gaps.
- **United States:** [GovInfo Congressional Record](https://www.govinfo.gov/app/collection/crec)
  annual indexes identified 414 issue packages over 412 dates. All 828
  chamber checks resolved: 708 original full PDFs (706 distinct issue/chamber
  identities, two preserved version overlaps) and 120 non-published chamber
  sections independently verified against package MODS. All 27,629 pages
  screened; one image-only page recovered by OCR. 265 lexical candidate pages
  are a discovery queue, not a fully reviewed corpus. Committee and state
  coverage remain separate gaps.
- **Canada:** complete listed 45th Parliament national plenary corpus from
  official House/Senate sources: 182 House Hansards (60,057 interventions),
  116 Senate Hansards (17,593 speaker-labelled paragraphs), and all 346
  meetings of seven selected House committees (72,569 turns). The preceding
  Parliament's last sittings were 17 December 2024, before the selected
  window. Other committees, attachment and in-camera coverage remain gaps.
- **Japan:** 2,127/2,127 listed meeting metadata records, 217,704 ordered
  speech references; 207 distinct full meeting bodies validated against the
  metadata, 18,621 speech turns. The latest published transcript date was
  15 December 2026; separate official records establish a 23 December sitting.
  Publication lag is not evidence of legislative inactivity.
- **Pakistan:** 54 Senate question and 120 debate PDFs retrieved (11,183
  text-extracted pages). Specific scanned reply pages verified with OCR;
  wider scanned attachments and Urdu fidelity still unresolved. National
  Assembly access remains unavailable.
- **Saudi Arabia:** 324/324 catalogue news bodies retrieved, 313 body-dated
  pieces in window, beginning March 2025. Press accounts are not verbatim
  parliamentary transcripts. **UAE, Cambodia, Laos:** named primary
  ministerial, regulator and legislative records; unavailable parliamentary
  body routes remain explicitly flagged.
- **Brazil:** 5,350 in-window Chamber event references, including 234
  deliberative sessions and 1,264 hearings; 25/25 Senate monthly agendas
  yielded 394 Senate and 59 Congress realized session entries; two separate
  official executive RIC replies (51 pages) recovered. Metadata alone does
  not establish a full transcript. Alternate Senate HTML notes route
  validated; remaining body acquisition is ongoing.

Twelve additional US federal proposals, the withdrawn Pakistan under-age
social media proposal, UK CP1706 consultation and Brazilian PL 751/2026
proposal reviewed with original source texts and precise status. Historical
records retain original dates; all proposals remain distinct from enacted
laws and do not trigger retrospective new-development alerts. Actual
government answers are linked to their question(s); positions, questions
and nonanswers remain distinguishable. No raw corpora, credentials or
paid-provider integration data published.

Follow-up Brazilian Senate body census completed: 417 of 451 unique
realized session IDs returned actual full notes (386/392 Senate-only and
31/59 joint Congress; 189,304 paragraphs). Six Senate timeouts and 28 joint
sessions without full notes remain. Chamber's 25/25 monthly notes indexes
returned 232 sitting dates but representative direct transcript endpoints
returned 504. Canada's S-209 and S-212 Senate-passed texts and LEGISinfo
action histories additionally verified. S-209 targets commercial pornography
age assurance; S-212 concerns a government national youth strategy. Neither
is enacted and neither establishes a general platform safety duty.

Fourth historical work: the UK full-day corpus was first-pass screened
across all 57,618 extracted pages, flagging 1,855 candidate pages (overlapping
categories: 161 games and 163 AI-companion pages). This is a private
shortlist, not reviewed positions. Thirty selected ministerial statements
were individually retrieved; the 4 December 2026 loot-box policy statement
upgrades the original named ministerial record rather than duplicating the
development. New primary-source profiles document the actual made
Super-Complaints SI 919/2025 (effective 31 December 2025) and the closed
Growing Up in the Online World consultation, with separate June and July
2026 government outcomes. Proposals do not themselves impose binding
product duties. Canada added selected gaming and regulator Q&A from the
full committee corpus.

The DPR Parlementaria route now uses a verified public publisher alternative
host, preserving its original canonical IDs. Actual all-news and category
index HTML, explicit pagination, localized publication dates, and full
article bodies were checked; the UTC date in a URL may differ from the
publisher's WIB date. Conflicting or missing card dates are resolved only
from actual body metadata. Historical work alternates discovery and document
drain for this large news archive; no topic filter is used for collection.
DPR news reports name relevant actors but cannot substitute for verbatim
proceedings or complete parliamentary response evidence.

The official Nepal Digital Parliament endpoint returns independently filtered
House, Assembly, joint and committee meeting catalogues. A native private
21–27 December replay completed four catalogue requests and fifteen detail
pages, with seventeen substantive scope gaps; actual Gregorian dates come
from publisher Event JSON-LD, and the parser separates committee written
minutes, meeting overviews and participant/video metadata rather than treating
a caption as an attributed speech. The broader portal census yielded 539
meetings (271 selected detail successes), covering available 2026 terms only.
Earlier terms and verbatim speeches/answers remain explicit gaps.

Thai House term-26 and term-27 report catalogues were validated from actual
publisher responses (222 distinct attachments across 165 older meeting IDs;
103 attachments in the requested window, plus 18 later-term attachments).
Multiple PDF parts of the same sitting are preserved. The 25 pre-filed oral
question agenda references are now addressable through the public native
loader; actual question/answer content requires an independent source.
Later-term full report retrieval was unsuccessful (503). A retrieved agenda is
not a debate transcript, enacted requirement, or government reply.

Japan's unfiltered publisher corpus is now retrieved in 213 body pages:
2,127 distinct meeting bodies and 217,704 ordered speech turns. Every date,
issue ID and ordered speech ID sequence matched the independently acquired
22-page metadata census; no comparison mismatches. All published speech
turns were screened using broad Japanese-language terms: 4,602 candidate
turns across 1,009 meetings (379 gaming, 481 monetisation, 60 AI-companion,
2,580 online-safety and 1,311 AI-regulation hits; overlapping, not a manual
review or verified relevance count). Publisher coverage does not certify
actual political completeness or an unrecorded reply; verify published
versions, source excerpts and individual stances before promoting a finding.

### Australia priority-scope correction (28 December 2026)

Australia was inadvertently outside the earlier 21-market priority scope. It is now included in the same seven-day collector, the two-year historic plan and the private intake (22 national/region entries plus 51 U.S. states/DC). The original global baseline acquisition snapshot remains historical, with Australia included as it was at the time.

Direct APH/Hansard and ParlInfo endpoints returned restricted responses on cloud; the Mac did not restore direct access. The separately published OpenAustralia parliamentary Hansard mirror exposes date-indexed XML for both chambers. Its native adapter preserves all ordered speech, continuation, interjection and context elements, provenance, proof status and source links, not just relevant keywords. It is fallback evidence, not a replacement for direct publisher completeness, parliamentary committee records, written questions/answers or an independent sitting calendar. No mirror corpus is published. Parallel official Prime Minister, ministry, regulator, committee and Parliament routes remain in scope. Source route failures remain explicit; a successful index does not prove all documents were acquired.

Current priority-market role coverage is tested against all 22 national/regional entries. A role observation is not necessarily current tenure; named actors linked to reviewed positions are distinct from directory-only observations. The dashboard includes a live role and source-configuration audit and dated actual route probes. The earlier benchmark snapshot remains frozen; two Australia primary known-positive cases expand future checks.

Australia mirror historical acquisition: both public directories fully enumerated for the requested time span and all 201 listed dated files acquired, confirming 108 House and 93 Senate bodies, 62,892 ordered speech/interjection/continuation elements. Eighty-six files identify provisional proof status; other files' final version status was not independently confirmed. This remains a mirror census, not official calendar/committee/written-question completeness. Two additional Australian law areas (game classification and child privacy) reviewed from original Federal Register statutory texts; frontier AI standards remain an announcement, not law. Twenty-one additional high-priority linked political records reviewed against source turns.

Seven additional priority-market alternative source tests are now displayed with body-vs-index evidence in Coverage. Thai House native term 26/27 endpoints independently enumerated all six metadata indexes and retrieved two sample PDFs through the existing public anonymous form; no claim full PDF extraction. Laos official National Assembly full-content RSS is stored with publication time and article provenance, not treated as verbatim Hansard. Nepal publisher sitemap is available to the separate historical plan, not repeated weekly. Saudi SPA prohibits automated monitoring/extraction without prior written approval; source retained for manual evidence but excluded from weekly automated polling.

A subsequent role-linked-event gate now checks four categories for every one of the 22 national/region priorities: head of government (EU Commission President equivalent), minister, named legislator and regulator. Unlike the roster-only gate, this requires at least one named actor with a dated public source-linked political event in each category. The audit table displays profiles / event-linked profiles by category. This includes historical officeholders and signed actions clearly distinguished from personal statements. Mexico's historical INAI commissioner remarks are captured, not attributed to the current regulator; present CRT policy commentary remains a known gap. The gate is a minimum existence control, not source completeness.

Australia focused historical review: 127 distinct lexical hits in the acquired mirror corpus (67 games, 73 AI-companion hits, 13 overlapping). Gaming review classified 33 material, 19 repeat, 6 uncertain and 9 irrelevant; AI-companion review classified 41 material plus 11 material overlaps, 16 repeat, one uncertain and four irrelevant. These are candidate dispositions, not completeness of the underlying source coverage. Additional selected social-media parliamentary amendments and sponsor speeches were checked in full context. Retain the exact speaker/turn, source proof status, actual government replies, rejected amendments and procedural milestones separately from adopted law. Further broad social-media review, committees, written questions, independent official sitting calendars and final transcript versions remain outstanding.

The same release adds reviewed, named actor observations across 20 US state/DC jurisdictions, including 10 provider-level enforcement records (investigation, filing, agreement, verdict or order distinguished). The coverage gate now records at least one named source-linked event in 31 of 51 US jurisdictions; the remaining 20 are not cleared. Historical material never generates fresh weekly alerts or changes heat-map status by itself.

### Human-readable evidence links (28 December 2026)

A URL-shaped value or a successful HTTP response is not sufficient evidence that a reader can open the relevant document. Australian Hansard records now use an exact speech-turn permalink on the independent OpenAustralia reproduction; original raw XML and publisher locators remain separately identified. Direct official APH requests were restricted and the Mac could not resolve the two domains. Three earlier official-only contributions could not be matched to a readable mirror, so their direct access remains explicitly unresolved. The Australian minimum-age law's incorrect Federal Register identifier was corrected to Act No. 127 of 2024 with its actual as-made full text. The two pending private senators' bills link their precise official PDF, official scrutiny report and sponsor contribution separately; full bill text is not yet verified.

Further direct corrections cover Indonesian DPR articles, UK Hansard contribution GUIDs (not API item numbers), Singapore exact question/answer and speech documents or labelled transcript reproductions, Vietnam named-speaker reporting, Canadian canonical committee anchors, Brazilian gaming law, UAE consumer statute and the Saudi publisher host typo. The initial non-Asian legal-source probe obtained 58 of 64 document or matching page responses; six were restricted, including recovered alternate official statute links. Individual exact Australian mirror routes have representative body checks; untested links are explicitly distinguished. No historical evidence has been counted as new weekly intelligence. The Source UI exposes per-link check status and preserves raw data and earlier URLs where relevant. This is focused remediation, not complete certification of all existing links. Continue auditing actual document/turn, speaker and date, version and locator in each market; distinguish gateway restrictions from a confirmed bad document.
