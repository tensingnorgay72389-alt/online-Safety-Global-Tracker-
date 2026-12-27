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


def child(cases):
    """One request for each distinct URL; all related expectations use that body."""
    first = cases[0]
    url = first["urls"][0]
    result = {"url":url}
    content = ""
    dates = []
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
            if len(reader.pages)>PDF_PAGE_CAP:
                # Explicitly partial: no claim that the whole PDF was parsed.
                native=[reader.pages[i].extract_text() or "" for i in range(PDF_PAGE_CAP)]
                result["parser"]="partial_pdf_sample"
                result["sample_pages"]=PDF_PAGE_CAP
                content="\n".join(native)
                if any(len(x.strip())<20 for x in native):
                    # Bound OCR to the sampled pages; use the same language
                    # checks and parser as ordinary collection.
                    from pypdf import PdfWriter
                    writer=PdfWriter()
                    for i in range(PDF_PAGE_CAP):
                        writer.add_page(reader.pages[i])
                    buf=io.BytesIO()
                    writer.write(buf)
                    try:
                        content=pdf_text(buf.getvalue(),src.market)
                        result["sample_ocr_unresolved"]=content.count("[OCR unresolved]")
                    except ValueError:
                        result["sample_ocr_unresolved"]=sum(len(x.strip())<20 for x in native)
            else:
                rows=list(parse_page(final,data,mime,src,True,listing_title=first["title"]))
                content="\n".join(row[4] for row in rows if row[0]=="body")
                dates=[day(row[3]) for row in rows if row[0]=="body" and day(row[3])]
                result["parser"]="partial_ocr" if "[OCR unresolved]" in content else ("extracted" if content.strip() else "no_body")
        else:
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
    clean=norm(content)
    return [{**result,"id":c["id"],"market":c["market"],"channel":c["channel"],
             "text_characters":len(content), "extracted_dates":sorted(set(dates)),
             "cue_status":("not_evaluated" if not clean else
                 "not_specified" if not c.get("text_cues") else
                 "all_match" if all(norm(x) in clean for x in c["text_cues"]) else "not_all_match"),
             "publication_date_status":("not_comparable" if c.get("date_kind")!="published" or not c.get("event_date") else
                "match" if c["event_date"] in dates else "differs" if dates else "not_extracted")}
            for c in cases]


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
