"""Opt-in, bounded read-only probes of independent public known-positive URLs.

Uses the collector transport and parser. This validates direct retrieval,
not index discovery, classification, complete PDF OCR, or weekly recall.
Never writes source content, credentials, or raw documents. No paid providers.
"""
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
import argparse
import io
import json
import re
from pathlib import Path
import subprocess
import sys
import time
from urllib.parse import urlsplit

from .evidence_sources import Source
from .official_records import fetch, parse_page, day, pdf_text
from .recall_benchmark import norm, url_key
from .paths import repo_root

ROOT = repo_root()
PDF_PAGE_CAP = 25
KIND = {"parliament_question":"questions", "government_response":"questions",
        "parliament_bill":"legislation","parliament_bill_status":"legislation",
        "regulator_rule":"regulator", "regulator_code":"regulator",
        "regulator_guidance":"regulator", "regulator_report":"regulator"}


def page_anchor(url):
    """Only literal PDF page anchors; ignore ordinary web fragments."""
    match = re.fullmatch(r"page=([0-9]{1,9})", urlsplit(url).fragment, re.I)
    return int(match[1]) if match else None


def pdf_subset(reader, indices):
    from pypdf import PdfWriter
    writer = PdfWriter()
    for i in indices:
        writer.add_page(reader.pages[i])
    buf = io.BytesIO()
    writer.write(buf)
    return buf.getvalue()


def anchored_samples(reader, cases, market):
    """Bound distinct pages, evaluate each named page independently.

    A corrupted native text layer can appear long and readable. Forced OCR is
    opt-in per anchor, with failure retained and no native fallback counted.
    """
    anchors = sorted({page_anchor(c["urls"][0]) for c in cases
                      if page_anchor(c["urls"][0]) is not None})
    chosen = [n for n in anchors if 1 <= n <= len(reader.pages)][:PDF_PAGE_CAP]
    force = {page_anchor(c["urls"][0]) for c in cases if c.get("anchor_ocr")}
    index = {}
    for n in chosen:
        native = reader.pages[n-1].extract_text() or ""
        body = native
        mode = "native"
        if n in force or len(native.strip()) < 20:
            try:
                body = pdf_text(pdf_subset(reader, [n-1]), market, force_ocr=n in force)
                mode = "ocr_unresolved" if "[OCR unresolved]" in body else "ocr"
                if mode == "ocr_unresolved":
                    body = ""
            except (ValueError, OSError):
                body, mode = "", "ocr_unresolved"
        index[n] = (body, mode)
    rows = {}
    for c in cases:
        n = page_anchor(c["urls"][0])
        if n is None:
            continue
        body, mode = index.get(n, ("", "out_of_range" if not 1 <= n <= len(reader.pages) else "sample_cap"))
        rows[c["id"]] = (body, {"parser":"partial_pdf_anchor" if body.strip() else "anchor_unresolved",
                               "anchor_page":n, "anchor_extraction":mode,
                               "sample_pages":len(chosen), "sample_page_numbers":chosen})
    return rows, chosen


def child(cases):
    """One request for each distinct URL; all related expectations use that body."""
    first = cases[0]
    url = first["urls"][0]
    result = {"url":url}
    content = ""
    dates = []
    anchored = {}
    try:
        final, data, mime = fetch(url)
        result.update(transport="retrieved", mime=mime, bytes=len(data),
                      redirected=url_key(final)!=url_key(url))
        src = Source(first["market"].lower(), KIND.get(first["channel"], first["channel"]),
                     "Known-positive probe", url)
        if data.startswith(b"%PDF") or mime=="application/pdf":
            from pypdf import PdfReader
            reader=PdfReader(io.BytesIO(data))
            result["pdf_pages"]=len(reader.pages)
            anchored, chosen = anchored_samples(reader, cases, src.market)
            unanchored = any(page_anchor(c["urls"][0]) is None for c in cases)
            if anchored and not unanchored:
                # Only the cited pages were needed; never claim the rest read.
                result["parser"] = "partial_pdf_anchor"
            elif anchored or len(reader.pages)>PDF_PAGE_CAP:
                # Explicitly partial: no claim that the whole PDF was parsed.
                indices = [i for i in range(len(reader.pages)) if i+1 not in chosen][:PDF_PAGE_CAP-len(chosen)]
                native=[reader.pages[i].extract_text() or "" for i in indices]
                result["parser"]="partial_pdf_sample"
                result["sample_pages"]=len(indices)
                content="\n".join(native)
                if any(len(x.strip())<20 for x in native):
                    # Bound OCR to the sampled pages; use the same language
                    # checks and parser as ordinary collection.
                    try:
                        content=pdf_text(pdf_subset(reader, indices),src.market)
                        result["sample_ocr_unresolved"]=content.count("[OCR unresolved]")
                    except ValueError:
                        result["sample_ocr_unresolved"]=sum(len(x.strip())<20 for x in native)
            else:
                rows=list(parse_page(final,data,mime,src,True,listing_title=first["title"]))
                content="\n".join(row[4] for row in rows if row[0]=="body")
                dates=[day(row[3]) for row in rows if row[0]=="body" and day(row[3])]
                result["parser"]="partial_ocr" if "[OCR unresolved]" in content else ("extracted" if content.strip() else "no_body")
        else:
            anchored = {c["id"]: ("", {"parser":"anchor_unresolved",
                         "anchor_page":page_anchor(c["urls"][0]), "anchor_extraction":"not_pdf"})
                        for c in cases if page_anchor(c["urls"][0]) is not None}
            if len(anchored) != len(cases):
                rows=list(parse_page(final,data,mime,src,True,listing_title=first["title"]))
                content="\n".join(row[4] for row in rows if row[0]=="body")
                dates=[day(row[3]) for row in rows if row[0]=="body" and day(row[3])]
                result["parser"]="extracted" if content.strip() else "no_body"
    except Exception as exc:
        if "transport" not in result:
            code=getattr(exc,"code",None)
            reason=getattr(exc,"reason",None)
            result["transport"]=f"HTTP {code}" if code else (type(reason).__name__ if reason else type(exc).__name__)
        else:
            result["parser"]=type(exc).__name__
            if isinstance(exc,ValueError) and str(exc) in {"interstitial","unreadable_page","unsupported_api","javascript_required","empty_or_unparsed","index_layout_changed","large_file"}:
                result["parser"]=str(exc)
    rows = []
    for c in cases:
        body, details = anchored.get(c["id"], (content, {}))
        row_dates = [] if c["id"] in anchored else dates
        clean = norm(body)
        rows.append({**result, **details, "url":c["urls"][0], "id":c["id"],"market":c["market"],"channel":c["channel"],
             "text_characters":len(body), "extracted_dates":sorted(set(row_dates)),
             "cue_status":("not_evaluated" if not clean else
                 "not_specified" if not c.get("text_cues") else
                 "all_match" if all(norm(x) in clean for x in c["text_cues"]) else "not_all_match"),
             "publication_date_status":("not_comparable" if c.get("date_kind")!="published" or not c.get("event_date") else
                "match" if c["event_date"] in row_dates else "differs" if row_dates else "not_extracted")})
    return rows


