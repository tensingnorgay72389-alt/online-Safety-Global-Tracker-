"""Public Philippine source helpers: exact dated research archives and journal pages.

Journals are official proceedings summaries, not necessarily verbatim transcripts.
Never infer a posting date from the sitting or a file name alone.
"""
from datetime import datetime
from urllib.parse import parse_qs, urljoin, urlsplit
import re

PIDS_HOSTS = {"pids.gov.ph", "www.pids.gov.ph"}
PIDS_PRESS = "/content/public/search-contenttype"
MONTH = r"(?:January|February|March|April|May|June|July|August|September|October|November|December)"
WEEKDAY = r"(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)"
JOURNAL_PAGE = re.compile(r"\[page (\d+)\]\n(.*?)(?=\[page \d+\]|\Z)", re.S)


def date_label(value):
    for fmt in ("%b %d, %Y", "%B %d, %Y"):
        try:
            return datetime.strptime(value.strip(), fmt).date().isoformat()
        except ValueError:
            continue
    return ""


def pids_key(url):
    p=urlsplit(url)
    if p.scheme!="https" or p.hostname not in PIDS_HOSTS or p.path.rstrip("/")!=PIDS_PRESS:
        return None
    q=parse_qs(p.query)
    if q.get("contenttype")!=["news"] or q.get("category")!=["press-releases"] or set(q)-{"contenttype","category","page","per-page"}:
        return None
    try:
        page=int(q.get("page",["1"])[0])
        per=int(q.get("per-page",["15"])[0])
        return page if 1<=page<=10000 and per==15 else None
    except (ValueError,IndexError):
        return None


def pids_list(url,soup,since=None):
    page=pids_key(url)
    if page is None:
        return None
    rows=[];seen=set()
    for card in soup.select(".card-content"):
        a=card.select_one(".card-title a[href]")
        if not a:continue
        link=urljoin(url,a["href"]);p=urlsplit(link)
        if p.scheme!="https" or p.hostname not in PIDS_HOSTS or not re.fullmatch(r"/details/news/press-releases/[^/]+",p.path):
            continue
        if link in seen:raise ValueError("index_layout_changed")
        seen.add(link)
        stamp=card.select_one(".card-date")
        date=date_label(stamp.get_text(" ",strip=True)) if stamp else ""
        rows.append(("doc",link,a.get_text(" ",strip=True),date,""))
    if not rows:raise ValueError("index_layout_changed")
    dates=[r[3] for r in rows]
    # Stop only on entirely dated, non-increasing results crossing cutoff.
    boundary=bool(since and all(dates) and dates==sorted(dates,reverse=True) and min(dates)<since)
    if not boundary:
        a=soup.select_one(".pagination li.next a[href]")
        if a:
            target=urljoin(url,a["href"])
            if pids_key(target)!=page+1:raise ValueError("index_layout_changed")
            rows.append(("page",target,"Next PIDS press release page","",""))
        elif not soup.select_one(".pagination li.next.disabled"):
            rows.append(("scope_gap",url,"No verified pagination boundary",since or "",""))
    return rows


def pids_detail(url,soup):
    p=urlsplit(url)
    if p.hostname not in PIDS_HOSTS or not re.fullmatch(r"/details/news/press-releases/[^/]+",p.path):
        return None
    head=soup.select_one("h1.page-title")
    content=soup.select_one(".container-content")
    date=""
    for label in soup.select(".sidebar-links label"):
        if label.get_text(" ",strip=True)=="Date Published":
            node=label.find_next_sibling("div")
            date=date_label(node.get_text(" ",strip=True)) if node else ""
            break
    if not head or not content or not date:
        raise ValueError("index_layout_changed")
    for tag in content.select("script,style,form,nav"):tag.decompose()
    body=content.get_text("\n",strip=True)
    if len(body)<50:raise ValueError("empty_or_unparsed")
    return [("body",url,head.get_text(" ",strip=True),date,body)]


def journal_kind(url):
    p=urlsplit(url)
    if p.hostname=="docs.congress.hrep.online" and re.fullmatch(r"/legisdocs/journals_\d+/J\d+-\dRS-\d{8}[.]pdf",p.path,re.I):
        return "House"
    if p.hostname in {"senate.gov.ph","www.senate.gov.ph"} and p.path.startswith("/legacy/lis_bills/") and p.path.lower().endswith(".pdf"):
        return "Senate"
    return ""


