"""Separate private, bounded historical political census. Never runs weekly or publishes."""
from __future__ import annotations

import argparse
from collections import Counter, defaultdict
from dataclasses import asdict, dataclass
from datetime import date, datetime, timedelta, timezone
import hashlib
import json
import os
from pathlib import Path
import re
import sqlite3
import stat
import time
import signal
from contextlib import contextmanager
from urllib.parse import urlsplit,urlencode

from .archive import chunks, polite_fetch, publication
from .evidence_sources import ROOT, Source, identity, registry
from .official_records import index_urls, parse_page
from .weekly_markets import MARKETS, STATES
from .weekly import PRIORITY, KR_ONLINE_PRIORITY
from .game_policy import classify as game_topics

# The approved initial baseline consists of two complete UTC calendar years.
START = date(2024, 12, 28)
END = date(2026, 12, 28)  # exclusive; last day 27 December
PRIVATE = ROOT / 'out/private/historical-politics'
DB = PRIVATE / 'history.sqlite3'
CHUNK_DAYS = 7
SCOPE = MARKETS | STATES
VERSION = "historical-politics-v1"
# These current session routers accept dates only during parsing. Their seed
# URL does not vary; the native parser issues date/window queries.
SESSION_ROUTERS = {
    'https://sansad.in/ls/questions/questions-and-answers':
        ('session-routed', 'Lok Sabha publisher session dates arrays scope daily answer queries; retain discrepancies and independently verify sitting census'),
    'https://sansad.in/rs/questions/questions-and-answers':
        ('session-limited', 'Rajya Sabha catalogue lacks dates; use only independently verified official session-resume periods 267–270, with other dates explicit gaps'),
    'https://lis.senate.go.th/link_menu051.php':
        ('session-limited', 'Thai Senate PM-period census; earlier periods and late answers require independent verification'),
}
# Date query seeds can enumerate listings, not prove that every conversation /
# speech / official public statement has actually been published.
# Official Session Resumes, Table Office, Rajya Sabha. Only periods independently
# confirmed from the resume PDFs may seed historical queries. Missing resumes
# 271–272 are not inferred from session number or the current weekly search.
RS_VERIFIED = {
    267: (('2025-01-31','2025-02-13'),('2025-03-10','2025-04-04')),
    268: (('2025-07-21','2025-08-21'),),
    269: (('2025-12-01','2025-12-19'),),
    270: (('2026-01-28','2026-02-13'),('2026-03-09','2026-04-02'),('2026-04-16','2026-04-18')),
}
def rs_resume_url(session):
    return f'https://sansad.in/getFile/UploadedFiles/TableOffice/TableResume/Session_{session}/English_r{session}.pdf?source=rscms'

BASELINE_NOTE = 'Candidate extraction only; verify transcript completeness, sitting calendar, source/version, and question/reply linkage.'

@dataclass(frozen=True)
class Window:
    start: date
    end: date  # exclusive

    @property
    def through(self):
        return self.end - timedelta(days=1)

    def contains(self, stamp: str):
        return bool(stamp and self.start.isoformat() <= stamp < self.end.isoformat())

def period(start: str, through: str):
    try:
        lo = date.fromisoformat(start)
        hi = date.fromisoformat(through) + timedelta(days=1)
    except (TypeError, ValueError, OverflowError) as exc:
        raise ValueError('Use exact YYYY-MM-DD dates') from exc
    if lo.isoformat() != start or (hi - timedelta(days=1)).isoformat() != through or not START <= lo < hi <= END:
        raise ValueError('Historical window must be within 2024-12-28 to 2026-12-27 inclusive')
    return Window(lo, hi)

def windows(span: Window):
    cursor = span.start
    while cursor < span.end:
        hi = min(span.end, cursor + timedelta(days=CHUNK_DAYS))
        yield Window(cursor, hi)
        cursor = hi

