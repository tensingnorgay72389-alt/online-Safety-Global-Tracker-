"""Bounded public MP Tracker ASRS republication discovery, not official verbatim.

The independent publisher exposes meeting-date pages and explicitly declared
speech JSON. The functions below only parse supplied bodies and return metadata;
they do not fetch video or retain transcript content. A candidate is a retrieval
lead, not an independently verified speaker position or government answer.
"""
from datetime import date
from html.parser import HTMLParser
import hashlib
import json
import re
from urllib.parse import urljoin, urlsplit

ROOT = "https://taepras.github.io/mptracker/"
INDEX = ROOT + "meetings/"
DATE_PATH = re.compile(r"/mptracker/meeting/(\d{4}-\d{2}-\d{2})/")
TERM = re.compile(
    r"เกมออนไลน์|อุตสาหกรรมเกม|เกมดิจิทัล|กล่องสุ่ม|การพนันออนไลน์|"
    r"สื่อสังคมออนไลน์|โซเชียลมีเดีย|แพลตฟอร์มออนไลน์|แพลตฟอร์มดิจิทัล|"
    r"ปัญญาประดิษฐ์|แชตบอต|แชทบอท|เด็ก.{0,20}ออนไลน์|ออนไลน์.{0,20}เด็ก|"
    r"grooming|deepfake|loot.box|video.game|social.media|cyberbully",
    re.I,
)


def _day(value):
    if not isinstance(value, str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", value):
        raise ValueError("invalid date")
    return date.fromisoformat(value)


class _Links(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links = []

    def handle_starttag(self, tag, attrs):
        if tag == "a":
            value = dict(attrs).get("href")
            if value:
                self.links.append(value)


def meeting_dates(index_html, since, until):
    """Return only exact same-origin date-page links advertised on the index."""
    lo, hi = _day(since), _day(until)
    if lo > hi:
        raise ValueError("reversed window")
    parser = _Links()
    parser.feed(index_html)
    result = {}
    for link in parser.links:
        parsed = urlsplit(urljoin(INDEX, link))
        if parsed.scheme != "https" or parsed.netloc != "taepras.github.io" or parsed.query or parsed.fragment:
            continue
        match = DATE_PATH.fullmatch(parsed.path)
        if not match:
            continue
        try:
            day = _day(match.group(1))
        except ValueError:
            continue
        if lo <= day <= hi:
            result[day.isoformat()] = parsed.geturl()
    return dict(sorted(result.items()))


def declared_speeches_url(date_html, meeting_day):
    """Use the exact public JSON route declared by the matching meeting page."""
    _day(meeting_day)
    path = f"/mptracker/api/meeting/{meeting_day}/speeches.json"
    if not re.search(r"""["']""" + re.escape(path) + r"""["']""", date_html):
        raise ValueError("speech JSON not declared on page")
    return urljoin(ROOT, path)


def scan_body(payload, meeting_day):
    """Return count, content hash and named term-candidate metadata only.

    Separate the meeting-page day from exact speaker timestamps (clock and
    clip-relative seconds), which are not independently confirmed. Multiple
    meeting IDs may appear on one date. Never promote these leads automatically.
    """
    _day(meeting_day)
    if len(payload) > 24_000_000:
        raise ValueError("speech body too large")
    rows = json.loads(payload)
    if not isinstance(rows, list) or not rows:
        raise ValueError("missing speech rows")
    candidates = []
    named = 0
    meetings = set()
    for row in rows:
        if not isinstance(row, dict) or row.get("date") != meeting_day or not isinstance(row.get("text"), str):
            raise ValueError("speech body/date mismatch")
        phase, meeting, clip = (row.get(k) for k in ("phase", "meeting", "clip"))
        if any(type(v) is not int or v <= 0 for v in (phase, meeting, clip)):
            raise ValueError("invalid ASRS identifiers")
        meetings.add((phase, meeting))
        speaker = row.get("name")
        if not isinstance(speaker, str) or not speaker.strip():
            continue
        named += 1
        if TERM.search(row["text"]):
            candidates.append({
                "speaker_label": speaker, "clock": row.get("clock", ""),
                "clip_start_seconds": row.get("start"),
                "source_label": row.get("source", ""),
                "phase": phase, "meeting": meeting, "clip": clip,
                "official_clip_reference": f"https://asrs.parliament.go.th/video/{phase}/{meeting}/{clip}",
                "status": "unverified_republication_lead",
            })
    return {
        "meeting_day": meeting_day,
        "sha256": hashlib.sha256(payload).hexdigest(),
        "bytes": len(payload),
        "turns": len(rows), "named_labels": named,
        "meeting_ids": sorted(meetings),
        "named_candidates": candidates,
        "source_type": "independent_ASRS_republication_not_official_verbatim",
        "publication_date": None,
    }
