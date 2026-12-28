"""European Parliament open data: plenary census, written questions and linked answers.

Publisher indexes are references, never counted as reviewed statements. The
current feed lists documents updated within its own one-month period; each
question/answer is dated independently before entering the seven-day archive.
"""
from datetime import date
import csv
import io
import json
import re
from urllib.parse import parse_qs, urlencode, urlsplit

BASE = "https://data.europarl.europa.eu"
API = BASE + "/api/v2"
MEETINGS = API + "/meetings"
QUESTIONS = API + "/parliamentary-questions"
FEED = QUESTIONS + "/feed"
PLENARY = API + "/plenary-session-documents"
PDF_HOSTS = {"data.europarl.europa.eu", "redmapl3.europarl.europa.eu"}
ID = re.compile(r"(?:[EPOIG]-\d+-\d{4}-\d{6}|CRE-\d+-\d{4}-\d{2}-\d{2})")
QID = re.compile(r"[EPOIG]-\d+-\d{4}-\d{6}")
CRE = re.compile(r"CRE-\d+-(\d{4}-\d{2}-\d{2})")
# Official frozen multilingual dataset versions, not a rolling source.
BULK = {2024: BASE + "/distribution/parliamentary-questions_2024_56_en.csv",
        2025: BASE + "/distribution/parliamentary-questions_2025_43_en.csv"}
BULK_LABEL = "European Parliament published annual Q&A metadata snapshot"


def dated(s):
    try:
        v=date.fromisoformat(s)
        if s==v.isoformat():return s
    except (ValueError,TypeError):pass
    raise ValueError("index_layout_changed")


def windows(url,since,until):
    if url in (MEETINGS, QUESTIONS):
        return [url+"?"+urlencode(dict(year=year,limit=1000 if url==QUESTIONS else 100,offset=0))
                for year in range(int(since[:4]),int(until[:4])+1)]
    if url==FEED:return [url]
    return None


def recognized(url):
    p=urlsplit(url)
    return p.hostname=="data.europarl.europa.eu" and p.path.startswith("/api/v2/") and (
        p.path in ("/api/v2/meetings","/api/v2/parliamentary-questions","/api/v2/parliamentary-questions/feed")
        or any(p.path.startswith(prefix+"/") for prefix in ("/api/v2/parliamentary-questions","/api/v2/plenary-session-documents")))


def empty_response(url):
    p=urlsplit(url)
    # HTTP 204 was independently verified for exact annual census exhaustion.
    # A document detail with no content is a missing document, never empty.
    return recognized(url) and p.path in ("/api/v2/meetings","/api/v2/parliamentary-questions","/api/v2/parliamentary-questions/feed")


def _rows(data):
    envelope=json.loads(data)
    if not isinstance(envelope,dict) or not isinstance(envelope.get("data"),list):
        raise ValueError("index_layout_changed")
    if any(not isinstance(r,dict) for r in envelope["data"]):
        raise ValueError("index_layout_changed")
    return envelope["data"]


def _title(r):
    names=r.get("title_dcterms",{})
    if not isinstance(names,dict):raise ValueError("index_layout_changed")
    return names.get("en") or next(iter(names.values()),"") or r.get("identifier","")


def _pdf(r, lang):
    expr=r.get("is_realized_by",[])
    ident=r["identifier"]
    for e in expr:
        if not e.get("id","").endswith("/"+lang):continue
        for f in e.get("is_embodied_by",[]):
            if not f.get("media_type","").endswith("/application/pdf"):continue
            path=f.get("is_exemplified_by","")
            if (not path.startswith("distribution/") or ".." in path.split("/") or
                not path.endswith(".pdf") or ident not in path or not re.fullmatch(r"[A-Za-z0-9_./-]+",path)):
                raise ValueError("index_layout_changed")
            return BASE+"/"+path
    return ""


def _in(stamp,since,until):
    return (not since or since<=stamp) and (not until or stamp<=until)


def _pagination(url,rows):
    q=parse_qs(urlsplit(url).query)
    limit=int(q.get("limit",["100"])[0]);offset=int(q.get("offset",["0"])[0])
    if not 1<=limit<=1000 or offset<0 or len(rows)>limit:raise ValueError("index_layout_changed")
    if len(rows)==limit:
        q["offset"]=[str(offset+limit)]
        yield "page",urlsplit(url)._replace(query=urlencode(q,doseq=True)).geturl(),"","",""


