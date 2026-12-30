"""Native Malay written-answer compilations: archive labels, not answer dates.

Only advertised PDF links on the two official catalogues are admitted. The
published compilation is a session-wide document, not a dated individual
reply. Preserve original native text and explicit completeness gaps.
"""
from datetime import date
import hashlib
import io
import re
import ssl
import subprocess
import sys
from urllib.error import URLError
from urllib.parse import quote, unquote, urlsplit
from urllib.request import Request, urlopen

from bs4 import BeautifulSoup
from pypdf import PdfReader

from . import request_budget

ROOT = "https://www.parlimen.gov.my"
SOURCES = {
    ROOT + "/jawapan-bukan-lisan-dr.html?lang=bm&uweb=dr": "DR",
    ROOT + "/jawapan-bukan-lisan-dn.html?lang=bm&uweb=dn": "DN",
}
MAX_PDF = 48_000_000
MAX_HTML = 2_000_000
UA = "OnlineSafetyPolicyMonitor/1.0 (weekly research)"
MONTHS = {x: i for i, x in enumerate("januari februari mac april mei jun julai ogos september oktober november disember".split(), 1)}
DATE = r"(\d{1,2})\s+(" + "|".join(MONTHS) + r")\s+(20\d{2})"


def stamp(groups):
    d, m, y = groups
    return date(int(y), MONTHS[m.lower()], int(d)).isoformat()


def bundle_chamber(url):
    p = urlsplit(url)
    if p.scheme != "https" or p.netloc != "www.parlimen.gov.my" or p.query or p.fragment:
        return None
    name = unquote(p.path)
    if re.fullmatch(r"/files/jindex/pdf/JBDR\d{16}\.pdf", name, re.I):
        return "DR"
    if re.fullmatch(r"/files/jindex/pdf/BKLDN-\d{8}(?:-NOT COMPLETE)?\.pdf", name, re.I):
        return "DN"
    return None


def _system_curl(url, cap):
    # macOS' signed system curl uses the system trust store. No insecure flags,
    # alternate hosts, redirect following, custom CA or credential handling.
    timeout = request_budget.timeout(45)
    result = subprocess.run(
        ["/usr/bin/curl", "-q", "--fail", "--silent", "--show-error", "--proto", "=https",
         "--max-time", str(timeout), "--max-filesize", str(cap),
         "--user-agent", UA, url],
        capture_output=True, timeout=timeout + 1, check=True,
    )
    return result.stdout


def special_fetch(url):
    chamber = SOURCES.get(url)
    pdf = bundle_chamber(url)
    if not chamber and not pdf:
        return None
    cap = MAX_PDF if pdf else MAX_HTML
    # Encode only spaces supplied in the exact official advertised filename.
    wire = quote(url, safe=":/?&=%.-")
    try:
        with urlopen(Request(wire, headers={"User-Agent": UA}), timeout=request_budget.timeout(45)) as resp:
            if resp.geturl() != wire:
                raise ValueError("index_layout_changed")
            data = resp.read(cap + 1)
    except URLError as exc:
        if sys.platform != "darwin" or not isinstance(exc.reason, ssl.SSLCertVerificationError):
            raise
        data = _system_curl(wire, cap)
    if not data or len(data) > cap:
        raise ValueError("large_file" if data else "empty_or_unparsed")
    if pdf and not data.startswith(b"%PDF"):
        raise ValueError("index_layout_changed")
    if not pdf and data.startswith(b"%PDF"):
        raise ValueError("index_layout_changed")
    return url, data, "application/pdf" if pdf else "text/html"


def listing(url, data, since, until):
    chamber = SOURCES[url]
    soup = BeautifulSoup(data, "html.parser")
    found = []
    for a in soup.select("a[href]"):
        href = a["href"]
        match = re.fullmatch(r"javascript:loadResult\('(/files/jindex/pdf/[^']+\.pdf)','([^']+\.pdf)'\);?", href, re.I)
        if not match:
            continue
        path, filename = match.groups()
        link = ROOT + quote(path, safe="/")
        if bundle_chamber(link) != chamber or filename != path.rsplit("/", 1)[1]:
            continue
        m = re.fullmatch(DATE, a.get_text(" ", strip=True), re.I)
        if not m:
            raise ValueError("index_layout_changed")
        end = stamp(m.groups())
        label = f"Malaysia {chamber} written-answer compilation | catalogue session-end label {end} (not publication date)"
        if "NOT COMPLETE" in filename.upper():
            label += " | publisher explicitly NOT COMPLETE"
        # Never set the document date to the date on the archive listing.
        found.append(("doc", link, label, "", ""))
    if not found or len({r[1] for r in found}) != len(found):
        raise ValueError("index_layout_changed")
    found.append(("scope_gap", url + "#date-and-archive-scope",
                  "Current advertised session compilation only; individual answer/publication dates and earlier sessions not established. Archive filters did not expose earlier bundles in probe.", since or until or "", ""))
    return found


