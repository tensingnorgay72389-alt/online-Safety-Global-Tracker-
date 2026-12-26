"""Public index enumeration and full-text retrieval for the weekly archive."""
import io
import json
import re
import subprocess
import tempfile
import time
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import quote, urlencode, urljoin, urlsplit, urldefrag
from urllib.request import Request, urlopen
from urllib.error import HTTPError

from bs4 import BeautifulSoup
from dateutil.parser import parse
from pypdf import PdfReader

from .official_intake import parse_feed_items

NEXT = re.compile(r"^(next( page)?|older|suivant|siguiente|próxim[oa]|seguinte|weiter|次へ|次|다음|ถัดไป|tiếp|berikutnya|seterusnya|التالي|›|»|→)$", re.I)
RECORD = re.compile(r"20[12]\d|[?&](id|no|seq|doc|bill)=|\.pdf\b|news|press|release|speech|debate|question|statement|consult|draft|regulat|bill|meeting|committee|hearing|議事|会議|報道|회의|ข่าว|berita|tin-tuc|noticias|notícias|جلسة|أخبار", re.I)
SKIP = re.compile(r"\.(?:mp[34]|zip|jpe?g|gif|png|svg|css|js|xlsx?|webp|woff2?)(?:\?|$)", re.I)
LANG = dict(jp="jpn", kr="kor", th="tha", vn="vie", br="por", mx="spa", ae="ara", sa="ara",
            la="lao", kh="khm", pk="urd", my="msa", id="ind", ca="fra", **{"in":"hin"})


def day(value):
    if not value:
        return ""
    try:
        parsed = parse(str(value), default=datetime(1900, 1, 1))
        if parsed.year > 2400:
            parsed = parsed.replace(year=parsed.year - 543)
        return parsed.date().isoformat() if parsed.year >= 1901 else ""
    except (ValueError, OverflowError):
        return ""


def request_url(url):
    """Encode only on the wire so old checkpoint keys and existing escapes survive."""
    parts = urlsplit(url)
    return parts._replace(netloc=parts.netloc.encode("idna").decode(),
                          path=quote(parts.path, safe="/%:@!$&'()*+,;="),
                          query=quote(parts.query, safe="/%?:@!$&'()*+,;="), fragment="").geturl()


def fetch(url):
    for attempt in range(3):
        try:
            request = Request(request_url(url), headers={"User-Agent": "OnlineSafetyPolicyMonitor/1.0 (weekly research)"})
            with urlopen(request, timeout=18) as response:
                data = response.read(24_000_001)
                if len(data) > 24_000_000:
                    raise ValueError("large_file")
                return response.geturl(), data, response.headers.get_content_type()
        except HTTPError as exc:
            if exc.code not in (429, 500, 502, 503, 504) or attempt == 2:
                raise
            delay = exc.headers.get("Retry-After", "")
            if delay and (not delay.isdigit() or int(delay) > 30):
                raise
            time.sleep(int(delay) if delay else 2 ** (attempt + 1))


def pdf_text(data, market):
    pages = []
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / "source.pdf"
        path.write_bytes(data)
        for number, page in enumerate(PdfReader(io.BytesIO(data)).pages, 1):
            body = page.extract_text() or ""
            if len(body.strip()) < 20:
                try:
                    image = subprocess.check_output(["pdftoppm", "-f", str(number), "-l", str(number),
                                                     "-singlefile", "-r", "160", "-png", str(path)], timeout=45)
                    lang = LANG.get(market, "eng")
                    text = subprocess.check_output(["tesseract", "stdin", "stdout", "-l", lang + "+eng"],
                                                   input=image, timeout=90).decode().strip()
                    body = "[OCR] " + text if text else "[OCR unresolved] " + body
                except (OSError, subprocess.SubprocessError, UnicodeError):
                    body = "[OCR unresolved] " + body
            pages.append(f"[page {number}]\n{body}")
    if not any("[OCR unresolved]" not in page for page in pages):
        raise ValueError("unreadable_page")
    return "\n".join(pages)


def index_url(source, since, until=None):
    url = source.url
    today = until or datetime.now(timezone.utc).date().isoformat()
    if "kokkai.ndl.go.jp/api/meeting" in url:
        params = {"from": since, "until": today, "maximumRecords": 10, "recordPacking": "json"}
    elif url.endswith("/api/v2/eventos"):
        params = {"dataInicio": since, "dataFim": today, "itens": 100}
    elif url.endswith("/api/v2/proposicoes"):
        params = {"dataApresentacaoInicio": since, "dataApresentacaoFim": today,
                  "itens": 100, "ordem":"DESC", "ordenarPor":"id"}
    elif "hansard-api.parliament.uk/search/" in url:
        params = {"startDate": since, "endDate": today, "take":100, "skip":0}
    elif "bills-api.parliament.uk/api/" in url:
        params = {"SortOrder":"DateUpdatedDescending","Take":100,"Skip":0}
    elif url.endswith("federalregister.gov/api/v1/documents.json"):
        params = {"conditions[publication_date][gte]":since, "conditions[publication_date][lte]":today, "per_page":100, "order":"newest",
                  "conditions[agencies][]":["federal-trade-commission","federal-communications-commission",
                    "national-telecommunications-and-information-administration","justice-department",
                    "executive-office-of-the-president","national-institute-of-standards-and-technology"]}
    else:
        return url
    return url + "?" + urlencode(params, doseq=True)


