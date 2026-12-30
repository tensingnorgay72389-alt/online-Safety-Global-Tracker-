"""Scoped UAE, Cambodian and Lao public source adapters.

Index publication, registry creation and legislative action dates are distinct.
No login, paid API, or nonpublic access. The UAE list uses the site's public
read-only POST search form with a fresh transient anonymous session.
"""
from . import request_budget
from datetime import datetime
from urllib.parse import urlsplit, urljoin, parse_qs, urlencode
from urllib.request import Request, build_opener, HTTPCookieProcessor
from http.cookiejar import CookieJar
from bs4 import BeautifulSoup
import re
import json
from .vn_ph import text

UAE_ROOT="https://uaelegislation.gov.ae/en/legislations"
HOSTS_AE={"uaelegislation.gov.ae","www.uaelegislation.gov.ae"}
HOSTS_LA={"laotradeportal.gov.la","www.laotradeportal.gov.la"}
HOSTS_AKP={"akp.gov.kh","www.akp.gov.kh"}


def parse_day(value,formats):
    for fmt in formats:
        try:return datetime.strptime(value.strip(),fmt).date().isoformat()
        except ValueError:pass
    return ""


def uae_list_key(url):
    p=urlsplit(url); q=parse_qs(p.query)
    if p.scheme=="https" and p.hostname in HOSTS_AE and p.path.rstrip("/") == "/en/legislations" and set(q)=={"year","page"} and all(len(v)==1 for v in q.values()):
        year,page=q["year"][0],q["page"][0]
        if re.fullmatch(r"20\d{2}",year) and re.fullmatch(r"[1-9]\d{0,3}",page):
            return int(year),int(page)
    return None


def uae_windows(url,since,until):
    p=urlsplit(url)
    if p.hostname in HOSTS_AE and p.path.rstrip("/") == "/en/legislations" and not p.query:
        return [UAE_ROOT+"?"+urlencode({"year":y,"page":1}) for y in range(int(until[:4]),int(since[:4])-1,-1)]
    return None


def uae_public_list(url):
    key=uae_list_key(url)
    if not key:return None
    year,page=key
    user_agent="OnlineSafetyPolicyMonitor/1.0 (weekly research)"
    opener=build_opener(HTTPCookieProcessor(CookieJar()))
    headers={"User-Agent":user_agent}
    with opener.open(Request(UAE_ROOT,headers=headers),timeout=request_budget.timeout(18)) as response:
        if urlsplit(response.geturl()).hostname not in HOSTS_AE:raise ValueError("index_layout_changed")
        html=response.read(3_000_001).decode("utf-8","replace")
    # This public, anonymous form uses an anti-CSRF token issued on the
    # page itself. Never log the token/cookies or include it in queued URLs.
    token=re.search(r'_token:\s*"([^"]{10,256})"',html)
    endpoint=re.search(r'let\s+_url\s*=\s*"([^"]+)"',html)
    if not token or not endpoint or endpoint[1]!=UAE_ROOT+"/list":
        raise ValueError("index_layout_changed")
    query={"_token":token[1],"page":page,"paginateBy":25,"year":[year],"lawTypes":[],"subject":""}
    headers.update({"Content-Type":"application/json","Origin":"https://uaelegislation.gov.ae","Referer":UAE_ROOT,"Accept":"application/json"})
    with opener.open(Request(endpoint[1],data=json.dumps(query).encode(),headers=headers,method="POST"),timeout=request_budget.timeout(18)) as response:
        if urlsplit(response.geturl()).hostname not in HOSTS_AE:raise ValueError("index_layout_changed")
        raw=response.read(4_000_001)
    if len(raw)>4_000_000:raise ValueError("large_file")
    payload=json.loads(raw)
    if payload.get("status") not in (True,1,"success","Success",200,"200") or type(payload.get("pages")) is not int or type(payload.get("total")) is not int:
        raise ValueError("index_layout_changed")
    records=[]
    for row in BeautifulSoup(payload.get("html",""),"html.parser").select(".body_tr .body_td"):
        anchor=row.select_one(":scope > a[href]")
        years=row.select(":scope > span.text_center")
        if not anchor or len(years)<2:raise ValueError("index_layout_changed")
        target=urlsplit(anchor["href"]);title=text(anchor);record_year=text(years[1])
        if target.hostname not in HOSTS_AE or target.scheme!="https" or not re.fullmatch(r"/en/legislations/\d+",target.path) or record_year!=str(year) or not title:
            raise ValueError("index_layout_changed")
        records.append({"url":target.geturl(),"title":title})
    if (not records and payload["total"]!=0) or payload["pages"]>500 or len({r["url"] for r in records})!=len(records):raise ValueError("index_layout_changed")
    # Only public title/id/page metadata persists. No pagination tokens.
    return url,json.dumps({"year":year,"page":page,"pages":payload["pages"],"total":payload["total"],"records":records},ensure_ascii=False).encode(),"application/json"


