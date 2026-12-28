"""Official DPR Parlementaria publication archive.

The publisher's public alternate host serves the same canonical article and
category URLs. These are publisher news reports (not verbatim Hansard); a
report can attribute statements, but does not establish a complete debate or
an actual reply unless the article supplies that evidence. Preserve distinct
canonical article identifiers, published dates and a resumable page census.
"""
from datetime import date, datetime, timedelta, timezone
import re
from urllib.parse import urljoin, urlsplit, parse_qs

ALT = "https://new-origin-emedia.dpr.go.id"
CANON = "https://emedia.dpr.go.id"
HOSTS = (urlsplit(ALT).hostname, urlsplit(CANON).hostname)
INDEX = re.compile(r"/news(?:/category/(?:komisi-i|komisi-x|paripurna|badan-legislasi))?")
ARTICLE = re.compile(r"/news/(\d{4})/(\d{2})/(\d{2})/[a-z0-9][a-z0-9-]*")
MONTHS = "januari februari maret april mei juni juli agustus september oktober november desember".split()
WIB = timezone(timedelta(hours=7))


def local_date(value):
    try:
        when = datetime.fromisoformat(value.replace("Z", "+00:00"))
        if when.tzinfo is None:
            return ""
        return when.astimezone(WIB).date().isoformat()
    except (ValueError, AttributeError):
        return ""


def utc_date(value):
    try:
        when=datetime.fromisoformat(value.replace("Z","+00:00"))
        return when.astimezone(timezone.utc).date().isoformat() if when.tzinfo else ""
    except (ValueError,AttributeError):
        return ""


def article_date(path):
    m = ARTICLE.fullmatch(path)
    if not m:
        return ""
    try:
        return date(*(int(x) for x in m.groups())).isoformat()
    except ValueError:
        return ""


def printed_date(value):
    matches = re.findall(r"\b(\d{1,2})\s+(" + "|".join(MONTHS) + r")\s+(\d{4})\b", value.lower())
    try:
        values = {date(int(y), MONTHS.index(m)+1, int(d)).isoformat() for d,m,y in matches}
    except ValueError:
        return ""
    return next(iter(values)) if len(values)==1 else ""


def archive_source(url):
    u = urlsplit(url)
    return u.scheme=="https" and u.hostname in HOSTS and INDEX.fullmatch(u.path) and not u.query


def parse(url, soup, detail, since, until, listing_date=""):
    u = urlsplit(url)
    if u.scheme!="https" or u.hostname not in HOSTS:
        return None
    is_index = INDEX.fullmatch(u.path)
    published = article_date(u.path)
    if not is_index and not published:
        return None
    canonical = soup.select_one('link[rel="canonical"][href]')
    if not canonical or canonical["href"] != CANON+u.path:
        raise ValueError("index_layout_changed")
    if published:
        # A matching canonical tag, publisher article body, and localized
        # publication time must all agree. Modified time is not publication.
        meta = soup.select_one('meta[property="og:url"][content]')
        stamp = soup.select_one('meta[property="article:published_time"][content]')
        article = soup.select_one("article[lang=id]")
        # Next.js may send public rendered HTML in streamed template slots.
        # Reassemble only publisher-mapped content inside the article, without
        # executing scripts or taking unrelated sidebar/hidden fragments.
        if article:
            mappings=" ".join(sc.get_text() for sc in soup.select("script") if "$RS(" in sc.get_text())
            for _ in range(3):
                changed=False
                for template in article.select("template[id]"):
                    pid=template["id"]
                    if not re.fullmatch(r"P:[0-9a-f]+",pid):continue
                    sid="S:"+pid[2:]
                    if f'$RS("{sid}","{pid}")' not in mappings:continue
                    segment=soup.find("div",id=sid)
                    if segment is None or not segment.has_attr("hidden"):continue
                    template.replace_with(*[child.extract() for child in list(segment.contents)])
                    changed=True
                if not changed:break
        title = article.select_one("h1") if article else None
        time = article.select_one("time[datetime]") if article else None
        bodies = article.select(".prose") if article else []
        if not (meta and meta["content"]==canonical["href"] and stamp and time and title and bodies):
            raise ValueError("index_layout_changed")
        local=local_date(stamp["content"])
        # Path may use the UTC calendar day; publisher displays local WIB.
        if not local or local!=local_date(time["datetime"]) or local!=printed_date(time.get_text(" ",strip=True)) or published not in (local,utc_date(stamp["content"])) or (listing_date and local!=listing_date):
            raise ValueError("publication_date_conflict")
        content = "\n".join(body.get_text("\n",strip=True) for body in bodies if not body.find_parent(class_="prose"))
        if len(content)<60:
            raise ValueError("empty_or_unparsed")
        return [("body",canonical["href"],title.get_text(" ",strip=True),local,content)]
    if detail:
        raise ValueError("index_layout_changed")
    args=parse_qs(u.query)
    if args and (set(args)!={"page"} or len(args["page"])!=1 or not args["page"][0].isdigit()):
        raise ValueError("index_layout_changed")
    page=int(args.get("page",["1"])[0])
    # The public all-news archive has heading h5 cards; category archives h2.
    found=[]
    seen=set()
    for a in soup.select("a[href]"):
        path=urlsplit(urljoin(url,a["href"]))
        stamp=article_date(path.path)
        if not stamp or path.hostname not in HOSTS or path.scheme!="https" or path.query or path.fragment:
            continue
        title=a.select_one("h2,h3,h5")
        if not title:
            continue
        if path.path in seen:
            continue
        seen.add(path.path)
        time=a.select_one("time[datetime]")
        if time:
            check=local_date(time["datetime"])
            printed=printed_date(time.get_text(" ",strip=True))
        else:
            # Main archive cards display a localized date outside a time tag.
            printed=printed_date(a.get_text(" ",strip=True))
            check=printed
        if not check or printed!=check or (stamp!=check and (utc_date(time["datetime"])!=stamp if time else (date.fromisoformat(check)-date.fromisoformat(stamp)).days!=1)):
            # Do not lose all the other valid cards or invent a date. Queue
            # this detail undated and let its actual publication metadata settle it.
            check=""
        found.append(("doc",ALT+path.path,title.get_text(" ",strip=True),check,""))
    if not found:
        raise ValueError("index_layout_changed")
    # Explicit page bounds, not guesswork. If any date order changes, preserve
    # all listed cards and keep following the publisher next-page link.
    # Page label is rendered even for the final page.
    page_label=re.search(r"Halaman\s+(\d+)\s+dari\s+(\d+)",soup.get_text(" ",strip=True))
    if not page_label or int(page_label[1])!=page or not 1<=page<=int(page_label[2])<=20000:
        raise ValueError("index_layout_changed")
    dates=[row[3] for row in found]
    crossed=bool(since and all(dates) and dates==sorted(dates,reverse=True) and max(dates)<since)
    rows=list(found)
    if not crossed and page<int(page_label[2]):
        next_url=u.path+"?page="+str(page+1)
        next_link=[a for a in soup.select("a[href]") if urlsplit(urljoin(url,a["href"])).path+"?"+urlsplit(urljoin(url,a["href"])).query==next_url and a.get_text(" ",strip=True)=="Selanjutnya"]
        if len(next_link)!=1:
            raise ValueError("index_layout_changed")
        p=urlsplit(urljoin(url,next_link[0]["href"]))
        if p.scheme!="https" or p.hostname not in HOSTS:
            raise ValueError("index_layout_changed")
        rows.append(("page",ALT+next_url,"","",""))
    return rows
