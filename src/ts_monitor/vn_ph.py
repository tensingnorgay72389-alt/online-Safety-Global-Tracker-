"""Scoped public listing adapters. Listing dates are never proof of enactment."""
from datetime import datetime
from urllib.parse import urlsplit, urljoin, parse_qs
import re


def local_day(value):
    for fmt in ("%d/%m/%Y","%d-%m-%Y","%B %d, %Y"):
        try:
            return datetime.strptime(value.strip(),fmt).date().isoformat()
        except ValueError:
            pass
    return ""


def indonesian_upload(label):
    months="januari februari maret april mei juni juli agustus september oktober november desember".split()
    match=re.fullmatch(r"Diunggah pada [^,]+, (\d{1,2}) ([A-Za-z]+) (\d{4})",label,re.I)
    if not match or match[2].lower() not in months:
        return ""
    try:
        return datetime(int(match[3]),months.index(match[2].lower())+1,int(match[1])).date().isoformat()
    except ValueError:
        return ""


def npc_pdf_header(url,body):
    """Use only the issuer's explicit header DATE, never reference/footer dates."""
    if urlsplit(url).hostname!="privacy.gov.ph":
        return "",""
    head=body[:2200]
    if not re.search(r"NATIONAL\s+PRIVACY\s+COMMISSION",head,re.I):
        return "",""
    number=re.search(r"\bNPC(?:-[A-Z]+)?\s+(?:Joint\s+)?(?:Advisory|Circular)\s+(?:No\.?\s*)?(?:\d{4}|\d{2})\s*[-–]\s*\d+",head,re.I)
    stamp=re.search(r"(?im)^\s*DATE\s*:\s*(\d{1,2} [A-Za-z]+ \d{4})\s*$",head)
    if not number or not stamp:
        return "",""
    try:
        day=datetime.strptime(stamp[1],"%d %B %Y").date().isoformat()
    except ValueError:
        return "",""
    subject=re.search(r"(?is)\bSUBJECT\s*:\s*(.+?)(?:\n\s*\n|\bWHEREAS\b)",head)
    return " ".join(number[0].split())+" · "+(" ".join(subject[1].split()) if subject else "Official issuance"),day


def text(node):
    return " ".join(node.get_text(" ",strip=True).split()) if node else ""


def consultations(url,soup):
    """Yield actual listed periods, including feedback summaries separately from drafts."""
    root=urlsplit(url)
    if root.hostname=="mst.gov.vn":
        selector,anchor,period,title=".box-lyk .row",".view a[href^='/van-ban-phap-luat/du-thao/']",".nd .time",".nd .name"
    else:
        selector,anchor,period,title="article.gyk-item","a.gyk-title-link[href]",".gyk-deadline",".gyk-title-link"
    for card in soup.select(selector):
        link=card.select_one(anchor)
        if not link:
            continue
        target=urljoin(url,link["href"])
        if urlsplit(target).netloc!=root.netloc or urlsplit(target).scheme!='https':
            continue
        label=text(card.select_one(title))
        stamps=re.findall(r"\b\d{1,2}/\d{1,2}/\d{4}\b",text(card.select_one(period)))
        start,end=map(local_day,stamps) if len(stamps)==2 else ("","")
        if not start or not end or end<start:
            start=end=""
        kind="review"
        if re.search("tổng hợp|tiếp thu|giải trình|phản ánh",label,re.I):
            kind="feedback"
        elif re.match(r"dự thảo\b",label,re.I):
            kind="draft"
        yield dict(url=target,title=label,start=start,end=end,kind=kind)


def gazette_issue_date(label):
    match=re.search(r"Công báo số\s+[^\n]+?\s+ngày\s+(\d{4}-\d{2}-\d{2}|\d{1,2}/\d{1,2}/\d{4})", label)
    if not match:
        return ""
    try:
        return datetime.strptime(match[1],"%Y-%m-%d" if "-" in match[1] else "%d/%m/%Y").date().isoformat()
    except ValueError:
        return ""


