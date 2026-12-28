"""Weekly official monitor: approved markets, Monday schedule, seven-day lookback."""

from __future__ import annotations

import json
from collections import Counter
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

import yaml

from ts_monitor.cli import assemble_weekly_fetch_catalog, main
from ts_monitor.official_intake import sources_to_collect
from ts_monitor.official_inventory import load_official_inventory, row_on_weekly_poll, sources_for_poll
from ts_monitor.regulators import load_regulator_map, sources_for_weekly_run
from ts_monitor.sources import load_catalog
from ts_monitor.weekly_markets import (
    WEEKLY_LOOKBACK_DAYS,
    WEEKLY_OFFICIAL_MARKET_IDS,
    weekly_since,
)

ROOT = Path(__file__).resolve().parents[1]
WORKFLOW = ROOT / ".github" / "workflows" / "monitor.yml"

APPROVED = set("jp kr sg my vn ph in br mx eu gb id ae sa th np pk kh la us ca au tr".split())
APPROVED.update("us-" + state for state in (
    "al ak az ar ca co ct de dc fl ga hi id il in ia ks ky la me md ma mi mn ms mo mt ne "
    "nv nh nj nm ny nc nd oh ok or pa ri sc sd tn tx ut vt va wa wv wi wy").split())


def test_approved_markets_stay_on_the_weekly_inventory_poll():
    assert WEEKLY_OFFICIAL_MARKET_IDS == APPROVED
    assert len(APPROVED) == 74
    assert "gr" not in WEEKLY_OFFICIAL_MARKET_IDS
    assert "no" not in WEEKLY_OFFICIAL_MARKET_IDS
    assert "kp" not in WEEKLY_OFFICIAL_MARKET_IDS
    assert "tl" not in WEEKLY_OFFICIAL_MARKET_IDS

    inventory = load_official_inventory()
    weekly = sources_to_collect(inventory)
    assert [source.url for source in sources_for_poll(inventory)] == [row["url"] for row in weekly]

    assert len(weekly) == 460
    assert {row["market_id"] for row in weekly} == APPROVED
    assert all(row_on_weekly_poll(row) for row in weekly)
    assert any(row["market_id"].startswith("us-") for row in weekly)
    assert any(row["market_id"] == "us" for row in weekly)
    assert any(row["market_id"] == "kr" for row in weekly)

    gb_rows = [row for row in inventory.rows if row["market_id"] == "gb"]
    assert len(gb_rows) == 25
    assert sum(1 for row in gb_rows if row_on_weekly_poll(row)) == 24
    dsit = next(row for row in gb_rows if row["source_id"] == "gb-dsit")
    assert dsit["poll"] is False
    assert dsit["url"] not in {row["url"] for row in weekly}



def test_excluded_markets_remain_archived():
    inventory = load_official_inventory()
    ids = {r["market_id"] for r in inventory.rows}
    assert {"gr", "no"} <= ids - APPROVED


def test_inventory_row_counts_and_score_files_stay_unchanged():
    paths = [
        ROOT / "data" / "official_sources.json",
        ROOT / "dashboard" / "data" / "markets.json",
        ROOT / "dashboard" / "data" / "regulations.json",
        ROOT / "data" / "register_snapshot.json",
    ]
    before = {path: path.read_bytes() for path in paths}
    inventory = load_official_inventory()
    sources_to_collect(inventory)
    sources_for_poll(inventory)
    catalog = assemble_weekly_fetch_catalog(load_catalog(), load_regulator_map())
    assert len(catalog.sources) == 179
    assert {path: path.read_bytes() for path in paths} == before

    raw = json.loads(before[paths[0]])
    assert raw["counts"] == {
        "rows": 972,
        "original": 671,
        "added": 301,
        "verified": 161,
        "unverified_blocked": 70,
        "unverified": 70,
        "pollable": 971,
        "mexico": 13,
        "turkiye": 11,
    }
    assert len(raw["sources"]) == 972
    assert inventory.counts()["rows"] == 972
    assert inventory.counts()["pollable"] == 971
    assert sum(1 for row in raw["sources"] if row.get("poll") is False) == 1


