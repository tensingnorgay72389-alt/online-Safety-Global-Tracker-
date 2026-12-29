"""Publisher-advertised Council RSS alternatives.

Registry timestamps are publication/update cues, not the issue date of the
underlying document. Retrieve public-register originals and read their cover.
Never treat a press/registry description as a full body or a named statement.
"""
import re
from datetime import date, datetime
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET

BASE = "https://www.consilium.europa.eu"
PUBLIC = BASE + "/en/register/rss/LPD.xml"
PRESS = BASE + "/en/rss/pressreleases.ashx"
ATOM_UPDATED = "{http://www.w3.org/2005/Atom}updated"
DOC = re.compile(r"/doc/document/((?:ST|CM|WK|PE|AD)-\d+-20\d{2}-(?:INIT|(?:REV|ADD|COR)-\d+(?:-(?:REV|ADD|COR)-\d+){0,3}))/en/pdf")
ARTICLE = re.compile(r"/en/press/press-releases/(20\d{2})/(\d{2})/(\d{2})/[^/]+/?")
MONTHS = {name: i for i, name in enumerate(
    "January February March April May June July August September October November December".split(), 1)}
COVER_DATE = re.compile(r"\bBrussels,\s*(\d{1,2})\s+(" + "|".join(MONTHS) + r")\s+(20\d{2})\b")


def rss(url, raw, since=None, until=None):
    if url not in (PUBLIC, PRESS):
        return None
    try:
        channel = ET.fromstring(raw).find("channel")
    except ET.ParseError as e:
        raise ValueError("index_layout_changed") from e
    if channel is None:
        raise ValueError("index_layout_changed")
    entries = channel.findall("item")
    if not entries:
        return [("scope_gap", url + "#empty-feed", "Council RSS has no records; check independent register", until or "", "")]
    result, dates, seen = [], [], set()
    for item in entries:
        link = (item.findtext("link") or "").strip()
        title = (item.findtext("title") or "").strip()
        desc = (item.findtext("description") or "").strip()
        updated = (item.findtext(ATOM_UPDATED) or "").strip()
        p = urlsplit(link)
        try:
            stamp = datetime.fromisoformat(updated)
            if stamp.tzinfo is None:
                raise ValueError()
            day = stamp.date().isoformat()
        except ValueError:
            raise ValueError("missing_publication_date") from None
        match = DOC.fullmatch(p.path) if url == PUBLIC else ARTICLE.fullmatch(p.path)
        if (not match or p.scheme != "https" or p.hostname != ("data.consilium.europa.eu" if url == PUBLIC else "www.consilium.europa.eu")
                or p.query or p.fragment or not title or link in seen):
            raise ValueError("index_layout_changed")
        seen.add(link)
        if url == PUBLIC:
            label = title + " · " + desc
        else:
            label = title
            # Date encoded by publisher in article permalink; the feed's updated
            # field is retained in raw XML but is not the article publication.
            day = date(*map(int, match.groups())).isoformat()
        dates.append(day)
        result.append(("metadata", link, label, day, ""))
        if not since or day >= since:
            if not until or day <= until:
                result.append(("doc", link, label, day, ""))
    cap = 500 if url == PUBLIC else 20
    if len(entries) >= cap and since and min(dates) >= since:
        result.append(("scope_gap", url + "#possible-feed-cap", "Council RSS window may exceed feed cap", until or "", ""))
    return result


def document(url, text, listing_title):
    p = urlsplit(url)
    if p.hostname != "data.consilium.europa.eu" or not DOC.fullmatch(p.path):
        raise ValueError("index_layout_changed")
    cover = text[:4000]
    # Some otherwise discoverable documents are distribution-restricted. Do not
    # ingest the body solely because a URL returns bytes.
    if re.search(r"\b(?:LIMITE|RESTREINT UE/EU RESTRICTED|CONFIDENTIEL UE/EU CONFIDENTIAL|SECRET UE/EU SECRET)\b", cover):
        raise ValueError("restricted_document")
    match = COVER_DATE.search(cover)
    if not match or not listing_title:
        raise ValueError("missing_publication_date")
    day, month, year = match.groups()
    stamp = date(int(year), MONTHS[month], int(day)).isoformat()
    return [("body", url, listing_title, stamp, text)]
