"""Public Thai House report and Gazette-answer indexes.

The public JS reads a documented-in-page, anonymous POST list. We model a
read-only POST as a tightly bounded URL key for the durable request queue.
A report's API PublishDate is regenerated on retrieval (even across months);
its full sitting date comes from the official title. Gazette answer posting
dates are distinct from the older printed Gazette dates.
"""
from . import request_budget
from datetime import date
import json
import re
from urllib.parse import parse_qs, unquote, urlencode, urljoin, urlsplit
from urllib.request import Request, urlopen

ROOT = "https://www.parliament.go.th"
LOADER = ROOT + "/news_module/loadAllData"
WAREHOUSE = "https://msbis.parliament.go.th/ewtadmin/ewt/parliament_report/main_warehouse_dll.php"
BASE = ROOT + "/view/1/"
DEBATES = BASE + "รายงานการประชุม_PDF_สส/TH-TH"
ANSWERS = BASE + "กระทู้ถามที่ตอบในราชกิจจานุเบกษา/TH-TH"
ORAL = BASE + "กระทู้ถามสด/TH-TH"
CATEGORIES = {
    55: BASE + "กระทู้ถามทั่วไปที่ขอให้ตอบในราชกิจจานุเบกษา/TH-TH",
    56: BASE + "กระทู้ถามทั่วไปที่ขอให้ตอบในที่ประชุมสภาที่ต้องดำเนินการตอบในราชกิจจานุเบกษา_ตามข้อ_166_วรรคสาม/TH-TH",
    57: BASE + "กระทู้ถามแยกเฉพาะ_ที่ต้องดำเนินการตอบในราชกิจจานุเบกษา_ตามข้อ_171_วรรคสอง/TH-TH",
}
PARAMETERS = {"langid": "1", "tag": "", "pub_date": "", "pagenews": "84",
              "langcode": "TH-TH", "portal": "1", "showpage": "1", "startdate_news": ""}
AGENT = {"User-Agent": "OnlineSafetyPolicyMonitor/1.0 (weekly research)"}


def urlbase(url):
    parts = urlsplit(url)
    if parts.scheme != "https" or parts.netloc != "www.parliament.go.th" or parts.fragment:
        return ""
    return ROOT + unquote(parts.path).rstrip("/")


def params(category, term="0"):
    if category == 7 and term.isdecimal() and 1 <= int(term) <= 99:
        return {**PARAMETERS, "catid": "7", "stylenews": "70", "pagesize": "10",
                "yearno": term, "meettype": "3"}
    if category == 53 and term == "0":
        return {**PARAMETERS, "catid": "53", "stylenews": "56", "pagesize": "15",
                "yearno": "0", "meettype": "0"}
    if category in CATEGORIES and term == "0":
        return {**PARAMETERS, "catid": str(category), "stylenews": "31", "pagesize": "15",
                "yearno": "0", "meettype": "0"}
    return None


def loader_url(category, term="0"):
    p = params(category, term)
    return LOADER + "?" + urlencode({"page": "1", **p}) if p else ""


def windows(url,since,until):
    # Independently retrieved publisher catalogue for term 26 and current
    # term 27. Do not assume older/future term numbers or a full transcript.
    if url==DEBATES and since<="2025-10-29" and until<="2026-12-27":
        return [loader_url(7,"26")]+([loader_url(7,"27")] if until>"2025-10-29" else [])
    if url==ORAL:
        return [loader_url(53)]
    return None


def loader_key(url):
    u = urlsplit(url)
    if u.scheme != "https" or u.netloc != "www.parliament.go.th" or u.path != "/news_module/loadAllData" or u.fragment:
        return None
    q = parse_qs(u.query, keep_blank_values=True)
    if any(len(v) != 1 for v in q.values()):
        return None
    p = {k: v[0] for k, v in q.items()}
    if p.pop("page", "") != "1":
        return None
    try:
        cat = int(p.get("catid", ""))
    except ValueError:
        return None
    return p if p == params(cat, p.get("yearno", "")) else None


def report_key(url):
    u = urlsplit(url)
    if u.scheme != "https" or u.netloc != "msbis.parliament.go.th" or u.path != urlsplit(WAREHOUSE).path or u.fragment:
        return None
    q = parse_qs(u.query, keep_blank_values=True)
    if set(q) != {"fileid", "mid"} or any(len(v) != 1 or not re.fullmatch(r"[1-9][0-9]{0,9}", v[0]) for v in q.values()):
        return None
    return {"aid": q["fileid"][0], "mid": q["mid"][0]}