def archive_indexed(url):
    from .priority_alternatives import archive_source as priority_archive
    extra=priority_archive(url)
    if extra:return extra
    from .au_hansard import archive_source as au_archive
    if au_archive(url):return "OpenAustralia independent Hansard mirror, publisher-origin transcripts; all listed dated bodies preserve speech turns and proof status; direct official calendar/committee/written answer verification remains separate"
    from .np_parliament import SEED as np_digital
    if url==np_digital:return "Nepal Digital Parliament date-bounded four-chamber and committee catalogue; actual dates from detail JSON-LD; minutes, overviews and video segment metadata only where published"
    from .np_notices import SEEDS as np_notice_sources, QUESTIONS as np_question_sources
    if url in np_notice_sources:return "Nepal official recent agenda and bulletin archive; printed sitting dates only, publication dates and verbatim coverage remain unresolved"
    if url in np_question_sources:return "Nepal official Q&A session publication catalogue; original PDF links retained, exact publication and per-question dates require historical review"
    from .my_agc_onsa import is_source as my_onsa_source
    if my_onsa_source(url):return "Malaysia AGC official Act 866 Gazette publication and subsidiary legislation catalogue; exact document bodies independently verified"
    from .np_government_cms import is_source as np_cms_source
    if np_cms_source(url):return "Nepal official publisher CMS posting dates and original attachment leads; original PDF and legal or meeting dates require independent confirmation"
    from .np_government_portal import SEED as np_government_feed
    if url==np_government_feed:return "Nepal official government approved updates feed; original post bodies and public PDF links, displayed posting timestamps, not complete PMO or ministry disclosure"
    from .np_public_news import CATS as np_news_categories
    if url in np_news_categories:return "Government-owned newspaper dated archive, supplemental reporting rather than original PMO or parliamentary transcript; full body and date validation"
    from .executive_releases import PK as pmo_archive, ID as cabinet_archive
    if url=="https://www.pm.gov.au/media":return "Australian Prime Minister dated media archive with official speeches and joint releases; not all ministry releases"
    if url==pmo_archive:return "Pakistan PMO recent dated releases; capped index and unresolved month form coverage explicitly marked"
    if url in (cabinet_archive+'/en/category/news/',cabinet_archive+'/en/category/speech-transcript/'):
        return "Indonesia Cabinet Secretariat public dated news and speech archive; native pagination and original body retrieval, translation/publication gaps remain"
    from .id_dpr import archive_source as dpr_archive
    if dpr_archive(url):return "Indonesia DPR publisher news archive; canonical article identities and local dates; not full verbatim proceedings or a complete answer census"
    from .us_crec_daily import is_source as crec_source
    if crec_source(url):return "GovInfo annual Congressional Record issue sitemap and verified package MODS; full House/Senate chamber PDFs, distinct issue variants, not committee hearings"
    from .india_sansad_library import is_source as sansad_library_source
    if sansad_library_source(url):return "India Parliament digital library public DSpace committee report catalogue; issued dates and original PDFs; not full Rajya Sabha committee or verbatim coverage"
    from .uk_committees import SEEDS as uk_committee_sources
    if url in uk_committee_sources:return "UK Parliament date-filtered committee publications, oral evidence and inquiry openings; actual publisher document representations with distinct hearing and publication dates; older inquiries and omitted dates require separate review"
    from .uk_hansard_daily import is_source as uk_daily_source
    if uk_daily_source(url):return "UK Hansard official monthly sitting calendar and whole-day/committee PDF archive; verify independently against separate written questions and committees"
    from .sg_hansard import ORDER
    if url==ORDER:return "Singapore public Order Papers census and individually dated full Hansard reports; independent sitting calendar and attachments remain to verify"
    from .ep_politics import MEETINGS, QUESTIONS
    if url==MEETINGS:return 'European Parliament year-indexed plenary sitting census; actual full linked verbatim reports and independent calendar checks required'
    if url==QUESTIONS:return 'European Parliament annual question ID census and individually linked dated answers; metadata is not a full review'
    p=urlsplit(url); host=p.hostname; path=p.path.lower().rstrip('/')
    # Existing native adapters have verified date-bearing catalogue / pagination
    # parsing but no distinct date seed. Run once per requested interval,
    # preserving every listed date and marking archive boundaries as gaps.
    if host in ('na.gov.pk','www.na.gov.pk') and path=='/en/questions.php':
        return 'Pakistan National Assembly public tenure-21 parliamentary-year/session selector; dated question PDF references, actual volumes/OCR and independent sitting coverage remain to verify'
    if host in ("senate.gov.pk","www.senate.gov.pk") and path in ("/en/debates.php","/en/questions.php"):
        return "Pakistan Senate complete public table of question and debate PDF references; document/OCR completeness and independent sitting census still required"
    if host=="www.shura.gov.sa" and path=="/wps/wcm/connect/shuraarabic/internet/news":
        return "Saudi Shura publisher paginated news reporting; body-date gaps and limited archive start, not full verbatim record"
    if host=='hansard.parlimen.gov.my' and path in ('/katalog/dewan-rakyat','/katalog/dewan-negara'):
        return 'Malaysian parliamentary catalogue; native cycle bounds and gaps retained'
    if host=='sencanada.ca' and path in ('/en/in-the-chamber/debates','/en/in-the-chamber/journals','/en/in-the-chamber/order-papers-notice-papers'):
        return 'Senate chamber archive; previous session/year coverage remains to verify'
    if host=='www.shugiin.go.jp' and path=='/internet/itdb_shitsumon.nsf/html/shitsumon/menu_m.htm':
        return 'House written question session directory and linked progress/answer records'
    if host=='www.sangiin.go.jp' and path=='/japanese/joho1/kousei/syuisyo/current/syuisyo.htm':
        return 'Senate written question session directory and linked progress/answer records'
    if host=='www.parliament.go.th' and path in ('/view/1/รายงานการประชุม_pdf_สส/th-th','/view/1/กระทู้ถามที่ตอบในราชกิจจานุเบกษา/th-th','/view/1/กระทู้ถามสด/th-th'):
        return 'Thai House dated report/question catalogue; independent calendar coverage required'
    if host=='www.mcst.go.kr' and path=='/site/s_notice/press/presslist.jsp':
        return 'Korean culture-ministry date-bearing release pagination'
    if host=='pipc.go.kr' and path=='/np/cop/bbs/selectboardlist.do':
        return 'Korean privacy regulator date-bearing board pagination'
    if host=='congbao.chinhphu.vn' and path=='/cong-bao.htm':
        return 'Vietnamese gazette dated issue pagination'
    return ''

