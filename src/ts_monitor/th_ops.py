"""Official OPS ministry digital policy republication archive.

Only public catalogue metadata and publisher-linked Gazette PDFs. A repost
date is never the date of an underlying notification. A corrupt PDF text
layer yields date-confirmed metadata and a review gap, not a legal body.
Thailand Copyright Act s.7 excludes government notifications and official
explanations; this does not authorize collection of unrelated website prose.
"""
from . import request_budget
from datetime import datetime
from io import BytesIO
import re
import time
from urllib.parse import urlsplit
from urllib.request import Request, build_opener, HTTPRedirectHandler
from urllib.robotparser import RobotFileParser

from bs4 import BeautifulSoup
from pypdf import PdfReader

HOST = "www.ops.go.th"
BASE = "https://" + HOST
PATH = "/en/plan-policy/thailand-policy-regulation"
SEED = BASE + PATH
AGENT = "OnlineSafetyPolicyMonitor/1.0 (weekly research)"
DETAIL = re.compile(re.escape(PATH) + r"/item/(\d{1,9})-[A-Za-z0-9_-]+")
ATTACH = re.compile(r"/en/content_page/download/\d{1,9}/(\d{1,9})/16")
RELEVANT = re.compile(r"สื่อสังคมออนไลน์|แพลตฟอร์มดิจิทัล|เกมออนไลน์|เด็ก|เยาวชน|ปัญญาประดิษฐ์|การพิสูจน์และยืนยันตัวตน|digital platform|social media|artificial intelligence", re.I)
_robot = None
_last = None


def kind(url):
    u = urlsplit(url)
    if u.scheme != "https" or u.netloc != HOST or u.fragment:
        return None
    if u.path == PATH and (not u.query or re.fullmatch(r"start=(12|24|36|48|60)", u.query)):
        return "index"
    if not u.query and DETAIL.fullmatch(u.path):
        return "detail"
    if not u.query and ATTACH.fullmatch(u.path):
        return "pdf"
    return None


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def special_fetch(url):
    global _robot, _last
    if urlsplit(url).hostname != HOST:
        return None
    if not kind(url):
        raise ValueError("robots_denied")
    opener = build_opener(NoRedirect())

    def read(target):
        global _last
        delay = max(2, (_robot.crawl_delay(AGENT) or 0) if _robot else 0)
        if _last is not None:
            request_budget.sleep(max(0, delay - (time.monotonic() - _last)))
        try:
            with opener.open(Request(target, headers={"User-Agent": AGENT}), timeout=request_budget.timeout(25)) as r:
                data = r.read(24_000_001)
                if len(data) > 24_000_000:
                    raise ValueError("large_file")
                return r.geturl(), data, r.headers.get_content_type()
        finally:
            _last = time.monotonic()

    if _robot is None:
        _, raw, mime = read(BASE + "/robots.txt")
        if mime != "text/plain" or any(x in raw.lower() for x in (b"ai-input=no", b"use=reference", b"search=no")):
            raise ValueError("robots_unverified")
        robot = RobotFileParser()
        robot.parse(raw.decode("utf-8").splitlines())
        _robot = robot
    if not _robot.can_fetch(AGENT, url):
        raise ValueError("robots_denied")
    return read(url)


def repost_date(node):
    meta = node.select("meta[itemprop=dateCreated]")
    if len(meta) != 1:
        raise ValueError("missing_publication_date")
    try:
        printed = datetime.strptime(meta[0].parent.get_text(" ", strip=True), "%d %b %Y").date()
        recorded = datetime.strptime(meta[0]["content"], "%Y-%m-%d %H:%M:%S").date()
    except (ValueError, KeyError):
        raise ValueError("missing_publication_date") from None
    if printed != recorded:
        raise ValueError("publication_date_conflict")
    return printed.isoformat()


