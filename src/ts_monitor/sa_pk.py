"""Official Shura reporting, Saudi Press Agency and Pakistani Senate register adapters."""
from datetime import datetime, timezone, timedelta
from urllib.parse import urlsplit, urljoin, parse_qs
import json
import re
from .vn_ph import text, local_day

SHURA_ROOT="/wps/wcm/connect/shuraarabic/internet/news"
AR_MONTHS="يناير فبراير مارس أبريل مايو يونيو يوليو أغسطس سبتمبر أكتوبر نوفمبر ديسمبر".split()


def arabic_gregorian(value):
    match=re.search(r"الموافق\s*(\d{1,2})\s+(\S+)\s+(\d{4})\s*م?",value)
    if not match:
        return ""
    month=match[2].replace("ابريل","أبريل").replace("اغسطس","أغسطس").replace("اكتوبر","أكتوبر")
    if month not in AR_MONTHS:
        return ""
    try:
        return datetime(int(match[3]),AR_MONTHS.index(month)+1,int(match[1])).date().isoformat()
    except ValueError:
        return ""


def listing(url,soup,since):
    p=urlsplit(url); path=p.path.rstrip("/"); host=p.hostname
    if host=="www.shura.gov.sa" and path.lower()==SHURA_ROOT:
        rows=[]
        for card in soup.select(".news-blocks-list .news-block"):
            a=card.select_one(".news-content h6 a[href]")
            if not a:
                continue
            target=urlsplit(urljoin(url,a["href"]))
            if target.scheme=="https" and target.hostname==host and target.path.lower().startswith(SHURA_ROOT+"/"):
                rows.append(("doc",target.geturl(),text(a),arabic_gregorian(text(card.select_one(".date"))),""))
        if not rows:
            raise ValueError("index_layout_changed")
        dates=[r[3] for r in rows]
        crossed=bool(since and all(dates) and dates==sorted(dates,reverse=True) and any(d<since for d in dates))
        # WCM has an explicit forward arrow; avoid guessing a page.
        if not crossed:
            nxt=next((a for a in soup.select('a[href*="WCM_Page."]') if text(a)==">"),None)
            if nxt:
                target=urlsplit(urljoin(url,nxt["href"]))
                if target.scheme=="https" and target.hostname==host and target.path.rstrip("/").lower()==SHURA_ROOT:
                    rows.append(("page",target.geturl(),"","",""))
        return rows
    if host in ("senate.gov.pk","www.senate.gov.pk") and path in ("/en/debates.php","/en/questions.php"):
        table=soup.select_one("table#example")
        if not table or [text(x) for x in table.select("thead th")]!=["S. No.","Parliamentary Year","Session","Date","File"]:
            raise ValueError("index_layout_changed")
        folder="questions" if path.endswith("questions.php") else "debates"
        rows=[];seen=set();undated=0
        for tr in table.select("tbody tr"):
            cells=tr.select(":scope > td")
            if len(cells)!=5:raise ValueError("index_layout_changed")
            day=local_day(text(cells[3]))
            a=cells[4].select_one("a[href]")
            dest=urlsplit(urljoin(url,a["href"])) if a else None
            if not day:
                undated+=1;continue
            if since and day<since:continue
            if not dest or dest.scheme!="https" or dest.hostname not in ("senate.gov.pk","www.senate.gov.pk") or not re.fullmatch(r"/uploads/documents/"+folder+r"/\d+_\d+\.pdf",dest.path):
                rows.append(("scope_gap",url,"Senate "+folder+" entry missing verified PDF",day,""));continue
            key=(day,dest.geturl())
            if key in seen:continue
            seen.add(key)
            title="Senate "+folder+" · "+text(cells[2])+" · "+day
            if "un-edited" in text(cells[4]).lower():title+=" · Un-edited"
            rows.append(("doc",dest.geturl(),title,day,""))
        if undated:rows.append(("scope_gap",url,f"{undated} Senate {folder} index entries have unresolved dates",since or "",""))
        if not rows:rows.append(("scope_gap",url,"No listed Senate "+folder+" in window; independent sitting calendar needed",since or "",""))
        return rows
    if host in ("senate.gov.pk","www.senate.gov.pk") and path=="/en/gbna.php":
        table=soup.select_one("table#example")
        if not table:
            raise ValueError("index_layout_changed")
        rows=[]; historical=[]; missing=0
        fields=["National Assembly passage","Receipt from National Assembly","Circulation",
                "Senate introduction/referral","Committee report","Senate consideration/passage/rejection/withdrawal",
                "Transmission to National Assembly","Presidential assent"]
        headers=[text(x) for x in table.select("thead tr th")]
        if len(headers)!=12 or "Date of assent" not in headers[9]:
            raise ValueError("index_layout_changed")
        for tr in table.select("tbody tr"):
            cells=tr.select(":scope > td")
            if len(cells)!=12:continue
            title=text(cells[1])
            if not title:continue
            dates=[local_day(text(cells[i])) for i in range(2,10)]
            remarks=text(cells[10])
            a=cells[11].select_one("a[href]")
            dest=urlsplit(urljoin(url,a["href"])) if a else None
            pdf=dest.geturl() if dest and dest.scheme=="https" and dest.hostname in ("senate.gov.pk","www.senate.gov.pk") and re.fullmatch(r"/uploads/documents/\d+_\d+\.pdf",dest.path) else ""
            if not any(dates):
                missing+=1;continue
            body=title+"\n"+"\n".join(f+": "+(d or "not stated") for f,d in zip(fields,dates))+"\nRemarks: "+remarks+"\nBill text: "+pdf
            dated=sorted(set(d for d in dates if d))
            selected=[d for d in dated if not since or d>=since]
            if selected:
                for d in selected:rows.append(("body",url,title,d,body))
                if pdf and dates[0] and (not since or dates[0]>=since):
                    rows.append(("doc",pdf,title+" · National Assembly passed text",dates[0],""))
            else:historical.append(("body",url,title,dated[-1],body))
        if missing:rows.append(("undated",url,f"{missing} government bill rows with unresolved action dates","",""))
        if not rows and historical:rows.append(historical[0])
        if not rows:raise ValueError("index_layout_changed")
        return rows
    if host in ("senate.gov.pk","www.senate.gov.pk") and path=="/en/pbs.php":
        table=soup.select_one("table#example")
        if not table:
            raise ValueError("index_layout_changed")
        rows=[]; historical=[]; missing=0
        fields=["Notice","Introduction/referral","Committee report","Notice for passage/withdrawal","Consideration/passage/rejection/withdrawal","Transmission to National Assembly"]
        for tr in table.select("tbody tr"):
            cells=tr.select(":scope > td")
            if len(cells)<11:
                continue
            title=text(cells[1]); mover=text(cells[2])
            if not title:
                continue
            # Official register carries all distinct action fields, including
            # dates of progression for bills introduced years ago.
            dates=[local_day(text(cells[i])) for i in range(3,9)]
            remarks=text(cells[9])
            anchor=cells[10].select_one("a[href]")
            target=urlsplit(urljoin(url,anchor["href"])) if anchor else None
            pdf=target.geturl() if target and target.scheme=="https" and target.hostname in ("senate.gov.pk","www.senate.gov.pk") and re.fullmatch(r"/uploads/documents/\d+_\d+\.pdf",target.path) else ""
            if not any(dates):
                missing+=1
                continue
            body=title+"\nMover: "+mover+"\n"+"\n".join(f+": "+(d or "not stated") for f,d in zip(fields,dates))+"\nRemarks: "+remarks+"\nBill text: "+pdf
            dated=sorted(set(d for d in dates if d))
            selected=[d for d in dated if not since or d>=since]
            if selected:
                for day in selected:
                    rows.append(("body",url,title,day,body))
                if pdf and dates[1] and (not since or dates[1]>=since):
                    rows.append(("doc",pdf,title+" · introduced bill text",dates[1],""))
            else:
                historical.append(("body",url,title,dated[-1],body))
        if missing:
            rows.append(("undated",url,f"{missing} bill rows with unresolved date","",""))
        if not rows and historical:
            rows.append(historical[0])
        if not rows:
            raise ValueError("index_layout_changed")
        return rows
    return None


