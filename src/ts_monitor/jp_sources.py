"""Japan Diet publisher indexes and actual written-question activity dates.

The NDL meeting API is a published-transcript corpus, not a sitting calendar.
The two chambers' own bulletins and question/progress pages remain distinct
sources; an empty NDL window is not evidence that no proceedings took place.
Never keyword-filter the indexes, infer an answer from its deadline, or date
a question by the later reply/extension.
"""
from datetime import date, timedelta
import re
import unicodedata
from urllib.parse import urljoin, urlsplit

HOUSE="https://www.shugiin.go.jp/Internet/itdb_shitsumon.nsf/html/shitsumon/"
HOUSE_Q=HOUSE+"menu_m.htm"
HOUSE_ALL=HOUSE+"menu_all.htm"
BULLETIN="https://www.shugiin.go.jp/Internet/itdb_kouhou.nsf/html/kouhou/"
HOUSE_BULLETIN=BULLETIN+"kaiji_m.htm"
SENATE="https://www.sangiin.go.jp/japanese/joho1/kousei/syuisyo/"
SENATE_Q=SENATE+"current/syuisyo.htm"
_JP=r"[0-9〇零一二三四五六七八九十元]+"
DIGITS={c:i for i,c in enumerate("〇一二三四五六七八九")}
DIGITS["零"]=0

def integer(s):
    s=unicodedata.normalize("NFKC",s)
    if s.isdigit():return int(s)
    if s=="元":return 1
    if "十" in s:
        left,right=s.split("十",1)
        return (DIGITS[left] if left else 1)*10+(DIGITS[right] if right else 0)
    return int("".join(str(DIGITS[c]) for c in s))

def era_date(text):
    m=re.search(rf"(令和|平成|昭和)\s*({_JP})\s*年\s*({_JP})\s*月\s*({_JP})\s*日",unicodedata.normalize("NFKC",text))
    if not m:return ""
    try:return date({"令和":2018,"平成":1988,"昭和":1925}[m[1]]+integer(m[2]),integer(m[3]),integer(m[4])).isoformat()
    except (ValueError,KeyError):return ""

def relative_day(month,day,after):
    """A dated progress note omits era/year; resolve only near a dated filing."""
    try:
        base=date.fromisoformat(after);d=date(base.year,int(month),int(day))
        if d<base:d=d.replace(year=base.year+1)
        return d.isoformat() if d-base<=timedelta(days=180) else ""
    except (ValueError,TypeError):return ""

def field_map(soup):
    out={}
    for row in soup.select("tr"):
        cells=row.find_all(["th","td"],recursive=False)
        if len(cells)==2:
            label=cells[0].get_text(" ",strip=True)
            if label:out[label]=cells[1].get_text(" ",strip=True)
    return out

def same(url,link):
    p=urlsplit(urljoin(url,link));base=urlsplit(url)
    if p.scheme!="https" or p.hostname!=base.hostname or p.query or p.fragment:return ""
    return p.geturl()

def house_key(url):
    p=urlsplit(url)
    if p.hostname!="www.shugiin.go.jp" or p.query or not p.path.lower().startswith("/internet/itdb_shitsumon.nsf/html/shitsumon/"):return None
    return p.path.rsplit("/",1)[-1].lower()

def senate_key(url):
    p=urlsplit(url)
    if p.hostname!="www.sangiin.go.jp" or p.query or not p.path.startswith("/japanese/joho1/kousei/syuisyo/"):return None
    return p.path.removeprefix("/japanese/joho1/kousei/syuisyo/")

def question_pdf(url):
    p=urlsplit(url)
    m=re.fullmatch(r"/internet/itdb_shitsumon_pdf_[st][.]nsf/html/shitsumon/pdf[st]/([ab]\d{6})[.]pdf/\$file/\1[.]pdf",p.path.lower())
    if p.hostname=="www.shugiin.go.jp" and m:return ("house",m[1])
    m=re.fullmatch(r"/japanese/joho1/kousei/syuisyo/(\d{3})/(syup|toup)/([st]\d{6})[.]pdf",p.path)
    if p.hostname=="www.sangiin.go.jp" and m and m[3][1:4]==m[1]:return ("senate",m[3])
    return None

