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


def pakistan_senate_alias(url):
    """The same exact public PDF is available on both official host aliases."""
    p=urlsplit(url)
    if p.scheme!='https' or p.netloc not in ('senate.gov.pk','www.senate.gov.pk') or p.query or p.fragment or not re.fullmatch(r'/uploads/documents/(questions|debates)/\d+_\d+\.pdf',p.path):
        return ''
    return p._replace(netloc='www.senate.gov.pk' if p.netloc=='senate.gov.pk' else 'senate.gov.pk').geturl()


def pakistan_debate_header(url,body):
    p=urlsplit(url)
    if p.hostname not in ("senate.gov.pk","www.senate.gov.pk") or not p.path.startswith("/uploads/documents/debates/"):
        return "",""
    header=re.sub(r"[\u200e\u200f\u202a-\u202e\u2066-\u2069\u0655]", "", body[:2500])
    official_cover=re.search(r"THE\s+SENATE OF PAKISTAN\s+DEBATES\s+OFFICIAL REPORT",header,re.I)
    # Historic scanned originals occasionally begin directly with the formal
    # sitting header instead of a cover. The 25 Feb 2025 index link actually
    # points to a 1992 sitting, so date-check that verified header layout too.
    historic_header=(re.search(r"SENATE OF PAKISTAN\s+SENATE DEBATES",header[:800],re.I)
                     and re.search(r"The Senate of Pakistan met in the Senate Hall",header[:1200],re.I))
    if not (official_cover or historic_header):return "",""
    match=re.search(r"(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),?\s+(?:the\s+)?([A-Za-z]+\s+\d{1,2},\s*\d{4})",header,re.I)
    day=local_day(" ".join(match[1].split())) if match else ""
    if not day:
        # Actual catalogue includes both US-style and ordinal day-first covers.
        alt=re.search(r"(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),?\s+(?:the\s+)?(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+),?\s+(\d{4})",header,re.I)
        day=local_day(f"{alt[2]} {alt[1]}, {alt[3]}") if alt else ""
    return ("Senate official report · "+day,day) if day else ("","")


def pakistan_senate_pdf(url,body,listing_title,listing_published):
    p=urlsplit(url)
    if p.hostname not in ("senate.gov.pk","www.senate.gov.pk") or not re.fullmatch(r"/uploads/documents/(questions|debates)/\d+_\d+\.pdf",p.path):
        return None
    if not listing_published:
        return None
    if "/questions/" in p.path:
        header=re.sub(r"[\u200e\u200f\u202a-\u202e\u2066-\u2069]", "", body[:2400])
        match=re.search(r"(?:QUESTIONS FOR ORAL ANSWERS AND THEIR REPLIES|QUESTIONS AND ANSWERS).*?(?:held on|sitting on)\s+(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),?\s+(?:the\s+)?(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+),?\s*(\d{4})",header,re.I|re.S)
        stamp=local_day(f"{match[2]} {match[1]}, {match[3]}") if match else ""
    else:
        _,stamp=pakistan_debate_header(url,body)
    if stamp and stamp!=listing_published:raise ValueError("publication_date_conflict")
    title=listing_title or "Senate sitting report"
    # Stable publisher identity for both hosts; retrieval records retain fetched alias.
    canonical=p._replace(netloc="senate.gov.pk").geturl()
    out=[("body",canonical,title,listing_published,body)]
    if not stamp:out.append(("scope_gap",canonical,"Senate report date verified from publisher index only; document header unresolved",listing_published,""))
    return out


def pakistan_image_ocr_needed(page):
    """Detect large embedded scan panels, including mixed text/image Q&A.

    An extractable question can sit above an image-only ministerial response.
    Inspect public PDF image metadata without decoding each bitmap; recursively
    handle form XObjects. A positive result is an OCR work requirement, not
    evidence the page actually contains relevant material or readable text.
    """
    seen=set()
    def visit(resources,depth=0):
        if not resources or depth>6:return False
        try:
            resources=resources.get_object() if hasattr(resources,'get_object') else resources
            objects=resources.get('/XObject',{})
            objects=objects.get_object() if hasattr(objects,'get_object') else objects
            for ref in objects.values():
                key=(getattr(ref,'idnum',None),getattr(ref,'generation',None)) if hasattr(ref,'idnum') else id(ref)
                if key in seen:continue
                seen.add(key)
                obj=ref.get_object() if hasattr(ref,'get_object') else ref
                if obj.get('/Subtype')=='/Image':
                    width=int(obj.get('/Width',0));height=int(obj.get('/Height',0))
                    if min(width,height)>=200 and width*height>=150_000:return True
                elif obj.get('/Subtype')=='/Form' and visit(obj.get('/Resources',{}),depth+1):return True
        except (AttributeError,TypeError,ValueError,KeyError):
            # If metadata itself is unparseable, treat it as an OCR requirement
            # rather than certifying text-only coverage.
            return True
        return False
    return visit(page.get('/Resources',{})) if hasattr(page,'get') else False