def next_uk(url, rows, total):
    match = re.search(r"[?&]skip=(\d+)", url, re.I)
    if match and rows:
        skip = int(match.group(1)) + len(rows)
        if skip < total:
            return url[:match.start(1)] + str(skip) + url[match.end(1):]


def api_records(url, data, until=None):
    payload = json.loads(data)
    if "kokkai.ndl.go.jp/api/meeting" in url:
        for meeting in payload.get("meetingRecord") or []:
            for speech in meeting.get("speechRecord") or []:
                yield "body", speech["speechURL"], meeting["nameOfMeeting"], meeting["date"], (
                    f"{speech.get('speaker') or ''} {speech.get('speakerPosition') or ''}\n{speech['speech']}")
        if payload.get("nextRecordPosition"):
            yield "page", url.split("&startRecord=")[0] + "&startRecord=" + str(payload["nextRecordPosition"]), "", "", ""
    elif "hansard-api.parliament.uk/search/" in url:
        for item in payload["Results"]:
            link = "https://hansard-api.parliament.uk/debates/debate/" + item["DebateSectionExtId"] + ".json"
            yield "doc", link, item["Title"], item["SittingDate"], ""
        link = next_uk(url, payload["Results"], payload["TotalResultCount"])
        if link:
            yield "page", link, "", "", ""
    elif "hansard-api.parliament.uk/debates/" in url:
        info = payload["Overview"]
        for turn in payload["Items"]:
            content = BeautifulSoup(turn.get("Value") or "", "html.parser").get_text(" ",strip=True)
            if content:
                yield "body", url + "#" + str(turn["ItemId"]), info["Title"], info["Date"], (
                    (turn.get("AttributedTo") or "") + "\n" + content)
    elif "bills-api.parliament.uk/" in url:
        for row in payload["items"]:
            link = "https://bills.parliament.uk/bills/" + str(row["billId"])
            yield "body", link, row["shortTitle"], row["lastUpdate"], json.dumps(row, ensure_ascii=False)
            yield "doc", link, row["shortTitle"], row["lastUpdate"], ""
        link = next_uk(url,payload["items"],payload["totalResults"])
        if link:
            yield "page", link, "", "", ""
    elif "parl.ca/legisinfo/en/bills/json" in url.lower():
        for row in payload:
            link = "https://www.parl.ca/legisinfo/en/bill/{}-{}/{}".format(
                row["ParliamentNumber"],row["SessionNumber"],row["NumberCode"])
            text = "\n".join(str(row.get(k) or "") for k in ("NumberCode","LongTitleEn","LongTitleFr",
                "SponsorPersonName","StatusName","LatestBillEventTypeName","ShortLegislativeSummary"))
            # Ignore planned sittings and preserve timestamp precision.
            cutoff = until or datetime.now(timezone.utc).date().isoformat()
            milestone = max((value for key, value in row.items()
                             if key.endswith("DateTime") and isinstance(value, str)
                             and day(value) and day(value) <= cutoff), default="")
            yield "body", link, row["LongTitle"], milestone, text
            yield "doc", link, row["LongTitle"], milestone, ""
    elif "federalregister.gov/api/v1/documents" in url:
        if payload["results"] == [] and payload.get("count") == 0:
            yield "empty", url, "", "", ""
        for row in payload["results"]:
            link = row["html_url"]
            yield "body", link, row["title"], row["publication_date"], row["title"] + "\n" + (row.get("abstract") or "")
            yield "doc", row.get("pdf_url") or link, row["title"], row["publication_date"], ""
        if payload.get("next_page_url"):
            yield "page",payload["next_page_url"],"","",""
    elif "dadosabertos.camara.leg.br" in url:
        for item in payload["dados"]:
            if "/proposicoes" in url:
                link = "https://www.camara.leg.br/propostas-legislativas/" + str(item["id"])
                title = f"{item['siglaTipo']} {item['numero']}/{item['ano']}"
                stamp = item["dataApresentacao"]
                yield "body",link,title,stamp,title + "\n" + (item.get("ementa") or "")
            else:
                link = item.get("urlRegistro") or "https://www.camara.leg.br/evento-legislativo/" + str(item["id"])
                title, stamp = item.get("descricao",""), item.get("dataHoraInicio","")
            yield "doc",link,title,stamp,""
        for link in payload["links"]:
            if link["rel"] == "next":
                yield "page",link["href"],"","",""
    else:
        raise ValueError("unsupported_api")



