"""Government of Nepal public approved updates feed.

The normal web frontend requests /api/updates with an opaque UUID cursor,
displays createdAt on its update card and separately marks edited records.
Retain posting time, not an independently attested event or legal date.
Exclude reactions, comments and user identifiers from collected text.
"""
import json
import re
from datetime import datetime
from urllib.parse import urlsplit, urlencode

BASE = "https://nepal.gov.np"
SEED = BASE + "/api/updates"
UUID = r"[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}"
ISO = r"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?Z"


def feed_key(url):
    u = urlsplit(url)
    if u.scheme != "https" or u.netloc != "nepal.gov.np" or u.path != "/api/updates" or u.fragment:
        return None
    if not u.query:
        return ""
    m = re.fullmatch("cursor=(" + UUID + ")", u.query)
    return m[1] if m else None


def attachment_key(url):
    u = urlsplit(url)
    if u.scheme != "https" or u.netloc != "nepal.gov.np" or u.query or u.fragment:
        return None
    m = re.fullmatch("/api/updates/("+UUID+")/attachments/("+UUID+")",u.path)
    return m.groups() if m else None


def timestamp(value):
    if not isinstance(value, str) or not re.fullmatch(ISO, value):
        raise ValueError("index_layout_changed")
    try:
        return datetime.fromisoformat(value.removesuffix("Z")+"+00:00")
    except ValueError:
        raise ValueError("index_layout_changed") from None


def feed(url, data, since, until):
    cur = feed_key(url)
    if cur is None:
        return None
    obj = json.loads(data)
    if not isinstance(obj, dict) or "nextCursor" not in obj or not isinstance(obj.get("items"), list):
        raise ValueError("index_layout_changed")
    items = obj["items"]
    nxt = obj["nextCursor"]
    if len(items)>100 or not items and nxt is not None:
        raise ValueError("index_layout_changed")
    if not items:
        return [("scope_gap", url, "Public portal returned an empty page; no independent whole-government coverage proof", since or "", "")]
    result=[]
    seen=set()
    prev=None
    for item in items:
        if not isinstance(item, dict):
            raise ValueError("index_layout_changed")
        rid=item.get("id")
        if not isinstance(rid, str) or not re.fullmatch(UUID,rid) or rid in seen or rid==cur or item.get("status")!="APPROVED":
            raise ValueError("index_layout_changed")
        seen.add(rid)
        raw=item.get("createdAt")
        stamp=timestamp(raw)
        edited=timestamp(item.get("updatedAt"))
        if edited<stamp or prev and stamp>prev:
            raise ValueError("index_layout_changed")
        prev=stamp
        title=item.get("title"); text=item.get("content"); author=item.get("author")
        dept=author.get("department") if isinstance(author,dict) else None
        if not isinstance(title,str) or not title.strip() or not isinstance(text,str) or not isinstance(dept,str) or not dept.strip():
            raise ValueError("index_layout_changed")
        title=title.strip()+" | Government of Nepal approved portal update"
        direct=BASE+"/updates/"+rid
        # Do not confuse the uploading official with the speaker named in the body.
        # The public card displays createdAt and may show a separate edit time.
        label="Official government portal posting department: "+dept.strip()+"\nPortal posting time: "+raw
        if edited>stamp:
            label+="\nPortal edit timestamp: "+item["updatedAt"]+" (material change not established)"
        label+="\nEvent and legal status require the original statement or document; the portal may reproduce other official/public reporting."
        result.append(("metadata",direct,title,raw,""))
        current=(not since or raw[:10]>=since) and (not until or raw[:10]<until)
        if current:
            if text.strip():
                result.append(("body",direct,title,raw,label+"\n"+text.strip()))
            else:
                result.append(("scope_gap",direct+"#empty-update",title+" | body unavailable",raw,""))
        attachments=item.get("attachments")
        if not isinstance(attachments,list):
            raise ValueError("index_layout_changed")
        aseen=set()
        for a in attachments:
            if not isinstance(a,dict) or not isinstance(a.get("id"),str) or not re.fullmatch(UUID,a["id"]) or a["id"] in aseen:
                raise ValueError("index_layout_changed")
            aseen.add(a["id"])
            mime=a.get("mimeType"); name=a.get("filename"); size=a.get("size")
            if not isinstance(mime,str) or not isinstance(name,str) or not name.strip() or type(size) is not int or size<0:
                raise ValueError("index_layout_changed")
            # Images in the observed cards were photographs. Do not import profile
            # pictures, comments, reactions or unrelated image galleries.
            if mime in ("application/pdf","application/vnd.openxmlformats-officedocument.wordprocessingml.document"):
                link=SEED+"/"+rid+"/attachments/"+a["id"]
                atitle=title+" | linked public document (portal post timestamp): "+name
                if current and mime=="application/pdf" and size<=24_000_000:
                    result.append(("doc",link,atitle,raw,""))
                elif current:
                    result.append(("scope_gap",link,atitle+" | document extraction not supported",raw,""))
                else:
                    result.append(("metadata",link,atitle,raw,""))
        if current and not text.strip() and not attachments:
            result.append(("scope_gap",direct+"#incomplete",title+" | no details",raw,""))
    if nxt is not None and (not isinstance(nxt,str) or not re.fullmatch(UUID,nxt) or nxt!=items[-1]["id"] or nxt==cur):
        raise ValueError("index_layout_changed")
    if nxt and since and prev.date().isoformat()>=since:
        result.append(("page",SEED+"?"+urlencode({"cursor":nxt}),"","",""))
    else:
        # The feed is sorted by posting time. Old edits or late approvals can fall
        # below the window, and other official communications may never be posted.
        result.append(("scope_gap",url+"#publication-coverage",
                       "Public approved posts ordered by portal posting time; not a complete PMO/ministry archive or an edit/approval history",since or "",""))
    return result


def pdf_body(url, data, title, posted, extractor):
    if not attachment_key(url) or not title or not posted or not data.startswith(b"%PDF"):
        raise ValueError("index_layout_changed")
    timestamp(posted)
    text=extractor(data,"np")
    return [("body",url,title,posted,"Official document linked in approved portal post; date shown is portal posting time, not the document's independently verified issue date.\n"+text)]
