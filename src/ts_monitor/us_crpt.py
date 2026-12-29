"""GovInfo's public Congressional Reports feed and publisher-supplied MODS.

RSS pubDate is an ingest timestamp. Resolve the report title and issue date from
the MODS record, then use its advertised original rendition. No fabricated
document date, body, or bill enactment from the feed alone.
"""
from datetime import date
from email.utils import parsedate_to_datetime
import re
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET
from bs4 import BeautifulSoup

BASE = "https://www.govinfo.gov"
SEED = BASE + "/rss/crpt.xml"
PKG = r"CRPT-\d{1,3}(?:hrpt|srpt|erpt)\d+(?:-pt\d+)?"
MODS = re.compile(r"/metadata/pkg/(" + PKG + r")/mods\.xml")
REPORT = re.compile(r"/content/pkg/(" + PKG + r")/html/(" + PKG + r")\.htm")
NS = {"m": "http://www.loc.gov/mods/v3"}
def _xml(data):
    try: return ET.fromstring(data)
    except ET.ParseError: raise ValueError("index_layout_changed") from None

def rows(url, data, since=None, until=None, listing_title="", listing_published=""):
    p = urlsplit(url)
    if p.scheme != "https" or p.hostname != "www.govinfo.gov" or p.query or p.fragment:
        return None
    if url == SEED:
        chan = _xml(data).find("channel")
        if chan is None: raise ValueError("index_layout_changed")
        seen, result, dates = set(), [], []
        for item in chan.findall("item"):
            pkg = item.findtext("guid") or ""
            if not re.fullmatch(PKG, pkg) or pkg in seen: raise ValueError("index_layout_changed")
            seen.add(pkg)
            try: stamp = parsedate_to_datetime(item.findtext("pubDate")).date().isoformat()
            except (ValueError, TypeError): raise ValueError("missing_publication_date") from None
            dates.append(stamp)
            mod = BASE + "/metadata/pkg/" + pkg + "/mods.xml"
            links = BeautifulSoup(item.findtext("description") or "", "html.parser")
            if not links.find("a", href=mod): raise ValueError("index_layout_changed")
            result.append(("metadata", mod, pkg + " | GovInfo ingest date", stamp, ""))
            if (not since or stamp >= since) and (not until or stamp <= until):
                result.append(("doc", mod, pkg + " | GovInfo ingest date", stamp, ""))
        if not dates or (len(dates) >= 100 and since and min(dates) >= since):
            result.append(("scope_gap", url, "GovInfo report feed does not establish complete window coverage", until or "", ""))
        return result
    m = MODS.fullmatch(p.path)
    if m:
        root = _xml(data)
        pkg = m[1]
        if root.findtext("m:recordInfo/m:recordIdentifier", namespaces=NS) != pkg:
            raise ValueError("index_layout_changed")
        title = root.findtext("m:titleInfo/m:title", namespaces=NS)
        stamp = root.findtext("m:originInfo/m:dateIssued", namespaces=NS)
        try: stamp = date.fromisoformat(stamp).isoformat()
        except (ValueError, TypeError): raise ValueError("missing_publication_date") from None
        links = [a.text for a in root.findall("m:location/m:url", NS) if a.get("displayLabel") == "HTML rendition"]
        if not title or len(links) != 1 or links[0] != BASE + "/content/pkg/" + pkg + "/html/" + pkg + ".htm":
            raise ValueError("index_layout_changed")
        return [("metadata", url, title + " | official issue date", stamp, ""),
                ("doc", links[0], title, stamp, "")]
    m = REPORT.fullmatch(p.path)
    if m and m[1] == m[2]:
        if not listing_title or not listing_published: raise ValueError("missing_publication_date")
        soup = BeautifulSoup(data, "html.parser")
        pre = soup.find("pre")
        if not pre: raise ValueError("index_layout_changed")
        body = pre.get_text("\n", strip=True)
        if len(body) < 150 or "Government Publishing Office" not in body[:500]:
            raise ValueError("empty_or_unparsed")
        return [("body", url, listing_title, listing_published, body)]
    return None