NA_HOSTS=('na.gov.pk','www.na.gov.pk')
NA_QUESTIONS='/en/questions.php'
NA_SELECT='/en/includes/getpartlimentyears.php'
NA_DEBATES='/en/debates.php'
NA_DEBATE_SELECT='/en/includes/getdebates.php'


def na_question_url(url):
    p=urlsplit(url)
    return p.scheme=='https' and p.hostname in NA_HOSTS and not p.query and not p.fragment and re.fullmatch(r'/uploads/documents/questions/[a-f0-9]+_\d+\.pdf',p.path,re.I)


def na_question_day(value):
    match=re.fullmatch(r'(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),?\s+(?:the\s+)?(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+),?\s+(\d{4})',' '.join(value.split()),re.I)
    return local_day(f'{match[2]} {match[1]}, {match[3]}') if match else ''


def na_questions_listing(url,soup,since,*,debates=False):
    """Official public session selector and downloadable written Q&A tables.

    Default no-question display is an unselected form, not an empty sitting.
    The publisher's observed tenure and parliamentary-year choices determine
    session enumeration; no guessed session identifiers.
    """
    p=urlsplit(url);host=p.hostname
    if p.scheme!='https' or host not in NA_HOSTS:return None
    root=f'https://{host}'
    if p.path==(NA_DEBATES if debates else NA_QUESTIONS) and not p.query:
        tenure=soup.select_one('select#tenure_id,select[name=tenure_id]');years=soup.select_one('select#py_id')
        if not tenure or not years:raise ValueError('index_layout_changed')
        opts=[o for o in tenure.select('option[value]') if o['value'].strip()=='21']
        if len(opts)!=1:raise ValueError('index_layout_changed')
        year_opts=[o for o in years.select('option[value]') if o['value'].strip()]
        if not year_opts:
            # The publisher root can leave years unpopulated; use observed
            # normal public AJAX first-level option endpoint, not guessed IDs.
            return [('page',root+NA_SELECT+'?tenure_id=21','','','')]
        return _na_years(root,year_opts)
    if p.path not in ((NA_SELECT,NA_DEBATE_SELECT) if debates else (NA_SELECT,)):return None
    args=parse_qs(p.query)
    if any(len(v)!=1 for v in args.values()):raise ValueError('index_layout_changed')
    if args=={'tenure_id':['21']}:
        return _na_years(root,soup.select('option[value]'))
    if set(args)=={'Tenure_ID','ParYear_id'} and args['Tenure_ID']==['21'] and args['ParYear_id'][0].isdigit():
        year=args['ParYear_id'][0];out=[];seen=set()
        for o in soup.select('option[value]'):
            val=o['value'].strip();label=text(o)
            if not val:continue
            # Actual publisher options include Joint Sitting and Budget Session.
            if not val.isdigit() or not re.fullmatch(r'\d+(?:st|nd|rd|th) (?:Session(?: \(Budget Session\))?|Joint Sitting)',label,re.I) or val in seen:raise ValueError('index_layout_changed')
            seen.add(val)
            endpoint=NA_DEBATE_SELECT if debates else NA_SELECT
            key='select_session' if debates else 'session_id'
            out.append(('page',root+endpoint+f'?tenureid=21&py_id={year}&{key}={val}',label,'',''))
        if not out:raise ValueError('index_layout_changed')
        return out
    key='select_session' if debates else 'session_id'
    if p.path!=(NA_DEBATE_SELECT if debates else NA_SELECT) or set(args)!={'tenureid','py_id',key} or args['tenureid']!=['21'] or not all(args[k][0].isdigit() for k in ('py_id',key)):raise ValueError('index_layout_changed')
    records=[];empty=[];seen=set()
    for tr in soup.select('tr'):
        cells=tr.find_all('td',recursive=False)
        if len(cells)==1 and cells[0].get('colspan')=='3' and text(cells[0])=='No Question Found For this Session':
            empty.append(True);continue
        if not cells:continue
        if len(cells)!=3 or not text(cells[0]).isdigit():raise ValueError('index_layout_changed')
        a=cells[2].select_one('a[href]');stamp=na_question_day(text(cells[1]))
        link=urljoin(root+NA_QUESTIONS,a['href']) if a else ''
        if not (na_debate_url(link) if debates else na_question_url(link)) or not stamp:raise ValueError('index_layout_changed')
        record_key=(urlsplit(link).path,stamp)
        if record_key in seen:continue
        seen.add(record_key)
        # Preserve publisher year/session IDs in title and original query path;
        # dates are sitting dates, not a claim of having fetched the body.
        label='National Assembly debates' if debates else 'National Assembly questions'
        records.append(('doc',link,f'{label} · year {args["py_id"][0]} · session {args[key][0]} · {stamp}',stamp,''))
    if empty and not records and len(empty)==1:return [('empty',url,'Publisher explicitly lists no questions for selected session','','')]
    if not records or empty:raise ValueError('index_layout_changed')
    return records


