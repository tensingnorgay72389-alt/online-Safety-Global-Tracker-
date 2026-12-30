"""TRC public Khmer announcement catalogue, retaining publisher dates only.

The existing English seed is routed to its verified native-language counterpart
without introducing a parallel source identity. This catalogue covers TRC
news releases, not every Cambodian ministry, act or regulatory notice.
"""
from datetime import date
import re
import time
from threading import Lock
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, build_opener, HTTPRedirectHandler
from urllib.robotparser import RobotFileParser

from bs4 import BeautifulSoup
from . import request_budget

HOST = "www.trc.gov.kh"
ROOT = "https://" + HOST
SEED = ROOT + "/km/media/news-releases"
ENGLISH_SEED = ROOT + "/en/media/news-releases/"
SEEDS = {SEED, ENGLISH_SEED, ENGLISH_SEED.rstrip("/")}
AGENT = "OnlineSafetyPolicyMonitor/1.0 (weekly research)"
MAX_PAGES = 10
PATH = "/km/media/news-releases"
MONTHS = {name: n for n, name in enumerate("មករា កុម្ភៈ មីនា មេសា ឧសភា មិថុនា កក្កដា សីហា កញ្ញា តុលា វិច្ឆិកា ធ្នូ".split(), 1)}
DIGITS = str.maketrans("០១២៣៤៥៦៧៨៩", "0123456789")
_lock = Lock()
_robot = None
_last = None


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def key(url):
    u = urlsplit(url)
    if u.scheme != "https" or u.netloc != HOST or u.query or u.fragment:
        return None
    if u.path == PATH:
        return ("page", 1)
    m = re.fullmatch(re.escape(PATH) + r"/([1-9][0-9]*)", u.path)
    if m and 2 <= int(m[1]) <= MAX_PAGES:
        return ("page", int(m[1]))
    m = re.fullmatch(re.escape(PATH) + r"/([1-9][0-9]*)-news-release", u.path)
    if m:
        return ("doc", int(m[1]))
    return None


def native_url(url):
    """Map only exact pre-existing bilingual catalogue/detail paths.

    Same issuer and numerical article IDs are shared by both language routes.
    Preserve the native final URL in the receipt; never follow a foreign alias.
    """
    u = urlsplit(url)
    if u.scheme != "https" or u.netloc != HOST or u.query or u.fragment:
        return None
    english = "/en/media/news-releases"
    if u.path.rstrip("/") == english:
        return SEED
    if u.path.startswith(english + "/"):
        suffix = u.path[len(english):]
        candidate = SEED + suffix
        return candidate if key(candidate) else None
    return url if key(url) else None


def windows(url, since, until):
    if url in SEEDS:
        return [SEED]


def special_fetch(url):
    global _robot, _last
    u = urlsplit(url)
    if u.hostname != HOST or not u.path.startswith((PATH, "/en/media/news-releases")):
        return None
    target = native_url(url)
    if target is None:
        raise ValueError("public_endpoint_unverified")
    url = target
    with _lock:
        opener = build_opener(NoRedirect())
        def read(target, limit):
            global _last
            delay = max(2, (_robot.crawl_delay(AGENT) or 0) if _robot else 0)
            if _last is not None:
                request_budget.sleep(max(0, delay - (time.monotonic() - _last)))
            try:
                with opener.open(Request(target, headers={"User-Agent": AGENT}), timeout=request_budget.timeout(18)) as r:
                    raw = r.read(limit + 1)
                    if len(raw) > limit:
                        raise ValueError("large_file")
                    return r.geturl(), raw, r.headers.get_content_type()
            finally:
                _last = time.monotonic()
        if _robot is None:
            final, raw, mime = read(ROOT + "/robots.txt", 200_000)
            if final != ROOT + "/robots.txt" or mime != "text/plain" or any(x in raw.lower() for x in (b"ai-input=no", b"use=reference", b"search=no")):
                raise ValueError("robots_unverified")
            robot = RobotFileParser()
            robot.parse(raw.decode("utf-8").splitlines())
            _robot = robot
        if not _robot.can_fetch(AGENT, url):
            raise ValueError("robots_denied")
        final, raw, mime = read(url, 2_000_000)
        if final != url or mime != "text/html":
            raise ValueError("public_endpoint_unverified")
        return final, raw, mime