def journal_range(url,body):
    chamber=journal_kind(url)
    if not chamber:return None
    head=body[:3500]
    title=re.search(r"\b(?:JOURNAL\s+NO[.]?|SESSION\s+NO[.]?)\s*(\d+)",head,re.I)
    if not title or not re.search(r"\bJOURNAL\b",head,re.I):
        return None
    # Actual publisher formats, e.g. November 23 to 25, 2026 or September 7 & 8, 2026.
    match=re.search(rf"({MONTH})\s+(\d{{1,2}})\s*(?:to|&|and|[-–])\s*(\d{{1,2}}),?\s*(20\d{{2}})",head,re.I)
    if match:
        start=date_label(f"{match[1]} {match[2]}, {match[4]}")
        end=date_label(f"{match[1]} {match[3]}, {match[4]}")
    else:
        single=re.search(rf"{WEEKDAY},?\s+({MONTH})\s+(\d{{1,2}})[,.]?\s*(20\d{{2}})",head,re.I)
        if not single:return None
        start=end=date_label(f"{single[1]} {single[2]}, {single[3]}")
    if not start or not end or start>end:return None
    if chamber=="House":
        # Filename is a check only, never date evidence. Reject inconsistencies.
        m=re.search(r"-(\d{8})[.]pdf$",urlsplit(url).path,re.I)
        if m and m[1]!=start.replace("-",""):return None
    return chamber,title[1],start,end


def journal_header(url,body):
    meta=journal_range(url,body)
    if not meta:return "",""
    chamber,n,start,end=meta
    return f"Philippines {chamber} journal {n} · sitting {start} to {end} · posting date unverified",end


def journal_page_dates(url,body):
    meta=journal_range(url,body)
    if not meta:return None
    _,_,start,end=meta;out={}
    for m in JOURNAL_PAGE.finditer(body):
        n,part=m.groups()
        head=part[:380]
        dates=set()
        for match in re.finditer(rf"{WEEKDAY},?\s+({MONTH})\s+(\d{{1,2}})[,.]?\s*(20\d{{2}})",head,re.I):
            stamp=date_label(f"{match[1]} {match[2]}, {match[3]}")
            if start<=stamp<=end:dates.add(stamp)
        if len(dates)==1:stamp=next(iter(dates))
        elif not dates and n in ("1","2","3") and "CALL TO ORDER" in part[:1400].upper():
            # The opening procedural page belongs to the first sitting.
            stamp=start
        else:stamp=""
        out[n]=stamp
    return out


def lawphil_index_key(url):
    p=urlsplit(url)
    if p.hostname!="lawphil.net":return None
    m=re.fullmatch(r"/(executive/execord/eo|statutes/repacts/ra)(20\d{2})/(?:eo|ra)\2[.]html",p.path)
    if not m:return None
    return ("eo" if m[1].endswith("eo") else "ra",m[2])


def lawphil_windows(url,since,until):
    key=lawphil_index_key(url)
    if not key:return None
    stem="executive/execord/eo" if key[0]=="eo" else "statutes/repacts/ra"
    return [f"https://lawphil.net/{stem}{year}/{key[0]}{year}.html" for year in range(int(until[:4]),int(since[:4])-1,-1)]


def lawphil_list(url,soup,since=None):
    """Legal-text mirror, not issuer or proof of current official coverage."""
    key=lawphil_index_key(url)
    if not key:return None
    form,year=key;rows=[];seen={}
    for tr in soup.select("tr.xy"):
        cells=tr.find_all("td",recursive=False)
        if len(cells)<3:continue
        a=cells[0].select_one("a")
        if not a:continue
        label=a.get_text(" ",strip=True)
        n=re.search(r"(?:Executive Order|Republic Act|IRR) No[.]?\s*(\d+)",label,re.I)
        dates=re.findall(rf"{MONTH}\s+\d{{1,2}},\s*20\d{{2}}",cells[0].get_text(" ",strip=True),re.I)
        if not n or len(dates)!=1:continue
        stamp=date_label(dates[0])
        if not stamp or stamp[:4]!=year:raise ValueError("index_layout_changed")
        filekind="i" if label.upper().startswith("IRR") else form
        valid=re.compile(rf"{filekind}_{n[1]}_{year}[.](?:pdf|html)")
        html=a.get("href","")
        pdf=cells[2].select_one("a[href]")
        ref=html if valid.fullmatch(html) else (pdf.get("href","") if pdf else "")
        if not valid.fullmatch(ref):raise ValueError("index_layout_changed")
        link=urljoin(url,ref)
        if link in seen:
            if seen[link]!=stamp:raise ValueError("publication_date_conflict")
            continue
        seen[link]=stamp
        rows.append(("doc",link,label+" · mirror-listed approval/signing date · "+cells[1].get_text(" ",strip=True),stamp,""))
    if not rows:raise ValueError("index_layout_changed")
    # A mirror whose entire annual index is older than this sweep cannot establish
    # absence of current legal action. Explicitly flag a publication-lag gap.
    if since and max(x[3] for x in rows)<since:
        rows.append(("scope_gap",url,"Legal-text mirror index stale; issuer publication window unverified",since,""))
    return rows


