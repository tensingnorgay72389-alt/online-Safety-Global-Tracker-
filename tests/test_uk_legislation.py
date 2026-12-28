from datetime import datetime,timezone
import pytest
from ts_monitor.uk_legislation import ROOT,windows,feed,body
from ts_monitor.official_records import index_urls,parse_page
from ts_monitor.evidence_sources import registry

D="2026-12-24"
URI=ROOT+"/new/draft/"+D+"/data.feed"
DOC=ROOT+"/ukdsi/2027/9780348289893/data.xml"
def item(day=D):
 return f'''<entry><id>http://www.legislation.gov.uk/id/ukdsi/2027/9780348289893</id><title>Draft online safety regulation</title><published>{day}T11:22:33Z</published><link rel="alternate" type="application/xml" href="http://www.legislation.gov.uk/ukdsi/2027/9780348289893/data.xml"/></entry>'''
def sample(entries="",total=0,day=D,scope="draft",start=1,limit=20,nextlink=""):
 return f'''<feed xmlns="http://www.w3.org/2005/Atom" xmlns:o="http://a9.com/-/spec/opensearch/1.1/" xmlns:l="http://www.legislation.gov.uk/namespaces/legislation"><id>http://www.legislation.gov.uk/new/draft/{D}</id><o:Query role="request" l:type="{scope}" l:published="{day}"/><o:itemsPerPage>{limit}</o:itemsPerPage><o:startIndex>{start}</o:startIndex><o:totalResults>{total}</o:totalResults>{entries}{nextlink}</feed>'''.encode()
def clml(status="draft",id="ukdsi/2027/9780348289893"):
 return f'''<Legislation xmlns="http://www.legislation.gov.uk/namespaces/legislation" xmlns:m="http://www.legislation.gov.uk/namespaces/metadata" xmlns:dc="http://purl.org/dc/elements/1.1/" IdURI="http://www.legislation.gov.uk/id/{id}"><m:Metadata><dc:title>Draft online safety regulation</dc:title><m:SecondaryMetadata><m:DocumentStatus Value="{status}"/></m:SecondaryMetadata></m:Metadata><Secondary><Body><P1><Pnumber>1</Pnumber><P1para><Text>Provider shall prevent access by under-16 users, subject to transitional procedure and approval, and maintain records of compliance.</Text></P1para></P1></Body></Secondary></Legislation>'''.encode()
def test_complete_date_index_and_explicit_empty():
 roots=[s for s in registry() if "legislation.gov.uk/new/" in s.url]
 assert len(roots)==2
 for s in roots:
  u=index_urls(s,"2026-12-20","2026-12-27")
  assert len(u)==7 and "/2026-12-26/" in u[0] and "/2026-12-20/" in u[-1]
 assert feed(URI,sample())==[("empty",URI,"","","")]
 one=feed(URI,sample(item(),1))
 assert one==[("doc",DOC,"Draft online safety regulation",D+"T11:22:33+00:00","")]
 with pytest.raises(ValueError):feed(URI,sample("",1))
 with pytest.raises(ValueError):feed(URI,sample(item("2026-12-23"),1))
 with pytest.raises(ValueError):feed(URI,sample(item(),1,scope="*"))
def test_pagination_no_silent_partial():
 link='<link rel="next" href="http://www.legislation.gov.uk/new/draft/2026-12-24?sort=published&amp;page=2"/>'
 result=feed(URI,sample(item(),2,limit=1,nextlink=link))
 assert result[-1][0]=="page" and "page=2" in result[-1][1]
 with pytest.raises(ValueError):feed(URI,sample(item(),2,limit=1))
 with pytest.raises(ValueError):feed(URI,sample(item(),1,nextlink=link))
def test_original_clml_and_date_provenance():
 source=next(s for s in registry() if s.url==ROOT+"/new/draft/data.feed")
 rows=list(parse_page(DOC,clml(),"application/xml",source,detail=True,listing_title="Draft online safety regulation",listing_published=D+"T11:22:33+00:00"))
 assert rows[0][0]=="body" and rows[0][1]==DOC and rows[0][3].startswith(D)
 assert "not assent, laying, making or commencement" in rows[0][-1] and "status: draft" in rows[0][-1] and "prevent access by under-16 users" in rows[0][-1]
 with pytest.raises(ValueError):body(DOC,clml(),"","")
 with pytest.raises(ValueError):body(DOC,clml(status="final"),"",D)
 with pytest.raises(ValueError):body(DOC,clml(id="ukdsi/2027/123456"),"",D)

def test_pdf_only_and_correction_slip():
    ukdoc=item().replace('http://www.legislation.gov.uk/id/ukdsi/2027/9780348289893','http://www.legislation.gov.uk/id/ssi/2026/390').replace('type="application/xml" href="http://www.legislation.gov.uk/ukdsi/2027/9780348289893/data.xml"','type="application/pdf" href="http://www.legislation.gov.uk/ssi/2026/390/pdfs/ssi_20260390_en.pdf"')
    assert feed(URI,sample(ukdoc,1))[0][1].endswith("ssi_20260390_en.pdf")
    slip=item().replace("http://www.legislation.gov.uk/id/ukdsi/2027/9780348289893","http://www.legislation.gov.uk/ukpga/2026/23/pdfs/ukpgacs_20260023_en_001.pdf")
    assert feed(URI,sample(slip,1))[0][2].startswith("Official PDF publication / correction")
    assert feed(URI,sample().replace(f' l:published="{D}"'.encode(),b""))[0][0]=="empty"
