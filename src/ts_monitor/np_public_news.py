"""Supplementary government-owned Rising Nepal newspaper public archive.

News reporting is discovery/statement evidence, not the original PMO
release or a full parliamentary sitting. Date-localised category pages
are paginated, and the separate RSS feed is only a ten-item teaser list.
Never treat a teaser as substantive body or an empty page as certification.
"""
from datetime import datetime
import re
from urllib.parse import urlsplit, urlencode, urljoin, parse_qs
from bs4 import BeautifulSoup

ROOT = "https://risingnepaldaily.com"
CATEGORIES = ("nation", "politics", "science-tech", "sports", "business", "society", "main-news")
CATS = tuple(ROOT + "/categories/" + x for x in CATEGORIES)
ARTICLE = re.compile(r"/news/([1-9][0-9]{0,11})")


def key(url):
    u = urlsplit(url)
    if u.scheme != "https" or u.netloc != "risingnepaldaily.com" or u.fragment:
        return None
    path = ROOT + u.path
    if path not in CATS:
        return None
    if not u.query:
        return path, 1
    q = parse_qs(u.query)
    if set(q) != {"page"} or len(q["page"]) != 1 or not re.fullmatch(r"[1-9][0-9]{0,3}", q["page"][0]):
        return None
    return path, int(q["page"][0])


def page_url(base, page):
    return base if page == 1 else base + "?" + urlencode({"page": page})


def article_url(url):
    u = urlsplit(url)
    return u.scheme == "https" and u.netloc == "risingnepaldaily.com" and ARTICLE.fullmatch(u.path) and not (u.query or u.fragment)


def stamp(text):
    try:
        dt = datetime.strptime(text.strip(), "%a, %d %B %Y")
        if dt.strftime("%a") != text.strip().split(",")[0]:
            raise ValueError
        return dt.date().isoformat()
    except (ValueError, TypeError):
        raise ValueError("missing_publication_date") from None


def listing(url, soup, since):
    arg = key(url)
    if not arg:
        return None
    base, page = arg
    area = soup.select_one("#scrolling-pagination")
    if area is None:
        raise ValueError("index_layout_changed")
    records = []
    seen = set()
    prior = None
    for card in area.select(".blog-box-layout11"):
        link = card.select_one("h2.item-title a[href]")
        date_node = card.select_one(".entry-meta li:has(i.fa-calendar-alt)")
        if not link or not date_node:
            raise ValueError("index_layout_changed")
        dest = urljoin(url, link["href"])
        day = stamp(date_node.get_text(" ", strip=True))
        heading = link.get_text(" ", strip=True)
        if not article_url(dest) or dest in seen or not heading or prior and day > prior:
            raise ValueError("index_layout_changed")
        seen.add(dest)
        prior = day
        records.append(("doc", dest, heading, day, ""))
    if not records:
        return [("scope_gap", url, "Publisher archive yielded no entries; no independent completeness proof", "", "")]
    if since and prior >= since:
        records.append(("page", page_url(base, page + 1), "", "", ""))
    return records


def detail(url, soup, listed=""):
    if not article_url(url):
        return None
    h = soup.select_one("h1.single-top-title")
    body = soup.select_one(".rising-single-box-one > .blog-details:not(.meta)")
    meta = soup.select(".rising-single-box-one .blog-details.meta span:has(i.fa-calendar-alt)")
    if not h or not body or not meta:
        raise ValueError("index_layout_changed")
    dates = {stamp(m.get_text(" ", strip=True)) for m in meta}
    if len(dates) != 1:
        raise ValueError("publication_date_conflict")
    day = dates.pop()
    if listed and listed != day:
        raise ValueError("publication_date_conflict")
    text = "\n".join(p.get_text(" ", strip=True) for p in body.select("p") if p.get_text(" ", strip=True))
    heading = h.get_text(" ", strip=True)
    if len(text) < 80 or not heading:
        return [("scope_gap", url, "No substantive newspaper article text", day, "")]
    return [("body", url, heading, day, "[Government-owned newspaper reporting; not original PMO document or verbatim chamber proceedings]\n" + text)]