def uae_public_records(url,data):
    year,page=uae_list_key(url)
    p=json.loads(data)
    if (p.get("year"),p.get("page"))!=(year,page) or type(p.get("pages")) is not int or type(p.get("total")) is not int or not 0<=p["pages"]<=500:
        raise ValueError("index_layout_changed")
    rows=[]
    records=p.get("records")
    if not isinstance(records,list):raise ValueError("index_layout_changed")
    for r in records:
        target=urlsplit(r["url"])
        if target.hostname not in HOSTS_AE or target.scheme!="https" or not re.fullmatch(r"/en/legislations/\d+",target.path) or not r.get("title"):
            raise ValueError("index_layout_changed")
        rows.append(("doc",r["url"],r["title"],"",""))
    if not rows and p["total"]==0 and page==1:return [("empty",url,"","","")]
    if not rows:raise ValueError("index_layout_changed")
    if page<p["pages"]:rows.append(("page",UAE_ROOT+"?"+urlencode({"year":year,"page":page+1}),"","",""))
    return rows


def kpl_date(value):
    match=re.match(r"(\d{1,2}/\d{1,2}/\d{4})(?:\s|$)",value)
    return parse_day(match[1],["%m/%d/%Y"]) if match else ""


def akp_dateline(value):
    # Explicit article dateline is a discovery hint, not the legal action
    # date. Use the article's publication meta on its detail page.
    match=re.match(r"AKP\s+(?:.{0,60}?),\s*([A-Za-z]+\.?\s+\d{1,2},\s+\d{4})",value,re.I)
    return parse_day(match[1].replace(".",""),["%B %d, %Y","%b %d, %Y"]) if match else ""


