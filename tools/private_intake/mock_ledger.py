"""Offline rehearsal. Atomic decisions only. Never reads the private inbox."""
import hashlib,json,os,sqlite3,stat
from collections import Counter
from pathlib import Path
from dry_week import decide

def secure(path,directory):
    st=path.lstat()
    kind=stat.S_ISDIR if directory else stat.S_ISREG
    if (not kind(st.st_mode) or st.st_uid!=os.getuid()
        or stat.S_IMODE(st.st_mode)!=(0o700 if directory else 0o600)
        or (not directory and st.st_nlink!=1)):
        raise PermissionError('Unsafe mock storage')

class Claims:
    def __init__(self,db):
        self.db=db

    def claim(self,key):
        digest=hashlib.sha256(json.dumps(['mock-v1',*key],separators=(',',':')).encode()).digest()
        return self.db.execute('INSERT INTO mock_claims(token) VALUES(?) ON CONFLICT(token) DO NOTHING',
                               (digest,)).rowcount==1

def batch(folder,events,end):
    folder=Path(folder)
    folder.mkdir(mode=0o700,exist_ok=True)
    secure(folder,True)
    path=folder/'mock-only.sqlite3'
    try:os.close(os.open(path,os.O_CREAT|os.O_EXCL|os.O_WRONLY|os.O_NOFOLLOW,0o600))
    except FileExistsError:pass
    secure(path,False)
    db=sqlite3.connect(path,timeout=10)
    try:
        db.execute('PRAGMA synchronous=FULL')
        with db:
            db.execute('BEGIN IMMEDIATE')
            db.execute("""CREATE TABLE IF NOT EXISTS mock_claims(
                token BLOB PRIMARY KEY CHECK(length(token)=32),
                state TEXT NOT NULL DEFAULT 'mock_only' CHECK(state='mock_only')
            ) WITHOUT ROWID""")
            ledger=Claims(db)
            results=[decide(event,end,ledger) for event in events]
            total=db.execute('SELECT count(*) FROM mock_claims').fetchone()[0]
        return results,total
    finally:db.close()

if __name__=='__main__':
    from week_fixtures import examples,BASE,END
    folder=Path(__file__).resolve().parents[1]/'.synthetic-weekly'
    results,total=batch(folder,({**BASE,**r} for r,_ in examples()),END)
    print(json.dumps(dict(rows=len(results),added=results.count('mock only'),total=total,
                          decisions=Counter(results)),sort_keys=True))
