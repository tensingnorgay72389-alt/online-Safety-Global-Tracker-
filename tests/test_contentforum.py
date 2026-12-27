from bs4 import BeautifulSoup
from ts_monitor.official_records import parse_page, contentforum_consultations
from ts_monitor.evidence_sources import Source
import pytest

URL="https://contentforum.my/content-code/"
SOURCE=Source("my","consultation","Content Forum",URL)

def test_consultation_paper_has_start_not_feedback_report_date():
    html="""<main><div class=wpb_wrapper>
      <h2>(CLOSED) Public Consultation: Proposed Gaming Sub-Code for Online Games and Gaming Services</h2>
      <h3>Public consultation period: 9 September – 24 October 2026</h3>
      <p>Age checks and paid random rewards.</p><ul>
      <li><a href=/wp-content/uploads/2026/09/PC-Paper-Draft-Gaming-Subcode.pdf><h4>Public Consultation Paper: Proposed Gaming Sub-Code</h4></a></li>
      <li><a href=/wp-content/uploads/2026/11/Public-Consultation-Report-for-Proposed-Gaming-Subcode.pdf>Public Consultation Report</a></li>
      <li><a href=https://forms.example.org/submit>Feedback</a></li>
      </ul></div></main>"""
    rows=list(parse_page(URL,html.encode(),"text/html",SOURCE,since="2026-09-01"))
    assert len(rows)==2
    assert rows[0][1].endswith("PC-Paper-Draft-Gaming-Subcode.pdf")
    assert rows[0][3]=="2026-09-09" and "closes 2026-10-24" in rows[0][2]
    assert rows[1][3]=="" and "publication date unverified" in rows[1][2]


def test_unknown_or_ambiguous_date_is_not_invented():
    html="""<div><h2>Public Consultation: A game rule</h2><p>Public consultation period: 20 December – 4 January 2026</p><a href=/paper.pdf>Public Consultation Paper</a></div>"""
    rows=contentforum_consultations(URL,BeautifulSoup(html,"html.parser"))
    assert rows[0][3]==""
    with pytest.raises(ValueError,match="index_layout_changed"):
        contentforum_consultations(URL,BeautifulSoup("<main>Unavailable</main>","html.parser"))
