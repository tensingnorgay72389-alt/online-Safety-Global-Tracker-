"""Native public news archive of Türkiye's Transport and Infrastructure Ministry.

Ordinary GET only, documented HTML navigation. No API, cookie, search form
submission, or assumption that a dated archive is complete.
"""
import re
from urllib.parse import urlsplit, urljoin, parse_qs

HOST = "www.uab.gov.tr"

def text(el):
    return " ".join(el.stripped_strings) if el else ""

def _parts(url):
    p = urlsplit(url)
    if p.scheme != "https" or p.hostname != HOST or p.username or p.password or p.port not in (None,443) or p.fragment:
        return "", {}
    return p.path.rstrip("/"), parse_qs(p.query, keep_blank_values=True)

def _page(url):
    path,q=_parts(url)
    if path!="/haberler":return None
    if not q:return 1
    if set(q)=={"page"} and len(q["page"])==1 and re.fullmatch(r"[1-9]\d*",q["page"][0]):
        return int(q["page"][0])
    return None

def _article(url):
    path,q=_parts(url)
    return bool(not q and re.fullmatch(r"/haberler/[a-z0-9][a-z0-9-]*",path))

def index(url,soup,since,until):
    page=_page(url)
    if page is None:return None
    from .tr_parliament import day,in_window
    cards=soup.select(".news-list .news-box > a[href]")
    if not cards:raise ValueError("index_layout_changed")
    rows=[]; seen={}; stamps=[]; uncertain=False
    for a in cards:
        target=urljoin(url,a["href"])
        title=text(a.select_one(".title"))
        if not _article(target) or not title:
            uncertain=True
            continue
        stamp=day(text(a.select_one(".date")))
        if target in seen:
            if seen[target]!=stamp:
                raise ValueError("publication_date_conflict")
            continue
        seen[target]=stamp
        issuer="Türkiye Transport and Infrastructure Ministry · "
        if not stamp:
            rows.append(("undated",target,issuer+title,"",""));uncertain=True
            continue
        stamps.append(stamp)
        rows.append(("doc" if in_window(stamp,since,until) else "metadata",target,issuer+title,stamp,""))
    if not seen:raise ValueError("index_layout_changed")
    # Follow the observed next-page anchor, not the sticky featured item or
    # arbitrary page-number links. Stop only at a proven earlier-date boundary.
    ordered=stamps==sorted(stamps,reverse=True)
    if uncertain or not ordered or not since or not stamps or min(stamps)>=since:
        next_links={urljoin(url,a["href"]) for a in soup.select(".pagination a[href]") if text(a)=="İleri" or a.get("title")=="İleri"}
        if len(next_links)>1:raise ValueError("index_layout_changed")
        if next_links:
            target=next_links.pop()
            if _page(target)!=page+1:raise ValueError("index_layout_changed")
            rows.append(("page",target,"Türkiye Transport and Infrastructure Ministry news archive","",""))
        else:
            # An absent next link can indicate the last page or broken layout.
            rows.append(("scope_gap",url+"#date-boundary-unverified","News archive ended before earlier date boundary was verified",since or "",""))
    if uncertain or not ordered:
        rows.append(("scope_gap",url+"#archive-order-unverified","Undated, unrecognized or nonchronological archive cards require review",since or "",""))
    return rows

def detail(url,soup,listing_title,listing_published):
    if not _article(url):return None
    from .tr_parliament import day
    blocks=[el for el in soup.select(".text-content") if el.select_one("h1")]
    block=blocks[0] if len(blocks)==1 else None
    if not block:raise ValueError("index_layout_changed")
    title=text(block.select_one("h1"))
    stamp=day(text(block.select_one(".date")))
    if not stamp:raise ValueError("missing_publication_date")
    if listing_published and listing_published!=stamp:raise ValueError("publication_date_conflict")
    lines=[text(el) for el in block.select("p,h2,h3,h4") if text(el)]
    body="\n".join(lines)
    if not title or len(body)<100:raise ValueError("index_layout_changed")
    return [("body",url,"Türkiye Transport and Infrastructure Ministry · "+title,stamp,body)]
