"""Weekly collection on Actions, local Codex review and validated dashboard export."""
import argparse
import json
import os
import re
import sqlite3
import tempfile
import zlib
from collections import Counter
from datetime import date, datetime, timedelta
from pathlib import Path

from cryptography.fernet import Fernet

from .archive import DB, TODAY, RUN_AT, collect, connect, publication, save
from . import evidence_ledger as ledger
from .evidence_sources import ROOT, Source, identity, registry
from .gnews import fetch_gnews
from .game_policy import classify as game_topics
from .weekly_markets import MARKETS, WEEKLY_LOOKBACK_DAYS
from .sweep_report import report as source_sweep_report
from .collection_gate import evaluate as evaluate_collection

PRIVATE = DB.parent
PUBLIC = ROOT / "dashboard/data"
BUNDLE = PRIVATE / "weekly.enc"
FEED = PUBLIC / "weekly.json"
QUEUE = PUBLIC / "review_queue.json"
ROLES = {"Minister", "Government official", "Legislator", "Regulator", "Institution",
         "Head of government", "Witness", "Unknown"}
EVENTS = {"Debate", "Question", "Statement", "Legislation", "Consultation", "Guidance",
          "Enforcement", "Research", "Emerging policy", "Appointment", "Deadline"}
PRIORITY = re.compile(
    r"online safety|child.{0,30}(online|platform)|age.assur|age.verif|social media|chatbot|deepfake|"
    r"artificial intelligence|\bAI\b|cyberbull|online harm|consultation|enforcement|"
    r"सामाजिक सञ्जाल|सामाजिक संजाल|सामाजिक नेटवर्क|बालबालिका|अनलाइन सुरक्षा|डिजिटल सुरक्षा|साइबर सुरक्षा|डिपफेक|कृत्रिम बुद्धिमत्ता|आर्टिफिसियल ईन्टेलिजेन्स|कृत्रिम बौद्धिकता|एआई|आमसञ्चार विधेयक|डिजिटल प्लेटफर्म|मिडिया काउन्सिल|"
    r"สื่อสังคมออนไลน์|ความปลอดภัยออนไลน์|ยืนยันอายุ|รับฟังความคิดเห็น|"
    r"人工知能|生成AI|青少年|인공지능|청소년|kecerdasan|anak|keselamatan dalam talian|"
    r"trí tuệ nhân tạo|trẻ em|बुद्धिमत्ता|बच्चों|intelig[eê]ncia artificial|menores|redes sociais|"
    r"\bECA Digital\b|Marco Civil da Internet|aferi[cç][aã]o (?:de idade|et[aá]ria)|prote[cç][aã]o (?:de|das) crian[cç]as|seguran[cç]a digital|ambiente digital seguro|companheiros? de IA|dever de preven[cç][aã]o|relat[oó]rios? de transpar[eê]ncia|redes sociales|intelligence artificielle|الذكاء الاصطناعي|الأطفال|حماية الطفل|المنصات الرقمية|التحقق من (?:العمر|أعمار)|بيئات اجتماعية غير معروفة|السلامة الرقمية|شبكات التواصل الاجتماعي|ปัญญาประดิษฐ์|เด็ก|"
    r"sosyal (?:medya|ağ)|dijital (?:platform|güvenlik|içerik)|çevrim\s*içi güvenlik|çocuk.{0,30}(?:internet|dijital|çevrim\s*içi|sosyal ağ)|yaş (?:doğrula|teyit|güvencesi|sınır)|yapay zek[âa]|sohbet robotu|derin sahte|dijital oyun|video oyun|oyun platform|\b5651\b|siber güvenlik başkanlığı|"
    r"مصنوعی ذہانت|កុមារ|បញ្ញាសិប្បនិម្មិត|ເດັກ|ປັນຍາປະດິດ", re.I)


KR_ONLINE_PRIORITY = re.compile(r"사회관계망서비스|소셜미디어|개인맞춤형\s*(?:정보)?추천|청소년.{0,35}(?:온라인|플랫폼|알고리즘)|마약류.{0,35}(?:정보|게시물)|국내대리인.{0,45}시정")

