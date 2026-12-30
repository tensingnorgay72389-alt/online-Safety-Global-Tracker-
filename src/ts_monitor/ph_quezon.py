"""Publisher-advertised Quezon education division public issuances search.

Ordinary anonymous browser form session only. The public JavaScript submits
read-only POST queries with fresh form tokens. No credential or token is
stored, emitted or guessed. The listing's dateAdded is repository posting
metadata, never the printed signing or effective date of a regulation.
"""
from . import request_budget
import json,re
from datetime import datetime
from http.cookiejar import CookieJar
from urllib.parse import parse_qs, quote, unquote, urlencode, urlsplit
from urllib.request import build_opener, HTTPCookieProcessor, Request
from bs4 import BeautifulSoup

ROOT="https://quezon.deped.gov.ph"
MEMO=ROOT+"/communication/YTcrNGlKL2ljeFdQcEsvbmRUUmpnQjlHbXBIci9CTlpwSmNxVFE3ekRlYnFCcldIWFByekxXYkk5WEszRXFxZA=="
ADVISORY=ROOT+"/communication/anhPQkpnOHNYM24rM2ZnSnA4QmJUQ3c1WFdteGYxSGpYMzd1Yk9RbkhvMnRJV3RkRk5GeklIOWNDYmVVM25jcg=="
ENDPOINT=ROOT+"/official-website/communication-data"
AGENT="OnlineSafetyPolicyMonitor/1.0 (weekly research)"
MAX_PAGES=4
RELEVANT=re.compile(r"online|cyber|digital|gaming|minecraft|e[- ]?sports|social media|bully|child protection|child safety|learner formation|internet|artificial intelligence|age assurance",re.I)


def page_url(base,page=1):
    return base+"?"+urlencode({"period":"week","page":page})


def key(url):
    u=urlsplit(url);base=u._replace(query="",fragment="").geturl()
    if base not in (MEMO,ADVISORY) or u.fragment:return None
    q=parse_qs(u.query)
    if set(q)!={"period","page"} or q["period"]!=["week"] or len(q["page"])!=1:return None
    try:page=int(q["page"][0])
    except ValueError:return None
    return (base,page) if 1<=page<=MAX_PAGES and page_url(base,page)==url else None


def windows(url,since,until):
    if url in (MEMO,ADVISORY):return [page_url(url)]


def file_url(value):
    if not isinstance(value,str):return ""
    if not re.fullmatch(r"uploads/official-website/communications/[A-Za-z0-9_,.() -]+[.]pdf",value,re.I):return ""
    name=value.rsplit("/",1)[-1]
    if name.startswith(".") or ".." in name:return ""
    return ROOT+"/storage/"+quote(value,safe="/")


def attachment(url):
    u=urlsplit(url)
    if u.scheme!="https" or u.netloc!="quezon.deped.gov.ph" or u.query or u.fragment:return False
    if not u.path.startswith("/storage/"):return False
    return file_url(unquote(u.path[len("/storage/"):]))==url


def publication(value):
    if not isinstance(value,str):return ""
    try:return datetime.strptime(value,"%B %d, %Y %I:%M %p").date().isoformat()
    except ValueError:return ""


def validate(data,page):
    obj=json.loads(data)
    if not isinstance(obj,dict) or not isinstance(obj.get("data"),list):raise ValueError("index_layout_changed")
    if not all(type(obj.get(k)) is int for k in ("totalCount","totalPages","currentPage")):
        raise ValueError("index_layout_changed")
    n,pages,cur=(obj[k] for k in ("totalCount","totalPages","currentPage"))
    if n<0 or cur!=page or pages!=(n+49)//50 or len(obj["data"])!=max(0,min(50,n-(page-1)*50)):
        raise ValueError("index_layout_changed")
    if any(not isinstance(r,dict) for r in obj["data"]):raise ValueError("index_layout_changed")
    return obj


