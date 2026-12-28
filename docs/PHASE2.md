# Phase 2 · Private intake and evidence review

This prototype is a separate command, outside the live monitor and public export. It uses the existing source registry, jurisdiction scope, publication function, retrieval retry policy and priority expression. No publishing or alert transport exists in this path.

## Local replay

Run from the isolated checkout with the project environment activated and src on PYTHONPATH. Cached responses are local inputs and are excluded from version control. These commands work against the prepared local cache. The repository alone does not include the responses.

```sh
python -m ts_monitor.intake_demo
python -m ts_monitor.structural_intake out/private/p2/manifest.json --mode historical --cutoff 2026-12-28T01:00:00Z
python -m ts_monitor.intake_check
```

The cutoff is a deterministic boundary test. It is not an observation timestamp or a production collection. Mode historical retains older material and sets historical_not_new. Weekly mode uses configured jurisdictions only, including US states and DC. Zoned dates are eligible in [T − 168 hours, T). Date-only values use the seven completed UTC dates before T. Date and precision are independent of observation. Unknown and late dates remain in private source material and require separate historical review. Re-run with a separate workspace manifest for independent evaluations. One database accumulates prior versions and reviews per manifest directory.

## Contract

- A manifest input carries source (market, kind, institution, url), adapter, metadata (language, optional action date, date source, instrument, consultation and original public link), optional cached file and keyed reviewer annotations. Trusted local manifests only. Raw bytes are versioned by canonical URL, jurisdiction and content digest. Repeated pulls record observations without duplicating unchanged source versions. A changed response retains the earlier source. The SQLite files contain source material and are local, unencrypted and excluded from Git. Never put them into dashboard assets.
- The optional registered-fetch switch accepts only matching configured source records. Retrieval uses the shared throttled client and checks robots before document retrieval. Manual submissions do not trigger network access. The private manual function accepts any market, a URL or short note, and creates the same canonical document key as official intake. Exact repeated notes deduplicate. Different URLs for one act require an explicit common instrument or reviewed crosswalk.
- Adapters produce complete ordered segments and linked discovery targets before any priority checks. The structure table holds agenda paths and next-page links. The original body, index entries, timestamps, procedural content, irrelevant turns and gaps remain available. Generic HTML fallback preserves blocks but does not claim speaker extraction. New adapters should return Document with ordered turns, page links, status and stable native identifiers. Check source totals, pagination, languages, corrections and repeated snapshots on real fixtures before enabling a new market.
- Structural IDs preserve native IDs where available. Speaker labels without authority IDs remain local to their sitting. Only reviewed exchanges and explicit question records create response edges. Unlinked oral questions stay unreviewed. Withholding requires an explicit evidence note. Interpretive speaker summaries are manually reviewed and attributed individually. An index listing unanswered questions is an observation, not evidence of refusal. A detailed dated response takes priority over a stale pending entry.
- Full review and priority JSONL outputs reference private evidence by revision and ordinal. Priority 3 requires both title and text matches. Linked exchanges expand the shortlist without changing scores. Bundles preserve individual segments and combine sectors by reviewed instrument, consultation or existing event ID. Sector matches are lexical review cues. A chatbot cue does not establish legal coverage of companion products. The public dashboard's review decisions and publication dates remain untouched.
- The plan includes every existing registry source plus two supplemental routes. It does not mean every endpoint has been fetched or structurally validated. Source-specific pagination targets are retained for later requests. The local pilot is bounded and does not autonomously exhaust every page or implement a production scheduler. Tests exercise stale answers, corrections, interruptions, manual deduplication, missing data, robots refusal, original order, version preservation, date boundaries and multiple adapters.

## Next gate

Review the local sample before any integration. Remaining work includes additional country adapters, controlled pagination, official speaker and party resolution, language-specific relevance review, action-date checks and legal review of candidate classifications. No country-profile UI, stakeholder directory, automatic stance inference, manual input UI, notifications or deployment is implemented here.
