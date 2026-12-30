"""Native Japanese child-internet council and privacy commission notices.

The dated official indexes certify a listing event, not an effective date,
a final decision, or a complete transcript. Dated meeting attachments inherit
meeting context only; generic refreshed directories remain unresolved unless
their dated new material can be isolated.
"""
from datetime import date
import re
from urllib.parse import urljoin, urlsplit, urlunsplit, parse_qs
from bs4 import BeautifulSoup
from .jp_sources import era_date

CFA = "https://www.cfa.go.jp/councils/internet-kaigi/"
PPC = "https://www.ppc.go.jp/information/"
PREFIX = "[Official meeting context, not independent publication date: "
CFA_MEETING = re.compile(r"/councils/internet-kaigi/[A-Za-z0-9]+/?$")
CFA_PDF = re.compile(r"/assets/contents/node/basic_page/field_ref_resources/[0-9a-f-]+/[0-9a-f-]+/[^/]+[.]pdf$", re.I)
PPC_MINUTES = re.compile(r"/aboutus/minutes/20\d\d/20\d{6}/?$")
PPC_PDF = re.compile(r"/files/pdf/[^/]+[.]pdf$", re.I)


def _link(base, href):
    target = urlsplit(urljoin(base, href))
    if target.scheme != "https" or target.hostname != urlsplit(base).hostname or target.fragment:
        return ""
    # PPC's advertised ref=ninf is attribution only; retain other query keys.
    query = "" if parse_qs(target.query) == {"ref": ["ninf"]} else target.query
    return urlunsplit((target.scheme, target.netloc, target.path, query, ""))


def _date(raw):
    try:
        return date.fromisoformat(raw).isoformat()
    except (ValueError, TypeError):
        return ""


def _window(rows, since):
    # Keep every potentially current lead. One independently dated older
    # member demonstrates that the visible catalogue reaches past the window.
    if not rows:
        raise ValueError("index_layout_changed")
    if not since:
        return rows
    recent = [row for row in rows if not row[3] or row[3] >= since]
    older = [row for row in rows if row[3] and row[3] < since]
    if older:
        recent.append(max(older, key=lambda row: row[3]))
    return recent


def cfa_listing(url, soup, since):
    main = soup.select_one("main article")
    if not main:
        raise ValueError("index_layout_changed")
    records = {}
    for a in main.select('a[href]'):
        title = a.get_text(" ", strip=True)
        link = _link(url, a["href"])
        if not link or not CFA_MEETING.fullmatch(urlsplit(link).path) or not re.match(r"第[0-9０-９]+回", title):
            continue
        stamp = era_date(title)
        if not stamp:
            raise ValueError("missing_publication_date")
        # Joint meetings intentionally appear in both series on the same day.
        if link in records and records[link][3] != stamp:
            raise ValueError("publication_date_conflict")
        records[link] = ("doc", link, "青少年インターネット環境の整備等に関する検討会等 " + title, stamp, "")
    return _window(list(records.values()), since)


def cfa_detail(url, soup, listed, title):
    main = soup.select_one("main article")
    if not main:
        raise ValueError("index_layout_changed")
    heading = main.select_one("h1")
    for node in main.select("nav,script,style"):
        node.decompose()
    text = main.get_text("\n", strip=True)
    stamp = era_date(text)
    if not stamp or not heading or "議事" not in text:
        raise ValueError("index_layout_changed")
    if listed and stamp != listed:
        raise ValueError("publication_date_conflict")
    out = [("body", url, heading.get_text(" ", strip=True) + " [official meeting agenda/materials, not confirmed transcript]", stamp,
            "[Official meeting agenda and materials; not a transcript or final decision]\n" + text)]
    for a in main.select("a[href]"):
        link = _link(url, a["href"])
        if link and CFA_PDF.fullmatch(urlsplit(link).path):
            out.append(("doc", link, f"{heading.get_text(' ', strip=True)} | {a.get_text(' ', strip=True)} [meeting material]", stamp, ""))
    return out


