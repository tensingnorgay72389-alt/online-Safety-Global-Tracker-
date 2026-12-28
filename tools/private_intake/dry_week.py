"""Offline decision function. No queue writes, network client or delivery adapter."""
import json,re,sys
from pathlib import Path
from datetime import datetime,timedelta,timezone,date
from zoneinfo import ZoneInfo
from worker import identities,keyurl,norm,iso
from ts_monitor.weekly_markets import MARKETS,STATES
D=Path(__file__).resolve().parent
read=lambda p:json.loads((D/p).read_text())
SCOPE={m.upper() for m in MARKETS|STATES}
assert len(MARKETS)==23 and len(STATES)==51
ARCH=read('../../dashboard/data/weekly.json')['events']
ARCH_IDS={r['id'] for r in ARCH}
assert len(ARCH_IDS)==332
URLS={keyurl(r['url']):r['id'] for r in ARCH if keyurl(r['url'])}
JP='JP:e-Gov:141000252'
JP_IP='JP:e-Gov:095261020'
KR='KR-MOGEF-2026-199'
NP='NP-MASS-13259'
EU='1c8eb8de736afaae74175f3bf6be575a'
INDIA=['f11ce3e0727a3bdbce80cb72cdee4bff','5fc58ac6e986205cbc6ca2fbe16ea939','70383be5657cdf8d16d39138a21b123e']
KNOWN={JP,JP_IP,KR,NP,EU,*INDIA}
for key,urls in read('alert_aliases.json').items():
    if key in KNOWN:
        for u in urls:URLS[keyurl(u)]=key
DEADLINES={r['id']:r['deadline'] for r in ARCH if iso(r['deadline'])}
DEADLINES.update({JP:'2027-01-21',JP_IP:'2027-01-25',KR:'2027-02-01',**dict(zip(INDIA,['2027-01-20','2027-01-31','2027-01-31']))})

def window(raw,end,zone=None):
    if not end.utcoffset()==timedelta(0):raise ValueError('UTC cutoff required')
    if iso(raw or ''):
        # Seven completed publisher calendar days. Unknown zone uses UTC calendar labels.
        hi=end.astimezone(ZoneInfo(zone or 'UTC')).date()
        lo=hi-timedelta(days=7)
        t=date.fromisoformat(raw)
    else:
        if not re.fullmatch(r'\d{4}-\d\d-\d\d[T ]\d\d:\d\d(?::\d\d(?:\.\d+)?)?(?:Z|[+-]\d\d:\d\d)',raw or ''):return 'unknown'
        try:t=datetime.fromisoformat(raw.replace('Z','+00:00'))
        except ValueError:return 'unknown'
        lo,hi=end-timedelta(hours=168),end
    return 'older' if t<lo else 'deferred' if t>=hi else 'current'

def manual(export):
    assert export['schema']=='local-staged-signal-v1' and export['alert'] is False and export['publish'] is False
    return {**export['event'],'manual':True,'keys':export['keys']}

def decide(r,end,seen):
    m=r['market'].upper()
    if r.get('held') or r.get('status') in ('held','rejected','pending','duplicate'):return 'held'
    if r.get('manual'):return 'manual review only'
    if m not in SCOPE:return 'outside weekly scope'
    if r.get('historical_not_new') or r.get('historical'):return 'historical'
    if r.get('coverage')!='parsed':return 'source '+str(r.get('coverage','unknown'))
    w=window(r.get('date'),end,r.get('zone'))
    if w!='current':return w
    if r.get('broadcast_tv') or r.get('individual_enforcement'):return 'context only'
    stage=r.get('stage')
    if stage not in ('introduced','enacted','consultation opened','deadline changed'):return 'context only'
    if not (r.get('reviewed') and r.get('primary') and r.get('material')):return 'needs review'
    url=keyurl(r.get('url',''))
    if not url:return 'missing citation'
    refs={r.get('canonical',''),r.get('id',''),r.get('legal',''),URLS.get(url,''),*r.get('keys',[])}
    refs.update(identities(r.get('legal','')+' '+url,m))
    if m=='NP' and re.search(r'(?<!\d)1325[89](?!\d)',r.get('legal','')+' '+url):refs.add(NP)
    known=refs & (KNOWN|ARCH_IDS)
    legal=r.get('canonical') or r.get('legal')
    if stage=='deadline changed':
        old,new=r.get('previous'),r.get('deadline')
        if len(known)!=1 or not iso(new or '') or not old or old==new or not r.get('revision_verified'):return 'hold revision'
        legal=next(iter(known))
        if DEADLINES.get(legal)!=old:return 'hold revision'
    elif known or r.get('previously_alerted'):return 'already reported'
    if not legal or not norm(legal) or not r.get('identity_checked'):return 'hold identity'
    if r.get('session_required') and not norm(r.get('session','')):return 'hold session'
    key=(m,norm(legal),norm(r.get('session','')),stage,r['deadline'] if stage=='deadline changed' else '')
    if hasattr(seen,'claim'):return 'mock only' if seen.claim(key) else 'duplicate'
    if key in seen:return 'duplicate'
    seen.add(key)
    return 'mock only'