def _na_years(root,opts):
    out=[];seen=set()
    for o in opts:
        val=o['value'].strip();label=text(o)
        if not val:continue
        if not val.isdigit() or not re.fullmatch(r'\d+(?:st|nd|rd|th) Parliamentary Year',label,re.I) or val in seen:raise ValueError('index_layout_changed')
        seen.add(val);out.append(('page',root+NA_SELECT+f'?Tenure_ID=21&ParYear_id={val}',label,'',''))
    if not out:raise ValueError('index_layout_changed')
    return out


def na_question_pdf(url,body,title,listed):
    if not na_question_url(url) or not listed:return None
    header=re.sub(r'[\u200e\u200f\u202a-\u202e\u2066-\u2069]','',body[:2800])
    if not re.search(r'NATIONAL\s+ASSEMBLY\s+SECRETARIAT',header,re.I):raise ValueError('index_layout_changed')
    match=re.search(r'(?:held on|sitting on)\s+((?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),?\s+(?:the\s+)?\d{1,2}(?:st|nd|rd|th)?\s+[A-Za-z]+,?\s+\d{4})',header,re.I)
    stamp=na_question_day(match[1]) if match else ''
    if stamp and stamp!=listed:raise ValueError('publication_date_conflict')
    canonical=urlsplit(url)._replace(netloc='na.gov.pk').geturl()
    rows=[('body',canonical,title or 'National Assembly questions',listed,body)]
    if not stamp:rows.append(('scope_gap',canonical,'Question volume sitting date verified from index only; document header unresolved',listed,''))
    return rows


def na_debate_url(url):
    p=urlsplit(url)
    return p.scheme=='https' and p.hostname in NA_HOSTS and not p.query and not p.fragment and bool(re.fullmatch(r'/uploads/documents/[a-f0-9]+_\d+\.pdf',p.path,re.I))


def na_debate_pdf(url,body,title,listed):
    # Do not identify unrelated Assembly PDFs (orders of day, minutes, bills)
    # as debates just because they use the same file naming pattern.
    if not na_debate_url(url) or not listed or not title.startswith('National Assembly debates'):return None
    header=re.sub(r'[\u200e\u200f\u202a-\u202e\u2066-\u2069]','',body[:4500])
    if not re.search(r'NATIONAL\s+ASSEMBLY\s+OF\s+PAKISTAN',header,re.I):raise ValueError('index_layout_changed')
    match=re.search(r'((?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),?\s+(?:the\s+)?\d{1,2}(?:st|nd|rd|th)?\s+[A-Za-z]+,?\s+\d{4})',header,re.I)
    stamp=na_question_day(match[1]) if match else ''
    if stamp and stamp!=listed:raise ValueError('publication_date_conflict')
    canonical=urlsplit(url)._replace(netloc='na.gov.pk').geturl()
    rows=[('body',canonical,title,listed,body)]
    if not stamp:rows.append(('scope_gap',canonical,'Debate sitting date verified from index only; document header unresolved',listed,''))
    return rows