def gazette_listing(url,soup,since):
    """Enumerate issues by PUBLICATION date, not by the adoption date of a law."""
    p=urlsplit(url)
    if p.hostname!="congbao.chinhphu.vn":
        return None
    path=p.path.rstrip("/")
    if path=="/cong-bao.htm" or re.fullmatch(r"/cong-bao/trang-\d+\.htm",path):
        rows={}
        for anchor in soup.select('a[href^="/cong-bao/cong-bao-"]'):
            label=text(anchor)
            stamp=gazette_issue_date(label)
            if not stamp:
                continue
            target=urljoin(url,anchor["href"])
            rows[target]=("page",target,label,stamp,"")
        if not rows:
            raise ValueError("index_layout_changed")
        dates=[x[3] for x in rows.values()]
        page=int(re.search(r"trang-(\d+)",path)[1]) if "trang-" in path else 1
        pager=soup.select_one('.page__pagination[data-pagging="/cong-bao/trang-{0}.htm"]')
        # A publication date range can stop a descending issue list, not a
        # list ordered by law signing date.
        crossed=bool(since and dates==sorted(dates,reverse=True) and any(x<since for x in dates))
        scoped=[x for x in rows.values() if not since or x[3]>=since]
        if not crossed and pager:
            scoped.append(("page",urljoin(url,f"/cong-bao/trang-{page+1}.htm"),"","",""))
        elif not crossed and since:
            scoped.append(("undated",url,"Issue pagination not verified","",""))
        if not scoped:
            # All visible issues are before the requested window. Preserve
            # a verifiable dated row for the archive's explicit outside flag.
            scoped=[("doc",x[1],x[2],x[3],"") for x in rows.values()]
        return scoped
    if path.startswith("/cong-bao/cong-bao-") and path.endswith(".htm"):
        stamp=gazette_issue_date(soup.title.get_text(" ",strip=True) if soup.title else "")
        if not stamp:
            raise ValueError("index_layout_changed")
        rows={}
        for a in soup.select('a.linkvb[href^="/van-ban/"]'):
            link=urljoin(url,a["href"])
            if re.match(r"^https://congbao\.chinhphu\.vn/van-ban/[^/?#]+/\d+\.htm$",link) and text(a):
                rows[link]=("doc",link,text(a),stamp,"")
        if not rows:
            raise ValueError("index_layout_changed")
        return list(rows.values())
    return None


def gazette_detail(url,soup):
    p=urlsplit(url)
    if p.hostname!="congbao.chinhphu.vn" or not p.path.startswith("/van-ban/"):
        return None
    block=soup.select_one(".box-section--main")
    if not block or not block.select_one("h1.title"):
        raise ValueError("index_layout_changed")
    title=text(block.select_one("h1.title"))
    heading=text(block.select_one(":scope > span.text"))
    candidates=block.select("a.itemtep[data-href][data-tepid]")
    exact=re.search(r"/(\d+)\.htm$",p.path)
    selected=[a for a in candidates if a["data-tepid"]==exact[1]] if exact else [a for a in candidates if "active" in a.get("class",[])]
    if len(selected)!=1:
        raise ValueError("index_layout_changed")
    a=selected[0]
    issue=a.get("title","")
    stamp=gazette_issue_date(issue)
    target=urlsplit(a["data-href"])
    if not stamp or target.scheme!="https" or target.hostname!="congbaocdn.chinhphu.vn" or not target.path.lower().endswith(".pdf") or target.username or target.password:
        raise ValueError("index_layout_changed")
    # Printed issue date is separate from adoption/effective dates in heading.
    return ("body",url,title,stamp,f"{title}\n{heading}\n{issue}"),("doc",target.geturl(),title+" · gazette PDF · "+issue,stamp,"")


def legal_attachments(url,soup,record):
    """Only attachment links within the official legal document's detail block."""
    p=urlsplit(url)
    if p.hostname=="jdih.komdigi.go.id" and re.match(r"/produk_hukum/view/id/\d+/",p.path):
        docid=re.search(r"/id/(\d+)/",p.path)[1]
        for a in soup.select(".detail-produk-hukum-v2 a[href]"):
            target=urlsplit(urljoin(url,a["href"]))
            if target.scheme=="https" and target.hostname==p.hostname and re.match(r"/(?:index.php/)?produk_hukum/unduh/id/"+docid+r"/",target.path):
                return [("doc",target.geturl(),record[2]+" · official signed text",record[3],"")]
        return [("undated",url,"Official attachment not found","","")]
    if p.hostname!="vanban.chinhphu.vn" or "docid" not in parse_qs(p.query):
        return []
    block=soup.select_one(".Detail")
    rows={}
    for a in block.select("a[href]") if block else []:
        link=urlsplit(urljoin(url,a["href"].strip()))
        if link.scheme=="https" and link.hostname in ("datafiles.chinhphu.vn","vanban.chinhphu.vn") and link.path.lower().endswith(".pdf") and not link.username and not link.password:
            rows[link.geturl()]=("doc",link.geturl(),record[2]+" · official PDF",record[3],"")
    return list(rows.values())


