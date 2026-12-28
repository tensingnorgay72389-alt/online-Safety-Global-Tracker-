"""Offline transfer of approved local review receipts to private evidence ledger.

No network calls, approval, publication, or live alert. A retrieval digest and a
reviewer's approval are distinct from exact source support for a given claim.
"""
import argparse
from contextlib import closing
import json
import os
from pathlib import Path
import re
import sqlite3
import stat
import sys

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / "src"))
from ts_monitor import archive, evidence_ledger as ledger
from worker import staged_event
from transport import validate

ROOT = HERE.parents[1]
RELATIONS = ("primary", "response", "prior")
POLICIES = ("public_official_permitted", "rights_confirmed")


def secure(path, *, directory=False):
    """Refuse existing public, group-readable, foreign-owned or redirected files."""
    mode = 0o700 if directory else 0o600
    st = path.lstat()
    correct = stat.S_ISDIR(st.st_mode) if directory else stat.S_ISREG(st.st_mode)
    if not correct or st.st_uid != os.getuid() or stat.S_IMODE(st.st_mode) != mode:
        raise ValueError("Expected owner-only private directory/file")
    if any(p.is_symlink() for p in (path, *path.parents)):
        raise ValueError("Symlinked private path")
    return path.resolve()


def private_db(path):
    path = secure(Path(path))
    if path.is_relative_to(ROOT) and not path.is_relative_to(ROOT / "out/private"):
        raise ValueError("Evidence database must be under out/private or outside repository")
    secure(path.parent, directory=True)
    with closing(sqlite3.connect(path.as_uri() + "?mode=ro", uri=True)) as db:
        tables = {r[0] for r in db.execute("SELECT name FROM sqlite_master WHERE type='table'")}
        if not {"documents", "evidence_observations", "evidence_baseline_refs"} <= tables:
            raise ValueError("Destination is not an initialized private evidence ledger")
    return path


def open_queue(directory):
    directory = secure(Path(directory), directory=True)
    path = secure(directory / "queue.sqlite3")
    db = sqlite3.connect(path.as_uri() + "?mode=ro", uri=True, timeout=15)
    db.row_factory = sqlite3.Row
    return db


def initialize(db):
    db.executescript("""
    CREATE TABLE IF NOT EXISTS intake_review_receipts(
      event TEXT PRIMARY KEY, candidate TEXT NOT NULL, revision INTEGER NOT NULL,
      market TEXT NOT NULL, action_date TEXT NOT NULL, reviewed_at TEXT NOT NULL,
      receipt_sha256 TEXT NOT NULL, receipt_json TEXT NOT NULL, imported_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS intake_retrievals(
      event TEXT NOT NULL, relation TEXT NOT NULL, requested_url TEXT NOT NULL,
      final_url TEXT NOT NULL, canonical_url TEXT NOT NULL,
      observed_at TEXT NOT NULL, observation_basis TEXT NOT NULL,
      wire_sha256 TEXT NOT NULL, extracted_sha256 TEXT NOT NULL,
      mime TEXT NOT NULL, text_chars INTEGER NOT NULL, truncated INTEGER NOT NULL,
      title TEXT NOT NULL, publisher_metadata TEXT NOT NULL,
      date_hint TEXT NOT NULL, date_basis TEXT NOT NULL, locator TEXT NOT NULL,
      review_basis TEXT NOT NULL, related_event TEXT NOT NULL,
      PRIMARY KEY(event,relation));
    CREATE INDEX IF NOT EXISTS intake_retrieval_url ON intake_retrievals(canonical_url);
    CREATE TABLE IF NOT EXISTS intake_claim_excerpts(
      event TEXT NOT NULL, relation TEXT NOT NULL, claim TEXT NOT NULL,
      excerpt TEXT NOT NULL, quote_sha256 TEXT NOT NULL,
      extraction_sha256 TEXT NOT NULL, extraction_offset INTEGER NOT NULL,
      retention_policy TEXT NOT NULL, attested_at TEXT NOT NULL,
      PRIMARY KEY(event,relation,claim,extraction_offset,quote_sha256));
    CREATE TABLE IF NOT EXISTS intake_retained_extractions(
      event TEXT NOT NULL, relation TEXT NOT NULL, extraction_sha256 TEXT NOT NULL,
      extraction TEXT NOT NULL, retention_policy TEXT NOT NULL, attested_at TEXT NOT NULL,
      PRIMARY KEY(event,relation));
    """)


