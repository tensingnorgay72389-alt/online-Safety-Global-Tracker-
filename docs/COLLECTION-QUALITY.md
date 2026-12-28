# Collection quality gate (private, offline)

A scheduled sweep finishing, or obtaining a large number of documents, is not
evidence of complete coverage. The weekly intake keeps a private encrypted
archive of records, passage decisions, source candidates and invocation-level
ledgers. The acquisition gate reads those ledgers; it makes no network calls or
provider/model requests, changes no source records, and does not publish or send
notifications.

## Preflight before reviewing or locally exporting

After restoring the existing encrypted checkpoint, inspect:

```sh
python -m ts_monitor.sweep_report out/private/evidence.db --expect-current-registry
```

Use `--run SWEEP_ID` to audit an earlier actual invocation. For a historical
snapshot, omit `--expect-current-registry` unless intentionally comparing the
old run with today's registry. Never publish the complete report, source IDs,
queue details, raw records, decisions or encryption keys. Standard weekly logs
show aggregate gate status only; detailed findings remain in the private archive
and read-only report. No ledger, missing/unfinished invocation, or missing
expected route is a hold, not a negative result.

The gate separately counts:

- Configured, actually attempted, not started, no recorded request, route/request
  failures, pending and unattempted queues, undated candidates, missing
  attachments, scope gaps and partial routes. A route that produced one or more
  bodies can still have failures or unresolved candidates.
- **Route-document occurrences**, not globally unique documents across origins.
  Detail HTML/text and PDF text, listing bodies, unresolved OCR and images
  remain distinct. Listing summaries, OCR or unknown capture forms require
  review. Even a detail-body acquisition does not prove a complete transcript.
- Publisher-reported bounded empties (`Confirmed empty result` and `No records
  in window`) only when the route was observed without unresolved flags. These
  do **not** imply no relevant developments; unverified zero-document routes,
  transport failures and empty shells are held instead.
- Comparison with the closest earlier *distinct* finished cutoff. Same-cutoff
  retries are not weekly baselines. Missing former routes, previously observed
  routes now unresolved, loss of detail/PDF capture, and an 80%+ drop from at
  least five prior documents trigger review. A volume decline may be a real
  lull, not proof that a source broke. A cutoff gap beyond seven days is
  explicitly flagged; the next weekly window remains seven days rather than
  silently widening the sweep.

`ready_for_local_export_review` means no hold detected by these observable
route-acquisition checks, **not** certification. Meeting calendars, dated
original legislation, independent recall benchmarks, actual transcript and
government-reply coverage, deduplication and legal validity require separate
verification. A first observed sweep has no prior regression baseline. All
statuses keep automatic publication, automatic alerts and zero-signal
assertions disabled.

## Handling a partial collection

The archive checkpoint is saved even when acquisition is partial. The existing
`weekly prepare` command prints the gate and continues private review of the
retained backlog. Ordinary `weekly export` now holds if unresolved source or
regression issues remain. Independently verified positive legislation,
consultations and other material developments need not be suppressed because
another source failed. After manual primary-source verification and reviewing
the exact passage evidence, an operator can choose:

```sh
python -m ts_monitor.weekly export --allow-partial-review
```

This is an explicit local export, not a publication or an alert. It requires
at least one distinct relevant, verified event, rejects uncertain decisions and
rejects duplicate-only/zero-positive exports before writing the feed. It
retains previously reviewed IDs and historical events and adds aggregate
`collection_quality` metadata to the local feed: partial review status, actual
cutoff, unresolved/regression route counts, certification not established,
collection incomplete and no zero-signal claim. It does not send any
notifications or bypass separate publication approval. The manual intake's
reviewed-history import and historical backfill are not changed by this check.

If acquisition is held, report missing actual records, known gaps and verified
positive developments separately. Never describe the sum of collected documents
as comprehensive monitoring or a week with no verified items as quiet merely
because requests failed.

## Collection and intake workflow

The published, accessible [workflow diagram](../dashboard/public/diagrams/intake-flow.svg)
and [printable PDF](../dashboard/public/diagrams/intake-flow.pdf) show the
initial two-year private archive, subsequent seven-day sweep, source recovery
feedback, manually supplied URLs/notes and provider-neutral structured batches,
review and release. The diagram marks social-provider connectivity as optional
and inactive. Both the acquisition gate and the AI intake evidence gate retain
verified positive developments while preventing automated zero-signal claims,
unreviewed duplicates, and unsupported legal or political assertions. No
private evidence or automatically sent alerts are part of the public build.
