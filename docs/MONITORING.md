> Historical design. For current schedules, sources, classification and recovery see [weekly operations](WEEKLY.md).

# Monitoring process

This note is the operating process for a human operator or a companion routine. The backend discovers and classifies Trust and Safety regulatory items. It does not update market scores or regulation records. The static site in `dashboard/` is published by `.github/workflows/deploy-pages.yml`. After classification succeeds, the weekly monitor copies only `out/signals/review_queue.json` to `dashboard/data/review_queue.json` and starts that Pages deploy.

The live tracker that this backend is built to update is the working 2026 Trust and Safety instrument register at https://cursor.com/canvas/store-ebf3ffb9-7e41-4683-935a-adf799982e56/6246d529-8c4f-4535-9f6a-670da7b635fa. This repository does not edit that Page automatically.

## Weekly loop

1. Refresh the register snapshot in `data/register_snapshot.json` if patches were applied since the last run.
2. Run `ts-monitor weekly-since` and pass that date to the catalogue command and to intake collection. The date is seven UTC days before the run, so a Monday job covers the period since the previous Monday. `ts-monitor run --since YYYY-MM-DD` fetches the approved official pages in `config/sources.yaml` and `config/regulators.yaml`, including the existing Timor-Leste parliament source. On a machine without network access, pass `--file` and `--offline` to replay a Word-report-like JSON export or the fixtures. Then run `ts-monitor intake --since YYYY-MM-DD --skip-classify` for the approved inventory markets. That command collects official pages and GNews search results and writes `out/signals/articles.json`. Classify that file afterwards with `ts-monitor intake --file out/signals/articles.json`. Classification is xAI only.
3. Read `out/inbox/fetch_errors.json` if it exists. A 403 or a timeout is not evidence that the official page has disappeared. Retry later or open the URL in a browser. Do not invent a status from the failure.
4. Review `out/proposals/proposals.json` for the full set, including `news_only` items.
5. Review `out/significant/proposals.json` for candidates that the classifier marked both significant and auto-apply eligible.

Scheduled CI follows the same loop as separate jobs. `.github/workflows/monitor.yml` runs at 09:00 Hong Kong time on Monday (01:00 UTC, cron `0 1 * * 1`). Push and pull request runs stay on pytest and the offline fixture and do not start the live crawl. Manual `workflow_dispatch` uses the same seven-day lookback as the Monday schedule. The catalogue job uploads its artefacts before intake collection starts. The xAI classification job runs after collection, with a pool of at most four articles at a time, and writes the review queue as each article finishes. Official fetches stay one at a time and are not retried. The workflow does not apply patches and does not edit a Page.

The publish job runs only after classification succeeds on the Monday schedule or on manual dispatch. It commits `dashboard/data/review_queue.json` and starts the existing Pages workflow. Push and pull request runs do not publish the queue. A push that changes only that file does not start this workflow. The commit uses the workflow token, which does not start another monitor run by itself. The public site still has no write token. Approve and reject stay in the browser.

## How to apply `out/significant/` patches

A companion system or the operator should apply a significant patch only when all of the following hold:

- The proposal `action` is `new_instrument`, `status_change` or `milestone_add`. Never apply a `news_only` item to the register.
- `significant` is true and `auto_apply_eligible` is true and `rejected` is false and `vocabulary_flags` is empty.
- The first entry in `sources` is an official primary URL, and that URL still supports the proposed legal facts when checked at apply time.
- Names, dates and status in `epistemic.sourced_facts` are taken from that official URL. Category fields in `epistemic.category_judgement` (service types and obligation types) are analytical judgement and should be reviewed, not auto-copied without a sense check.
- No signed date or effective date is being invented. If those fields are null, leave them null.
- `instrument_kind` is not being upgraded to `enacted` or `in force` unless the official page lists Royal Assent or an equivalent signature, or the instrument is already an Act.

After a patch is applied out of band, copy the updated instrument list back into `data/register_snapshot.json`. The dashboard itself is updated out of band. This repository never writes to a Grok Bot Page.

## Significance bar

The bar is the Australia Online Safety Amendment (Digital Duty of Care) Bill 2026, official homepage `r7553`. As checked at 25 November 2026, 18:21 Hong Kong time, that page listed status Passed Both Houses and did not list Royal Assent. The correct register reading is status `passed`, `instrument_kind` still `bill`, `passed_date` 25 November 2026, no signed or effective date and a note that the instrument is not an Act and not in force.

A later official Royal Assent listing would be a significant auto-apply event. Until that official listing exists, do not upgrade the row because of a media release title such as "becomes law".

A consultation such as Ofcom's 25 November 2026 consultation on codes for a 48-hour intimate-image takedown duty may be added as a new row with `instrument_kind` set to `consultation`. It is significant only if the official consultation page is the source. It is not enactment of the Crime and Policing Act duty.

A GOSRN-style joint regulator statement, a CEO or senator statement with no bill and a brand mention with no instrument stay in the inbox as `news_only`. They are never auto-applied.

## Status discipline in one page

- A bill that has not passed the legislature stays `proposed`.
- Final legislative passage without signature or Royal Assent is `passed`, and `instrument_kind` stays `bill`.
- Royal Assent or equivalent signature may move `instrument_kind` to `enacted`. Do not invent an effective date.
- Commencement, once officially listed, may move status to `implementation_period` or `effective`.
- `enforced` is only for formal supervision, codes, investigations or penalties under that instrument.
- Guidance and consultations are not statutes. Use `instrument_kind` `guidance` or `consultation` beside an appropriate status such as `proposed` or `under_review`.
- Political deals, second-reading votes, committee recommendations and ministerial announcements are not enactment.

