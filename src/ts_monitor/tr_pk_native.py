"""Verified native publisher routes for Turkish cyber authority and Urdu APP.

TR transport is the public JSON read by the authority's own Angular newsroom,
not a new institution. APP is Pakistan's state news agency (reporting, not an
original ministry release or parliamentary transcript). RSS pagination moves
as new articles appear; the date boundary is not a completeness certificate.
"""
from datetime import date, datetime, timezone
from email.utils import parsedate_to_datetime
import json
import re
from urllib.parse import parse_qs, urlsplit
from xml.etree import ElementTree as ET

from bs4 import BeautifulSoup

TR_NEWS = "https://siberguvenlik.gov.tr/haberler"
TR_DATA = "https://cdn.siberguvenlik.gov.tr/public/data.json"
TR_DETAIL = TR_NEWS + "/detay/"
TR_PDF = re.compile(r"https://cdn\.siberguvenlik\.gov\.tr/public/news/[A-Za-z0-9_-]+\.pdf")
APP_URDU = "https://urdu.app.com.pk/urdu/feed/"
APP_HOST = "urdu.app.com.pk"
APP_GUID = re.compile(r"https://urdu\.app\.com\.pk/urdu/\?p=[1-9][0-9]*")
MAX_APP_PAGES = 120
CONTENT = "{http://purl.org/rss/1.0/modules/content/}encoded"
MONTHS = "Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık".split()


def seeds(source_url):
    # Preserve Source.id (market + old authority listing URL) and expose the
    # actual JSON transport in the fetch receipt, not a false HTML success.
    return [TR_DATA] if source_url == TR_NEWS else None


def app_page(url):
    parts = urlsplit(url)
    if (parts.scheme, parts.netloc, parts.path, parts.fragment) != ("https", APP_HOST, "/urdu/feed/", ""):
        return None
    if not parts.query:
        return 1
    if not re.fullmatch(r"paged=[1-9][0-9]*", parts.query):
        return None
    p = int(parse_qs(parts.query)["paged"][0])
    return p if 1 <= p <= MAX_APP_PAGES else None


def full_body_url(url, source):
    return (source.url == TR_NEWS and url == TR_DATA) or (source.url == APP_URDU and app_page(url) is not None)


def _text(html):
    s = BeautifulSoup(html, "html.parser")
    for node in s.select("script,style,iframe"):
        node.decompose()
    return s.get_text("\n", strip=True)


def _tr_date(row):
    try:
        d = datetime.strptime(row["listDate"], "%d.%m.%Y").date()
        shown = row["date"].split()
        if len(shown) != 3 or (int(shown[0]), MONTHS.index(shown[1]) + 1, int(shown[2])) != (d.day, d.month, d.year):
            raise ValueError
        return d.isoformat()
    except (ValueError, TypeError, KeyError, AttributeError):
        raise ValueError("publication_date_conflict") from None


def tr_rows(data, since):
    try:
        rows = json.loads(data)["allNews"]["news"]
        if not isinstance(rows, list) or not rows or any(not isinstance(x, dict) for x in rows):
            raise ValueError
    except (ValueError, TypeError, KeyError):
        raise ValueError("index_layout_changed") from None
    seen = {}
    result = []
    for row in rows:
        slug, title, content = (row.get(k) for k in ("slug", "title", "content"))
        if not isinstance(slug, str) or not re.fullmatch(r"[A-Za-z0-9_-]+", slug) or not isinstance(title, str) or not title.strip() or not isinstance(content, str):
            raise ValueError("index_layout_changed")
        stamp = _tr_date(row)
        body = _text(content)
        if len(body) < 80:
            raise ValueError("unreadable_page")
        key = (title, stamp, body)
        if slug in seen:
            if seen[slug] != key:
                raise ValueError("publication_date_conflict")
            continue
        seen[slug] = key
        result.append(("body", TR_DETAIL + slug, title, stamp, body))
        # Official consultation attachments carry the parent announcement's
        # date only, not a signed/enacted date. Do not crawl historical PDFs.
        if not since or stamp >= since:
            soup = BeautifulSoup(content, "html.parser")
            for a in soup.select("a[href]"):
                link = a["href"]
                if TR_PDF.fullmatch(link):
                    result.append(("doc", link, title + " | " + a.get_text(" ", strip=True), stamp, ""))
    return result


