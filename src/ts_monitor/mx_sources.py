"""Mexican official gazette's documented SIDOF open-data API.

An independent publisher-declared date index spans all three editions,
including extraordinary editions. The plain DOF edition pages remain a
cross-check. A titleless institutional divider is not a law or a document,
and is confirmed through the exact note detail before being marked metadata.
"""
from datetime import date,datetime,timedelta
import json
import re
from urllib.parse import urlsplit
from bs4 import BeautifulSoup

ROOT="https://sidof.segob.gob.mx/dof/sidof/notas"
EDITION_KEYS={"MAT":"NotasMatutinas","VES":"NotasVespertinas","EXT":"NotasExtraordinarias"}

def day(v):
    if not isinstance(v,str):return ""
    try:return datetime.strptime(v,"%d-%m-%Y").date().isoformat()
    except ValueError:return ""

def key(url):
    p=urlsplit(url)
    if p.scheme!="https" or p.hostname!="sidof.segob.gob.mx" or p.query or p.fragment:return None
    m=re.fullmatch(r"/dof/sidof/notas/(\d{2}-\d{2}-\d{4})",p.path)
    if m and day(m[1]):return ("date",day(m[1]))
    m=re.fullmatch(r"/dof/sidof/notas/nota/(\d+)",p.path)
    if m:return ("note",m[1])
    return None

def windows(url,since,until):
    if url!=ROOT:return None
    lo=date.fromisoformat(since);hi=date.fromisoformat(until)
    if hi<=lo or (hi-lo).days>31:raise ValueError("invalid_window")
    return [ROOT+"/"+(lo+timedelta(days=i)).strftime("%d-%m-%Y") for i in reversed(range((hi-lo).days))]

def numeric(value):
    if isinstance(value,bool):return ""
    text=str(value or "")
    return text if re.fullmatch(r"[1-9]\d*",text) else ""

def label(row):
    t=row.get("titulo")
    return t.strip() if isinstance(t,str) and t.strip() and t.strip().lower()!="null" else ""

def doc_source(id):
    return "https://sidof.segob.gob.mx/notas/docFuente/"+id

def response(url,data,listing_title="",listing_published=""):
    parsed=key(url)
    if parsed is None:return None
    d=json.loads(data)
    if not isinstance(d,dict) or d.get("messageCode")!=200 or d.get("response")!="OK":raise ValueError("sidof_api_error")
    if parsed[0]=="date":
        stamp=parsed[1];rows=[];seen=set();editions=set()
        for edition,field in EDITION_KEYS.items():
            values=d.get(field)
            if not isinstance(values,list):raise ValueError("index_layout_changed")
            if values:editions.add(edition)
            for row in values:
                if not isinstance(row,dict):raise ValueError("index_layout_changed")
                id=numeric(row.get("codNota"));diary=numeric(row.get("codDiario"))
                if not id or not diary or day(row.get("fecha"))!=stamp or id in seen:
                    raise ValueError("publication_date_conflict" if day(row.get("fecha"))!=stamp else "index_layout_changed")
                seen.add(id)
                title=label(row) or "Untitled SIDOF index entry · "+str(row.get("codOrgaDos") or row.get("nombreCodOrgaUno") or "")
                rows.append(("doc",ROOT+"/nota/"+id,edition+" · DOF "+id+" · "+title,stamp,""))
        # Explicit empty metadata for all three edition arrays plus no image/audio
        # edition indicator is acceptable; unknown layout is not an empty result.
        if not rows:
            if d.get("imagenesDiario")!=[] or d.get("audioSumario")!=[]:raise ValueError("index_layout_changed")
            return [("empty",url,"","","")]
        return rows
    id=parsed[1];n=d.get("Nota")
    if not isinstance(n,dict) or numeric(n.get("codNota"))!=id:raise ValueError("index_layout_changed")
    stamp=day(n.get("fecha"))
    if not stamp or (listing_published and stamp!=listing_published):raise ValueError("publication_date_conflict")
    title=label(n)
    raw=n.get("cadenaContenido")
    if not title and (raw is None or raw=="") and n.get("codOrgaDos") and n.get("existeDoc") in ("N",None) and not d.get("tamanioExcesivo"):
        return [("metadata",doc_source(id),listing_title or "SIDOF institutional section heading · "+str(n["codOrgaDos"]),stamp,"")]
    if d.get("tamanioExcesivo") or not isinstance(raw,str) or len(raw)<50:
        return [("doc",doc_source(id),listing_title or title or "SIDOF "+id,stamp,"")]
    soup=BeautifulSoup(raw,"html.parser")
    for tag in soup.select("script,style,noscript,iframe"):tag.decompose()
    text=soup.get_text("\n",strip=True)
    if len(text)<40:raise ValueError("empty_or_unparsed")
    return [("body",doc_source(id),listing_title or title or "SIDOF "+id,stamp,text)]
