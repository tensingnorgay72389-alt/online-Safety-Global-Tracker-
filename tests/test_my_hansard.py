import json
import pytest
from bs4 import BeautifulSoup
from ts_monitor.my_hansard import ROOT,catalogue,detail

def html(page,p):
    return BeautifulSoup('<script id="__NEXT_DATA__">'+json.dumps({"page":page,"props":{"pageProps":p}})+'</script>',"html.parser")

def test_catalogue_current_week_gap_preserves_metadata():
    url=ROOT+"/katalog/dewan-negara"
    p={"meta":{"id":"/katalog/dewan-negara"},"parlimens":["15"],"archive":{"15":{"5":{"2":{
      "start_date":"2026-07-20","end_date":"2026-08-04","sitting_list":[{"sitting_id":1,"date":"2026-08-04","filename":"dn_2026-08-04","is_final":False}]}}}}}
    out=catalogue(url,html("/katalog/dewan-negara",p),"2026-12-20","2026-12-26")
    assert out[0][0]=="metadata" and out[1][0]=="scope_gap"
    out=catalogue(url,html("/katalog/dewan-negara",p),"2026-08-01","2026-08-07")
    assert out[0][0]=="doc" and out[0][1].endswith("2026-08-04")
    with pytest.raises(ValueError):catalogue(url,html("/wrong",p),"2026-08-01","2026-08-07")

def test_every_speaker_turn_in_nested_public_transcript():
    path="/hansard/dewan-rakyat/2026-11-26"
    p={"meta":{"id":path},"date":"2026-11-26","filename":"dr_2026-11-26","is_final":False,
       "speeches":[{"speech":"Agenda begins","author":None,"index":0,"source_page_start":1},
                   {"QUESTIONS":[{"speech":"Question","author":"Member","index":1,"source_page_start":2},
                                 {"speech":"Unrelated reply","author":"Minister","index":2,"source_page_start":2}]}]}
    row=detail(ROOT+path,html("/hansard/dewan-rakyat/[...date]",p))[0]
    assert row[:2]==("body",ROOT+path) and "marked provisional" in row[2]
    assert row[4].count("[Turn ")==3 and "Minister: Unrelated reply" in row[4]
    p["speeches"][1]["QUESTIONS"][1]["index"]=4
    with pytest.raises(ValueError):detail(ROOT+path,html("/hansard/dewan-rakyat/[...date]",p))
