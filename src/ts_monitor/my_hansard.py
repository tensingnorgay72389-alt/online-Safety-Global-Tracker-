"""Official Malaysian Digital Hansard public catalogue and speaker-turn archive.

The public Next.js server-rendered data is part of the displayed record. A
catalogue may lag sitting dates (especially Senate); a missing window is a
scope gap, not proof of no sittings. Preserve provisional status on transcripts.
"""
from datetime import date
import json
import re
from urllib.parse import urlsplit

ROOT="https://hansard.parlimen.gov.my"
CHAMBERS={"dewan-rakyat":"dr","dewan-negara":"dn"}

def path(url):
    p=urlsplit(url)
    if p.scheme!="https" or p.netloc!="hansard.parlimen.gov.my" or p.query or p.fragment:
        return ""
    return p.path.rstrip("/")

def day(x):
    if not isinstance(x,str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}",x):return ""
    try:return date.fromisoformat(x).isoformat()
    except ValueError:return ""

def props(soup,expected):
    el=soup.find("script",id="__NEXT_DATA__")
    try:
        j=json.loads(el.get_text())
        if j["page"]!=expected:raise ValueError
        return j["props"]["pageProps"]
    except (AttributeError,KeyError,TypeError,ValueError):
        raise ValueError("index_layout_changed") from None

def catalogue(url,soup,since=None,until=None):
    p=path(url)
    m=re.fullmatch("/katalog/(dewan-rakyat|dewan-negara)",p)
    if not m:return None
    chamber=m[1];code=CHAMBERS[chamber];data=props(soup,p)
    if data.get("meta",{}).get("id")!=p or not isinstance(data.get("archive"),dict) or not isinstance(data.get("parlimens"),list):
        raise ValueError("index_layout_changed")
    archive=data["archive"]
    if set(archive)!=set(data["parlimens"]) or not archive:raise ValueError("index_layout_changed")
    result=[]; seen=set(); out_of_cycle=[]
    # The catalogue exposes historical cycles and sitting titles; validate
    # the complete latest term and queue all dates in the requested window.
    # Historical cycles outside current term remain available for manual review.
    try:term=max(archive,key=int)
    except (TypeError,ValueError):raise ValueError("index_layout_changed") from None
    def walk(o):
        if not isinstance(o,dict):raise ValueError("index_layout_changed")
        if "sitting_list" in o:
            start,end=day(o.get("start_date")),day(o.get("end_date"))
            seq=o["sitting_list"]
            if not start or not end or start>end or not isinstance(seq,list):raise ValueError("index_layout_changed")
            for r in seq:
                if not isinstance(r,dict):raise ValueError("index_layout_changed")
                stamp=day(r.get("date"));sid=r.get("sitting_id");is_final=r.get("is_final")
                if (not stamp or not isinstance(sid,int) or sid<1
                    or r.get("filename")!=code+"_"+stamp or not isinstance(is_final,bool) or stamp in seen):
                    raise ValueError("index_layout_changed")
                if not start<=stamp<=end:
                    if since and stamp>=since:raise ValueError("index_layout_changed")
                    out_of_cycle.append(stamp)
                seen.add(stamp)
                yield stamp,is_final
        else:
            for k,v in o.items():
                if k in ("start_date","end_date"):continue
                if not k.isdigit():raise ValueError("index_layout_changed")
                yield from walk(v)
    for stamp,final in walk(archive[term]):
        link=ROOT+"/hansard/"+chamber+"/"+stamp
        title=f"{chamber.replace('-',' ').title()} official digital Hansard · {stamp} · "+("final" if final else "marked provisional")
        result.append(("doc" if not since or since<=stamp<=until else "metadata",link,title,stamp,""))
    if not seen:raise ValueError("index_layout_changed")
    if out_of_cycle and since:
        result.append(("scope_gap",url+"#cycle-inconsistency",f"{len(out_of_cycle)} older listed dates fall outside their catalogue cycle bounds; historic metadata is not proof of sitting classification.",since,""))
    if since and (max(seen)<since or min(seen)>since):
        result.append(("scope_gap",url+"#date-boundary",
                       f"Catalogue latest listed sitting is {max(seen)}; requested period not fully listed. Check official calendar and report publication separately.",since,""))
    return result

def detail(url,soup):
    p=path(url)
    m=re.fullmatch(r"/hansard/(dewan-rakyat|dewan-negara)/(\d{4}-\d{2}-\d{2})",p)
    if not m:return None
    chamber,stamp=m.groups()
    if not day(stamp):raise ValueError("index_layout_changed")
    data=props(soup,"/hansard/"+chamber+"/[...date]")
    if (data.get("meta",{}).get("id")!=p or data.get("date")!=stamp or
        data.get("filename")!=CHAMBERS[chamber]+"_"+stamp or not isinstance(data.get("speeches"),list)
        or not isinstance(data.get("is_final"),bool)):
        raise ValueError("index_layout_changed")
    turns=[]
    def walk(o,groups=()):
        if isinstance(o,list):
            for r in o:walk(r,groups)
        elif isinstance(o,dict) and "speech" in o:
            text=o["speech"];index=o.get("index");author=o.get("author")
            if not isinstance(text,str) or not isinstance(index,int) or index!=len(turns) or (author is not None and not isinstance(author,str)):
                raise ValueError("index_layout_changed")
            page=o.get("source_page_start")
            # Keep each visible attribution/turn; do not transform speakerless
            # question text or procedure into an attributed ministerial answer.
            label=f"[Turn {index}; printed p.{page if isinstance(page,int) else '?'}; {' / '.join(groups) or 'Opening'}]"
            turns.append(label+"\n"+(author or "Speaker not separately identified")+": "+text)
        elif isinstance(o,dict):
            if len(o)!=1:raise ValueError("index_layout_changed")
            for k,v in o.items():
                if not isinstance(k,str):raise ValueError("index_layout_changed")
                walk(v,groups+(k,))
        else:raise ValueError("index_layout_changed")
    walk(data["speeches"])
    if not turns:raise ValueError("empty_or_unparsed")
    title=chamber.replace("-"," ").title()+" · "+stamp+" · "+("final" if data["is_final"] else "official digital record marked provisional")
    return [("body",url,title,stamp,"\n\n".join(turns))]