def pdf_body(url, data, listing_title, since, until):
    chamber = bundle_chamber(url)
    if not data.startswith(b"%PDF") or len(data) > MAX_PDF:
        raise ValueError("index_layout_changed")
    reader = PdfReader(io.BytesIO(data))
    if not reader.pages or len(reader.pages) > 4000:
        raise ValueError("index_layout_changed")
    cover = reader.pages[0].extract_text() or ""
    # Cover itself gives the session bounds and numbered question range.
    bounds = re.search(r"(\d{1,2})\s+(" + "|".join(MONTHS) + r")\s+HINGGA\s+"+DATE, cover, re.I)
    nums = re.search(r"SOALAN\s+NO\.?\s*(\d+)\s+HINGGA\s+(\d+)", cover, re.I)
    if not bounds or not nums:
        raise ValueError("index_layout_changed")
    d,m,d2,m2,y = bounds.groups()
    start, end = stamp((d,m,y)),stamp((d2,m2,y))
    lo,hi=map(int,nums.groups())
    if start>end or not 1<=lo<=hi<=2500:
        raise ValueError("index_layout_changed")
    listed=re.search(r"catalogue session-end label (20\d{2}-\d{2}-\d{2})", listing_title)
    if not listed or listed[1]!=end:
        raise ValueError("publication_date_conflict")
    pages=[]; seen=set(); empty=0; last=0
    for n,p in enumerate(reader.pages,1):
        body=p.extract_text() or ""
        if not body.strip(): empty+=1
        if n>1:
            # Preserve native headers as observed, do not manufacture missing questions.
            for num in re.findall(r"NO\s+SOALAN\s*:\s*(\d+)",body,re.I):
                num=int(num)
                if lo<=num<=hi: seen.add(num)
            if chamber=="DR" and "PEMBERITAHUAN PERTANYAAN DEWAN RAKYAT" in body.upper(): last+=1
            if chamber=="DN" and "DEWAN NEGARA" in body.upper() and "PERTANYAAN" in body.upper(): last+=1
        pages.append(f"[page {n}]\n"+body)
    if not seen or not last or len(seen)<(hi-lo+1)*.5:
        raise ValueError("unreadable_page")
    missing=sorted(set(range(lo,hi+1))-seen)
    incomplete="NOT COMPLETE" in unquote(url).upper()
    title=(f"Malaysia {chamber} written-answer compilation | session {start} to {end} | "
           f"question-number range {lo}–{hi} | detected {len(seen)} headers | "
           f"publisher {'NOT COMPLETE' if incomplete else 'no completeness claim'}")
    header=(f"[Session bounds, not answer/publication dates: {start} to {end}; "
            f"publisher cover question range {lo}–{hi}; {len(reader.pages)} PDF pages; "
            f"native text headers detected {len(seen)}; missing header IDs {missing}; "
            f"{empty} pages without native text; incomplete flag {incomplete}; "
            f"wire SHA256 {hashlib.sha256(data).hexdigest()}. No individual answer date inferred.]")
    return [("body",url,title,"",header+"\n"+"\n".join(pages)),
            ("scope_gap",url+"#session-completeness",
             "Session compilation is undated at individual-answer level; missing/native-image pages and any unposted answers require verification; "+("publisher explicitly NOT COMPLETE" if incomplete else "completeness unverified"),since or until or "", "")]


def response(url,data,source,detail,listing_title,since,until):
    if source.url not in SOURCES:
        return None
    if url==source.url and not detail:
        return listing(url,data,since,until)
    if detail and bundle_chamber(url)==SOURCES[source.url]:
        return pdf_body(url,data,listing_title,since,until)
    raise ValueError("index_layout_changed")