def lawphil_detail(url,soup):
    p=urlsplit(url)
    m=re.fullmatch(r"/(executive/execord/eo|statutes/repacts/ra)(20\d{2})/(eo|ra)_(\d+)_\2[.]html",p.path)
    if p.hostname!="lawphil.net" or not m:return None
    area=soup.select_one("blockquote")
    if not area:raise ValueError("index_layout_changed")
    body=area.get_text("\n",strip=True)
    h=re.search(rf"(?:EXECUTIVE ORDER|REPUBLIC ACT)\s+NO[.]?\s*{m[4]}\s*,\s*({MONTH}\s+\d{{1,2}},\s*20\d{{2}})",body[:1500],re.I)
    date=date_label(h[1]) if h else ""
    if not date:raise ValueError("index_layout_changed")
    return [("body",url,("Executive Order" if m[3]=="eo" else "Republic Act")+f" No. {m[4]} · mirror text · signed/approval date",date,body)]

# NPC WordPress announcement categories expose dated cards independently of
# the intermittently inaccessible legacy newsroom. Do not treat a stale
# category as proof that the agency issued nothing.
NPC_HOSTS={"privacy.gov.ph","www.privacy.gov.ph"}
NPC_CATEGORIES={"press-statement","public-advisory","news-and-events/press-releases"}

def npc_index_key(url):
    p=urlsplit(url)
    if p.scheme!="https" or p.hostname not in NPC_HOSTS or p.query:return None
    m=re.fullmatch(r"/category/(press-statement|public-advisory|news-and-events/press-releases)(?:/page/(\d+))?/?",p.path)
    if not m:return None
    n=int(m[2] or 1)
    return (m[1],n) if 1<=n<=10000 else None

def npc_listing(url,soup,since=None):
    key=npc_index_key(url)
    if key is None:return None
    rows=[];seen=set()
    for a in soup.select("li h2 a[rel=bookmark][href]"):
        card=a.find_parent("li")
        stamp=card.select_one("time") if card else None
        if not stamp:raise ValueError("missing_publication_date")
        date=stamp.get("datetime","")
        if not re.fullmatch(r"20\d{2}-\d{2}-\d{2}",date):raise ValueError("missing_publication_date")
        try:datetime.fromisoformat(date)
        except ValueError:raise ValueError("missing_publication_date")
        link=urljoin(url,a["href"]);p=urlsplit(link)
        if p.scheme!="https" or p.hostname not in NPC_HOSTS or not re.fullmatch(r"/[a-z0-9-]+/?",p.path):raise ValueError("index_layout_changed")
        if link in seen:raise ValueError("index_layout_changed")
        seen.add(link);rows.append(("doc",link,a.get_text(" ",strip=True),date,""))
    if not rows:raise ValueError("index_layout_changed")
    dates=[r[3] for r in rows]
    if since and max(dates)<since:
        rows.append(("scope_gap",url,"NPC category latest displayed publication predates collection window",since,""))
    elif not(since and dates==sorted(dates,reverse=True) and min(dates)<since):
        next_links=[a for a in soup.select("a[href]") if re.match(r"^Next\b",a.get_text(" ",strip=True),re.I)]
        if next_links:
            target=urljoin(url,next_links[0]["href"])
            if npc_index_key(target)!=(key[0],key[1]+1):raise ValueError("index_layout_changed")
            rows.append(("page",target,"Next NPC archive page","",""))
    return rows

def npc_detail(url,soup):
    p=urlsplit(url)
    if p.scheme!="https" or p.hostname not in NPC_HOSTS or not re.fullmatch(r"/[a-z0-9-]+/?",p.path):return None
    box=soup.select_one(".singlepage .content")
    if box is None:return None
    title=box.select_one("h2.heading")
    stamp=box.select_one(".news_date time")
    if not title or not stamp:raise ValueError("missing_publication_date")
    # NPC detail datetime is malformed (year, month abbreviation, weekday);
    # use the visible first publication date, not the subsequent edit date.
    match=re.match(rf"({MONTH})\s+(\d{{1,2}}),\s*(20\d{{2}})\b",stamp.get_text(" ",strip=True))
    day=date_label(f"{match[1]} {match[2]}, {match[3]}") if match else ""
    if not day:raise ValueError("missing_publication_date")
    headline=title.get_text(" ",strip=True)
    for tag in box.select("script,style,form,nav, .news_date, h2.heading"):tag.decompose()
    body=box.get_text("\n",strip=True)
    if not body:raise ValueError("empty_or_unparsed")
    return [("body",url,headline,day,body)]
