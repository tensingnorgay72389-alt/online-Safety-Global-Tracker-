"""Offline game-policy acceptance set, including adult consumer and non-policy controls."""
from datetime import datetime, timezone
from dataclasses import asdict
from urllib.error import HTTPError
import json

import pytest

from ts_monitor import game_policy as games, structural_intake as intake, official_records
from ts_monitor.evidence_sources import Source
from ts_monitor.intake_pages import resume, allowed
from ts_monitor.weekly_markets import WEEKLY_OFFICIAL_MARKET_IDS

NOW=datetime(2026,12,28,1,tzinfo=timezone.utc)
SOURCE=Source('gb','press','Department','https://example.org/release')
POSITIVE=[
    ('Consultation on odds disclosure for paid loot boxes','probability disclosure'),
    ('Regulator considers video game virtual currency bundles and refunds','refunds'),
    ('Minister asks for disclosure of in-game prices to adult consumers','pricing and transparency'),
    ('In-game microtransactions require parental consent and spending limits','parental approval'),
    ('Consumer authority investigates battle pass subscriptions','battle passes'),
    ('New video game classification rules for simulated gambling','simulated gambling'),
    ('Regulator investigates skin betting and cash-out','skins and cash out'),
    ('Ministry requires video game licensing and distribution permits','licensing'),
    ('Bill for minors’ video game curfews and account limits','playtime and curfews'),
    ('Online games face rules on dark patterns and advertising to children','manipulative design'),
    ('Video games: regulator investigates voice chat moderation','communications and moderation'),
    ('Government grants for game development studios','industry and development'),
    ('Minister announces esports training subsidy','esports'),
    ('Lei sobre caixas de recompensa em jogos eletrônicos','paid random rewards'),
    ('Regulador fiscaliza microtransações em jogos eletrônicos com caixas-surpresa','microtransactions and monetisation'),
    ('Le gouvernement interdit les coffres à butin','paid random rewards'),
    ('Gesetz zu Beutekisten','paid random rewards'),
    ('ゲームのガチャ確率表示義務','probability disclosure'),
    ('게임 확률형 아이템 정보 공개','probability disclosure'),
    ('网络游戏抽卡和盲盒概率监管规定','paid random rewards'),
    ('未成年人游戏内购监管','microtransactions and monetisation'),
]
NEGATIVE=['Football game results released by minister','Gambling regulator reviews casinos and roulette',
          'Gaming the system: a parliamentary investigation','Casino gaming industry licensing',
          'Sports betting odds regulation','Lottery results and winning numbers',
          'Virtual currency banking regulations','Blind boxes for toys','玩具盲盒监管规定',
          '確率と数学の教育政策','Consumer rights in airline refunds','Game: Gun Sports',
          'Esports tournament results','The committee reviews gamebird shooting licences',
          'Rules on cash-out mortgages','Gaming machine permits for casinos',
          'Commission on horse racing and football betting','Free online poker games at the casino',
          'Video game final score','Mobile subscription pricing policy']


@pytest.mark.parametrize('sentence,expected',POSITIVE)
def test_topic(sentence,expected):
    assert expected in games.classify(sentence)


@pytest.mark.parametrize('sentence',NEGATIVE)
def test_noise(sentence):
    assert games.classify(sentence,official_action=True)==[]


@pytest.mark.parametrize('kind',['speech','ministerial_statement','press','newsroom','committee',
                                  'questions','answer','consultation','bills','regulator','enforcement'])
def test_game_priority_independent_of_title(tmp_path,kind):
    db=intake.connect(tmp_path/'db')
    source=Source('gb',kind,'Ministry',SOURCE.url)
    intake.ingest(db,source,b'<p>Funding for local video game development.</p><p>Other business.</p>',
                  'html',dict(date='2026-12-23',topic='General business'),mode='weekly',cutoff=NOW)
    one,two=intake.latest(db,'weekly')
    assert one['priority']==3 and one['previous_priority']==0
    assert 'video games' in one['sectors'] and not two['game_topics']
    assert not one['alert'] and 'stage' not in one
    assert db.execute('select count(*) from segments').fetchone()[0]==2


