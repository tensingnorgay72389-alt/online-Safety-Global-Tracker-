"""Publisher's dated first-page news cards and original article bodies.

The publisher disallows parameterized URLs. No pagination, PDF or
unadvertised endpoint is followed. A finite listing is not a corpus census.
"""
from datetime import datetime
from urllib.parse import urljoin, urlsplit
import re
from bs4 import BeautifulSoup

BASE = "https://digital-strategy.ec.europa.eu"
SEED = BASE + "/en/news"
DETAIL = re.compile(r"/en/news/[a-z0-9-]+")

def date_of(text):
    try:
        return datetime.strptime(text.strip(), "%d %B %Y").date().isoformat()
    except ValueError:
        raise ValueError("missing_publication_date") from None

def parse(url, data, since=None, until=None, listing_published=""):
    u = urlsplit(url)
    if u.scheme != "https" or u.netloc != "digital-strategy.ec.europa.eu" or u.query or u.fragment:
        return None
    soup = BeautifulSoup(data, "html.parser")
    if url == SEED:
        rows, dates, seen = [], [], set()
        for card in soup.select("main article .ecl-content-block"):
            link = card.select_one(".ecl-content-block__title a[href]")
            meta = card.select(".ecl-content-block__primary-meta-item")
            if not link or len(meta) != 2:
                raise ValueError("index_layout_changed")
            date = date_of(meta[1].get_text(" ", strip=True))
            dates.append(date)
            dest = urlsplit(urljoin(url, link["href"]))
            title = link.get_text(" ", strip=True)
            if not title or dest.netloc != u.netloc or dest.scheme != "https" or dest.query or dest.fragment or not DETAIL.fullmatch(dest.path):
                raise ValueError("index_layout_changed")
            if dest.geturl() in seen:
                continue
            seen.add(dest.geturl())
            if (since and date < since) or (until and date > until):
                continue
            rows.append(("doc", dest.geturl(), title, date, ""))
        if not dates:
            raise ValueError("index_layout_changed")
        # Pinned stories are out of chronological order; never infer coverage
        # from the oldest card. The publisher disallows query pagination.
        rows.append(("scope_gap", url, "First-page news only; latest displayed publication " + max(dates) + "; pagination not collected", since or "", ""))
        return rows
    if not DETAIL.fullmatch(u.path):
        return None
    h = soup.select_one("h1.ecl-page-header__title")
    metas = [x.get_text(" ", strip=True) for x in soup.select(".ecl-page-header__meta-item")]
    pub = [x.removeprefix("Publication ").strip() for x in metas if x.startswith("Publication ")]
    if not h or len(pub) != 1:
        raise ValueError("missing_publication_date")
    date = date_of(pub[0])
    if listing_published and date != listing_published:
        raise ValueError("publication_date_conflict")
    body = soup.select_one("main article .cnt-main-body")
    teaser = soup.select_one("main article .cnt-teaser")
    title = h.get_text(" ", strip=True)
    if not body or not title:
        raise ValueError("index_layout_changed")
    text = body.get_text("\n", strip=True)
    if len(text) < 100:
        raise ValueError("empty_or_unparsed")
    if teaser:
        text = teaser.get_text(" ", strip=True) + "\n" + text
    return [("body",url,title,date,text)]
