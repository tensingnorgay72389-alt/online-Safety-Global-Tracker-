"""Official Nepal parliamentary notices and session Q&A inventories.

The HTML catalogue and PDFs expose agenda/sitting dates, not publication
timestamps. Preserve the distinction: only dated, corroborated *sitting*
documents enter the bounded intake; the publication-coverage gap remains.
Session collections have no exact per-question dates in the index, and are
retained as historical evidence leads, not imported as current-week claims.
"""
import re
from urllib.parse import urlsplit, unquote, urljoin, parse_qs
from .np_verbatims import attachment, DIGITS

HOSTS = ("hr.parliament.gov.np", "na.parliament.gov.np")
NOTICE = "/np/parliamentary-notices"
QA_HR = "https://hr.parliament.gov.np/index.php/np/department/Questions%20management%20Section%20%28HoR%29/publications"
QA_NA = "https://na.parliament.gov.np/en/department/Questions%20Management%20Section%28NA%29/publications"
SEEDS = {"https://" + h + NOTICE for h in HOSTS}
QUESTIONS = {QA_HR, QA_NA}
MONTHS = ("बैशाख", "जेठ", "असार", "साउन", "भदौ", "असोज", "कार्तिक", "मंसिर", "पुष", "माघ", "फागुन", "चैत")
DATE = re.compile(r"(?<!\d)(20\d{2})-(\d{2})-(\d{2})(?!\d)")
MARKER = " | scheduled agenda or parliamentary bulletin, sitting date (not publication): "


def source(url):
    return url in SEEDS or url in QUESTIONS


def official_date(year, month, day):
    from .official_records import ministry_date
    if not 1 <= month <= 12:
        return ""
    return ministry_date(f"{day} {MONTHS[month-1]} {year}")


def title_date(title):
    matches = DATE.findall(title.translate(DIGITS))
    return official_date(*map(int, matches[0])) if len(matches) == 1 else ""


def notice_link(url, host):
    u = urlsplit(url)
    return (u.scheme == "https" and u.netloc == host and not u.query and not u.fragment
            and bool(re.fullmatch(r"/np/notices/\d+", u.path)))


def row_table(soup):
    tables = soup.select("table.table-bordered")
    if len(tables) != 1:
        raise ValueError("index_layout_changed")
    return tables[0]


def rows(soup, host, *, qa=False):
    table = row_table(soup)
    result = []
    seen = set()
    for tr in table.select("tbody tr"):
        cells = tr.find_all("td", recursive=False)
        if len(cells) != 3:
            raise ValueError("index_layout_changed")
        number = cells[0].get_text(strip=True).rstrip(".").translate(DIGITS)
        a = cells[1].select_one("a[href]")
        check = cells[2].select_one("a[href]")
        if not number.isdigit() or not a or not check or a["href"] != check["href"]:
            raise ValueError("index_layout_changed")
        url = a["href"]
        if url in seen or (not attachment(url) if qa else not notice_link(url, host)):
            raise ValueError("index_layout_changed")
        if qa and urlsplit(url).netloc != host:
            raise ValueError("index_layout_changed")
        title = re.sub(r"\s*\(New\)\s*$", "", a.get_text(" ", strip=True)).strip()
        if not title:
            raise ValueError("index_layout_changed")
        result.append((url, title))
        seen.add(url)
    if not result:
        raise ValueError("index_layout_changed")
    return result


def listing(url, soup, since, until):
    if not source(url):
        return None
    host = urlsplit(url).netloc
    qa = url in QUESTIONS
    out = []
    for link, title in rows(soup, host, qa=qa):
        stamp = "" if qa else title_date(title)
        label = title + (" | official session question-and-answer collection; exact publication and per-question dates unknown" if qa
                         else MARKER + stamp if stamp else " | official parliamentary notice; date unresolved")
        # Metadata is deliberately undated: the supplied date is the sitting,
        # not the archival publication date. Old/unknown material stays visible
        # without re-downloading the full history every weekly run.
        out.append(("metadata", link, label, "", ""))
        if stamp and (not since or stamp >= since) and (not until or stamp < until):
            out.append(("doc", link, label, stamp, ""))
    reason = ("Question-and-answer catalogue has no exact publication or per-question dates; historical review required" if qa
              else "Recent publisher notices only; sitting dates do not establish publication coverage or verbatim proceedings")
    out.append(("scope_gap", url + "#publication-date-coverage", reason, since or "", ""))
    return out


def detail(url, soup, listed, prior):
    host = urlsplit(url).netloc
    if host not in HOSTS or not notice_link(url, host):
        return None
    box = soup.select_one("section.single-post .single-bill-view")
    if not box:
        raise ValueError("index_layout_changed")
    h = box.select_one("h1")
    if not h:
        raise ValueError("index_layout_changed")
    title = h.get_text(" ", strip=True)
    stamp = title_date(title)
    if not stamp or not listed or stamp != listed or not prior.endswith(MARKER + stamp):
        raise ValueError("publication_date_conflict")
    if prior != title + MARKER + stamp:
        raise ValueError("index_layout_changed")
    files = {a["href"] for a in box.select("a[href]") if attachment(a["href"]) and urlsplit(a["href"]).netloc == host}
    viewers = set()
    for frame in box.select("iframe[src]"):
        src = urlsplit(frame["src"])
        args = parse_qs(src.query)
        if src.scheme == "https" and src.netloc == "docs.google.com" and src.path == "/viewer":
            if len(args.get("url", [])) == 1:
                viewers.add(args["url"][0])
    if len(files) != 1 or viewers != files:
        raise ValueError("index_layout_changed")
    return [("doc", files.pop(), prior, stamp, "")]


def body_date(body):
    # Header formats observed in original official PDFs: २०8३ पुष 8 गते,
    # or २०८३ साल असोज १6 गते. Check the header only; later references
    # in other paragraphs must not override the meeting date.
    text = body[:1500].translate(DIGITS)
    months = "|".join(MONTHS)
    found = re.search(r"(?<!\d)(20\d{2})\s+(?:साल\s+)?(" + months + r")\s+(\d{1,2})\s+गते", text)
    if not found:
        return ""
    return official_date(int(found[1]), MONTHS.index(found[2])+1, int(found[3]))


def pdf_body(url, body, listed, title):
    if not attachment(url) or not listed or not title.endswith(MARKER + listed):
        raise ValueError("index_layout_changed")
    printed = body_date(body)
    if not printed or printed != listed:
        raise ValueError("publication_date_conflict")
    # The legacy glyph-mapped PDF layers can resemble readable Devanagari
    # while containing Latin Extended characters inside Nepali words. Do not
    # declare full extraction. Preserve the original text for OCR/manual review.
    nep = len(re.findall(r"[\u0900-\u097f]", body))
    legacy = len(re.findall(r"[\u0100-\u024f]", body))
    if nep >= 50 and legacy >= 10 and legacy/nep >= .015:
        body = "[OCR unresolved] Legacy font mapping; source text requires Nepali OCR/manual review.\n" + body
    text = ("Official parliamentary notice: scheduled agenda or bulletin only, not a verbatim transcript or proof of an attributed statement. "
            "Date is the printed sitting date, not publication.\n" + body)
    return [("body", url, title, listed, text)]
