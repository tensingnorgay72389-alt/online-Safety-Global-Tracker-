import json
import pytest
from ts_monitor.evidence_sources import Source,registry
from ts_monitor.official_records import index_urls,parse_page
from ts_monitor.np_press import ROOT

SRC=Source('np','regulator','Press Council Nepal',ROOT)
URL=ROOT+'2026/12/'
DETAIL=URL+'10/12476/'
PDF=ROOT+'wp-content/uploads/2026/12/press-council-ordinance-2083.pdf'

def rows(url,html,detail=False):
    return list(parse_page(url,html.encode(),'text/html',SRC,detail,'2026-12-27',since='2026-12-20'))

def card(link=DETAIL):
    return f'<div class="news-wrapper"><div class="news-details"><div class="news-description"><span class="entry-date">२५ मंसिर २०८३</span><h4 class="the-title"><a href="{link}">Official notice</a></h4></div></div></div>'

def test_month_windows_pagination():
    assert ROOT in {s.url for s in registry()}
    assert index_urls(SRC,'2026-11-27','2026-12-04')==[URL,ROOT+'2026/11/']
    header='<title>December « 2026 « प्रेस काउन्सिल नेपाल</title>'
    nav=f'<ul class="pagination"><li><a href="{URL}page/2/">Next Page »</a></li></ul>'
    assert rows(URL,header+card()+nav)==[('doc',DETAIL,'Official notice','2026-12-10',''),('page',URL+'page/2/','','','')]
    with pytest.raises(ValueError):rows(URL+'page/2/',header+card()+nav)
    with pytest.raises(ValueError):rows(URL,header+card(DETAIL.replace('/12/','/11/')))
    with pytest.raises(ValueError):rows(URL,header+card()+card())

def test_flipbook_and_image_scope_gate():
    header=f'<link rel="canonical" href="{DETAIL}"><div class="single-news-content"><h3 class="entry-title">Official proposal</h3><span class="entry-date">२५ मंसिर २०८३</span><div class="entry-content">'
    attach='<div data-flipbook-options=\''+json.dumps({'pdfUrl':PDF})+'\'></div>'
    assert rows(DETAIL,header+'<p>Full official release</p>'+attach+'</div></div>',True)==[('body',DETAIL,'Official proposal','2026-12-10','Full official release'),('doc',PDF,'Official proposal · public document','2026-12-10','')]
    assert rows(DETAIL,header+attach+'</div></div>',True)[0][0]=='doc'
    note=ROOT+'wp-content/uploads/2026/12/notice.jpg'
    assert rows(DETAIL,header+f'<img src="{note}"></div></div>',True)[0][:2]==('doc',note)
    with pytest.raises(ValueError):rows(DETAIL,header+attach.replace(PDF,'https://untrusted.example/file.pdf')+'</div></div>',True)
    with pytest.raises(ValueError):rows(DETAIL,header.replace(DETAIL,DETAIL+'other')+attach+'</div></div>',True)

def test_image_notice_ocr_requires_language_and_observed_date(monkeypatch):
    from ts_monitor import official_records as rec
    u=ROOT+'wp-content/uploads/2026/12/notice.jpg'
    monkeypatch.setattr(rec,'ocr_languages',lambda:{'nep','eng'})
    monkeypatch.setattr(rec.subprocess,'check_output',lambda *a,**k:'वास्तविक सार्वजनिक सूचना र आवश्यक जानकारी'.encode())
    r=list(parse_page(u,b'jpeg','image/jpeg',SRC,True,listing_title='Notice',listing_published='2026-12-22'))
    assert r[0][3]=='2026-12-22' and r[0][4].startswith('[OCR image]')
    monkeypatch.setattr(rec,'ocr_languages',lambda:{'eng'})
    with pytest.raises(ValueError,match='unreadable_page'):
        list(parse_page(u,b'jpeg','image/jpeg',SRC,True,listing_title='Notice',listing_published='2026-12-22'))
