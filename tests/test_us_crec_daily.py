import pytest
from ts_monitor.us_crec_daily import *
from ts_monitor.evidence_sources import Source
from ts_monitor.historical_politics import capability
def test_year_census_suffix_window():
    data=f'<urlset xmlns="{S}"><url><loc>{BASE}/app/details/CREC-2025-03-11</loc></url><url><loc>{BASE}/app/details/CREC-2025-03-11-i46</loc></url><url><loc>{BASE}/app/details/CREC-2025-04-01</loc></url></urlset>'.encode()
    r=response(BASE+'/sitemap/CREC_2025_sitemap.xml',data,'2025-03-10','2025-03-12')
    assert len([x for x in r if x[0]=='metadata'])==3
    assert [x[1] for x in r if x[0]=='doc']==[mods_url('CREC-2025-03-11'),mods_url('CREC-2025-03-11-i46')]
    assert len(windows(SITEMAP,'2024-12-28','2026-12-27'))==3
    assert capability(Source('us','debates','GovInfo',SITEMAP))[0]=='archive-indexed'
def test_verified_mods_chamber_presence_not_invented():
    pkg='CREC-2025-03-11-i46'
    raw=f'<mods xmlns="{M}"><identifier type="uri">{BASE}/app/details/{pkg}</identifier><originInfo><dateIssued>2025-03-11</dateIssued></originInfo><relatedItem type="constituent" ID="id-CREC-2025-03-11-pt1-PgS1677"/><relatedItem type="constituent" ID="id-CREC-2025-03-11-pt1-PgD246"/></mods>'.encode()
    r=response(mods_url(pkg),raw)
    assert [x[1] for x in r if x[0]=='doc']==[pdf_url(pkg,'senate')]
    assert r[0][0]=='metadata'
    with pytest.raises(ValueError):response(mods_url('CREC-2025-03-12'),raw)
    assert response(mods_url(pkg),raw.replace(b'<relatedItem',b'<ignored').replace(b'/><ignored',b'/><ignored'))[0][0]=='scope_gap'
def test_pdf_identity_and_chamber():
    pkg='CREC-2026-01-08'
    u=pdf_url(pkg,'house')
    r=response(u,b'%PDF-1.4',extract=lambda _: 'Congressional Record HOUSE OF REPRESENTATIVES January 8, 2026')
    assert r[0][0]=='body' and r[0][3]=='2026-01-08'
    with pytest.raises(ValueError):response(u,b'%PDF-1.4',extract=lambda _:'Congressional Record Senate January 8, 2026')
