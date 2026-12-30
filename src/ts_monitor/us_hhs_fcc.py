"""Publisher-native HHS releases and delayed GovInfo FCC Record discovery.

FCC ingest dates never establish an underlying decision's publication date.
Its issue-level archive is a discovery complement, not live FCC headlines.
"""
from . import request_budget
from datetime import date, datetime
from email.utils import parsedate_to_datetime
import re
import time
from urllib.parse import urlsplit
from urllib.request import Request, build_opener, HTTPRedirectHandler
from urllib.robotparser import RobotFileParser
from xml.etree import ElementTree as ET
from bs4 import BeautifulSoup
from .us_fr_issues import xml

HHS = "https://www.hhs.gov"
HHS_SEED = HHS + "/rss/news.xml"
FCC = "https://www.govinfo.gov"
FCC_SEED = FCC + "/rss/gpo-fcc.xml"
ARTICLE = re.compile(r"/press-room/[a-z0-9-]+\.html")
PACKAGE = r"GPO-FCC-Rcd-V\d{2}No\d{1,2}"
AGENT = "OnlineSafetyPolicyMonitor/1.0 (weekly research)"
MODS = "{http://www.loc.gov/mods/v3}"
_robot = None
_last = None

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

def hhs_article(url):
    u = urlsplit(url)
    return u.scheme == "https" and u.netloc == "www.hhs.gov" and not u.query and not u.fragment and bool(ARTICLE.fullmatch(u.path))

def hhs_fetch(url):
    # Every HHS hostname request through this dispatcher observes the published rules.
    global _robot, _last
    u = urlsplit(url)
    if u.hostname != "www.hhs.gov": return None
    if u.scheme != "https" or u.netloc != "www.hhs.gov":
        raise ValueError("robots_denied")
    opener = build_opener(NoRedirect())
    def read(target):
        global _last
        if _last is not None:
            delay = max(10, (_robot.crawl_delay(AGENT) or 0) if _robot else 0)
            request_budget.sleep(max(0, delay - (time.monotonic() - _last)))
        try:
            with opener.open(Request(target, headers={"User-Agent": AGENT}), timeout=request_budget.timeout(18)) as resp:
                data = resp.read(24_000_001)
                if len(data)>24_000_000: raise ValueError("large_file")
                return resp.geturl(), data, resp.headers.get_content_type()
        finally:
            _last = time.monotonic()
    if _robot is None:
        _, data, mime = read(HHS+"/robots.txt")
        if mime != "text/plain": raise ValueError("robots_unverified")
        parser = RobotFileParser()
        parser.parse(data.decode("utf-8").splitlines())
        _robot = parser
    if not _robot.can_fetch(AGENT, url):
        raise ValueError("robots_denied")
    return read(url)

def stamp(value):
    try:
        dt=parsedate_to_datetime(value)
        if dt.tzinfo is None: raise ValueError()
        return dt.date().isoformat()
    except (ValueError, TypeError, AttributeError):
        raise ValueError("missing_publication_date") from None

