import pytest
from ts_monitor.my_agc_onsa import *
from ts_monitor.evidence_sources import Source
S=Source('my','legislation','AGC',SEED)
def html(path='../../../ilims/upload/portal/akta/outputp/3878173/PUA 407_2026.pdf'):
    return f'''<title>Malaysia Federal Legislation</title><h1>ONLINE SAFETY ACT 2025</h1><section class="cd-horizontal-timeline"><div class="events-content"><ol><li data-date="23/05/2025"><p>Publication Date: 22/05/2025 Commencement Remark: [P.U. (B) 449/2025]</p><iframe data-src="pdfjs/web/viewer.html?file=../../../ilims/upload/portal/akta/outputaktap/2867049_BI/Act 866-Online Safety Act 2025.pdf&amp;embedded=true"></iframe></li><li data-date="24/12/2026"><p>Publication Date: 14/12/2026 P.U. No.: P.U. (A) 407/2026</p><iframe data-src="pdfjs/web/viewer.html?file={path}&amp;embedded=true"></iframe></li></ol></div></section>'''.encode()
def test_publication_not_sort_date_and_origin():
    rows=listing(html(),'2026-12-01','2026-12-29')
    assert [x[0] for x in rows]==['metadata','metadata','doc']
    _,url,title,pub,_=rows[-1]
    assert pub=='2026-12-14' and '407_2026.pdf' in url
    assert rows[0][2].startswith('Online Safety Act 2025')
    assert response(url,b'%PDF',S,True,title,pub,lambda *_:'14 DECEMBER 2026 P.U. (A) 407\nAppointment',None,None)[0][0]=='body'
    with pytest.raises(ValueError,match='publication_date_conflict'):
        response(url,b'%PDF',S,True,title,pub,lambda *_:'24 DECEMBER 2026 P.U. (A) 407',None,None)
    with pytest.raises(ValueError):listing(html('https://example.invalid/some.pdf'),None,None)
