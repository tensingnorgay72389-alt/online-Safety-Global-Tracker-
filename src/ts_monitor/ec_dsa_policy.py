"""DSA Board and coordinator discovery, distinct from dated article bodies.

Meeting dates and national designation milestones are not publication dates.
No attachment requests from these pages are made: linked PDF paths may be
restricted and the index does not establish the date of a document.
"""
from urllib.parse import urljoin, urlsplit
import re
from bs4 import BeautifulSoup
from .ec_digital_news import BASE, DETAIL, date_of, parse as news_parse

BOARD = BASE + "/en/policies/dsa-board"
DSCS = BASE + "/en/policies/dsa-dscs"
ENFORCEMENT = BASE + "/en/policies/dsa-enforcement"
SEEDS = {BOARD, DSCS, ENFORCEMENT}
STAMP = re.compile(r"(\d{1,2} [A-Za-z]+ \d{4})$")

def parse(source, url, data, since=None, until=None, listing_published=""):
    if source not in SEEDS:
        return None
    if url != source:
        if source == BOARD:
            return news_parse(url, data, since, until, listing_published)
        return None
    s = BeautifulSoup(data, "html.parser")
    main = s.select_one("main")
    if not main:
        raise ValueError("index_layout_changed")
    rows = []
    if source == BOARD:
        meetings = [h for h in main.select("h3") if re.search(r"meeting held on|press statement of", h.get_text(" ", strip=True), re.I)]
        if not meetings:
            raise ValueError("index_layout_changed")
        for h in meetings:
            title = h.get_text(" ", strip=True)
            m = STAMP.search(title)
            if not m:
                raise ValueError("missing_publication_date")
            stamp = date_of(m[1])
            if until and stamp > until:
                continue
            block = h.find_next_sibling()
            anchors = block.select("a[href]") if block and block.name=="ul" else []
            # Metadata only: stable source marker, never a live article URL.
            minutes = any(a.get_text(" ", strip=True)=="Minutes" for a in anchors)
            label = title + (" (minutes linked; body and publication date not checked)" if minutes else " (minutes not linked)")
            rows.append(("metadata", url+"#meeting-"+stamp, label, stamp, ""))
            # Only schedule actual same-publisher HTML press statements for
            # recent meeting leads. No event date assigned to article.
            if not since or stamp >= since:
                for a in anchors:
                    dest = urlsplit(urljoin(url,a["href"]))
                    if (a.get_text(" ",strip=True) == "Press statement" and
                        dest.scheme == "https" and dest.netloc == "digital-strategy.ec.europa.eu" and
                        not dest.query and not dest.fragment and DETAIL.fullmatch(dest.path)):
                        rows.append(("doc",dest.geturl(),title+" (press statement publication date pending)","",""))
        rows.append(("scope_gap",url+"#minutes","Board meeting index and eligible linked HTML press statements only; minutes PDF collection not verified",since or "", ""))
    elif source == DSCS:
        items=main.select(".ecl-timeline__item")
        if not items:
            raise ValueError("index_layout_changed")
        for item in items:
            lab=item.select_one(".ecl-timeline__label")
            body=item.select_one(".ecl-timeline__content")
            if not lab or not body:
                raise ValueError("index_layout_changed")
            stamp=date_of(lab.get_text(" ",strip=True))
            if until and stamp > until:
                continue
            rows.append(("metadata",url+"#designation-"+stamp,body.get_text(" ",strip=True)+" (Member State designation/enforcement, not a platform case)",stamp,""))
        rows.append(("scope_gap",url+"#reports","Coordinator designation timeline only; country activity reports require separate source validation",since or "",""))
    else:
        if not all(x in main.get_text(" ",strip=True) for x in ("Enforcement procedure","Commission's enforcement powers","Non-compliance decision")):
            raise ValueError("index_layout_changed")
        rows.append(("scope_gap",url,"Informational enforcement procedure reference; no dated provider case archive",since or "",""))
    return rows
