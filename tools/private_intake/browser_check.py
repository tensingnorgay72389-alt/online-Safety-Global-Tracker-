"""Optional offline desktop/mobile browser checks. Playwright + Chromium required."""
import os,subprocess,time,urllib.request,urllib.parse
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[2]
base='http://127.0.0.1:5191'
opener=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def run(width,height):
    server=subprocess.Popen(['node','tools/private_intake/start.mjs','--fixture'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    try:
        for _ in range(40):
            if server.poll() is not None:raise RuntimeError('Fixture server failed')
            try:
                opener.open(base,timeout=1).close();break
            except Exception:time.sleep(.5)
        else:raise RuntimeError('Fixture server unavailable')
        with sync_playwright() as p:
            args=['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server']
            options={'executable_path':os.environ['CHROMIUM_EXECUTABLE']} if os.environ.get('CHROMIUM_EXECUTABLE') else {}
            browser=p.chromium.launch(headless=True,args=args,**options)
            page=browser.new_page(viewport={'width':width,'height':height})
            errs=[]
            page.on('pageerror',lambda e:errs.append(str(e)))
            for id in ['EU-AIA-2024','BR-ECA-2025','UK-OSA-2023','IN-PROG-RULES-2026']:
                page.goto(base+'/explore/law/'+id,wait_until='domcontentloaded')
                page.get_by_role('heading',name='Key obligations',exact=True).wait_for(timeout=20000)
                assert page.locator('.expandedLaw li').count()==10
                assert page.locator('.expandedLaw').inner_text().find('Risk tiers')>=0
                assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth+3'),(width,id)
            page.goto(base+'/explore/law/KR-GAME-7941-2006',wait_until='domcontentloaded')
            page.get_by_role('heading',name='Key obligations',exact=True).wait_for(timeout=20000)
            assert page.locator('.expandedLaw li').count()==10
            page.locator('.expandedLaw').get_by_text('Future version, effective 21 April 2027',exact=False).wait_for(timeout=10000)
            page.goto(base+'/explore/timeline?market=KR',wait_until='domcontentloaded')
            future=page.locator('article.entry').filter(has_text='Future amended version · not yet operative').first
            future.get_by_text('Future amendment obligations / provisions',exact=False).wait_for(timeout=20000)
            assert future.locator('.inline-obligations li:visible').count()>=8
            assert 'Art.28(1)(7-2)' in future.locator('.inline-obligations').inner_text()
            assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth+3'),(width,'KR future')
            for id,count in [('NP-SOCIAL-2080',9),('TH-DPS-2565',10),('PH-RA-11930',6),('US-COPPA-RULE-2025',8),('CA-C34-2026',8),('AE-CR-106-2026',9),('JP-ACT58-2026',4),('LA-DEC143-2017',6),('MY-GAMING-SUBCODE-2026',9),('ID-REVIEW-GAME-2-2024',9),('MX-IEPS-5772359',6),('BR-DEC-12880-2026',10),('US-CA-SB1119-2026',10),('US-NY-S9051B-2026',5),('US-CA-SB867-2026',3),('MX-EDS-2026',10),('KR-YOUTH-2024',7),('TH-GAMES-HEARING-2568',5),('VN-AI-134-2025',9),('VN-AI-142-2026',9),('VN-DECREE-116-2026',7),('VN-DECREE-174-2026',8),('VN-CYBER-330-2026',6),('VN-CYBER-333-2026',8),('VN-CYBER-116-2025',7),('VN-DECREE-98-2026',5),('VN-DECREE-56-2017',7),('CA-PIPEDA-2000',9),('CA-QC-PRIVATE-1993',9),('CA-C36-2026',9),('CA-OPC-CHILD-CODE-2026',8),('MY-CPC-2026',10),('MY-RMC-2026',10),('MY-CMCF-INFLUENCER-2026',9),('MY-CONTENT-CODE-4-2026',10),('MY-CMCF-OCC-2-2026',8),('PH-HB11566-2026',10),('PH-HB12020-2026',10),('PH-HB11464-2026',10),('PH-HB09964-2026',7),('PH-HB10486-2026',6),('PH-EO131-2026',6),('PH-NPC-AI-2024-04',7),('PH-HB12014-2026',10),('PH-HB12024-2026',7),('PH-HB10362-2026',8),('PH-HB00013-2025',6),('PH-HB00057-2025',6),('PH-HB02738-2025',5),('PH-HB11300-2026',3),('BR-MJSP-1048-2025',7),('BR-MCI-12975-2026',8),('BR-WOMEN-12976-2026',8),('BR-ANPD-SCOPE-2026',7),('BR-ANPD-AGE-2026',6),('BR-ANPD-226-2026',5),('KR-BILL-2221679-2026',4),('KR-BILL-2221711-2026',3),('KR-BILL-2217734-2026',5),('KR-BILL-2224274-2026',2)]:
                page.goto(base+'/explore/law/'+id,wait_until='domcontentloaded')
                page.get_by_role('heading',name='Key obligations',exact=True).wait_for(timeout=20000)
                assert page.locator('.expandedLaw li').count()==count
            for id,count in [('PK-PECA-2016',6),('PK-REVIEW-PECA-II-2025',9),('PK-BLOCKING-SRO1343-2021',9),('SA-CST-DCP-2023',6),('SA-GAMR-GAME-RATING',8)]:
                page.goto(base+'/explore/law/'+id,wait_until='domcontentloaded')
                page.get_by_role('heading',name='Key obligations',exact=True).wait_for(timeout=20000)
                assert page.locator('.expandedLaw li').count()==count
            for id,count in [('TH-PDPA-2562',9),('TH-TECHCRIME-2566',7),('TH-ETC-SOCIAL-ADS-2569',6),('TH-DPE-DRAFT-2569',9),('NP-MASS-13259',8),('NP-NA-JCC7TZJz',8),('NP-PRESS-ACT-2048',4),('NP-PRESS-CODE-2016',8),('NP-PRESS-ORD-2083',8)]:
                page.goto(base+'/explore/law/'+id,wait_until='domcontentloaded')
                page.get_by_role('heading',name='Key obligations',exact=True).wait_for(timeout=20000)
                assert page.locator('.expandedLaw li').count()==count
            for id,count in [('IN-NCPCR-DRAFT-2026',10),('CA-S252-2026',7),('CA-C22-2026',9)]:
                page.goto(base+'/explore/law/'+id,wait_until='domcontentloaded')
                page.get_by_role('heading',name='Key obligations',exact=True).wait_for(timeout=20000)
                assert page.locator('.expandedLaw li').count()==count
                assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth+3'),(width,id)
            for id,count in [('IN-MEITY-ONLINE-SAFETY-2026',9),('IN-MEITY-AI-FRAMEWORK-2026',9),('UK-OSA-UNDER16-DRAFT-2027',8),('UK-OSA-IIA-TRANSPARENCY-DRAFT-2027',4)]:
                page.goto(base+'/explore/law/'+id,wait_until='domcontentloaded')
                page.get_by_role('heading',name='Key obligations',exact=True).wait_for(timeout=10000)
                assert page.locator('.expandedLaw li').count()==count
                assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth+3'),(width,id)
            page.goto(base+'/explore/people/'+urllib.parse.quote('IN~Person~geeta alias chandraprabha'),wait_until='domcontentloaded')
            page.get_by_text('No proposed game-play time ceiling',exact=False).filter(visible=True).first.wait_for(timeout=10000)
            page.goto(base+'/explore/people/'+urllib.parse.quote('IN~Person~rajathi'),wait_until='domcontentloaded')
            page.get_by_text('Thakur confirmed multiple stakeholder rounds',exact=False).filter(visible=True).first.wait_for(timeout=20000)
            page.goto(base+'/explore/consultations?market=IN&open=1',wait_until='domcontentloaded')
            page.get_by_role('link',name='Instrument · NCPCR draft child-safe social media and gaming guidelines (2026)',exact=True).first.wait_for(timeout=10000)
            for id,count in [('TH-FILM-VIDEO-2551',9),('TH-VIDEO-SHOP-2568',10),('TH-VIDEO-FEES-2568',6),('TH-VIDEO-DISTRIBUTION-2568',5),('TH-PDPC-AI-GUIDELINES-2569',10)]:
                page.goto(base+'/explore/law/'+id,wait_until='domcontentloaded')
                page.get_by_role('heading',name='Key obligations',exact=True).wait_for(timeout=20000)
                assert page.locator('.expandedLaw li').count()==count
                assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth+3'),(width,id)
            page.goto(base+'/explore/people/'+urllib.parse.quote('TH~Person~ภูริวรรธก์ ใจสําราญ'),wait_until='domcontentloaded')
            page.get_by_text('2–6% digital equalisation levy',exact=False).filter(visible=True).first.wait_for(timeout=20000)
            page.goto(base+'/explore/people/'+urllib.parse.quote('TH~Person~บุญญาภา นาชัยเวียง ปุณณนิฏฐา'),wait_until='domcontentloaded')
            page.get_by_text('HERO OBEC Care',exact=False).filter(visible=True).first.wait_for(timeout=20000)
            page.goto(base+'/explore/people/'+urllib.parse.quote('TH~Person~จุฑารัตน์ นิลเปรม'),wait_until='domcontentloaded')
            page.get_by_text('no direct common factual-information',exact=False).filter(visible=True).first.wait_for(timeout=20000)
            for id in ['MY-CPC-2026','MY-RMC-2026']:
                page.goto(base+'/explore/law/'+id,wait_until='domcontentloaded')
                page.get_by_role('heading',name='Key obligations',exact=True).wait_for(timeout=20000)
                assert page.locator('.expandedLaw li').count()==10
                assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth+3'),(width,id)
            page.goto(base+'/explore/people/'+urllib.parse.quote('PH~Person~vicente sotto iii'),wait_until='domcontentloaded')
            page.get_by_text('Legislative reply · not a government response',exact=False).filter(visible=True).first.wait_for(timeout=20000)
            page.goto(base+'/explore/people/'+urllib.parse.quote('MY~Person~lee chuan how'),wait_until='domcontentloaded')
            page.get_by_text('no special gaming licensing',exact=False).filter(visible=True).first.wait_for(timeout=20000)
            page.goto(base+'/explore/consultations?market=TH&open=1',wait_until='domcontentloaded')
            page.get_by_role('heading',name='Technology-crime framework statutory evaluation').first.wait_for(timeout=10000)
            for id,count in [('KR-PIPA-2011',10),('KR-ECOMMERCE-21312-2026',7),('KR-PIPC-DARK-PATTERNS-2026',5),('KR-PIPC-CHILD-PLAN-2026',7),('KR-KFTC-GAME-TERMS-2024',2)]:
                page.goto(base+'/explore/law/'+id,wait_until='domcontentloaded')
                page.get_by_role('heading',name='Key obligations',exact=True).wait_for(timeout=20000)
                assert page.locator('.expandedLaw li').count()==count
                assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth+3'),(width,id)
            page.goto(base+'/explore/consultations?market=KR&open=1',wait_until='domcontentloaded')
            page.get_by_role('heading',name='Privacy dark-pattern casebook · consultation open').first.wait_for(timeout=10000)
            page.goto(base+'/explore/markets/KR',wait_until='domcontentloaded')
            page.get_by_role('link',name='Bill 2224274 · fast-track illegal narcotics-related online content',exact=True).first.wait_for(timeout=10000)
            page.goto(base+'/explore/people/'+urllib.parse.quote('KR~Person~김상훈'),wait_until='domcontentloaded')
            page.get_by_text('Kim proposed faster administrative review',exact=False).filter(visible=True).first.wait_for(timeout=20000)
            for actor in ['IN~Person~avimanyu sethi','IN~Person~s jothimani']:
                page.goto(base+'/explore/people/'+urllib.parse.quote(actor),wait_until='domcontentloaded')
                page.get_by_text('Cited 2025 AI Governance Guidelines',exact=False).filter(visible=True).first.wait_for(timeout=20000)
            page.goto(base+'/explore/markets/BR',wait_until='domcontentloaded')
            page.get_by_role('link',name='ANPD · final age assurance mechanisms guide',exact=True).first.wait_for(timeout=10000)
            page.goto(base+'/explore/people/'+urllib.parse.quote('BR~Person~esperidião amin'),wait_until='domcontentloaded')
            page.get_by_text('Amin sponsored PDL 470',exact=False).filter(visible=True).first.wait_for(timeout=10000)
            page.goto(base+'/explore/markets/VN',wait_until='domcontentloaded')
            page.get_by_label('Search history').fill('Decree 174/2026')
            page.get_by_role('heading',name='Decree 174/2026/NĐ-CP · social media and online game sanctions',exact=True).first.wait_for(timeout=10000)
            page.goto(base+'/explore/markets/US-CA',wait_until='domcontentloaded')
            page.get_by_role('heading',name='California Adam’s Law · SB1119, Chapter 190 of 2026').first.wait_for(timeout=10000)
            page.goto(base+'/explore/coverage',wait_until='domcontentloaded')
            page.get_by_role('heading',name='Coverage is not certification').wait_for(timeout=10000)
            page.get_by_role('heading',name='Independent known-positive checks').wait_for(timeout=10000)
            page.get_by_text('79 independently sourced examples',exact=False).wait_for(timeout=10000)
            page.get_by_role('heading',name='Actual public-source retrieval tests').wait_for(timeout=10000)
            page.get_by_text('38 returned source material',exact=False).wait_for(timeout=10000)
            page.locator('summary').filter(has_text='107/107 listed plenary verbatim PDFs').wait_for(timeout=10000)
            page.locator('summary').filter(has_text='126,365 ordered speaker turns').wait_for(timeout=10000)
            page.goto(base+'/explore/people/'+urllib.parse.quote('SG~Person~gerald giam yean song'),wait_until='domcontentloaded')
            page.get_by_text('Koh referred design-specific regulation',exact=False).filter(visible=True).first.wait_for(timeout=10000)
            page.goto(base+'/explore/people/'+urllib.parse.quote('EU~Person~catherine griset'),wait_until='domcontentloaded')
            page.get_by_text('No blanket virtual-currency ban was announced',exact=False).filter(visible=True).first.wait_for(timeout=10000)
            assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth+3')
            page.goto(base+'/explore/markets/NP',wait_until='domcontentloaded')
            page.get_by_role('heading',name='Nepal',exact=True).wait_for(timeout=10000)
            page.goto(base+'/explore/people/'+urllib.parse.quote('NP~Person~ghanashyam rijal'),wait_until='domcontentloaded')
            page.get_by_text('Collective response, not separately promised amendments',exact=False).filter(visible=True).first.wait_for(timeout=10000)
            page.get_by_text('Debate contributions · collective reply where verified',exact=True).first.wait_for(timeout=10000)
            page.goto(base+'/explore/consultations?market=NP&open=1',wait_until='domcontentloaded')
            page.get_by_role('heading',name='Draft bill to amend and consolidate mass communication law',exact=True).first.wait_for(timeout=10000)
            page.locator('article.entry').filter(has=page.get_by_role('heading',name='Draft bill to amend and consolidate mass communication law',exact=True)).get_by_text('reported deadline, issuer notice unavailable',exact=False).first.wait_for(timeout=10000)
            page.goto(base+'/explore/people/'+urllib.parse.quote('GB~Person~dr scott arthur'),wait_until='domcontentloaded')
            page.get_by_text('Ian Murray said parents should retain',exact=False).filter(visible=True).first.wait_for(timeout=10000)
            page.goto(base+'/explore/people/'+urllib.parse.quote('SG~Person~gabriel lam'),wait_until='domcontentloaded')
            page.get_by_text('MDDI said age-assurance methods',exact=False).filter(visible=True).first.wait_for(timeout=10000)
            page.get_by_text('MDDI cited designated app-store age assurance',exact=False).filter(visible=True).first.wait_for(timeout=10000)
            page.goto(base+'/explore/people/'+urllib.parse.quote('JP~Person~八幡 愛'),wait_until='domcontentloaded')
            page.get_by_text('The Cabinet said existing laws may apply',exact=False).filter(visible=True).first.wait_for(timeout=10000)
            for person in ['IN~Person~rao rajendra singh','IN~Person~putta mahesh kumar']:
                page.goto(base+'/explore/people/'+urllib.parse.quote(person),wait_until='domcontentloaded')
                page.get_by_text('Murugan described prohibitions' if 'singh' in person else 'Thakur cited intermediary duties',exact=False).filter(visible=True).first.wait_for(timeout=10000)
            page.goto(base+'/explore/people/'+urllib.parse.quote('CA~Person~rachael thomas'),wait_until='domcontentloaded')
            page.get_by_text('Miller said a regulator should formulate',exact=False).filter(visible=True).first.wait_for(timeout=10000)
            page.goto(base+'/explore/consultations?market=CA&open=1',wait_until='domcontentloaded')
            page.get_by_role('heading',name='Children’s Privacy Code · feedback on published guidance').first.wait_for(timeout=10000)
            for id,count in [('JP-AI-ACT53-2025',6),('JP-PREMIUMS-ACT134-1962',7),('JP-EGOV-141000252',6)]:
                page.goto(base+'/explore/law/'+id,wait_until='domcontentloaded')
                page.get_by_role('heading',name='Key obligations',exact=True).wait_for(timeout=10000)
                assert page.locator('.expandedLaw li').count()==count
                assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth+3'),(width,id)
            page.goto(base+'/explore/markets/JP',wait_until='domcontentloaded')
            page.get_by_role('heading',name='Japan',exact=True).wait_for(timeout=10000)
            page.get_by_role('link',name='AI Research, Development and Utilization Promotion Act · Act 53 of 2025',exact=True).first.wait_for(timeout=10000)
            page.goto(base+'/explore/consultations?market=JP&open=1',wait_until='domcontentloaded')
            page.get_by_text('Intellectual Property Promotion Plan 2027 · consultation opens',exact=True).first.wait_for(timeout=10000)
            page.goto(base+'/explore/people/'+urllib.parse.quote('JP~Person~宮崎勝'),wait_until='domcontentloaded')
            page.get_by_text('MIC confirmed Article 28',exact=False).filter(visible=True).first.wait_for(timeout=10000)
            for id,count in [('PK-SOCIAL-AGE-RESTRICTED-BILL-2025',8),('US-S2714-2025',9),('US-S3062-2025',9),('US-HR6265-2025',7),('US-HR6489-2025',9),('UK-OSA-CHATBOT-CP1706-2026',10)]:
                page.goto(base+'/explore/law/'+id,wait_until='domcontentloaded')
                page.get_by_role('heading',name='Key obligations',exact=True).wait_for(timeout=15000)
                assert page.locator('.expandedLaw li').count()==count
                assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth+3'),(width,id)
            page.goto(base+'/explore/law/US-HR6265-2025',wait_until='domcontentloaded')
            page.get_by_role('heading',name='Related legislative lineage · not duplicate operative duties',exact=True).wait_for(timeout=10000)
            page.get_by_role('link',name='KIDS Act (H.R. 7757)',exact=True).first.wait_for(timeout=10000)
            page.goto(base+'/explore/people/'+urllib.parse.quote('GB~Person~vicky foxcroft'),wait_until='domcontentloaded')
            page.get_by_role('heading',name='Reviewed positions by topic',exact=True).wait_for(timeout=10000)
            page.get_by_text('Multiplayer matchmaking would not be banned.',exact=False).filter(visible=True).first.wait_for(timeout=10000)
            page.goto(base+'/explore/enforcement?market=US-NY&q=Valve',wait_until='domcontentloaded')
            page.get_by_role('heading',name='Valve · New York Attorney General loot-box complaint',exact=True).first.wait_for(timeout=10000)
            page.get_by_text('the complaint is a party’s allegation',exact=False).filter(visible=True).first.wait_for(timeout=10000)
            page.goto(base+'/explore/inbox',wait_until='domcontentloaded')
            page.get_by_role('heading',name='Submit a source or short update').wait_for(timeout=10000)
            page.get_by_label('Public source URL').fill('https://example.org/fixture')
            page.get_by_label('Market',exact=True).select_option('NZ')
            page.get_by_role('button',name='Save to private inbox').click()
            page.get_by_text('Source · retrieved',exact=True).wait_for(timeout=20000)
            page.get_by_label('Stakeholder commentary (up to 50 words)').fill('Reviewed fixture comment only.')
            page.get_by_label('I checked the primary source',exact=False).check()
            page.get_by_role('button',name='Approve locally').click()
            page.get_by_role('button',name='Export staged JSON').wait_for(timeout=10000)
            print(width,'law summaries, coverage, market, political pair and intake approved; JS errors:',errs,flush=True)
            assert not errs
            browser.close()
    finally:
        server.terminate()
        server.wait(timeout=10)
if __name__=='__main__':
    for width,height in [(1440,900),(390,844)]:run(width,height)
