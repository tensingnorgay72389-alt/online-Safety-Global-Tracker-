"""Batang municipal official ministerial-news republication front page.

This is a selected, rolling syndication outlet, not the national ministry archive.
Listing cards do not print dates. Determine the date from the actual article and
cross-check the article metadata. Do not fetch arbitrary linked categories.
"""
from . import request_budget
from datetime import date
import re
import time
from urllib.request import Request, build_opener, HTTPRedirectHandler
from urllib.robotparser import RobotFileParser
from urllib.parse import urlsplit
from bs4 import BeautifulSoup
from .id_bpsdm import stamp

HOST = "berita.batangkab.go.id"
SEED = "https://" + HOST + "/tag/acara-mentri"
DETAIL = re.compile(r"/detail/\d+/[a-z0-9-]+")
def detail(url):
    p = urlsplit(url)
    return p.scheme == "https" and p.netloc == HOST and not (p.query or p.fragment) and bool(DETAIL.fullmatch(p.path))

AGENT="OnlineSafetyPolicyMonitor/1.0 (weekly research)"
_robot=None
_last=None
class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs): return None

def special_fetch(url):
    global _robot,_last
    if urlsplit(url).hostname!=HOST: return None
    if url!=SEED and not detail(url): raise ValueError("robots_denied")
    opener=build_opener(NoRedirect())
    def read(target):
        global _last
        delay=max(1,(_robot.crawl_delay(AGENT) or 0) if _robot else 0)
        if _last is not None: request_budget.sleep(max(0,delay-(time.monotonic()-_last)))
        try:
            with opener.open(Request(target,headers={"User-Agent":AGENT}),timeout=request_budget.timeout(18)) as r:
                data=r.read(24_000_001)
                if len(data)>24_000_000: raise ValueError("large_file")
                return r.geturl(),data,r.headers.get_content_type()
        finally: _last=time.monotonic()
    if _robot is None:
        _,raw,mime=read("https://"+HOST+"/robots.txt")
        if mime!="text/plain" or any(x in raw.lower() for x in (b"ai-input=no",b"use=reference",b"search=no")):
            raise ValueError("robots_unverified")
        robot=RobotFileParser(); robot.parse(raw.decode("utf-8").splitlines()); _robot=robot
    if not _robot.can_fetch(AGENT,url): raise ValueError("robots_denied")
    return read(url)

def parse(url, data, since=None, until=None, title="", published=""):
    s = BeautifulSoup(data, "html.parser")
    if url == SEED:
        out=[]; seen=set()
        for a in s.select("a.cnw-news-item-title[href]"):
            link=a["href"]; label=a.get_text(" ",strip=True)
            if not detail(link) or not label or link in seen:
                raise ValueError("index_layout_changed")
            seen.add(link)
            out.append(("doc",link,label,"",""))
        if not out or len(out)>30:
            raise ValueError("index_layout_changed")
        out.append(("scope_gap",url+"#selected-front-page",
                    "Selected ministerial republications only; listing dates require body retrieval and older pages are not certified",
                    until or since or "",""))
        return out
    if not detail(url): return None
    headings=s.select("h3.color-navy.font-rubik")
    if len(headings)!=1: raise ValueError("index_layout_changed")
    h=headings[0]
    actual=h.get_text(" ",strip=True)
    printed=h.parent.select_one(".meta small")
    meta=s.select_one('meta[property="article:published_time"]')
    body=h.parent.parent.select_one("div.font-inter.fs-14.text-justify.text-color-dark")
    if not all((actual,printed,meta,body)): raise ValueError("index_layout_changed")
    if title and actual!=title: raise ValueError("index_layout_changed")
    day=stamp(printed.get_text(" ",strip=True))
    try: mday=date.fromisoformat(meta["content"]).isoformat()
    except (KeyError,ValueError): raise ValueError("missing_publication_date") from None
    if day!=mday or (published and day!=published): raise ValueError("publication_date_conflict")
    txt="\n".join(p.get_text(" ",strip=True) for p in body.find_all("p"))
    if len(txt)<200: raise ValueError("empty_or_unparsed")
    return [("body",url,actual,day,txt)]
