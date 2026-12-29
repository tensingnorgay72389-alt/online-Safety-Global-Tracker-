import pytest
from ts_monitor.eu_council_rss import PUBLIC, PRESS, rss, document

DOC = 'https://data.consilium.europa.eu/doc/document/ST-15088-2026-INIT/en/pdf'
ARTICLE = 'https://www.consilium.europa.eu/en/press/press-releases/2026/12/23/example/'
def example(link, stamp='2026-12-24T00:00:00+01:00'):
    return (f'<rss xmlns:atom="http://www.w3.org/2005/Atom"><channel><item><title>ST 15088 2026 INIT</title>'
            f'<description>KIDS Act progress report</description><link>{link}</link>'
            f'<atom:updated>{stamp}</atom:updated></item></channel></rss>').encode()

def test_public_register_cues_are_not_full_text():
    rows = rss(PUBLIC, example(DOC), '2026-12-21', '2026-12-28')
    assert [r[0] for r in rows] == ['metadata','doc']
    assert 'KIDS Act' in rows[0][2]
    body = document(DOC, 'Brussels, 6 November 2026\n15088/26\nProgress report', rows[1][2])
    assert body[0][3] == '2026-11-06' # never use feed updated date as issue date
    assert rss(PUBLIC, example(DOC), '2026-12-25', '2026-12-28')[0][0] == 'metadata'

def test_public_press_permalink_date():
    assert rss(PRESS, example(ARTICLE))[1][3] == '2026-12-23'
    with pytest.raises(ValueError):
        rss(PUBLIC, example('https://other.example/document'))
    with pytest.raises(ValueError):
        document(DOC, 'Brussels, 6 November 2026\nLIMITE', 'note')
    with pytest.raises(ValueError):
        document(DOC, 'No issue date', 'note')
    assert rss(PUBLIC, b'<rss><channel/></rss>')[0][0] == 'scope_gap'
