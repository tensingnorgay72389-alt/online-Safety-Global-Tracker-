import json
import pytest
from bs4 import BeautifulSoup
from ts_monitor.sa_pk import listing,detail,pakistan_debate_header
from ts_monitor.game_policy import classify
from ts_monitor.weekly import PRIORITY

def b(html): return BeautifulSoup(html,"html.parser")

def test_shura_only_news_cards_publication_date_and_arrow():
    root="https://www.shura.gov.sa/wps/wcm/connect/shuraarabic/internet/News/"
    html='<div class="news-blocks-list"><div class="news-block"><div class="news-content"><div class="date">13 رجب 1448هـ الموافق 22 ديسمبر 2026م</div><h6><a href="/wps/wcm/connect/shuraarabic/internet/news/13-07-1448-01">جلسة</a></h6></div></div></div><a href="/wps/wcm/connect/shuraarabic/internet/News/?WCM_Page.x=2">&gt;</a>'
    rows=listing(root,b(html),"2026-12-19")
    assert rows[0][3]=="2026-12-22" and rows[1][0]=="page"
    row,=detail(rows[0][1],b('<main><div class="border-card"><h2>جلسة</h2><div class="news-date">13 رجب 1448هـ الموافق 22 ديسمبر 2026م</div><div class="newsStars">حماية الطفل المنصات الرقمية</div></div></main>'))
    assert row[3]=="2026-12-22" and PRIORITY.search(row[4])


def test_spa_only_public_article_fields():
    u="https://spa.gov.sa/N2761689"
    data={"props":{"pageProps":{"gcloudToken":"not-article", "newsDetails":{"uuid":"N2761689","published_at":1797858781,"title":"Council","content":"Child protection proposal"}}}}
    row,=detail(u,b('<script id="__NEXT_DATA__">'+json.dumps(data)+'</script>'))
    assert row[3]=="2026-12-21" and row[4]=="Child protection proposal"
    with pytest.raises(ValueError,match="index_layout_changed"):
        detail(u.replace("1689","0000"),b('<script id="__NEXT_DATA__">'+json.dumps(data)+'</script>'))


def test_pk_register_progress_preserved_without_misdating_old_bill():
    u="https://senate.gov.pk/en/pbs.php"
    page='''<table id="example"><tbody><tr><td>1</td><td>Child safety law</td><td>Senator</td><td>March 17, 2026</td><td>October 19, 2026</td><td>December 21, 2026</td><td></td><td>December 23, 2026</td><td></td><td>Committee reported</td><td><a href="../uploads/documents/1792477216_478.pdf">File</a></td></tr></tbody></table>'''
    rows=listing(u,b(page),"2026-12-19")
    assert [r[3] for r in rows]==["2026-12-21","2026-12-23"]
    assert all(r[0]=="body" for r in rows) and "2026-10-19" in rows[0][4] and "1792477216_478.pdf" in rows[0][4]
    assert not any(r[0]=="doc" for r in rows)


def test_pk_debate_date_and_arabic_game_cues():
    title,date=pakistan_debate_header("https://senate.gov.pk/uploads/documents/debates/1797921000_860.pdf","THE\nSENATE OF PAKISTAN\nDEBATES\nOFFICIAL REPORT\nThursday the December 18, 2026")
    assert date=="2026-12-18"
    assert "paid random rewards" in classify("تنظيم صناديق الغنائم في ألعاب الفيديو",official_action=True)
    assert "age assurance" in classify("تصنيف الألعاب الإلكترونية والتحقق من العمر",official_action=True)
    assert not classify("نتائج كرة القدم",official_action=True)

def test_senate_questions_debates_index_and_header():
    from bs4 import BeautifulSoup
    from ts_monitor.sa_pk import pakistan_senate_pdf
    table='<table id="example"><thead><tr><th>S. No.</th><th>Parliamentary Year</th><th>Session</th><th>Date</th><th>File</th></tr></thead><tbody><tr><td>1</td><td>2026</td><td>365 Session</td><td>December 24, 2026</td><td><a href="../uploads/documents/questions/1798086358_994.pdf">Question</a></td></tr></tbody></table>'
    r=listing("https://senate.gov.pk/en/questions.php",BeautifulSoup(table,"html.parser"),"2026-12-21")
    assert r[0][0]=="doc" and r[0][3]=="2026-12-24"
    body="SENATE SECRETARIAT QUESTIONS FOR ORAL ANSWERS AND THEIR REPLIES to be asked at a sitting of the Senate to be held on Thursday, the 24th December, 2026"
    assert len(pakistan_senate_pdf(r[0][1],body,r[0][2],r[0][3]))==1
    import pytest
    with pytest.raises(ValueError):pakistan_senate_pdf(r[0][1],body,r[0][2],"2026-12-23")