def capability(source: Source):
    """Inspect the actual registered adapter's seed generation, without network."""
    if source.url in SESSION_ROUTERS:
        return SESSION_ROUTERS[source.url]
    archive=archive_indexed(source.url)
    if archive:return 'archive-indexed', archive+'; not completeness certification'
    # Two distant windows, even accommodating year-based and month-based
    # source adapters. Distinct seeds indicate a native window selector.
    try:
        a = index_urls(source, '2024-12-28', '2025-01-03')
        b = index_urls(source, '2026-12-21', '2026-12-27')
    except Exception:
        return 'unsupported', 'Native seed generation failed; needs historical adapter repair'
    if a and b and a != b:
        return 'date-addressable', BASELINE_NOTE
    return 'index-only', 'No verified date-dependent seed; current/session archive or undated index only. Needs historical census adapter; optional bounded sample is not coverage.'

def plan(sources, span: Window, markets=None, source_ids=None, sample_index=False):
    selected = []
    for s in sources:
        if s.market not in SCOPE or (markets and s.market not in markets) or (source_ids and s.id not in source_ids):
            continue
        mode, note = capability(s)
        selected.append({'id':s.id, **asdict(s), 'capability':mode, 'note':note})
    selected.sort(key=lambda x:(x['market'],x['kind'],x['url']))
    ws = list(windows(span))
    jobs = []
    for s in selected:
        mode = s['capability']
        if mode == 'unsupported' or (mode == 'index-only' and not sample_index):
            continue
        # A current/index-only page sampled once cannot prove separate windows.
        # Avoid 105 repeated fetches pretending to be a historical archive.
        dates = [span] if mode in ('index-only','archive-indexed') else ws
        for w in dates:
            jobs.append({'source':s['id'], 'start':w.start.isoformat(), 'end':w.end.isoformat(),
                         'mode':mode, 'id':identity(VERSION,s['id'],w.start.isoformat(),w.end.isoformat(),mode)})
    return dict(schema=VERSION,from_date=span.start.isoformat(),through=span.through.isoformat(),
                end_exclusive=span.end.isoformat(),chunk_days=CHUNK_DAYS,
                priority_markets=sorted(MARKETS),us_jurisdictions=sorted(STATES),
                route_counts=dict(Counter(x['capability'] for x in selected)),
                market_route_counts={m:dict(Counter(x['capability'] for x in selected if x['market']==m)) for m in sorted({x['market'] for x in selected})},
                routes=selected,jobs=jobs,actual_fetches=0,complete_certifications=0,
                rajya_sabha_verified_sessions={str(k):{'periods':v,'source':rs_resume_url(k)} for k,v in RS_VERIFIED.items()} if any(r['url']=='https://sansad.in/rs/questions/questions-and-answers' for r in selected) else {},
                gaps=['No X/LinkedIn or unconfigured political accounts collected. Independently enumerate public office holders and public account archives.',
                      'Date-addressable does not imply availability or completeness. Index-only and session-limited routes remain explicit coverage gaps.',
                      'Official source registry includes agency/public-office channels; historical office tenure and actual government responses must be verified.'],
                alert=False,publish=False)

def secure_dir(p):
    p.mkdir(mode=0o700,parents=True,exist_ok=True)
    st=p.lstat()
    if p.is_symlink() or st.st_uid != os.getuid() or stat.S_IMODE(st.st_mode)!=0o700:
        raise ValueError('Private historical directory must be owner-only (0700)')

