"""JDIH legislative formation catalogue, separate from the legal-product index.

Only initial public catalogues have been independently verified. The visible
year is metadata, not a date; Livewire pagination is not an ordinary link.
Do not invent query pages or automate undocumented endpoint calls. Keep the
source scope unresolved even if its first page contains no current-looking item.
"""
import re
from urllib.parse import urljoin, urlsplit
from bs4 import BeautifulSoup

BASE = "https://jdih.komdigi.go.id"
PARTICIPATION = BASE + "/dokumen-pembentukan-puu/kategori/partisipasi-publik"
DRAFT = BASE + "/dokumen-pembentukan-puu/kategori/rancangan-puu"
SEEDS = {PARTICIPATION, DRAFT}


def parse(source, url, data, since=None):
    if source not in SEEDS:
        return None
    if url != source:
        raise ValueError("public_endpoint_unverified")
    soup = BeautifulSoup(data, "html.parser")
    text = soup.get_text(" ", strip=True)
    total = re.search(r"Menampilkan\s+1\s*-\s*(\d+)\s+dari\s+(\d+)\s+dokumen", text)
    if not total:
        raise ValueError("index_layout_changed")
    rows = []
    seen = set()
    for tr in soup.select("table tbody tr"):
        cells = tr.find_all("td", recursive=False)
        if len(cells) != 5:
            continue
        a = cells[-1].select_one("a[href]")
        if not a:
            continue
        link = urljoin(url, a["href"])
        u = urlsplit(link)
        if not (u.scheme == "https" and u.netloc == "jdih.komdigi.go.id" and not u.query and not u.fragment
                and re.fullmatch(r"/(?:index[.]php/)?dokumen-pembentukan-puu/detail/\d+", u.path)):
            raise ValueError("index_layout_changed")
        title = cells[1].get_text(" ", strip=True)
        year = cells[2].get_text(" ", strip=True)
        if not title or not re.fullmatch(r"20\d{2}", year) or link in seen:
            raise ValueError("index_layout_changed")
        seen.add(link)
        rows.append(("metadata", link, title + " [catalogue year " + year + "; publication date unverified]", "", ""))
    if len(rows) != int(total[1]) or not rows or int(total[2]) < len(rows):
        raise ValueError("index_layout_changed")
    # Even if all visible titles are present, publication dates are missing
    # and a legislative formation catalogue is not the blocked newsroom.
    rows.append(("scope_gap", url + "#formation-catalogue",
                 f"JDIH formation catalogue: {len(rows)} of {total[2]} listed records; exact dates absent and remaining public pagination/body coverage unverified", since or "", ""))
    return rows
