"""Native Turkish parliament indexes and full-record attachments."""
from datetime import date, timedelta
from urllib.parse import urljoin, urlsplit, parse_qs, urlencode, urldefrag
import re
from bs4 import BeautifulSoup

ROOT = "https://www.tbmm.gov.tr"
HOST = "www.tbmm.gov.tr"
CDN = "cdn.tbmm.gov.tr"
GAZETTE = ("www.resmigazete.gov.tr", "resmigazete.gov.tr")
MONTHS = "ocak şubat mart nisan mayıs haziran temmuz ağustos eylül ekim kasım aralık".split()

def txt(el):
    return " ".join(el.stripped_strings) if el else ""

def day(value):
    s = re.sub(r"\s+", " ", value.replace("İ","i").lower())
    m = re.search(r"\b(\d{1,2})\s+("+"|".join(MONTHS)+r")\s+(20\d{2})\b", s)
    try:
        if m:
            return date(int(m[3]), MONTHS.index(m[2])+1, int(m[1])).isoformat()
        m = re.search(r"\b(\d{1,2})[./](\d{1,2})[./](20\d{2})\b", s)
        if m:
            return date(int(m[3]),int(m[2]),int(m[1])).isoformat()
    except ValueError:
        pass
    return ""

def parsed(url):
    p=urlsplit(url)
    return p.hostname,p.path.rstrip("/").lower(),{k.lower():v[0] for k,v in parse_qs(p.query).items() if len(v)==1}

def linked(url, href, host=HOST):
    target=urldefrag(urljoin(url,href))[0]
    p=urlsplit(target)
    return target if p.scheme=="https" and p.hostname==host and not p.username and not p.password else ""

def year_overlaps(term,year,since,until):
    # Term 28 year 2 starts Oct 1 2023. Do not extrapolate term
    # dates to a later electoral term; inspect its available years.
    if term!=28 or year==1:
        return term!=28 or not since or since<"2023-10-01"
    start=f"{2021+year}-10-01"  # year 5 = 2026
    end=f"{2022+year}-10-01"
    return (not since or since<end) and (not until or until>=start)

def in_window(stamp,since,until):
    return (not since or stamp>=since) and (not until or stamp<=until)

def index(url,soup,since,until):
    host,path,q=parsed(url)
    if host!=HOST:return None
    if path=="/tutanaklar/tutanakmetinleri":
        rows=[]
        for a in soup.select('a[href]'):
            target=linked(url,a["href"])
            h,p,params=parsed(target)
            if p!="/tutanaklar/donemintutanakmetinleri" or not re.fullmatch(r"\d+",params.get("donem","")) or not re.fullmatch(r"\d+",params.get("yasamayili","")):continue
            term,year=int(params["donem"]),int(params["yasamayili"])
            stamp=day(txt(a))
            # Older terms are not needed for the requested two-year history.
            if term<28 or not year_overlaps(term,year,since,until):continue
            rows.append(("page",target,txt(a),"",""))
        if not rows:raise ValueError("index_layout_changed")
        return list(dict.fromkeys(rows))
    if path=="/tutanaklar/komisyontutanaklari":
        rows=[]
        for a in soup.select('a[href]'):
            target=linked(url,a["href"])
            h,p,params=parsed(target)
            if p=="/tutanaklar/komisyontutanaklaridonemlistele" and re.fullmatch(r"\d+",params.get("kodu","")) and params.get("tur") in ("Ana","Alt"):
                rows.append(("page",target,txt(a),"",""))
        if not rows:raise ValueError("index_layout_changed")
        return list(dict.fromkeys(rows))
    if path=="/tutanaklar/komisyontutanaklaridonemlistele":
        rows=[]; recognized=0
        for a in soup.select('.tbmm-div-list a[href]'):
            target=linked(url,a["href"]); h,p,params=parsed(target)
            if p!="/tutanaklar/komisyontutanaklaridonemtutanaklari" or not all(re.fullmatch(r"\d+",params.get(k,"")) for k in ("kodu","donemkodu")) or params["kodu"]!=q.get("kodu"):continue
            recognized+=1
            if not re.fullmatch(r"\d+",params.get("yasamayili","")):continue
            term,year=int(params["donemkodu"]),int(params["yasamayili"])
            if term>=28 and year_overlaps(term,year,since,until): rows.append(("page",target,txt(a),"",""))
        if not recognized:raise ValueError("index_layout_changed")
        # No current-year record is shown; not proof that no meeting occurred.
        return rows or [("scope_gap",url,"No committee archive year is listed for the requested window",since or "","")]
    if path in ("/tutanaklar/donemintutanakmetinleri","/tutanaklar/komisyontutanaklaridonemtutanaklari"):
        plenary=path=="/tutanaklar/donemintutanakmetinleri"
        block=soup.select_one(".tbmm-div-list")
        if not block:raise ValueError("index_layout_changed")
        rows=[]; found=0
        for tr in block.select("tr"):
            a=next((a for a in tr.select("a[href]") if (parsed(linked(url,a["href"]))[1]=="/tutanaklar/tutanak" if plenary else re.fullmatch(r"/tutanaklar/tutanakgoster/\d+",parsed(linked(url,a["href"]))[1]))),None)
            if not a:continue
            target=linked(url,a["href"]); found+=1
            tds=tr.select(":scope > td")
            stamp=day(txt(tds[1])) if plenary and len(tds)>1 else day(txt(a))
            if not stamp:
                rows.append(("undated",target,"TBMM transcript date missing","",""));continue
            title=("TBMM plenary · "+txt(a)+" · "+txt(tds[2])) if plenary and len(tds)>2 else "TBMM committee · "+txt(block.select_one("b"))+" · "+stamp
            rows.append(("doc" if in_window(stamp,since,until) else "metadata",target,title,stamp,""))
        if not found:raise ValueError("index_layout_changed")
        return rows
    return None