def _date(node):
    if not node:
        raise ValueError("missing_publication_date")
    raw = node.get("datetime", "")
    # The publisher prints date-only Khmer text and serializes midnight UTC;
    # never upgrade that marker to a verified publication time.
    if not re.fullmatch(r"20[0-9]{2}-[0-9]{2}-[0-9]{2}T00:00:00(?:[.]000)?Z", raw):
        raise ValueError("missing_publication_date")
    iso = date.fromisoformat(raw[:10]).isoformat()
    text = node.get_text(" ", strip=True).translate(DIGITS)
    match = re.search(r"([0-9]{1,2})\s+(" + "|".join(MONTHS) + r")\s+(20[0-9]{2})", text)
    if not match:
        raise ValueError("missing_publication_date")
    local = date(int(match[3]), MONTHS[match[2]], int(match[1])).isoformat()
    if local != iso:
        raise ValueError("publication_date_conflict")
    return iso


def _next(main, url, page):
    # The actual native pager includes a double slash on one link. Normalize
    # that one path delimiter only; reject unrelated or foreign paths.
    next_urls = set()
    for a in main.select("a[href]"):
        link = urlsplit(urljoin(url, a["href"]))
        if link.scheme != "https" or link.netloc != HOST or link.query or link.fragment:
            continue
        m = re.fullmatch(re.escape(PATH) + r"/{1,2}([1-9][0-9]*)", link.path)
        if m and int(m[1]) > page:
            next_urls.add(int(m[1]))
    if not next_urls:
        return None
    n = min(next_urls)
    if n != page + 1:
        raise ValueError("index_layout_changed")
    return n


def listing(url, soup, since=None, until=None):
    k = key(url)
    main = soup.select_one("main")
    if k is None or k[0] != "page" or main is None:
        raise ValueError("index_layout_changed")
    _, page = k
    out = []
    seen = set()
    for article in main.select("a[href] > article"):
        title = article.select_one("h3")
        link = urljoin(url, article.parent["href"])
        target = key(link)
        if not title or not title.get_text(" ", strip=True) or not target or target[0] != "doc" or link in seen:
            raise ValueError("index_layout_changed")
        seen.add(link)
        stamp = _date(article.select_one("time[datetime]"))
        kind = "doc" if (not since or stamp >= since) and (not until or stamp <= until) else "metadata"
        out.append((kind, link, title.get_text(" ", strip=True), stamp, ""))
    if not out:
        raise ValueError("index_layout_changed")
    n = _next(main, url, page)
    if n is not None:
        if n > MAX_PAGES:
            out.append(("scope_gap", url + "#pagination", "TRC native announcement pagination exceeds bounded limit", since or "", ""))
        else:
            out.append(("page", SEED + "/" + str(n), "", "", ""))
    return out


def detail(url, soup, listed=""):
    article = soup.select_one("main > article.prose")
    if not article or article.select_one("h2") is None:
        raise ValueError("index_layout_changed")
    stamp = _date(article.select_one("time.dateline[datetime]"))
    if not listed:
        raise ValueError("missing_publication_date")
    if stamp != listed:
        raise ValueError("publication_date_conflict")
    title = article.select_one("h2").get_text(" ", strip=True)
    for node in article.select("nav,script,style,noscript"):
        node.decompose()
    # Article navigation is linked within this site's body. Do not count the
    # adjacent notice labels or links as substantive published body.
    for a in article.select("a[href]"):
        u = urljoin(url, a["href"])
        if key(u) and key(u)[0] == "doc" and u != url:
            a.decompose()
    paragraphs = [p.get_text(" ", strip=True) for p in article.select("p") if p.get_text(" ", strip=True)]
    content = "\n".join(paragraphs)
    if len(content) < 80 or re.search(r"access denied|verify you are human|just a moment", content, re.I):
        raise ValueError("unreadable_page")
    return [("body", url, title, stamp, "[TRC native news release publication date; underlying event may be earlier]\n" + content)]


def response(source, url, data, is_detail, since=None, until=None, listed=""):
    if source not in SEEDS:
        return None
    k = key(url)
    if k is None or (k[0] == "doc") != is_detail:
        raise ValueError("index_layout_changed")
    soup = BeautifulSoup(data, "html.parser")
    return detail(url, soup, listed) if is_detail else listing(url, soup, since, until)
