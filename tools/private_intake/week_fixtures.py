from dry_week import *
END=datetime.fromisoformat('2026-12-28T01:00:00+00:00')
BASE=dict(market='US-DC',date='2026-12-22',legal='TEST-SESSION-G1',stage='introduced',
          topic='video games',url='https://example.org/test',primary=True,material=True,
          reviewed=True,identity_checked=True,coverage='parsed')
def examples():
    changes=dict(market='EU',legal=EU,stage='deadline changed',previous='2027-01-22',
        deadline='2027-01-29',revision_verified=True)
    rows=[({},'mock only'),(dict(legal='alias',canonical=BASE['legal'],url='https://example.org/alias'),'duplicate'),
          (changes,'mock only'),(dict(changes,deadline='2027-01-22'),'hold revision'),
          (dict(changes,previous='2027-01-19'),'hold revision'),
          (dict(stage='government answer'),'context only'),(dict(stage='individual prosecution'),'context only'),
          (dict(stage='TV enforcement'),'context only'),(dict(historical_not_new=True),'historical'),
          (dict(market='NZ'),'outside weekly scope'),(dict(reviewed=False),'needs review'),
          (dict(stage='consultation opened',legal='TEST-CALL'),'mock only'),
          (dict(stage='enacted'),'mock only')]
    for status in ['failed','partial','blocked','empty','missing']:rows.append((dict(coverage=status),'source '+status))
    for m,k in [('JP','141000252'),('JP','095261020'),('KR','2026-199'),('NP','13258'),('NP','13259'),('EU',EU),*(('IN',i) for i in INDIA)]:
        rows.append((dict(market=m,legal=k,stage='consultation opened'),'already reported'))
    for k in sorted(KNOWN):
        rows.append((dict(legal='alias',market='EU' if k==EU else k[:2] if k not in INDIA else 'IN',
                     url=next(u for u,v in URLS.items() if v==k)),'already reported'))
    return rows
