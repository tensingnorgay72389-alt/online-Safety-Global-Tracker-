"""Combine scoped official catalogues and retain dated public office evidence."""
import csv
import hashlib
import json
from dataclasses import dataclass
from pathlib import Path

import yaml

from .cli import assemble_weekly_fetch_catalog
from .official_inventory import load_official_inventory, row_on_weekly_poll
from .paths import repo_root
from .regulators import load_regulator_map
from .sources import load_catalog
from .weekly_markets import WEEKLY_OFFICIAL_MARKET_IDS as SCOPE

ROOT = repo_root()


def identity(*parts):
    return hashlib.sha256(json.dumps(parts, sort_keys=True).encode()).hexdigest()[:32]


@dataclass(frozen=True)
class Source:
    market: str
    kind: str
    institution: str
    url: str

    @property
    def id(self):
        return identity(self.market, self.url)


def registry():
    sources = {}
    catalog = assemble_weekly_fetch_catalog(load_catalog(), load_regulator_map())
    for row in catalog.sources:
        if row.official and row.jurisdiction:
            source = Source(row.jurisdiction.lower(), row.role, row.name, row.url)
            sources[source.id] = source
    for row in load_official_inventory().rows:
        if row_on_weekly_poll(row):
            source = Source(row["market_id"], row["endpoint_kind"], row["source_name"], row["url"])
            sources[source.id] = source
    with (ROOT / "config/weekly_sources.tsv").open() as stream:
        for row in csv.DictReader(stream, delimiter="\t"):
            source = Source(**row)
            if source.market not in SCOPE or not source.url.startswith("https://"):
                raise ValueError(source)
            sources[source.id] = source
    # Supplementary public endpoints never substitute or deactivate an
    # existing official route. No default approval is shipped.
    from .public_endpoints import opted_in
    for endpoint in opted_in(ROOT):
        source=Source(endpoint.market,"publisher_metadata",endpoint.institution,endpoint.url)
        sources[source.id]=source
    # Superseded session searches, API documentation and broken deep links.
    retired = ("api.congress.gov/", "/bill/search/2026", "/billsDetails.php?type=2&id=-",
               "/search/#/home", "/app/collection/BILLS", "/app/collection/CREC", "/taxonomy/congress/")
    return [s for s in sources.values() if s.market in SCOPE and not any(
        token in s.url for token in retired)]


def stakeholder(market, name, office, body, observed, url, basis):
    return dict(person_id=identity(market, name.casefold().strip()), market=market, name=name,
                office=office, institution=body, observed=str(observed)[:10], url=url, basis=basis)


def people():
    bodies = yaml.safe_load((ROOT / "config/regulators.yaml").read_text())["bodies"]
    for body in bodies:
        market = body["jurisdiction"].lower()
        if market in SCOPE:
            for p in body.get("spokespersons") or []:
                yield stakeholder(market, p["name"], p["role"], body["official_name"],
                                  p["source_retrieved_at"], p["source_url"], "Official profile")
    ranked = json.loads((ROOT / "data/ranked_stakeholders.json").read_text())
    for row in ranked["stakeholders"]:
        market, name = row["market_id"], row["person_name"]
        # Reviewed legacy report mix-up: a British committee chair was attributed
        # to an unrelated Japan article. Retain source record but exclude from roster.
        if market == "jp" and name == "Baroness Keeley":
            continue
        if market in SCOPE and name and name not in {"Major General", "Home Office"} and row["article_url"]:
            yield stakeholder(market, name, row["office"], row["organisation"], row["report_date"],
                              row["article_url"], "Historical report")
    with (ROOT / "config/public_offices.tsv").open() as stream:
        for row in csv.DictReader(stream, delimiter="\t"):
            yield stakeholder(**row, basis="Official publication")


if __name__ == "__main__":
    print(len(registry()), "distinct market URLs")
    records = list(people())
    print(len(records), "role observations")
    (ROOT / "dashboard/data/stakeholders.json").write_text(
        json.dumps(records, ensure_ascii=False, indent=2) + "\n")
