"""Native JDIH public HTML catalogue; upload dates are not legislative dates."""
from . import request_budget
from datetime import datetime
from urllib.parse import urlsplit, parse_qs
import re,time
from threading import Lock
from urllib.request import Request,build_opener,HTTPRedirectHandler
from urllib.robotparser import RobotFileParser
from bs4 import BeautifulSoup

HOST="jdih.komdigi.go.id"
BASE="https://"+HOST
HOME=BASE+"/"
CATEGORY=BASE+"/produk_hukum/kategori"
INVENTORY=BASE+"/produk_hukum/inventarisasi"
from .id_formation import SEEDS as FORMATION_SEEDS
SEEDS={HOME,CATEGORY,INVENTORY}|FORMATION_SEEDS
MONTHS=dict(zip("Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember".split(),range(1,13)))
MONTHS.update(dict(zip("Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(),range(1,13))))
AGENT="OnlineSafetyPolicyMonitor/1.0 (weekly research)"
_lock=Lock()
_robot=None
_last=None
class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):return None
def valid_detail(url):
    u=urlsplit(url)
    return u.scheme=="https" and u.netloc==HOST and not (u.query or u.fragment) and bool(re.fullmatch(r"/(?:index\.php/)?produk_hukum/view/id/\d+/t/[^/]+",u.path))
def special_fetch(url):
    global _robot,_last
    if urlsplit(url).hostname!=HOST:return None
    u=urlsplit(url)
    page=parse_qs(u.query)
    public_listing=(u.scheme=="https" and u.netloc==HOST and not u.fragment and ((re.fullmatch(r"/produk_hukum/kategori(?:/\d+)?",u.path) and (not u.query or (set(page)=={"page"} and len(page["page"])==1 and page["page"][0].isdecimal()))) or (re.fullmatch(r"/produk_hukum/inventarisasi/\d{4}",u.path) and not u.query)))
    if url not in SEEDS and not valid_detail(url) and not public_listing:
        raise ValueError("robots_denied")
    with _lock:
        opener=build_opener(NoRedirect())
        def read(target):
            global _last
            delay=max(10,(_robot.crawl_delay(AGENT) or 0) if _robot else 0)
            if _last is not None:request_budget.sleep(max(0,delay-(time.monotonic()-_last)))
            try:
                with opener.open(Request(target,headers={"User-Agent":AGENT}),timeout=request_budget.timeout(18)) as r:
                    raw=r.read(24_000_001)
                    if len(raw)>24_000_000:raise ValueError("large_file")
                    return r.geturl(),raw,r.headers.get_content_type()
            finally:_last=time.monotonic()
        if _robot is None:
            _,raw,mime=read(BASE+"/robots.txt")
            if mime!="text/plain" or any(x in raw.lower() for x in (b"ai-input=no",b"use=reference",b"search=no")):raise ValueError("robots_unverified")
            _robot=RobotFileParser();_robot.parse(raw.decode("utf-8").splitlines())
        if not _robot.can_fetch(AGENT,url):raise ValueError("robots_denied")
        return read(url)
def stamp(text):
    m=re.search(r"(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$",text.strip())
    if not m or m[2] not in MONTHS:raise ValueError("missing_publication_date")
    return datetime(int(m[3]),MONTHS[m[2]],int(m[1])).date().isoformat()
def parse(source,url,data,since=None,until=None):
    if source not in (HOME,CATEGORY):return None
    s=BeautifulSoup(data,"html.parser")
    rows=[]
    if url==source:
        for c in s.select(".card-produk-hukum"):
            a=c.select_one(".card-body a[href]")
            h=c.select_one(".produk-hukum-title, h5")
            d=c.select_one(".card-footer, .date")
            if not a or not h or not d or not valid_detail(a["href"]):raise ValueError("index_layout_changed")
            caption=c.select_one(".produk-hukum-desc, .desc")
            title=h.get_text(" ",strip=True)+(" · "+caption.get_text(" ",strip=True) if caption else "")
            date=stamp(d.get_text(" ",strip=True))
            label="repository upload date" if source==CATEGORY else "catalogue display date; legal date unverified"
            if until and date>until:continue
            rows.append(("metadata",a["href"],title+" ("+label+")",date,""))
            if since and date>=since and source==CATEGORY:
                rows.append(("doc",a["href"],title,"",""))
        if not rows:raise ValueError("index_layout_changed")
        rows.append(("scope_gap",url+"#html-catalogue","Finite HTML catalogue only; restricted download routes not fetched and legal dates require individual verification",since or "",""))
        return rows
    if not valid_detail(url):return None
    title,issued,promulgated="","",""
    for div in s.select(".row.align-items-start > div"):
        span=div.select_one("span")
        if not span:continue
        field=div.get_text(" ",strip=True)
        value=span.get_text(" ",strip=True)
        if field.startswith("Judul "):title=value
        elif field.startswith("Tanggal Penetapan "):issued=value
        elif field.startswith("Tanggal Pengundangan ") and value!="-":promulgated=value
    if not title:raise ValueError("index_layout_changed")
    try:day=datetime.strptime(promulgated or issued,"%d-%m-%Y").date().isoformat()
    except (NameError,ValueError):raise ValueError("missing_publication_date") from None
    basis="promulgation" if promulgated else "issuance"
    rows.append(("metadata",url,title+" (official "+basis+" date; legal text not retrieved)",day,""))
    rows.append(("scope_gap",url+"#legal-text","Official legal metadata, not full original instrument",since or day,""))
    return rows