def connect(path=DB):
    secure_dir(path.parent)
    if path.exists() or path.is_symlink():
        st=path.lstat()
        if path.is_symlink() or st.st_uid!=os.getuid() or stat.S_IMODE(st.st_mode)!=0o600:
            raise ValueError('Historical database must be owner-only (0600)')
    oldmask=os.umask(0o077)
    try:db=sqlite3.connect(path,timeout=30)
    finally:os.umask(oldmask)
    db.row_factory=sqlite3.Row
    db.executescript("""
      CREATE TABLE IF NOT EXISTS routes(id TEXT PRIMARY KEY, data TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS jobs(id TEXT PRIMARY KEY,source TEXT,start TEXT,end TEXT,mode TEXT,attempts INTEGER DEFAULT 0);
      CREATE TABLE IF NOT EXISTS tasks(id TEXT PRIMARY KEY,job TEXT,url TEXT,kind TEXT,title TEXT,published TEXT,state TEXT,
          error TEXT DEFAULT '',attempts INTEGER DEFAULT 0);
      CREATE INDEX IF NOT EXISTS pending_jobs ON tasks(job,state);
      CREATE TABLE IF NOT EXISTS raw(hash TEXT PRIMARY KEY, bytes BLOB NOT NULL);
      CREATE TABLE IF NOT EXISTS fetches(id INTEGER PRIMARY KEY, task TEXT, observed TEXT, final TEXT, mime TEXT, hash TEXT,
          state TEXT, detail TEXT);
      CREATE TABLE IF NOT EXISTS evidence(id TEXT PRIMARY KEY,market TEXT,url TEXT,title TEXT,published TEXT,body TEXT,hash TEXT);
      CREATE TABLE IF NOT EXISTS occurrence(job TEXT,task TEXT,evidence TEXT,date_state TEXT,date_basis TEXT,position INTEGER,
          PRIMARY KEY(job,task,evidence,position));
      CREATE TABLE IF NOT EXISTS leads(id INTEGER PRIMARY KEY,job TEXT,task TEXT,position INTEGER,kind TEXT,url TEXT,title TEXT,published TEXT,date_state TEXT);
      CREATE TABLE IF NOT EXISTS passages(id TEXT PRIMARY KEY,evidence TEXT,position INTEGER,body TEXT,priority INTEGER,topics TEXT);
      CREATE TABLE IF NOT EXISTS reviewed(id TEXT PRIMARY KEY,decision TEXT NOT NULL);
    """)
    return db

def stamp():
    return datetime.now(timezone.utc).isoformat()

def day(value):
    # Reuse the current parser's strict complete-date validation and UTC
    # conversion, while ignoring its specifically seven-day disposition.
    return publication(value,datetime.now(timezone.utc))[0]

def state_for(raw, w: Window):
    d=day(raw)
    if not d:
        return 'undated',''
    return ('in-window' if w.contains(d) else 'outside-window'),d

def source_from(data):
    return Source(**{k:data[k] for k in ('market','kind','institution','url')})

def task(db,job,url,kind,title='',published=''):
    # Reused listing-card URLs sometimes represent separate dated notices
    # and must not collide. Pagination pages are uniquely keyed by URL.
    if kind == 'page':
        title=published=''
    key=identity(job,url,kind,title,published)
    db.execute("INSERT OR IGNORE INTO tasks(id,job,url,kind,title,published,state) VALUES(?,?,?,?,?,?,'pending')",
               (key,job,url,kind,title,published))

def initialize(db, agenda):
    with db:
        for r in agenda['routes']:
            db.execute('INSERT OR IGNORE INTO routes VALUES(?,?)',(r['id'],json.dumps(r,ensure_ascii=False)))
        for j in agenda['jobs']:
            if not db.execute('INSERT OR IGNORE INTO jobs(id,source,start,end,mode) VALUES(?,?,?,?,?)',
                              (j['id'],j['source'],j['start'],j['end'],j['mode'])).rowcount:
                continue
            r=db.execute('SELECT data FROM routes WHERE id=?',(j['source'],)).fetchone()
            s=source_from(json.loads(r[0]))
            for url in index_urls(s,j['start'],(date.fromisoformat(j['end'])-timedelta(days=1)).isoformat()):
                task(db,j['id'],url,'page')

def priority(title,body,market):
    text=title+' '+body
    games=game_topics(text,official_action=True)
    if games or (market=='kr' and KR_ONLINE_PRIORITY.search(text)):
        return 3,games
    # Preserve all native turns; a strong local-language or official policy
    # cue inside a debate can qualify even when the agenda title is generic.
    return (2 if PRIORITY.search(text) else 0),[]

