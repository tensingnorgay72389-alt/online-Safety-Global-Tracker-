"""Audit public indexes. Dated evidence is separate from basic HTTP accessibility."""
import csv
import re
from concurrent.futures import ThreadPoolExecutor
from datetime import date,timedelta
from pathlib import Path
from urllib.request import Request,urlopen
from urllib.parse import urlsplit

from .evidence_sources import registry
from .official_records import index_url,parse_page,day
from .archive import host_lock, slots
import time


def check(source):
    since = (date.today()-timedelta(days=90)).isoformat()
    url = index_url(source,since)
    host = urlsplit(url).hostname
    with host_lock:
        slot = max(slots.get(host,0), time.monotonic())
        slots[host] = slot + 1
    time.sleep(max(0,slot-time.monotonic()))
    row = dict(market=source.market,kind=source.kind,institution=source.institution,url=source.url,
               requested=url,checked=date.today().isoformat(),status="",final="",records=0,latest="",example="")
    try:
        with urlopen(Request(url,headers={"User-Agent":"OnlineSafetyPolicyMonitor/1.0 (weekly research)"}),timeout=10) as response:
            final = response.geturl()
            row["final"] = final
            data = response.read(8_000_001)
            mime = response.headers.get_content_type()
        if len(data)>8_000_000 or mime=="application/pdf":
            row["status"]="Large document or PDF · review"
            return row
        records = list(parse_page(final,data,mime,source))
        linked = [r for r in records if r[0]!="page" and r[1]!=final]
        dated = [(day(r[3]),r[1]) for r in linked if day(r[3]) and day(r[3])<=date.today().isoformat()]
        row["records"]=len(linked)
        if dated:
            row["latest"],row["example"]=max(dated)
            row["status"]="Dated index" if row["latest"]>=since else "Older dates · check"
        elif linked:
            row["status"]="Links only · verify"
            row["example"]=linked[0][1]
        else:
            row["status"]="No index detected"
    except Exception as exc:
        row["status"]="HTTP "+str(exc.code) if hasattr(exc,"code") else type(exc).__name__
    return row


if __name__=="__main__":
    Path("out/private").mkdir(parents=True,exist_ok=True)
    with ThreadPoolExecutor(14) as pool,open("out/private/source-check.csv","w") as out:
        writer=None
        for row in pool.map(check,registry()):
            if writer is None:
                writer=csv.DictWriter(out,fieldnames=list(row))
                writer.writeheader()
            writer.writerow(row)
            out.flush()