def question_html(url):
    h=house_key(url);s=senate_key(url)
    m=re.fullmatch(r"([ab]\d{6})[.]htm",h or "")
    if m:return ("house",m[1])
    m=re.fullmatch(r"(\d{3})/(syuh|touh)/([st]\d{6})[.]htm",s or "")
    if m and m[3][1:4]==m[1]:return ("senate",m[3])
    return None

def question_body(url,soup,listed,title):
    key=question_html(url)
    if not key:return None
    body=soup.select_one("#mainlayout" if key[0]=="house" else "#ContentsBox")
    if not body or not listed:raise ValueError("missing_question_activity_date")
    text=body.get_text("\n",strip=True)
    placeholder="HTMLファイルについては" in unicodedata.normalize("NFKC",text)
    if placeholder:
        refs={same(url,a["href"]) for a in body.select("a[href]") if question_pdf(same(url,a["href"]))==key}
        if len(refs)!=1:raise ValueError("missing_attachment")
        return [("doc",next(iter(refs)),title,listed,"")]
    if key[0]=="house":
        for node in body.select("#breadcrumb,.gh21divr,.gh22divr"):
            if "提出者" not in node.get_text(" ",strip=True):node.decompose()
    text=body.get_text("\n",strip=True)
    if len(text)<60 or not re.search(r"[\u3040-\u30ff\u3400-\u9fff]",text):raise ValueError("empty_or_unparsed")
    if key[1].startswith(("a","s")):
        printed=era_date(text[:500])
        if printed and printed!=listed:raise ValueError("publication_date_conflict")
    return [("body",url,title,listed,text)]

def compact_vertical(body):
    """PDF text layer contains characters on separate lines, not unreadable glyphs."""
    lines=[x.strip() for x in body.splitlines() if x.strip()]
    jp=re.findall(r"[\u3040-\u30ff\u3400-\u9fff]",body)
    if len(lines)>=12 and len(jp)>=12 and sum(len(x)<=2 for x in lines)/len(lines)>.70:
        return "".join(lines)
    return body

def question_stamp(url,body,listed):
    if not question_pdf(url):return None
    first=body.split("[page 2]",1)[0]
    # Cover of an answer may bear its signing date, not House receipt date.
    # The official index explicitly identifies actual filing or receipt.
    # Conflicting printed *question filing* dates are quarantined.
    key=question_pdf(url)[1]
    compact=re.sub(r"\s+","",first)
    stamp=era_date(compact)
    if key.startswith(("a","s")) and stamp and listed and stamp!=listed:
        raise ValueError("publication_date_conflict")
    if not listed and not (stamp and key.startswith(("a","s"))):
        raise ValueError("missing_question_activity_date")
    return listed or stamp