def pdf_date(body):
    # Only header, not arbitrary dates elsewhere in a transcript.
    return day(body[:2400])

def detail(url,soup,listing_title,listing_published):
    host,path,q=parsed(url)
    if host==HOST and path in ("/tutanaklar/tutanak","/tutanaklar/sontutanak"):
        block=soup.select_one(".tbmm-div-list.tutanaklar")
        if not block:raise ValueError("index_layout_changed")
        # Source lists the same sitting in HTML, DOCX and PDF. Prefer the
        # verified full HTML to prevent triple document counts.
        links=[]
        for a in block.select("a[href]"):
            target=linked(url,a["href"],CDN)
            if target and re.search(r"/TbmmWeb/Tutanak/\d+/\d+/\d+/(?:Ham|Basilmis|Tam)/[^/]+\.html$",urlsplit(target).path,re.I):links.append(target)
        if not links:
            for a in block.select("embed[src],iframe[src]"):
                target=linked(url,a["src"],CDN)
                if target and re.search(r"/TbmmWeb/Tutanak/\d+/\d+/\d+/(?:Ham|Basilmis|Tam)/[^/]+\.pdf$",urlsplit(target).path,re.I):links.append(target)
        if len(set(links))!=1:raise ValueError("index_layout_changed")
        # SonTutanak can be undated; the actual header dates the document.
        return [("doc",links[0],listing_title or "TBMM plenary full transcript",listing_published,"")]
    if host==CDN and re.search(r"/tbmmweb/tutanak/\d+/\d+/\d+/(ham|basilmis|tam)/[^/]+\.html$",path):
        if not soup.body:raise ValueError("index_layout_changed")
        body="\n".join(txt(x) for x in soup.body.find_all(["p","h1","h2","tr"]) if txt(x) and (not x.find_parent("tr") or x.name=="tr"))
        if len(body)<400 or not re.search(r"TBMM|Türkiye Büyük Millet Meclisi",body[:3000],re.I):raise ValueError("index_layout_changed")
        stamp=pdf_date(body)
        if not stamp: raise ValueError("missing_publication_date")
        if listing_published and stamp!=listing_published:raise ValueError("publication_date_conflict")
        return [("body",url,listing_title or "TBMM plenary full transcript",stamp,body)]
    return None

def pdf_record(url,body,listing_title,listing_published):
    host,path,_=parsed(url)
    if not (host==HOST and re.fullmatch(r"/tutanaklar/tutanakgoster/\d+",path) or host==CDN and re.search(r"/tbmmweb/tutanak/\d+/\d+/\d+/(ham|basilmis|tam)/[^/]+\.pdf$",path)):
        return None
    stamp=pdf_date(body)
    if not stamp:raise ValueError("missing_publication_date")
    if listing_published and stamp!=listing_published:raise ValueError("publication_date_conflict")
    return [("body",url,listing_title or "TBMM full transcript",stamp,body)]
