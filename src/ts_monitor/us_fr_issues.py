"""Official GovInfo Federal Register issue RSS and original merged XML.

The publisher's RSS timestamp is ingestion, not publication. A date in the
issue identifier is corroborated by the original printed XML issue date.
Each substantive granule is identified by its own Federal Register document
number; the actual source bytes are the original issue XML, never a search
snippet. The canonical individual HTML pattern was checked against GovInfo
MODS links; retain the XML request receipt as the extraction provenance.
"""
from datetime import date, datetime
import re
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET
from bs4 import BeautifulSoup

BASE = "https://www.govinfo.gov"
SEED = BASE + "/rss/fr.xml"
PKG = r"FR-(\d{4}-\d{2}-\d{2})"
ISSUE = re.compile(r"/content/pkg/(" + PKG + r")/xml/(" + PKG + r")\.xml")
NUMBER = re.compile(r"\bFR Doc\.\s+(\d{4}-\d{4,6})\b")
CLASSES = {"RULE": "Rule", "PRORULE": "Proposed rule", "NOTICE": "Notice",
           "PRESDOC": "Presidential document"}
def xml(data):
    if re.search(br'<!\s*(?:DOCTYPE|ENTITY)\b', data[:65536], re.I):
        raise ValueError("unexpected_xml_declaration")
    try: return ET.fromstring(data)
    except ET.ParseError: raise ValueError("index_layout_changed") from None
def issue_stamp(value):
    try: return date.fromisoformat(value).isoformat()
    except (ValueError, TypeError): raise ValueError("missing_publication_date") from None
def issue_url(pkg): return BASE + f"/content/pkg/{pkg}/xml/{pkg}.xml"
def text_of(node): return " ".join(" ".join(node.itertext()).split())
def rows(url, data, since=None, until=None, listing_published=""):
    u = urlsplit(url)
    if u.scheme != "https" or u.hostname != "www.govinfo.gov" or u.query or u.fragment:
        return None
    if url == SEED:
        channel = xml(data).find("channel")
        if channel is None: raise ValueError("index_layout_changed")
        result, seen, dates = [], set(), []
        for item in channel.findall("item"):
            identifier = item.findtext("guid") or ""
            m = re.fullmatch(PKG, identifier)
            if not m or identifier in seen: raise ValueError("index_layout_changed")
            seen.add(identifier)
            stamp = issue_stamp(m[1]); dates.append(stamp)
            link = issue_url(identifier)
            links = BeautifulSoup(item.findtext("description") or "", "html.parser")
            if not links.find("a", href=link):
                actual = item.findtext("link") or ""
                expected = BASE + "/app/details/" + identifier
                if actual != expected: raise ValueError("index_layout_changed")
                result.append(("metadata",actual,identifier+" | issue has no advertised XML",stamp,""))
                if (not since or stamp >= since) and (not until or stamp <= until):
                    result.append(("scope_gap",actual,"Issue has no advertised original XML",stamp,""))
                continue
            title = "Federal Register issue " + identifier + " | date pending original check"
            result.append(("metadata",link,title,stamp,""))
            if (not since or stamp >= since) and (not until or stamp <= until):
                result.append(("doc",link,title,stamp,""))
        if not dates: raise ValueError("index_layout_changed")
        if since and min(dates) >= since:
            result.append(("scope_gap",url,"RSS date range alone cannot certify earlier issues",until or since,""))
        return result
    m = ISSUE.fullmatch(u.path)
    if not m or m[1] != m[3]: return None
    stamp = issue_stamp(m[2])
    if listing_published and stamp != listing_published: raise ValueError("publication_date_conflict")
    root = xml(data)
    if root.tag != "FEDREG": raise ValueError("index_layout_changed")
    try: header_dates = {datetime.strptime((d.text or "").strip(), "%A, %B %d, %Y").date().isoformat() for d in root.findall("DATE")}
    except ValueError: raise ValueError("missing_publication_date") from None
    if header_dates != {stamp}: raise ValueError("publication_date_conflict")
    result, seen = [], set()
    for node in root.iter():
        if node.tag not in CLASSES: continue
        matches = [NUMBER.search(text_of(n)) for n in node.iter("FRDOC")]
        nums = [x[1] for x in matches if x]
        pre = node.find("PREAMB")
        subject = pre.find("SUBJECT") if pre is not None else None
        if len(nums) != 1 or len(matches) != 1 or subject is None or not text_of(subject):
            result.append(("scope_gap",url,"Merged issue granule could not be attributed",stamp,""));continue
        number = nums[0]
        if number in seen: raise ValueError("index_layout_changed")
        seen.add(number)
        label = CLASSES[node.tag]
        agency = pre.find("AGENCY")
        sub = pre.find("SUBAGY")
        issuer = " / ".join(text_of(a) for a in (agency,sub) if a is not None)
        title = f"{label}: {text_of(subject)}"
        body = "\n".join(" ".join(line.split()) for line in "".join(node.itertext()).splitlines() if line.strip())
        if len(body) < 100: raise ValueError("empty_or_unparsed")
        canonical = BASE + f"/content/pkg/{m[1]}/html/{number}.htm"
        prefix = f"Federal Register | {label} | FR Doc. {number} | Published {stamp}\n{issuer}\n"
        result.append(("body",canonical,title,stamp,prefix+body))
    # Unexpected publication classes or a layout change require a visible gap.
    known = {"VOL","NO","DATE","UNITNAME","CNTNTS","RULES","PRORULES","NOTICES","PRESDOCS","NEWPART"}
    if any(n.tag not in known for n in root):
        result.append(("scope_gap",url,"Unrecognized Federal Register issue section",stamp,""))
    if not seen: raise ValueError("index_layout_changed")
    return result
