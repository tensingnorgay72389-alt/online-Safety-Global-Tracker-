"""Explicitly opted-in, publisher-advertised public metadata endpoints.

No endpoint is activated by HTML discovery alone. Approval is local and
publisher-specific. No credentials, challenge handling, redirect fallbacks,
media content retention, or automatic promotion into official legal evidence.
"""
from . import request_budget
from dataclasses import dataclass
from datetime import datetime, timezone, timedelta, date
import hashlib
import json
from pathlib import Path
import re
from threading import Lock
import time
from urllib.parse import urlsplit
from urllib.request import Request, build_opener, HTTPRedirectHandler
from urllib.robotparser import RobotFileParser

from bs4 import BeautifulSoup

AGENT = "OnlineSafetyPolicyMonitor"
POLICY_FILE = "out/private/public_endpoint_approvals.json"


@dataclass(frozen=True)
class Endpoint:
    market: str
    institution: str
    url: str
    advertising_page: str
    advertised_url: str
    kind: str

    @property
    def origin(self):
        parts = urlsplit(self.url)
        return f"{parts.scheme}://{parts.netloc}"


PRU_WP = Endpoint("kh", "Cambodia Council of Ministers PRU public metadata API",
                  "https://pressocm.gov.kh/wp-json/wp/v2/posts",
                  "https://pressocm.gov.kh/", "https://pressocm.gov.kh/wp-json/", "wordpress")
PRU_RSS = Endpoint("kh", "Cambodia Council of Ministers PRU public feed metadata",
                   "https://pressocm.gov.kh/feed",
                   "https://pressocm.gov.kh/", "https://pressocm.gov.kh/feed", "rss")
CANDIDATES = (PRU_WP, PRU_RSS)


def endpoint_for_url(url):
    u = urlsplit(url)
    return next((e for e in CANDIDATES if u.hostname == urlsplit(e.url).hostname
                 and u.path.rstrip("/") == urlsplit(e.url).path.rstrip("/")), None)


def same_origin(url, origin):
    u = urlsplit(url)
    return (u.scheme == "https" and f"{u.scheme}://{u.netloc}" == origin
            and not u.username and not u.password and not u.fragment)


def receipt(root, endpoint, *, today=None):
    """Require recent operator-attested terms and a precise, private receipt.

    Missing, malformed, stale or unapproved receipts return None; ordinary
    collection continues. The default checkout contains no approval.
    """
    root = Path(root)
    path = root / POLICY_FILE
    try:
        if path.is_symlink() or not path.is_file() or path.stat().st_mode & 0o077:
            return None
        payload = json.loads(path.read_text())
        if not isinstance(payload, dict):
            return None
        row = payload.get(endpoint.url)
        if not isinstance(row, dict):
            return None
        if (row.get("approved") is not True
                or row.get("retention") != "metadata_only"
                or row.get("advertising_page") != endpoint.advertising_page
                or row.get("advertised_url") != endpoint.advertised_url
                or row.get("basis") != "reviewed_publisher_terms_allow_automated_metadata"
                or not isinstance(row.get("terms_url"), str)
                or not same_origin(row["terms_url"], endpoint.origin)
                or row["terms_url"] in {endpoint.url, endpoint.advertising_page, endpoint.advertised_url}
                or urlsplit(row["terms_url"]).query
                or not re.fullmatch(r"[a-f0-9]{64}", row.get("terms_sha256", ""))
                or not isinstance(row.get("reviewed_at"), str)):
            return None
        reviewed = date.fromisoformat(row["reviewed_at"])
        current = today or datetime.now(timezone.utc).date()
        return row if timedelta(0) <= current-reviewed <= timedelta(days=30) else None
    except (OSError, ValueError, TypeError, AttributeError):
        return None


def opted_in(root):
    return [e for e in CANDIDATES if receipt(root,e) is not None]


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def transport(url, accept, *, limit=2_000_000):
    """Public GET only, no credentials/cookies, no redirects or alias retry."""
    request = Request(url, headers={"Accept":accept,"User-Agent":AGENT+"/1.0 (weekly research)"})
    with build_opener(NoRedirect()).open(request, timeout=request_budget.timeout(18)) as response:
        data=response.read(limit+1)
        if (response.status != 200 or response.geturl() != url or len(data)>limit or not data):
            raise ValueError("public_endpoint_unverified")
        return data, response.headers


def mime(headers):
    return str(headers.get("Content-Type", "")).split(";",1)[0].strip().lower()


def advertised(endpoint, body):
    soup=BeautifulSoup(body,"html.parser")
    if not soup.head:
        return False
    for link in soup.head.select("link[href][rel]"):
        rel=link.get("rel") or []
        if link["href"] != endpoint.advertised_url:
            continue
        if endpoint.kind=="wordpress" and "https://api.w.org/" in rel:
            return True
        if endpoint.kind=="rss" and "alternate" in rel and link.get("type")=="application/rss+xml":
            return True
    return False