Use frozen labels only. The enums live in `config/vocabularies.yaml`. Any status, service type or obligation value that is not in those lists must be flagged and must not be applied.

## Ingesting historical Word reports

Export each report as JSON with a `report_title` and an `items` array. Each item should have a headline, outlet, date, URL and a one- or two-paragraph summary, plus an optional `section` field. Then run:

```bash
ts-monitor ingest --file path/to/report.json
ts-monitor propose
```

Items from a Tencent Mentions section are retained as `news_only` unless they also describe a regulatory instrument. There is no brand-mention scrape in this backend.

## Fetching

`config/sources.yaml` lists official and news endpoints, the fetch method (`rss`, `html_index`, `official_page`, `newsroom` or `media_release_index`), the jurisdiction and whether a hit can ever be auto-applied. Only official sources can be auto-applied, and only when the classifier also finds a qualifying instrument event. News sources are for discovery. Official legislative records (Hansard, the Congressional Record, official debates and parliament newsrooms) use the role `legislative_record`. Those items may be collected so that on-the-record comments by named politicians can be reviewed. They are never auto-apply eligible.

`config/regulators.yaml` is the sourced regulator and ministry map. `ts-monitor run` merges the weekly official scrape targets into the source catalogue, deduplicating by host and path, unless `--skip-regulators` is set. Targets outside the approved market set stay in the map and are left off that fetch. The existing Timor-Leste parliament source stays on the weekly run. Official newsroom and media-release indexes are parsed by the newsroom scraper. RSS or official JSON is used where a source already lists it. Ministerial media releases and official legislative records of political comments stay ineligible for auto-apply. Ministerial language such as "becomes law" is not enactment.

Fetches use a short timeout and a declared user-agent. Optional environment variables are `TS_MONITOR_USER_AGENT` and `TS_MONITOR_HTTP_TIMEOUT`. An optional `CONGRESS_GOV_API_KEY` may be used later if Congress.gov HTML is not enough. Never commit a token.

See `docs/REGULATOR-MAP.md` for what is mapped, what is scraped, which official pages could not be retrieved live from this environment and which roster names or handles were left unverified.

## Signals intake

`data/official_sources.json` is the 28 November 2026 official-source inventory. All 972 rows are preserved, including the 671 original rows and the retired DSIT row. Added rows keep their verification status. A 403 or another block stays `unverified-blocked`. It is not treated as a dead source and the row is not deleted. Mexico and Türkiye are included.

`ts-monitor intake` polls the approved weekly markets in that inventory first: 364 URLs across European Union institutions, the United Kingdom, Australia, Germany, United States federal sources, Brazil, France, Singapore, Ireland, Myanmar, the Netherlands, Mexico, Türkiye, Indonesia, Italy, Spain, South Korea, India, Malaysia, Austria, Vietnam, Japan, the Philippines, Thailand, Canada, Cambodia, Laos, Brunei Darussalam and Pakistan. The United Kingdom block is 25 rows, of which 24 are polled; the retired DSIT row stays unpolled. Greece, Norway, North Korea, United States state and District of Columbia rows, and every other inventory market stay in the file and are left off the weekly poll. Intake prefers RSS or Atom, then a discovered feed, then a few candidate links. GNews at `https://gnews.io/api/v4/search` is the secondary source and stays a global keyword search. NewsAPI.org is not used. If the GNews key is missing or a GNews request fails, official intake continues.

The classifier calls `https://api.x.ai/v1` with `XAI_API_KEY` and does not read `OPENAI_API_KEY`. It runs after official collection and GNews search. GNews only collects articles and does not classify them. The weekly classification job uses a small pool of at most four requests at a time (`TS_MONITOR_CLASSIFY_WORKERS` can lower that cap and cannot raise it). An HTTP 429 from the xAI API waits and retries. Official fetches are not retried. A progress line is written for each official source and every 30 classifier articles, with a UTC timestamp. Confidence of 0.70 or above, and 0.50 up to but not including 0.70, is written only to `out/signals/review_queue.json`. The publish job then copies that file to `dashboard/data/review_queue.json` for the Review page. Below 0.50 is discarded. 0.85 is flagged urgent. An unmatched high-confidence development is queued for review. The queue, the classify error file and `summary.json` are rewritten as each article finishes. None of these paths edit regulations or market scores.

The Review page reads the committed queue. Accept, reject and reset stay in the browser and survive a refresh. A reason is optional. The page can download a private decision log and a weekly disagreement report. Those files stay off the public site. An accepted item can appear under Approved on the Signals page in that browser. It is not written into regulations or market scores.

The disagreement report compares the decisions in that browser with the model route on the current queue. A queued signal that is accepted agrees with the model. An item that needs a closer look and is rejected also agrees. Any other decision disagrees. Items with no decision stay out of the rate. The report does not change the confidence gate and it does not train a model.

To rebuild the report from a log someone shares privately, run `ts-monitor disagreement-report --queue PATH --log PATH`. Add `--out out/private/disagreement-report.json` to write it. Omit `--out` to print it. Do not commit the log. The command does not publish the log and it does not edit the queue.

Articles with a missing publish date, or a date that is not YYYY-MM-DD, still pass the seven-day window. The run records `missing_publish_date` and `non_iso_publish_date` on the unique list and does not drop those articles.

The weekly workflow runs collection and classification only on the Monday schedule and on manual dispatch. Pull requests stay on pytest and the offline fixture.

## Provenance

Record fetch timestamps in Asia/Hong_Kong and in UTC. Every proposed legal fact needs an official URL. Do not invent a fact, quote, date, provision number or link.