def hhs_rows(url, data, since=None, until=None, title="", published=""):
    if url == HHS_SEED:
        channel=xml(data).find("channel")
        if channel is None or channel.findtext("title")!="Latest News" or channel.findtext("description")!="HHS News releases":
            raise ValueError("index_layout_changed")
        entries=channel.findall("item")
        if not entries or len(entries)>10: raise ValueError("index_layout_changed")
        out=[];dates=[];seen=set()
        for item in entries:
            link=item.findtext("link") or ""
            name=(item.findtext("title") or "").strip()
            if not hhs_article(link) or not name or item.findtext("guid")!=link or link in seen:
                raise ValueError("index_layout_changed")
            day=stamp(item.findtext("pubDate"));seen.add(link);dates.append(day)
            out.append(("metadata",link,name,day,""))
            if (not since or day>=since) and (not until or day<=until):
                out.append(("doc",link,name,day,""))
        if len(entries)==10 and since and min(dates)>=since:
            out.append(("scope_gap",url+"#feed-limit","HHS rolling ten-item feed may omit earlier releases",until or since,""))
        return out
    if not hhs_article(url): return None
    soup=BeautifulSoup(data,"html.parser")
    heading=soup.select_one("main h1")
    printed=soup.select_one(".news-header time")
    pub=soup.select_one('meta[property="article:published_time"]')
    sections=soup.select("main .field__item.margin-bottom-2")
    if not heading or not printed or not pub or not sections:
        raise ValueError("index_layout_changed")
    actual=heading.get_text(" ",strip=True)
    if title and title != actual: raise ValueError("index_layout_changed")
    try:
        day=datetime.strptime(printed.get_text(" ",strip=True),"%B %d, %Y").date().isoformat()
        meta=date.fromisoformat(pub["content"]).isoformat()
        raw_day=date.fromisoformat(printed["datetime"][:10]).isoformat()
    except (ValueError, KeyError, TypeError):
        raise ValueError("missing_publication_date") from None
    if day!=meta or day!=raw_day or (published and published!=day):
        raise ValueError("publication_date_conflict")
    body="\n".join([actual,*[x.get_text("\n",strip=True) for x in sections]])
    if len(body)<200: raise ValueError("empty_or_unparsed")
    return [("body",url,actual,day,body)]

def fcc_rows(url,data,since=None,until=None):
    if url==FCC_SEED:
        channel=xml(data).find("channel")
        if channel is None or channel.findtext("title")!="FCC Record - New items on GovInfo": raise ValueError("index_layout_changed")
        entries=channel.findall("item")
        if not entries: raise ValueError("index_layout_changed")
        out=[];seen=set()
        for item in entries:
            pkg=item.findtext("guid") or ""
            title=(item.findtext("title") or "").strip()
            if not re.fullmatch(PACKAGE,pkg) or pkg in seen or not title.startswith("FCC Record:") or item.findtext("link")!=FCC+"/app/details/"+pkg:
                raise ValueError("index_layout_changed")
            meta=FCC+"/metadata/pkg/"+pkg+"/mods.xml"
            pdf=FCC+"/content/pkg/"+pkg+"/pdf/"+pkg+".pdf"
            links=BeautifulSoup(item.findtext("description") or "","html.parser")
            if not links.find("a",href=meta) or not links.find("a",href=pdf): raise ValueError("index_layout_changed")
            day=stamp(item.findtext("pubDate"));seen.add(pkg)
            out.append(("metadata",meta,title+" [GPO ingest cue only]",day,""))
            if (not since or day>=since) and (not until or day<=until):
                out.append(("doc",meta,title,day,""))
        out.append(("scope_gap",url+"#archive-lag","FCC Record is a delayed issue archive; current decisions and press releases require separate FCC coverage",until or since or "",""))
        return out
    m=re.fullmatch(re.escape(FCC)+r"/metadata/pkg/("+PACKAGE+r")/mods\.xml",url)
    if not m:return None
    pkg=m[1];root=xml(data)
    if root.tag!=MODS+"mods" or root.findtext(f"{MODS}recordInfo/{MODS}recordIdentifier")!=pkg:
        raise ValueError("index_layout_changed")
    title=root.findtext(f"{MODS}titleInfo/{MODS}title") or ""
    pdf=FCC+"/content/pkg/"+pkg+"/pdf/"+pkg+".pdf"
    if not title.startswith("FCC Record:") or not any(n.text==pdf for n in root.findall(f"{MODS}location/{MODS}url")):
        raise ValueError("index_layout_changed")
    try: day=date.fromisoformat(root.findtext(f"{MODS}originInfo/{MODS}dateIssued") or "").isoformat()
    except ValueError: raise ValueError("missing_publication_date") from None
    out=[("metadata",pdf,title+" [original issue date; individual decision dates require review]",day,"")]
    if (not since or day>=since) and (not until or day<=until):
        out.append(("scope_gap",pdf,"FCC issue body and individual decision dates require manual review",day,""))
    return out
