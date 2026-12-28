"""Official Digital Parliament of Nepal public meeting archive.

The publisher's calendar accepts Gregorian bounds but displays Bikram
Sambat dates. Only the detail Event JSON-LD startDate establishes an exact
Gregorian date; never infer date from an index title or use crawl time.
Committee minutes and meeting summaries are separate from video-only
plenary and discussion metadata. No automatic attribution or invented Q&A.
"""
from datetime import date, datetime, timedelta
import json
import re
from urllib.parse import urlsplit, urlencode, parse_qs, urljoin

from bs4 import BeautifulSoup

ROOT="https://digital.parliament.gov.np"
SEED=ROOT+"/baithak"
LIST=ROOT+"/portal/baithak-meetings"
TYPES=("hor","na","joint","committee")
UUID=r"[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}"
DETAIL=re.compile(r"/baithak-detail/"+UUID)
DIGITS=str.maketrans("०१२३४५६७८९","0123456789")


def query(kind,since,until,page=1):
    if kind not in TYPES or date.fromisoformat(since)>date.fromisoformat(until) or not 1<=page<=2000:
        raise ValueError("index_layout_changed")
    return LIST+"?"+urlencode(dict(meeting_type=kind,date_from=since,date_to=until,page=page))


def key(url):
    u=urlsplit(url)
    if u.scheme!="https" or u.netloc!="digital.parliament.gov.np" or u.path!="/portal/baithak-meetings" or u.fragment:
        return None
    try:
        args=parse_qs(u.query)
        if set(args)!={"meeting_type","date_from","date_to","page"} or any(len(x)!=1 for x in args.values()):
            return None
        kind,since,until,page=(args[x][0] for x in ("meeting_type","date_from","date_to","page"))
        page=int(page)
        if parse_qs(urlsplit(query(kind,since,until,page)).query)!=args:
            return None
        return kind,since,until,page
    except (ValueError,KeyError):
        return None


def windows(url,since,until):
    return [query(kind,since,until) for kind in TYPES] if url==SEED else None


def catalogue(url,data):
    selector=key(url)
    if selector is None:return None
    kind,since,until,page=selector
    raw=json.loads(data)
    if not isinstance(raw,dict) or type(raw.get("hasMore")) is not bool or type(raw.get("empty")) is not bool or type(raw.get("nextPage")) is not int or raw["nextPage"]!=page+1:
        raise ValueError("index_layout_changed")
    def parse(html):
        if not isinstance(html,str):
            raise ValueError("index_layout_changed")
        soup=BeautifulSoup(html,"html.parser")
        rows={}
        for a in soup.select("a.cal-row-v2[href]"):
            u=urlsplit(urljoin(ROOT,a["href"]))
            title=a.select_one(".cal-row-v2__name")
            if u.scheme!="https" or u.netloc!="digital.parliament.gov.np" or not DETAIL.fullmatch(u.path) or u.query or u.fragment or not title:
                raise ValueError("index_layout_changed")
            if u.geturl() in rows:
                raise ValueError("index_layout_changed")
            rows[u.geturl()]=title.get_text(" ",strip=True)
        return rows
    rows=parse(raw.get("html")); copies=parse(raw.get("listHtml"))
    if rows!=copies:
        raise ValueError("index_layout_changed")
    summary=raw.get("resultSummary")
    count=re.search(r"(\d+)\s+बैठक",str(summary).translate(DIGITS))
    if not count:
        if raw["empty"] and not rows and not raw["hasMore"]:
            return [("scope_gap",url,"Explicit empty publisher query; no independent date coverage proof","","")]
        raise ValueError("index_layout_changed")
    count=int(count.group(1))
    if rows and (raw["empty"] or len(rows)>count) or not rows and (raw["hasMore"] or not raw["empty"]):
        raise ValueError("index_layout_changed")
    if not rows:
        return [("scope_gap",url,"Explicit empty publisher query; no independent date coverage proof","","")]
    # The exact Gregorian date is only on the detail Event JSON-LD. The
    # calendar filter is useful for discovery but not an attested row date.
    result=[("doc",link,title,"","") for link,title in rows.items()]
    if raw["hasMore"]:
        result.append(("page",query(kind,since,until,page+1),"","",""))
    return result


def detail(url,soup,listed=""):
    u=urlsplit(url)
    if u.scheme!="https" or u.netloc!="digital.parliament.gov.np" or not DETAIL.fullmatch(u.path) or u.query or u.fragment:
        return None
    events=[]
    for sc in soup.select('script[type="application/ld+json"]'):
        try:d=json.loads(sc.get_text())
        except (ValueError,TypeError):continue
        if isinstance(d,dict) and d.get("@type")=="Event" and d.get("url")==url:
            events.append(d)
    if len(events)!=1:
        raise ValueError("index_layout_changed")
    event=events[0]; title=soup.select_one("h1.meet-title")
    if not title or title.get_text(" ",strip=True)!=event.get("name"):
        raise ValueError("index_layout_changed")
    name=title.get_text(" ",strip=True)
    try:
        when=datetime.fromisoformat(event["startDate"])
        if when.utcoffset()!=timedelta(hours=5,minutes=45):raise ValueError
        day=when.date().isoformat()
    except (KeyError,TypeError,ValueError):
        raise ValueError("missing_publication_date") from None
    if listed and listed!=day:
        raise ValueError("publication_date_conflict")
    rows=[("metadata",url,name+" | official publisher meeting; date from Event.startDate",day,"")]
    minutes=soup.select_one("#section-minutes .pcard-body")
    agenda=soup.select_one("#section-agenda .pcard-body")
    overview=soup.select_one("#section-overview .pcard-body")
    if minutes and len(minutes.get_text(" ",strip=True))>=40:
        text="Committee published minutes (not verbatim speech transcript)\n"+minutes.get_text("\n",strip=True)
        if agenda:text="Published agenda\n"+agenda.get_text("\n",strip=True)+"\n"+text
        rows.append(("body",url+"#section-minutes",name+" · official written minutes",day,text))
        rows.append(("scope_gap",url,"Committee minutes are not a full verbatim transcript",day,""))
    elif overview and len(overview.get_text(" ",strip=True))>=60:
        rows.append(("body",url+"#section-overview",name+" · published meeting overview",day,
                     "Publisher meeting overview only; not verbatim proceedings or a government reply\n"+overview.get_text("\n",strip=True)))
        rows.append(("scope_gap",url,"Full written proceedings not present; video/other evidence must be reviewed",day,""))
    else:
        rows.append(("scope_gap",url,"No substantive written minutes or overview; video/other evidence must be reviewed",day,""))
    # Explicitly separate speaker segment references from reviewed positions.
    # Don't turn captions, or a reply heading, into the politician's stance.
    script=soup.select_one("script#discussionParticipantsModalData")
    if script:
        records=json.loads(script.get_text())
        if not isinstance(records,dict):
            raise ValueError("index_layout_changed")
        for k,v in records.items():
            if not re.fullmatch(UUID,k) or not isinstance(v,dict) or v.get("uuid")!=k or not isinstance(v.get("name"),str):
                raise ValueError("index_layout_changed")
            speaker=v["name"].strip()
            if not speaker:continue
            category=str(v.get("categoryLabel") or "")
            caption=BeautifulSoup(str(v.get("textContent") or ""),"html.parser").get_text(" ",strip=True)
            label=speaker+" | "+category+" | publisher segment metadata (not an attributed position)"
            if caption:label+=" | publisher caption: "+caption[:400]
            rows.append(("metadata",url+"#discussion-"+k,label,day,""))
    return rows
