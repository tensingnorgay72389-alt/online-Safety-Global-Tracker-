"""Offline UI fixture for agent-related evidence gates; no provider calls."""
import os,subprocess,time,urllib.request,json
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[2]
base='http://127.0.0.1:5191'
def run():
    server=subprocess.Popen(['node','tools/private_intake/start.mjs','--fixture'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    try:
        opener=urllib.request.build_opener(urllib.request.ProxyHandler({}))
        for _ in range(40):
            if server.poll() is not None:raise RuntimeError('Fixture server failed')
            try:opener.open(base,timeout=1).close();break
            except Exception:time.sleep(.5)
        else:raise RuntimeError('Fixture server unavailable')
        with sync_playwright() as p:
            options={'executable_path':os.environ['CHROMIUM_EXECUTABLE']} if os.environ.get('CHROMIUM_EXECUTABLE') else {}
            browser=p.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server'],**options)
            for width in (1440,390):
                page=browser.new_page(viewport={'width':width,'height':900});errors=[]
                page.on('pageerror',lambda e:errors.append(str(e)))
                page.goto(base+'/explore/inbox',wait_until='domcontentloaded')
                signal={'url':f'https://example.org/fixture-{width}', 'citationLocator':'Fixture passage 1','responseURL':f'https://example.org/reply-{width}','responseLocator':'Fixture passage 2','actorName':f'Fixture Member {width}','actorRole':'Politician','fields':{'market':'NZ','title':f'Fixture parliamentary safety question {width}','issuer':'Fixture body','date':'2025-05-12','stage':'Parliamentary question','lens':'Online safety','sector':'Video games','issue':'Loot boxes','stakeholderSummary':'Fixture question.','governmentResponse':'Fixture response.'}}
                page.get_by_label('Signal batch JSON').fill(json.dumps({'schema':'policy-signal-batch-v1','producer':'Hermes','signals':[signal]}))
                page.get_by_role('button',name='Import proposals').click()
                page.get_by_role('button',name='Open candidate').click(timeout=15000)
                page.get_by_text('Attach or retry a public source',exact=True).click()
                page.get_by_role('button',name='Retrieve evidence',exact=True).click()
                page.get_by_text('Source · retrieved',exact=True).wait_for(timeout=15000)
                page.get_by_label('I checked the primary source',exact=False).check()
                assert page.get_by_role('button',name='Approve locally').is_disabled()
                page.get_by_role('button',name='Retrieve government response evidence').click()
                page.get_by_text('Government response evidence · retrieved',exact=True).wait_for(timeout=15000)
                page.get_by_label('I checked the primary source',exact=False).check()
                page.get_by_label('I checked the separate linked government response',exact=False).check()
                page.get_by_role('button',name='Approve locally').click()
                page.get_by_role('button',name='Export staged JSON').wait_for(timeout=15000)
                assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth+3')
                assert not errors,errors
                page.close()
                print(width,'related evidence and approval gate passed',flush=True)
            browser.close()
    finally:
        server.terminate();server.wait(timeout=10)
if __name__=='__main__':run()