def parse(url, data, since=None, until=None, title="", published=""):
    k = kind(url)
    if k is None:
        return None
    if k == "pdf":
        if not data.startswith(b"%PDF") or not title:
            raise ValueError("index_layout_changed")
        from .official_records import thai_gazette_native_header, thai_date
        from .th_house import normalize_thai_text
        pages = PdfReader(BytesIO(data)).pages
        if not 1 <= len(pages) <= 120:
            raise ValueError("large_file")
        first = normalize_thai_text(pages[0].extract_text() or "")
        header = thai_gazette_native_header(first)
        if not header:
            return [("scope_gap", url, "Original PDF retrieved; Gazette header requires review: " + title, until or since or "", "")]
        day = thai_date(header.split("ราชกิจจานุเบกษา", 1)[1])
        if not day:
            raise ValueError("missing_publication_date")
        # Do not use the OPS publication/creation date as the legal date.
        if published and published != day:
            raise ValueError("publication_date_conflict")
        result = [("metadata", url, title + " [original Gazette issue date]", day, "")]
        text = []
        for i, page in enumerate(pages, 1):
            body = first if i == 1 else normalize_thai_text(page.extract_text() or "")
            check = thai_gazette_native_header(body)
            if check and thai_date(check.split("ราชกิจจานุเบกษา", 1)[1]) != day:
                raise ValueError("publication_date_conflict")
            if len(body.strip()) < 40 or len(re.findall(r"[\x00-\x08\x0b\x0e-\x1f]", body)) >= 4 or body.count("\ufffd") >= 4:
                # The actual bytes are retained by the private evidence ledger.
                # Never permit a broken native layer to become policy text.
                return result + [("scope_gap", url, "Original Gazette PDF retrieved; native extraction requires Thai OCR or visual review", day, "")]
            text.append(f"[page {i}]\n{body}")
        return [("body", url, title, day, "\n".join(text))]

    soup = BeautifulSoup(data, "html.parser")
    if k == "index":
        cards = soup.select("li.fc_bloglist_item")
        if not 1 <= len(cards) <= 12:
            raise ValueError("index_layout_changed")
        out = []
        seen = set()
        days = []
        for card in cards:
            a = card.select_one("h4.contentheading a[href]")
            img = card.select_one("div.image a img[alt]")
            if not a or not img:
                raise ValueError("index_layout_changed")
            dest = BASE + a["href"]
            label = img["alt"].strip()
            if kind(dest) != "detail" or dest in seen or not label:
                raise ValueError("index_layout_changed")
            day = repost_date(card)
            days.append(day)
            seen.add(dest)
            out.append(("metadata", dest, label + " [OPS archive posting date only]", day, ""))
            if RELEVANT.search(label) and (not since or day >= since) and (not until or day <= until):
                out.append(("doc", dest, label, day, ""))
        offset = int(urlsplit(url).query.partition("=")[2] or 0)
        nxt = SEED + "?start=" + str(offset + 12)
        if (not since or min(days) >= since) and kind(nxt) == "index":
            if any(a.get("href") == PATH + "?start=" + str(offset + 12) for a in soup.select("a[href]")):
                out.append(("page", nxt, "", "", ""))
        if url == SEED:
            out.append(("scope_gap", SEED+"#selected-republications", "Selected ministry digital-policy republications, not a complete or timely Gazette or PDPC index", until or since or "", ""))
        return out

    headings = soup.select("h1.contentheading")
    if len(headings) != 1:
        raise ValueError("index_layout_changed")
    text = headings[0].get_text(" ", strip=True)
    day = repost_date(soup)
    if title and title != text:
        raise ValueError("index_layout_changed")
    if published and published != day:
        raise ValueError("publication_date_conflict")
    if not RELEVANT.search(text):
        raise ValueError("index_layout_changed")
    # A legal/government notification is the only body type permitted.
    desc = soup.select_one(".desc-content")
    if not desc or not re.search(r"ประกาศ|ราชกิจจานุเบกษา|พระราชบัญญัติ", desc.get_text(" ", strip=True)):
        return [("scope_gap", url, "Catalogue article does not identify official legal publication", day, "")]
    article_id = DETAIL.fullmatch(urlsplit(url).path)[1]
    out = []
    seen = set()
    for button in soup.select("button.fcfile_downloadFile"):
        m = re.fullmatch(r"window.open\('([^']+)', '_self'\)", button.get("onclick", ""))
        if not m:
            raise ValueError("index_layout_changed")
        dest = BASE + m[1]
        attach = ATTACH.fullmatch(urlsplit(dest).path)
        if kind(dest) != "pdf" or not attach or attach[1] != article_id or dest in seen:
            raise ValueError("index_layout_changed")
        seen.add(dest)
        out.append(("doc", dest, text, "", ""))
    if not out:
        return [("scope_gap", url, "No verified publisher-advertised Gazette PDF attachment", day, "")]
    return out