def write(path, value):
    temp = path.with_suffix(".tmp")
    temp.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n")
    temp.replace(path)


def cipher():
    key = os.getenv("TRACKER_ARCHIVE_KEY") or (PRIVATE / "archive.key").read_bytes()
    return Fernet(key)


def pack():
    """Atomically encrypt a consistent SQLite snapshot, retaining the prior one on failure."""
    PRIVATE.mkdir(parents=True, exist_ok=True, mode=0o700)
    with tempfile.NamedTemporaryFile(dir=PRIVATE, prefix="snapshot-", suffix=".db") as tmp:
        with sqlite3.connect(DB) as source, sqlite3.connect(tmp.name) as target:
            source.backup(target)
            if target.execute("PRAGMA quick_check").fetchone()[0] != "ok":
                raise RuntimeError("Evidence snapshot integrity check failed")
        with tempfile.NamedTemporaryFile(dir=PRIVATE, prefix="weekly-", suffix=".enc", delete=False) as encrypted:
            temp = Path(encrypted.name)
            try:
                encrypted.write(cipher().encrypt(zlib.compress(Path(tmp.name).read_bytes())))
                encrypted.flush()
                os.fsync(encrypted.fileno())
                temp.replace(BUNDLE)
            finally:
                temp.unlink(missing_ok=True)


def unpack():
    data = zlib.decompress(cipher().decrypt(BUNDLE.read_bytes()))
    PRIVATE.mkdir(parents=True, exist_ok=True, mode=0o700)
    with tempfile.NamedTemporaryFile(dir=PRIVATE, prefix="restore-", suffix=".db", delete=False) as stream:
        temp = Path(stream.name)
        try:
            stream.write(data)
            stream.flush()
            os.fsync(stream.fileno())
            with sqlite3.connect(temp) as restored:
                if restored.execute("PRAGMA quick_check").fetchone()[0] != "ok":
                    raise RuntimeError("Evidence checkpoint integrity check failed")
            temp.replace(DB)
        finally:
            temp.unlink(missing_ok=True)


def news(db):
    markets = json.loads((ROOT / "data/official_sources.json").read_text())["sources"]
    names = {r["market_id"]:r["market_name"] for r in markets if r["market_id"] in MARKETS}
    names.update(np="Nepal|Nepalese|Nepali", th="Thailand|Thai", gb="UK|Britain|United Kingdom", us="US|USA|United States", eu="EU|European Union",
                 kr="Korea", ae="UAE|United Arab Emirates", vn="Vietnam|Viet Nam", tr="Turkey|Türkiye|Turkiye|Turkish")
    since = RUN_AT - timedelta(days=WEEKLY_LOOKBACK_DAYS)
    fmt = "%Y-%m-%dT%H:%M:%SZ"
    for item in fetch_gnews(since=since.strftime(fmt), until=RUN_AT.strftime(fmt)):
        stamp, state = publication(item.get("publishedAt"), RUN_AT)
        if state != "current":
            continue
        content = item["title"] + "\n" + item["description"]
        for market, name in names.items():
            local = {"np":"नेपाल","th":"ประเทศไทย"}.get(market)
            if (local and local in content) or (name and re.search(r"\b(?:" + name + r")\b", content, 0 if market == "us" else re.I)):
                source = Source(market,"news",item["source"]["name"],item["url"])
                db.execute("INSERT OR IGNORE INTO sources(id,details,status) VALUES(?,?,'Secondary lead')",
                           (source.id, json.dumps(vars(source))))
                save(db, source, source.url, item["title"], stamp, content,
                     quality="secondary_discovery", text_policy="discovery_excerpt_only")
    db.commit()


