"""Published Indonesian secondary and special education ministry news archive.

The source is department-level rather than a complete national ministry feed.
Only dated publisher cards and full original article bodies count.
"""
import re
from urllib.parse import urlsplit, urljoin, parse_qs
from bs4 import BeautifulSoup
from .id_bpsdm import stamp, PAT

BASE = "https://dikmendiksus.kemendikdasmen.go.id"
SEED = BASE + "/publikasi/berita"
DETAIL = re.compile(r"/read/berita/[a-z0-9-]+")

def parse(url, data, listing_published="", since=None):
    u = urlsplit(url)
    if u.scheme != "https" or u.hostname != "dikmendiksus.kemendikdasmen.go.id" or u.fragment:
        return None
    soup = BeautifulSoup(data, "html.parser")
    if DETAIL.fullmatch(u.path) and not u.query:
        h = soup.select_one("h1")
        body = soup.select_one("div.text-brand-black.leading-relaxed")
        if not h or not body:
            raise ValueError("index_layout_changed")
        # Article's own publication metadata is adjacent to the heading.
        dates = [m[0] for m in PAT.finditer(h.parent.get_text(" ", strip=True))]
        if len(set(dates)) != 1:
            raise ValueError("missing_publication_date")
        date = stamp(dates[0])
        if listing_published and date != listing_published:
            raise ValueError("publication_date_conflict")
        text = body.get_text("\n", strip=True)
        if len(text) < 150 or not body.select("p"):
            raise ValueError("empty_or_unparsed")
        return [("body", url, h.get_text(" ", strip=True), date, text)]
    q = parse_qs(u.query)
    if u.path != "/publikasi/berita" or (q and (set(q) != {"page"} or len(q["page"]) != 1 or not q["page"][0].isdigit())):
        return None
    if u.query and not q:
        return None
    items, seen = [], set()
    for h in soup.select("a[href] > h3"):
        a = h.parent
        target = urljoin(url, a["href"])
        p = urlsplit(target)
        if p.hostname != u.hostname or p.query or p.fragment or not DETAIL.fullmatch(p.path):
            continue
        if target in seen:
            continue
        seen.add(target)
        # Only the card's own date span, never neighboring sidebar entries.
        dates = [span.get_text(" ", strip=True) for span in a.parent.select("span") if PAT.fullmatch(span.get_text(" ", strip=True))]
        if len(set(dates)) != 1:
            raise ValueError("missing_publication_date")
        items.append(("doc", target, h.get_text(" ", strip=True), stamp(dates[0]), ""))
    if not items:
        raise ValueError("index_layout_changed")
    if not since or min(i[3] for i in items) >= since:
        next_page = int(q.get("page", ["1"])[0]) + 1
        for a in soup.select("a[href]"):
            target = urljoin(url, a["href"])
            p = urlsplit(target)
            if p.hostname == u.hostname and p.path == u.path and parse_qs(p.query) == {"page": [str(next_page)]}:
                items.append(("page", target, "", "", ""))
                break
    return items
