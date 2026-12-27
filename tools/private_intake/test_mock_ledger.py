import pytest,stat
from concurrent.futures import ThreadPoolExecutor
from mock_ledger import batch
from week_fixtures import BASE,END,examples

def test_restart(tmp_path):
    folder=tmp_path/'mock'
    rows=[{**BASE,**r} for r,_ in examples()]
    expected=[reason for _,reason in examples()]
    assert batch(folder,rows,END)==(expected,4)
    assert batch(folder,rows,END)==(['duplicate' if s=='mock only' else s for s in expected],4)
    assert stat.S_IMODE(folder.stat().st_mode)==0o700
    path=folder/'mock-only.sqlite3'
    assert stat.S_IMODE(path.stat().st_mode)==0o600
    assert b'example.org' not in path.read_bytes()
    path.chmod(0o644)
    with pytest.raises(PermissionError):batch(folder,rows,END)

def test_rollback(tmp_path):
    with pytest.raises(KeyError):batch(tmp_path,[BASE,{}],END)
    assert batch(tmp_path,[BASE],END)==(['mock only'],1)

def test_competing_writers(tmp_path):
    with ThreadPoolExecutor(max_workers=4) as pool:
        outcomes=list(pool.map(lambda _:batch(tmp_path,[BASE],END),range(8)))
    assert outcomes.count((['mock only'],1))==1
    assert outcomes.count((['duplicate'],1))==7

def test_scopes(tmp_path):
    variants=[dict(manual=True),dict(historical=True),dict(held=True),dict(session_required=True),
              dict(session='154'),dict(session='154',canonical='  test-session-G1 ',legal='alternate'),
              dict(session='155'),dict(session='155',market='US-DE')]
    assert batch(tmp_path,[{**BASE,**r} for r in variants],END)==(
        ['manual review only','historical','held','hold session','mock only','duplicate','mock only','mock only'],3)
