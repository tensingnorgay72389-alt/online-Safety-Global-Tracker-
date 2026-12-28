from bs4 import BeautifulSoup
import json
import pytest
from ts_monitor.np_parliament import ROOT,SEED,query,key,windows,catalogue,detail
from ts_monitor.historical_politics import archive_indexed

ID="00000000-0000-4000-8000-000000000001"
LINK=ROOT+"/baithak-detail/"+ID
HTML=f'<a class="cal-row-v2 cal-row-v2--past" href="{LINK}"><div class="cal-row-v2__name">बैठक २०८३ पुष ८</div></a>'
DATE="2026-12-23"
QUERY=query("committee","2024-12-28","2026-12-27")


def test_aggregate_window_and_pagination_keeps_detail_date_unresolved():
    assert len(windows(SEED,"2026-12-21","2026-12-27"))==4
    assert key(QUERY)==("committee","2024-12-28","2026-12-27",1)
    assert "not a full" not in archive_indexed(SEED)  # capability only, not a body claim
    raw=json.dumps({"html":HTML,"listHtml":HTML,"hasMore":True,"nextPage":2,"resultSummary":"२ बैठक · १ / २ महिना","empty":False})
    rows=catalogue(QUERY,raw)
    assert rows[0]==("doc",LINK,"बैठक २०८३ पुष ८","","")
    assert rows[1]==("page",query("committee","2024-12-28","2026-12-27",2),"","","")
    bad=json.loads(raw);bad["listHtml"]=""
    with pytest.raises(ValueError,match="index_layout_changed"):
        catalogue(QUERY,json.dumps(bad))


def test_explicit_empty_is_gap_not_proof_of_no_sitting():
    raw=json.dumps({"html":"","listHtml":"","hasMore":False,"nextPage":2,"resultSummary":"० बैठक","empty":True})
    assert catalogue(QUERY,raw)[0][0]=="scope_gap"


def make_detail(minutes=True,speakers=True):
    event={"@type":"Event","name":"बैठक २०८३ पुष ८","url":LINK,"startDate":DATE+"T11:30:00+05:45"}
    parts=[f'<script type="application/ld+json">{json.dumps(event,ensure_ascii=False)}</script><h1 class="meet-title">{event["name"]}</h1>']
    if minutes:
        parts.append('<div id="section-minutes"><div class="pcard-body">A synthetic written committee minute records a decision on a public regulatory proposal.</div></div>')
    else:
        parts.append('<div id="section-overview"><div class="pcard-body">A synthetic meeting overview gives the chair and date, but no transcript or actual reply.</div></div>')
    if speakers:
        parts.append('<script type="application/json" id="discussionParticipantsModalData">'+json.dumps({ID:{"uuid":ID,"name":"Example member","categoryLabel":"Questions and answers","textContent":"Caption only","hasVideo":True,"hasText":True}})+'</script>')
    return BeautifulSoup("".join(parts),"html.parser")


def test_minutes_vs_segment_metadata():
    rows=detail(LINK,make_detail())
    assert rows[0][0]=="metadata" and rows[0][3]==DATE
    assert rows[1][0]=="body" and rows[1][1].endswith("#section-minutes")
    assert rows[2][0]=="scope_gap"
    assert rows[3][0]=="metadata" and "caption" in rows[3][2]
    assert sum(r[0]=="body" for r in rows)==1
    with pytest.raises(ValueError,match="publication_date_conflict"):
        detail(LINK,make_detail(),"2026-12-22")


def test_video_overview_never_becomes_verbatim_transcript():
    rows=detail(LINK,make_detail(minutes=False))
    assert rows[1][1].endswith("#section-overview") and "not verbatim" in rows[1][4]
    assert rows[2][0]=="scope_gap"
    assert not any(r[0]=="body" and "Caption only" in r[4] for r in rows)
