"""National Archives day-scoped publication feeds and exact original CLML.

Feed dates indicate publication on legislation.gov.uk, not assent, laying,
making or commencement. Extract legal text without substituting site dates
for those legal milestones. Draft and enacted indexes are independent.
"""
from datetime import date, datetime, timedelta, timezone
from urllib.parse import urlsplit, parse_qs, urlencode
import re
import xml.etree.ElementTree as ET

ROOT="https://www.legislation.gov.uk"
BASES={ROOT+"/new/data.feed":"*",ROOT+"/new/draft/data.feed":"draft"}
ATOM="http://www.w3.org/2005/Atom"
OS="http://a9.com/-/spec/opensearch/1.1/"
LEG="http://www.legislation.gov.uk/namespaces/legislation"
MD="http://www.legislation.gov.uk/namespaces/metadata"
DC="http://purl.org/dc/elements/1.1/"
ID=r"[a-z]{2,12}/\d{4}/[0-9]{1,16}"
def q(ns,k):return "{"+ns+"}"+k
def clean(text):return " ".join((text or "").split())
def windows(url,since,until):
    if url not in BASES:return None
    lo,hi=date.fromisoformat(since),date.fromisoformat(until)
    if hi<=lo or (hi-lo).days>31:raise ValueError("invalid_window")
    return [url.replace("/data.feed","/"+(lo+timedelta(days=i)).isoformat()+"/data.feed") for i in reversed(range((hi-lo).days))]
def safe_path(raw):
    u=urlsplit(raw)
    if u.scheme not in ("http","https") or u.netloc!="www.legislation.gov.uk" or u.fragment:return None
    return u
def feed_key(url):
    u=safe_path(url)
    if not u:return None
    m=re.fullmatch(r"/new/(draft/)?(\d{4}-\d{2}-\d{2})/data.feed",u.path)
    if not m:return None
    params=parse_qs(u.query)
    try:
        stamp=date.fromisoformat(m[2]).isoformat()
        if params.keys()-{"page","sort"} or any(len(v)!=1 for v in params.values()) or params.get("sort",["published"])[0]!="published":raise ValueError
        page=int(params.get("page",["1"])[0])
        if page<1 or page>1000:raise ValueError
    except ValueError:raise ValueError("index_layout_changed") from None
    return ("draft" if m[1] else "*",stamp,page)
def instrument_key(url):
    u=safe_path(url)
    if not u or u.query:return None
    m=re.fullmatch(r"/("+ID+r")(?:/(?:made|enacted|adopted))?/data.xml",u.path)
    return m[1] if m else None
def parse_xml(raw):
    # Reject DTD/entity declarations rather than allowing huge or external expansion.
    if b"<!DOCTYPE" in raw.upper() or b"<!ENTITY" in raw.upper():raise ValueError("unsafe_xml")
    try:return ET.fromstring(raw)
    except ET.ParseError:raise ValueError("index_layout_changed") from None
