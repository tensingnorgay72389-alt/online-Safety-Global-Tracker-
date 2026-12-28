"""Public Thai Senate interpellation register. Only UI-visible fields survive.

The official dashboards call anonymous read-only endpoints to enumerate three
question types for a prime-minister period. A listed answer status or recipient
does not prove a government answer, and a question's date is not the answer date.
"""
from datetime import date
import json
import math
import re
from urllib.parse import parse_qs,quote,urlencode,urlsplit

ROOT="https://lis.senate.go.th"
REGISTER=ROOT+"/link_menu051.php"
PENDING=ROOT+"/slink_menu002.php"
PERIODS=ROOT+"/api/pm-period-list?table=pm-period"
LIST=ROOT+"/api/interpellation"
FIELDS=("id","interpellation_name","interpellation_date","answer_date","interpellation_type_id",
        "type_name","group_name","interpellation_code","interpeller_name","interpellee_name",
        "status_name_public","answerer")
GROUPS={
    "attachs":("attach_id","attach_attach_name","attach_file_name"),
    "form1_3s":("form1_3_id","form1_3_attach_name","form1_3_file_name"),
    "form7s":("form7_id","form7_attach_name","form7_file_name"),
    "followup_receives":("interpellation_followup_receive_attach_id","interpellation_followup_receive_attach_name","interpellation_followup_receive_file_name"),
    "followup_results":("interpellation_followup_result_attach_id","interpellation_followup_result_attach_name","interpellation_followup_result_file_name"),
}

def windows(url,since,until):
    if url==REGISTER:
        return [PERIODS]
    return None

def is_source(url):
    return url==REGISTER

def query(term,kind,page=1):
    return LIST+"?"+urlencode(dict(officer=1,q="",form_id="",interpellee_id="",type=kind,pm_period=term,
                                  interpellation_status_not=6,export=0,perPage=20,currentPage=page))

def key(url):
    u=urlsplit(url)
    if u.scheme!="https" or u.netloc!="lis.senate.go.th" or u.path!="/api/interpellation" or u.fragment:
        return None
    p=parse_qs(u.query,keep_blank_values=True)
    try:
        term,kind,page=(int(p[k][0]) for k in ("pm_period","type","currentPage"))
        if not 1<=term<=9999 or kind not in (1,2,3) or not 1<=page<=1000:
            return None
        if p!=parse_qs(urlsplit(query(term,kind,page)).query,keep_blank_values=True):
            return None
    except (KeyError,ValueError,TypeError):
        return None
    return term,kind,page

def stamp(v):
    if not isinstance(v,str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}(?: 00:00:00)?",v):
        return ""
    try:return date.fromisoformat(v[:10]).isoformat()
    except ValueError:return ""

def sanitize(url,data):
    """Strip case-management fields and unrelated internal metadata before parse."""
    if url==PERIODS:
        raw=json.loads(data)
        if not isinstance(raw,list):raise ValueError("index_layout_changed")
        return json.dumps([{k:r.get(k) for k in ("id","start_date","end_date")} for r in raw],
                          ensure_ascii=False).encode()
    if key(url) is None:return data
    raw=json.loads(data)
    if not isinstance(raw,dict) or not isinstance(raw.get("data"),list):raise ValueError("index_layout_changed")
    out={k:raw.get(k) for k in ("totalRecords","totalPage","recordsFiltered")}
    out["data"]=[]
    for row in raw["data"]:
        if not isinstance(row,dict):raise ValueError("index_layout_changed")
        clean={k:row.get(k) for k in FIELDS}
        for group,keys in GROUPS.items():
            seq=row.get(group)
            if seq is None:seq=[]
            if not isinstance(seq,list) or any(not isinstance(v,dict) for v in seq):
                raise ValueError("index_layout_changed")
            clean[group]=[{k:v.get(k) for k in keys} for v in seq]
        out["data"].append(clean)
    return json.dumps(out,ensure_ascii=False).encode()

def attachment(group,obj):
    id_key,label_key,file_key=GROUPS[group]
    aid,name=obj.get(id_key),obj.get(file_key)
    if (not str(aid).isdigit() or not 1<=int(aid)<=999999999 or not isinstance(name,str)
        or not name.lower().endswith(".pdf") or len(name)>300 or "/" in name or "\\" in name
        or re.search(r"[\x00-\x1f]",name) or name in (".","..")):
        return ""
    prefix=("/api/download-int-followup/"+("1" if group=="followup_results" else "2")
            if group.startswith("followup_") else "/api/download/2")
    return ROOT+prefix+"/"+str(aid)+"/"+quote(name,safe="")

