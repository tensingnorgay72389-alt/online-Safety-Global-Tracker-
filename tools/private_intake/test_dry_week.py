from dry_week import *
from collections import Counter
from week_fixtures import END,BASE,examples
def test_window():
    for t,expected in [('2026-12-21T00:59:59Z','older'),('2026-12-21T01:00Z','current'),
        ('2026-12-28T09:59:59+09:00','current'),('2026-12-28T01:00Z','deferred'),
        ('2026-12-21','current'),('2026-12-28','deferred'),('2026-12','unknown'),
        ('2026-12-22T01:00','unknown'),('','unknown'),('2026-02-30','unknown')]:
        assert window(t,END)==expected
    assert window('2026-12-27',END,'America/Los_Angeles')=='deferred'
    assert window('2026-12-20',END,'America/Los_Angeles')=='current'
def test_mock():
    rows=examples()
    seen=set()
    for change,expected in rows:
        assert decide({**BASE,**change},END,seen)==expected,expected
    before=seen.copy()
    for change,_ in rows:assert decide({**BASE,**change},END,seen)!='mock only'
    assert seen==before and len(seen)==4
    print('Synthetic decisions',len(rows),Counter(x for _,x in rows),'second pass added 0')
def test_manual():
    r=manual(dict(schema='local-staged-signal-v1',event={**BASE,'market':'NZ'},keys=[],alert=False,publish=False))
    assert decide(r,END,set())=='manual review only'