def run(manifest, *, workers=4, timeout=50):
    # Strictly explicit HTTPS source anchors. Group by hostname so no parallel
    # requests to one site. Same URL fetched once for Q and A expectations.
    hosts=defaultdict(lambda:defaultdict(list))
    for case in manifest["cases"]:
        url=case["urls"][0]
        p=urlsplit(url)
        if p.scheme!="https" or not p.hostname or p.username or p.password:
            raise ValueError("probe requires public HTTPS URL")
        hosts[p.hostname.removeprefix("www.")][url_key(url)].append(case)
    def bucket(groups):
        out=[]
        for cases in groups.values():
            try:
                proc=subprocess.run([sys.executable,"-m","ts_monitor.benchmark_probe","--child"],
                    input=json.dumps(cases,ensure_ascii=False),text=True,capture_output=True,timeout=timeout,check=True)
                out+=json.loads(proc.stdout)
            except subprocess.TimeoutExpired:
                out += [{"id":c["id"],"market":c["market"],"channel":c["channel"],"url":c["urls"][0],
                         "transport":"timeout","cue_status":"not_evaluated","publication_date_status":"not_evaluated"} for c in cases]
            except (subprocess.SubprocessError,ValueError,json.JSONDecodeError):
                out += [{"id":c["id"],"market":c["market"],"channel":c["channel"],"url":c["urls"][0],
                         "transport":"worker_failed","cue_status":"not_evaluated","publication_date_status":"not_evaluated"} for c in cases]
            time.sleep(1)
        return out
    with ThreadPoolExecutor(max_workers=max(1,min(workers,6))) as pool:
        rows=[r for batch in pool.map(bucket,hosts.values()) for r in batch]
    return {"checked_at":datetime.now(timezone.utc).isoformat(),
        "mode":"Direct public benchmark retrieval with collector transport/parser; no index-discovery or live weekly sweep",
        "unique_anchor_urls":sum(len(g) for g in hosts.values()),
        "cases":len(rows),"transport":dict(Counter(r["transport"] for r in rows)),
        "parser":dict(Counter(r.get("parser","not_evaluated") for r in rows)),
        "cue_status":dict(Counter(r["cue_status"] for r in rows)),
        "publication_dates":dict(Counter(r["publication_date_status"] for r in rows)),
        "results":rows}


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--execute",action="store_true",help="Explicitly execute public HTTPS probes")
    parser.add_argument("--child",action="store_true",help=argparse.SUPPRESS)
    parser.add_argument("--manifest",type=Path,default=ROOT/"config/known_positive_benchmarks.json")
    parser.add_argument("--market",action="append")
    parser.add_argument("--limit",type=int,default=45)
    parser.add_argument("--workers",type=int,default=4)
    parser.add_argument("--timeout",type=int,default=50)
    args=parser.parse_args()
    if args.child:
        print(json.dumps(child(json.load(sys.stdin)),ensure_ascii=False))
        return
    if not args.execute:
        parser.error("Use --execute to authorise bounded read-only public probing.")
    m=json.loads(args.manifest.read_text())
    if args.market:
        allowed={x.upper() for x in args.market};m["cases"]=[c for c in m["cases"] if c["market"] in allowed]
    m["cases"]=m["cases"][:max(0,min(args.limit,100))]
    print(json.dumps(run(m,workers=args.workers,timeout=max(10,min(args.timeout,90))),ensure_ascii=False,indent=2))


if __name__=="__main__":
    main()