def record_body(db,s,w,jid,tid,pos,url,title,published,body,listed):
    raw=published or listed or ''
    state,d=state_for(raw,w)
    # Date from a listing is an explicit lower-confidence provenance, not
    # proof of publication. Unknown/contradictory dates remain non-reviewable.
    basis='document' if published else 'listing' if listed else 'unknown'
    if published and listed and day(published) and day(listed) and day(published)!=day(listed):
        # Native UK answer links deliberately contain separate action dates,
        # so compare only trusted single-document answer/PDF implementations.
        p=urlsplit(url)
        if (p.hostname=='sansad.in' and '/getFile/' in p.path) or (p.hostname=='pipc.go.kr' and '/selectBoardArticle.do' in p.path) or (p.hostname=='www.korea.kr' and '/pressReleaseView.do' in p.path):
            state='date-conflict'
    substantive=d or raw
    eid=identity(s.market,url,substantive,body)
    content_hash=hashlib.sha256(body.encode()).hexdigest()
    db.execute('INSERT OR IGNORE INTO evidence VALUES(?,?,?,?,?,?,?)',(eid,s.market,url,title or s.institution,substantive,body,content_hash))
    db.execute('INSERT OR IGNORE INTO occurrence VALUES(?,?,?,?,?,?)',(jid,tid,eid,state,basis,pos))
    # Split only for review; retain original native record and ordered source.
    for offset,part in chunks(body):
        rank,topics=priority(title or s.institution,part,s.market)
        pid=identity(eid,offset)
        db.execute('''INSERT INTO passages VALUES(?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET
                   priority=excluded.priority,topics=excluded.topics WHERE excluded.priority>passages.priority''',
                   (pid,eid,offset,part,rank,json.dumps(topics,ensure_ascii=False)))
    return eid,state

def public_link(url):
    # Native parsers enumerate publisher links; never treat arbitrary markers,
    # credentials, private/IP hosts or non-HTTP paths as new tasks.
    try:
        p=urlsplit(url)
        host=p.hostname or ''
        if p.scheme not in ('http','https') or not host or '.' not in host or p.username or p.password or p.port not in (None,80,443):
            return False
        if not re.fullmatch(r'[A-Za-z0-9.-]+\.[A-Za-z]{2,63}',host) or host.endswith(('.local','.internal','.arpa','.test','.invalid')):
            return False
        if any(re.search(r'(?:token|password|signature|credential|secret|access[_-]?key|api[_-]?key)',x,re.I) for x in re.findall(r'(?:^|&)([^=&]+)=',p.query)):
            return False
        return True
    except ValueError:
        return False

def ls_historical_catalogue(url,data,w):
    """Use publisher's literal answer/sitting date list, never generate 730 days."""
    from .india_korea import LS_API
    payload=json.loads(data)
    if not isinstance(payload,list) or not payload:raise ValueError('index_layout_changed')
    seen=set(); result=[]; catalog_dates=[]; has_window_period=False; discrepancies=[]
    def parse_date(raw):
        return datetime.strptime(raw,'%d/%m/%Y').date()
    for house in payload:
        no=house.get('loksabha')
        sessions=house.get('sessions')
        if type(no) is not int or not isinstance(sessions,list):raise ValueError('index_layout_changed')
        for session in sessions:
            periods=[]
            for p in session.get('sessionPeriod',[]):
                lo,hi=map(parse_date,p.split(' to '))
                if hi<lo:raise ValueError('index_layout_changed')
                periods.append((lo,hi))
                if lo<w.end and hi>=w.start:has_window_period=True
            dates=session.get('dates')
            if not isinstance(dates,list) or not periods:raise ValueError('index_layout_changed')
            for raw in dates:
                d=parse_date(raw); catalog_dates.append(d)
                if not w.start<=d<w.end:continue
                if not any(lo<=d<=hi for lo,hi in periods):
                    discrepancies.append(d.isoformat())
                if (no,d) in seen:continue
                seen.add((no,d))
                params=dict(loksabhaNo=no,pageNo=1,locale='en',pageSize=100,answerdate=d.strftime('%d.%m.%Y'))
                result.append(('page',LS_API+'?'+urlencode(params),'','', ''))
    for d in sorted(set(discrepancies)):
        result.append(('scope_gap',url+'#date-discrepancy-'+d,'Publisher dates array lies outside stated session period; verify sitting record',d,''))
    if not catalog_dates:raise ValueError('index_layout_changed')
    if not result or not seen:
        reason='No session dates listed despite overlapping session period' if has_window_period else 'No session dates listed for window; independently verify sitting calendar'
        result.append(('scope_gap',url+'#calendar-'+w.start.isoformat(),reason,w.start.isoformat(),''))
    return result

def rs_historical_catalogue(url,data,w):
    from .india_korea import rs_query
    payload=json.loads(data)
    if not isinstance(payload,list) or not payload:raise ValueError('index_layout_changed')
    sessions=set()
    for row in payload:
        sid=row.get('ssn_no') if isinstance(row,dict) else None
        if type(sid) is not int or sid in sessions:raise ValueError('index_layout_changed')
        sessions.add(sid)
    result=[]; covered=set()
    for sid,periods in RS_VERIFIED.items():
        for start,end in periods:
            lo=max(w.start,date.fromisoformat(start))
            hi=min(w.through,date.fromisoformat(end))
            if hi<lo:continue
            if sid not in sessions:
                result.append(('scope_gap',url+'#missing-session-'+str(sid),'Verified resume session absent from current publisher catalogue',lo.isoformat(),''))
                continue
            cursor=lo
            while cursor<=hi:
                covered.add(cursor)
                cursor+=timedelta(days=1)
            result.append(('metadata',rs_resume_url(sid),'Official session resume '+str(sid),start,''))
            result.append(('page',rs_query(sid,w.start.isoformat(),w.through.isoformat()),'','',''))
    if len(covered)<(w.end-w.start).days:
        result.append(('scope_gap',url+'#calendar-'+w.start.isoformat(),'Some or all dates outside verified session-resume periods 267–270; independent calendar/session verification required',w.start.isoformat(),''))
    return result

