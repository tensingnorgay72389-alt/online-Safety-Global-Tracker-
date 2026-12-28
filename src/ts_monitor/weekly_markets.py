"""Weekly scope for the official inventory, regulator map and evidence feed."""
from __future__ import annotations

from datetime import date, datetime, timedelta, timezone

from ts_monitor.sources import Source, SourceCatalog

# Inclusive start date is this many UTC calendar days before the run date.
# A Monday 01:00 UTC run therefore starts on the previous Monday.
WEEKLY_LOOKBACK_DAYS = 7


MARKETS = frozenset("jp kr sg my vn ph in br mx eu gb id ae sa th np pk kh la us ca au tr".split())
STATES = frozenset(
    "us-" + code for code in (
        "ak al ar az ca co ct dc de fl ga hi ia id il in ks ky la ma md me mi mn mo ms mt "
        "nc nd ne nh nj nm nv ny oh ok or pa ri sc sd tn tx ut va vt wa wi wv wy"
    ).split()
)
WEEKLY_OFFICIAL_MARKET_IDS = MARKETS | STATES
WEEKLY_REGULATOR_EXTRA_JURISDICTIONS = frozenset()


def jurisdiction_on_weekly_official_run(jurisdiction: str | None) -> bool:
    """True when an official catalogue jurisdiction is on the weekly run."""
    if jurisdiction is None:
        return False
    token = str(jurisdiction).strip().lower()
    if not token or token in {"null", "none"}:
        return False
    return token in WEEKLY_OFFICIAL_MARKET_IDS or token in WEEKLY_REGULATOR_EXTRA_JURISDICTIONS


def catalog_for_weekly_official_run(catalog: SourceCatalog) -> SourceCatalog:
    """Drop official sources whose jurisdiction is outside the weekly set.

    News and other non-official discovery sources stay. The returned catalogue
    is a new object; the caller's list is left as loaded from ``sources.yaml``.
    """
    kept: list[Source] = []
    for source in catalog.sources:
        if source.official and not jurisdiction_on_weekly_official_run(source.jurisdiction):
            continue
        kept.append(source)
    return SourceCatalog(sources=kept, fetch=catalog.fetch)


def weekly_since(today: date | None = None) -> str:
    """Inclusive ``YYYY-MM-DD`` start for a weekly official run.

    Uses the UTC calendar date. Seven days before a Monday run is the previous
    Monday, so items published after the previous 01:00 UTC run are still inside
    the window.
    """
    current = today or datetime.now(timezone.utc).date()
    return (current - timedelta(days=WEEKLY_LOOKBACK_DAYS)).isoformat()