def approved_rows(queue, ids=()):
    rows = list(queue.execute("SELECT id,rev,data FROM candidates ORDER BY id"))
    wanted = set(ids)
    if wanted and not wanted <= {x["id"] for x in rows}:
        raise ValueError("Unknown candidate ID")
    for record in rows:
        if wanted and record["id"] not in wanted:
            continue
        row = json.loads(record["data"])
        if row["status"] != "approved":
            if wanted:
                raise ValueError("Only approved candidates may be archived")
            continue
        if (record["id"] != row["id"] or record["rev"] != row["revision"]
                or row.get("publish") or row.get("alert") or row.get("matches")
                or row["source"].get("status") != "retrieved"):
            raise ValueError("Inconsistent approved candidate")
        history = queue.execute("SELECT data FROM history WHERE id=? AND rev=?",
                                (record["id"], record["rev"])).fetchone()
        if not history or json.loads(history["data"]) != row:
            raise ValueError("Approved revision not present in queue history")
        yield row


def retrievals(row):
    """Use only the final approved retrieval and separately fetched related sources."""
    a = row.get("agent") or {}
    f = row["fields"]
    yield ("primary", row["url"], row["source"], row["observed"],
           "queue_observed_before_retrieval", a.get("citationLocator", ""),
           "approved_primary_review", "")
    related = row.get("relatedEvidence", {})
    for relation, required, url, locator, linked in (
        ("response", bool(a and f.get("governmentResponse")), a.get("responseURL"),
         a.get("responseLocator", ""), ""),
        ("prior", bool(a.get("material")), (a.get("material") or {}).get("priorURL"),
         "", (row.get("lineage") or {}).get("prior", "")),
    ):
        if not required:
            continue
        src = related.get(relation, {})
        if (src.get("status") != "retrieved" or not url
                or validate(src.get("requested", "")) != validate(url)
                or relation == "prior" and not linked):
            raise ValueError("Required related retrieval inconsistently approved")
        yield (relation, url, src, src["observed"], "queue_observed_after_retrieval",
               locator, "approved_separate_" + relation + "_review", linked)


def evidence_metadata(event, relation, requested, src, observed, observation_basis,
                      locator, review_basis, linked):
    for url in (requested, src["final"]):
        validate(url)  # offline public URL syntax / credential gate, never DNS
    if not isinstance(src.get("text"), str) or not src["text"].strip():
        raise ValueError("Missing extracted source text")
    if not re.fullmatch(r"[0-9a-f]{64}", src["digest"]):
        raise ValueError("Missing or invalid original response digest")
    return dict(event=event, relation=relation, requested_url=requested,
                final_url=src["final"], canonical_url=ledger.canonical(src["final"]),
                observed_at=observed, observation_basis=observation_basis,
                wire_sha256=src["digest"], extracted_sha256=ledger.sha256(src["text"]),
                mime=src.get("mime", ""), text_chars=len(src["text"]),
                truncated=int(bool(src.get("truncated"))), title=src.get("title", ""),
                publisher_metadata=src.get("publisher", ""), date_hint=src.get("dateHint", ""),
                date_basis=src.get("dateSource", ""), locator=locator, review_basis=review_basis,
                related_event=linked)


