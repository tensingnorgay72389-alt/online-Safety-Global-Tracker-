from bs4 import BeautifulSoup
import pytest
from ts_monitor.ae_fnc import ROOT,SITEMAP,NS,listing,detail,key
from ts_monitor.evidence_sources import Source
from ts_monitor.official_records import index_urls,parse_page
SRC=Source('ae','debates','UAE ministry Federal National Council session list',ROOT)
U=ROOT+'/24/11/2026/session-example'
OLD=ROOT+'/16/4/2025/session-example'
def test_direct_sitemap_and_language_dedup():
    x=f'<urlset xmlns="{NS}"><url><loc>{U.replace("https:","http:")}</loc></url><url><loc>{U}</loc></url><url><loc>{OLD}</loc></url><url><loc>{U.replace("/ar/","/en/")}</loc></url></urlset>'.encode()
    assert index_urls(SRC,'2026-11-21','2026-11-28')==[SITEMAP]
    r=list(parse_page(SITEMAP,x,'application/xml',SRC,since='2026-11-21',until='2026-11-28'))
    assert [v[0] for v in r]==['metadata','doc','metadata']
    assert r[1][1]==U and r[1][3]=='2026-11-24'
    assert key('https://unrelated.example'+U.split('mfnca.gov.ae')[1]) is None

def test_actual_sitting_date_and_questions_not_answers():
    html='''<div class="sub-page-main-title"><h1>جلسة المجلس الوطني</h1></div><div data-two-cols-content><p class="text-secondary-500">الثلاثاء, 24 نوفمبر 2026</p><section><h3>ممثلو الحكومة</h3><div class="grid"><div>وزير</div></div></section><section><h3>الأسئلة</h3><table><tr><th>الأسئلة</th><th>مقدم السؤال</th><th>موجه إلى</th></tr><tr><td>السلامة الرقمية للطفل</td><td>عضو</td><td>وزير</td></tr></table></section></div>'''
    r=detail(U,BeautifulSoup(html,'html.parser'),'2026-11-24')
    assert r[0][3]=='2026-11-24' and 'السلامة الرقمية للطفل' in r[0][4]
    assert 'Not full debate text' in r[0][4] and 'Do not infer a government reply' in r[0][4]
    with pytest.raises(ValueError,match='publication_date_conflict'):detail(U,BeautifulSoup(html,'html.parser'),'2026-11-25')
    with pytest.raises(ValueError,match='publication_date_conflict'):detail(U,BeautifulSoup(html.replace('24 نوفمبر','23 نوفمبر'),'html.parser'))
