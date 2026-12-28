"""Nepal Parliament's public verbatim catalogue and literal HTML fallback.

Publication date is the catalogue's published_at, never a date inferred
from the sitting title. The native Bikram Sambat date remains in the title.
"""
from datetime import date
import json
import re
from urllib.parse import urlsplit, urljoin

from bs4 import BeautifulSoup

HOSTS = {"na.parliament.gov.np": "na", "hr.parliament.gov.np": "hr"}
API = "/api/v1/verbatims"
HTML = "/np/verbatims"
MAX_PAGE = 200
DIGITS = str.maketrans("०१२३४५६७८९", "0123456789")
FILE = re.compile(r"[A-Za-z0-9_-]+\.pdf", re.I)
WEEKDAYS = ("सोमवार", "मंगलवार", "बुधवार", "बिहीवार", "शुक्रवार", "शनिवार", "आइतवार")
WEEKDAY_ALIASES = {"सोमबार": 0, "मङ्गलवार": 1, "मंगलबार": 1, "बुधबार": 2,
                   "बिहिबार": 3, "बिहीबार": 3, "बिहिवार": 3, "शुक्रबार": 4,
                   "शनिबार": 5, "आइतबार": 6}


def key(url):
    u = urlsplit(url)
    if u.scheme != "https" or u.netloc not in HOSTS or u.path not in (API, HTML) or u.fragment:
        return None
    match = re.fullmatch(r"page=([1-9][0-9]*)", u.query)
    if u.query and not match:
        return None
    page = int(match[1]) if match else 1
    return (u.netloc, u.path, page) if page <= MAX_PAGE else None


def alias(url):
    k = key(url)
    if k and k[1] == API:
        return urlsplit(url)._replace(path=HTML).geturl()
    return None


def attachment(url):
    u = urlsplit(url)
    return (u.scheme == "https" and u.netloc in HOSTS and not u.query and not u.fragment
            and u.path.startswith("/uploads/attachments/")
            and bool(FILE.fullmatch(u.path.removeprefix("/uploads/attachments/"))))


def safe_page(url, next_url, page):
    if not isinstance(next_url, str) or key(next_url) != (*key(url)[:2], page+1):
        raise ValueError("index_layout_changed")
    return next_url


