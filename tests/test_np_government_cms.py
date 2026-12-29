from types import SimpleNamespace
import pytest
from ts_monitor.official_records import parse_page
from ts_monitor.np_government_cms import MARKER, attachment, posting_date

SEED='https://moic.gov.np/category/243/'
DETAIL='https://moic.gov.np/content/13258/notice/'
PDF='https://giwmscdnone.gov.np/media/pdf_upload/notice%20(1).pdf'
SOURCE=SimpleNamespace(market='np',url=SEED,kind='consultation')
CARD='<div class="grid__card"><h3 class="card__title"><a href="/content/13258/notice/">Draft consultation</a></h3><div class="post__meta"><div class="post__date">८ पुष, २०८३</div></div></div>'
def detail_body(pdf=PDF,body=''):
    return f'''<div class="detail__page-inner"><h1 class="news__title">Draft consultation</h1><div class="post__meta"><div class="meta date">८ पुष, २०८३</div></div><div class="details__desc">{body}</div></div><script>var pdf = '{pdf}';</script>'''.encode()

def test_native_cards_dedup_related_and_date_bound():
    html=f'<div class="category-1-grid">{CARD}</div><div class="detail__related-news"><div class="category-1-grid">{CARD.replace("13258","10001")}</div></div><div class="pagination"><a href="?page=2">2</a></div>'
    rows=list(parse_page(SEED,html.encode(),'text/html',SOURCE,since='2026-12-22',until='2026-12-29'))
    assert [r[1] for r in rows if r[0]=='doc']==[DETAIL]
    assert [r[1] for r in rows if r[0]=='page']==[SEED+'?page=2']
    assert [r[3] for r in rows if r[0]=='metadata']==['2026-12-23']
    assert not any(r[0]=='body' for r in rows)
    assert any(r[0]=='scope_gap' for r in rows)

def test_native_table_posting_date():
    seed='https://www.opmcm.gov.np/category/cabinet-decision/'
    source=SimpleNamespace(market='np',url=seed,kind='ministerial_release')
    html='<div class="detail__page-inner"><div class="org-table-wrapper"><table><tbody><tr><td>1</td><td>Cabinet decisions</td><td>कात्तिक २०, २०८३, शुक्रबार २०:३५</td><td>PDF</td><td><a class="info__link" href="/content/611/decisions/">View</a></td></tr></tbody></table></div></div>'
    rows=list(parse_page(seed,html.encode(),'text/html',source,since='2026-11-01',until='2026-12-29'))
    assert ('doc','https://www.opmcm.gov.np/content/611/decisions/','Cabinet decisions'+MARKER,'2026-11-06','') in rows
    assert posting_date('कात्तिक १४, २०८२, शुक्रबार १३:१८')==''

def test_pdf_only_detail_never_creates_spurious_body():
    rows=list(parse_page(DETAIL,detail_body(),'text/html',SOURCE,True,listing_published='2026-12-23'))
    assert [r[0] for r in rows]==['metadata','doc']
    assert rows[1][1]==PDF
    assert not attachment(PDF.replace('notice','%2e%2e%2f'))
    rows=list(parse_page(DETAIL,detail_body(PDF.replace('.gov.np/','.gov.np.invalid/')),'text/html',SOURCE,True,listing_published='2026-12-23'))
    assert [r[0] for r in rows]==['metadata','missing']
    with pytest.raises(ValueError,match='publication_date_conflict'):
        list(parse_page(DETAIL,detail_body(),'text/html',SOURCE,True,listing_published='2026-12-24'))
    with pytest.raises(ValueError,match='missing_original_document'):
        list(parse_page(PDF,b'<html>Unavailable</html>','text/html',SOURCE,True,listing_title='Document'+MARKER,listing_published='2026-12-23'))