def special_fetch(url, opener=urlopen):
    p = loader_key(url)
    report = report_key(url)
    if p is None and report is None:
        return None
    target = LOADER + "?page=1" if p else WAREHOUSE
    headers = {**AGENT, "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
               "Referer": ROOT + "/"}
    if p:
        headers.update({"X-Requested-With": "XMLHttpRequest", "Origin": ROOT})
    with opener(Request(target, data=urlencode(p or report).encode(), headers=headers), timeout=request_budget.timeout(25)) as r:
        actual = urlsplit(r.geturl())
        expected = urlsplit(target)
        if (actual.scheme, actual.netloc, actual.path) != (expected.scheme, expected.netloc, expected.path):
            raise ValueError("interstitial")
        data = r.read(24_000_001)
        if len(data) > 24_000_000:
            raise ValueError("large_file")
        if report and not data.startswith(b"%PDF"):
            raise ValueError("empty_or_unparsed")
        # Preserve stable queue key; actual report POST response URL is shared.
        return url, data, "application/json" if p else "application/pdf"


def listing(url, soup):
    page = urlbase(url)
    if page == ANSWERS:
        links = set()
        for a in soup.select('input[value="อ่านทั้งหมด"][onclick]'):
            m = re.fullmatch(r"location.href='([^']+)'", a["onclick"].strip())
            if m and urlbase(m[1]) in CATEGORIES.values():
                links.add(urlbase(m[1]))
        if links != set(CATEGORIES.values()):
            raise ValueError("index_layout_changed")
        return [("page", link, "", "", "") for link in CATEGORIES.values()]
    cat = 7 if page == DEBATES else 53 if page==ORAL else next((c for c, link in CATEGORIES.items() if page == link), None)
    if cat is None:
        return None
    # Do not execute JS or use arbitrary endpoint strings. Verify exact public
    # loader and category configuration from the displayed page.
    matched = []
    names = {"langid":"langid", "catid":"catid", "tag":"tagnews", "pub_date":"datenews",
             "pagesize":"itemsPerPage", "pagenews":"pagenews", "stylenews":"stylenews",
             "langcode":"langcode", "portal":"portal", "showpage":"showpage",
             "yearno":"yearNO", "meettype":"meetType", "startdate_news":"startdate_news"}
    for script in soup.select("script:not([src])"):
        text = script.get_text()
        m = re.search(r"\blet\s+allData([0-9]+)\s*=", text)
        if not m or LOADER + "?page=" not in text:
            continue
        cfg = {}
        for k, var in names.items():
            val = re.search(r"\blet\s+" + var + m[1] + r"\s*=\s*(?:'([^']*)'|([0-9]+))\s*;", text)
            if val:
                cfg[k] = val[1] if val[1] is not None else val[2]
        expected = params(cat, cfg.get("yearno",""))
        if expected and cfg == expected:
            matched.append(loader_url(cat, cfg["yearno"]))
    if len(matched) != 1:
        raise ValueError("index_layout_changed")
    return [("page", matched[0], "", "", "")]


def sitting_date(text):
    from .official_records import thai_date
    m = re.search(r"(?:วัน[ก-๎]+ที่|วันที่)\s*([0-9๐-๙]{1,2}\s+[ก-๎]+\s+(?:พุทธศักราช\s*)?[0-9๐-๙]{4})", text)
    return thai_date(re.sub(r"พุทธศักราช\s*", "", m[1])) if m else ""


def safe_question_url(link):
    if not isinstance(link, str):
        return ""
    u = urlsplit(urljoin(ROOT, link))
    if (u.scheme != "https" or u.netloc != "www.parliament.go.th" or u.query or u.fragment
        or not unquote(u.path).startswith("/assets/portals/1/fileups/") or not u.path.lower().endswith(".pdf")
        or ".." in unquote(u.path).split("/") or re.search(r"[\\\x00]",unquote(u.path))):
        return ""
    return u.geturl()


def oral_detail_url(link, newsid=None):
    if not isinstance(link,str):return ""
    u=urlsplit(urljoin(ROOT,link)); raw=unquote(u.path)
    if u.scheme!="https" or u.netloc!="www.parliament.go.th" or u.query or u.fragment:
        return ""
    match=re.fullmatch(r"/view/1/รายละเอียด/ระเบียบวาระกระทู้ถามสดด้วยวาจา[^/]*/([0-9]+)/TH-TH",raw)
    if not match or newsid is not None and match[1]!=newsid:return ""
    return u.geturl()


