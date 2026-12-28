"""Private, append-only acquisition provenance and claim links.

Extracted source text lives in archive.documents, never in this module's public
exports. Old records have no invented retrieval time or wire hash.
"""
from datetime import datetime, timezone
import argparse
import hashlib
import json
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit, unquote_plus
from uuid import uuid4

SECRET_KEYS = {"key", "api_key", "apikey", "token", "access_token", "auth", "signature",
               "password", "secret", "session", "sessionid"}
TRACKING = {"fbclid", "gclid", "msclkid"}

def stamp():
    return datetime.now(timezone.utc).isoformat()

def sha256(data):
    return hashlib.sha256(data if isinstance(data, bytes) else data.encode("utf-8")).hexdigest()

def _clean_url(url, *, canonicalize):
    """Retain document IDs and exact query order, never retain credentials."""
    try:
        u = urlsplit(url or "")
    except ValueError:
        return ""
    if u.scheme.lower() not in {"http", "https"} or not u.hostname:
        return ""
    host = u.hostname.lower()
    if ":" in host:
        host = "[" + host + "]"
    try:
        port = u.port
    except ValueError:
        return ""
    if port and (u.scheme.lower(), port) not in {("https",443),("http",80)}:
        host += ":" + str(port)
    queries = []
    for segment in u.query.split("&"):
        key = unquote_plus(segment.partition("=")[0]).lower()
        if segment and key not in SECRET_KEYS and (not canonicalize or (key not in TRACKING and not key.startswith("utm_"))):
            queries.append(segment)
    return urlunsplit((u.scheme.lower(), host, u.path or "/", "&".join(queries), "" if canonicalize else u.fragment))

def canonical(url):
    """Conservative URL key; tracking parameters and fragments are not identity."""
    return _clean_url(url,canonicalize=True)

def safe_url(url):
    return _clean_url(url,canonicalize=False)

def init(db):
    db.executescript("""
    CREATE TABLE IF NOT EXISTS evidence_attempts(
      id TEXT PRIMARY KEY, sweep TEXT, source TEXT, requested_url TEXT,
      request_key TEXT, final_url TEXT, final_key TEXT, started_at TEXT,
      finished_at TEXT, status TEXT, error TEXT, mime TEXT,
      response_sha256 TEXT, response_bytes INTEGER, kind TEXT);
    CREATE INDEX IF NOT EXISTS evidence_attempt_source ON evidence_attempts(source,started_at);
    CREATE INDEX IF NOT EXISTS evidence_attempt_url ON evidence_attempts(request_key,started_at);
    CREATE INDEX IF NOT EXISTS evidence_attempt_final ON evidence_attempts(final_key,started_at);
    CREATE TABLE IF NOT EXISTS evidence_observations(
      id TEXT PRIMARY KEY, document TEXT, source TEXT, attempt TEXT,
      canonical_url TEXT, publisher TEXT, publication_raw TEXT,
      retrieved_at TEXT, extracted_sha256 TEXT, extraction_status TEXT,
      source_quality TEXT, text_policy TEXT);
    CREATE INDEX IF NOT EXISTS evidence_observation_doc ON evidence_observations(document);
    CREATE INDEX IF NOT EXISTS evidence_observation_url ON evidence_observations(canonical_url);
    CREATE TABLE IF NOT EXISTS evidence_claim_links(
      event TEXT, claim TEXT, document TEXT, passage TEXT, position INTEGER,
      quote_sha256 TEXT, relation TEXT, recorded_at TEXT,
      PRIMARY KEY(event,claim,document,passage,position,relation));
    CREATE INDEX IF NOT EXISTS evidence_claim_doc ON evidence_claim_links(document);
    CREATE TABLE IF NOT EXISTS evidence_baseline_refs(
      event TEXT, market TEXT, title TEXT, event_date TEXT, reference_url TEXT,
      canonical_url TEXT, source_quality TEXT, recorded_at TEXT,
      PRIMARY KEY(event,reference_url));
    CREATE INDEX IF NOT EXISTS evidence_baseline_url ON evidence_baseline_refs(canonical_url);
    """)