def listing(url,soup,since=None):
    parsed=urlsplit(url)
    host,path=parsed.hostname,parsed.path.rstrip("/")
    rows={}
    def add(a,label,stamp=""):
        if not a:
            return
        target=urljoin(url,a["href"].strip())
        p=urlsplit(target)
        if p.scheme=="https" and p.netloc==parsed.netloc and target!=url:
            if target not in rows or not rows[target][3]:
                rows[target]=("doc",target,label,stamp,"")
    if host in ("quochoi.vn","duthaoonline.quochoi.vn") and not text(soup) and "document.cookie" in str(soup):
        raise ValueError("interstitial")
    if host=="privacy.gov.ph" and re.fullmatch(r"/news-2(?:/page/[1-9]\d*)?",path):
        for card in soup.select(".newspage"):
            a=card.select_one("a.newstitle[href]")
            stamp=re.search(r"([A-Za-z]+ \d{1,2}, \d{4})$",text(card.select_one("p")))
            add(a,text(a),local_day(stamp[1]) if stamp else "")
        page=int(path.split("/")[-1]) if "/page/" in path else 1
        for a in soup.select(".pagination a[href]"):
            link=urljoin(url,a["href"])
            if link.rstrip("/")==f"https://privacy.gov.ph/news-2/page/{page+1}":
                rows[link]=("page",link,"","","")
                break
    elif host=="jdih.komdigi.go.id" and re.fullmatch(r"/produk_hukum/kategori(?:/\d+)?",path):
        dates=[]
        for card in soup.select(".card-produk-hukum"):
            anchor=card.select_one("a[href*='/produk_hukum/view/id/']")
            if not anchor:
                continue
            upload=indonesian_upload(text(card.select_one(".date")))
            dates.append(upload)
            # The list date is upload/discovery, not adoption or commencement.
            add(anchor,text(anchor)+" · "+text(card.select_one(".desc"))+" · uploaded "+upload,upload)
        crossed=bool(since and dates and all(dates) and dates==sorted(dates,reverse=True) and any(d<since for d in dates))
        page=parse_qs(parsed.query).get("page",["1"])[0]
        if page.isdecimal() and not crossed:
            target=f"https://jdih.komdigi.go.id{path}?page={int(page)+1}"
            nxt=soup.select_one("ul.pagination a[aria-label*='Next'][href]")
            if nxt and urljoin(url,nxt["href"])==target:
                rows[target]=("page",target,"","","")
    elif host=="jdih.komdigi.go.id" and path=="/produk_hukum/inventarisasi":
        years={}
        for anchor in soup.select("a[href]"):
            target=urljoin(url,anchor["href"])
            year=re.fullmatch(r"https://jdih\.komdigi\.go\.id/produk_hukum/inventarisasi/(\d{4})",target)
            if year:
                years[int(year[1])]=target
        if not years:
            raise ValueError("index_layout_changed")
        chosen={max(years)} if not since else {y for y in years if int(since[:4])<=y<=int(since[:4])+1}
        if not chosen:
            raise ValueError("index_layout_changed")
        return [("page",years[y],"Annual legal inventory "+str(y),"","") for y in sorted(chosen)]
    elif host=="jdih.komdigi.go.id" and re.fullmatch(r"/produk_hukum/inventarisasi/\d{4}",path):
        table=soup.select_one("table.table-bordered.table-striped")
        for row in table.select("tbody tr") if table else []:
            cells=row.select(":scope > td")
            if len(cells)<6:
                continue
            anchor=cells[5].select_one("a[href*='/produk_hukum/view/id/']")
            # If no promulgation is recorded, use the explicitly labelled
            # stipulation date for a decision, never infer commencement.
            day=local_day(text(cells[4])) or local_day(text(cells[3]))
            label=text(cells[1])+" "+text(cells[2])+" · "+cells[5].get_text(" ",strip=True).split("Detail Produk")[0]
            add(anchor,label,day)
    elif host=="privacy.gov.ph" and re.fullmatch(r"/category/news-and-events/press-releases(?:/page/[1-9]\d*)?",path):
        dates=[]
        for card in soup.select(".page-content ul.list-unstyled > li"):
            anchor=card.select_one("h2 > a[rel=bookmark][href]")
            stamp=card.select_one("time[pubdate][datetime]")
            if not anchor:
                continue
            day=stamp.get("datetime","") if stamp else ""
            try:
                day=datetime.strptime(day,"%Y-%m-%d").date().isoformat()
            except ValueError:
                day=""
            dates.append(day)
            add(anchor,text(anchor),day)
        crossed=bool(since and dates and all(dates) and dates==sorted(dates,reverse=True) and any(d<since for d in dates))
        page=int(path.split("/")[-1]) if "/page/" in path else 1
        target=f"https://privacy.gov.ph/category/news-and-events/press-releases/page/{page+1}/"
        if not crossed:
            nxt=soup.select_one("a.next.page-numbers[href]")
            if nxt and urljoin(url,nxt["href"]).rstrip("/")==target.rstrip("/"):
                rows[target]=("page",target,"","","")
    elif host=="privacy.gov.ph" and path=="/pips-and-pics/advisories-circulars":
        # A year in the advisory number or upload path is not an issue date.
        # Include each primary PDF and let its signed text establish dates.
        for anchor in soup.select(".elementor-widget-text-editor li a[href]"):
            parent=anchor.find_parent("li")
            label=text(parent)
            target=urlsplit(urljoin(url,anchor["href"]))
            if (re.match(r"^(?:NPC(?:-[A-Z]+)?|[A-Z]+-NPC|Joint)\s+(?:Joint\s+)?(?:Memorandum\s+)?(?:Advisory|Circular)\s+(?:No\.?\s*)?(?:\d{4}|\d{2})[-–]\d+",label,re.I)
                and target.scheme=="https" and target.hostname=="privacy.gov.ph" and target.path.startswith("/wp-content/uploads/") and target.path.lower().endswith(".pdf")):
                add(anchor,label+" · "+text(anchor) if len(parent.select("a[href]"))>1 else label)
    elif (host,path) in {("mst.gov.vn","/van-ban-phap-luat/y-kien-nguoi-dan.htm"),("bvhttdl.gov.vn","/van-ban-du-thao")}:
        for item in consultations(url,soup):
            # An old start must not suppress a newer response, amendment or extension.
            rows[item["url"]]=("doc",item["url"],item["title"],item["start"] if item["kind"]=="draft" else "","")
    elif host=="mst.gov.vn" and path=="/van-ban-phap-luat.htm":
        for tr in soup.select("tr.row"):
            add(tr.select_one("a.view-more[href]"),text(tr.select_one("td.sh"))+" "+text(tr.select_one("td.nd p")),local_day(text(tr.select_one("td.nbh"))))
    elif host=="vanban.chinhphu.vn" and not path and not parsed.query:
        for tr in soup.select("tr"):
            field=tr.select_one("span.issue-v2")
            if field:
                add(field.find_parent("a",href=True),text(tr.select_one(".code"))+" "+text(tr.select_one(".substract")),local_day(text(field)))
    elif host=="cwc.gov.ph" and re.fullmatch(r"(?:/page/[1-9]\d*)?",path):
        for card in soup.select(".rt-detail"):
            anchor=next((a for a in card.select("a.tpg-post-link[href]") if text(a) and text(a)!="Read More"),None)
            if anchor is None:
                anchor=card.select_one("a.tpg-post-link[href]")
            add(anchor,text(anchor),local_day(text(card.select_one(".date"))))
        page=int(path.split("/")[-1]) if path else 1
        for a in soup.select('a[href*="/page/"]'):
            link=urljoin(url,a["href"])
            if link.rstrip("/")==f"https://cwc.gov.ph/page/{page+1}":
                rows[link]=("page",link,"","","")
                break
    elif host=="game.gov.vn" and path in ("/tin-tuc","/san-pham-game"):
        news=path=="/tin-tuc"
        regular_dates=[]
        for a in soup.select('main a[href^="/tin-tuc/"]' if news else 'main a[href^="/bxh-game/"]'):
            if a.find_parent("aside"):
                continue
            stamp=next((text(x) for x in a.select("span,div,time") if re.fullmatch(r"\d{2}/\d{2}/\d{4}",text(x))),"")
            heading=a.select_one("h2,h3")
            if not heading:
                continue
            published=local_day(stamp) if news else ""
            add(a,text(heading),published)
            if news and "py-5" in a.get("class",[]):
                regular_dates.append(published)
        num=parse_qs(parsed.query).get("page",["1"])[0]
        # Undated featured cards are still queued for detail. Only stop older
        # pages when the dated regular chronological list is entirely older
        # and the visible dated featured cards are also before the window.
        crossed=bool(news and since and regular_dates and all(regular_dates)
                     and regular_dates==sorted(regular_dates,reverse=True)
                     and all(r[3]<since for r in rows.values() if r[3]))
        if num.isdecimal() and not crossed:
            for a in soup.select('a[href*="page="]'):
                link=urljoin(url,a["href"])
                if link==f"https://game.gov.vn{path}?page={int(num)+1}":
                    rows[link]=("page",link,"","","")
                    break
    else:
        return None
    if not any(x[0]=="doc" for x in rows.values()):
        raise ValueError("index_layout_changed")
    return list(rows.values())


