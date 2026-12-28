"""Bounded continuation of reviewed public indexes, with durable per-URL checkpoints."""
from dataclasses import replace
import json
from pathlib import Path
from urllib.parse import urlsplit,parse_qs

from .evidence_sources import Source, identity
from .segments import parse
from .structural_intake import retrieve, canonical


def allowed(seed, url, adapter):
    base, target=urlsplit(seed),urlsplit(url)
    if target.scheme!='https' or target.netloc!=base.netloc or target.fragment:
        return False
    if adapter=='sc_index':
        return (target.path.startswith('/sess127_2027-2028/bills/') and
                target.path.split('/')[-1].isdigit() and target.path.count('/')==3 and not target.query)
    paging={'kokkai':'startRecord','camara':'pagina'}.get(adapter)
    if not paging or target.path!=base.path:
        return False
    old,new=parse_qs(base.query),parse_qs(target.query)
    page=new.pop(paging,[])
    old.pop(paging,None)
    return old==new and len(page)==1 and page[0].isdigit() and int(page[0])>0


def resume(root, entry, limit, fetch=retrieve, preferred=()):
    """Only links emitted by the registered fixture parser may be fetched."""
    source=Source(**entry['source'])
    adapter=entry['adapter']
    permitted={'kokkai':'kokkai.ndl.go.jp','camara':'dadosabertos.camara.leg.br',
               'sc_index':'www.scstatehouse.gov'}
    if urlsplit(source.url).netloc!=permitted[adapter] or not 0<=limit<=10:
        raise ValueError('unsupported host or page budget')
    cache=root/(adapter+'-progress.json')
    history=json.loads(cache.read_text()) if cache.exists() else {}
    initial=parse(source,(root/entry['file']).read_bytes(),adapter,entry['metadata'],{})
    queue=sorted(initial.links,key=lambda x:x.split('/')[-1] not in preferred)
    seen={canonical(source.url)}
    added=[]
    rejected=0
    while queue:
        url=queue.pop(0)
        if not allowed(source.url,url,adapter):
            rejected+=1
            continue
        key=canonical(url)
        if key in seen:
            continue
        seen.add(key)
        child=replace(source,url=url)
        kind='sc' if adapter=='sc_index' else adapter
        # Retry only transient failures on a later, separately budgeted pass.
        cached=history.get(key,{}).get('metadata',{})
        retry=cached.get('failure') in ('failed','empty_response') and cached.get('detail') in (
            '500','502','503','504','TimeoutError','zero bytes')
        if key not in history or (retry and limit):
            if not limit:
                continue
            raw,info=fetch(child)
            limit-=1
            file=identity(key)+'.body'
            if raw:
                (root/file).write_bytes(raw)
            history[key]=dict(file=file if raw else None,source=vars(child),adapter=kind,
                              metadata={**entry['metadata'],**info,'parent_source':source.id})
            tmp=cache.with_suffix('.tmp')
            tmp.write_text(json.dumps(history,indent=2))
            tmp.replace(cache)
        saved=history[key]
        added.append(saved)
        if saved['metadata'].get('failure'):
            if adapter=='sc_index' and saved['metadata']['failure']=='missing':
                continue  # unrelated bills on the same index remain discoverable
            break
        try:
            page=parse(child,(root/saved['file']).read_bytes(),kind,saved['metadata'],{})
        except (KeyError,ValueError,TypeError,IndexError,AttributeError):
            break
        queue.extend(page.links)
    return added,dict(discovered=len(seen)-1,cached=len(added),rejected=rejected,
                      failed=sum('failure' in a['metadata'] for a in added),queued=len(queue)+len(seen)-1-len(added))


if __name__=='__main__':
    import argparse
    import os
    os.umask(0o077)
    parser=argparse.ArgumentParser()
    parser.add_argument('--budget',type=int,default=0)
    args=parser.parse_args()
    root=Path('out/private/p2')
    base=json.loads((root/'manifest.json').read_text())
    pages=[]
    for entry in base['inputs']:
        if entry['adapter'] not in ('kokkai','camara','sc_index'):
            continue
        entries,report=resume(root,entry,args.budget,preferred=('66','203','204'))
        print(entry['adapter'],report)
        pages.append(entry)
        pages.extend(entries)
    (root/'continuation.json').write_text(json.dumps(dict(inputs=pages),indent=2))
