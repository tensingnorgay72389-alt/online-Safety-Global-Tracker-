"""Pakistan official technology ministry releases and child rights commission RSS."""
from datetime import datetime
from email.utils import parsedate_to_datetime
from urllib.parse import urlsplit, urljoin
import re
import xml.etree.ElementTree as ET
from bs4 import BeautifulSoup

MOITT="https://moitt.gov.pk/LatestNews"
NCRC="https://ncrc.gov.pk/feed/"
SEEDS=(MOITT,NCRC)
DETAIL=re.compile(r"/NewsDetail/[A-Za-z0-9_=-]+")
POST=re.compile(r"/[a-z0-9-]+/")

def english_date(value):
    try:
        return datetime.strptime(value.strip(),"%B %d, %Y").date().isoformat()
    except ValueError:
        raise ValueError("missing_publication_date") from None

def parse(source_url,url,data,listing_published="",since=None):
    u=urlsplit(url)
    if u.scheme!="https" or u.fragment or u.query:return None
    if source_url==MOITT and u.hostname=="moitt.gov.pk":
        s=BeautifulSoup(data,"html.parser")
        if DETAIL.fullmatch(u.path):
            h=s.select_one(".news-para-heading")
            dt=s.select_one(".date-badge-news-details")
            if not h or not dt:raise ValueError("index_layout_changed")
            day=english_date(dt.get_text(" ",strip=True))
            if listing_published and day!=listing_published:raise ValueError("publication_date_conflict")
            container=h.parent
            # Some original articles have nested p elements; use the body
            # paragraph plus sibling paragraphs under this precise detail block.
            body=container.get_text("\n",strip=True)
            if not container.select_one(".news-para-details") or len(body)<150:
                raise ValueError("empty_or_unparsed")
            return [("body",url,h.get_text(" ",strip=True),day,body)]
        if url!=MOITT:return None
        rows=[];seen=set();dates=[]
        for a in s.select("a[href*='/NewsDetail/']"):
            dest=urlsplit(urljoin(url,a["href"]))
            if dest.hostname!=u.hostname or dest.query or dest.fragment or not DETAIL.fullmatch(dest.path):
                continue
            if dest.geturl() in seen:continue
            seen.add(dest.geturl())
            card=a.find_parent("div",class_="row")
            h=card.select_one(".news-para-heading") if card else None
            dt=card.select_one(".date-badge-news-details") if card else None
            if not h or not dt:raise ValueError("index_layout_changed")
            day=english_date(dt.get_text(" ",strip=True));dates.append(day)
            if since and day<since:continue
            rows.append(("doc",dest.geturl(),h.get_text(" ",strip=True),day,""))
        if not dates:raise ValueError("index_layout_changed")
        if not rows:rows.append(("scope_gap",url,"Latest ministry listing dated "+max(dates)+"; no newer listed record in window",since or "",""))
        return rows
    if source_url==NCRC and u.hostname=="ncrc.gov.pk":
        if url==NCRC:
            try:root=ET.fromstring(data)
            except ET.ParseError:raise ValueError("index_layout_changed") from None
            rows=[];dates=[];seen=set()
            for x in root.findall("./channel/item"):
                dest=urlsplit(x.findtext("link","").strip());title=x.findtext("title","").strip()
                if dest.scheme!="https" or dest.hostname!=u.hostname or not POST.fullmatch(dest.path) or dest.query or dest.fragment or not title:
                    continue
                try:day=parsedate_to_datetime(x.findtext("pubDate","")).date().isoformat()
                except (ValueError,TypeError):raise ValueError("missing_publication_date") from None
                dates.append(day)
                if since and day<since:continue
                if dest.geturl() in seen:continue
                seen.add(dest.geturl())
                rows.append(("doc",dest.geturl(),title,day,""))
            if not dates:raise ValueError("index_layout_changed")
            if not rows:rows.append(("scope_gap",url,"Latest listed NCRC publication "+max(dates)+"; no newer listed record in window",since or "",""))
            return rows
        if not POST.fullmatch(u.path):return None
        s=BeautifulSoup(data,"html.parser")
        h=s.select_one("main.site-main.post h1.entry-title")
        body=s.select_one("main.site-main.post .page-content")
        if not h or not body or len(body.get_text(" ",strip=True))<100:
            raise ValueError("empty_or_unparsed")
        # The publisher's detail HTML does not expose publication date; the
        # original dated RSS item does. Never borrow a page crawl date.
        if not listing_published:raise ValueError("missing_publication_date")
        return [("body",url,h.get_text(" ",strip=True),listing_published,body.get_text("\n",strip=True))]
    return None
