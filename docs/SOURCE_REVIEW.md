# Weekly source audit for 25 December 2026

[Actions run 51814299690](https://github.com/tensingnorgay72389-alt/online-Safety-Global-Tracker-/actions/runs/51814299690) was inspected from its read-only checkpoint. The local changes build on draft PR 14 at f35851c. [Per-index figures](source-failures-51814299690.csv) cover 39 original entries. The replay was offline after targeted public probes. No new production totals are available.

## Why the run was incomplete

401 of 777 checked sources returned at least one document. 376 returned none. The original status distribution was 45 collected, 653 partial, 78 needing freshness checks and one requiring an empty-source check. These counts describe ingestion, not the number of relevant policy developments. Of 34,096 queued tasks, 32,538 had never been attempted. Ten workers, an 85-second slice per index and a two-hour global budget limit traversal. A generic homepage can use up its slice on navigation links and slow PDFs. The checkpoint cannot attribute each unattempted task to a specific timer.

The 1,558 failures comprised 572 empty_or_unparsed, 228 HTTP 403, 138 UnicodeEncodeError, 132 HTTP 404, 115 InvalidURL, 98 unreadable_page, 98 URLError, 84 HTTP 429, 28 TimeoutExpired, 24 TimeoutError, 15 HTTP 500, 13 large_file, 7 unsupported_api, 3 RemoteDisconnected, one PdfStreamError, one PdfReadError and one HTTP 418. A missing parser result proves neither an empty register nor an access block. The original error labels do not identify every network cause.

All 253 failing Unicode or invalid URLs passed offline HTTP request construction after escaping paths and queries at fetch time. No such requests were sent. Prior task identifiers and escaped sequences are retained. A Federal Register count of zero with an empty result array, an out-of-window list, unresolved dates, an Angular shell, a changed index layout and partial OCR now receive distinct diagnostics. Partial queues report work unattempted during that run.

## India review proposal

**NCPCR · Consultation · Draft open for public comment as of 25 December 2026.** Published 18 December 2026. Comments due 20 January 2027. No closing hour verified. The Commission proposed age-specific protections for children using social media and gaming platforms. The proposals address age assurance, safety defaults and chatbot interactions. Track as a single institutional consultation. Do not count the portal or subsequent ministry coverage as additional instruments.

The [official register](https://ncpcr.gov.in/public/guidelines) dates the [33-page draft](https://www.ncpcr.gov.in/public/viewPdf/17975890186b25081ac891f_draft-guidelines-social-media-gaming.pdf) to 18 December. See the cover and PDF pages 11 and 13–16. The [submission portal](https://ncpcr.gov.in/suggestion/) supplies the deadline. The [ministry announcement](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2351929&lang=1&reg=3) independently confirms both dates. The [23 December follow-up](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2353697&lang=2&reg=48) does not reset publication.

The original homepage produced nine undated documents. Seven of ten remaining tasks were untouched. Acts/rules and a photo gallery returned no parsed records. An extension-order PDF timed out. None of these failures was on the draft PDF. The old collector did not reliably traverse the dated tables. The new direct indexes avoid that dependency. The PDF copies with and without www matched byte for byte. Page 2 contains rendered material without extractable text. Local Tesseract was unavailable. The replay kept 32 readable pages and marked page 2 unresolved. A dated document can retry while eligible, then ages out of the collection queue. Recovered text produces a new version. Historical evidence stays intact.

## Bounded comparison

The two parser versions used the same saved pages. The following counts describe dated listings or individual releases, before following attachments. The test cutoff was 25 December 2026 at 01:00 UTC. Date-only eligibility was 18–24 December inclusive.

| Public endpoint | Dated before | Dated after | Eligible | Documents saved in replay | Remaining in replay |
|---|---:|---:|---:|---:|---|
| NCPCR guidelines | 0 | 27 | 1 | 1 | 1 partial OCR |
| NCPCR announcements | 0 | 54 | 3 | 1 | 2 uncached recruitment documents |
| Kentucky legislative releases | 0 | 35 | 1 | 1 | 0 |
| Oregon DOJ releases, two pages | 0 | 10 | 4 | 1 | 4 uncached details or attachments |
| Ofcom consultation index | 0 | 27 | 1 | 1 | 2 uncached PDFs and 3 undated links held separately |
| Wyoming Legislature | 0 | 0 | unknown | 0 | 1 JavaScript shell |

The replay deliberately rejected uncached requests with LookupError. These are fixture limits, not observed HTTP failures. Five sources returned five documents and 16 passages. One high-priority cover passage was validated and exported into temporary data, leaving 15 undecided. No live data or production review decisions changed. At the simulated 28 December 01:00 UTC cutoff three sources returned documents. Both Indian entries dated 18 December were excluded. A historical correction would require a separate reviewed backfill with the original date.

## Remaining gaps

- FTC had 13 indexes, zero documents and 19 HTTP 404 responses. Direct checks on releases, cases and press RSS also failed. The [official feed directory](https://www.ftc.gov/news-events/stay-connected/ftc-rss-feeds) still identifies the configured feeds. The [FTC Federal Register listing](https://www.federalregister.gov/api/v1/documents.json?conditions%5Bagencies%5D%5B%5D=federal-trade-commission&order=newest&per_page=20) returned 20 notices, two in window, using the existing parser. The weekly API already includes FTC. Notices cannot establish complete enforcement, complaint or speech coverage.
- Ofcom returned eight HTTP 403 responses in Actions. Local HTML worked. An updated page had 77 linked PDFs, of which 72 were older, two current and three undated. The [under-16 consultation](https://www.ofcom.org.uk/online-safety/protecting-children/consultation-guidance-for-social-media-services-on-new-duties-to-raise-the-user-age-to-16) was published on 10 December and closes 27 January 2027. It was outside the replay week. Dynamic pagination and runner access remain unverified.
- Kentucky and Oregon each had three empty_or_unparsed failures. New [legislative news](https://apps.legislature.ky.gov/publicservices/pio/release.html) and [DOJ releases](https://www.doj.state.or.us/media/news-media-releases/) add partial coverage. Oregon page two contained only older entries. The [Character.AI agreement](https://www.doj.state.or.us/media-home/news-media-releases/ag-rayfield-secures-agreement-kids-private-character-ai-chats-are-not-for-sale/) was listed 22 December and modified 24 December. The article metadata dates the saved version. Legislative news does not cover every bill or debate.
- New Hampshire had two 403 and three empty_or_unparsed failures. Ohio had two empty_or_unparsed failures. Wisconsin had three URLError failures. Alternative checks encountered access, TLS or name resolution issues. Wyoming had one RemoteDisconnected and two empty_or_unparsed failures. Its legislature served an Angular shell and the [AG Meta release](https://ag.wyo.gov/law-office-division/meta-press-release) had no verified publication date. No date was inferred from retrieval. No full state gap is closed.

## Tools and reproduction

No new tools installed. Agent Reach 1.5.0 was evaluated as a guide to direct HTML and feed discovery. No third-party fetch relay, personal browser profile or cookies were used. A new feed library would still require an accessible feed. A browser renderer could help with Wyoming but adds browser binaries, runtime and permissions and would not remedy HTTP denials. No renderer was installed or run. No access challenge was bypassed.

The replay used the existing Beautiful Soup 4.15.0 (MIT, Soup Sieve 4.1.6 and typing extensions 4.16.0 in the environment) and pypdf 7.4.2 (BSD-3-Clause), plus Poppler for rasterization. GitHub Actions already provisions Poppler and Tesseract. OCR success on that runner remains unverified. No dependency or workflow changes were needed.

Run the offline regression with the project environment and PYTHONPATH=src using python -m pytest tests/test_official_repairs.py. The CLI test uses temporary storage, a generated temporary key and fixture-only responses. It exercises weekly crawl, prepare and export. The full Python suite passed 136 tests. The dashboard tests and production build passed with a bundle-size warning. Do not use a production crawl to reproduce the fixture test.