def publication_time(container):
    """Avoid mistaking a response deadline or a linked story for a publication date."""
    if container is None:
        return ""
    stamp = container.select_one('time[itemprop="dateModified"], time.updated, time.last-updated')
    if not stamp:
        stamp = container.select_one('time[itemprop="datePublished"], time[pubdate], time.published')
    if not stamp:
        times = container.select("time[datetime]")
        if len(times) != 1:
            return ""
        stamp = times[0]
        label = " ".join(stamp.get("class", [])) + " " + stamp.parent.get_text(" ", strip=True)
        if re.search(r"deadline|clos(?:es|ing)|respond by|due by|expires|sitting date", label, re.I):
            return ""
    return stamp.get("datetime", "")


def official_index(url, soup, since):
    """Return None for ordinary pages. Fail closed if an expected layout changes."""
    host, path = urlsplit(url).hostname, urlsplit(url).path.rstrip("/")
    rows = []
    if host in {"ncpcr.gov.in", "www.ncpcr.gov.in"} and path in {
            "/public/guidelines", "/public/whats-new"}:
        for row in soup.select("tr"):
            anchor = row.select_one("a[href]")
            if not anchor:
                continue
            link = urljoin(url, anchor["href"])
            if urlsplit(link).hostname not in {"ncpcr.gov.in", "www.ncpcr.gov.in"}:
                continue
            fields = [x.get_text(" ", strip=True) for x in row.select("td, a span")]
            raw = next((x for x in fields if re.fullmatch(r"\d\d-\d\d-(?:20)?\d\d", x)), "")
            stamp = ""
            if raw:
                d, m, y = raw.split("-")
                stamp = day(f"{'20' + y if len(y) == 2 else y}-{m}-{d}")
            title = (anchor.select_one("span") or anchor).get_text(" ", strip=True)
            rows.append(("doc", link, title, stamp, ""))
    elif host == "apps.legislature.ky.gov" and path == "/publicservices/pio/release.html":
        for post in soup.select(".blog-post"):
            heading = post.select_one(".blog-post-title")
            if not heading or heading.select_one("a[href='OlderRelease.html']"):
                continue
            stamp = post.select_one(".blog-post-meta")
            iso = stamp.select_one("time[datetime]") if stamp else None
            published = iso["datetime"] if iso else day(stamp.get_text(strip=True) if stamp else "")
            bookmark = post.select_one("a[id], a[name]")
            link = url + "#" + (bookmark.get("id") or bookmark["name"]) if bookmark else url
            rows.append(("body", link, heading.get_text(strip=True),
                         published, post.get_text("\n", strip=True)))
    elif host == "www.doj.state.or.us" and path.startswith("/media/news-media-releases"):
        for post in soup.select(".results-item"):
            anchor = post.select_one("h3 a[href]")
            meta = post.select_one(".posted-in")
            match = meta and re.search(r" on ([A-Za-z]+ \d{1,2}, \d{4})$", meta.get_text(" ", strip=True))
            if anchor and urlsplit(urljoin(url, anchor["href"])).hostname == host:
                rows.append(("doc", urljoin(url, anchor["href"]), anchor.get_text(" ", strip=True),
                             day(match[1]) if match else "", ""))
        # The releases are newest first. Continue through the boundary page.
        if rows and (not since or any(not r[3] or r[3] >= since for r in rows)):
            for a in soup.select('a[href*="sf_paged="]'):
                link = urljoin(url, a["href"])
                if urlsplit(link).hostname == host and "Prior News" in a.get_text():
                    rows.append(("page", link, "", "", ""))
    elif host == "www.ofcom.org.uk" and path == "/consultations-and-statements":
        for anchor in soup.select(".search-results-block a[href]"):
            title = anchor.select_one(".info-card-header")
            link = urljoin(url, anchor["href"])
            if not title or urlsplit(link).hostname != host:
                continue
            dates = re.findall(r"(?:Published|Last updated):\s*(\d{1,2} [A-Za-z]+ \d{4})",
                               anchor.get_text(" ", strip=True))
            rows.append(("doc", link, title.get_text(" ", strip=True), max(map(day, dates), default=""), ""))
    else:
        return None
    if not rows:
        raise ValueError("index_layout_changed")
    return rows