@contextmanager
def task_budget(seconds):
    # The native scraper may retry or OCR; check a hard per-task wall timer
    # on the POSIX CLI main thread, rather than allowing one request to run for hours.
    def expired(*_):
        raise TimeoutError('historical task budget elapsed')
    old=signal.signal(signal.SIGALRM,expired)
    signal.setitimer(signal.ITIMER_REAL,max(.001,seconds))
    try:
        yield
    finally:
        signal.setitimer(signal.ITIMER_REAL,0)
        signal.signal(signal.SIGALRM,old)

def execute_task(db,t,job,s,getter,parser,remaining_seconds=120):
    w=Window(date.fromisoformat(job['start']),date.fromisoformat(job['end']))
    tid=t['id']; final=mime=h=''; task_started=time.monotonic()
    try:
        if not public_link(t['url']):
            raise ValueError('unsafe_link')
        from .india_korea import LS_SESSIONS,RS_SESSIONS
        cached=None
        if t['url'] in (LS_SESSIONS,RS_SESSIONS) and job['mode'] in ('session-routed','session-limited'):
            # One authoritative publisher session snapshot can be interpreted
            # for all historical windows without 105 repeat requests.
            cached=db.execute("""SELECT f.final,f.mime,r.bytes FROM fetches f
                JOIN tasks t ON t.id=f.task JOIN raw r ON r.hash=f.hash
                WHERE t.url=? AND f.state='parsed' ORDER BY f.id DESC LIMIT 1""",(t['url'],)).fetchone()
        with task_budget(remaining_seconds):
            if cached:final,mime,data=cached['final'],cached['mime'],cached['bytes']
            else:final,data,mime=getter(t['url'])
        if not public_link(final):
            raise ValueError('unsafe_final')
        h=hashlib.sha256(data).hexdigest()
        with db:
            db.execute('INSERT OR IGNORE INTO raw VALUES(?,?)',(h,data))
        with task_budget(max(.001,remaining_seconds-(time.monotonic()-task_started))):
            if t['url']==LS_SESSIONS and job['mode']=='session-routed':
                records=ls_historical_catalogue(final,data,w)
            elif t['url']==RS_SESSIONS and job['mode']=='session-limited':
                records=rs_historical_catalogue(final,data,w)
            else:
                records=list(parser(final,data,mime,s,t['kind']=='doc',w.through.isoformat(),
                                    since=w.start.isoformat(),listing_title=t['title'],listing_published=t['published']))
        if not records:
            raise ValueError('empty_or_unparsed')
        with db:
            for pos,(kind,url,title,published,body) in enumerate(records):
                state,d=state_for(published,w)
                # Keep every discovered lead, every dated/out-of-window/undated
                # body, and the native fetched response; no date pruning.
                db.execute('INSERT INTO leads(job,task,position,kind,url,title,published,date_state) VALUES(?,?,?,?,?,?,?,?)',
                           (job['id'],tid,pos,kind,url,title,published,state))
                if kind=='body':
                    record_body(db,s,w,job['id'],tid,pos,url,title,published,body,t['published'] if t['kind']=='doc' else '')
                elif kind=='page' and public_link(url):
                    task(db,job['id'],url,'page')
                elif kind=='doc' and public_link(url):
                    if state!='outside-window':
                        task(db,job['id'],url,'doc',title,published)
                    else:
                        # A later reply can point to an older question in a
                        # different planned slice. Keep discovery in its origin
                        # and queue the attachment in its matching slice.
                        for dest in db.execute('SELECT id FROM jobs WHERE source=? AND start<=? AND end>?',(job['source'],d,d)):
                            task(db,dest[0],url,'doc',title,published)
            db.execute("UPDATE tasks SET state='done',error='',attempts=attempts+1 WHERE id=?",(tid,))
            db.execute('INSERT INTO fetches(task,observed,final,mime,hash,state,detail) VALUES(?,?,?,?,?,?,?)',
                       (tid,stamp(),final,mime,h,'parsed','reused_catalogue_snapshot' if cached else ''))
            db.execute('UPDATE jobs SET attempts=attempts+1 WHERE id=?',(job['id'],))
    except Exception as exc:
        # Error class only, not arbitrary exception text containing a URL or
        # token. Keep this failure distinct from an explicit empty response.
        detail=type(exc).__name__
        if isinstance(exc,ValueError) and re.fullmatch(r'[a-z_]+',str(exc)):detail=str(exc)
        with db:
            db.execute("UPDATE tasks SET state='failed',error=?,attempts=attempts+1 WHERE id=?",(detail,tid))
            db.execute('INSERT INTO fetches(task,observed,final,mime,hash,state,detail) VALUES(?,?,?,?,?,?,?)',
                       (tid,stamp(),final,mime,h,'failed',detail))
            db.execute('UPDATE jobs SET attempts=attempts+1 WHERE id=?',(job['id'],))

