import pytest
from ts_monitor.us_crpt import rows, SEED
from ts_monitor.id_bpsdm import parse as bpsdm, SEEDS as id_seeds
from ts_monitor.us_judiciary import parse as judiciary, SEEDS as us_seeds

def test_govinfo_report_ingest_date_is_not_issue():
    pkg="CRPT-119srpt176"
    root="https://www.govinfo.gov"
    link=root+"/metadata/pkg/"+pkg+"/mods.xml"
    raw=f'<rss><channel><item><guid>{pkg}</guid><pubDate>Tue, 22 Dec 2026 16:12:04 +0000</pubDate><description>&lt;a href="{link}"&gt;MODS&lt;/a&gt;</description></item></channel></rss>'.encode()
    feed=rows(SEED,raw,"2026-12-21","2026-12-28")
    assert feed[0][0]=="metadata" and "ingest" in feed[0][2]
    assert feed[1][1]==link and feed[1][3]=="2026-12-22"
    html=root+"/content/pkg/"+pkg+"/html/"+pkg+".htm"
    mods=f'<mods xmlns="http://www.loc.gov/mods/v3"><recordInfo><recordIdentifier>{pkg}</recordIdentifier></recordInfo><titleInfo><title>Example report</title></titleInfo><originInfo><dateIssued>2026-12-03</dateIssued></originInfo><location><url displayLabel="HTML rendition">{html}</url></location></mods>'.encode()
    result=rows(link,mods)
    assert result[1]==("doc",html,"Example report","2026-12-03","")
    body=rows(html,b'<pre>U.S. Government Publishing Office '+b'content '*50+b'</pre>',listing_title=result[1][2],listing_published=result[1][3])
    assert body[0][3]=="2026-12-03"
    with pytest.raises(ValueError):rows(link,mods.replace(pkg.encode(),b'CRPT-119srpt1'))
    with pytest.raises(ValueError):rows(html,b'<html>not full body</html>',listing_title="Example",listing_published="2026-12-03")

def test_bpsdm_dated_cards_and_dateline():
    url=id_seeds[0]
    d=b'<div><span class="date">24 Desember 2026</span><h2><a title="Berita: Test article" href="./berita-test-5-309">Test...</a></h2></div><a href="./?mod=berita&amp;cid=5&amp;page=2">Next</a>'
    r=bpsdm(url,d,since="2026-12-21")
    assert r[0][2:4]==("Test article","2026-12-24") and r[1][0]=="page"
    body=b'<div class="site-cover"><div class="post-entry"><h1>Test article</h1></div></div><div class="post-content-body"><p>Medan, 23 Desember 2026 - '+b'body '*60+b'</p></div>'
    assert bpsdm(r[0][1],body,"2026-12-24")[0][3]=="2026-12-24"
    with pytest.raises(ValueError):bpsdm(r[0][1],body,"2026-12-22")
    with pytest.raises(ValueError):bpsdm(url,b'<html>no article</html>')

def test_judiciary_archives_separate_and_gap():
    r=judiciary(us_seeds[1],b'<div class="ArticleBlock"><p class="Heading--time">12.15.2026</p><a class="ArticleBlockLink" href="/press/dem/releases/test">Example</a></div>',since="2026-12-21")
    assert r[0][3]=="2026-12-15" and r[1][0]=="scope_gap"
    body=b'<h1 class="Heading--h1">Example</h1><time class="Heading--time" datetime="December 15, 2026">12.15.2026</time><div class="PageContent"><div class="js-press-release">'+b'body '*50+b'</div></div>'
    assert judiciary(r[0][1],body,listing_published="2026-12-15")[0][0]=="body"
    with pytest.raises(ValueError):judiciary(r[0][1],body,listing_published="2026-12-16")

def test_id_education_original_article_date_and_cards():
    from ts_monitor.id_education import parse, SEED, BASE
    listing=b'<div><span>29 Desember 2026</span><a href="/read/berita/sample"><h3>Sample</h3></a></div><a href="/publikasi/berita?page=2">Next</a>'
    result=parse(SEED,listing,since="2026-12-21")
    assert result==[("doc", BASE+"/read/berita/sample","Sample","2026-12-29",""),("page",SEED+"?page=2","","","")]
    assert len(parse(SEED,listing,since="2026-12-30"))==1
    body=b'<div><h1>Sample</h1><div>Admin User | 29 Desember 2026 Pukul 15:45</div></div><div class="text-brand-black leading-relaxed"><p>'+b'body '*50+b'</p></div>'
    assert parse(result[0][1],body,"2026-12-29")[0][3]=="2026-12-29"
    with pytest.raises(ValueError):parse(result[0][1],body,"2026-12-28")
    with pytest.raises(ValueError):parse(SEED,b'<html>shell with unrelated date 29 Desember 2026</html>')