def parse_page(url, data, mime, source, detail=False, until=None, *, since=None, listing_title=""):
    if mime == "application/pdf" or data.startswith(b"%PDF"):
        yield "body", url, "", "", pdf_text(data, source.market)
        return
    if "json" in mime or data.lstrip().startswith(b"{"):
        yield from api_records(url, data, until)
        return
    if b"<rss" in data[:1500].lower() or b"<feed" in data[:1500].lower() or "rss" in mime:
        for row in parse_feed_items(data.decode("utf8", "replace"), source.institution, source.url):
            link = urljoin(url, row["url"])
            if "www.govinfo.gov/rss/" in url:
                anchors = BeautifulSoup(row["description"], "html.parser").select("a[href]")
                files = {a.get_text(strip=True):a["href"] for a in anchors}
                link = files.get("TEXT") or files.get("PDF") or link
            yield "doc", link, row["title"], row.get("publishedAt", ""), ""
        return
    soup = BeautifulSoup(data, "html.parser")
    host = urlsplit(url).hostname
    if host == "ncpcr.gov.in" and urlsplit(url).path.rstrip("/") == "/suggestion":
        # The portal is reused. Only bind a listing date to the corresponding card.
        for card in soup.select(".sop-card"):
            title = card.select_one("h3")
            if title and title.get_text(" ", strip=True).casefold() in listing_title.casefold():
                yield "body", url, listing_title, "", card.get_text("\n", strip=True)
                return
        raise ValueError("unmatched_consultation")
    if not detail:
        rows = official_index(url, soup, since)
        if rows is not None:
            yield from rows
            return
    if soup.select_one("app-root:empty") and not soup.get_text(strip=True).replace(
            soup.title.get_text(strip=True) if soup.title else " ", "").strip():
        raise ValueError("javascript_required")
    for block in soup.select("script,style,nav,footer,form,noscript,aside"):
        block.decompose()
    main = soup.select_one("main, [role=main]") or soup.body or soup
    title = soup.find("h1") or soup.title
    if host == "www.doj.state.or.us":
        title = soup.select_one(".page-main-title") or title
    heading = title.get_text(" ", strip=True) if title else ""
    # An index's first listing or a deadline in the body cannot date the whole page.
    stamp = (soup.select_one('meta[property="article:modified_time"],meta[itemprop="dateModified"]')
             or soup.select_one('meta[property="article:published_time"],meta[name="date"],meta[itemprop="datePublished"]')
             )
    published = (stamp.get("content") or stamp.get("datetime") or "") if stamp else ""
    if detail and host == "www.ofcom.org.uk":
        # Ofcom exposes a separate update date even when metadata only dates the original.
        for field in main.select("div.col-12"):
            match = re.fullmatch(r"Last updated:\s*(\d{1,2} [A-Za-z]+ \d{4})",
                                 field.get_text(" ", strip=True))
            if match and day(match[1]):
                published = day(match[1])
                break
    if detail or main.find("article") or source.kind in ("debates", "statements"):
        body = (main.select_one("article") if detail else None) or main
        if detail and not published:
            published = publication_time(body)
        content = body.get_text("\n", strip=True)
        if re.search(r"access denied|verify you are human|just a moment\.\.\.|enable javascript to continue", heading, re.I):
            raise ValueError("interstitial")
        if len(content) >= 80:
            yield "body", url, heading, published, content
    for anchor in main.select("a[href]"):
        link = urldefrag(urljoin(url, anchor["href"].strip()))[0]
        target = urlsplit(link)
        if target.scheme not in ("https", "http") or link == url or SKIP.search(link):
            continue
        if target.hostname != urlsplit(url).hostname:
            continue
        label = anchor.get_text(" ", strip=True)
        if not detail and ("next" in anchor.get("rel", []) or NEXT.fullmatch(label)):
            yield "page", link, "", "", ""
        elif ".pdf" in target.path.lower() or (not detail and (
                RECORD.search(link + " " + label) or anchor.find_parent(["article","tr","h2","h3","h4"])
                or main.name == "main" or source.kind in ("debates","questions","committee"))):
            if host == "www.ofcom.org.uk" and ".pdf" in target.path.lower():
                stamp = re.search(r"•\s*(\d{1,2} [A-Za-z]+ \d{4})$", label)
                # A consultation update does not re-date all previous submissions.
                if not stamp:
                    yield "undated", link, label, "", ""
                else:
                    yield "doc", link, label, day(stamp[1]), ""
                continue
            container = anchor.find_parent(["article","li","tr"])
            yield "doc", link, label, publication_time(container), ""
    if not detail:
        for feed in soup.select('link[type="application/rss+xml"],link[type="application/atom+xml"]'):
            link = urljoin(url, feed.get("href",""))
            if urlsplit(link).hostname == urlsplit(url).hostname:
                yield "page", link, "", "", ""
