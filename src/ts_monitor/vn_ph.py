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


def listing(url,soup):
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
        for a in soup.select('main a[href^="/tin-tuc/"]' if news else 'main a[href^="/bxh-game/"]'):
            if a.find_parent("aside"):
                continue
            stamp=next((text(x) for x in a.select("span,div,time") if re.fullmatch(r"\d{2}/\d{2}/\d{4}",text(x))),"")
            add(a,text(a.select_one("h2,h3")) or text(a),local_day(stamp) if news else "")
        num=parse_qs(parsed.query).get("page",["1"])[0]
        if num.isdecimal():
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