def response(url,data,since,until):
    if url==PERIODS:
        raw=json.loads(data)
        if not isinstance(raw,list) or not raw or not since or not until:
            raise ValueError("index_layout_changed")
        selected=set()
        for r in raw:
            start=stamp(r.get("start_date")); end=stamp(r.get("end_date"))
            pid=r.get("id")
            if not isinstance(pid,int) or pid<1 or pid>9999 or not start or (r.get("end_date") and not end):
                raise ValueError("index_layout_changed")
            if start<=until and (not end or end>=since):
                selected.add(pid)
        if not selected:raise ValueError("index_layout_changed")
        rows=[("page",query(t,k),"","","") for t in sorted(selected) for k in (1,2,3)]
        # A previous prime-minister period may contain late responses. Do not
        # claim completeness for dates not covered by the current-period query.
        if len(selected)<len(raw):
            rows.append(("scope_gap",REGISTER+"#prior-periods","Earlier prime-minister periods not enumerated; late replies may be missing",since,""))
        return rows
    keys=key(url)
    if keys is None:return None
    term,kind,page=keys
    data=json.loads(sanitize(url,data))
    try:
        count=int(data["recordsFiltered"]);total=int(data["totalRecords"]);pages=int(data["totalPage"])
        length=len(data["data"])
    except (TypeError,ValueError,KeyError):raise ValueError("index_layout_changed") from None
    expected_pages=math.ceil(count/20)
    if not 0<=count<=20000 or total<count or pages not in ({0,1} if not count else {expected_pages}) or page>max(1,pages) or length!=min(20,max(0,count-20*(page-1))):
        raise ValueError("index_layout_changed")
    if not count:return [("empty",url,"No rows in this public period/type","","")]
    result=[]; seen=set(); docs=set()
    for r in data["data"]:
        rid=r.get("id"); title=r.get("interpellation_name")
        qdate=stamp(r.get("interpellation_date")); adate=stamp(r.get("answer_date"))
        if (not str(rid).isdigit() or rid in seen or not isinstance(title,str) or not title.strip()
            or str(r.get("interpellation_type_id"))!=str(kind) or not qdate
            or (r.get("answer_date") and not adate)):
            raise ValueError("index_layout_changed")
        seen.add(rid)
        label=f"Thai Senate #{rid} | {title} | {r.get('interpeller_name') or ''} | {r.get('status_name_public') or ''}"
        marker=REGISTER+"#question-"+str(rid)
        result.append(("metadata",marker,label,qdate,""))
        if adate:
            result.append(("metadata",marker+"-answer",label+" | recorded answer date (text unverified)",adate,""))
        dated_current=(not since or qdate>=since) or (adate and (not since or adate>=since))
        question_files=answer_files=0
        for group in GROUPS:
            for obj in r[group]:
                target=attachment(group,obj)
                if not target or target in docs:continue
                docs.add(target)
                if group=="form1_3s":
                    published=qdate;role="question document";question_files+=1
                elif group=="form7s":
                    published=adate;role="answer/meeting document (verify text)";answer_files+=1
                else:
                    published="";role="related attachment, date unverified"
                # Older unlabelled attachments are outside the weekly selection,
                # retain only their public metadata without assigning invented dates.
                if not published and not dated_current:
                    result.append(("metadata",target,label+" | "+role,"",""))
                else: result.append(("doc",target,label+" | "+role,published,""))
        if not question_files and (not since or qdate>=since):
            result.append(("missing",marker+"-source",label+" | no public question PDF",qdate,""))
        if adate and not answer_files and (not since or adate>=since):
            result.append(("missing",marker+"-answer-source",label+" | no public answer PDF",adate,""))
        if not adate and dated_current and "ตอบแล้ว" in str(r.get("status_name_public") or ""):
            result.append(("scope_gap",marker+"-answer-date",label+" | answered status without an answer date",qdate,""))
    if page==1:
        result.extend(("page",query(term,kind,p),"","","") for p in range(2,pages+1))
    return result