def listing(url,soup,since=None):
    h=house_key(url);s=senate_key(url)
    if h=="menu_all.htm":
        refs={}
        for a in soup.select("a[href]"):
            link=same(url,a["href"]);m=re.fullmatch(r"kaiji(\d{3})_l[.]htm",house_key(link) or "")
            if m:refs[int(m[1])]=link
        if not refs:raise ValueError("index_layout_changed")
        # Both latest and prior session remain available for delayed replies.
        return [("page",refs[n],f"House written questions session {n}","","") for n in sorted(refs,reverse=True)[:2]]
    if h=="menu_m.htm" or re.fullmatch(r"kaiji\d{3}_l[.]htm",h or ""):
        title=soup.title.get_text(strip=True) if soup.title else ""
        m=re.search(r"第(\d{3})回国会",title)
        if not m or (h!="menu_m.htm" and h[5:8]!=m[1]):raise ValueError("index_layout_changed")
        rows=[];ids=set()
        for row in soup.select("tr"):
            cells=row.find_all("td",recursive=False)
            if len(cells)<5 or not cells[0].get_text(strip=True).isdigit():continue
            n=int(cells[0].get_text(strip=True));expected=m[1]+f"{n:03d}.htm"
            a=next((a for a in cells[4].select("a[href]") if house_key(same(url,a["href"]))==expected),None)
            if n in ids or not a:raise ValueError("index_layout_changed")
            ids.add(n);rows.append(("doc",same(url,a["href"]),f"House Q{m[1]}-{n} · "+cells[1].get_text(" ",strip=True),"",""))
        if not rows or ids!=set(range(1,max(ids)+1)):raise ValueError("index_layout_changed")
        return rows
    if s=="current/syuisyo.htm":
        refs={same(url,a["href"]) for a in soup.select("a[href]") if re.fullmatch(r"\d{3}/syuisyo[.]htm",senate_key(same(url,a["href"])) or "")}
        if len(refs)!=1:raise ValueError("index_layout_changed")
        return [("page",next(iter(refs)),"Current Senate question session","","")]
    m=re.fullmatch(r"(\d{3})/syuisyo[.]htm",s or "")
    if m:
        if not soup.title or f"第{m[1]}回国会" not in soup.title.get_text(strip=True):raise ValueError("index_layout_changed")
        rows=[];seen=set()
        for a in soup.select("a[href]"):
            link=same(url,a["href"]);q=re.fullmatch(rf"{m[1]}/meisai/m{m[1]}(\d{{3}})[.]htm",senate_key(link) or "")
            if not q:continue
            n=int(q[1])
            if n in seen:raise ValueError("index_layout_changed")
            seen.add(n);rows.append(("doc",link,f"Senate Q{m[1]}-{n} · "+a.get_text(" ",strip=True),"",""))
        if not rows or seen!=set(range(1,max(seen)+1)):raise ValueError("index_layout_changed")
        # A recent previous session may have replies after adjournment. Its
        # explicit date in the current selector guards against unbounded history.
        if soup.select_one('select[name=kaiji]'):
            opts=soup.select('select[name=kaiji] option[value]')
            if opts and senate_key(same(url,opts[0]["value"]))==s:
                for opt in opts[1:2]:
                    link=same(url,opt["value"])
                    dates=re.findall(rf"(?:令和|平成|昭和)\s*{_JP}\s*年\s*{_JP}\s*月\s*{_JP}\s*日",opt.get_text(" ",strip=True))
                    ended=era_date(dates[-1]) if dates else ""
                    recent=not since or not ended or date.fromisoformat(ended)>=date.fromisoformat(since)-timedelta(days=60)
                    if recent and re.fullmatch(r"\d{3}/syuisyo[.]htm",senate_key(link) or ""):
                        rows.append(("page",link,"Previous Senate written questions session","",""))
        return rows
    return None