def crawl():
    if BUNDLE.exists():
        unpack()
    elif json.loads(FEED.read_text()).get("archive"):
        raise RuntimeError("Previous encrypted evidence missing. Restore before continuing.")
    cipher()
    sources = registry()
    db = connect()
    seed = ROOT / "dashboard/src/explore/reviewedHistory.json"
    if seed.is_file():
        with db:
            ledger.baseline_refs(db, json.loads(seed.read_text()))
    media = ROOT / "dashboard/src/explore/mediaSpectrumEvidence.json"
    if media.is_file():
        with db:
            ledger.baseline_refs(db, {"items": json.loads(media.read_text())})
    news(db)
    db.close()
    try:
        sweep = collect(sources)
    finally:
        pack()
    db = connect()
    health = source_sweep_report(db, sweep, expected_sources=sources)
    db.close()
    metrics = health["totals"]
    count = metrics.get("routes_with_documents", 0)
    print(f"{count}/{len(sources)} sources returned records in this invocation")
    print("Source sweep coverage:", json.dumps(metrics, sort_keys=True))
    print("Source counts are not certification.")
    print_collection_gate(health["release_gate"])
    if not count and not health["release_gate"]["local_export_ready"]:
        raise RuntimeError("No official records retrieved; absence of developments is unverified")


def print_collection_gate(gate):
    """Only aggregate diagnostics belong in workflow logs; private route IDs
    and review material remain in the encrypted archive / offline report."""
    print("Collection release gate:", json.dumps(dict(
        status=gate["status"], issues=gate["issues"],
        unresolved_routes=len({r["source"] for r in gate["route_issues"]}),
        regression_routes=len(gate["regressions"]),
        baseline={k:v for k,v in (gate["baseline"] or {}).items() if k != "sweep"},
        zero_signal_claim_allowed=False,
        automatic_publication_allowed=False, automatic_alert_allowed=False),
        sort_keys=True))
    if not gate["local_export_ready"]:
        print("Partial or unverified collection: retain archive, repair/review gaps; "
              "independently verified positive developments remain eligible for manual review.")


def export_preflight(db, decisions, *, allow_partial_review=False, expected_sources=None):
    """Explicit local-export guard. Never authorizes a public push or alert.

    A partial acquisition can still yield genuinely verified developments.
    An operator may explicitly export reviewed positives, but not uncertain
    dispositions or a zero-positive 'nothing happened' update. Earlier
    archived/reviewed records are retained by export.
    """
    gate = evaluate_collection(db, expected_sources=expected_sources)
    if gate["local_export_ready"]:
        return gate
    if not allow_partial_review:
        raise RuntimeError("Collection quality gate holds local export; inspect the private "
                           "sweep report. Use explicit --allow-partial-review only for verified positives.")
    if not any(d.get("disposition") == "relevant" and d.get("events") for d in decisions):
        raise RuntimeError("Partial collection does not support a zero-positive export")
    if any(d.get("disposition") == "uncertain" for d in decisions):
        raise RuntimeError("Keep uncertain decisions private during partial-review export")
    return gate


def public_collection_quality(gate):
    """Bounded aggregate status only; no private source, evidence or log data."""
    return dict(status=("route acquisition observed; recall unverified" if gate["local_export_ready"]
                       else "partial collection; manually reviewed positive developments only"),
                cutoff=gate["cutoff"], certification="not established",
                unresolved_routes=len({r["source"] for r in gate["route_issues"]}),
                regression_routes=len(gate["regressions"]),
                collection_complete=False, zero_signal_claim_allowed=False)

def _review_priority(market, title, content):
    title, content = title or "", content or ""
    priority = 2 * bool(PRIORITY.search(title)) + bool(PRIORITY.search(content))
    if (market == "kr" and KR_ONLINE_PRIORITY.search(title+" "+content)) or game_topics(title + " " + content, official_action=True):
        return 3
    return priority


