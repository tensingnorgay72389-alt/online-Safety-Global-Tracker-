# Private evidence archive and retrieval

## What is retained

The existing SQLite archive retains extracted text, original document URLs, document version identifiers, source-route origins and text passages. The new provenance ledger adds:

- Per-request attempts with UTC start and finish, safe requested/final URLs, canonical lookup keys, source and sweep identifiers, HTTP or parser failure status, media type, response size and full SHA-256 of the bytes actually returned by the collector. An interrupted request stays marked started; it is not marked successful.
- Per-document observations, including repeated retrievals, with publisher, original printed publication date, precise retrieval time, full SHA-256 of the extracted text and extraction form. A listing summary, partially extracted PDF, OCR image and detail body are distinguishable. No form alone certifies completeness.
- Exact event-to-document-version and passage links, including character offsets and a hash of the supporting quotation. Uncertain dispositions remain distinct from reviewed supporting evidence. Multiple claims can refer to the same document. A reference to a source URL is not itself a claim link.
- The historical public register's source-reference inventory, imported as references only; it neither asserts past retrieval nor manufactures dates, text or hashes. Legacy extracted documents remain retrievable, with an explicit legacy provenance flag.

The returned-byte hash is evidence of the collector input, not necessarily the original HTTP response for specialist adapters that normalize data before returning it. Original binary bodies are not persisted by default. This avoids retaining access tokens, cookies, unrelated personal data or other material embedded in HTML or PDFs. Public official-source extractions are retained for research within the private archive, subject to publisher terms and permitted access; currently restricted or rights-unclear material must be represented by a link, citation and permitted excerpt or metadata, not copied in full. Secondary news discovery saves title/description only. No new paid services are used.

## Local operation

Run from the repository root, with the project Python environment. Restore the existing encrypted checkpoint before modifying its database. Never initialize a fresh database as a substitute for a missing expected checkpoint.

```sh
# On a genuinely new private archive only:
python -m ts_monitor.evidence_ledger init

# Reference-only historical inventory, also performed by the weekly crawler:
python -m ts_monitor.evidence_ledger baseline --file dashboard/src/explore/reviewedHistory.json

# Find source references, exact claim links, version metadata and fetch attempts:
python -m ts_monitor.evidence_ledger query --event CO-PL551-2026-CONVERSATIONAL-AI
python -m ts_monitor.evidence_ledger query --url 'https://example.org/document?id=123'
# Use --document <document-id> for a specific version.
# Add --include-text ONLY in a private local terminal. Never use in Actions logs.

# After local archival edits, replace the encrypted checkpoint using existing key:
python -m ts_monitor.evidence_ledger checkpoint
```

The database and import files belong under ignored `out/private/` or a protected directory outside this repository. The standard checkpoint command retains the existing Fernet key mechanism (`TRACKER_ARCHIVE_KEY` or `out/private/archive.key`). It writes a validated SQLite backup, encrypts it atomically, and retains the previous checkpoint if writing or encryption fails. The weekly collector uses the same packing path after collection, and successful local weekly export re-packs the database after claim-link insertion. Never upload an unencrypted database or the key. Keep an independently protected copy of the latest encrypted archive and key. GitHub's existing 90-day artifact retention means Actions alone is not indefinite storage. A local checkpoint does not automatically replace the hosted Actions checkpoint; transfer only the encrypted snapshot through the established authorized artifact/backup workflow.

## Historical or manual evidence from Helios, Hermes, or a reviewer

Where a reviewer already holds permitted exact text from a public official source, place a UTF-8 extracted-text file and a JSON manifest together under a private directory. Only material permitted for private research retention may be imported. The import does no network retrieval and marks provenance as operator-attested, rather than claiming software independently downloaded the source.

```json
{
  "documents": [
    {
      "market": "SG",
      "publisher": "Example official publisher",
      "url": "https://example.org/official-document",
      "title": "Example bill or hearing",
      "published": "2026-12-20",
      "publication_raw": "20 December 2026",
      "retrieved_at": "2026-12-21T04:00:00Z",
      "text_file": "example-source.txt",
      "text_policy": "public_official_permitted",
      "claims": [
        {
          "event": "example-event-id",
          "claim": "obligation-1",
          "quote": "Exact supporting words from the permitted text",
          "relation": "supports"
        }
      ]
    }
  ]
}
```

Use `rights_confirmed` only if the reviewer has verified permission for retention. Do not import scraped proprietary articles merely because they are accessible. Use genuine source dates, not the dashboard review date. Each exact quotation is checked against the stored text; supported relation types are supports, contradicts, context, government_response and uncertain. A government response should be imported from its own source document. Missing or inaccessible material stays reference-only. The text file must be inside the manifest directory. Import and checkpoint:

```sh
python -m ts_monitor.evidence_ledger import-text --manifest out/private/reviewed-evidence/manifest.json
python -m ts_monitor.evidence_ledger checkpoint
```

The private AI intake queue retains source details separately. Its evidence is not automatically certified or copied into the weekly archive simply because a candidate was approved. This manifest contract provides a deliberate, verifiable bridge for reviewed source material; an automated queue bridge and durable hosted backup still require operational integration and a live trial. No publication or notification is authorized by archival operations.

## Trial acceptance gates

For the Wednesday December 30 trial, verify one successful official retrieval, one controlled failed attempt and retry, one exact legal or political claim link (a government reply has its own document), and the encrypted checkpoint restoration. Compare source-quality and coverage summaries separately. Confirm no private source text, keys, manifest, database or unencrypted checkpoint entered Git. Test historical baseline references separately from actual downloaded evidence. A source configured, reached, parsed or referenced does not demonstrate that every debate or law was collected.