def listing(url,soup,since):
    p=urlsplit(url);host=p.hostname; path=p.path.rstrip("/"); q=parse_qs(p.query); rows=[]
    if host in HOSTS_AE and path=="/en/news":
        for card in soup.select(".news_listing .item_"):
            a=card.select_one("a.link_[href]"); day=parse_day(text(card.select_one(".dateBox")),["%b %d %Y"])
            if not a:continue
            target=urlsplit(urljoin(url,a["href"]))
            if target.hostname in HOSTS_AE and target.path.startswith("/en/news/"):
                rows.append(("doc",target.geturl(),text(card.select_one(".title_")),day,""))
        dates=[r[3] for r in rows]
        if not rows:raise ValueError("index_layout_changed")
        if not (since and all(dates) and dates==sorted(dates,reverse=True) and any(x<since for x in dates)):
            page=int(q.get("page",["1"])[0])
            for a in soup.select("a[href]"):
                n=urlsplit(urljoin(url,a["href"]))
                if n.hostname==host and n.path==p.path and parse_qs(n.query)=={"page":[str(page+1)]}:
                    rows.append(("page",n.geturl(),"","",""));break
        return rows
    if host=="www.nma.gov.ae" and path=="/en/media-hub/news":
        for a in soup.select("main h3 a[href]"):
            href=urljoin("https://www.nma.gov.ae/",a["href"]); target=urlsplit(href)
            if target.hostname!=host or not re.match(r"/en/media/news/\d{2}/\d{2}/\d{4}/",target.path):continue
            date=text(a.parent.parent.select_one("span"))
            rows.append(("doc",href,text(a),parse_day(date,["%A, %d %B %Y"]),""))
        if not rows:raise ValueError("index_layout_changed")
        # Latest News is available; All News uses a client-rendered list.
        # Preserve the partial source warning even when known positives succeed.
        if any(not part.select("li") for part in soup.select("[data-icms-list-content]")):
            rows.append(("undated",url,"All News index rendered client-side; latest cards only","",""))
        return rows
    if host=="kpl.gov.la" and path.lower()=="/en/news.aspx":
        cat=q.get("cat",[""])[0];page=q.get("page",["1"])[0]
        if not cat.isdigit() or not page.isdigit():raise ValueError("index_layout_changed")
        for a in soup.select("a.block-news-ft[href], ul.block-news-item-ft a[href]"):
            target=urlsplit(urljoin(url,a["href"]))
            if target.hostname==host and re.fullmatch(r"(?i)/en/detail\.aspx",target.path) and parse_qs(target.query).get("id",[""])[0].isdigit():
                rows.append(("doc",target.geturl(),text(a.select_one("h3")) or text(a),"",""))
        dated=[]
        for card in soup.select("ul.news-story > li"):
            a=card.select_one("h3 a[href]")
            if not a:continue
            target=urlsplit(urljoin(url,a["href"]))
            if target.hostname!=host or not re.fullmatch(r"(?i)/en/detail\.aspx",target.path) or not parse_qs(target.query).get("id",[""])[0].isdigit():continue
            stamp=kpl_date(text(card.select_one(".uk-text-muted")))
            dated.append(stamp)
            rows.append(("doc",target.geturl(),text(a),stamp,""))
        if not dated:raise ValueError("index_layout_changed")
        # Server exposes its current page and total in the pagination script.
        script=next((x.get_text() for x in soup.select("script") if "var pageIndex" in x.get_text() and "hrefTextPrefix" in x.get_text()),"")
        fields={}
        for name in ("total","catID","pageIndex","pageSize"):
            m=re.search(r"var\s+"+name+r'\s*=\s*"?(\d+)"?\s*;',script)
            if not m:raise ValueError("index_layout_changed")
            fields[name]=int(m[1])
        if fields["catID"]!=int(cat) or fields["pageIndex"]!=int(page) or not 1<=fields["pageSize"]<=100:raise ValueError("index_layout_changed")
        crossed=bool(since and all(dated) and dated==sorted(dated,reverse=True) and any(d<since for d in dated))
        if not crossed and int(page)*fields["pageSize"]<fields["total"]:
            rows.append(("page",p._replace(query=urlencode({"cat":cat,"page":int(page)+1})).geturl(),"","",""))
        return rows
    if host in HOSTS_AKP and re.fullmatch(r"/index.php/post/category/\d+",path):
        for card in soup.select("article.news-card .news-card-body"):
            a=card.select_one("h3 a[href]")
            if not a:continue
            target=urlsplit(urljoin(url,a["href"]))
            if target.hostname not in HOSTS_AKP or not re.fullmatch(r"/index.php/post/detail/\d+",target.path):continue
            day=akp_dateline(text(card.select_one(":scope > p")))
            rows.append(("doc",target.geturl(),text(a),day,""))
        if not rows:raise ValueError("index_layout_changed")
        dates=[r[3] for r in rows]
        # Datelines are secondary to publication metadata; extend boundary
        # by one complete earlier page. No fabricated publication date.
        crossed=bool(since and all(dates) and dates==sorted(dates,reverse=True) and all(d<since for d in dates))
        page=int(q.get("page",["1"])[0])
        if not crossed:
            for a in soup.select("a[href]"):
                n=urlsplit(urljoin(url,a["href"]))
                if n.hostname in HOSTS_AKP and n.path.rstrip("/")==path and parse_qs(n.query)=={"page":[str(page+1)]}:
                    rows.append(("page",n.geturl(),"","",""));break
        return rows
    if host in HOSTS_LA and path=="/en-gb/legal-document/index":
        missing=0; all_rows=[]
        for tr in soup.select("#datatable_search_legal tbody tr"):
            cells=tr.select(":scope > td")
            if len(cells)!=7:continue
            a=cells[1].select_one("a[href]")
            if not a:continue
            target=urlsplit(urljoin(url,a["href"]));created=parse_day(text(cells[6]),["%Y-%m-%d"]);issued=parse_day(text(cells[5]),["%Y-%m-%d"])
            if target.hostname not in HOSTS_LA or not re.fullmatch(r"/en-gb/site/display/\d+",target.path):continue
            if not created:missing+=1
            label=text(a)+" · registry record created "+(created or "unknown")+", issue date "+(issued or "unknown")
            all_rows.append(("doc",target.geturl(),label,created,""))
        if not all_rows:raise ValueError("index_layout_changed")
        # Whole table is server rendered; creation date is portal ingestion
        # only, not Gazette publication or commencement.
        rows=[row for row in all_rows if not since or not row[3] or row[3]>=since]
        if not rows:rows=all_rows[-1:]
        if missing:rows.append(("undated",url,f"{missing} registry rows missing creation date","",""))
        return rows
    return None


