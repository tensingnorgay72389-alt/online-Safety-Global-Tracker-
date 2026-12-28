from ts_monitor.weekly_markets import MARKETS, WEEKLY_OFFICIAL_MARKET_IDS
from ts_monitor.evidence_sources import registry
from ts_monitor.game_policy import classify
from ts_monitor.weekly import PRIORITY
from ts_monitor.historical_politics import priority
from ts_monitor.structural_intake import PATTERNS
import re

def test_turkey_in_full_weekly_scope():
    assert "tr" in MARKETS and "tr" in WEEKLY_OFFICIAL_MARKET_IDS
    sources = [s for s in registry() if s.market == "tr"]
    for kind in ("debates", "bills", "questions", "legislation", "regulator", "ministry", "enforcement"):
        assert any(s.kind == kind for s in sources)
    assert any("TutanakMetinleri" in s.url for s in sources)
    assert any("Yazili-Soru-Onergeleri" in s.url for s in sources)

def test_turkish_recall_and_gaming_priorities():
    text = "Dijital oyun platformlarında oyun içi satın alma, yaş doğrulama, ebeveyn onayı ve ganimet kutuları için düzenleme"
    topics = classify(text, official_action=True)
    assert {"paid random rewards", "age assurance", "parental approval", "microtransactions and monetisation"} <= set(topics)
    assert priority("TBMM Genel Kurul", text, "tr")[0] == 3
    assert PRIORITY.search("Çocukların sosyal ağlarda korunması, yaş doğrulama ve yapay zekâ")
    assert re.search(PATTERNS["AI companions"], "Yapay zekâ arkadaş uygulamaları", re.I)
    assert not classify("futbol bahisleri ve piyango sonuçları", official_action=True)
    assert not classify("the sports minister discussed the stadium", official_action=True)
