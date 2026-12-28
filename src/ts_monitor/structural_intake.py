"""Opt-in private intake. Neither production tables nor publication APIs are used."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import sqlite3
from datetime import datetime, timezone
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode
from urllib.robotparser import RobotFileParser
from urllib.error import HTTPError
import time

from .archive import publication, polite_fetch
from .evidence_sources import Source, identity, registry
from .segments import parse
from .game_policy import classify
from .game_sources import sources as game_sources
from .weekly import PRIORITY, KR_ONLINE_PRIORITY
from .weekly_markets import WEEKLY_OFFICIAL_MARKET_IDS

PATTERNS = {
    'social media':r'sosyal medya|sosyal ağ|สื่อสังคมออนไลน์|सामाजिक सञ्जाल|सामाजिक संजाल|social media|social network|사회관계망서비스|소셜미디어|redes? sociais?|réseaux sociaux|ソーシャル',
    'video games':r'dijital oyun|video oyun|çevrim\s*içi oyun|bilgisayar oyun|mobil oyun|oyun platform|भिडियो गेम|अनलाइन गेम|मोबाइल गेम|डिजिटल गेम|गेम\s*खेल|video game|online gam(?:e|ing)|gaming platform|jogos? eletr[oô]nicos?|jogos? digitais?|jeu vidéo',
    'AI companions':r'sohbet robotu|yapay zek[âa] (?:arkadaş|yoldaş|eşlikçi)|chatbot|AI companion|companheiros? de IA|IA conversacional|conversational (?:AI|artificial intelligence)',
    'general AI':r'yapay zek[âa]|एआई|कृत्रिम बौद्धिकता|ปัญญาประดิษฐ์|कृत्रिम बुद्धिमत्ता|आर्टिफिसियल ईन्टेलिजेन्स|artificial intelligence|\bAI\b|intelligence artificielle|intelig[eê]ncia artificial|人工知能',
}
ROUTES = {'public_broadcaster':'context','external_comment':'context','press_release':'policy','research':'research','regulator':'policy','ministry':'policy','legislative_record':'legislation','bills':'legislation','legislature-bills':'legislation',
          'consultations':'consultations','ministerial_statement':'political intelligence','bill':'legislation','amendment':'legislation','legislation':'legislation',
          'enforcement':'enforcement','consultation':'consultations','guidance':'policy',
          'instrument':'legislation','rules':'legislation','news':'policy'}


def canonical(url):
    p=urlsplit(url)
    if p.scheme not in ('https','http') or not p.hostname or p.username or p.password:
        raise ValueError('invalid public URL')
    query=sorted((k,v) for k,v in parse_qsl(p.query,keep_blank_values=True)
                 if not k.lower().startswith('utm_'))
    return urlunsplit((p.scheme,p.netloc.lower(),p.path.rstrip('/'),urlencode(query),''))


def connect(path):
    path.parent.mkdir(mode=0o700,parents=True,exist_ok=True)
    db=sqlite3.connect(path)
    db.row_factory=sqlite3.Row
    db.executescript("""
    CREATE TABLE IF NOT EXISTS raw(revision PRIMARY KEY,source,market,url,observed,metadata,bytes BLOB);
    CREATE TABLE IF NOT EXISTS structure(revision PRIMARY KEY,sections,links,status);
    CREATE TABLE IF NOT EXISTS segments(revision,position INTEGER,entity,content,
        PRIMARY KEY(revision,position));
    CREATE TABLE IF NOT EXISTS edges(revision,entity,relation,target,
        PRIMARY KEY(revision,entity,relation,target));
    CREATE TABLE IF NOT EXISTS review(revision,position INTEGER,entity,mode,record,
        PRIMARY KEY(revision,position,mode));
    CREATE TABLE IF NOT EXISTS observations(source,revision,observed,status,detail);
    CREATE TABLE IF NOT EXISTS leads(id PRIMARY KEY,document,origin,topics,priority,disposition);
    CREATE TABLE IF NOT EXISTS inbox(id PRIMARY KEY,document,market,url,note,observed);
    """)
    return db


def manual(db,market,url='',note=''):
    """Private staging only. Never fetch arbitrary submitted URLs."""
    market=market.strip().lower()
    if not market or not (url or note.strip()):
        raise ValueError('market and evidence required')
    document=identity(market,canonical(url)) if url else identity(market,' '.join(note.split()))
    key=identity(document,' '.join(note.split()))
    with db:
        db.execute('INSERT OR IGNORE INTO inbox VALUES(?,?,?,?,?,?)',
                   (key,document,market,url,note,datetime.now(timezone.utc).isoformat()))
        topics=classify(note,official_action=True)
        db.execute('INSERT OR REPLACE INTO leads VALUES(?,?,?,?,?,?)',
                   (key,document,'manual',json.dumps(topics),3 if topics else 0,'verify primary source'))
    return document


def news_leads(db, items):
    """Accept the existing discovery format. No external calls and no verified events."""
    for item in items:
        if item['market'] not in WEEKLY_OFFICIAL_MARKET_IDS:
            continue
        note=' '.join([item['title'], item.get('description') or ''])
        topics=classify(note,official_action=True)
        if not topics:
            continue
        doc=manual(db,item['market'],item['url'],note)
        with db:
            db.execute("UPDATE leads SET origin='news' WHERE id=?",
                       (identity(doc,' '.join(note.split())),))
        yield dict(document=doc,topics=topics,priority=3,reported=item.get('publishedAt'),
                   action_date=None,verified=False,alert=False)


def feed_leads(db,source,raw):
    # Preserve the complete feed and all entries before selecting corroboration leads.
    from .official_intake import parse_feed_items
    if source.market not in WEEKLY_OFFICIAL_MARKET_IDS:
        raise ValueError('outside weekly configuration')
    revision=identity(source.id,hashlib.sha256(raw).hexdigest())
    with db:
        db.execute('INSERT OR IGNORE INTO raw VALUES(?,?,?,?,?,?,?)',
                   (revision,source.id,source.market,source.url,datetime.now(timezone.utc).isoformat(),
                    json.dumps({'evidence_type':'news lead'}),raw))
    entries=parse_feed_items(raw.decode('utf-8','replace'),source.institution,source.url)
    with db:
        for n,item in enumerate(entries):
            db.execute('INSERT OR IGNORE INTO segments VALUES(?,?,?,?)',
                       (revision,n,identity(source.market,item['url']),json.dumps(item)))
    return list(news_leads(db,({**x,'market':source.market} for x in entries if x['url'].startswith(('https://','http://')))))


def entity(source,adapter,key):
    namespace={'hansard':'gb/hansard/item','written':'gb/written','kokkai':'jp/speech','camara':'br/proposition'}.get(adapter,canonical(source.url))
    return identity(source.market,namespace,str(key))


def scoped_plan():
    # Enumerate without fetching. No relevance, sector or priority gates at source level.
    from .intake_demo import INDEX, QUESTIONS
    extra=[Source('us-sc','legislation','South Carolina Senate',INDEX),
           Source('gb','questions','House of Commons',QUESTIONS)]
    return {s.id:s for s in [*registry(),*extra,*game_sources()] if s.market in WEEKLY_OFFICIAL_MARKET_IDS}


def ingest(db,source,raw,adapter,meta,*,mode,cutoff,members=None,annotations=None):
    if mode not in {'weekly','historical','manual'} or cutoff.tzinfo is None:
        raise ValueError('explicit mode and zoned cutoff required')
    if adapter not in {'index','note','html','pdf','hansard','committee','kokkai','camara','written','sc_index','sc','de','mygov','ofcom','official_games'}:
        raise ValueError('unknown source adapter')
    if mode=='weekly' and source.market not in WEEKLY_OFFICIAL_MARKET_IDS:
        raise ValueError('outside weekly configuration')
    cutoff=cutoff.astimezone(timezone.utc)
    now=datetime.now(timezone.utc).isoformat()
    digest=hashlib.sha256(raw).hexdigest()
    document=identity(source.market,canonical(source.url))
    revision=identity(document,digest)
    info=dict(meta,document=document,digest=digest,adapter=adapter,source_kind=source.kind,
              institution=source.institution)
    def diagnostic(status,detail=''):
        with db:
            db.execute('INSERT INTO observations VALUES(?,?,?,?,?)',(source.id,revision,now,status,detail))
        return status
    with db:
        db.execute('INSERT OR IGNORE INTO raw VALUES(?,?,?,?,?,?,?)',
                   (revision,source.id,source.market,source.url,now,json.dumps(info),raw))
    if meta.get('failure'):
        return diagnostic(meta['failure'],meta.get('detail',''))
    try:
        doc=parse(source,raw,adapter,meta,members or {})
    except Exception as error:
        if b'<html' not in raw.lower() or adapter=='html':
            return diagnostic('unparsed',type(error).__name__)
        doc=parse(source,raw,'html',meta,members or {})
        if doc.turns:
            doc.status='partial'
    if doc.status=='unparsed' and raw and adapter not in {'html','note','pdf'} and b'<html' in raw.lower():
        # Preserve readable fallback material without implying successful structural extraction.
        doc=parse(source,raw,'html',meta,members or {})
        if doc.turns:
            doc.status='partial'
    # Commit the complete ordered structure before routing even the first item.
    with db:
        db.execute('INSERT OR REPLACE INTO structure VALUES(?,?,?,?)',
                   (revision,json.dumps(doc.sections),json.dumps(doc.links),doc.status))
        for n,turn in enumerate(doc.turns):
            turn['position']=n
            uid=entity(source,adapter,turn['key'])
            db.execute('INSERT OR IGNORE INTO segments VALUES(?,?,?,?)',
                       (revision,n,uid,json.dumps(turn,ensure_ascii=False)))
    keys={turn['key'] for turn in doc.turns}
    with db:
        for n,turn in enumerate(doc.turns):
            uid=entity(source,adapter,turn['key'])
            edit=(annotations or {}).get(turn['key'],{})
            if edit.get('status')=='withheld' and not edit.get('evidence_note'):
                raise ValueError('withholding requires explicit evidence')
            if edit and edit.get('speaker')!=turn.get('speaker'):
                raise ValueError('speaker annotation mismatch')
            row={**turn,**edit}
            if row['kind'] in {'oral_question','supplementary'} and 'status' not in row:
                row['status']='incomplete' if doc.status!='parsed' else 'link_unreviewed'
            if row.get('target') and str(row['target']) not in keys:
                raise ValueError('unresolved reviewed relation')
            body=row.pop('body')
            def edge(relation,target):
                db.execute('INSERT OR IGNORE INTO edges VALUES(?,?,?,?)',(revision,uid,relation,target))
            if row.get('member') or row.get('speaker'):
                # Local speaker labels stay scoped to the sitting unless an official ID exists.
                actor=identity(source.market,'member',row['member']) if row.get('member') else identity(
                    source.market,row.get('sitting',document),row['speaker'])
                edge('spoken_by',actor)
                row['actor']=actor
            if row.get('target'):
                row['target_id']=entity(source,adapter,row['target'])
                edge(row['relation'],row['target_id'])
            for key in ('sitting','agenda','instrument','consultation','published_event'):
                val=row.get(key) or meta.get(key)
                if val:
                    edge(key,val if key=='published_event' else identity(source.market,key,val))
            stamp=row.get('date') or meta.get('date','')
            _,state=publication(stamp,cutoff)
            if mode=='weekly' and state!='current':
                continue
            topic=row.get('topic') or meta.get('topic','')
            text=' '.join([topic,body])
            sectors=[k for k,pattern in PATTERNS.items() if re.search(pattern,text,re.I)]
            priority=2*bool(PRIORITY.search(topic))+bool(PRIORITY.search(body))
            prior=priority
            if source.market=='kr' and KR_ONLINE_PRIORITY.search(text):
                priority=3
            official=row['kind'] in {'bill','legislation','legislative_record','rules','amendment',
                'consultation','enforcement','ministerial_statement','oral_question','written_question',
                'answer','supplementary','guidance','contribution','testimony','regulator','ministry',
                'witness_reply','holding_reply','correction','oral_answer','statement','statements','news',
                'press','press_release','ministerial_release','regulator_newsroom','newsroom','speech','speeches','debates','committee',
                'questions','legislature','bills','legislature-bills','consultations','instrument','public_broadcaster'}
            topics=classify(text,official_action=official)
            if not topics and 'video games' in sectors:
                if re.search(r'casino|sports betting|lottery|gaming the system|क्यासिनो|सट्टेबाजी|जुवा|बेटिङ',text,re.I):
                    sectors.remove('video games')
            if body.strip() in {'','[OCR unresolved]'}:
                topics=[]
            if topics:
                if 'video games' not in sectors:
                    sectors.append('video games')
                if row['kind'] not in {'research','external_comment'}:
                    priority=3
            if row['kind']=='answer' and row.get('member'):
                row['response_group']=identity(source.market,row['member'],stamp,' '.join(body.split()))
            record={**meta,**row,'entity':uid,'revision':revision,'source':source.id,'market':source.market,
                    'url':source.url,'observed':now,'effective_input_date':stamp,'date_state':state,
                    'precision':'unknown' if state=='undated' else 'timestamp' if len(stamp)>10 else 'day',
                    'document':document,'structural_position':n,'reviewed_relation':bool(edit),
                    'route':ROUTES.get(row['kind'],'political intelligence'),
                    'priority':priority,'previous_priority':prior,'game_topics':topics,
                    'authority':source.institution,'sectors':sectors,'coverage':doc.status,
                    'historical_not_new':mode=='historical','alert':False,'review_required':True}
            db.execute('INSERT OR REPLACE INTO review VALUES(?,?,?,?,?)',
                       (revision,n,uid,mode,json.dumps(record,ensure_ascii=False)))
    return diagnostic(doc.status)


def latest(db,mode):
    """Deduplicate repeated index/detail records. Pending cannot erase a dated answer."""
    result={}
    for r in db.execute('SELECT record FROM review WHERE mode=? ORDER BY rowid',(mode,)):
        x=json.loads(r[0])
        def rank(item):
            return (item.get('status') in {'answered','withdrawn','withheld'},
                    item.get('updated') or item.get('date',''),item.get('coverage')=='parsed',item['observed'])
        if x['entity'] not in result or rank(x)>rank(result[x['entity']]):
            result[x['entity']]=x
    return list(result.values())


def bundles(records):
    # Multiple pages of a consultation or bill remain addressable under one instrument.
    groups={}
    for row in records:
        key=row.get('published_event') or row.get('instrument') or row.get('consultation') or row['entity']
        group=groups.setdefault((row['market'],key),dict(id=key,market=row['market'],segments=[],
            sectors=[],game_topics=[],route=row['route'],historical_not_new=row['historical_not_new'],alert=False))
        group['game_topics']=sorted(set(group['game_topics']).union(row.get('game_topics',[])))
        group['segments'].append(row['entity'])
        group['sectors']=sorted(set(group['sectors']).union(row['sectors']))
    return list(groups.values())


def retrieve(source, getter=polite_fetch):
    """One explicitly selected official endpoint only. The shared getter retries transient errors."""
    root=urlsplit(source.url)
    robots=RobotFileParser()
    try:
        try:
            robots.parse(getter(f'{root.scheme}://{root.netloc}/robots.txt')[1].decode(errors='replace').splitlines())
        except HTTPError as exc:
            if exc.code not in (404,410):
                raise
            robots.parse([])
        if not robots.can_fetch('OnlineSafetyPolicyMonitor',source.url):
            return b'',dict(failure='blocked',detail='robots')
        delay=robots.crawl_delay('OnlineSafetyPolicyMonitor')
        if delay:
            time.sleep(delay)
        final,raw,mime=getter(source.url)
        if not raw:
            return b'',dict(failure='empty_response',detail='zero bytes')
        return raw,dict(final=final,mime=mime)
    except HTTPError as exc:
        status={401:'blocked',403:'blocked',404:'missing',429:'rate_limited'}.get(exc.code,'failed')
        return b'',dict(failure=status,detail=str(exc.code))
    except (OSError,ValueError) as exc:
        return b'',dict(failure='failed',detail=type(exc).__name__)


def main():
    os.umask(0o077)
    parser=argparse.ArgumentParser()
    parser.add_argument('manifest',type=Path)
    parser.add_argument('--mode',choices=['weekly','historical','manual'],required=True)
    parser.add_argument('--cutoff',type=datetime.fromisoformat,required=True)
    parser.add_argument('--fetch-registered',action='store_true')
    args=parser.parse_args()
    root=args.manifest.resolve().parent
    if not root.is_relative_to(Path('out/private').resolve()):
        parser.error('use a manifest under out/private')
    spec=json.loads(args.manifest.read_text())
    db=connect(root/'segments.sqlite')
    known=scoped_plan() if args.fetch_registered else {}
    for entry in spec['inputs']:
        source=Source(**entry['source'])
        if args.mode=='weekly' and source.market not in WEEKLY_OFFICIAL_MARKET_IDS:
            raise ValueError('outside weekly configuration')
        meta=entry['metadata']
        if entry.get('file'):
            path=(root/entry['file']).resolve()
            if not path.is_relative_to(root):
                raise ValueError('fixture outside private input directory')
            raw=path.read_bytes()
        elif meta.get('failure'):
            raw=b''
        elif args.fetch_registered and source.id in known and source==known[source.id] and args.mode!='manual':
            raw,extra=retrieve(source)
            meta={**meta,**extra}
        else:
            raise ValueError('missing cached official source')
        status=ingest(db,source,raw,entry['adapter'],meta,mode=args.mode,cutoff=args.cutoff,
                      members=spec.get('members'),annotations=entry.get('annotations'))
        print(entry.get('file','endpoint'),status)
    leads=list(news_leads(db,spec.get('news',[])))
    for feed in spec.get('news_feeds',[]):
        f=(root/feed['file']).resolve()
        if not f.is_relative_to(root):
            raise ValueError('invalid feed cache')
        leads.extend(feed_leads(db,Source(**feed['source']),f.read_bytes()))
    if 'news' in spec or 'news_feeds' in spec:
        if args.mode=='weekly':
            leads=[l for l in leads if publication(l['reported'],args.cutoff.astimezone(timezone.utc))[1]=='current']
        (root/'news-leads.json').write_text(json.dumps(list({l['document']:l for l in leads}.values()),indent=2))
    records=latest(db,args.mode)
    context={x['entity']:x for x in records}
    if args.mode=='weekly':
        records=[r for r in records if publication(r['effective_input_date'],args.cutoff.astimezone(timezone.utc))[1]=='current']
    # Expand the downstream shortlist to the whole reviewed exchange, in original order.
    focus={r['entity'] for r in records if r['priority']==3}
    relations=[(r['entity'],r['target_id']) for r in records if r.get('target_id')]
    while True:
        before=len(focus)
        for left,right in relations:
            if left in focus or right in focus:
                focus.update((left,right))
        if len(focus)==before:
            break
    games={r['entity'] for r in records if r['game_topics']}
    while True:
        before=len(games)
        for left,right in relations:
            if left in games or right in games:
                games.update((left,right))
        if before==len(games):
            break
    for r in records:
        if r['entity'] in games and not r['game_topics']:
            r['linked_context']=True
            r['priority']=3
            focus.add(r['entity'])
        if r.get('target_id') and r['target_id'] not in context:
            r['prior_context_id']=r['target_id']
    (root/(args.mode+'-games.jsonl')).write_text(''.join(json.dumps(r,ensure_ascii=False)+'\n'
        for r in records if r['entity'] in games))
    (root/(args.mode+'-priority.jsonl')).write_text(''.join(json.dumps(r,ensure_ascii=False)+'\n'
        for r in records if r['entity'] in focus))
    output=root/(args.mode+'-review.jsonl')
    output.write_text(''.join(json.dumps(x,ensure_ascii=False)+'\n' for x in records))
    (root/(args.mode+'-bundles.json')).write_text(json.dumps(bundles(records),indent=2))
    print(len(records),'distinct records for review;',sum(x['priority']==3 for x in records),'priority 3')
    db.close()


if __name__=='__main__':
    main()
