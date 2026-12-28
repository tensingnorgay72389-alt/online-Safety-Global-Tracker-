"""Cambodian PRU publisher-advertised API and RSS discovery-only adapter."""
import json
import re
from datetime import date, datetime, timedelta
from urllib.parse import parse_qs, urlencode, urlsplit
from email.utils import parsedate_to_datetime
from xml.etree import ElementTree

from bs4 import BeautifulSoup

from .public_endpoints import PRU_WP, PRU_RSS, endpoint_for_url, mime, GATE, WireEnvelope

PAGE_SIZE=50
FIELDS="id,date_gmt,link,title,status,content.protected"


def page_url(start,end,page=1):
    # WordPress's query may be evaluated in the publisher's local time.
    # Pad by a day each side, then verify/filter date_gmt of every returned
    # post. Do not claim that a local date is a UTC time.
    after=(date.fromisoformat(start)-timedelta(days=1)).isoformat()+"T00:00:00"
    before=(date.fromisoformat(end)+timedelta(days=1)).isoformat()+"T23:59:59"
    return PRU_WP.url+"?"+urlencode(dict(after=after,before=before,per_page=PAGE_SIZE,
        page=page,orderby="id",order="asc",status="publish",_fields=FIELDS))


def key(url):
    u=urlsplit(url)
    if u.scheme!="https" or u.netloc!="pressocm.gov.kh" or u.path!="/wp-json/wp/v2/posts" or u.fragment:
        return None
    q=parse_qs(u.query,keep_blank_values=True)
    if set(q)!={"after","before","per_page","page","orderby","order","status","_fields"} or any(len(v)!=1 for v in q.values()):
        return None
    q={k:v[0] for k,v in q.items()}
    try:
        start=(date.fromisoformat(q["after"][:10])+timedelta(days=1)).isoformat()
        end=(date.fromisoformat(q["before"][:10])-timedelta(days=1)).isoformat()
        page=int(q["page"])
    except (ValueError,OverflowError):
        return None
    if not (1<=page<=1000 and 0<=(date.fromisoformat(end)-date.fromisoformat(start)).days<=7):
        return None
    if page_url(start,end,page)!=url:
        return None
    return start,end,page


def windows(url,since,until):
    if url==PRU_WP.url:
        return [page_url(since,until)]
    if url==PRU_RSS.url:
        return [url]
    return None


def safe_post(link,ident=None):
    if not isinstance(link,str):
        return False
    u=urlsplit(link)
    match=re.fullmatch(r"/(?:en/)?archives/([1-9][0-9]*)",u.path)
    return (u.scheme=="https" and u.netloc=="pressocm.gov.kh" and not u.query
            and not u.fragment and match is not None and
            (ident is None or str(ident)==match.group(1)))


def clean_title(raw):
    if not isinstance(raw,str):
        raise ValueError("index_layout_changed")
    soup=BeautifulSoup(raw,"html.parser")
    for tag in soup.select("script,style,noscript"):
        tag.decompose()
    title=soup.get_text(" ",strip=True)
    if not title or len(title)>1000:
        raise ValueError("index_layout_changed")
    return title


def fetch(root,url,*,gate=GATE):
    endpoint=endpoint_for_url(url)
    if endpoint is None or (endpoint==PRU_WP and key(url) is None) or (endpoint==PRU_RSS and url!=PRU_RSS.url):
        raise ValueError("public_endpoint_unverified")
    raw,headers=gate.get(root,endpoint,url)
    if endpoint==PRU_WP:
        if mime(headers)!="application/json":
            raise ValueError("public_endpoint_unverified")
        totals=[headers.get(name,"") for name in ("X-WP-Total","X-WP-TotalPages")]
        if not all(isinstance(x,str) and re.fullmatch(r"[0-9]+",x) for x in totals):
            raise ValueError("index_layout_changed")
        posts=json.loads(raw)
        # Refuse ignored _fields or unknown fields; never put article body
        # in the private envelope even if the server unexpectedly returns it.
        if not isinstance(posts,list):
            raise ValueError("index_layout_changed")
        for post in posts:
            if (not isinstance(post,dict) or set(post)!={"id","date_gmt","link","title","status","content"}
                or not isinstance(post["content"],dict) or set(post["content"])!={"protected"}
                or not isinstance(post["title"],dict) or set(post["title"])!={"rendered"}):
                raise ValueError("index_layout_changed")
        return url,WireEnvelope(json.dumps(dict(total=int(totals[0]),pages=int(totals[1]),posts=posts),
                              ensure_ascii=False).encode(),raw),"application/json"
    if mime(headers) not in ("application/rss+xml","application/xml","text/xml"):
        raise ValueError("public_endpoint_unverified")
    # Strip media description/content from the returned payload completely.
    if re.search(br"<!DOCTYPE|<!ENTITY",raw,re.I):
        raise ValueError("index_layout_changed")
    tree=ElementTree.fromstring(raw)
    if tree.tag!="rss" or tree.find("channel") is None:
        raise ValueError("index_layout_changed")
    rows=[]
    for item in tree.findall("./channel/item"):
        rows.append(dict(link=item.findtext("link"),title=item.findtext("title"),date=item.findtext("pubDate")))
    return url,WireEnvelope(json.dumps(dict(items=rows),ensure_ascii=False).encode(),raw),"application/json"