def start_attempt(db, source, url, kind, sweep=None):
    key = uuid4().hex
    clean = canonical(url)
    db.execute("""INSERT INTO evidence_attempts(id,sweep,source,requested_url,request_key,
       started_at,status,kind) VALUES(?,?,?,?,?,?,'started',?)""",
       (key,sweep,source.id,safe_url(url),clean,stamp(),kind))
    return key

def finish_attempt(db, key, status, *, url="", mime="", data=None, error=""):
    clean = canonical(url)
    digest = sha256(data) if data is not None else None
    size = len(data if isinstance(data,bytes) else data.encode("utf-8")) if data is not None else None
    # Metadata-only publisher adapters carry a transport-computed wire digest
    # and discard the original body. The sanitized envelope is not the wire.
    from .public_endpoints import WireEnvelope
    if isinstance(data, WireEnvelope):
        digest,size=data.wire_sha256,data.wire_bytes
    db.execute("""UPDATE evidence_attempts SET final_url=?,final_key=?,finished_at=?,
       status=?,error=?,mime=?,response_sha256=?,response_bytes=? WHERE id=?""",
       (safe_url(url),clean,stamp(),status,error,mime,digest,size,key))

def observe(db, source, document, url, published, content, *, attempt=None,
            extraction_status="extracted_text", quality=None, text_policy=None, retrieved_at=None):
    source_quality = quality or ("secondary_discovery" if source.kind=="news" else
                                 "official_route_unverified_completeness")
    policy = text_policy or ("discovery_excerpt_only" if source.kind=="news" else
                             "public_source_extraction")
    db.execute("""INSERT INTO evidence_observations VALUES(?,?,?,?,?,?,?,?,?,?,?,?)""",
       (uuid4().hex,document,source.id,attempt,canonical(url),source.institution,
        published,retrieved_at or stamp(),sha256(content),extraction_status,source_quality,policy))

def link_event(db, event, item, quote, *, relation="supports", claim="summary"):
    """Link an exact passage and character offset, without copying quote text."""
    found=0
    for row in db.execute("""SELECT d.id,e.position,p.content FROM documents d
        JOIN evidence e ON d.id=e.document JOIN passages p ON p.id=e.passage
        WHERE p.id=? AND d.url=? AND d.published=? AND d.title=?""",
        (item["id"],item["url"],item["published"],item["title"])):
        offset=row[2].find(quote)
        if offset < 0:
            continue
        db.execute("""INSERT OR IGNORE INTO evidence_claim_links VALUES(?,?,?,?,?,?,?,?)""",
            (event,claim,row[0],item["id"],row[1]+offset,sha256(quote),relation,stamp()))
        found+=1
    if not found:
        raise ValueError("Exact event evidence document and quotation not found")

def baseline_refs(db, payload):
    """Import only public IDs and references. A URL is not retrieved evidence."""
    count=0
    for section in ("profiles","items"):
        for row in payload.get(section,[]):
            event=row.get("id")
            if not event: continue
            urls=list(row.get("citations") or [])+list(row.get("sources") or [])
            if row.get("url"): urls.append(row["url"])
            for url in dict.fromkeys(urls):
                key=canonical(url)
                if not key: continue
                cursor=db.execute("""INSERT INTO evidence_baseline_refs VALUES(?,?,?,?,?,?,?,?)
                     ON CONFLICT(event,reference_url) DO UPDATE SET event_date=excluded.event_date
                     WHERE evidence_baseline_refs.event_date='' AND excluded.event_date<>''""",
                    (event,row.get("market",""),row.get("title",""),row.get("date",""),
                     safe_url(url),key,
                     "reference_only_no_retrieval_claim",stamp()))
                count+=cursor.rowcount
    return count