def progress(url,soup):
    h=house_key(url);s=senate_key(url)
    hq=re.fullmatch(r"(\d{3})(\d{3})[.]htm",h or "")
    sq=re.fullmatch(r"(\d{3})/meisai/m(\d{6})[.]htm",s or "")
    if not hq and not sq:return None
    f=field_map(soup)
    if hq:
        sess,n=hq.groups()
        if f.get("国会回次")!=sess or f.get("質問番号")!=str(int(n)):raise ValueError("index_layout_changed")
        title=f.get("質問件名","");actor=f.get("提出者名","")
        asked=era_date(f.get("質問主意書提出年月日",""));answered=era_date(f.get("答弁書受領年月日",""))
        forwarded=era_date(f.get("内閣転送年月日",""))
        delay=era_date(f.get("答弁延期通知受領年月日",""));due=era_date(f.get("答弁延期期限年月日",""))
        ident=sess+n;qprefix="a";aprefix="b";chamber="House"
    else:
        sess,ident=sq.groups();n=ident[-3:]
        if ident[:3]!=sess or not re.search(rf"提出回次\s*{sess}回\s*提出番号\s*{int(n)}\b",soup.get_text(" ",strip=True)):raise ValueError("index_layout_changed")
        title=f.get("件名","");actor=f.get("提出者","")
        asked=era_date(f.get("提出日",""));answered=era_date(f.get("答弁書受領日",""))
        forwarded=delay=due=""
        for row in soup.select("tr"):
            tx=row.get_text(" ",strip=True)
            m=re.fullmatch(r"(\d{1,2})月(\d{1,2})日内閣から通知書受領（(\d{1,2})月(\d{1,2})日まで答弁延期）",tx)
            if m and asked:
                delay=relative_day(m[1],m[2],asked)
                due=relative_day(m[3],m[4],delay)
        qprefix="s";aprefix="t";chamber="Senate"
    if not title or not actor or not asked:raise ValueError("index_layout_changed")
    if answered and answered<asked:raise ValueError("publication_date_conflict")
    pdfs={};htmls={}
    for a in soup.select("a[href]"):
        link=same(url,a["href"])
        for fn,bucket in [(question_pdf,pdfs),(question_html,htmls)]:
            key=fn(link)
            if key and key[1] in (qprefix+ident,aprefix+ident):bucket[key[1]]=link
    # Senate HTML is only linked when released; House sometimes links a
    # placeholder, so retain its exact PDF fallback in question_body.
    q=htmls.get(qprefix+ident) or pdfs.get(qprefix+ident,"")
    answer=htmls.get(aprefix+ident) or pdfs.get(aprefix+ident,"")
    label=f"{chamber} Q{sess}-{int(n)} · {title} · {actor}"
    rows=[]
    for link,stamp,typ in [(q,asked,"Written question"),(answer,answered,"Government answer")]:
        if not stamp:continue
        rows.append(("metadata",link or url,label+" · "+typ,stamp,""))
        if link:
            heading=label+" · "+typ+f" · original question filed {asked} · progress {url}"
            if q:heading+=" · question source "+q
            rows.append(("doc",link,heading,stamp,""))
        else:rows.append(("missing",url,label+" · missing "+typ,stamp,""))
    for stamp,kind in [(forwarded,"Transmitted to Cabinet"),(delay,"Answer delayed")]:
        if stamp:
            body=f"{label}\n{kind}: {stamp}\nQuestion filed: {asked}\nQuestion source: {q or 'not available'}\nGovernment answer received: {answered or 'not published'}"
            if due:body+="\nExtended due date (not a response): "+due
            rows.append(("body",url+"#"+("delay" if kind=="Answer delayed" else "transmitted"),label+" · "+kind,stamp,body))
    return rows

def bulletin_key(url):
    p=urlsplit(url)
    if p.hostname!="www.shugiin.go.jp" or p.query or not p.path.lower().startswith("/internet/itdb_kouhou.nsf/html/kouhou/"):return ""
    return p.path.rsplit("/",1)[-1].lower()

def bulletin(url,soup,listing_published=""):
    k=bulletin_key(url)
    if k=="kaiji_m.htm" or re.fullmatch(r"k\d{3}_m[.]htm",k):
        rows=[];seen={}
        for table in soup.select("table.sk3table"):
            head=""
            for tr in table.select("tr"):
                text=tr.get_text(" ",strip=True)
                era=re.search(r"(令和|平成|昭和)\s*\d+年\s*\d+月",text)
                if era:head=era[0];continue
                a=tr.select_one('a[href]')
                if not a:continue
                link=same(url,a["href"]);m=re.fullmatch(r"it\d{7}_l[.]htm",bulletin_key(link))
                d=re.search(r"(\d+)月(\d+)日",text)
                if not m or not d or not head:raise ValueError("index_layout_changed")
                stamp=era_date(head+d[2]+"日")
                if not stamp or stamp[5:].replace("-","")!=bulletin_key(link)[5:9]:raise ValueError("publication_date_conflict")
                if link in seen:
                    if seen[link]!=stamp:raise ValueError("publication_date_conflict")
                    continue
                seen[link]=stamp
                rows.append(("doc",link,"House procedural bulletin · "+a.get_text(strip=True),stamp,""))
        if not rows:raise ValueError("index_layout_changed")
        return rows
    m=re.fullmatch(r"it(\d{7})_l[.]htm",k)
    child=re.fullmatch(r"[0-9a-f]+_(\d{7})[.]htm",k)
    if not m and not child:return None
    stamp=era_date(soup.title.get_text(strip=True) if soup.title else "") or listing_published
    if stamp and listing_published and stamp!=listing_published:raise ValueError("publication_date_conflict")
    if not stamp or stamp[5:].replace("-","")!=(m or child)[1][3:]:raise ValueError("publication_date_conflict")
    if m:
        rows=[];seen=set()
        for a in soup.select("a[href]"):
            link=same(url,a["href"])
            if not re.fullmatch(r"[0-9a-f]+_"+m[1]+r"[.]htm",bulletin_key(link)) or link in seen:continue
            seen.add(link);rows.append(("doc",link,"House procedural bulletin · "+a.get_text(" ",strip=True),stamp,""))
        if not rows:raise ValueError("index_layout_changed")
        return rows
    body=soup.select_one("#mainlayout") or soup.select_one("main") or soup.body
    if not body:raise ValueError("empty_or_unparsed")
    text=body.get_text("\n",strip=True)
    if len(text)<50:raise ValueError("empty_or_unparsed")
    return [("body",url,"House procedural bulletin · NOT a complete debate transcript",stamp,text)]

