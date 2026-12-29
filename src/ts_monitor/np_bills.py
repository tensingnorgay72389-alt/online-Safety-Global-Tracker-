"""Nepal Digital Parliament public bill directory and document links.

Registration dates are not publication dates of later versions. Current stage,
amendment notices and their linked files stay distinct; undated notices are
retained as evidence leads without generating a new dated legal development.
"""
import re
from urllib.parse import urlsplit
from bs4 import BeautifulSoup

ROOT = "https://digital.parliament.gov.np"
SEED = ROOT + "/bills"
UUID = r"[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}"
DIGITS = str.maketrans("०१२३४५६७८९", "0123456789")


def bill_id(url):
    u = urlsplit(url)
    m = re.fullmatch(r"/bills/(" + UUID + r")", u.path)
    return m[1] if u.scheme == "https" and u.hostname == "digital.parliament.gov.np" and not u.query and not u.fragment and m else None


def attachment(url):
    u = urlsplit(url)
    match = re.fullmatch(r"/storage/bills/(" + UUID + r")/([a-z][a-z0-9_]{1,80})/([A-Za-z0-9_-]{10,120}\.pdf)", u.path)
    return match.groups() if u.scheme == "https" and u.hostname == "digitalsystem.parliament.gov.np" and not u.query and not u.fragment and match else None


def local_date(text):
    from .official_records import ministry_date
    # Publisher consistently uses year, month, day followed by native गते.
    m = re.fullmatch(r"(\d{4})\s+(\S+)\s+(\d{1,2})\s+गते", text.translate(DIGITS).strip())
    return ministry_date(f"{m[3]} {m[2]} {m[1]}") if m else ""


def field(soup, label):
    for dt in soup.select("dt"):
        if dt.get_text(" ", strip=True) == label:
            dd = dt.find_next_sibling("dd")
            if dd:
                return dd.get_text(" ", strip=True)
    return ""


def index(data):
    soup = BeautifulSoup(data, "html.parser")
    cards = soup.select("a.bills-demo-card[href]")
    if not cards:
        raise ValueError("index_layout_changed")
    rows, seen = [], set()
    for card in cards:
        url = card["href"]
        title = card.select_one(".bills-demo-card-title")
        raw = field(card, "दर्ता मिति")
        if not bill_id(url) or not title or not raw or url in seen:
            raise ValueError("index_layout_changed")
        seen.add(url)
        title = title.get_text(" ", strip=True)
        stamp = local_date(raw)
        # Always recheck bill detail, including older registrations: a later
        # amendment or stage may appear there. Do not assign that new version
        # the old registration date.
        rows.append(("metadata", url + "#registration", title + " | registered " + raw, stamp, ""))
        rows.append(("doc", url, title, "", ""))
    # A published index alone is not a complete chamber or full-text census.
    rows.append(("scope_gap", SEED, "Bill directory is a current catalogue; completeness of historical and amendment publications is not independently certified", "", ""))
    return rows


def detail(url, data):
    bid = bill_id(url)
    if not bid:
        return None
    soup = BeautifulSoup(data, "html.parser")
    title = soup.select_one("h1")
    raw = field(soup, "दर्ता मिति")
    status = soup.select_one(".bills-demo-aside-stage-title")
    if not title or not raw or not status:
        raise ValueError("index_layout_changed")
    title = title.get_text(" ", strip=True)
    stamp = local_date(raw)
    stage = status.get_text(" ", strip=True)
    rows = [("metadata", url + "#registration", title + " | registered " + raw, stamp, ""),
            ("metadata", url + "#current-stage", title + " | current catalogue stage: " + stage, "", "")]
    if not stamp:
        rows.append(("undated", url + "#registration", title, "", ""))
    for i, step in enumerate(soup.select("#bill-journey .bills-demo-step"), 1):
        name = step.select_one(".bills-demo-step-title")
        when = step.select_one(".bills-demo-step-date")
        if name and when:
            # Month/day alone cannot establish year, particularly for older bills.
            name = name.get_text(" ", strip=True)
            raw_when = when.get_text(" ", strip=True)
            rows.append(("metadata", url + "#bill-journey-" + str(i), title + " | " + name + " | native stage date " + raw_when, "", ""))
    seen = set()
    for a in soup.select(".bills-demo-aside-docs-list a.bills-demo-aside-doc[href]"):
        link = a["href"]
        parsed = attachment(link)
        name = a.select_one(".bills-demo-aside-doc-title")
        if not parsed or parsed[0] != bid or not name:
            raise ValueError("index_layout_changed")
        if link in seen:
            continue
        seen.add(link)
        caption = title + " | " + name.get_text(" ", strip=True)
        if parsed[1] == "bill_registration" and stamp:
            rows.append(("doc", link, caption + " | registration text", stamp, ""))
        else:
            # Retrieve exact original file even if dated publication is unknown.
            # Its evidence hash is retained; the unknown date is never promoted
            # to a current event. A later human review can establish timing.
            rows.append(("doc", link, caption + " | version date unverified", "", ""))
    if not seen:
        rows.append(("scope_gap", url, title + " | original document unavailable in catalogue", "", ""))
    rows.append(("scope_gap", url + "#bill-journey", "Stage dates without years and amendment publication dates require independent verification", "", ""))
    return rows


def pdf(url, data, listed, title, extract):
    if not attachment(url) or not data.startswith(b"%PDF"):
        raise ValueError("index_layout_changed")
    if not title:
        raise ValueError("index_layout_changed")
    kind = attachment(url)[1]
    if kind != "bill_registration" or not listed:
        return [("metadata", url, title + " | original PDF received; version date unverified", "", ""),
                ("undated", url, title, "", "")]
    return [("body", url, title, listed, extract(data, "np"))]