def retrieve(db, *, event=None, url=None, document=None, include_text=False):
    """Query by event, canonical source URL or exact document version."""
    if sum(x is not None for x in (event,url,document)) != 1:
        raise ValueError("Choose one event, url or document")
    refs=[]; claims=[]; docs=set(); keys=set()
    if event is not None:
        refs=[dict(r) for r in db.execute("SELECT * FROM evidence_baseline_refs WHERE event=?",(event,))]
        claims=[dict(r) for r in db.execute("SELECT * FROM evidence_claim_links WHERE event=?",(event,))]
        docs.update(r["document"] for r in claims)
        keys.update(r["canonical_url"] for r in refs)
    elif url is not None:
        keys.add(canonical(url))
    else:
        docs.add(document)
    for key in keys:
        docs.update(r[0] for r in db.execute("SELECT DISTINCT document FROM evidence_observations WHERE canonical_url=?",(key,)))
    # Legacy documents predate this ledger. Match exact URLs, never fabricate
    # a historical fetch time or infer a claim from a baseline URL.
    if keys:
        for row in db.execute("SELECT id,url FROM documents"):
            if canonical(row[1]) in keys:
                docs.add(row[0])
    versions=[]
    observations=[]
    for doc in sorted(docs):
        row=db.execute("SELECT * FROM documents WHERE id=?",(doc,)).fetchone()
        if not row: continue
        v=dict(row)
        body=v.pop("content")
        v["extracted_sha256"]=sha256(body)
        if include_text: v["content"]=body
        v["canonical_url"]=canonical(v["url"])
        keys.add(v["canonical_url"])
        obs=[dict(r) for r in db.execute("SELECT * FROM evidence_observations WHERE document=? ORDER BY retrieved_at",(doc,))]
        v["provenance_status"]="observed" if obs else "legacy_no_fetch_ledger"
        versions.append(v); observations.extend(obs)
    attempts={}
    for key in keys:
        for r in db.execute("SELECT * FROM evidence_attempts WHERE request_key=? OR final_key=? ORDER BY started_at",(key,key)):
            attempts[r["id"]]=dict(r)
    for o in observations:
        if o["attempt"]:
            r=db.execute("SELECT * FROM evidence_attempts WHERE id=?",(o["attempt"],)).fetchone()
            if r: attempts[r["id"]]=dict(r)
    checks=[dict(r) for r in db.execute("SELECT * FROM date_checks") if canonical(r["url"]) in keys]
    candidates=[dict(r) for r in db.execute("SELECT * FROM source_candidates") if canonical(r["url"]) in keys]
    return {"references":refs,"claim_links":claims,"documents":versions,
            "observations":observations,"attempts":sorted(attempts.values(),key=lambda x:x["started_at"]),
            "date_checks":checks,"discovery_candidates":candidates}