def detail(url,soup):
    p=urlsplit(url);path=p.path.rstrip("/")
    if p.hostname=="www.shura.gov.sa" and path.lower().startswith(SHURA_ROOT+"/"):
        block=soup.select_one("main .border-card:has(.newsStars)")
        if not block or not block.select_one(".newsStars"):
            raise ValueError("index_layout_changed")
        title=text(block.select_one("h2"));stamp=arabic_gregorian(text(block.select_one(".news-date")))
        if not title or not stamp:
            raise ValueError("index_layout_changed")
        return [("body",url,title,stamp,text(block.select_one(".newsStars")))]
    if p.hostname in ("spa.gov.sa","www.spa.gov.sa") and re.fullmatch(r"/(?:en/|ar/)?N\d+",path):
        script=soup.select_one('script#__NEXT_DATA__')
        try:
            payload=json.loads(script.string)["props"]["pageProps"]["newsDetails"]
            uuid=path.split("/")[-1]
            if payload["uuid"]!=uuid or type(payload["published_at"]) is not int:
                raise ValueError()
            day=datetime.fromtimestamp(payload["published_at"],timezone(timedelta(hours=3))).date().isoformat()
            title=payload["title"];content=payload["content"]
            if not isinstance(title,str) or not isinstance(content,str) or not title.strip() or not content.strip():
                raise ValueError()
            # Select only public article fields; never expose hydration tokens
            # or runtime configuration in the archived article.
            return [("body",url,title,day,content)]
        except (AttributeError,KeyError,TypeError,ValueError,OverflowError):
            raise ValueError("index_layout_changed") from None
    return None