# e-Gov public-comment lists have actual GET paging parameters and a verified
# 100-row view. The visible cards use JavaScript onclick rather than ordinary
# hrefs; follow only the exact publisher-declared public detail URL.
EGOV="https://public-comment.e-gov.go.jp"
EGOV_LIST=EGOV+"/pcm/list"
def egov_index(mode,page=1):
    from urllib.parse import urlencode
    return EGOV_LIST+"?"+urlencode(dict(CLASSNAME="PCMMSTLIST",Mode=mode,Page=page,dspcnt=100))

def egov_windows(url,since,until):
    if url==EGOV_LIST:return [egov_index(0),egov_index(1)]
    return None

def gregorian(text):
    m=re.search(r"(20\d{2})年(\d{1,2})月(\d{1,2})日",text)
    if not m:return ""
    try:return date(*map(int,m.groups())).isoformat()
    except ValueError:return ""

def egov_detail_key(url):
    from urllib.parse import parse_qs
    p=urlsplit(url)
    if p.hostname!="public-comment.e-gov.go.jp" or p.scheme!="https":return None
    q=parse_qs(p.query)
    if set(q)!={"CLASSNAME","id","Mode"} or any(len(v)!=1 for v in q.values()):return None
    ref=q["id"][0];mode=q["Mode"][0];form=q["CLASSNAME"][0]
    if not re.fullmatch(r"\d{9}",ref):return None
    if (mode,form,p.path) in {("0","PCMMSTDETAIL","/pcm/detail"),("1","PCM1040","/pcm/1040"),
        ("0","PCMMSTDETAIL","/servlet/Public"),("1","PCM1040","/servlet/Public")}:return int(mode),ref
    return None