def pending(db, reviewed, *, cutoff=None):
    """Keep the full review backlog, but surface the acquisition window first.

    Choose a reproducible source when multiple documents contain the same
    passage. A recent, primary-origin record takes precedence over a secondary
    discovery lead in the same window. Older copies remain linked privately.
    Use the actual sweep cutoff, not the day a reviewer later opens the archive.
    """
    if cutoff is None:
        latest = db.execute("SELECT cutoff FROM sweeps ORDER BY started DESC,id DESC LIMIT 1").fetchone()
        cutoff = datetime.fromisoformat(latest[0]) if latest else RUN_AT
    start = (cutoff - timedelta(days=WEEKLY_LOOKBACK_DAYS)).date().isoformat()
    through = cutoff.date().isoformat()
    db.create_function("review_priority", 3, _review_priority, deterministic=True)
    rows = db.execute("""WITH ranked AS (
        SELECT e.passage,d.market,d.url,d.published,d.observed,d.title,s.details,e.position,
          (d.published>=? AND d.published<=?) AS in_window,
          ROW_NUMBER() OVER (PARTITION BY e.passage ORDER BY
            (d.published>=? AND d.published<=?) DESC,
            (COALESCE(s.status,'')<>'Secondary lead') DESC,
            d.published DESC, d.url, s.id, e.position, d.id) AS rownum
        FROM evidence e JOIN documents d ON e.document=d.id
        JOIN origins o ON o.document=d.id JOIN sources s ON s.id=o.source
      ) SELECT p.id,r.market,p.content,r.url,r.published,r.observed,r.title,r.details,r.position,
          r.in_window,review_priority(r.market,r.title,p.content) AS priority
        FROM ranked r JOIN passages p ON p.id=r.passage WHERE r.rownum=1
        ORDER BY r.in_window DESC,priority DESC,r.published DESC,p.id""",
        (start,through,start,through))
    for row in rows:
        if row["id"] in reviewed:
            continue
        item = dict(row)
        details = json.loads(item.pop("details"))
        item.update(kind=details["kind"], institution=details["institution"],
                    intake_window="current" if item.pop("in_window") else "backlog")
        yield item


def prepare(db):
    reviewed = set(json.loads(FEED.read_text())["reviewed"])
    # Preserve a local copy of the source material behind the initial reviewed sample.
    if (PRIVATE / "sample.db").exists():
        sample = connect(PRIVATE / "sample.db")
        for row in sample.execute("SELECT * FROM sources"):
            db.execute("INSERT OR IGNORE INTO sources VALUES (?,?,?,?,?,?,?)",tuple(row))
        for table, fields in (("documents",8),("origins",2),("passages",7),("evidence",3)):
            placeholders = ",".join("?" for _ in range(fields))
            db.executemany(f"INSERT OR IGNORE INTO {table} VALUES ({placeholders})",
                           sample.execute(f"SELECT * FROM {table}"))
        db.commit()
        sample.close()
    counts = Counter()
    window_counts = Counter()
    work = PRIVATE / "pending.jsonl"
    with work.open("w") as out:
        for item in pending(db, reviewed):
            counts[item["market"]] += 1
            window_counts[item["intake_window"]] += 1
            out.write(json.dumps(item, ensure_ascii=False) + "\n")
    print(sum(counts.values()), "pending", dict(counts), "by review window", dict(window_counts))


def validate(item, event):
    if event["role"] not in ROLES or event["event"] not in EVENTS:
        raise ValueError("Unknown role or event")
    if not event["quote"].strip() or event["quote"] not in item["content"] or len(event["quote"]) > 240:
        raise ValueError("Supply a short exact quote from the passage")
    if not event["summary"].strip() or not event["topic"].strip():
        raise ValueError("Missing topic or summary")
    if event.get("deadline"):
        date.fromisoformat(event["deadline"])
    if not item["url"].startswith(("https://","http://")):
        raise ValueError("Invalid evidence URL")
    if event.get("actor") and event["role"] == "Institution":
        raise ValueError("Use an individual role for named speakers")


