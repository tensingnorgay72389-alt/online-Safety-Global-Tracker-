import json
import unittest

from ts_monitor.th_asrs import declared_speeches_url, meeting_dates, scan_body


class ThaiAsrsTests(unittest.TestCase):
    def test_discovery_bounded_and_same_origin(self):
        html = """
        <a href="/mptracker/meeting/2026-11-25/">a</a>
        <a href="/mptracker/meeting/2026-11-25/">duplicate</a>
        <a href="/mptracker/meeting/2026-12-14/">b</a>
        <a href="/mptracker/meeting/2025-11-25/">old</a>
        <a href="https://example.com/mptracker/meeting/2026-11-26/">outside</a>
        """
        self.assertEqual(list(meeting_dates(html, "2026-11-01", "2026-12-01")), ["2026-11-25"])

    def test_exact_page_declared_route(self):
        self.assertEqual(
            declared_speeches_url('load("/mptracker/api/meeting/2026-11-25/speeches.json")', "2026-11-25"),
            "https://taepras.github.io/mptracker/api/meeting/2026-11-25/speeches.json",
        )
        with self.assertRaises(ValueError):
            declared_speeches_url('load("/mptracker/api/meeting/2026-11-24/speeches.json")', "2026-11-25")

    def test_body_metadata_no_transcript(self):
        common = dict(date="2026-11-25", phase=2026, meeting=122, clip=73, clock="16:00:00", start=33.54, source="site")
        payload = json.dumps([
            dict(common, name="MP A", text="debate on เกมออนไลน์"),
            dict(common, name="MP B", text="other policy"),
            dict(common, text="unnamed"),
        ]).encode()
        result = scan_body(payload, "2026-11-25")
        self.assertEqual(result["turns"], 3)
        self.assertEqual(result["named_labels"], 2)
        self.assertEqual(len(result["named_candidates"]), 1)
        row = result["named_candidates"][0]
        self.assertEqual(row["official_clip_reference"], "https://asrs.parliament.go.th/video/2026/122/73")
        self.assertEqual(row["status"], "unverified_republication_lead")
        self.assertNotIn("text", row)
        self.assertIsNone(result["publication_date"])
        with self.assertRaises(ValueError):
            scan_body(payload, "2026-11-26")