def detail(url,soup,listing_title=""):
    p=urlsplit(url);host=p.hostname;path=p.path.rstrip("/")
    if host in HOSTS_AE and re.fullmatch(r"/en/legislations/\d+",path):
        title=text(soup.select_one("h2"))
        fields={}
        for box in soup.select(".content_"):
            name=text(box.select_one(":scope > .name_")); value=text(box.select_one(":scope > h4"))
            if name in ("Issued Date","Effective Date","Official Gazette Date","Official Gazette No","Legislation State") and value:fields[name]=value
        stamp=parse_day(fields.get("Official Gazette Date",""),["%d %b %Y"])
        if not title or not stamp:raise ValueError("index_layout_changed")
        body=title+"\n"+"\n".join(f"{k}: {v}" for k,v in fields.items())+"\nIssuer metadata; signed text governs any conflict."
        rows=[("body",url,title+" · official Gazette metadata",stamp,body)]
        pdf=next((a for a in soup.select("a[href]") if urlsplit(a["href"]).hostname in HOSTS_AE and urlsplit(a["href"]).path==path+"/download"),None)
        if pdf:rows.append(("doc",pdf["href"],title+" · signed legislative text",stamp,""))
        else:rows.append(("undated",url,"Official PDF link missing","",""))
        return rows
    if host=="www.nma.gov.ae" and re.match(r"/en/media/news/\d{2}/\d{2}/\d{4}/",path):
        title=soup.select("main h1")
        h=title[-1] if title else None
        if not h:raise ValueError("index_layout_changed")
        stamp=parse_day(text(h.parent.select_one(":scope > .text-secondary-600")),["%A, %d %B %Y"])
        body=h.parent.select_one(".col-span-2 > .mt-5")
        if not body or not stamp:raise ValueError("index_layout_changed")
        return [("body",url,text(h),stamp,body.get_text("\n",strip=True))]
    if host in HOSTS_AKP and re.fullmatch(r"/(?:index.php/)?post/detail/\d+",path):
        title=soup.select_one("h1.article-title");body=soup.select_one(".article-body")
        pub=soup.select_one('meta[property="article:published_time"]')
        try:stamp=datetime.fromisoformat(pub["content"]).date().isoformat()
        except (ValueError,TypeError,KeyError):stamp=""
        if not title or not body or not stamp:raise ValueError("index_layout_changed")
        return [("body",url,text(title),stamp,body.get_text("\n",strip=True))]
    if host=="kpl.gov.la" and re.fullmatch(r"(?i)/en/detail\.aspx",path):
        title=soup.select_one(".post-top-entry h1");body=soup.select_one(".post-ct-entry");date=text(soup.select_one(".post-top-entry .post-time"))
        m=re.match(r"(\d{1,2}/\d{1,2}/\d{4})",date);stamp=parse_day(m[1],["%d/%m/%Y"]) if m else ""
        if not title or not body or not stamp:raise ValueError("index_layout_changed")
        return [("body",url,text(title),stamp,body.get_text("\n",strip=True))]
    if host=="new.mptc.cloud" and re.fullmatch(r"/en/20\d{2}/\d{2}/[^/]+",path):
        body=soup.select_one(".entry-content.wp-block-post-content");h=soup.select_one("h2");pub=soup.select_one('meta[property="article:published_time"]')
        try:stamp=datetime.fromisoformat(pub["content"]).date().isoformat()
        except (ValueError,TypeError,KeyError):stamp=""
        if not body or not h or not stamp:raise ValueError("index_layout_changed")
        return [("body",url,text(h),stamp,body.get_text("\n",strip=True))]
    if host in HOSTS_LA and re.fullmatch(r"/en-gb/site/display/\d+",path):
        title=text(soup.title)
        files={}
        for a in soup.select("table.table tbody td a[href]"):
            target=urlsplit(urljoin(url,a["href"]))
            if target.hostname in HOSTS_LA and target.path.startswith("/upload/files/") and target.path.lower().endswith(".pdf"):
                files[target.geturl()]=text(a)
        if not title or not files:raise ValueError("index_layout_changed")
        label=listing_title or title+" · legal registry entry"
        created=re.search(r"registry record created (\d{4}-\d{2}-\d{2})",label)
        stamp=parse_day(created[1],["%Y-%m-%d"]) if created else ""
        return [("body",url,label,stamp,label+"\nRegistry creation is not official publication or enactment.\nRegistry linked instruments: "+"\n".join(files))]+[("doc",link,label+" · registry attachment; check actual legal dates",stamp,"") for link in files]
    return None