def app_rows(url, data, since):
    page = app_page(url)
    if page is None or b"<!DOCTYPE" in data.upper() or b"<!ENTITY" in data.upper():
        raise ValueError("index_layout_changed")
    try:
        root = ET.fromstring(data)
    except ET.ParseError:
        raise ValueError("index_layout_changed") from None
    channel = root.find("channel")
    titles = {"Associated Press of Pakistan"}
    if page > 1:
        # Real WordPress paginated Urdu feeds label the requested page.
        titles.add(f"صفحہ {page} – Associated Press of Pakistan")
    if root.tag != "rss" or channel is None or (channel.findtext("title") or "") not in titles or channel.findtext("language") != "ur" or (channel.findtext("link") or "").rstrip("/") != "https://urdu.app.com.pk/urdu":
        raise ValueError("index_layout_changed")
    items = channel.findall("item")
    if not items:
        raise ValueError("empty_or_unparsed")
    out, seen, dates = [], {}, []
    for item in items:
        guid, permalink, title = (item.findtext(k) or "" for k in ("guid", "link", "title"))
        link = urlsplit(permalink)
        if not APP_GUID.fullmatch(guid) or link.scheme != "https" or link.netloc != APP_HOST or not link.path.startswith("/urdu/") or link.query or link.fragment:
            raise ValueError("index_layout_changed")
        try:
            dt = parsedate_to_datetime(item.findtext("pubDate") or "")
            if dt.tzinfo is None:
                raise ValueError
            dt = dt.astimezone(timezone.utc)
        except (ValueError, TypeError, OverflowError):
            raise ValueError("publication_date_conflict") from None
        stamp = dt.isoformat()
        dates.append(dt)
        content = item.findtext(CONTENT) or ""
        body = _text(content)
        key = (stamp, title, body)
        if guid in seen:
            if seen[guid] != key:
                raise ValueError("publication_date_conflict")
            continue
        seen[guid] = key
        if not title.strip():
            # Actual APP page 11 included a full article with no publisher
            # title. Preserve its body without inventing a headline; flag
            # the metadata omission and continue enumerating later pages.
            title = "APP article " + parse_qs(urlsplit(guid).query)["p"][0] + " [publisher title missing]"
            out.append(("scope_gap", guid + "#missing-title", title, stamp, ""))
        if len(body) < 80:
            out.append(("missing", guid, title + " [APP full RSS article missing]", stamp, ""))
        else:
            # Stable WordPress GUID deduplicates the moving pages even if
            # a publisher later changes an article's slug. Keep the original
            # article permalink and state-news attribution in the record.
            out.append(("body", guid, title, stamp,
                "[State news agency reporting, not original government release or parliamentary transcript; APP Urdu permalink: " + permalink + "]\n" + body))
    ordered = dates == sorted(dates, reverse=True)
    reached_older = bool(since and ordered and dates[-1].date() < date.fromisoformat(since))
    if not reached_older:
        if page < MAX_APP_PAGES:
            out.append(("page", APP_URDU + "?paged=" + str(page + 1), "", "", ""))
        else:
            out.append(("scope_gap", url, "APP page cap reached before older date boundary", "", ""))
    if page == 1:
        # The feed is a rolling state-news channel, not the PTA/PID official
        # release denominator. Retain an explicit unresolved scope note.
        out.append(("scope_gap", APP_URDU + "#rolling-feed-scope", "Moving APP RSS archive; overlap and absent independent publication census limit completeness", "", ""))
    return out


def response(url, data, source, detail, title, listed, pdf_text, since):
    if source.url == TR_NEWS:
        if not detail and url == TR_DATA:
            return tr_rows(data, since)
        if detail and TR_PDF.fullmatch(url) and data.startswith(b"%PDF") and listed:
            body = pdf_text(data, source.market)
            if not body:
                raise ValueError("unreadable_page")
            return [("body", url, title, listed, "[Consultation announcement date, not independent publication, adoption or commencement date: " + listed + "]\n" + body)]
        raise ValueError("index_layout_changed")
    if source.url == APP_URDU:
        if detail:
            raise ValueError("index_layout_changed")
        return app_rows(url, data, since)
    return None
