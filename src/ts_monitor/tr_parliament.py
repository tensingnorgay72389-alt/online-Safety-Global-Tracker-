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
    from .tr_uab import index as uab_index
    uab_rows=uab_index(url,soup,since,until)
    if uab_rows is not None:return uab_rows
    host,path,q=parsed(url)
    if host in GAZETTE and path=="/fihrist":return gazette_index(url,soup)
    if host!=HOST:return None
    if path in ("/yasama/kanun-teklifleri","/denetim/yazili-soru-onergeleri"):
        # The verified form shell requires an interactive DataTables
        # request. Ordinary requests did not return rows (rejection/null).
        # Never treat navigational links as an archive or claim success.
        if not soup.select_one('form[method="POST"]'):
            raise ValueError("index_layout_changed")
        return [("scope_gap",url,"Official search form accessible; record table retrieval unresolved",since or "","")]
    if path=="/gundem/gelenkagitlarliste":
        rows=[]; count=0
        for tr in soup.select(".tbmm-div-list tr"):
            cells=tr.select(":scope > td")
            if len(cells)<2: continue
            a=cells[0].select_one("a[href]")
            target=linked(url,a["href"]) if a else ""
            if not re.fullmatch(r"/gundem/gelenkagitdetay/[0-9a-f-]{36}",parsed(target)[1]):continue
            count+=1; stamp=day(txt(cells[1]))
            if not stamp:
                rows.append(("undated",target,"TBMM incoming-papers report date missing","",""));continue
            rows.append(("doc" if in_window(stamp,since,until) else "metadata",target,"TBMM incoming-papers register · "+txt(a),stamp,""))
        if not count:raise ValueError("index_layout_changed")
        if not q:
            # Explicit historical year links, no inferred IDs.
            for a in soup.select('a[href]'):
                target=linked(url,a["href"]); h,p,params=parsed(target)
                if p!="/gundem/gelenkagitlarliste" or not params.get("ortakdonemid") or not params.get("ortakyasamayiliid"):continue
                m=re.search(r"(\d+)\.\s*Dönem\s*(\d+)\.\s*Yasama Yılı",txt(a),re.I)
                if m and int(m[1])>=28 and year_overlaps(int(m[1]),int(m[2]),since,until):
                    if int(m[1])==28 and int(m[2])==5:continue # current list already loaded
                    rows.append(("page",target,txt(a),"",""))
        return rows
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
    from .tr_uab import detail as uab_detail
    uab_rows=uab_detail(url,soup,listing_title,listing_published)
    if uab_rows is not None:return uab_rows
    host,path,q=parsed(url)
    if host in GAZETTE and gazette_file(url) and path.endswith(".htm"):
        return gazette_detail(url,soup,listing_title,listing_published)
    if host==HOST and re.fullmatch(r"/gundem/gelenkagitdetay/[0-9a-f-]{36}",path):
        body="\n".join(txt(x) for x in soup.select("h1,h2,h3,h4,p") if txt(x))
        if "GELEN KAĞITLAR" not in body[:500].upper() or len(body)<150:raise ValueError("index_layout_changed")
        stamp=day(body[:500])
        if not stamp:raise ValueError("missing_publication_date")
        if listing_published and stamp!=listing_published:raise ValueError("publication_date_conflict")
        return [("body",url,listing_title or "TBMM incoming-papers register",stamp,
                 "[Official incoming-papers register. Clerk summaries and filing dates, not full original questions, debates or answers.]\n"+body),
                ("scope_gap",url+"#original-records-not-linked","Original question/bill/answer attachments not linked in this register",stamp,"")]
    if host==HOST and (re.fullmatch(r"/yasama/kanunteklifi/[0-9a-f-]{36}",path) or re.fullmatch(r"/denetim/yazili-soru-onergesi-detay/[0-9a-f-]{36}",path)):
        return legislative_detail(url,soup)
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
    if host in GAZETTE and gazette_file(url) and path.endswith(".pdf"):
        stamp=gazette_file(url)
        if listing_published and listing_published!=stamp:raise ValueError("publication_date_conflict")
        # Printed issue dates can be absent in scanned documents: the
        # positively matched dated index/attachment is sufficient, but a
        # conflicting explicit Gazette header is not.
        if re.search(r"Resm[iî] Gazete",body[:500],re.I):
            printed=day(body[:500])
            if printed and printed!=stamp:raise ValueError("publication_date_conflict")
        elif not listing_published:raise ValueError("missing_publication_date")
        return [("body",url,listing_title or "Official Gazette instrument",stamp,body)]
    if host==CDN and re.fullmatch(r"/kkbspublicfile/d\d+/y\d+/t[27]/webonergemetni/[0-9a-f-]{36}\.pdf",path):
        if not listing_published:raise ValueError("missing_publication_date")
        return [("body",url,listing_title,listing_published,body)]
    if not (host==HOST and re.fullmatch(r"/tutanaklar/tutanakgoster/\d+",path) or host==CDN and re.search(r"/tbmmweb/tutanak/\d+/\d+/\d+/(ham|basilmis|tam)/[^/]+\.pdf$",path)):
        return None
    stamp=pdf_date(body)
    if not stamp:raise ValueError("missing_publication_date")
    if listing_published and stamp!=listing_published:raise ValueError("publication_date_conflict")
    return [("body",url,listing_title or "TBMM full transcript",stamp,body)]


