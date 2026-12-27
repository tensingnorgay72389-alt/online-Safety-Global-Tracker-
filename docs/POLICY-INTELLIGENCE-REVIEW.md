# Policy intelligence · initial review candidate

## What is included

- Existing 158-market historical map/inventory and two separate regulatory lenses. Verified original map assignments are preserved (61 exact assignments; 97 unresolved). Unknown is not “unregulated”.
- Initial public source-reviewed baseline across 21 priority markets, including Nepal and Thailand, and all 51 US state/DC monitoring jurisdictions. The separate EU domestic market and state pages remain available. Coverage audit is explicit about configured, attempted, sampled and failing channels; **zero markets are fully certified**.
- 76 original canonical profiles (including aliases in the unchanged underlying register), 332 original archived event IDs, and 14 archived weekly IDs preserved. 47 historical candidate profiles, 24 evidence supplements and 128 additional historical timeline events; 661 timeline events and 404 stakeholder records overall. 45 reviewed platform/provider enforcement developments are in scope; individual cases and television broadcasting are excluded from the curated view. Counts describe a review snapshot, not a complete inventory of laws or cases.
- Social media, gaming and AI companions are distinct, overlapping filters. Game policy is high priority. Initial provision-level summaries admit up to ten numbered points and up to 300 words including tier distinctions, with social media first and gaming directly after. Forty-six expanded, explicitly cited law profiles and thirty-four reviewed political records are labelled in this checkpoint; the reviewed Singapore and Japanese records include official shared answers and separately dated Cabinet responses; at least one expanded historical or current instrument is available in each priority market, but some are drafts, voluntary guidance or historical texts whose consolidated legal force is pending. Newly reviewed gaming materials include Indonesia’s tier-specific classification, Malaysia’s proposed (not registered) Gaming Sub-Code and feedback report, Mexico’s conditional IEPS relief, and Brazil’s implementing decree covering loot boxes and microtransactions. New York Chapter 368 commencement is unresolved because the printed Act and sponsor release report different dates; Chapter 416 has separate future chatbot toy restrictions. California Adam’s Law is staged and replaces the prior known-minor clause; separate California and New York chatbot toy moratoria carry different scope and dates. Continuing provision-level expansion and complete market certification are required. Other profiles contain initial shorter public-source summaries or a visible pending review state. An unanswered question, testimony or unverified reply is not silently presented as a government response.

## Local private intake