def feed(url,raw):
    key=feed_key(url)
    if not key:return None
    kind,day,page=key;root=parse_xml(raw)
    if root.tag!=q(ATOM,"feed"):raise ValueError("index_layout_changed")
    query=root.find(q(OS,"Query"))
    if query is None or query.get(q(LEG,"type"))!=kind:raise ValueError("publication_date_conflict")
    expected_path=urlsplit(url).path.removesuffix("/data.feed")
    feed_id=safe_path(root.findtext(q(ATOM,"id"),""))
    if not feed_id or feed_id.path!=expected_path:raise ValueError("publication_date_conflict")
    try:
        total=int(root.findtext(q(OS,"totalResults"),""));limit=int(root.findtext(q(OS,"itemsPerPage"),""));start=int(root.findtext(q(OS,"startIndex"),""))
    except ValueError:raise ValueError("index_layout_changed") from None
    if total<0 or not 1<=limit<=100 or start!=(page-1)*limit+1:raise ValueError("index_layout_changed")
    entries=root.findall(q(ATOM,"entry")); expected=max(0,min(limit,total-start+1))
    # The publisher omits its date query attribute on certain non-publication
    # days (e.g. 26 Dec); its exact dated feed ID and explicit total zero still
    # identify the requested day. Never accept a missing date on nonempty feed.
    if query.get(q(LEG,"published"))!=day and not (query.get(q(LEG,"published")) is None and total==0 and not entries):
        raise ValueError("publication_date_conflict")
    if len(entries)!=expected or (not total and page!=1):raise ValueError("index_layout_changed")
    rows=[];seen=set()
    for ent in entries:
        rawid=ent.findtext(q(ATOM,"id"),"");u=safe_path(rawid)
        if not u or u.query:raise ValueError("index_layout_changed")
        match=re.fullmatch(r"/id/("+ID+r")",u.path)
        correction=re.fullmatch(r"/("+ID+r")/pdfs/[A-Za-z0-9_]+[.]pdf",u.path)
        if not match and not correction:raise ValueError("index_layout_changed")
        ref=match[1] if match else correction[1]+"/"+u.path.rsplit("/",1)[1]
        title=clean(ent.findtext(q(ATOM,"title"),""))
        try:
            dt=datetime.fromisoformat(ent.findtext(q(ATOM,"published"),"").replace("Z","+00:00"))
            if dt.tzinfo is None or dt.astimezone(timezone.utc).date().isoformat()!=day:raise ValueError
        except ValueError:raise ValueError("publication_date_conflict") from None
        links={ROOT+safe_path(l.get("href","")).path for l in ent.findall(q(ATOM,"link")) if l.get("rel")=="alternate" and l.get("type")=="application/xml" and instrument_key(l.get("href",""))==ref}
        if correction:
            links={ROOT+u.path}
            title="Official PDF publication / correction · "+title
        elif not links:
            # Actual devolved statutory instruments can be PDF-only. Use the
            # publisher-declared exact path for the same instrument identity.
            links={ROOT+x.path for l in ent.findall(q(ATOM,"link"))
                   if l.get("rel")=="alternate" and l.get("type")=="application/pdf"
                   and (x:=safe_path(l.get("href",""))) and not x.query
                   and re.fullmatch(r"/"+re.escape(ref)+r"/(?:pdfs/[A-Za-z0-9_]+[.]pdf|(?:made|enacted)/data.pdf)",x.path)}
        if len(links)!=1 or not title or ref in seen:raise ValueError("index_layout_changed")
        seen.add(ref);rows.append(("doc",links.pop(),title,dt.isoformat(),""))
    links=[l for l in root.findall(q(ATOM,"link")) if l.get("rel")=="next"]
    more=start+len(entries)-1<total
    if more:
        if len(links)!=1:raise ValueError("index_layout_changed")
        n=safe_path(links[0].get("href",""))
        expected_path=urlsplit(url).path.removesuffix("/data.feed")
        if not n or n.path not in (expected_path,expected_path+"/data.feed") or parse_qs(n.query).get("page")!=[str(page+1)] or parse_qs(n.query).keys()-{"page","sort"}:raise ValueError("index_layout_changed")
        rows.append(("page",ROOT+expected_path+"/data.feed?"+urlencode({"page":page+1,"sort":"published"}),"","",""))
    elif links:raise ValueError("index_layout_changed")
    return rows or [("empty",url,"","","")]
def body(url,raw,listing_title,listing_published):
    ref=instrument_key(url)
    if not ref:return None
    if not listing_published:raise ValueError("missing_publication_date")
    root=parse_xml(raw)
    expected=safe_path(root.get("IdURI",""))
    if root.tag!=q(LEG,"Legislation") or not expected or expected.path!="/id/"+ref:raise ValueError("index_layout_changed")
    meta=root.find(q(MD,"Metadata"))
    if meta is None:raise ValueError("index_layout_changed")
    title=clean(meta.findtext(q(DC,"title"),""))
    docs=[x for x in root if x.tag in {q(LEG,"Primary"),q(LEG,"Secondary"),q(LEG,"EURetained"),q(LEG,"EU") }]
    if not title or not docs:raise ValueError("empty_or_unparsed")
    status=next((i.get("Value","") for i in meta.iter(q(MD,"DocumentStatus"))),"")
    if "dsi/" in ref and status.lower()!="draft":raise ValueError("index_layout_changed")
    desc=clean(meta.findtext(q(DC,"description"),""))
    # Preserve headings, numbers, paragraphs and all schedules. The source is
    # the legally published text (not a search hit/explanatory note alone).
    blocks=[]
    def walk(x):
        if x.tag in {q(LEG,"Text"),q(LEG,"Title"),q(LEG,"Pnumber"),q(LEG,"Number"),q(LEG,"DateText")}:
            v=clean("".join(x.itertext()))
            if v:blocks.append(v)
        else:
            if clean(x.text):blocks.append(clean(x.text))
            for y in x:
                walk(y)
                if clean(y.tail):blocks.append(clean(y.tail))
    for d in docs:walk(d)
    content="\n".join(blocks)
    if len(content)<80:raise ValueError("empty_or_unparsed")
    note=f"Official site publication: {listing_published} (not assent, laying, making or commencement). Document status: {status or 'not stated'}."
    return [("body",url,listing_title or title,listing_published,note+"\n"+desc+"\n"+content)]