def rows(url,data):
    endpoint=endpoint_for_url(url)
    if endpoint is None:
        return None
    payload=json.loads(data)
    if endpoint==PRU_WP:
        values=key(url)
        if values is None or not isinstance(payload,dict):
            raise ValueError("index_layout_changed")
        start,end,page=values
        total,pages,posts=(payload.get(k) for k in ("total","pages","posts"))
        if (type(total) is not int or type(pages) is not int or total<0 or pages>1000
            or pages!=(total+PAGE_SIZE-1)//PAGE_SIZE or not isinstance(posts,list) or page>max(1,pages)
            or len(posts)!=min(PAGE_SIZE,max(0,total-(page-1)*PAGE_SIZE))):
            raise ValueError("index_layout_changed")
        result=[]; prior=0
        for post in posts:
            if not isinstance(post,dict) or set(post)!={"id","date_gmt","link","title","status","content"}:
                raise ValueError("index_layout_changed")
            ident,stamp,link,title,content=(post.get(x) for x in ("id","date_gmt","link","title","content"))
            if (type(ident) is not int or ident<=prior or not safe_post(link,ident)
                or post.get("status")!="publish" or not isinstance(content,dict) or content!={"protected":False}
                or not isinstance(stamp,str) or not re.fullmatch(r"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d",stamp)
                or not isinstance(title,dict) or set(title)!={"rendered"}):
                raise ValueError("index_layout_changed")
            datetime.fromisoformat(stamp)
            if not (date.fromisoformat(start)-timedelta(days=2)
                    <=date.fromisoformat(stamp[:10])<=date.fromisoformat(end)+timedelta(days=2)):
                raise ValueError("index_layout_changed") # query ignored
            prior=ident
            if start<=stamp[:10]<=end:
                heading=clean_title(title["rendered"])
                result.extend([("metadata",link,heading,stamp+"Z",""),
                               ("scope_gap",link+"#body-unverified",heading+" · metadata only",stamp+"Z","")])
        if page<pages:
            result.append(("page",page_url(start,end,page+1),"","",""))
        # Empty exact date result is only source-reported discovery metadata.
        if not result:
            result.append(("empty",url,"","",""))
            result.append(("scope_gap",url+"#metadata-only","Metadata-only empty result; independent source coverage unverified","",""))
        return result
    if url!=PRU_RSS.url or not isinstance(payload,dict) or not isinstance(payload.get("items"),list):
        raise ValueError("index_layout_changed")
    result=[]
    seen=set()
    for item in payload["items"]:
        if not isinstance(item,dict) or set(item)!={"link","title","date"} or not safe_post(item["link"]):
            raise ValueError("index_layout_changed")
        stamp=parsedate_to_datetime(item["date"])
        if stamp.tzinfo is None:
            raise ValueError("index_layout_changed")
        link=item["link"]
        if link in seen:
            continue
        seen.add(link)
        heading=clean_title(item["title"])
        result.extend([("metadata",link,heading,stamp.isoformat(),""),
                       ("scope_gap",link+"#body-unverified",heading+" · feed metadata only",stamp.isoformat(),"")])
    # RSS may be truncated to publisher's latest N items. Never certify its
    # seven-day completeness, even for a zero-item valid feed.
    result.append(("scope_gap",url+"#feed-horizon-unverified","Feed publication horizon unverified","", ""))
    return result
