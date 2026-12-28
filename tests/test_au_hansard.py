from ts_monitor.au_hansard import INDEXES,response
from ts_monitor.evidence_sources import Source,registry
from ts_monitor.official_records import parse_page
from ts_monitor.historical_politics import capability

def test_mirror_date_index_and_scope_gap():
    url=INDEXES[0]; body=b'<title>Index of /scrapedxml/representatives_debates</title><a href="2026-11-25.xml">File</a><a href="2026-11-26.xml">File</a><a href="2025-12-25.xml">File</a><a href="https://external.invalid/2026-11-25.xml">File</a>'
    r=list(parse_page(url,body,'text/html',Source('au','debates_mirror','OpenAustralia',url),since='2026-11-25',until='2026-11-25'))
    assert [x[0] for x in r]==['metadata','doc']
    assert all(x[3]=='2026-11-25' for x in r)
    assert response(url,body,'2026-12-20','2026-12-27')[0][0]=='scope_gap'
    assert capability(Source('au','debates_mirror','OpenAustralia',url))[0]=='archive-indexed'
    assert set(INDEXES)<={x.url for x in registry() if x.market=='au'}

def test_mirror_preserves_all_speakers_and_proof_status():
    url=INDEXES[0]+'2026-11-25.xml'
    raw=b'<debates proof="1"><major-heading id="date/2026-11-25.1">Questions</major-heading><speech id="date/2026-11-25.2" speakername="Member One" talktype="speech"><p>Question: social media?</p></speech><speech id="date/2026-11-25.3" speakername="Minister Two" talktype="speech"><p>Answer on policy.</p></speech><speech id="date/2026-11-25.4" speakername="Member Three" talktype="interjection"><p>Unrelated comment.</p></speech></debates>'
    r=response(url,raw)[0]
    assert r[0]=='body' and r[3]=='2026-11-25'
    assert 'provisional proof' in r[4] and '3 speech/continuation/interjection' in r[4]
    assert r[4].index('Member One')<r[4].index('Minister Two')<r[4].index('Member Three')
    assert 'Unrelated comment' in r[4]
    assert 'independent official sitting' in r[4]
