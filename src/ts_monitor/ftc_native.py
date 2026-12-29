"""Federal Trade Commission monthly press archive and exact case records.

Scope to publisher-owned Drupal result cards and the matching full article,
never navigation/sidebar dates. A complaint publication date is a docket
posting date, not the court filing date. Distinguish pending allegations
from orders or settlements during downstream classification.
"""
import re
from datetime import date, datetime
from urllib.parse import urljoin, urlsplit, parse_qs
from bs4 import BeautifulSoup

ROOT="https://www.ftc.gov"
PRESS="/news-events/news/press-releases"
SEED=ROOT+PRESS
MONTH=re.compile(PRESS+r"/(20\d{2})/(0[1-9]|1[0-2])")
RELEASE=re.compile(PRESS+r"/20\d{2}/(?:0[1-9]|1[0-2])/[a-z0-9-]+")
CASE=re.compile(r"/legal-library/browse/cases-proceedings/[a-z0-9-]+")
PDF=re.compile(r"/system/files/ftc_gov/pdf/[a-zA-Z0-9_.-]+\.pdf")


def windows(url,since,until):
    if url!=SEED:return None
    lo,hi=date.fromisoformat(since),date.fromisoformat(until)
    if lo>hi:raise ValueError("publication_date_conflict")
    cur=date(lo.year,lo.month,1);end=date(hi.year,hi.month,1);out=[]
    while cur<=end:
        out.append(SEED+f"/{cur.year:04}/{cur.month:02}")
        cur=date(cur.year+(cur.month==12),cur.month%12+1,1)
    return out


def exact(url,pattern):
    u=urlsplit(url)
    return u.scheme=="https" and u.hostname=="www.ftc.gov" and not u.fragment and not u.query and bool(pattern.fullmatch(u.path))


def timestamp(scope):
    times=scope.select(".field--name-field-date time[datetime]")
    stamps={t["datetime"] for t in times}
    if len(stamps)!=1:raise ValueError("missing_publication_date" if not stamps else "publication_date_conflict")
    stamp=next(iter(stamps))
    try:return datetime.fromisoformat(stamp.replace("Z","+00:00")).date().isoformat()
    except ValueError:raise ValueError("missing_publication_date") from None


def listing(url,soup):
    u=urlsplit(url);m=MONTH.fullmatch(u.path)
    if u.hostname!="www.ftc.gov" or u.scheme!="https" or not m:return None
    q=parse_qs(u.query)
    if q and (set(q)!={"page"} or len(q["page"])!=1 or not q["page"][0].isdigit()):raise ValueError("index_layout_changed")
    cards=soup.select("main article.node--type-press-release.node--view-mode-search-result")
    if not cards:return [("scope_gap",url,"No dated press-release cards retrieved; month completeness unverified","","")]
    rows=[];seen=set()
    for card in cards:
        a=card.select_one("h3 a[href],h2 a[href]")
        if not a:raise ValueError("index_layout_changed")
        target=urljoin(ROOT,a["href"])
        stamp=timestamp(card)
        if not exact(target,RELEASE) or target in seen or not stamp.startswith(f"{m[1]}-{m[2]}-"):raise ValueError("index_layout_changed")
        seen.add(target);rows.append(("doc",target,a.get_text(" ",strip=True),stamp,""))
    for anchor in soup.select("main a[rel=next],main .pager__item--next a[href]"):
        target=urljoin(url,anchor["href"]);v=urlsplit(target);n=parse_qs(v.query)
        current=int(q.get("page",["0"])[0])
        if v.hostname!="www.ftc.gov" or v.scheme!="https" or v.path!=u.path or set(n)!={"page"} or n["page"]!=[str(current+1)]:raise ValueError("index_layout_changed")
        if not any(x[1]==target for x in rows):rows.append(("page",target,"","",""))
    return rows


def detail(url,soup,listed=""):
    if exact(url,RELEASE):
        article=soup.select_one("main article.node--type-press-release.node--view-mode-full")
        if not article:raise ValueError("index_layout_changed")
        ids=[c for c in article.get("class",[]) if re.fullmatch(r"node--\d+",c)]
        if len(ids)!=1:raise ValueError("index_layout_changed")
        banners=soup.select("article.node--type-press-release.node--view-mode-banner."+ids[0])
        if len(banners)!=1:raise ValueError("index_layout_changed")
        title=banners[0].select_one("h1");body=article.select_one(".field--name-body")
        if not title or not body:raise ValueError("index_layout_changed")
        stamp=timestamp(banners[0])
        if listed and listed[:10]!=stamp:raise ValueError("publication_date_conflict")
        text=body.get_text("\n",strip=True)
        if len(text)<100:raise ValueError("empty_or_unparsed")
        rows=[("body",url,title.get_text(" ",strip=True),stamp,text)]
        for a in [*article.select("a[href]"),*soup.select("main .view-ftc-press-release__block_1 a[href]")]:
            target=urljoin(ROOT,a["href"])
            if exact(target,CASE):
                # Case pages may have different filing/last-update dates.
                # Recheck the case itself without assuming announcement date.
                if not any(r[1]==target for r in rows):rows.append(("doc",target,a.get_text(" ",strip=True),"",""))
            elif exact(target,PDF) and not any(r[1]==target for r in rows):
                rows.append(("doc",target,a.get_text(" ",strip=True)+" | linked on announcement date",stamp,""))
        return rows
    if exact(url,CASE):
        article=soup.select_one("main article.node--type-case.node--view-mode-full")
        title=soup.select_one(".region-title h1,h1")
        if not article or not title:raise ValueError("index_layout_changed")
        summary=article.select_one(".field--name-body")
        if not summary:raise ValueError("empty_or_unparsed")
        name=title.get_text(" ",strip=True)
        last=timestamp(article) # Last Updated field, not case filing date
        rows=[("metadata",url,name+" | last updated",last,"")]
        timelines=soup.select("main article.node--type-case-timeline-item.node--view-mode-full")
        if not timelines:return rows+[("scope_gap",url,"Case chronology not retrieved; update date is not filing date",last,"")]
        for i,item in enumerate(timelines,1):
            stamp=timestamp(item)
            # Only timeline text and linked files establish docket postings.
            body=item.get_text("\n",strip=True)
            if body and len(body)>40:
                rows.append(("body",url+"#docket-posting-"+str(i),name+" | FTC docket posting",stamp,body))
            for a in item.select("a[href]"):
                target=urljoin(ROOT,a["href"])
                if exact(target,PDF) or exact(target,RELEASE):
                    if not any(r[1]==target for r in rows):
                        rows.append(("doc",target,a.get_text(" ",strip=True)+" | docket posting date",stamp,""))
        return rows
    return None


def parse(url,data):
    if not (MONTH.fullmatch(urlsplit(url).path) or exact(url,RELEASE) or exact(url,CASE)):return None
    soup=BeautifulSoup(data,"html.parser")
    return listing(url,soup) if MONTH.fullmatch(urlsplit(url).path) else detail(url,soup)
