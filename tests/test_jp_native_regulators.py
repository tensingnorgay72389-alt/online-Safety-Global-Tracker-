from datetime import datetime, timezone
import pytest
from ts_monitor.evidence_sources import Source, registry
from ts_monitor.official_records import parse_page
from ts_monitor.jp_native_regulators import CFA, PPC

C = Source("jp", "committee", "CFA", CFA)
P = Source("jp", "regulator", "PPC", PPC)
DATE = "2026-12-23"
CDETAIL = CFA + "1ea0f985"
CPDF = "https://www.cfa.go.jp/assets/contents/node/basic_page/field_ref_resources/1ea0f985-8e53-44ff-bf0f-93a6ced6462d/e3341350/20261222_councils_internet-kaigi_1ea0f985_01.pdf"


def parsed(source, url, html, detail=False, title="", stamp=""):
    return list(parse_page(url, html.encode(), "text/html", source, detail,
                           "2026-12-30", since=DATE, listing_title=title, listing_published=stamp))


def test_cfa_catalogue_joint_dedup_and_native_era_dates():
    body = """<main><article><h4>開催状況</h4><ul>
    <li><a href="/councils/internet-kaigi/1ea0f985">第75回（令和8年12月23日）</a></li>
    <li><a href="/councils/internet-kaigi/0ba284bb">第74回（令和8年12月18日）</a></li>
    <li><a href="/councils/internet-kaigi/old">第73回（令和8年12月7日）</a></li></ul>
    <h4>開催状況</h4><li><a href="/councils/internet-kaigi/0ba284bb">第15回（令和8年12月18日）</a></li>
    <a href="https://untrusted.example/councils/internet-kaigi/fake">第77回（令和8年12月29日）</a>
    </article></main>"""
    rows = parsed(C, CFA, body)
    assert [(r[1], r[3]) for r in rows] == [(CDETAIL,DATE),(CFA+"0ba284bb","2026-12-18")]
    assert all(r[0]=="doc" and r[4]=="" for r in rows)


def test_cfa_detail_agenda_pdf_and_date_conflict(monkeypatch):
    body = f"""<main><article><nav>navigation</nav><h1>青少年インターネット環境の整備等に関する検討会　第75回会合</h1>
    <p>令和8年12月23日（水） 10時00分から</p><h2>議事次第</h2><p>議題　高校生ICT Conference 2026 最終報告</p>
    <h2>資料</h2><a href="{CPDF}">資料1 高校生ICT Conferenceについて（PDF）</a>
    <a href="https://outside.example/deadline.pdf">Other PDF</a></article></main>"""
    rows=parsed(C,CDETAIL,body,True,"meeting",DATE)
    assert rows[0][0]=="body" and "not a transcript" in rows[0][4]
    assert rows[1][0]=="doc" and rows[1][1]==CPDF and rows[1][3]==DATE
    assert len(rows)==2
    with pytest.raises(ValueError,match="publication_date_conflict"):
        parsed(C,CDETAIL,body,True,"meeting","2026-12-24")
    monkeypatch.setattr("ts_monitor.official_records.pdf_text",lambda *_: "原文")
    pdf=list(parse_page(CPDF,b"%PDF","application/pdf",C,True,listing_title=rows[1][2],listing_published=DATE))
    assert pdf[0][3]==DATE and "not independent publication date" in pdf[0][4] and "原文" in pdf[0][4]


def test_ppc_native_machine_date_and_detail_scoping():
    index="""<main><ul class="news-list">
    <li><time class="news-date" datetime="2026-12-28">令和8年12月28日</time>
    <div class="news-text"><a href="/news/surveillance?ref=ninf">外国における個人情報の保護に関する制度等の調査の調査結果を掲載しました。</a></div></li>
    <li><time class="news-date" datetime="2026-12-23">令和8年12月23日</time>
    <div class="news-text"><a href="/aboutus/minutes/2026/20261223?ref=ninf">第381回個人情報保護委員会を開催しました。</a></div></li>
    <li><time class="news-date" datetime="2026-12-18">令和8年12月18日</time>
    <div class="news-text"><a href="/enforcement/older">以前</a></div></li></ul></main>"""
    rows=parsed(P,PPC,index)
    assert rows[0][1]=="https://www.ppc.go.jp/news/surveillance" and rows[0][3]=="2026-12-28"
    body="""<main><div class="l-article"><h2>日時</h2><p>令和８年12月23日（水） 13:00〜</p>
    <h2>議事次第</h2><p>第48回世界プライバシー会議結果報告について</p>
    <a href="/files/pdf/261223_shiryou-1.pdf">資料1</a></div></main>"""
    records=parsed(P,rows[1][1],body,True,rows[1][2],rows[1][3])
    assert [x[0] for x in records]==["body","doc"]
    assert "not confirmed transcript" in records[0][4]
    assert records[1][3]==DATE
    with pytest.raises(ValueError):
        parsed(P,rows[1][1],body,True,rows[1][2],"2026-12-24")


def test_ppc_rolling_update_does_not_redate_historical_pdfs():
    url="https://www.ppc.go.jp/news/surveillance"
    body="""<main><div class="l-article"><p>各報告書の内容などは公式見解を示すものではありません。</p>
    <a href="/files/pdf/offshore_dpa_report_r8_12.pdf">外国における個人情報の保護に関する制度等の調査（報告書）（令和８年12月）</a>
    <a href="/files/pdf/260914_seitai_report.pdf">生体データの利用に関する動向調査（令和７年12月）</a></div></main>"""
    r=parsed(P,url,body,True,"PPC dated announcement","2026-12-28")
    assert len(r)==1 and r[0][0]=="doc" and "offshore_dpa_report" in r[0][1]
    other=parsed(P,"https://www.ppc.go.jp/legal/dokujiriyoujimu",body,True,"ページを更新しました。","2026-12-28")
    assert other[0][0]=="scope_gap"


def test_native_registry_exact_once_and_shell_fails():
    urls=[s.url for s in registry()]
    assert urls.count(CFA)==urls.count(PPC)==1
    for source,url in [(C,CFA),(P,PPC)]:
        with pytest.raises(ValueError,match="index_layout_changed"):
            parsed(source,url,"<html><main>Verify browser</main></html>")
