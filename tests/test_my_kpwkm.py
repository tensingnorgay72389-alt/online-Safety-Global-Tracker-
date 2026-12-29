import json
import pytest
from ts_monitor.my_kpwkm import (DOCS, MINISTRY, TREE, address, tree_key, tree_listing, press_listing, press_body, answer_body, fetch_headers)


def test_press_upload_is_not_publication():
    html=b'''<title>Kementerian Pembangunan Wanita, Keluarga & Masyarakat</title><div class="blog-detail gallery-details"><p>KENYATAAN MEDIA : Test</p><a href="/uploads/content-downloads/file_20261228113000.pdf">PDF</a></div>'''
    rows=press_listing(DOCS+'?type=kenyataan-media',html,'2026-12-22','2026-12-28')
    assert [x[0] for x in rows]==['metadata','doc','scope_gap']
    assert rows[0][3]=='2026-12-28' and 'upload cue' in rows[0][2]
    u=rows[1][1]
    assert press_body(u,'KENYATAAN MEDIA\n\n15 DISEMBER 2026\n',rows[1][2],rows[1][3])[0][3]=='2026-12-15'
    with pytest.raises(ValueError, match='missing_publication_date'):press_body(u,'An undated body',rows[1][2],rows[1][3])
    with pytest.raises(ValueError, match='publication_date_conflict'):press_body(u,'30 DISEMBER 2026\n',rows[1][2],rows[1][3])
    assert press_body(u,'TEKS UCAPAN\n21 DISEMBER 2026 (ISNIN) | 9.30 PAGI\nKemas kini: 20 Disember 2026','TEKS UCAPAN YBM','2026-12-28')[0][3]=='2026-12-21'
    with pytest.raises(ValueError):press_listing(DOCS+'?type=kenyataan-media',html.replace(b'/uploads/',b'https://other.example/'),None,None)


def test_tree_restricts_public_endpoints_and_provenance():
    u=address('RAK','mesyuarat',kod='0000000173')
    assert tree_key(u)['node']=='mesyuarat'
    assert fetch_headers(u)['X-Requested-With']=='XMLHttpRequest'
    assert tree_key(u+'&other=evil') is None
    assert tree_key(u.replace('eparlimen.kpwkm.gov.my','example.com')) is None
    r=tree_listing(u,json.dumps({'ok':True,'items':[{'type':'tarikh','label':'03 NOVEMBER 2026 (Selasa)','meta':'Jumlah rekod: 1','kod':'0000000173','tarikh':'2026-11-03','hasChildren':True}]}).encode(),'2026-12-22','2026-12-28','')
    assert r[0][0]=='metadata'
    with pytest.raises(ValueError, match='publication_date_conflict'):
        tree_listing(u,json.dumps({'ok':True,'items':[{'type':'tarikh','label':'03 NOVEMBER 2026 (Selasa)','meta':'Jumlah rekod: 1','kod':'0000000173','tarikh':'2026-11-04','hasChildren':True}]}).encode(),None,None,'')
    assert tree_listing(address('NEG','mesyuarat',kod='0000000174'),b'{"ok":true,"items":[]}',None,'2026-12-28','')[0][0]=='scope_gap'
    body='NO SOALAN: 4\nPEMBERITAHUAN PERTANYAAN LISAN DEWAN RAKYAT\nDARIPADA : YB PUAN HAJAH SALAMIAH BINTI MOHD NOR [TEMERLOH]\nTARIKH : 17 FEBRUARI 2025 (ISNIN)\nSOALAN\nQuestion\nJAWAPAN\nGovernment answer\n'
    pdf='https://eparlimen.kpwkm.gov.my/arkib/arkib/pdf?id=2857';title='KPWKM RAK prepared question and answer | YB Puan Hajah Salamiah Binti Mohd Nor'
    assert 'not proof of the verbatim delivered reply' in answer_body(pdf,body,title,'2025-02-17')[0][4]
    with pytest.raises(ValueError,match='speaker_mismatch'):answer_body(pdf,body,title.replace('Salamiah Binti Mohd Nor','Another Named Person'),'2025-02-17')
    with pytest.raises(ValueError,match='publication_date_conflict'):answer_body(pdf,body,title,'2025-02-18')