def test_pakistan_ministry_and_child_rights_sources():
    from ts_monitor.pk_child_sources import parse, MOITT, NCRC
    detail="https://moitt.gov.pk/NewsDetail/YWJj"
    listing=b'<div class="row"><span class="date-badge-news-details">December 17, 2026</span><p class="news-para-heading">Sample</p><div><a href="/NewsDetail/YWJj">Read More</a></div></div>'
    assert parse(MOITT,MOITT,listing,since="2026-12-01")==[("doc",detail,"Sample","2026-12-17","")]
    assert parse(MOITT,MOITT,listing,since="2026-12-21")[0][0]=="scope_gap"
    body=b'<span class="date-badge-news-details">December 17, 2026</span><div><p class="news-para-heading">Sample</p><p class="news-para-details">'+b'body '*60+b'</p></div>'
    assert parse(MOITT,detail,body,"2026-12-17")[0][3]=="2026-12-17"
    with pytest.raises(ValueError):parse(MOITT,detail,body,"2026-12-16")
    feed=b'<rss><channel><lastBuildDate>Tue, 29 Dec 2026 12:00:00 +0000</lastBuildDate><item><link>https://ncrc.gov.pk/sample/</link><title>Sample</title><pubDate>Thu, 17 Dec 2026 01:00:00 +0000</pubDate></item></channel></rss>'
    assert parse(NCRC,NCRC,feed,since="2026-12-01")==[("doc","https://ncrc.gov.pk/sample/","Sample","2026-12-17","")]
    assert parse(NCRC,NCRC,feed,since="2026-12-21")[0][0]=="scope_gap"
    detail_body=b'<main class="site-main post"><h1 class="entry-title">Sample</h1><div class="page-content"><p>'+b'body '*50+b'</p></div></main>'
    assert parse(NCRC,"https://ncrc.gov.pk/sample/",detail_body,"2026-12-17")[0][3]=="2026-12-17"
    with pytest.raises(ValueError):parse(NCRC,"https://ncrc.gov.pk/sample/",detail_body)

def test_ph_cwc_publication_date_vs_event_date():
    from ts_monitor.ph_cwc import parse, SEED, BASE
    u=BASE+"/sample/11174/"
    listing=b'<article class="post"><h2 class="entry-title"><a href="/sample/11174/">Sample</a></h2><time class="entry-date published" datetime="2026-12-04T11:41:33+08:00">December 4, 2026</time></article><a href="/category/news/page/2/">Older posts</a>'
    assert parse(SEED,listing,since="2026-12-01")==[("doc",u,"Sample","2026-12-04",""),("page",SEED+"page/2/","","","")]
    assert parse(SEED,listing,since="2026-12-21")[0][0]=="scope_gap"
    body=b'<article class="post"><div class="entry-content"><div class="entry-meta"><time class="entry-date published" datetime="2026-12-04T11:41:33+08:00">December 4</time></div><h2 class="wp-block-heading">Sample</h2><p>Event September 17 and 18 2026 '+b'body '*50+b'</p></div></article>'
    assert parse(u,body,"Sample","2026-12-04")[0][3]=="2026-12-04"
    with pytest.raises(ValueError):parse(u,body,"Sample","2026-09-18")

def test_federal_register_issue_date_and_full_granule_split():
    from ts_monitor.us_fr_issues import rows, SEED, issue_url
    pkg="FR-2026-12-28"; original=issue_url(pkg)
    raw=f'<rss><channel><item><guid>{pkg}</guid><link>https://www.govinfo.gov/app/details/{pkg}</link><pubDate>Tue, 29 Dec 2026 06:10:00 +0000</pubDate><description>&lt;a href="{original}"&gt;XML&lt;/a&gt;</description></item></channel></rss>'.encode()
    feed=rows(SEED,raw,"2026-12-21","2026-12-28")
    assert feed[0][3]=="2026-12-28" and feed[1][1]==original
    doc=lambda kind,num: f'<{kind}><PREAMB><AGENCY>TEST</AGENCY><SUBJECT>Example {kind}</SUBJECT></PREAMB><SUPLINF><P>{"body "*40}</P></SUPLINF><FRDOC>[FR Doc. {num} Filed 12-22-26; 8:45 am]</FRDOC></{kind}>'
    issue=('<FEDREG><DATE>Monday, December 28, 2026</DATE><RULES>'+doc('RULE','2026-01234')+'</RULES><NEWPART>'+doc('PRORULE','2026-01235')+'</NEWPART></FEDREG>').encode()
    rr=rows(original,issue,listing_published="2026-12-28")
    assert len(rr)==2 and all(x[0]=="body" and x[3]=="2026-12-28" for x in rr)
    assert rr[0][1]=="https://www.govinfo.gov/content/pkg/FR-2026-12-28/html/2026-01234.htm"
    assert rr[1][2].startswith("Proposed rule:")
    with pytest.raises(ValueError):rows(original,issue.replace(b"December 28",b"December 27"))
    with pytest.raises(ValueError):rows(original,issue,listing_published="2026-12-29")
    with pytest.raises(ValueError):rows(original,b'<FEDREG><DATE>Monday, December 28, 2026</DATE></FEDREG>')

