from ts_monitor.ca_house_hansard import CATALOGUE,LATEST,listing,detail,xml_url
from ts_monitor.evidence_sources import registry,Source
from ts_monitor.official_records import parse_page
import pytest

CAT=b'''<title>Publication information - Government of Canada Publications - Canada.ca</title><ul><li>Vol.152;no.2:Friday;December 4, 2026<br><a href="https://publications.gc.ca/collections/collection_2026/parl/x3/X3-451-2-eng.pdf">pdf</a></li><li>Vol.152;no.1:Thursday;December 3, 2026<br><a href="https://publications.gc.ca/collections/collection_2026/parl/x3/X3-451-1-eng.pdf">pdf</a></li></ul>'''
LATEST_HTML=b'''<title>Debates (Hansard) No. 2 - December 4, 2026 (45-1) - House of Commons of Canada</title><h2>Friday, December 4, 2026</h2><a href="/Content/House/451/Debates/2/HAN2-E.XML">XML</a>'''
XML=b'''<Hansard xml:lang="EN"><ExtractedInformation><ExtractedItem Name="ParliamentNumber">45</ExtractedItem><ExtractedItem Name="SessionNumber">1</ExtractedItem><ExtractedItem Name="MetaNumberNumber">2</ExtractedItem><ExtractedItem Name="HeaderDate">December 4, 2026</ExtractedItem><ExtractedItem Name="MetaDateNumYear">2026</ExtractedItem><ExtractedItem Name="MetaDateNumMonth">12</ExtractedItem><ExtractedItem Name="MetaDateNumDay">4</ExtractedItem></ExtractedInformation><HansardBody><OrderOfBusiness><OrderOfBusinessTitle>Government orders</OrderOfBusinessTitle><Intervention id="123"><PersonSpeaking><Affiliation>Member</Affiliation>:</PersonSpeaking><Content><ParaText>Example statement.</ParaText></Content></Intervention><Intervention id="124"><PersonSpeaking><Affiliation>Other member</Affiliation>:</PersonSpeaking><Content><ParaText>Another statement.</ParaText></Content></Intervention></OrderOfBusiness></HansardBody></Hansard>'''
def test_native_index_and_original():
    s=Source('ca','debates','test',CATALOGUE)
    rows=list(parse_page(CATALOGUE,CAT,'text/html',s,since='2026-12-04',until='2026-12-04'))
    assert [r[0] for r in rows]==['metadata','metadata','doc']
    assert rows[-1][1]==xml_url('451',2)
    body=list(parse_page(rows[-1][1],XML,'text/xml',s,detail=True,listing_published='2026-12-04'))[0]
    assert body[3]=='2026-12-04' and '[Intervention 123] Member:' in body[4] and '[Intervention 124]' in body[4]
    assert CATALOGUE in {x.url for x in registry()}
    assert [r[0] for r in listing(LATEST,LATEST_HTML,'2026-12-04','2026-12-04')]==['metadata','doc','scope_gap']

def test_fail_closed():
    with pytest.raises(ValueError):listing(CATALOGUE,CAT.replace(b'X3-451-1-eng.pdf',b'X3-451-3-eng.pdf'),'2026-12-04','2026-12-04')
    with pytest.raises(ValueError,match='publication_date_conflict'):detail(xml_url('451',2),XML,'2026-12-03')
    with pytest.raises(ValueError):detail(xml_url('451',3),XML)
    with pytest.raises(ValueError):detail(xml_url('451',2),XML.replace(b'id="124"',b'id="123"'))
