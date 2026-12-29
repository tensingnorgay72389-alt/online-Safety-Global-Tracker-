"""Australian Human Rights Commission president's public publication archive.

Publisher copyright page licenses Commission text CC BY 4.0; preserve the
Commission attribution and original URL, omit images and third-party assets.
The president's archive is not an eSafety or parliamentary coverage substitute.
"""
from datetime import datetime
from urllib.parse import urlsplit, urljoin, parse_qs
import re
from bs4 import BeautifulSoup

BASE = "https://humanrights.gov.au"
SEED = BASE + "/about-us/our-people/president-hugh-de-kretser/speeches-by-hugh-de-kretser"
PAGE_PARAM = "result_77957_result_page"
DETAIL = re.compile(r"/about-us/media-centre/(?:articles|speeches|opinion-pieces|media-releases)/[^/]+(?:/[^/]+)*")
DATE = re.compile(r"(?<!\d)\d{1,2} (?:January|February|March|April|May|June|July|August|September|October|November|December) \d{4}(?!\d)")
def stamp(s):
    try: return datetime.strptime(s, "%d %B %Y").date().isoformat()
    except ValueError: raise ValueError("missing_publication_date") from None
def parse(url,data,listing_title="",listing_published="",since=None):
    u=urlsplit(url)
    if u.scheme!="https" or u.hostname!="humanrights.gov.au" or u.fragment: return None
    s=BeautifulSoup(data,"html.parser")
    main=s.select_one("main")
    if main is None: raise ValueError("index_layout_changed")
    if DETAIL.fullmatch(u.path) and not u.query:
        title_node=main.select_one("h1")
        if title_node is None:raise ValueError("missing_title")
        title=title_node.get_text(" ",strip=True)
        header=title_node.parent
        content=main.select_one("section#readspeaker-content")
        if content is None:raise ValueError("index_layout_changed")
        dates={stamp(x) for x in DATE.findall(header.get_text(" ",strip=True))}
        if not dates:
            fields=content.get_text(" ",strip=True)[:500]
            explicit=re.search(r"(?:Publish date|(?<= )Date)\s*:\s*("+DATE.pattern+r")",fields)
            if explicit:dates={stamp(explicit[1])}
            else:
                dates={x.get("content","") for x in s.select('meta[name="speechDate"]') if re.fullmatch(r"\d{4}-\d{2}-\d{2}",x.get("content",""))}
                if len(dates)==1:
                    try:datetime.fromisoformat(next(iter(dates)))
                    except ValueError:raise ValueError("missing_publication_date") from None
        if len(dates)!=1:raise ValueError("missing_publication_date")
        day=dates.pop()
        if listing_published and listing_published!=day:raise ValueError("publication_date_conflict")
        # A monthly message labeled January 1 but titled July/December is
        # a real publisher metadata discrepancy, not an exact publication.
        monthly=re.search(r"(?:message\s*\|\s*)(?:[^|]*\|\s*)?(January|February|March|April|May|June|July|August|September|October|November|December) (\d{4})$",title,re.I)
        if monthly:
            expected_month=datetime.strptime(monthly[1].title()+" "+monthly[2],"%B %Y").strftime("%Y-%m")
            if day[:7]!=expected_month:raise ValueError("publication_date_conflict")
        # No photos, supplements or external linked text are copied.
        for el in content.select("script,style,figure,iframe,video,nav"): el.decompose()
        body=content.get_text("\n",strip=True)
        if len(body)<100:raise ValueError("empty_or_unparsed")
        return [("body",url,title,day,body+"\n© Australian Human Rights Commission 2026. Licence: CC BY 4.0 (Commission material only).")]
    if u.path!=urlsplit(SEED).path:return None
    params=parse_qs(u.query)
    if params and (set(params)!={PAGE_PARAM} or len(params[PAGE_PARAM])!=1 or not params[PAGE_PARAM][0].isdigit()):
        return None
    page=int(params.get(PAGE_PARAM,["1"])[0])
    dates=[];rows=[];seen=set()
    for a in main.select("h3 a[href]"):
        dest=urlsplit(urljoin(url,a["href"]))
        if dest.scheme!="https" or dest.hostname!=u.hostname or dest.query or dest.fragment or not DETAIL.fullmatch(dest.path):continue
        card=a.parent.parent.get_text(" ",strip=True)
        match=re.search(DATE.pattern+r"$",card)
        if not match:
            rows.append(("scope_gap",dest.geturl(),"AHRC card date unavailable",since or "",""));continue
        day=stamp(match.group());title=a.get_text(" ",strip=True)
        dates.append(day)
        if not title or dest.geturl() in seen: continue
        seen.add(dest.geturl())
        rows.append(("metadata",dest.geturl(),title,day,""))
        if not since or day>=since: rows.append(("doc",dest.geturl(),title,day,""))
    if not dates:raise ValueError("index_layout_changed")
    if not since or min(dates)>=since:
        for a in main.select("a[href]"):
            dest=urlsplit(urljoin(url,a["href"]))
            if dest.scheme=="https" and dest.hostname==u.hostname and dest.path==u.path and parse_qs(dest.query)=={PAGE_PARAM:[str(page+1)]} and not dest.fragment:
                rows.append(("page",dest.geturl(),"","",""));break
    return rows
