# Private evidence bridge after local review

The dashboard's existing local intake remains provider-neutral. Helios, Hermes
or a human can submit signals, retrieve publisher sources, verify the
government answer or predecessor when required, and approve the record.
Approval still stages a candidate; it does not publish or send an alert.

The offline bridge archives the **approved revision** in a separately secured,
existing evidence ledger. It reads the queue in read-only mode, checks the
approved revision against queue history, and refuses unapproved, duplicate,
rejected or inconsistent records. It does not call a provider, a crawler, or
the network. An imported receipt cannot become a public event merely by being
archived.

## Initial setup and import

Use the private working computer, not the hosted public dashboard. The
destination must be the intended existing SQLite evidence ledger, initialized
with the archive schema and its evidence tables. Restore your encrypted
weekly checkpoint first if that is the intended archive; do not make an empty
replacement if a previous checkpoint should exist. For an explicitly separate
new baseline database, create a private directory and initialize that database
using the existing evidence-ledger CLI first. Both the queue and evidence
database must be owned by your local account, stored in mode 0600 files inside
mode 0700 directories. No symlinked paths or tracked repository destinations.

From the project root, using the Python environment:

```sh
python tools/private_intake/evidence_bridge.py --db /absolute/private/evidence.db sync
# Archive one specific approved receipt:
python tools/private_intake/evidence_bridge.py --db /absolute/private/evidence.db sync --candidate <candidate-id>
# Query the archived record or a source:
python tools/private_intake/evidence_bridge.py --db /absolute/private/evidence.db query --event manual-<candidate-id>
python tools/private_intake/evidence_bridge.py --db /absolute/private/evidence.db query --url 'https://www.govt.nz/source'
```

If the queue uses a separate private directory, pass `sync --queue /absolute/private/queue`.
This reads an immutable approved snapshot and imports all eligible rows by
default. A second invocation skips existing identical receipts and retrieval
versions. Conflicting receipts are an error. The standard source-index query
(`python -m ts_monitor.evidence_ledger --db ... query --event ...`) also sees
reference-only URLs; the bridge query displays the detailed retrieval metadata
and relations.

The original byte SHA-256 came from the local transport response; a separate
SHA-256 identifies the actual normalized, bounded extraction. Keep the
publisher's date metadata separate from the reviewer-confirmed action date.
The primary observation time comes from the queue before retrieval; related
source observation times come from the queue after retrieval. These are
honestly labeled rather than fabricated precise HTTP timestamps. If the
transport truncated a source, the record retains that flag. Independently
reviewed government answers and predecessor versions have their own URL,
digest, date metadata, observation time, citation locator and review basis.
Older manually entered government response words without a separate-source
gate are explicitly labeled as such. No synthetic reply or claim link is
created.

## Source retention

By default the bridge stores the approved summary, issue, obligations and
metadata, and **does not copy source text or the private intake note** into the
ledger. This avoids creating a second corpus of restricted or proprietary
material. The private intake transport's limited extraction remains in the
private queue. For official or otherwise permission-confirmed evidence, a
reviewer may supply an explicit retention manifest. Put the following
fictional format in an owner-only (0600) JSON file under a private
directory; never commit it:

```json
[
  {
    "candidate": "<approved-candidate-id>",
    "relation": "response",
    "policy": "public_official_permitted",
    "retain_extraction": false,
    "claims": [
      {
        "claim": "ministry response, section 2",
        "quote": "Exact words appearing in the retrieved source"
      }
    ]
  }
]
```

Specify `primary`, `response` or `prior` to locate the retrieval. The allowed
retention policies are `public_official_permitted` and `rights_confirmed`.
A reviewer attests that the source can be retained, that the quote supports
the stated claim, and that each selected quote is suitable for private
research. Quotes must be present verbatim in the retained queue extraction
and are limited to 240 characters each. The bridge records the exact character
offset, quote SHA-256, extraction SHA-256 and relation, without representing
this as automated semantic verification or a verified claim against an
unread full document. Set `retain_extraction` only if retaining the entire
*bounded extraction* is permitted; it is not a full wire response or proof of
complete statutory coverage. Use the metadata-only default when rights or
scope are unclear. No quotes are inferred from a paraphrase or summary.

```sh
python tools/private_intake/evidence_bridge.py --db /absolute/private/evidence.db sync --retention-manifest /absolute/private/retention.json
```

A malformed or unmatched quote aborts the transfer transaction rather than
silently promoting weak evidence. Query output omits exact snippets and
permitted retained extractions by default; use `--include-text` only in a
private local terminal when necessary. Keep full proprietary text, source
payloads, queue databases, and evidence ledger files out of Git, public
outputs, CI logs and public dashboard artifacts.

## Backup and trial

These tables live in the same private SQLite database as the existing
evidence ledger, so its consistent encrypted SQLite checkpoint mechanism
covers them. After a successful local sync into the standard archive, run
the existing local checkpoint command and follow the authorized encrypted
backup/restore procedure (see `docs/PRIVATE-EVIDENCE.md`). Do not overwrite
a separate hosted weekly checkpoint with a separate historical index.
No backup upload or key transfer occurs automatically. The trial should
exercise a real approved queue item, independently sourced response where
applicable, a repeated sync, and a restored private checkpoint query.
The bridge is deliberately an explicit post-approval operator step: there is
no unattended publication or new public API.