def export(db, decisions, *, collection_gate=None):
    feed = json.loads(FEED.read_text())
    queue = json.loads(QUEUE.read_text())
    events = {r["id"]:r for r in feed["events"]}
    initial_event_count = len(events)
    reviewed = set(feed["reviewed"])
    requested = {r["id"]:r for r in decisions}
    if len(requested) != len(decisions):
        raise ValueError("Duplicate passage decisions")
    remaining = 0
    for item in pending(db, reviewed):
        pid = item["id"]
        if pid not in requested:
            remaining += 1
            continue
        decision = requested.pop(pid)
        disposition = decision["disposition"]
        if disposition not in {"relevant","negative","uncertain"} or (
                bool(decision["events"]) != (disposition != "negative")):
            raise ValueError("Invalid disposition")
        for event in decision["events"]:
            validate(item, event)
            eid = identity(item["market"], item["url"], event["event"], event.get("actor"), event["quote"])
            ledger.link_event(db, eid, item, event["quote"],
                              relation="supports" if disposition=="relevant" else "uncertain")
            if eid in events:
                continue
            record = {k:event.get(k,"") for k in ("actor","office","role","event","topic","stage",
                                                   "deadline","quote","summary","venue","instrument")}
            record.update({k:item[k] for k in ("market","url","published","observed","title","institution","kind")})
            record.update(id=eid, passage=pid, disposition=disposition,
                          urgent=event.get("urgent") is True, reviewed_at=TODAY)
            if record["actor"]:
                record["person_id"] = identity(item["market"],record["actor"].casefold().strip())
            events[eid] = record
            if disposition == "uncertain":
                queue["review"].append(dict(title=item["title"],url=item["url"],source=item["institution"],
                    market_id=item["market"], published_at=item["published"], snippet=event["quote"],
                    summary=event["summary"], actor_name=record["actor"], actor_class=event["role"],
                    office=record["office"], action_type=event["event"], urgent=record["urgent"],
                    destination="review", is_signal=True, evidence_id=eid, needs_match=False,
                    auto_applied=False, written_to_register=False))
        reviewed.add(pid)
    if requested:
        raise ValueError("Unknown or already reviewed passage")
    if collection_gate is not None and not collection_gate["local_export_ready"] and len(events) == initial_event_count:
        raise RuntimeError("Partial-review export has no distinct verified positive development")
    status = {r["id"]:dict(r) for r in db.execute("SELECT * FROM sources")}
    coverage = []
    examples = {(r["market"], r["url"]):r for r in feed.get("coverage",[])}
    for s in registry():
        row = status.get(s.id, {})
        before = examples.get((s.market,s.url),{})
        latest = db.execute("""SELECT published,url FROM documents JOIN origins ON documents.id=origins.document
                             WHERE source=? AND published<>'' AND published<=? ORDER BY published DESC LIMIT 1""",
                             (s.id,TODAY)).fetchone()
        coverage.append(dict(**vars(s),latest=latest[0] if latest else before.get("latest",""),
                             example=latest[1] if latest else before.get("example",""),
                             records=before.get("records",0), **{k:row.get(k) for k in
                             ("checked","complete","status","documents","failures")}))
    queue["urgent_count"] = sum(bool(r.get("urgent")) for r in queue["review"] + queue["signals"])
    feed.update(archive=BUNDLE.exists() or feed.get("archive",False), as_of=TODAY, pending=remaining,
                reviewed=sorted(reviewed), coverage=coverage,
                events=sorted(events.values(),key=lambda r:r["published"] or r["observed"],reverse=True))
    if collection_gate is not None:
        feed["collection_quality"] = public_collection_quality(collection_gate)
    write(QUEUE, queue)
    write(FEED, feed)
    print(len(reviewed), "reviewed,", len(events), "events,", remaining, "pending")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("command", choices=["crawl","prepare","export"])
    parser.add_argument("--allow-partial-review", action="store_true",
                        help="Explicit local export of independently verified positive developments only")
    args = parser.parse_args()
    if args.allow_partial_review and args.command != "export":
        parser.error("--allow-partial-review is only for export")
    if args.command == "crawl":
        crawl()
    elif args.command == "prepare":
        unpack()
        with connect() as db:
            print_collection_gate(evaluate_collection(db, expected_sources=registry()))
            prepare(db)
    else:
        decisions = json.loads((PRIVATE / "decisions.json").read_text())
        with connect() as db:
            gate = export_preflight(db, decisions, allow_partial_review=args.allow_partial_review,
                                    expected_sources=registry())
            print_collection_gate(gate)
            export(db, decisions, collection_gate=gate)
        pack()


if __name__ == "__main__":
    main()