class WireEnvelope(bytes):
    """Sanitized metadata payload with digest of the actual response bytes.

    The original payload is not retained. This avoids describing a local
    envelope as the wire response in the private attempt ledger.
    """
    def __new__(cls, sanitized, raw):
        value=super().__new__(cls,sanitized)
        value.wire_sha256=hashlib.sha256(raw).hexdigest()
        value.wire_bytes=len(raw)
        return value


def robot_rules(body, headers):
    """Conservative robots validation; reject unsupported wildcard path rules.

    The stdlib parser does not implement all wildcard and end-anchor syntax.
    Do not interpret such rules as allowed if present; operator review is needed.
    """
    if mime(headers) != "text/plain":
        raise ValueError("public_endpoint_robots_unverified")
    try:
        text=body.decode("utf-8-sig")
    except UnicodeError:
        raise ValueError("public_endpoint_robots_unverified") from None
    lines=[line.split("#",1)[0].strip() for line in text.splitlines()]
    if not any(re.match(r"(?i)^user-agent\s*:",line) for line in lines):
        raise ValueError("public_endpoint_robots_unverified")
    for line in lines:
        if re.match(r"(?i)^(allow|disallow)\s*:",line) and any(c in line for c in "*$"):
            raise ValueError("public_endpoint_robots_unverified")
    # Nonempty malformed instructions could conceal restrictions.
    if any(line and ":" not in line for line in lines):
        raise ValueError("public_endpoint_robots_unverified")
    parser=RobotFileParser()
    parser.parse(lines)
    return parser


def permits(rules,url):
    if not rules.can_fetch(AGENT,url):
        return False
    from urllib.parse import quote, unquote
    u=urlsplit(url)
    path=quote(unquote(u.path+("?" + u.query if u.query else "")),safe="/?=&")
    # stdlib may accept an earlier broad Allow over a later specific Disallow.
    # Conservatively deny any applicable disallow, including wildcard-agent
    # rules. A false negative is preferable to an unauthorized request.
    groups=[g for g in rules.entries if g.applies_to(AGENT)]
    if rules.default_entry is not None:
        groups.append(rules.default_entry)
    return not any(not rule.allowance and rule.applies_to(path)
                   for group in groups for rule in group.rulelines)


class PolicyGate:
    """Bounded in-process validation cache; pace all requests to the publisher."""
    def __init__(self):
        self.lock=Lock()
        self.checked={}
        self.last={}

    def _request(self, endpoint, url, accept, delay, get):
        spacing=max(1.,delay)
        previous=self.last.get(endpoint.origin,0.)
        request_budget.sleep(max(0.,previous+spacing-time.monotonic()))
        self.last[endpoint.origin]=time.monotonic()
        return get(url,accept)

    def get(self, root, endpoint, url, *, get=transport):
        row=receipt(root,endpoint)
        if not row:
            raise ValueError("public_endpoint_not_approved")
        if not same_origin(url,endpoint.origin) or endpoint_for_url(url)!=endpoint:
            raise ValueError("public_endpoint_unverified")
        cache_key=(endpoint, row["terms_sha256"], row["terms_url"], row["reviewed_at"])
        with self.lock:
            now=time.monotonic()
            cached=self.checked.get(cache_key)
            if not cached or now-cached[0]>900:
                raw,headers=self._request(endpoint,endpoint.origin+"/robots.txt","text/plain",1,get)
                rules=robot_rules(raw,headers)
                if not all(permits(rules, target) for target in
                           (url,endpoint.advertising_page,row["terms_url"])):
                    raise ValueError("public_endpoint_robots_denied")
                delay=max(rules.crawl_delay(AGENT) or 1,rules.crawl_delay("*") or 1)
                for rate in (rules.request_rate(AGENT),rules.request_rate("*")):
                    if rate:
                        delay=max(delay,rate.seconds/rate.requests) if rate.requests>0 else 999
                if delay>30:  # cannot safely fit a weekly bounded operator run
                    raise ValueError("public_endpoint_robots_unverified")
                raw,headers=self._request(endpoint,row["terms_url"],"text/html, text/plain",delay,get)
                if mime(headers) not in ("text/html","text/plain") or hashlib.sha256(raw).hexdigest()!=row["terms_sha256"]:
                    raise ValueError("public_endpoint_terms_changed")
                body,headers=self._request(endpoint,endpoint.advertising_page,"text/html",delay,get)
                if mime(headers)!="text/html" or not advertised(endpoint,body):
                    raise ValueError("public_endpoint_not_advertised")
                self.checked[cache_key]=(time.monotonic(),rules,delay)
            else:
                _,rules,delay=cached
                if not permits(rules,url):
                    raise ValueError("public_endpoint_robots_denied")
            accept="application/json" if endpoint.kind=="wordpress" else "application/rss+xml, application/xml, text/xml"
            return self._request(endpoint,url,accept,delay,get)


GATE = PolicyGate()
