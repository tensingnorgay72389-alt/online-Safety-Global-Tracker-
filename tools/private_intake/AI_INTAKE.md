# AI-assisted signal intake (private, provider-neutral)

Helios, Hermes (including a DeepSeek-powered Hermes), or another tool can prepare the
same JSON contract. No API key, paid call, web search, login or model service is
required by this intake. The existing URL/note entry remains available. This
is a handoff **to review**, not an unattended publishing service.

## Run and submit

From the checkout, install the dashboard and Python dependencies as documented
for the local private inbox, then run:

```sh
PRIVATE_INTAKE_PYTHON="$PWD/.venv/bin/python" node tools/private_intake/start.mjs
```

Open http://127.0.0.1:5190/explore/inbox on that computer and paste a batch into
**AI / structured intake**. The public GitHub Pages dashboard is read-only and
has no writable API. Do not forward or expose the local port to the internet.
The queue is restricted local SQLite storage, not encrypted; use only
public-source material and avoid personal/confidential notes or credentials.

For an assistant running on the same computer, save the complete command
envelope below in a **private** file (e.g. outside the repository), and submit
directly to the loopback endpoint:

```sh
curl --fail-with-body -sS http://127.0.0.1:5190/private-intake \
  -H 'Origin: http://127.0.0.1:5190' \
  -H 'X-Review-Client: local-v1' \
  -H 'Content-Type: application/json' \
  --data-binary @/absolute/private/path/command.json
```

The browser batch box accepts the inner `batch` object only; the local API
accepts the outer command. A remote Hermes can pass its JSON to an authorized
local operator/worker instead. Never expose a new write server or send credentials
in a proposal. This integration does not itself connect to Hermes or enable
provider billing.

## Contract

```json
{
  "action": "import_batch",
  "batch": {
    "schema": "policy-signal-batch-v1",
    "producer": "Hermes",
    "signals": [
      {
        "url": "https://www.govt.nz/",
        "citationLocator": "Consultation notice, section 2",
        "legalRef": "NZ sample instrument 001",
        "fields": {
          "market": "NZ",
          "title": "Illustrative gaming consultation",
          "issuer": "Illustrative authority",
          "date": "2025-05-20",
          "stage": "Consultation opened",
          "deadline": "2025-06-20",
          "lens": "Online safety",
          "sector": "Video games",
          "issue": "Loot boxes, age assurance",
          "obligations": "- Describe the proposed obligation, not an enacted duty."
        }
      }
    ]
  }
}
```

The example is fictional, for contract illustration, not source evidence.
Required fields: public URL; producer; market ID as used by the dashboard;
title, issuer, original action date (YYYY-MM-DD), recognized stage, and a specific
source passage locator. Unknown fields
are rejected. Each batch contains 1–20 signals, with a local HTTP request
limit of 256 KiB. Use smaller batches and wait for each receipt. All schema
and URL checks run before any queue writes; a malformed batch creates no
candidates. No source requests or model calls occur on import.

Optional fields: deadline, legalRef (stable official instrument/docket
reference, preferably jurisdiction and session/year qualified), lens, sector, issue, instrument
(existing dashboard instrument ID), person (existing stakeholder ID), actorName
(new or existing named official), actorRole (Politician, Government minister,
President / prime minister, Regulator, Other public official), obligations
(one source-backed point per line; at most ten), riskTiers (combined maximum
300 words with obligations; social media first, games immediately afterward),
stakeholderSummary (50 words), governmentResponse (50 words), responseURL
(required if governmentResponse is supplied), responseLocator. Response URL may
equal the primary URL if the official answer is on the same record; the locator
helps distinguish speaker from government reply. Use comma-separated recognized sectors (Social media, Video games, AI companions, General AI, General / other) and lenses (Online safety, AI). Political statements and stakeholder summaries must identify a real named person and role (or linked stakeholder); no general chamber or generic office. Do not infer an answer or actor
role if unavailable. Leave unknown fields absent. Never copy confidential or
credential-bearing links, full source excerpts, personal data or private notes
into proposed public summary fields.

## Duplicates and material changes

Import returns one receipt per signal with candidate ID (if any), disposition,
duplicate matches and any matched predecessor. Unchanged signals reuse an
existing queued candidate or return a public-archive duplicate receipt;
an archive duplicate is not added to the queue. Deduplication uses canonical
public URLs (tracking parameters removed), official publisher document aliases,
known dockets, linked instrument/date/stage and normalized legal milestones.
Titles or summaries alone are not reliable identities; provide stable legal
references whenever possible. A rephrased summary, repeated press release,
reposted consultation, or additional commentary restating an existing
milestone does not establish a new legislative development. Official Mexico DOF/SIDOF
note-ID URLs and Japan public-comment e-Gov case-ID paths are canonicalized
only on their recognized official domains. Distinct named speakers in a shared
parliament record remain separate candidates when a political stage and specific
passage locator are supplied; identical speaker/milestone submissions are reused. Very similar titles (same market and normalized stage, within 31 days, without conflicting instrument or numeric identifier) are conservatively held as a **possible reprint** candidate for review, not silently discarded. Primary source action-date and publication-date discrepancies are flagged, never automatically resolved.

For material revisions, add the `material` object to the signal:

```json
{
  "prior": "EXISTING-EVENT-ID",
  "dimension": "deadline",
  "before": "2025-06-20",
  "after": "2025-07-20",
  "priorURL": "https://www.govt.nz/"
}
```

Use the actual existing timeline event ID or approved queue candidate ID and
its exact public citation. Identify the same linked instrument (or approved
local candidate with the same legal reference). Supported dimensions:
`stage`, `deadline`, `obligation`. Stage and deadline values must match
the predecessor and proposed stage/deadline; an obligation change must name
the changed duty and include its exact new text in the proposed obligations,
with a specific source locator. Neither a different producer nor a new URL
makes a duplicate a material change. For a proposed obligation amendment where
the archive lacks structured old obligations, the reviewer must independently
check the old and new authoritative provisions. Unresolved lineage or conflicting
duplicate matches blocks approval.

## Review workflow

1. Open candidate. Imported fields are unverified claims (including date/issuer
   and actor roles), not retrieved evidence.
2. Use **Attach or retry a public source** to retrieve the public document
   using the existing restricted transport. Review original evidence,
   date, legal stage, citations and the proposed fields. Retrieval never
   automatically approves, and model suggestions remain visible for comparison.
3. If a government reply is proposed, separately select **Retrieve government response evidence** (API action `retrieve_response`). A material change requires **Retrieve predecessor evidence** (`retrieve_prior`). Both actions take candidate id and current revision, fetch only the previously supplied public source, and store retrieval status and digest. Failed/empty retrieval blocks approval. Inspect both actual excerpts/source passages independently and confirm that the response or change is substantive. Retrieval is not semantic verification; same-URL revisions may require comparing preserved prior content.
4. Save review or approve locally. Approved candidates can be exported as the
   existing `local-staged-signal-v1` JSON with public-source provenance and
   material change metadata. No private notes, raw source excerpts, provider
   keys, auto-publishing or real alerts are exported. Staging is not a release;
   an approved export still needs reviewed integration into dashboard data.

The local queue and approved export are not a replacement for legal verification.
Never add the private queue database, commands containing private payloads,
or any provider secrets to Git. The existing seven-day dry-run and review
gates remain in place; imported records produce no live alerts, no release,
and no external model traffic.
