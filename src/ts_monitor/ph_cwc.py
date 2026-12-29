"""Council for the Welfare of Children public official archive.
Date refers to publication, not an earlier event described in the article.
"""
from datetime import datetime
from urllib.parse import urlsplit, urljoin
import re
from bs4 import BeautifulSoup

BASE="https://cwc.gov.ph"
SEED=BASE+"/category/news/"
DETAIL=re.compile(r"/[^/]+/\d+/")
LIST=re.compile(r"/category/news/(?:page/(\d+)/)?")

def date_of(node):
    if not node or not node.get("datetime"):raise ValueError("missing_publication_date")
    try:return datetime.fromisoformat(node["datetime"]).date().isoformat()
    except ValueError:raise ValueError("missing_publication_date") from None

def parse(url,data,listing_title="",listing_published="",since=None):
    u=urlsplit(url)
    if u.scheme!="https" or u.hostname!="cwc.gov.ph" or u.query or u.fragment:return None
    s=BeautifulSoup(data,"html.parser")
    if DETAIL.fullmatch(u.path):
        article=s.select_one("article.post")
        body=article.select_one(".entry-content") if article else None
        if not body:raise ValueError("index_layout_changed")
        date=date_of(article.select_one("time.entry-date.published"))
        if listing_published and date!=listing_published:raise ValueError("publication_date_conflict")
        h=article.select_one("h1.entry-title,h2.entry-title,.entry-content h2.wp-block-heading")
        title=h.get_text(" ",strip=True) if h else listing_title
        if not title:raise ValueError("missing_title")
        for x in body.select(".entry-meta"):x.decompose()
        text=body.get_text("\n",strip=True)
        if len(text)<100:raise ValueError("empty_or_unparsed")
        return [("body",url,title,date,text)]
    m=LIST.fullmatch(u.path)
    if not m:return None
    rows=[];dates=[];seen=set()
    for article in s.select("article.post"):
        day=date_of(article.select_one("time.entry-date.published"));dates.append(day)
        h=article.select_one("h2.entry-title a[href]")
        if not h or not h.get_text(" ",strip=True):
            if not since or day>=since:rows.append(("scope_gap",url,"CWC archive entry missing title",day,""))
            continue
        d=urlsplit(urljoin(url,h["href"]))
        if d.scheme!="https" or d.hostname!=u.hostname or d.query or d.fragment or not DETAIL.fullmatch(d.path):continue
        if d.geturl() in seen:continue
        seen.add(d.geturl())
        if since and day<since:continue
        rows.append(("doc",d.geturl(),h.get_text(" ",strip=True),day,""))
    if not dates:raise ValueError("index_layout_changed")
    if not rows:rows.append(("scope_gap",url,"Latest listed CWC publication "+max(dates)+"; no newer listed item in window",since or "",""))
    if not since or min(dates)>=since:
        page=int(m.group(1) or 1)+1
        for a in s.select("a[href]"):
            dest=urlsplit(urljoin(url,a["href"]))
            if dest.hostname==u.hostname and dest.path==f"/category/news/page/{page}/" and not dest.query and not dest.fragment:
                rows.append(("page",dest.geturl(),"","",""));break
    return rows
