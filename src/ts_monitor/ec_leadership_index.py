"""Commission leadership home pages: dated cards, not a statement corpus."""
from urllib.parse import urljoin,urlsplit
from datetime import date
from bs4 import BeautifulSoup
BASE="https://commission.europa.eu"
SEEDS={BASE+"/about/departments-and-executive-agencies/justice-and-consumers_en",BASE+"/about/organisation/president_en"}
def parse(url,data,since=None,until=None):
    if url not in SEEDS:return None
    s=BeautifulSoup(data,"html.parser")
    rows=[]
    for t in s.select("main .ecl-content-block time[datetime]"):
        c=t.find_parent(class_="ecl-content-block")
        a=c.select_one(".ecl-content-block__title a[href]") if c else None
        if not a:raise ValueError("index_layout_changed")
        dest=urlsplit(urljoin(url,a["href"]))
        if dest.scheme!="https" or dest.netloc not in ("commission.europa.eu","ec.europa.eu"):raise ValueError("index_layout_changed")
        stamp=date.fromisoformat(t["datetime"][:10]).isoformat()
        if not until or stamp<=until:
            rows.append(("metadata",dest.geturl(),a.get_text(" ",strip=True),stamp,""))
    if not rows:raise ValueError("index_layout_changed")
    rows.append(("scope_gap",url+"#selected-cards","Selected dated leadership news cards only; full statements archive and details not verified",since or "",""))
    return rows
