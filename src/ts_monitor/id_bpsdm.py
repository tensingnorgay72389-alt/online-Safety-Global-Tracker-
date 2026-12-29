"""Official regional Komdigi training-center news archives.

Use dated publisher cards and the article's own dateline; never interpret a
local education event as a new statute or treat the regional source as complete
national ministry coverage.
"""
from datetime import date
import re
from urllib.parse import parse_qs, urljoin, urlsplit
from bs4 import BeautifulSoup

BASE = "https://bpsdm.komdigi.go.id"
SEEDS = tuple(BASE + "/upt/" + city + "/berita-berita-5.htm" for city in ("medan", "yogyakarta"))
MONTH = {n.lower(): i for i,n in enumerate("Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember".split(),1)}
PAT = re.compile(r"(?i)(\d{1,2})\s+(" + "|".join(MONTH) + r")\s+(20\d{2})")
DETAIL = re.compile(r"/upt/(medan|yogyakarta)/berita-[a-z0-9-]+-5-\d+")
def stamp(text):
    m=PAT.search(text)
    if not m: raise ValueError("missing_publication_date")
    return date(int(m[3]),MONTH[m[2].lower()],int(m[1])).isoformat()

def parse(url,data,listing_published="",since=None):
    u=urlsplit(url)
    if u.scheme!="https" or u.hostname!="bpsdm.komdigi.go.id" or u.fragment:return None
    if not re.match(r"/upt/(?:medan|yogyakarta)/",u.path):return None
    s=BeautifulSoup(data,"html.parser")
    if DETAIL.fullmatch(u.path) and not u.query:
        heading=s.select_one(".site-cover .post-entry h1")
        content=s.select_one(".post-content-body")
        if not heading or not content:raise ValueError("index_layout_changed")
        first=next((p.get_text(" ",strip=True) for p in content.select("p") if p.get_text(" ",strip=True)), "")
        dateline=stamp(first[:100])
        if not re.match(r"(?i)^(medan|yogyakarta),\s*",first):raise ValueError("missing_publication_date")
        if listing_published and dateline>listing_published:raise ValueError("publication_date_conflict")
        body=content.get_text("\n",strip=True)
        if len(body)<150:raise ValueError("empty_or_unparsed")
        return [("body",url,heading.get_text(" ",strip=True),listing_published or dateline,body)]
    q=parse_qs(u.query)
    if url not in SEEDS and not (u.path in ("/upt/medan/","/upt/yogyakarta/") and q.get("mod")==["berita"] and q.get("cid")==["5"] and len(q.get("page",[]))==1 and q["page"][0].isdigit()):return None
    result,seen,dates=[],set(),[]
    for link in s.select("h2 a[href]"):
        target=urljoin(url,link["href"]); p=urlsplit(target)
        if p.hostname!="bpsdm.komdigi.go.id" or not DETAIL.fullmatch(p.path):continue
        if target in seen:raise ValueError("index_layout_changed")
        seen.add(target)
        card=link.parent.parent
        node=card.select_one("span.date")
        if not node:raise ValueError("missing_publication_date")
        d=stamp(node.get_text(" ",strip=True));dates.append(d)
        title=link.get("title","").removeprefix("Berita: ") or link.get_text(" ",strip=True)
        result.append(("doc",target,title,d,""))
    if not result:raise ValueError("index_layout_changed")
    if not since or min(dates)>=since:
        current=int(q.get("page",["1"])[0])
        for a in s.select("a[href]"):
            target=urljoin(url,a["href"]);p=urlsplit(target);tq=parse_qs(p.query)
            if p.hostname==u.hostname and p.path==(u.path if u.path.endswith("/") else u.path.rsplit("/",1)[0]+"/") and tq=={"mod":["berita"],"cid":["5"],"page":[str(current+1)]}:
                if not any(r[1]==target for r in result):result.append(("page",target,"","",""))
    return result