def oral_detail(url,soup,listed_title,listed_date):
    if not oral_detail_url(url):return None
    if not listed_date or not listed_title:raise ValueError("missing_publication_date")
    links=[]
    for a in soup.select("a[href]"):
        if a.get_text(" ",strip=True)=="ดาวน์โหลดกระทู้ถามสดด้วยวาจา":
            pdf=safe_question_url(a["href"])
            if pdf and pdf not in links:links.append(pdf)
    result=[("metadata",url,listed_title,listed_date,""),
            ("scope_gap",url,"Pre-filed agenda only; actual question and government reply require separate record",listed_date,"")]
    if not links:
        result.append(("scope_gap",url,"No validated public oral agenda attachment",listed_date,""))
    else:
        result.extend(("doc",x,listed_title,listed_date,"") for x in links)
    return result


def response(url, data, since=None):
    key = loader_key(url)
    if key is None:
        return None
    try:
        payload = json.loads(data)
        total = int(payload["total"])
        values = payload["arrdata"]
    except (TypeError, ValueError, KeyError):
        raise ValueError("index_layout_changed") from None
    if not isinstance(values, list) or not 0 <= total <= 20000 or len(values) != total:
        raise ValueError("index_layout_changed")
    if not total:
        return [("empty", url, "", "", "")]
    result, seen = [], {}
    for row in values:
        if not isinstance(row, dict):
            raise ValueError("index_layout_changed")
        id, title = row.get("NewsID"), row.get("Title")
        if type(id) is int and id>0:id=str(id)
        if not isinstance(id,str) or not id.isdecimal() or not isinstance(title, str) or not title.strip():
            raise ValueError("index_layout_changed")
        # Older House terms can list multiple distinct PDF parts under one
        # meeting NewsID. Preserve each verified fileid and check title consistency.
        if id in seen and (key["catid"] != "7" or seen[id] != title):
            raise ValueError("index_layout_changed")
        seen[id]=title
        if key["catid"] == "7":
            # Do not interpret loader's current-day PublishDate as actual posting.
            stamp = sitting_date(title)
            link = urlsplit(str(row.get("link", "")))
            q = parse_qs(link.query)
            if (not stamp or link.scheme!="https" or link.netloc!="msbis.parliament.go.th"
                or link.path != urlsplit(WAREHOUSE).path or link.fragment or set(q)!={"fileid"}
                or len(q["fileid"])!=1 or not q["fileid"][0].isdecimal()):
                raise ValueError("index_layout_changed")
            target = WAREHOUSE+"?"+urlencode(dict(fileid=q["fileid"][0],mid=id))
            if not report_key(target):
                raise ValueError("index_layout_changed")
        elif key["catid"] == "53":
            # This catalogue is an agenda for proposed oral questions; not
            # evidence the questions were actually asked or that replies exist.
            stamp=sitting_date(title)
            target=oral_detail_url(row.get("link"),id)
            if not stamp or not target:
                result.append(("scope_gap",url+"#oral-"+id,title+" | unresolved oral agenda date or link",stamp,""))
                continue
            title="Pre-filed oral question agenda (not actual question/reply) · "+title
        else:
            # Portal posted date can be newer than the Gazette date in the
            # title. Capture that new posted source without redating the law.
            stamp = str(row.get("PublishDate", ""))
            try:
                if date.fromisoformat(stamp).isoformat()!=stamp:
                    raise ValueError()
            except ValueError:
                raise ValueError("index_layout_changed") from None
            target = safe_question_url(row.get("link"))
            if not target:
                result.append(("missing", url+"#question-"+id,title,stamp,""))
                continue
        result.append(("doc",target,title,stamp,""))
    if len({r[1] for r in result})!=len(result):
        raise ValueError("index_layout_changed")
    if key["catid"]=="7" and since and not any(r[3]>=since for r in result):
        # A delayed published-report register does not establish that the
        # House did not meet. Mark the query window boundary as a diagnostic,
        # not an invented legislative event or report publication date.
        result.append(("scope_gap",url+"#sitting-window",
                       "Latest published report is older; current sitting calendar and delayed transcript coverage require separate verification",since,""))
    return result

