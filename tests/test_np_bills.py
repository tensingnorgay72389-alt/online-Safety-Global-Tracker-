from ts_monitor.np_bills import SEED, index, detail, pdf, attachment
import pytest
BID="ed3ad901-4d93-46b3-9923-b7ab9fcb1ba4"
URL=SEED+"/"+BID
REG=f"https://digitalsystem.parliament.gov.np/storage/bills/{BID}/bill_registration/cXi5BbhTDOxFANq4qq5GhbklqSjYryf8Y2I93Y5v.pdf"
AMEND=f"https://digitalsystem.parliament.gov.np/storage/bills/{BID}/notice_of_amendment/oiHEKShtmXbOkWIHLvNEyf8VMq2pC0vsOLZG6QQe.pdf"
def test_directory_rechecks_old_registrations():
    rows=index(f'<a class="bills-demo-card" href="{URL}"><h2 class="bills-demo-card-title">Bill</h2><dl><dt>दर्ता मिति</dt><dd>२०८३ श्रावण २५ गते</dd></dl></a>'.encode())
    assert rows[0][3]=="2026-08-10"
    assert rows[1]==("doc",URL,"Bill","","")
def test_distinguish_registration_from_amendment():
    raw=f'<h1>Bill</h1><dl><dt>दर्ता मिति</dt><dd>२०८३ श्रावण २५ गते</dd></dl><p class="bills-demo-aside-stage-title">Committee</p><div class="bills-demo-aside-docs-list"><a class="bills-demo-aside-doc" href="{REG}"><span class="bills-demo-aside-doc-title">Original</span></a><a class="bills-demo-aside-doc" href="{AMEND}"><span class="bills-demo-aside-doc-title">Amendments</span></a></div>'.encode()
    rows=detail(URL,raw)
    assert next(x for x in rows if x[1]==REG)[3]=="2026-08-10"
    assert next(x for x in rows if x[1]==AMEND)[3]==""
    assert pdf(REG,b"%PDF test","2026-08-10","Registered",lambda b,m:"text")[0][0]=="body"
    assert [x[0] for x in pdf(AMEND,b"%PDF test","2026-08-10","Amendments",lambda b,m:"text")]==["metadata","undated"]
    assert not attachment(AMEND.replace(BID,"fake"))
    with pytest.raises(ValueError):
        detail(URL,raw.replace(BID.encode(),b"00000000-0000-4000-8000-000000000001"))