def run_batch(db,agenda,request_limit=10,seconds=600,*,getter=polite_fetch,parser=parse_page,retry_failed=False):
    if not 1<=request_limit<=100 or not 1<=seconds<=1800:
        raise ValueError('Request budget 1–100 and time budget 1–1800 seconds required')
    initialize(db,agenda)
    selected={j['id'] for j in agenda['jobs']}
    # Store selection in a temp table, not SQL string interpolation or a long
    # IN-list. Existing jobs from other windows remain untouched.
    db.execute('CREATE TEMP TABLE IF NOT EXISTS selected_jobs(id TEXT PRIMARY KEY)')
    db.execute('DELETE FROM selected_jobs')
    db.executemany('INSERT INTO selected_jobs VALUES(?)',((i,) for i in selected))
    if retry_failed:
        db.execute("UPDATE tasks SET state='pending' WHERE state='failed' AND job IN (SELECT id FROM selected_jobs)")
    db.commit()
    start=time.monotonic()
    count=0
    while count<request_limit and time.monotonic()-start<seconds:
        t=db.execute("""SELECT t.* FROM tasks t JOIN jobs j ON t.job=j.id JOIN selected_jobs s ON s.id=j.id
            WHERE t.state='pending' ORDER BY j.attempts,j.end DESC,
            CASE WHEN t.url LIKE 'https://new-origin-emedia.dpr.go.id/news%'
                 THEN CASE WHEN j.attempts%5=0 THEN (t.kind='page') ELSE (t.kind='doc') END
                 ELSE (t.kind='page') END DESC,t.rowid LIMIT 1""").fetchone()
        if not t:break
        j=db.execute('SELECT * FROM jobs WHERE id=?',(t['job'],)).fetchone()
        s=source_from(json.loads(db.execute('SELECT data FROM routes WHERE id=?',(j['source'],)).fetchone()[0]))
        execute_task(db,t,j,s,getter,parser,max(.001,min(120,seconds-(time.monotonic()-start))))
        count+=1
    return {'attempted_this_batch':count,'seconds_elapsed':round(time.monotonic()-start,2),**summary(db)}

IN_CENSUS = "EXISTS (SELECT 1 FROM occurrence o JOIN jobs j ON j.id=o.job WHERE o.evidence=e.id AND (o.date_state='in-window' OR (o.date_state='outside-window' AND EXISTS (SELECT 1 FROM jobs j2 WHERE j2.source=j.source AND j2.start<=e.published AND j2.end>e.published))))"

def review_rows(db,limit=50):
    """Only dated high-priority passages, always private and unapproved."""
    if not 1<=limit<=1000:raise ValueError('Review limit 1–1000')
    rows=db.execute(f"""SELECT p.id,p.position,p.body AS passage,p.priority,p.topics,e.id AS evidence_id,
        e.market,e.url,e.title,e.published FROM passages p JOIN evidence e ON e.id=p.evidence
        WHERE p.priority>=2 AND {IN_CENSUS}
        AND NOT EXISTS (SELECT 1 FROM reviewed r WHERE r.id=p.id) ORDER BY p.priority DESC,e.published DESC LIMIT ?""",(limit,))
    return [{'schema':VERSION,**dict(r),'topics':json.loads(r['topics']),
             'historical_not_new':True,'alert':False,'publish':False,'review_required':True} for r in rows]

def summary(db):
    job_states=Counter()
    for row in db.execute("""SELECT j.id,j.mode,SUM(t.state='pending') AS pending,SUM(t.state='failed') AS failed,
          COUNT(t.id) AS tasks FROM jobs j LEFT JOIN tasks t ON t.job=j.id GROUP BY j.id"""):
        if not row['tasks']:job_states['no_tasks']+=1
        elif row['pending']:job_states['pending']+=1
        elif row['failed']:job_states['failed_or_partial']+=1
        elif (db.execute("SELECT 1 FROM leads WHERE job=? AND kind IN ('missing','undated','scope_gap') LIMIT 1",(row['id'],)).fetchone() or db.execute("SELECT 1 FROM occurrence WHERE job=? AND date_state IN ('undated','date-conflict') LIMIT 1",(row['id'],)).fetchone()):job_states['drained_with_explicit_gaps']+=1
        else:job_states['queue_drained_not_certified']+=1
    counters=lambda table,key:dict(Counter({r[0]:r[1] for r in db.execute(f'SELECT {key},COUNT(*) FROM {table} GROUP BY {key}') }))
    return dict(schema=VERSION,jobs=dict(job_states),tasks=counters('tasks','state'),
                lead_kinds=counters('leads','kind'),date_states=counters('occurrence','date_state'),
                unique_evidence=db.execute('SELECT COUNT(*) FROM evidence').fetchone()[0],
                retained_raw_responses=db.execute('SELECT COUNT(*) FROM raw').fetchone()[0],
                high_priority_review_passages=db.execute(f"""SELECT COUNT(*) FROM passages p JOIN evidence e ON e.id=p.evidence WHERE priority>=2 AND {IN_CENSUS}""").fetchone()[0],
                complete_certifications=0,alert=False,publish=False)