# Microsoft/NECTEC legacy Thai-font shaping variants. These are glyph
# placement aliases, not distinct letters; never apply an arithmetic offset.
# Mapping reference: https://www.linux.thai.net/~thep/th-otf/shaping.html
_THAI_PUA = str.maketrans({
    0xF700: 0x0E10, 0xF701: 0x0E34, 0xF702: 0x0E35,
    0xF703: 0x0E36, 0xF704: 0x0E37, 0xF70F: 0x0E0D,
    0xF710: 0x0E31, 0xF711: 0x0E4D, 0xF712: 0x0E47,
    **{0xF705+i: 0x0E48+i for i in range(5)},
    **{0xF70A+i: 0x0E48+i for i in range(5)},
    **{0xF713+i: 0x0E48+i for i in range(5)},
    0xF718: 0x0E38, 0xF719: 0x0E39, 0xF71A: 0x0E3A,
})


def normalize_thai_text(text):
    """Recover known legacy Thai font variants without changing source bytes.

    Recombine the common split SARA AM after the optional tone mark when
    the source PDF emits NIKHAHIT plus SARA AA. No speculative correction
    of arbitrary glyph order or OCR errors. Preserve page markers and
    ordinary whitespace for evidence review.
    """
    text = text.translate(_THAI_PUA)
    return re.sub(r"\u0e4d([\u0e48-\u0e4b]?)\u0e32", lambda m: m[1] + "\u0e33", text)

# Parliamentary broadcaster supplemental article archive; article text is
# reporting, not verbatim proceedings. Front-page relative dates are not
# converted to event dates; fetch the exact dated article instead.
TP_NEWS = "https://www.tpchannel.org/news"
_TP_MONTHS = {"ม.ค.":1,"ก.พ.":2,"มี.ค.":3,"เม.ย.":4,"พ.ค.":5,"มิ.ย.":6,
              "ก.ค.":7,"ส.ค.":8,"ก.ย.":9,"ต.ค.":10,"พ.ย.":11,"ธ.ค.":12}

def tp_date(value):
    m=re.fullmatch(r"\s*(\d{1,2})\s+(\S+)\s+(\d{4})(?:\s+\d{1,2}:\d{2}\s+น\.)?\s*",value)
    if not m or m[2] not in _TP_MONTHS:
        return ""
    try:return date(int(m[3])-543 if int(m[3])>2400 else int(m[3]),_TP_MONTHS[m[2]],int(m[1])).isoformat()
    except ValueError:return ""

def tp_news(url,soup,detail=False,listed=""):
    parsed=urlsplit(url)
    if parsed.scheme!="https" or parsed.netloc!="www.tpchannel.org" or parsed.query or parsed.fragment:
        return None
    if not detail and url==TP_NEWS:
        out=[]; seen=set()
        for a in soup.select("a[href]"):
            href=a["href"]
            if not re.fullmatch(r"/news/[1-9]\d{0,9}",href):continue
            dest=urljoin(url,href)
            if dest in seen:continue
            title=a.select_one("h4")
            if not title:continue
            date_node=a.select_one("p span.truncate")
            d=tp_date(date_node.get_text(" ",strip=True)) if date_node else ""
            title=title.get_text(" ",strip=True)
            if title:
                seen.add(dest);out.append(("doc",dest,title,d,""))
        if not out:raise ValueError("index_layout_changed")
        out.append(("scope_gap",url,"Parliamentary broadcaster front page only; scripted older pagination not established. Reporting rather than verbatim proceedings.","",""))
        return out
    if detail and re.fullmatch(r"/news/[1-9]\d{0,9}",parsed.path):
        title=soup.select_one("h1");body=soup.select_one("article.font-sarabun")
        dates={tp_date(n.get_text(" ",strip=True)) for n in soup.select("span") if re.fullmatch(r"\s*\d{1,2}\s+\S+\s+\d{4}\s+\d{1,2}:\d{2}\s+น\.\s*",n.get_text(" ",strip=True))}
        dates.discard("")
        if not title or not body or len(dates)!=1:raise ValueError("index_layout_changed")
        stamp=dates.pop()
        if listed and listed!=stamp:raise ValueError("publication_date_conflict")
        text=body.get_text("\n",strip=True)
        if len(text)<80:return [("scope_gap",url,"Article body not established",stamp,"")]
        return [("body",url,title.get_text(" ",strip=True),stamp,"[Official parliamentary broadcaster reporting; not verbatim proceedings]\n"+text)]
    return None
