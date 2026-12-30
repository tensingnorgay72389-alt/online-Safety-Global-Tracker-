"""Singapore public parliamentary date census and full official Hansard reports."""
from . import request_budget
from datetime import datetime
import json
import re
from urllib.parse import parse_qs, urlencode, urlsplit
from urllib.request import Request,urlopen

PARL="https://www.parliament.gov.sg"
ORDER=PARL+"/parliamentary-business/order-paper"
VOTES=PARL+"/parliamentary-business/votes-and-proceedings"
REPORT="https://sprs.parl.gov.sg/search/getHansardReport"
UI="https://sprs.parl.gov.sg/search/#/fullreport?sittingdate="

def flight(soup,key):
    """Read the public server-rendered dataset, not merely ten visible cards."""
    matches=[]
    for script in soup.find_all("script"):
        text=script.get_text()
        prefix="self.__next_f.push("
        if prefix not in text:continue
        try:
            seq=json.JSONDecoder().raw_decode(text.split(prefix,1)[1])[0]
        except ValueError:continue
        if not isinstance(seq,list) or len(seq)<2 or not isinstance(seq[1],str):continue
        token='"'+key+'":'
        if token in seq[1]:
            matches.append(json.JSONDecoder().raw_decode(seq[1].split(token,1)[1])[0])
    if len(matches)!=1:raise ValueError("index_layout_changed")
    return matches[0]

def iso(value):
    try:return datetime.strptime(value,"%d %B %Y").date().isoformat()
    except (TypeError,ValueError):raise ValueError("index_layout_changed") from None

def report_date(url):
    p=urlsplit(url)
    if p.scheme!="https" or p.hostname!="sprs.parl.gov.sg" or p.path!="/search/getHansardReport":
        return ""
    q=parse_qs(p.query)
    s=q.get("sittingDate",[""])[0]
    try:
        day=datetime.strptime(s,"%d-%m-%Y").date()
        if day.strftime("%d-%m-%Y")==s:return s
    except ValueError:pass
    raise ValueError("index_layout_changed")

def report_url(stamp):
    return REPORT+"?"+urlencode({"sittingDate":datetime.strptime(stamp,"%Y-%m-%d").strftime("%d-%m-%Y")})

def catalogue(url,soup,since=None,until=None):
    if url!=ORDER:return None
    v=flight(soup,"initData")
    if not isinstance(v,dict) or not isinstance(v.get("data"),list) or v.get("meta",{}).get("filter_count")!=len(v["data"]) or not v["data"]:
        raise ValueError("index_layout_changed")
    seen=set(); dates=set();out=[]
    for r in v["data"]:
        stamp=iso(r.get("date")); link=r.get("fileUrl","")
        title=r.get("fileTitle","")
        if (not link.startswith("/api/media/") or not link.lower().endswith(".pdf") or
            not isinstance(title,str) or not title or
            r.get("typeAdd") not in ("1","2","3",1,2,3) or not r.get("id") or r.get("id") in seen):
            raise ValueError("index_layout_changed")
        seen.add(r["id"])
        # Order paper is a dated agenda, not evidence a sitting took place.
        # Preserve each paper metadata row; queue only one full report per date.
        if (not since or since<=stamp) and (not until or stamp<=until):
            out.append(("metadata",PARL+link,title+" · published order paper",stamp,""))
            if stamp not in dates:
                out.append(("doc",report_url(stamp),"Full official sitting report "+stamp,stamp,""))
        dates.add(stamp)
    if since and (max(dates)<since or min(dates)>since):
        out.append(("scope_gap",url+"#catalogue-boundary","Order Papers catalogue latest listed date "+max(dates)+"; independent sitting calendar and publication lag not resolved",since,""))
    if not out:
        out.append(("scope_gap",url+"#no-listed-sitting","No order paper listed within requested dates; verify separate sitting calendar",since or "",""))
    return out

def special_fetch(url):
    stamp=report_date(url)
    if not stamp:return None
    payload=json.dumps({"sittingDate":stamp}).encode()
    req=Request(REPORT,data=payload,method="POST",headers={"Content-Type":"application/json","Accept":"application/json","Referer":"https://sprs.parl.gov.sg/search/","User-Agent":"OnlineSafetyPolicyMonitor/1.0 (weekly research)"})
    with urlopen(req,timeout=request_budget.timeout(20)) as r:
        data=r.read(24_000_001)
        if len(data)>24_000_000:raise ValueError("large_file")
        if r.geturl()!=REPORT:raise ValueError("index_layout_changed")
        return url,data,"application/json"

def response(url,data):
    stamp=report_date(url)
    if not stamp:return None
    from bs4 import BeautifulSoup
    j=json.loads(data)
    if not isinstance(j,dict) or j.get("metadata",{}).get("sittingDate")!=stamp:
        raise ValueError("publication_date_conflict")
    day=datetime.strptime(stamp,"%d-%m-%Y").date().isoformat()
    canonical=UI+stamp;out=[]
    for field in ("takesSectionVOList","writtenAnswersVOList","writtenAnsNAVOList"):
        rows=j.get(field)
        if not isinstance(rows,list):raise ValueError("index_layout_changed")
        for i,r in enumerate(rows):
            if not isinstance(r,dict):raise ValueError("index_layout_changed")
            title=r.get("title") or r.get("subTitle") or f"{field} section {i+1}"
            html=r.get("content")
            if not html:
                out.append(("scope_gap",canonical,title+" · section body unavailable",day,""));continue
            if not isinstance(html,str):raise ValueError("index_layout_changed")
            content=BeautifulSoup(html,"html.parser").get_text(" ",strip=True)
            if not content:
                out.append(("scope_gap",canonical,title+" · section body unavailable",day,""));continue
            detail=[]
            for k in ("clarificationTitle","clarificationSubTitle","clarificationText","footNotes","footNoteQuestions"):
                v=r.get(k)
                if isinstance(v,str) and v.strip():
                    detail.append(BeautifulSoup(v,"html.parser").get_text(" ",strip=True))
                elif v:
                    detail.append(json.dumps(v,ensure_ascii=False))
            prefix=f"[{r.get('sectionType') or field}; section {i+1}; printed pages {r.get('startPgNo') or '?'}–{r.get('endPgNo') or '?'}]"
            out.append(("body",canonical,title,day,prefix+"\n"+content+"\n"+"\n".join(detail)))
    if not any(r[0]=="body" for r in out):raise ValueError("empty_or_unparsed")
    # Annexure and vernacular records carry local publisher file paths;
    # do not turn them into invented/unsafe download URLs.
    for field in ("annexureList","vernacularList"):
        rows=j.get(field) or []
        if rows:
            out.append(("scope_gap",canonical,f"{len(rows)} {field} attachments not separately retrieved",day,""))
    return out