Install Python 3.11+ and Node 22+ (Node 24 tested). From repository root:

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -e '.[dev]'
(cd dashboard && npm ci)
node tools/private_intake/start.mjs
```

Open http://127.0.0.1:5190/explore/inbox from the same computer. Do not forward or expose this port. The static GitHub Pages build has **no write endpoint** and cannot accept private submissions. The local same-origin POST is restricted to loopback. URL retrieval uses public DNS addresses, TLS and redirect/robots checks, bounded download, limited PDF text extraction, HTML/plaintext extraction, 14-second subprocess timeout, and no credentials; scanned/oversized/inaccessible documents need manual evidence review. No login or CAPTCHA bypass. Live URL retrieval in the cloud test environment encountered a DNS restriction; the same transport previously retrieved a public official rule on a local Mac, while cloud tests use controlled public-source fixtures. A deployed private backend requires lawful public DNS/network access. Notes remain local in restricted SQLite (unencrypted at rest); do not enter confidential information into a shared OS account. Only a human-approved evidence-backed record can be exported as staged JSON, without notes or raw source text; nothing automatically publishes or alerts. User-entered factual summaries need to be checked against the original source and should not include private notes, identities or unsupported inferences.

The local review form accepts 10 obligation lines and 300 words across duties and risk tiers. Separate stakeholder and actual government response text fields allow 50 words each. A blank reply is deliberately allowed. Existing browser drafts are not automatically imported.

Use fixture mode for tests only: `node tools/private_intake/start.mjs --fixture` (port 5191, disposable data). Regression tests:

```sh
.venv/bin/python -m pytest
(cd dashboard && npm test && npm run build)
.venv/bin/python tools/private_intake/mock_ledger.py
.venv/bin/python tools/private_intake/mock_ledger.py
```

The offline replay uses exactly the previous seven days for timestamped actions and the previous seven completed local calendar days for date-only records; missing dates are held. Previous known alerts are suppressed, historical enrichment is not a new development, later government replies remain context, and new material bills/consultations are subject to review. A separate transactional mock ledger makes restart/concurrency idempotent. The cloud desktop (1440px) and mobile (390px) fixture browser checks passed, including an actual local form submission and approval, law summaries, coverage and a linked question/response. No notification sender is connected and no actual weekly run occurs from this command. Link-based aliases and local publisher timezone metadata must be validated before production activation.

## Lower-cost provider architecture

Start with deterministic official-source discovery, source-specific parliamentary adapters, content hashing and reuse, and broad collection with AI only for unique candidate text. Preserve full debates and unresolved records. The `ts_monitor.provider_review` interface has disabled-by-default Hermes/DeepSeek and Grok/X placeholders, strictly public-source-only inputs, mock-only mode, evidence-linked structured summaries, content/model/schema keyed cache, conservative token upper-bound cost reservation and transactional cap. Results always require review; cap exhaustion or failed validation returns pending, not a negative classification. No real network model provider, token, external API call or paid usage is enabled.

Illustrative classification-only DeepSeek Flash cost using the previously examined public pricing: 5,000 unique documents × 2,000 input tokens and 150 output tokens, at $0.15 and $0.60 per million off-peak, ≈ $1.95 (peak $3.90 with doubled rates); verify live pricing and model entitlement before enabling. Cache hits avoid model calls. Use configurable hard caps and compare recall/precision on held-out relevant and irrelevant sources in each language before enabling automatic triage. Low-cost classification is not the final legal interpretation. Grok is supplementary public X discovery only, not evidence that a law passed and not assumed to be included in a subscription. LinkedIn and X authenticated retrieval remain inactive.

Future setup requires separate explicit authorization for live provider use and API spend, a backend-only secret manager or CI environment, documented actual supported API, verified public-data restrictions, and metered tests. Never put API keys in the browser, source, exported data, public repository or logs. Do not submit private notes or vault data to external providers.

## Invocation coverage audit

The collector now writes an invocation-specific private SQLite ledger for every scheduled source before requests start. Market/channel round-robin ordering limits starvation. The ledger distinguishes not started, no request, attempted, explicit empty, failures, queued and undated records; an old success on the same day cannot be counted as current coverage. A finished scheduler does not mean all routes succeeded, nor does it establish recall. The weekly log reports aggregate invocation metrics. Run the offline read-only report against an authorised local archive with `python -m ts_monitor.sweep_report out/private/evidence.db` (no live sweep, no publication). Legacy archives without a ledger are labelled explicitly. Fixture tests verify skipped routes, failure and pending categories, and successful coverage without internet. No real cross-market recall benchmark or new live collector certification is implied.

## Production cutover (not part of this review)

The review branch does not change the main branch, live Pages deployment or production collection schedule. Existing CI continues to run with the collector restricted to main schedule/manual dispatch. Review source coverage, summaries and primary citations; validate actual runner/source recovery, OCR and social coverage; configure secure authenticated private backend separately if remote intake is desired; approve the production merge and actual new-alert delivery explicitly. The initial baseline is not comprehensive certification. Keep Japan Act 58/2026’s future 1 March 2027 commencement distinct from the current 2024 law; review the Vietnam decree 116/2026 administrative amendments before claiming a consolidated legal picture, and distinguish South Korea’s future October 2026 amendment (effective April 2027) from the current statute. Run the optional browser suite with Playwright + Chromium installed, using
`python3 tools/private_intake/browser_check.py` (local fixture only).
