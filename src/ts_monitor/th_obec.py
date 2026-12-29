"""Thai Office of the Basic Education Commission public executive news.

The published category cards carry titles but no dates. Retrieve a bounded
front archive as leads; publication dates come only from original articles.
"""
import re
from urllib.parse import unquote, urlsplit
from .th_house import tp_date

ROOT="https://www.obec.go.th"
CATEGORY_PATH="/category/ช่าวสารกิจกรรมรายวันขอ/"
CATEGORY=ROOT+"/category/%e0%b8%8a%e0%b9%88%e0%b8%b2%e0%b8%a7%e0%b8%aa%e0%b8%b2%e0%b8%a3%e0%b8%81%e0%b8%b4%e0%b8%88%e0%b8%81%e0%b8%a3%e0%b8%a3%e0%b8%a1%e0%b8%a3%e0%b8%b2%e0%b8%a2%e0%b8%a7%e0%b8%b1%e0%b8%99%e0%b8%82%e0%b8%ad/"

def safe_article(url):
    u=urlsplit(url)
    return (u.scheme=="https" and u.netloc=="www.obec.go.th" and not u.query and not u.fragment
            and re.fullmatch(r"/[ก-๎0-9a-zA-Z_-]+/",unquote(u.path)) is not None
            and re.search(r"[ก-๎]",unquote(u.path)) is not None)

def parse(url,soup,detail=False,listed=""):
    u=urlsplit(url);path=unquote(u.path)
    if u.scheme!="https" or u.netloc!="www.obec.go.th" or u.query or u.fragment:return None
    if path==CATEGORY_PATH:
        out=[];seen=set()
        for card in soup.select(".category1__post"):
            a=card.select_one("a.text-decoration-none[href]")
            if not a or not safe_article(a["href"]):continue
            dest=a["href"];title=a.get_text(" ",strip=True)
            if title and dest not in seen:
                seen.add(dest);out.append(("doc",dest,title,"",""))
        if not out:raise ValueError("index_layout_changed")
        out.append(("scope_gap",url,"Executive news front archive only. Dates require original articles; older pagination is not certified.","",""))
        return out
    if detail and safe_article(url):
        title=soup.select_one("h1.article__title")
        body=soup.select_one(".articlecontent__body")
        stamps={tp_date(n.parent.get_text(" ",strip=True)) for n in soup.select(".articleextension__detail .icofont-clock-time")}
        stamps.discard("")
        if not title or not body or len(stamps)!=1:raise ValueError("index_layout_changed")
        stamp=stamps.pop()
        if listed and listed!=stamp:raise ValueError("publication_date_conflict")
        text=body.get_text("\n",strip=True)
        if len(text)<80:return [("scope_gap",url,"Executive article body unavailable",stamp,"")]
        return [("body",url,title.get_text(" ",strip=True),stamp,text)]
    return None