def test_ahrc_president_archive_and_body_date():
    from ts_monitor.au_ahrc import parse, SEED as seed, PAGE_PARAM, BASE
    u=BASE+"/about-us/media-centre/articles/president-hugh-de-kretser/example"
    listing=f'<main><div><h3><a href="{u}">Example</a></h3><div>17 September 2026</div></div><a href="{seed}?{PAGE_PARAM}=2">2</a></main>'.encode()
    out=parse(seed,listing,since="2026-09-01")
    assert [x[0] for x in out]==["metadata","doc","page"]
    assert out[1][3]=="2026-09-17"
    data=b'<main><div><h1>Example</h1><span>17 September 2026</span></div><section id="readspeaker-content"><p>'+b'body '*50+b'</p></section></main>'
    r=parse(u,data,listing_published="2026-09-17")
    assert "Australian Human Rights Commission 2026" in r[0][4] and r[0][3]=="2026-09-17"
    with pytest.raises(ValueError):parse(u,data,listing_published="2026-09-18")
    data2=b'<main><div><h1>Example</h1></div><section id="readspeaker-content"><p>Publish date : 17 September 2026</p><p>'+b'body '*50+b'</p></section></main>'
    assert parse(u,data2,listing_published="2026-09-17")[0][3]=="2026-09-17"
    with pytest.raises(ValueError):parse(u,data2.replace(b"Publish date",b"Unrelated date"))

def test_cellar_oj_verbatim_uses_publication_date_and_checks_sitting():
    import json
    from ts_monitor.eu_cellar import query,parse, label, SEED, windows
    s,u='2026-12-15','2026-12-18'; q=query(s,u)
    uuid='3cd05f75-f9bd-11f1-b38b-01aa75ed71a1'; work=f'http://publications.europa.eu/resource/cellar/{uuid}'
    binding=lambda c, title, w:{k:{'value':v} for k,v in {'work':w,'celex':c,'date':'2025-12-15','pub':'2026-12-17','title':title}.items()}
    root={'head':{'vars':['work','celex','date','pub','title']},'results':{'bindings':[binding('C/2026/06574','Verbatim report of proceedings of 15 December 2025',work)]}}
    raw=json.dumps(root).encode();r=parse(q,raw,s,u)
    assert windows(SEED,s,u)==[q] and r[1][:4]==('doc',work.replace('http:','https:')+'?language=en',label('C/2026/06574','2025-12-15','2026-12-17'),'2026-12-17')
    x=b'<p class="oj-hd-date">17.12.2026</p><p class="oj-hd-lg">EN</p><div class="eli-container"><div class="eli-main-title"><p class="oj-doc-ti">15 December 2025<br/>VERBATIM REPORT OF PROCEEDINGS OF 15 DECEMBER 2025</p><p class="oj-no-doc-c">(C/2026/6574)</p></div><p class="oj-ti-grseq-1">Verbatim report of proceedings of 15 December 2025</p><p class="oj-ti-grseq-1" id="d1">1. Test debate</p><p class="oj-normal"><span class="oj-bold">Example Person.</span> '+ '– '.encode()+b' '+b'Actual remarks '*20+b'</p></div>'
    body=parse(work+'.0006.03/DOC_1',x,s,u,r[1][2],r[1][3])[0]
    assert body[3]=='2026-12-17' and 'Sitting date 2025-12-15' in body[4]
    with pytest.raises(ValueError):parse(work+'.0006.03/DOC_1',x,s,u,r[1][2],'2026-12-16')
    with pytest.raises(ValueError):parse(work+'.0006.03/DOC_1',x.replace(b'VERBATIM REPORT',b'MINUTES'),s,u,r[1][2],r[1][3])
    root['results']['bindings'].append(binding('C/2026/06578','Minutes of the sitting of 15 December 2025',work.replace(uuid,'4e9b6e7e-e93a-11f1-b745-01aa75ed71a1')))
    mixed=parse(q,json.dumps(root).encode(),s,u)
    assert [x[0] for x in mixed]==['metadata','doc','metadata','scope_gap']
