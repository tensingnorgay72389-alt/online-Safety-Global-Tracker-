"""Scoped independent Datos México catalogue checks.

The mirror preserves official Chamber compiled PDFs. Its dates describe
consolidations, and may include amount adjustments. Do not convert these
into new laws or official-source completeness; the DOF is authoritative.
Only factual, named-law metadata is ingested, not editorial/API prose.
"""
from . import request_budget
from datetime import date
import json
import re
import time
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, build_opener, HTTPRedirectHandler
from urllib.robotparser import RobotFileParser

HOST = "api.datosmexico.org"
BASE = "https://" + HOST
ROOT = BASE + "/api/v1/leyes"
AGENT = "OnlineSafetyPolicyMonitor/1.0 (weekly research)"
LAWS = {
    "lfpdppp": ("Protección de Datos Personales en Posesión de los Particulares", "LFPDPPP.pdf"),
    "lgdnna": ("Derechos de Niñas, Niños y Adolescentes", "LGDNNA.pdf"),
    "lfpc": ("Protección al Consumidor", "LFPC.pdf"),
}
SEEDS = {ROOT + "?" + urlencode({"q": name}): (key, filename) for key, (name, filename) in LAWS.items()}
_robot = None
_last = None


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def special_fetch(url):
    global _robot, _last
    if urlsplit(url).hostname != HOST:
        return None
    if url not in SEEDS:
        raise ValueError("unregistered_mirror_route")
    opener = build_opener(NoRedirect())

    def read(target):
        global _last
        delay = max(2, (_robot.crawl_delay(AGENT) or 0) if _robot else 0)
        if _last is not None:
            request_budget.sleep(max(0, delay - (time.monotonic() - _last)))
        try:
            with opener.open(Request(target, headers={"User-Agent": AGENT}), timeout=request_budget.timeout(25)) as r:
                if r.geturl() != target:
                    raise ValueError("unexpected_redirect")
                raw = r.read(2_000_001)
                if len(raw) > 2_000_000:
                    raise ValueError("large_file")
                return r.geturl(), raw, r.headers.get_content_type()
        finally:
            _last = time.monotonic()

    if _robot is None:
        _, raw, mime = read(BASE + "/robots.txt")
        if mime != "text/plain" or any(x in raw.lower() for x in (b"ai-input=no", b"search=no", b"use=reference")):
            raise ValueError("robots_unverified")
        robot = RobotFileParser()
        robot.parse(raw.decode("utf-8").splitlines())
        _robot = robot
    if not _robot.can_fetch(AGENT, url):
        raise ValueError("robots_denied")
    return read(url)


def parse(url, raw, until=None):
    if url not in SEEDS:
        return None
    key, filename = SEEDS[url]
    data = json.loads(raw)
    if not isinstance(data, dict) or data.get("total") != 1 or not isinstance(data.get("leyes"), list) or len(data["leyes"]) != 1:
        raise ValueError("index_layout_changed")
    row = data["leyes"][0]
    if row.get("clave") != key or row.get("tipo") != "ley" or row.get("retirada_en") is not None:
        raise ValueError("index_layout_changed")
    title = row.get("nombre", "")
    if not title or LAWS[key][0].lower() not in title.lower():
        raise ValueError("index_layout_changed")
    stamp = row.get("ultima_reforma", "")
    text = row.get("texto", {})
    sha = text.get("sha256", "")
    pdf = BASE + "/api/v1/leyes/" + key + "/texto"
    if (text.get("url") != pdf or text.get("archivo") != filename or not re.fullmatch(r"[0-9a-f]{64}", sha)
            or text.get("url_oficial") != "https://www.diputados.gob.mx/LeyesBiblio/pdf/" + filename
            or text.get("ultima_reforma") != stamp or not isinstance(text.get("paginas"), int) or not 1 <= text["paginas"] <= 2000):
        raise ValueError("index_layout_changed")
    if date.fromisoformat(stamp).isoformat() != stamp or (until and stamp > until):
        raise ValueError("publication_date_conflict")
    # A metadata row is NOT an enacted text or a new legal event. The mirror
    # can label a monetary adjustment as a latest reform date.
    return [
        ("metadata", pdf, f"{title} [independent mirror catalogue revision label; SHA256 {sha}]", stamp, ""),
        ("scope_gap", url + "#consolidation-only", "Independent consolidated-law metadata only; verify any change against official DOF before assigning a legal event or date.", until or stamp, ""),
    ]