def legislative_detail(url,soup):
    """Link actual originals to explicit parliamentary filing/answer dates."""
    fields={}; links=[]
    for tr in soup.select("table tr"):
        cells=tr.select(":scope > td")
        if len(cells)==2:
            fields[txt(cells[0])]=txt(cells[1])
        for a in tr.select("a[href]"):
            target=linked(url,a["href"],CDN)
            if target and re.fullmatch(r"/KKBSPublicFile/D\d+/Y\d+/T[27]/WebOnergeMetni/[0-9a-f-]{36}\.pdf",urlsplit(target).path,re.I):
                links.append((txt(a),target,tr))
    filing=day(fields.get("Başkanlığa Geliş Tarihi",""))
    ref=fields.get("Esas Numarası","")
    if not filing or not ref:raise ValueError("index_layout_changed")
    is_bill="/yasama/" in urlsplit(url).path.lower()
    title=fields.get("Teklifin Başlığı" if is_bill else "Önergenin Özeti","")
    actor=fields.get("Önergenin Sahibi","")
    answerer=fields.get("Önergeyi Süre Dışı Cevaplayan","") or fields.get("Önergenin Muhatabı","")
    base=("TBMM bill " if is_bill else "TBMM question ")+ref+" · "+title
    rows=[]
    for label,target,tr in links:
        if label in ("Kanun Teklifinin Metni","Yazılı Soru Önergesinin Metni"):
            rows.append(("doc",target,base+" · original"+(" · "+actor if actor else ""),filing,""))
        elif not is_bill and "Cevap" in label:
            # Most late answers have explicit notification dates; on-time
            # answer register lists a receipt date in the fourth column.
            stamp=day(fields.get("Cevap Bildiriliş Tarihi",""))
            cells=tr.select(":scope > td")
            if len(cells)>=5:
                stamp=day(txt(cells[3])) or stamp
            if stamp:
                rows.append(("doc",target,base+" · government response · "+answerer,stamp,""))
            else:rows.append(("undated",target,base+" · response date unresolved","",""))
    if not rows:raise ValueError("index_layout_changed")
    if is_bill:
        referrals={}; decisions={}
        for tr in soup.select("table tr"):
            c=[txt(td) for td in tr.select(":scope > td")]
            if len(c)!=6 or c[0] not in ("Esas Komisyon","Tali Komisyon"):
                continue
            stamp=day(c[2])
            if stamp:
                referrals.setdefault(stamp,[]).append(" | ".join(c[:3]))
            # Use only explicit exit or decision dates from the docket. A status
            # label without such a date cannot create a new action event.
            for action_date,label in ((day(c[3]),"Committee exit"),(day(c[5]),"Committee decision")):
                if action_date:
                    decisions.setdefault(action_date,[]).append(" | ".join((label,c[0],c[1],c[4])))
        for stamp,committee_rows in sorted(referrals.items()):
            rows.append(("body",url,base+" · committee referral",stamp,
                         "Official TBMM bill docket; committee entry metadata (not debate or enacted law).\n"+
                         "\n".join((base,"Filed: "+filing,*committee_rows))))
        for stamp,committee_rows in sorted(decisions.items()):
            rows.append(("body",url,base+" · recorded committee action",stamp,
                         "Official TBMM bill docket; recorded committee action, not proof of enactment.\n"+
                         "\n".join((base,*committee_rows))))
    return rows

def gazette_windows(url,since,until):
    host,path,q=parsed(url)
    if host not in GAZETTE or path not in ("/arsiv","/fihrist") or q.get("tarih"):return None
    start=date.fromisoformat(since); current=date.fromisoformat(until); rows=[]
    while current>=start:
        rows.append("https://"+host+"/fihrist?"+urlencode({"tarih":current.isoformat()}))
        current-=timedelta(days=1)
    return rows

def gazette_file(url):
    host,path,_=parsed(url)
    if host not in GAZETTE:return ""
    m=re.fullmatch(r"/eskiler/(20\d{2})/(0[1-9]|1[012])/(20\d{2})(\d{2})(\d{2})[a-z0-9]*-\d+\.(?:htm|pdf)",path,re.I)
    if not m or m[1]!=m[3] or m[2]!=m[4]:return ""
    try:return date(int(m[3]),int(m[4]),int(m[5])).isoformat()
    except ValueError:return ""

def gazette_index(url,soup):
    host,path,q=parsed(url)
    stamp=day(txt(soup.select_one(".preview-title")))
    if not stamp or not q.get("tarih") or stamp!=q["tarih"]:
        raise ValueError("publication_date_conflict")
    rows=[];seen=set()
    for a in soup.select(".fihrist-item a[href]"):
        target=urldefrag(urljoin(url,a["href"]))[0]
        if urlsplit(target).scheme!="https" or gazette_file(target)!=stamp or target in seen:continue
        title=txt(a).lstrip("–—- ").strip()
        if not title:continue
        seen.add(target);rows.append(("doc",target,title,stamp,""))
    # Additional editions only if explicitly linked, never guess a suffix.
    for a in soup.select("a[href]"):
        target=urldefrag(urljoin(url,a["href"]))[0]
        h,p,params=parsed(target)
        if h in GAZETTE and p=="/fihrist" and params.get("tarih")==stamp and target!=url and "mükerrer" in txt(a).lower() and target not in seen:
            seen.add(target); rows.append(("page",target,txt(a),"",""))
    if not rows:raise ValueError("index_layout_changed")
    return rows

def gazette_detail(url,soup,listing_title,listing_published):
    stamp=gazette_file(url)
    if not stamp or not soup.body or soup.select_one(".preview-title"):raise ValueError("index_layout_changed")
    body=soup.body.get_text("\n",strip=True)
    printed=day(body[:500])
    if len(body)<180 or not re.search(r"Resm[iî] Gazete",body[:500],re.I):raise ValueError("index_layout_changed")
    if printed!=stamp or listing_published and listing_published!=stamp:raise ValueError("publication_date_conflict")
    return [("body",url,listing_title or "Official Gazette instrument",stamp,body)]