def detail_record(url,soup):
    """Read public fields inside whole-page forms before generic form removal."""
    parsed=urlsplit(url)
    host=parsed.hostname
    if host=="jdih.komdigi.go.id" and re.match(r"/produk_hukum/view/id/\d+/",parsed.path):
        block=soup.select_one(".detail-produk-hukum-v2 .main-content .row.align-items-start")
        if not block:
            raise ValueError("index_layout_changed")
        fields={}
        for div in block.select(":scope > div"):
            val=div.select_one("span")
            if val:
                key=" ".join(str(div.contents[0]).split())
                fields[key]=text(val)
        title=fields.get("Judul","")
        if not title:
            raise ValueError("index_layout_changed")
        date=local_day(fields.get("Tanggal Pengundangan","")) or local_day(fields.get("Tanggal Penetapan",""))
        return ("body",url,title,date,"\n".join(k+": "+v for k,v in fields.items()))
    if host=="privacy.gov.ph" and soup.select_one(".singlepage .content h2.heading"):
        block=soup.select_one(".singlepage .content")
        title=text(block.select_one("h2.heading"))
        pub=block.select_one("p.news_date time[pubdate]")
        # NPC's datetime attribute on detail pages is year-month-weekday,
        # not a valid date. Visible publication date precedes Last Edit.
        match=re.match(r"([A-Za-z]+ \d{1,2}, \d{4})",text(pub))
        stamp=local_day(match[1]) if match else ""
        for node in block.select("script,style,nav,.news_date"):
            node.decompose()
        return ("body",url,title,stamp,text(block))
    if host=="vanban.chinhphu.vn" and 'docid' in parse_qs(parsed.query):
        block=soup.select_one('.Detail')
        if not block:
            raise ValueError("index_layout_changed")
        title=text(block.select_one('.Title'))
        issued=next((local_day(text(row.select('td')[-1])) for row in block.select('tr') if text(row).startswith('Ngày ban hành') and row.select('td')),'')
        return ('body',url,title,issued,text(block))
    if host=="vanban.chinhphu.vn" and soup.select_one('.ArticleDetailControl'):
        block=soup.select_one('.ArticleDetailControl')
        title=text(block.select_one('.ArticleHeader'))
        return ('body',url,title,local_day(text(block.select_one('.PostDate'))),title+"\n"+text(block.select_one('.ArticleContent')))
    if host=="bvhttdl.gov.vn" and parsed.path=='/y-kien-cho-van-ban-du-thao':
        title=text(soup.select_one('.gyk-detail-title'))
        if not title:
            raise ValueError("index_layout_changed")
        return ('body',url,title,'',title+"\n"+text(soup.select_one('.gyk-detail-files')))
    if host=="mst.gov.vn" and parsed.path.startswith('/van-ban-phap-luat/du-thao/'):
        block=soup.select_one('.vb__dtable')
        if not block:
            raise ValueError("index_layout_changed")
        title=text(block.select_one('.row .value'))
        opening=next((local_day(text(row.select_one('.value'))) for row in block.select('.row') if text(row).startswith('Ngày bắt đầu')),'')
        return ('body',url,title,opening if re.match(r'dự thảo\b',title,re.I) else '',text(block))
    if host=="game.gov.vn" and parsed.path.startswith('/tin-tuc/'):
        article=soup.select_one('article')
        if not article or not article.select_one('h1'):
            raise ValueError("index_layout_changed")
        for node in article.select('nav,script,style,form,aside'):
            node.decompose()
        for block in article.select(":scope > section"):
            if text(block).startswith("Tin cùng chuyên mục"):
                block.decompose()
        # This site refreshes modified_time even on old stories. Preserve the
        # publication timestamp, never infer the date of a penalty from it.
        meta=soup.select_one('meta[property="article:published_time"]')
        return ('body',url,text(article.select_one('h1')),meta.get('content','') if meta else '',text(article))
    return None