def response(url,data,since=None,until=None):
    if not recognized(url):return None
    rows=_rows(data); p=urlsplit(url)
    if p.path=="/api/v2/meetings":
        year=parse_qs(p.query).get("year",[""])[0]
        result=[];seen=set()
        for r in rows:
            stamp=dated(r.get("activity_date")); key=r.get("activity_id","")
            if stamp[:4]!=year or key!="MTG-PL-"+stamp or key in seen or r.get("had_activity_type")!="def/ep-activities/PLENARY_SITTING":
                raise ValueError("index_layout_changed")
            seen.add(key)
            result.append(("metadata",BASE+"/"+r["id"],"Plenary sitting census "+stamp,stamp,""))
            if not _in(stamp,since,until):continue
            cre=[v.rsplit("/",1)[-1] for v in r.get("recorded_in_a_realization_of",[]) if CRE.fullmatch(v.rsplit("/",1)[-1])]
            if len(cre)!=1 or CRE.fullmatch(cre[0]).group(1)!=stamp:
                result.append(("missing",BASE+"/"+r["id"],"Plenary verbatim proceedings not linked",stamp,"")); continue
            result.append(("doc",PLENARY+"/"+cre[0],"Full plenary verbatim proceedings "+cre[0],stamp,""))
        result+=list(_pagination(url,rows))
        return result or [("empty",url,"","","")]
    if p.path in ("/api/v2/parliamentary-questions","/api/v2/parliamentary-questions/feed"):
        result=[];seen=set();year=parse_qs(p.query).get("year",[""])[0]
        for r in rows:
            ident=r.get("identifier","")
            if not QID.fullmatch(ident) or (year and ident.split("-")[2]!=year) or ident in seen or r.get("id")!="eli/dl/doc/"+ident:
                raise ValueError("index_layout_changed")
            seen.add(ident)
            # These indexes have IDs only; no date or names can be inferred.
            result.append(("metadata",BASE+"/"+r["id"],ident,"",""))
            result.append(("doc",QUESTIONS+"/"+ident,ident,"",""))
        if p.path.endswith("/feed"):
            # The feed probe returned 499 entries in one response. If the
            # service later caps it, flag it rather than claim an exhaustive month.
            if len(rows)>=500:
                result.append(("scope_gap",url+"#feed-cap","Question update feed reaches possible cap; independent pagination needed",until or "",""))
        else:result+=list(_pagination(url,rows))
        return result or [("empty",url,"","","")]
    ident=p.path.rsplit("/",1)[-1]
    if not ID.fullmatch(ident) or len(rows)!=1 or rows[0].get("identifier")!=ident:
        raise ValueError("index_layout_changed")
    r=rows[0];stamp=dated(r.get("document_date"));result=[]
    def add(item,language,label):
        item_id=item["identifier"]; day=dated(item.get("document_date"))
        title=label+": "+_title(item)
        result.append(("metadata",BASE+"/"+item["id"],title,day,""))
        if not _in(day,since,until):return
        link=_pdf(item,language)
        if not link and language=="en":
            origins=item.get("originalLanguage") or []
            for expression in item.get("is_realized_by",[]):
                if expression.get("language") not in origins:continue
                fallback=expression.get("id","").rsplit("/",1)[-1]
                if not re.fullmatch(r"[a-z]{2,3}",fallback):continue
                link=_pdf(item,fallback)
                if link:
                    title+=" · original language "+fallback
                    break
        if link:result.append(("doc",link,title,day,""))
        else:result.append(("missing",BASE+"/"+item["id"],title+" (no verified language PDF)",day,""))
    if CRE.fullmatch(ident):
        if CRE.fullmatch(ident).group(1)!=stamp:raise ValueError("publication_date_conflict")
        add(r,"mul","Full plenary verbatim report "+ident)
    else:
        add(r,"en","Parliamentary question "+ident)
        for a in r.get("inverse_answers_to",[]):
            if a.get("answers_to")!=r.get("id") or a.get("identifier") is None:
                raise ValueError("index_layout_changed")
            a_id=a["identifier"]
            if not re.fullmatch(re.escape(ident)+r"-ASW(?:-[A-Z0-9]+)?",a_id):
                raise ValueError("index_layout_changed")
            add(a,"en","Commission/Council answer to "+ident+" ("+a_id+")")
    return result


def bulk_rows(data,since,until):
    """Preserve all dated annual question references, no claim of body review."""
    fieldnames={"document_identifier","document_title_en","document_title","document_date",
                "document_creator_person","document_pdf","document_answers_pdf","document_URI"}
    reader=csv.DictReader(io.StringIO(data.decode("utf-8-sig")))
    if not fieldnames.issubset(reader.fieldnames or []):raise ValueError("index_layout_changed")
    seen=set()
    for r in reader:
        ident=r["document_identifier"]; stamp=dated(r["document_date"])
        if not QID.fullmatch(ident) or ident in seen or r["document_URI"]!=BASE+"/eli/dl/doc/"+ident:
            raise ValueError("index_layout_changed")
        seen.add(ident)
        if _in(stamp,since,until):
            yield r