def test_manual_and_news_are_unverified(tmp_path):
    db=intake.connect(tmp_path/'db')
    intake.manual(db,'nz',note='In-game purchases and refunds')
    assert db.execute('select priority from leads').fetchone()[0]==3
    raw=b'''<rss><channel><item><title>Minister proposes a loot box bill</title>
    <link>https://example.org/item</link></item><item><title>Lottery results</title>
    <link>https://example.org/unrelated</link></item></channel></rss>'''
    lead,=intake.feed_leads(db,SOURCE,raw)
    assert not lead['verified'] and lead['action_date'] is None and not lead['alert']
    assert db.execute('select bytes from raw').fetchone()[0]==raw
    assert db.execute('select count(*) from segments').fetchone()[0]==2
    assert all(s.market in WEEKLY_OFFICIAL_MARKET_IDS for s in intake.scoped_plan().values())


@pytest.mark.parametrize('code,status',[(403,'blocked'),(404,'missing'),(429,'rate_limited'),(500,'failed')])
def test_failure_class(code,status):
    def get(url):
        if url.endswith('robots.txt'):
            return url,b'User-agent: *\nAllow: /','text/plain'
        raise HTTPError(url,code,'status',{},None)
    assert intake.retrieve(SOURCE,get)[1]['failure']==status


def test_retry_budget(monkeypatch):
    calls=[]
    def limited(*a,**kw):
        calls.append(1)
        raise HTTPError(SOURCE.url,429,'busy',{'Retry-After':'2'},None)
    monkeypatch.setattr(official_records,'urlopen',limited)
    pauses=[]
    monkeypatch.setattr(official_records.time,'sleep',pauses.append)
    with pytest.raises(HTTPError):
        official_records.fetch(SOURCE.url)
    assert len(calls)==3 and pauses==[2,2]


def test_continuation_is_bounded_and_resumable(tmp_path):
    source=Source('us-sc','legislation','Senate','https://www.scstatehouse.gov/sess127_2027-2028/spref27/pref27s0')
    entry=dict(source=asdict(source),adapter='sc_index',file='initial',metadata={})
    (tmp_path/'initial').write_text(''.join(f'<a href="?billnumbers={n}&session=127">S.{n}</a>' for n in [1,1,2]))
    calls=[]
    def fetch(child):
        calls.append(child)
        return b'<main>127th Session S. 1 STATUS INFORMATION Prefiled in the Senate on December 15, 2026</main>',{}
    assert resume(tmp_path,entry,1,fetch)[1]['queued']==1
    assert resume(tmp_path,entry,1,fetch)[1]['queued']==0
    assert resume(tmp_path,entry,1,fetch)[1]['cached']==2 and len(calls)==2
    assert not allowed(source.url,'https://example.org/sess127_2027-2028/bills/1','sc_index')
    assert not allowed('https://kokkai.ndl.go.jp/api/meeting?from=2026-12-08',
                       'https://kokkai.ndl.go.jp/api/meeting?from=1999-01-01&startRecord=2','kokkai')


@pytest.mark.parametrize('text,expected',[
    ('Parliamentary support for digital games',True),
    ('Creative industries and games tax relief',True),
    ('Gaming startups and export opportunities',True),
    ('Online gaming and voice chat safety',True),
    ('Online gaming casinos and poker licensing',False),
    ('Online gaming and wagering on horse racing',False),
    ('Online gaming the system',False),
])
def test_industry_without_child_safety_keywords(text,expected):
    assert bool(games.classify(text,official_action=True)) is expected


def test_recover_transient_page_only_on_next_budget(tmp_path):
    source=Source('us-sc','legislation','Senate','https://www.scstatehouse.gov/sess127_2027-2028/spref27/pref27s0')
    entry=dict(source=asdict(source),adapter='sc_index',file='initial',metadata={})
    (tmp_path/'initial').write_text('<a href="?billnumbers=3&session=127">S.3</a>')
    def fail(child):
        return b'',dict(failure='failed',detail='503')
    assert resume(tmp_path,entry,1,fail)[1]['failed']==1
    assert resume(tmp_path,entry,0,None)[1]['failed']==1
    def deny(child):
        return b'',dict(failure='blocked',detail='403')
    assert resume(tmp_path,entry,1,deny)[0][0]['metadata']['failure']=='blocked'
    assert resume(tmp_path,entry,1,None)[1]['failed']==1