def test_catalogue_scope():
    weekly = assemble_weekly_fetch_catalog(load_catalog(), load_regulator_map())
    official = [s for s in weekly.sources if s.official]
    assert {s.jurisdiction.lower() for s in official} <= APPROVED
    assert {"us-ca-leginfo", "us-congress"} <= {s.id for s in official}
    assert weekly.by_id("news-reuters")


def test_schedule_is_monday_morning_hong_kong_with_a_seven_day_lookback():
    assert WEEKLY_LOOKBACK_DAYS == 7
    monday = date(2026, 11, 30)
    assert monday.weekday() == 0
    assert weekly_since(monday) == "2026-11-23"
    assert (monday - date.fromisoformat(weekly_since(monday))).days == 7
    assert weekly_since(monday) != (monday - timedelta(days=1)).isoformat()
    assert date.fromisoformat(weekly_since(monday)).weekday() == 0

    hong_kong = datetime(2026, 11, 30, 1, 0, tzinfo=timezone.utc).astimezone(ZoneInfo("Asia/Hong_Kong"))
    assert hong_kong.hour == 9 and hong_kong.minute == 0 and hong_kong.weekday() == 0

    text = WORKFLOW.read_text(encoding="utf-8")
    assert text.startswith("name: Weekly official monitor\n")
    loaded = yaml.safe_load(text)
    trigger = loaded.get(True, loaded.get("on"))
    assert trigger["schedule"][0]["cron"] == "0 1 * * 1"
    assert "workflow_dispatch" in trigger
    schedules = [entry["cron"] for entry in trigger["schedule"]]
    assert schedules in (["0 1 * * 1"], ["0 1 * * 1", "5 10 30 12 *"])
    if len(schedules) == 2:
        # The user-authorized December 30 trial is date-gated and temporary.
        trial = datetime(2026, 12, 30, 10, 5, tzinfo=timezone.utc).astimezone(ZoneInfo("Asia/Hong_Kong"))
        assert (trial.weekday(), trial.hour, trial.minute) == (2, 18, 5)
        steps = loaded["jobs"]["collect"]["steps"]
        guard = next(step for step in steps if step.get("name") == "Validate one-time trial date")
        assert "github.event.schedule == '5 10 30 12 *'" in guard["if"]
        assert '2026-12-30' in guard["run"]
        env = next(step["env"] for step in steps if step.get("name") == "Enumerate, extract and archive records")
        assert "secrets.NEWS_API_KEY_FREE" in env["NEWS_API_KEY_FREE"]
        assert "github.event.schedule != '5 10 30 12 *'" in env["GNEWS_API_KEY"]
    assert loaded["permissions"] == {"contents": "read", "actions": "read"}
    assert "XAI_API_KEY" not in text and "OPENAI_API_KEY" not in text
    assert "ts_monitor.weekly crawl" in text
    assert "weekly-evidence" in text
    assert "github.event_name == 'schedule'" in loaded["jobs"]["collect"]["if"]


def test_weekly_since_command_uses_the_seven_day_window(capsys, monkeypatch):
    import ts_monitor.weekly_markets as weekly_markets

    fixed = datetime(2026, 11, 30, 1, 0, tzinfo=timezone.utc)

    class Clock(datetime):
        @classmethod
        def now(cls, tz=None):
            return fixed

    monkeypatch.setattr(weekly_markets, "datetime", Clock)
    assert main(["weekly-since"]) == 0
    assert capsys.readouterr().out.strip() == "2026-11-23"


def test_dcms_weekly_channels():
    from ts_monitor.evidence_sources import registry

    feeds = [s for s in registry() if s.market == "gb" and
             s.url.startswith("https://www.gov.uk/search/") and
             s.url.endswith(".atom?organisations%5B%5D=department-for-digital-culture-media-and-sport")]
    assert {s.kind for s in feeds} == {"news", "consultation", "guidance"}
