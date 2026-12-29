"""US Senate Judiciary's public majority and minority press archives."""
from datetime import datetime
import re
from urllib.parse import parse_qs, urljoin, urlsplit
from bs4 import BeautifulSoup
ROOT="https://www.judiciary.senate.gov"
SEEDS=(ROOT+"/press/majority", ROOT+"/press/minority")
ARTICLE=re.compile(r"/press/(rep|dem)/releases/[a-z0-9-]+")

def parse(url,data,since=None,listing_published=""):
    p=urlsplit(url)
    if p.scheme!="https" or p.hostname!="www.judiciary.senate.gov" or p.fragment:return None
    soup=BeautifulSoup(data,"html.parser")
    if ARTICLE.fullmatch(p.path) and not p.query:
        title=soup.select_one("h1.Heading--h1")
        body=soup.select_one(".PageContent .js-press-release")
        times=soup.select("time.Heading--time[datetime]")
        if not title or not body or len(times)!=1:raise ValueError("index_layout_changed")
        try:d=datetime.strptime(times[0]["datetime"],"%B %d, %Y").date().isoformat()
        except ValueError:raise ValueError("missing_publication_date") from None
        if listing_published and d!=listing_published:raise ValueError("publication_date_conflict")
        text=body.get_text("\n",strip=True)
        if len(text)<100:raise ValueError("empty_or_unparsed")
        return [("body",url,title.get_text(" ",strip=True),d,text)]
    if ROOT+p.path not in SEEDS:return None
    q=parse_qs(p.query); key="pagenum_rs"
    if q and (set(q)!={key} or len(q[key])!=1 or not q[key][0].isdigit()):raise ValueError("index_layout_changed")
    current=int(q.get(key,["1"])[0])
    result=[];seen=set();dates=[]
    for card in soup.select(".ArticleBlock"):
        a=card.select_one("a.ArticleBlockLink[href]");dt=card.select_one(".Heading--time")
        if not a or not dt:raise ValueError("index_layout_changed")
        target=urljoin(url,a["href"]);u=urlsplit(target)
        m=ARTICLE.fullmatch(u.path)
        if u.scheme!="https" or u.hostname!=p.hostname or not m or m[1]!=("rep" if p.path.endswith("majority") else "dem") or target in seen:raise ValueError("index_layout_changed")
        try:d=datetime.strptime(dt.get_text(strip=True),"%m.%d.%Y").date().isoformat()
        except ValueError:raise ValueError("missing_publication_date") from None
        dates.append(d);seen.add(target);result.append(("doc",target,a.get_text(" ",strip=True),d,""))
    if not result:raise ValueError("index_layout_changed")
    if current==1 and since and max(dates)<since:
        result.append(("scope_gap",url,"Latest listed press release predates window; completeness unverified",since,""))
    if not since or min(dates)>=since:
        for a in soup.select("a[href]"):
            target=urljoin(url,a["href"]);u=urlsplit(target)
            if u.hostname==p.hostname and u.path==p.path and parse_qs(u.query)=={key:[str(current+1)]} and not any(r[1]==target for r in result):
                result.append(("page",target,"","",""))
    return result