def publication(raw):
    if raw in (None, "", "1970-01-01"):
        return ""
    if not isinstance(raw, str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", raw):
        raise ValueError("index_layout_changed")
    try:
        d = date.fromisoformat(raw)
    except ValueError:
        raise ValueError("index_layout_changed") from None
    if d.year <= 1970:
        return ""
    return d.isoformat()


def sitting_title_date(native):
    """Only use the existing verified calendar subset and a matching weekday."""
    from .official_records import ministry_date
    days = dict(zip(WEEKDAYS, range(7))) | WEEKDAY_ALIASES
    match = re.search(r"(?<!\d)(\d{1,2})\s+(\S+?)\s+(\d{4})\s+(" +
                      "|".join(days) + r")(?=\s|[,(]|$)", native.translate(DIGITS))
    if not match:
        return ""
    stamp = ministry_date(" ".join(match.group(i) for i in (1, 2, 3)))
    return stamp if stamp and date.fromisoformat(stamp).weekday() == days[match[4]] else ""


def in_window(stamp, since, until):
    return bool(stamp and (not since or stamp >= since) and (not until or stamp < until))


def record(url, ref, title, native, published, pdf, since, until):
    if native and native != title:
        title += " | " + native
    if not title:
        raise ValueError("index_layout_changed")
    sitting = sitting_title_date(native)
    label = title + " | publisher verbatim catalogue"
    if sitting:
        label += " | sitting date (not publication): " + sitting
    link = pdf or url + "#record-" + str(ref)
    result = [("metadata", link, label, published, "")]
    if in_window(published, since, until):
        result.append(("doc" if pdf else "missing", link, label, published, ""))
    elif not published and in_window(sitting, since, until):
        result.append(("undated", link, label + " | publication date unknown", "", ""))
        # Keep the title and unknown date as an evidence lead without queueing
        # an undated body. A sitting date never substitutes for publication.
    return result


def catalogue(url, data, since=None, until=None):
    k = key(url)
    if not k:
        return None
    host, route, page = k
    if route == HTML:
        return html_catalogue(url, data, since, until)
    raw = json.loads(data)
    obj = raw.get("data") if isinstance(raw, dict) else None
    if not isinstance(obj, dict):
        raise ValueError("index_layout_changed")
    total, per, current, last = (obj.get(x) for x in ("total", "per_page", "current_page", "last_page"))
    rows = obj.get("data")
    if (not all(type(v) is int for v in (total, per, current, last))
        or total < 0 or not 1 <= per <= 100 or current != page
        or not isinstance(rows, list)):
        raise ValueError("index_layout_changed")
    if total == 0:
        # The House of Representatives actually reports last_page=0;
        # Laravel-style empty catalogues may also report last_page=1.
        if (page != 1 or last not in (0, 1) or rows
            or "next_page_url" not in obj or obj["next_page_url"] is not None):
            raise ValueError("index_layout_changed")
        return [("scope_gap", url, "Publisher catalogue explicitly empty; no independent parliamentary coverage proof", since or "", "")]
    if (not page <= last <= MAX_PAGE or last != (total+per-1)//per
        or len(rows) != min(per, total-(page-1)*per)):
        raise ValueError("index_layout_changed")
    next_url = obj.get("next_page_url")
    if (page == last and next_url is not None) or "next_page_url" not in obj:
        raise ValueError("index_layout_changed")
    result = []
    ids = set()
    unresolved_date = False
    for row in rows:
        if (not isinstance(row, dict) or type(row.get("id")) is not int or row["id"] <= 0
            or row["id"] in ids or row.get("parliament_type") != HOSTS[host] or row.get("status") != 1):
            raise ValueError("index_layout_changed")
        ids.add(row["id"])
        translations = row.get("verbatim_translations")
        if not isinstance(translations, list):
            raise ValueError("index_layout_changed")
        titles = {}
        for translation in translations:
            if (not isinstance(translation, dict) or not isinstance(translation.get("locale"), str)
                or not isinstance(translation.get("title"), (str, type(None)))):
                raise ValueError("index_layout_changed")
            titles[translation["locale"]] = (translation["title"] or "").strip()
        title = row.get("title") or titles.get("np") or titles.get("en") or ""
        if not isinstance(title, str):
            raise ValueError("index_layout_changed")
        title = title.strip() or titles.get("np") or titles.get("en") or ""
        a = row.get("attachment_url")
        pdf = ""
        if a:
            if not isinstance(a, dict):
                raise ValueError("index_layout_changed")
            filename = a.get("attachmentName")
            if isinstance(filename, str) and FILE.fullmatch(filename) and a.get("mimeType") == "application/pdf":
                pdf = "https://" + host + "/uploads/attachments/" + filename
        native = titles.get("np") or (title if re.search(r"[\u0900-\u097f]", title) else "")
        stamp = publication(row.get("published_at"))
        # An older sitting could still have been published this week.
        # All missing publication dates therefore limit weekly coverage,
        # even when the sitting date is independently verified.
        unresolved_date |= not stamp
        result.extend(record(url, row["id"], title, native, stamp, pdf, since, until))
    if unresolved_date:
        result.append(("scope_gap", url + "#unresolved-publication-dates",
                       "Catalogue contains unknown publication dates; sitting dates cannot establish weekly publication coverage", since or "", ""))
    if page < last:
        result.append(("page", safe_page(url, next_url, page), "", "", ""))
    return result


def html_catalogue(url, data, since, until):
    host, _, page = key(url)
    soup = BeautifulSoup(data, "html.parser")
    result = []
    for tr in soup.select("table tr"):
        cells = tr.find_all("td", recursive=False)
        if len(cells) < 2:
            continue
        number = cells[0].get_text(strip=True)
        if not number.translate(DIGITS).isdigit():
            continue
        a = cells[1].select_one("a[href]")
        title = cells[1].get_text(" ", strip=True)
        if not title:
            raise ValueError("index_layout_changed")
        pdf = urljoin(url, a["href"]) if a else ""
        if not attachment(pdf) or urlsplit(pdf).netloc != host:
            pdf = ""
        # HTML exposes the sitting title, but no labeled publication field.
        # Do not convert title dates or hidden comments to publication dates.
        result.extend(record(url, number, title, title, "", pdf, since, until))
    if not result:
        raise ValueError("index_layout_changed")
    links = []
    for a in soup.select("a[href]"):
        if (a.get("rel") and "next" in a["rel"]) or any(
            v.lower() in {"next", "next »", "›", "»", "अर्को"}
            for v in (a.get_text(" ", strip=True), a.get("aria-label", "").strip())):
            link = urljoin(url, a["href"])
            links.append(safe_page(url, link, page))
    if len(set(links)) > 1:
        raise ValueError("index_layout_changed")
    if links:
        result.append(("page", links[0], "", "", ""))
    result.append(("scope_gap", url, "Fallback HTML does not establish publication dates; API coverage remains unresolved", since or "", ""))
    return result