def record_review(db,pid,decision):
    if decision not in ('confirmed','irrelevant','needs_evidence'):
        raise ValueError('Unknown review decision')
    valid=db.execute(f"""SELECT 1 FROM passages p JOIN evidence e ON e.id=p.evidence WHERE p.id=? AND priority>=2 AND {IN_CENSUS}""",(pid,)).fetchone()
    if not valid:raise ValueError('Only dated high-priority passages may be reviewed')
    with db:
        db.execute('INSERT INTO reviewed VALUES(?,?) ON CONFLICT(id) DO UPDATE SET decision=excluded.decision',(pid,decision))

def main(argv=None):
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--from',dest='start',default=START.isoformat())
    parser.add_argument('--through',default=(END-timedelta(days=1)).isoformat())
    parser.add_argument('--market',action='append',choices=sorted(SCOPE))
    parser.add_argument('--source',action='append',help='Exact route ID from dry-run plan')
    parser.add_argument('--sample-index',action='store_true',help='Crawl index-only routes once as samples, never certification')
    parser.add_argument('--execute',action='store_true',help='Explicitly execute bounded crawl; otherwise no networking or writes')
    parser.add_argument('--requests',type=int,default=10)
    parser.add_argument('--seconds',type=int,default=600)
    parser.add_argument('--retry-failed',action='store_true')
    parser.add_argument('--status',action='store_true')
    parser.add_argument('--review',type=int,metavar='LIMIT',help='Write high-priority private review JSON (not dashboard data)')
    parser.add_argument('--review-decision',nargs=2,metavar=('PASSAGE_ID','DECISION'),help='Record a human decision: confirmed, irrelevant or needs_evidence')
    args=parser.parse_args(argv)
    span=period(args.start,args.through)
    if args.status or args.review is not None or args.review_decision:
        if not DB.is_file():raise SystemExit('No private historical database yet.')
        db=connect()
        if args.review_decision:
            record_review(db,*args.review_decision)
            print(json.dumps({'recorded':True,'publish':False,'alert':False}))
        elif args.review is not None:
            output=PRIVATE/'review.json'
            if output.is_symlink():raise SystemExit('Refusing symbolic review output')
            tmp=PRIVATE/'review.tmp'
            if tmp.is_symlink():raise SystemExit('Refusing symbolic review output')
            fd=os.open(tmp,os.O_WRONLY|os.O_CREAT|os.O_TRUNC|os.O_NOFOLLOW,0o600)
            with os.fdopen(fd,'w') as out:out.write(json.dumps(review_rows(db,args.review),ensure_ascii=False,indent=2)+'\n')
            tmp.replace(output)
            print(json.dumps({'private_review_file':str(output.relative_to(ROOT)),'publish':False,'alert':False}))
        else:print(json.dumps(summary(db),ensure_ascii=False,indent=2))
        db.close()
        return
    from .ep_politics import QUESTIONS
    from .priority_alternatives import NP_SITEMAP
    sources=registry()+[Source("eu","parliament","European Parliament historical question and answer archive",QUESTIONS),Source("np","debates_archive","Nepal Digital Parliament independent historical sitemap",NP_SITEMAP)]
    agenda=plan(sources,span,set(args.market or []),set(args.source or []),args.sample_index)
    if not args.execute:
        print(json.dumps(agenda,ensure_ascii=False,indent=2))
        return
    if not args.market and not args.source:raise SystemExit('--execute requires an explicit --market or --source')
    if not agenda['jobs']:raise SystemExit('No runnable windows for selected source; consult dry-run gaps')
    import fcntl
    secure_dir(PRIVATE)
    lockpath=PRIVATE/'run.lock'
    fd=os.open(lockpath,os.O_CREAT|os.O_RDWR|os.O_NOFOLLOW,0o600)
    with os.fdopen(fd,'w') as lock:
        try:fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
        except BlockingIOError:raise SystemExit('Another historical batch is running.')
        db=connect()
        try:print(json.dumps(run_batch(db,agenda,args.requests,args.seconds,retry_failed=args.retry_failed),ensure_ascii=False,indent=2))
        finally:db.close()

if __name__=='__main__':
    main()