def add_receipt(db, row):
    event = staged_event(row)
    a = row.get("agent") or {}
    # Fields are the final approved review, not agent suggestions or raw source.
    # A legacy manual row may contain a response text without a separate response
    # gate; retain an explicit caveat rather than crediting it as verified.
    review = dict(event=event, provenance={
        key: a.get(key, "") for key in ("producer", "legalRef", "citationLocator",
                                       "responseLocator", "actorName", "actorRole")},
        material=a.get("material"), lineage=row.get("lineage"),
        response_review="approved_separate_response_review" if a and
        row["fields"].get("governmentResponse") else
        "manual_text_no_separate_response_verification" if
        row["fields"].get("governmentResponse") else "not_applicable",
        reviewed=row["updated"], action_date_basis="reviewer_approved_action_date",
        status="approved_local_review_only", publish=False, alert=False)
    receipt = json.dumps(review, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    sha = ledger.sha256(receipt)
    old = db.execute("SELECT revision,receipt_sha256 FROM intake_review_receipts WHERE event=?",
                     (event["id"],)).fetchone()
    new = not old
    if old and (old[0] != row["revision"] or old[1] != sha):
        raise ValueError("Conflicting approved receipt; preserve original and investigate")
    if new:
        db.execute("INSERT INTO intake_review_receipts VALUES(?,?,?,?,?,?,?,?,?)",
                   (event["id"], row["id"], row["revision"], event["market"], event["date"],
                    row["updated"], sha, receipt, ledger.stamp()))
    retained = {}
    for rel, requested, src, observed, basis, locator, review_basis, linked in retrievals(row):
        meta = evidence_metadata(event["id"], rel, requested, src, observed, basis,
                                 locator, review_basis, linked)
        prior = db.execute("SELECT * FROM intake_retrievals WHERE event=? AND relation=?",
                           (event["id"], rel)).fetchone()
        if prior is not None and dict(prior) != meta:
            raise ValueError("Conflicting retrieved source version")
        if prior is None:
            db.execute("INSERT INTO intake_retrievals VALUES(" +
                       ",".join("?" for _ in meta) + ")", tuple(meta.values()))
        # The standard ledger's query sees reference-only entries. Actual
        # retrieval/version metadata lives in the bridge table; no implied
        # full source extraction or verified claim link in core ledger.
        for url in dict.fromkeys((requested, src["final"])):
            ledger.baseline_refs(db, {"items": [{"id": event["id"], "market": event["market"],
                "title": event["title"], "date": event["date"], "url": url}]})
        retained[(row["id"], rel)] = (meta, src["text"])
    return new, retained


def retention(db, manifest, retained):
    """Attested exact source snippets, or opt-in permitted queue extraction.

    Even an exact quote proves only what appeared in the extraction; the
    operator attests its relation to the stated claim. We do not infer it.
    """
    if not isinstance(manifest, list):
        raise ValueError("Manifest must be a list")
    for item in manifest:
        if not isinstance(item, dict) or set(item) - {"candidate", "relation", "policy", "retain_extraction", "claims"}:
            raise ValueError("Invalid retention manifest fields")
        key = (item["candidate"], item["relation"])
        if key not in retained or item["policy"] not in POLICIES:
            raise ValueError("Unknown approved retrieval or missing retention permission")
        meta, text = retained[key]
        if type(item.get("retain_extraction", False)) is not bool:
            raise ValueError("retain_extraction must be boolean")
        if item.get("retain_extraction"):
            old = db.execute("SELECT extraction_sha256,retention_policy FROM intake_retained_extractions "
                             "WHERE event=? AND relation=?", (meta["event"], key[1])).fetchone()
            if old and tuple(old) != (meta["extracted_sha256"], item["policy"]):
                raise ValueError("Conflicting extraction retention")
            db.execute("INSERT OR IGNORE INTO intake_retained_extractions VALUES(?,?,?,?,?,?)",
                       (meta["event"], key[1], meta["extracted_sha256"], text,
                        item["policy"], ledger.stamp()))
        claims = item.get("claims", [])
        if not isinstance(claims, list) or len(claims) > 30:
            raise ValueError("Supply up to 30 attested claims per retrieval")
        for claim in claims:
            if not isinstance(claim, dict) or set(claim) != {"claim", "quote"}:
                raise ValueError("Each claim must name an exact quote")
            name, quote = claim["claim"], claim["quote"]
            if not isinstance(name, str) or not 1 <= len(name) <= 120:
                raise ValueError("Invalid claim label")
            if not isinstance(quote, str) or not 1 <= len(quote) <= 240 or quote not in text:
                raise ValueError("Exact quote not found in retrieved extraction")
            offset = text.index(quote)
            db.execute("INSERT OR IGNORE INTO intake_claim_excerpts VALUES(?,?,?,?,?,?,?,?,?)",
                       (meta["event"], key[1], name, quote, ledger.sha256(quote),
                        meta["extracted_sha256"], offset, item["policy"], ledger.stamp()))


def sync(queue, db, *, ids=(), manifest=None):
    initialize(db)
    new = 0
    evidence = {}
    with db:
        for row in approved_rows(queue, ids):
            count, current = add_receipt(db, row)
            new += count
            evidence.update(current)
        retention(db, manifest if manifest is not None else [], evidence)
    return dict(new_receipts=new, approved_receipts=len({k[0] for k in evidence}),
                retrieved_versions=len(evidence), publish=False, alert=False)


def query(db, *, event=None, url=None, include_text=False):
    # No creation on query; caller must have initialized the bridge.
    if (event is None) == (url is None):
        raise ValueError("Specify exactly one event or URL")
    if url:
        validate(url)
        key = ledger.canonical(url)
        rows = db.execute("SELECT DISTINCT event FROM intake_retrievals "
                          "WHERE canonical_url=? OR requested_url=? OR final_url=?",
                          (key, url, url))
        events = [r[0] for r in rows]
        # References also index exact requested URLs, including redirect aliases.
        for r in db.execute("SELECT event FROM evidence_baseline_refs WHERE canonical_url=?", (key,)):
            if r[0] not in events:
                events.append(r[0])
    else:
        events = [event]
    out = []
    for event in sorted(set(events)):
        rec = db.execute("SELECT * FROM intake_review_receipts WHERE event=?", (event,)).fetchone()
        if rec is None:
            continue
        receipt = dict(rec)
        receipt["review"] = json.loads(receipt.pop("receipt_json"))
        versions = [dict(r) for r in db.execute("SELECT * FROM intake_retrievals WHERE event=? "
                                               "ORDER BY relation", (event,))]
        excerpts = [dict(r) for r in db.execute("SELECT * FROM intake_claim_excerpts WHERE event=?",
                                               (event,))]
        extractions = [dict(r) for r in db.execute("SELECT * FROM intake_retained_extractions "
                                                  "WHERE event=?", (event,))]
        if not include_text:
            for r in excerpts:
                r.pop("excerpt")
            for r in extractions:
                r.pop("extraction")
        out.append(dict(receipt=receipt, retrievals=versions, attested_excerpts=excerpts,
                        retained_extractions=extractions))
    return {"records": out, "private": True}


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--db", required=True, type=Path, help="Existing private evidence ledger")
    sub = p.add_subparsers(dest="command", required=True)
    s = sub.add_parser("sync")
    s.add_argument("--queue", type=Path, default=ROOT / ".private-intake")
    s.add_argument("--candidate", action="append", default=[])
    s.add_argument("--retention-manifest", type=Path)
    q = sub.add_parser("query")
    group = q.add_mutually_exclusive_group(required=True)
    group.add_argument("--event")
    group.add_argument("--url")
    q.add_argument("--include-text", action="store_true", help="Private terminal only")
    args = p.parse_args()
    path = private_db(args.db)
    if args.command == "sync":
        manifest = None
        if args.retention_manifest:
            manifest_file = secure(args.retention_manifest)
            if manifest_file.is_relative_to(ROOT) and not manifest_file.is_relative_to(ROOT / "out/private"):
                raise ValueError("Manifest must remain private")
            manifest = json.loads(manifest_file.read_text())
        with closing(open_queue(args.queue)) as queue, closing(archive.connect(path)) as db:
            print(json.dumps(sync(queue, db, ids=args.candidate, manifest=manifest)))
    else:
        with closing(sqlite3.connect(path.as_uri()+"?mode=ro", uri=True)) as db:
            db.row_factory = sqlite3.Row
            print(json.dumps(query(db, event=args.event, url=args.url,
                                   include_text=args.include_text), ensure_ascii=False, indent=2))


if __name__ == "__main__":
    try:
        main()
    except (ValueError, TypeError, KeyError, OSError, sqlite3.Error) as exc:
        # Never include retrieved bodies, URLs, private note or credentials in errors.
        print(json.dumps({"ok": False, "reason": str(exc) if type(exc) is ValueError else type(exc).__name__}),
              file=sys.stderr)
        sys.exit(1)