def pakistan_debate_header(url,body):
    p=urlsplit(url)
    if p.hostname not in ("senate.gov.pk","www.senate.gov.pk") or not p.path.startswith("/uploads/documents/debates/"):
        return "",""
    header=body[:2500]
    if not re.search(r"THE\s+SENATE OF PAKISTAN\s+DEBATES\s+OFFICIAL REPORT",header,re.I):
        return "",""
    match=re.search(r"(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\s+(?:the\s+)?([A-Za-z]+\s+\d{1,2},\s*\d{4})",header,re.I)
    day=local_day(" ".join(match[1].split())) if match else ""
    return ("Senate official report · "+day,day) if day else ("","")


def pakistan_senate_pdf(url,body,listing_title,listing_published):
    p=urlsplit(url)
    if p.hostname not in ("senate.gov.pk","www.senate.gov.pk") or not re.fullmatch(r"/uploads/documents/(questions|debates)/\d+_\d+\.pdf",p.path):
        return None
    if not listing_published:
        return None
    if "/questions/" in p.path:
        header=body[:2400]
        match=re.search(r"(?:QUESTIONS FOR ORAL ANSWERS AND THEIR REPLIES|QUESTIONS AND ANSWERS).*?(?:held on|sitting on)\s+(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),?\s+(?:the\s+)?(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+),?\s*(\d{4})",header,re.I|re.S)
        stamp=local_day(f"{match[2]} {match[1]}, {match[3]}") if match else ""
    else:
        _,stamp=pakistan_debate_header(url,body)
    if stamp and stamp!=listing_published:raise ValueError("publication_date_conflict")
    title=listing_title or "Senate sitting report"
    out=[("body",url,title,listing_published,body)]
    if not stamp:out.append(("scope_gap",url,"Senate report date verified from publisher index only; document header unresolved",listing_published,""))
    return out