def special_fetch(url,opener=None):
    k=key(url)
    if k is None:return None
    base,page=k
    op=opener or build_opener(HTTPCookieProcessor(CookieJar())).open
    headers={"User-Agent":AGENT}
    with op(Request(ROOT+"/robots.txt",headers=headers),timeout=request_budget.timeout(15)) as f:
        if f.geturl()!=ROOT+"/robots.txt":raise ValueError("public_endpoint_unverified")
        raw=f.read(200_001);robot_headers=f.headers
    if len(raw)>200_000:raise ValueError("public_endpoint_unverified")
    from .public_endpoints import robot_rules,permits
    robots=robot_rules(raw,robot_headers)
    if not all(permits(robots,x) for x in (base,ENDPOINT)):
        raise ValueError("public_endpoint_robots_denied")
    with op(Request(base,headers=headers),timeout=request_budget.timeout(15)) as f:
        if f.geturl()!=base:raise ValueError("public_endpoint_unverified")
        data=f.read(1_000_001)
    if len(data)>1_000_000:raise ValueError("large_file")
    soup=BeautifulSoup(data,"html.parser")
    if "All content is in the public domain unless otherwise stated" not in soup.get_text(" ",strip=True):
        raise ValueError("public_endpoint_terms_changed")
    script=soup.select_one('script[src*="/officialweb-client/communication-data.js"]')
    if script is None:raise ValueError("public_endpoint_not_advertised")
    try:
        q={"_token":soup.select_one('meta[name="csrf-token"]')["content"],
           "pageToken":soup.select_one("#pageToken")["value"],"uid":soup.select_one("#uid")["value"]}
    except (AttributeError,KeyError,TypeError):raise ValueError("index_layout_changed") from None
    if not all(q.values()):raise ValueError("index_layout_changed")
    q.update(page=page,searchBy="",filteredByDate="",filteredByYear="",period="week",sort="newest",perPage=50)
    h={**headers,"Content-Type":"application/x-www-form-urlencoded; charset=UTF-8",
       "X-Requested-With":"XMLHttpRequest","Accept":"application/json","Referer":base,"Origin":ROOT}
    with op(Request(ENDPOINT,data=urlencode(q).encode(),headers=h),timeout=request_budget.timeout(18)) as f:
        if f.geturl()!=ENDPOINT or f.headers.get_content_type()!="application/json":raise ValueError("public_endpoint_unverified")
        raw=f.read(2_000_001)
    if len(raw)>2_000_000:raise ValueError("large_file")
    obj=validate(raw,page)
    # No form or session data is exposed. Retain only publisher's public result
    # fields; do not include opaque requestFrom or unrecognized row metadata.
    from .public_endpoints import WireEnvelope
    visible={"data":[{k:r.get(k) for k in ("communicationTitle","communicationDescription","uploadedFiles","dateAdded")} for r in obj["data"]],
             **{k:obj[k] for k in ("totalPages","currentPage","totalCount")}}
    return url,WireEnvelope(json.dumps(visible,ensure_ascii=False).encode(),raw),"application/json"


def rows(url,data,since=None,until=None):
    k=key(url)
    if k is None:return None
    base,page=k;obj=validate(data,page);out=[];seen=set()
    for row in obj["data"]:
        title=" ".join(str(row.get(k) or "").strip() for k in ("communicationTitle","communicationDescription")).strip()
        dest=file_url(row.get("uploadedFiles"));stamp=publication(row.get("dateAdded"))
        if not dest or not title or not stamp or dest in seen:raise ValueError("index_layout_changed")
        seen.add(dest)
        kind="doc" if RELEVANT.search(title) and (not since or stamp>=since) and (not until or stamp<=until) else "metadata"
        out.append((kind,dest,title,stamp,""))
    if page<obj["totalPages"]:
        if page<MAX_PAGES:out.append(("page",page_url(base,page+1),"","",""))
        else:out.append(("scope_gap",url,"Publisher weekly archive exceeds bounded pagination.","",""))
    if not out:out.append(("empty",url,"","",""))
    if page>=obj["totalPages"] or page>=MAX_PAGES:
        out.append(("scope_gap",url,"Regional education repository screened by title. Central DepEd catalog and unrelated document bodies are not certified.","",""))
    return out