def egov_listing(url,soup,since=None):
    from urllib.parse import parse_qs
    p=urlsplit(url)
    if p.hostname!="public-comment.e-gov.go.jp" or p.path!="/pcm/list":return None
    q=parse_qs(p.query)
    mode=int(q.get("Mode",["0"])[0]);page=int(q.get("Page",["1"])[0]);size=int(q.get("dspcnt",["20"])[0])
    if mode not in (0,1) or page<1 or size not in (20,50,100):raise ValueError("index_layout_changed")
    form=soup.select_one('form[name=form1]')
    if not form:raise ValueError("index_layout_changed")
    def field(k):return (form.select_one(f'input[name={k}]') or {}).get("value","")
    if field("Mode")!=str(mode) or field("Page")!=str(page) or field("dspcnt")!=str(size) or field("sortItem")!=str(mode) or field("sortButton")!="1":raise ValueError("index_layout_changed")
    try:total=int(field("totalPage"))
    except ValueError:raise ValueError("index_layout_changed") from None
    rows=[];seen={};dates=[]
    cards=soup.select(".egovui-link-area-cursor")
    for card in cards:
        m=re.search(r"formDetail'\]\.action='([^']+)'",card.get("onclick",""))
        if not m:raise ValueError("index_layout_changed")
        link=urljoin(url,m[1]);key=egov_detail_key(link)
        title=card.select_one("h2")
        fields={}
        for field_node in card.select(".egovui-comment-detail"):
            spans=field_node.find_all("span",recursive=False)
            if spans:
                label=spans[0].get_text(strip=True)
                fields[label]=field_node.get_text(" ",strip=True).removeprefix(label).strip()
        stamp=gregorian(fields.get("案の公示日" if mode==0 else "結果の公示日",""))
        if not key or key!=(mode,fields.get("案件番号")) or not stamp or not title:raise ValueError("index_layout_changed")
        label=("e-Gov consultation opening" if mode==0 else "e-Gov published result")+f" · {key[1]} · "+title.get_text(" ",strip=True)
        dates.append(stamp)
        if key in seen:
            if seen[key]!=(label,stamp):raise ValueError("publication_date_conflict")
            continue  # the publisher may repeat a case in more than one category
        seen[key]=(label,stamp)
        rows.append(("doc",link,label,stamp,""))
    if not rows or len(cards)>size or (page<total and len(cards)!=size):raise ValueError("index_layout_changed")
    if dates!=sorted(dates,reverse=True):raise ValueError("index_order_changed")
    if page<total and not (since and min(dates)<since):
        rows.append(("page",egov_index(mode,page+1),"Next dated e-Gov page","",""))
    return rows

def egov_detail(url,soup,listing_title="",listing_published=""):
    key=egov_detail_key(url)
    if not key:return None
    main=soup.select_one("main")
    if not main:raise ValueError("index_layout_changed")
    f=field_map(main);mode,ref=key
    stamp=gregorian(f.get("案の公示日" if mode==0 else "結果の公示日",""))
    if f.get("案件番号")!=ref or not stamp:raise ValueError("index_layout_changed")
    if listing_published and listing_published!=stamp:raise ValueError("publication_date_conflict")
    heading=main.select_one("h1")
    title=listing_title or ("e-Gov consultation opening" if mode==0 else "e-Gov published result")+" · "+ref+" · "+(heading.get_text(" ",strip=True) if heading else "")
    text=main.get_text("\n",strip=True)
    rows=[("body",url,title,stamp,text)]
    seen=set()
    for a in main.select('a[href*="seqNo="]'):
        link=urljoin(url,a["href"]);p=urlsplit(link)
        if p.hostname!="public-comment.e-gov.go.jp" or p.path!="/pcm/download" or not re.fullmatch(r"seqNo=\d{10}",p.query) or link in seen:continue
        seen.add(link)
        label=a.get_text(" ",strip=True)
        rows.append(("doc",link,title+" · attached document (event context, not independent publication) · "+label,stamp,""))
    if not seen:
        rows.append(("scope_gap",url,title+" · no retrieved draft/result attachment",stamp,""))
    return rows


def egov_attachment(url):
    p=urlsplit(url)
    return p.hostname=="public-comment.e-gov.go.jp" and p.scheme=="https" and p.path=="/pcm/download" and bool(re.fullmatch(r"seqNo=\d{10}",p.query))

def egov_docx(data):
    """Read a public DOCX attachment in memory; never extract archive paths."""
    import io,zipfile,xml.etree.ElementTree as ET
    with zipfile.ZipFile(io.BytesIO(data)) as doc:
        if len(doc.infolist())>1000 or sum(x.file_size for x in doc.infolist())>50_000_000:
            raise ValueError("large_file")
        try:info=doc.getinfo("word/document.xml")
        except KeyError:raise ValueError("unsupported_attachment_format") from None
        if info.file_size>10_000_000:raise ValueError("large_file")
        root=ET.fromstring(doc.read(info))
        ns="{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
        parts=["".join(t.text or "" for t in row.iter(ns+"t")) for row in root.iter(ns+"p")]
        body="\n".join(x for x in parts if x.strip())
        if len(body)<20:raise ValueError("empty_or_unparsed")
        return body