def ppc_listing(url, soup, since):
    rows = {}
    conflicts = []
    for entry in soup.select("main ul.news-list > li"):
        stamp = _date((entry.select_one("time.news-date") or {}).get("datetime"))
        anchor = entry.select_one(".news-text a[href]")
        if not stamp or not anchor:
            raise ValueError("index_layout_changed")
        # Dates are official news-list publication/update dates. Do not
        # translate them into dates of underlying events.
        title = anchor.get_text(" ", strip=True)
        link = _link(url, anchor["href"])
        if not link or not title:
            # Off-site news references are leads only; do not scrape them as
            # PPC original publications or silently declare complete scope.
            if not since or stamp >= since:
                conflicts.append(("scope_gap", url + "#external-" + stamp, title, stamp, ""))
            continue
        if link in rows and rows[link][3] != stamp:
            if not since or min(stamp, rows[link][3]) >= since:
                conflicts.append(("scope_gap", link + "#date-conflict-" + stamp, title, stamp, ""))
            if stamp <= rows[link][3]:
                continue
        rows[link] = ("doc", link, "[PPC dated publication/update] " + title, stamp, "")
    return _window(list(rows.values()), since) + conflicts


def ppc_detail(url, soup, listed, title):
    if not listed:
        raise ValueError("missing_publication_date")
    article = soup.select_one("main .l-article") or soup.select_one("main")
    if not article:
        raise ValueError("index_layout_changed")
    for node in article.select("nav,script,style"):
        node.decompose()
    text = article.get_text("\n", strip=True)
    if len(text) < 25:
        raise ValueError("unreadable_page")
    path = urlsplit(url).path
    notice = "[PPC dated index publication/update: " + listed + "; underlying event may be earlier]\n"
    is_minutes = PPC_MINUTES.fullmatch(path)
    is_press = path.startswith("/news/press/")
    if is_minutes:
        event = era_date(text)
        if not event or event != listed or "議事" not in text:
            raise ValueError("publication_date_conflict")
        notice += "[Meeting agenda; not confirmed transcript or final decision]\n"
    elif is_press:
        event = era_date(text[:200])
        if event and event != listed:
            raise ValueError("publication_date_conflict")
    elif path.rstrip("/") == "/news/surveillance":
        # The native directory carries historical PDFs. Link only explicitly
        # named newly published research with a matching calendar month.
        named = [(a, _link(url, a["href"])) for a in article.select('a[href]')
                 if "外国における個人情報の保護に関する制度等の調査" in a.get_text()]
        year_month = listed[:7]
        for a, link in named:
            m = re.search(r"令和[0-9０-９]+年[0-9０-９]+月", a.get_text(" ", strip=True))
            if m and era_date(m[0] + "1日")[:7] == year_month and link and PPC_PDF.fullmatch(urlsplit(link).path):
                return [("doc", link, title + " | " + a.get_text(" ", strip=True), listed, "")]
        return [("scope_gap", url, title, listed, "")]
    elif "更新しました" in title:
        # A rolling webpage without article-level revision evidence is not
        # proof that all displayed content newly changed on its listing date.
        return [("scope_gap", url, title, listed, "")]
    out = [("body", url, title, listed, notice + text)]
    if is_minutes or is_press:
        for a in article.select("a[href]"):
            link = _link(url, a["href"])
            if link and PPC_PDF.fullmatch(urlsplit(link).path):
                out.append(("doc", link, title + " | " + a.get_text(" ", strip=True) + " [official supporting material]", listed, ""))
    return out


def response(url, data, source, detail, title, listed, pdf_text, since):
    if source.url not in {CFA, PPC}:
        return None
    parts = urlsplit(url)
    if parts.hostname != urlsplit(source.url).hostname:
        raise ValueError("index_layout_changed")
    if data.startswith(b"%PDF"):
        if not listed or not (CFA_PDF if source.url == CFA else PPC_PDF).fullmatch(parts.path):
            raise ValueError("index_layout_changed")
        body = pdf_text(data, source.market)
        if not body:
            raise ValueError("unreadable_page")
        label = PREFIX if source.url == CFA else "[PPC dated listing/meeting context, not independent publication date: "
        return [("body", url, title, listed, label + listed + "]\n" + body)]
    soup = BeautifulSoup(data, "html.parser")
    if source.url == CFA:
        if not detail and parts.path.rstrip("/") == urlsplit(CFA).path.rstrip("/"):
            return cfa_listing(url, soup, since)
        if detail and CFA_MEETING.fullmatch(parts.path):
            return cfa_detail(url, soup, listed, title)
    elif not detail and parts.path.rstrip("/") == "/information":
        return ppc_listing(url, soup, since)
    elif detail:
        return ppc_detail(url, soup, listed, title)
    raise ValueError("index_layout_changed")