def import_documents(db, manifest_path):
    """Import operator-provided public official or permission-confirmed text.

    No URLs are fetched. This is an attested local import, not proof that
    the online source was independently retrieved by this software.
    """
    from datetime import date
    from .archive import save
    from .evidence_sources import Source
    manifest_path=Path(manifest_path).resolve()
    manifest=json.loads(manifest_path.read_text())
    records=manifest.get("documents")
    if not isinstance(records,list):
        raise ValueError("Manifest must contain a documents list")
    count=0
    for row in records:
        policy=row["text_policy"]
        if policy not in {"public_official_permitted","rights_confirmed"}:
            raise ValueError("Explicit permission to retain source text is required")
        url=row["url"]
        key=canonical(url)
        if not key or urlsplit(url).username or urlsplit(url).password:
            raise ValueError("Public document URL required")
        published=date.fromisoformat(row["published"]).isoformat()
        retrieved=datetime.fromisoformat(row["retrieved_at"].replace("Z","+00:00"))
        if retrieved.tzinfo is None:
            raise ValueError("Retrieval timestamp must include a timezone")
        if retrieved > datetime.now(timezone.utc) or published > retrieved.date().isoformat():
            raise ValueError("Inconsistent dates supplied")
        path=(manifest_path.parent / row["text_file"]).resolve()
        if not path.is_relative_to(manifest_path.parent) or not path.is_file():
            raise ValueError("Text file must be in the private manifest directory")
        if path.stat().st_size > 20_000_000:
            raise ValueError("Extracted text exceeds 20 MB import limit")
        text=path.read_text(encoding="utf-8")
        if not text.strip():
            raise ValueError("No extracted text supplied")
        source=Source(row["market"].lower(),"manual_evidence",row["publisher"],key)
        db.execute("INSERT OR IGNORE INTO sources(id,details,status) VALUES(?,?,?)",
                   (source.id,json.dumps(vars(source)),"Operator-supplied evidence"))
        doc=save(db,source,key,row["title"],published,text,raw_published=row.get("publication_raw",published),
                 extraction_status="operator_supplied_text", quality="operator_attested_origin",
                 text_policy=policy, retrieved_at=retrieved.astimezone(timezone.utc).isoformat())
        for claim in row.get("claims",[]):
            quote=claim["quote"]
            if not quote or len(quote)>240 or quote not in text:
                raise ValueError("Each claim needs an exact quotation of at most 240 characters")
            matches=[r for r in db.execute("""SELECT e.passage,e.position,p.content FROM evidence e
                      JOIN passages p ON p.id=e.passage WHERE e.document=?""",(doc,)) if quote in r[2]]
            if not matches:
                raise ValueError("Claim spans passage boundary; supply a shorter exact locator")
            relation=claim.get("relation","supports")
            if relation not in {"supports","contradicts","context","government_response","uncertain"}:
                raise ValueError("Invalid evidence relation")
            for passage,position,content in matches:
                db.execute("INSERT OR IGNORE INTO evidence_claim_links VALUES(?,?,?,?,?,?,?,?)",
                           (claim["event"],claim.get("claim","summary"),doc,passage,position+content.find(quote),
                            sha256(quote),relation,stamp()))
        count+=1
    return count


def main(argv=None):
    parser=argparse.ArgumentParser(description="Private archive provenance tools, no network access")
    parser.add_argument("--db",type=Path,default=Path("out/private/evidence.db"))
    sub=parser.add_subparsers(dest="cmd",required=True)
    sub.add_parser("init")
    sub.add_parser("checkpoint")
    load=sub.add_parser("import-text")
    load.add_argument("--manifest",type=Path,required=True)
    baseline=sub.add_parser("baseline")
    baseline.add_argument("--file",type=Path,required=True)
    q=sub.add_parser("query")
    group=q.add_mutually_exclusive_group(required=True)
    group.add_argument("--event"); group.add_argument("--url"); group.add_argument("--document")
    q.add_argument("--include-text",action="store_true",help="Sensitive output: local private terminal only")
    args=parser.parse_args(argv)
    from .archive import connect
    from .paths import repo_root
    root=repo_root().resolve()
    dest=args.db.resolve()
    if dest.is_relative_to(root) and not dest.is_relative_to(root/"out/private"):
        parser.error("Private archive must be under out/private or outside the repository")
    if not dest.is_file() and args.cmd!="init":
        parser.error("Restore or initialize the private evidence database before querying or baseline import")
    if args.cmd=="checkpoint":
        from . import weekly
        if dest != weekly.DB.resolve():
            parser.error("Checkpoint uses the standard weekly private archive path")
        weekly.pack()
        print(json.dumps({"status":"encrypted checkpoint saved"}))
        return
    with connect(dest) as db:
        if args.cmd=="init":
            print(json.dumps({"status":"initialized"}))
        elif args.cmd=="import-text":
            manifest=args.manifest.resolve()
            if manifest.is_relative_to(root) and not manifest.is_relative_to(root/"out/private"):
                parser.error("Evidence text manifest must be in a private directory")
            print(json.dumps({"imported_versions":import_documents(db,manifest)}))
        elif args.cmd=="baseline":
            print(json.dumps({"new_reference_rows":baseline_refs(db,json.loads(args.file.read_text()))}))
        else:
            print(json.dumps(retrieve(db,event=args.event,url=args.url,document=args.document,
                                      include_text=args.include_text),ensure_ascii=False,indent=2))

if __name__=="__main__":
    main()
