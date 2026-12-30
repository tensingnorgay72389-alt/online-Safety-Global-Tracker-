import pytest
from ts_monitor.sa_gazette import listing, detail, page_key, document, SEED

LINK='https://www.uqn.gov.sa/decisions-and-regulations/4002323'

def card(link, date, title='قرار'):
    return f'<div class="one-article"><h2 class="article-title"><a href="{link}">{title}</a></h2><div class="article-date">1448-6-1 الموافق {date}</div></div>'

def catalogue(cards, page=1):
    return '<div class="ummalqura-section-pagination">'+''.join(cards)+f'<div class="pager"><span aria-current="page">{page}</span><a aria-label="Next »" href="/decisions?pgno={page+1}">Next</a></div></div>'

def test_listing_uses_only_publisher_pagination_and_dates():
    data=catalogue([card(LINK,'25-12-2026'),card('/decisions-and-regulations/4002322','24-12-2026')])
    result=listing(SEED,data,'2026-12-22','2026-12-28')
    assert [r[0] for r in result]==['metadata','doc','metadata','doc','page']
    assert result[-1][1]==SEED+'?pgno=2'
    stopped=listing(SEED,data,'2026-12-25','2026-12-28')
    assert [r[0] for r in stopped]==['metadata','doc','metadata']
    assert not document('https://www.uqn.gov.sa/pdf-download/123')
    assert page_key(SEED+'?page=2') is None

def test_detail_requires_exact_canonical_and_matching_dates():
    body=f'<link rel="canonical" href="{LINK}"><meta name="datePublished" content="2026-11-06"><meta property="article:published_time" content="2026-11-06"><h1 class="article-title">قرار مجلس الوزراء</h1><div class="date-item">1448-5-26 الموافق 06-11-2026</div><article id="article-content">{"نص القرار المنشور " * 15}</article>'
    result=detail(LINK,body,'2026-11-06')
    assert result[0][0]=='body' and result[0][3]=='2026-11-06'
    with pytest.raises(ValueError,match='publication_date_conflict'):
        detail(LINK,body,'2026-11-07')
    with pytest.raises(ValueError,match='publication_date_conflict'):
        detail(LINK,body.replace('article:published_time" content="2026-11-06','article:published_time" content="2026-11-07'))
