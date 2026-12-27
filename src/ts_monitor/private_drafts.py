"""Import the loopback inbox export into local Phase 2 review. No transport or publication."""
import json
import os
from datetime import date
from pathlib import Path
from urllib.parse import urlsplit

from .structural_intake import manual,connect,canonical
from .evidence_sources import identity


def load_drafts(db, payload):
    if payload.get('schema')!='manual-1' or not isinstance(payload.get('entries'),list):
        raise ValueError('unknown draft format')
    valid=[]
    for row in payload['entries']:
        if not isinstance(row,dict) or not all(isinstance(row.get(k,''),str) for k in
                ('market','url','title','note','date','topic','instrument','sectors')):
            raise ValueError('invalid fields')
        market=row.get('market','').lower().strip() or 'unassigned'
        url=row.get('url','').strip()
        if url:
            host=urlsplit(canonical(url)).hostname
            if '.' not in host or host.endswith(('.local','.localhost','.internal')) or host.replace('.','').isdigit():
                raise ValueError('public URL required')
        if row.get('date'):
            date.fromisoformat(row['date'])
        if not (url or row.get('note','').strip()):
            raise ValueError('URL or update required')
        note=' '.join(row.get(k,'') for k in ['title','note','topic','sectors'] if row.get(k)).strip()
        valid.append((market,url,note,row))
    db.execute('CREATE TABLE IF NOT EXISTS draft_context(id PRIMARY KEY,document,metadata,review)')
    for market,url,note,row in valid:
        doc=manual(db,market,url,note)
        # Retain reviewer-supplied fields privately. Never trust a client verification flag.
        uid=identity(doc,' '.join(note.split()),row.get('date',''),row.get('instrument',''))
        with db:
            db.execute('INSERT OR REPLACE INTO draft_context VALUES(?,?,?,?)',
                       (uid,doc,json.dumps(row),'primary review required'))
    return len(valid)


if __name__=='__main__':
    import argparse
    os.umask(0o077)
    parser=argparse.ArgumentParser()
    parser.add_argument('export',type=Path)
    path=parser.parse_args().export.resolve()
    if not path.is_relative_to(Path('out/private').resolve()) or path.suffix!='.json':
        parser.error('expected a private JSON export')
    db=connect(Path('out/private/manual/segments.sqlite'))
    print(load_drafts(db,json.loads(path.read_text())),'drafts processed')
    print(db.execute('SELECT count(*) FROM draft_context').fetchone()[0],'distinct drafts')
    db.close()
