import pytest
from ts_monitor.id_jdih import parse, HOME,CATEGORY,special_fetch,BASE
URL=BASE+"/produk_hukum/view/id/1007/t/peraturan-menteri"
def test_catalogue_display_vs_upload_and_law_date():
    home=f'<div class="card-produk-hukum"><div class="card-body"><a href="{URL}"><h6 class="produk-hukum-title">Decision</h6></a></div><div class="card-footer">100 x diunduh 07 May 2026</div></div>'.encode()
    assert parse(HOME,HOME,home,"2026-05-06","2026-05-09")[0][3]=="2026-05-07"
    assert parse(HOME,HOME,home,"2026-05-06","2026-05-09")[0][0]=="metadata"
    cat=f'<div class="card-produk-hukum"><div class="card-body"><a href="{URL}"><h5>Decision</h5></a><p class="date">Diunggah pada Jumat, 08 Mei 2026</p></div></div>'.encode()
    rows=parse(CATEGORY,CATEGORY,cat,"2026-05-06","2026-05-09")
    assert rows[0][3]=="2026-05-08" and rows[0][0]=="metadata"
    assert rows[1][0]=="doc" and rows[1][3]==""
    detail=b'<div class="row align-items-start"><div>Judul<span>Decision</span></div><div>Tanggal Penetapan<span>07-05-2026</span></div><div>Tanggal Pengundangan<span>-</span></div></div>'
    rows=parse(CATEGORY,URL,detail,"2026-05-06","2026-05-09")
    assert rows[0][3]=="2026-05-07" and rows[0][0]=="metadata" and "issuance" in rows[0][2]
    assert rows[1][0]=="scope_gap"
def test_restricted_download_routes_denied_without_fetch():
    with pytest.raises(ValueError,match="robots_denied"):special_fetch(BASE+"/produk_hukum/unduh/id/1007")
    with pytest.raises(ValueError,match="robots_denied"):special_fetch(BASE+"/index.php/produk_hukum/unduh/id/1007")
