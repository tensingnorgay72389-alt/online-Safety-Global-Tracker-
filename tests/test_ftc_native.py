from bs4 import BeautifulSoup
import pytest
from ts_monitor.ftc_native import SEED,windows,listing,detail
LINK=SEED+"/2026/12/official-action"
CASE="https://www.ftc.gov/legal-library/browse/cases-proceedings/2523015-roblox-corporation"
PDF="https://www.ftc.gov/system/files/ftc_gov/pdf/2523015robloxcomplaint.pdf"
def t(date="2026-12-22"):
    return f'<div class="field--name-field-date"><time datetime="{date}T12:00:00Z"></time></div>'
def test_month_and_exact_card():
    assert windows(SEED,"2026-12-29","2027-01-04")==[SEED+"/2026/12",SEED+"/2027/01"]
    html=f'<main><article class="node--type-press-release node--view-mode-search-result"><h3><a href="{LINK}">Official action</a></h3>{t()}</article></main>'
    assert listing(SEED+"/2026/12",BeautifulSoup(html,"html.parser"))==[("doc",LINK,"Official action","2026-12-22","")]
def test_matching_full_node_and_case_date():
    html=f'<article class="node--type-press-release node--view-mode-banner node--123"><h1>Safety complaint</h1>{t()}</article><article class="node--type-press-release node--view-mode-banner node--999">{t("2027-01-01")}</article><main><article class="node--type-press-release node--view-mode-full node--123"><div class="field--name-body">{"Actual original release body with relevant allegations. "*4}<a href="{CASE}">Case</a></div></article></main>'
    rows=detail(LINK,BeautifulSoup(html,"html.parser"),"2026-12-22")
    assert rows[0][0]=="body" and rows[0][3]=="2026-12-22"
    assert rows[1]==("doc",CASE,"Case","","")
    with pytest.raises(ValueError,match="publication_date_conflict"):
        detail(LINK,BeautifulSoup(html,"html.parser"),"2026-12-23")
    case_html=f'<h1>Case</h1><main><article class="node--type-case node--view-mode-full">{t()}<div class="field--name-body">Case summary</div></article><article class="node--type-case-timeline-item node--view-mode-full">{t()}<p>Filed public court complaint as posted by the Commission.</p><a href="{PDF}">Complaint</a></article></main>'
    records=detail(CASE,BeautifulSoup(case_html,"html.parser"))
    assert records[0][0]=="metadata" and "last updated" in records[0][2]
    assert any(r[1]==PDF and r[3]=="2026-12-22" for r in records)
