from types import SimpleNamespace
import pytest
from ts_monitor.official_records import parse_page
from ts_monitor.np_sports_rules import SEED

SOURCE = SimpleNamespace(url=SEED, market='np', kind='ministry')
PDF = 'https://giwmscdnone.gov.np/media/files/National%20Sports%20Policy.pdf'

def sample(url=PDF):
    return f'<a href="https://elsewhere.invalid/a.pdf">Unrelated</a><div class="old__pmList"><p><a href="{url}">National Sports Policy 2082</a></p></div>'.encode()

def test_sports_metadata_only_never_queue_download_or_infer_date():
    rows = list(parse_page(SEED,sample(),'text/html',SOURCE,since='2024-12-30'))
    assert [r[0] for r in rows] == ['metadata','undated','scope_gap']
    assert rows[0][1] == rows[1][1] == PDF
    assert rows[0][3:] == rows[1][3:] == ('','')
    assert 'publication date unverified' in rows[0][2]

@pytest.mark.parametrize('link', [
    'https://giwmscdnone.gov.np.invalid/media/files/p.pdf',
    'https://giwmscdnone.gov.np/media/files/..%2fsecret.pdf',
    'https://giwmscdnone.gov.np/media/files/p.pdf?q=1',
    'http://giwmscdnone.gov.np/media/files/p.pdf',
])
def test_sports_rejects_unverified_layout(link):
    with pytest.raises(ValueError,match='index_layout_changed'):
        list(parse_page(SEED,sample(link),'text/html',SOURCE))
