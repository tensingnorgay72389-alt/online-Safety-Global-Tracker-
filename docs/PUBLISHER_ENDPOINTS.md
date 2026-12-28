# Publisher-advertised public endpoint fallback

## Cambodia PRU pilot: candidate, not activated

The Council of Ministers Press and Quick Reaction Unit's public article head
advertises its WordPress REST root and RSS feed:

- https://pressocm.gov.kh/wp-json/
- https://pressocm.gov.kh/feed
- Known-positive record: https://pressocm.gov.kh/archives/129718, December 25,
  2026 national AI strategy Cabinet approval, already retrieved and reviewed
  separately. Agent transport diagnosis identified six records on that date.

The exact collection URL is https://pressocm.gov.kh/wp-json/wp/v2/posts.
The current English general-news route remains unchanged. No automatic calls
are enabled: publisher terms permission and robots rules have not been
established. Public availability or a technical advertisement is not permission
to scrape or retain content. A website's lack of discoverable terms does not
approve collection. No live trial or public deployment is authorized by this
candidate.

The API adapter requests metadata only, explicitly using published status,
date bounds, ascending IDs, exact public permalinks, and protected status.
WordPress may evaluate a query using local time, so the date query is padded
and each returned GMT timestamp is validated separately. Total and page-count
headers are required; partial or ignored queries fail. The precise nested
`content.protected` projection must be verified with an authorized live call:
a server that ignores projections fails rather than retaining article content.
RSS is a separate candidate and cannot certify a complete date window. RSS
description and extended content fields are stripped; no linked article body
is fetched from either discovery route. Metadata and source scope gaps are
preserved privately; neither is proof of legal status or grounds for a
published event/alert. The attempt ledger records the SHA-256 and size of
actual wire bytes, not those of a sanitized metadata envelope.

## Local opt-in

A knowledgeable operator must verify the exact endpoint's publisher-advertised
link, robots access and the publisher's terms specifically allowing automated
metadata collection. Keep an owner-only (0600) receipt at
`out/private/public_endpoint_approvals.json`. This file is local, ignored
evidence infrastructure, not public repository data. Each endpoint needs a
separate key/receipt. Example structure (placeholders are not an approval):

```json
{
  "https://pressocm.gov.kh/wp-json/wp/v2/posts": {
    "approved": false,
    "retention": "metadata_only",
    "advertising_page": "https://pressocm.gov.kh/",
    "advertised_url": "https://pressocm.gov.kh/wp-json/",
    "basis": "reviewed_publisher_terms_allow_automated_metadata",
    "terms_url": "https://pressocm.gov.kh/ACTUAL-REVIEWED-TERMS",
    "terms_sha256": "ACTUAL_SHA256_OF_EXACT_TERMS_RESPONSE",
    "reviewed_at": "YYYY-MM-DD"
  }
}
```

A missing, unsafe, malformed, stale, or unapproved receipt excludes the route
from the weekly registry. An eligible opt-in adds the metadata route without
removing existing HTML collection. Runtime validation requests robots and
checks exact permissions, validates the reviewed terms digest and confirms
advertisement in the publisher page's link metadata. A failure holds only the
new route. Robots wildcard path rules unsupported by the standard library,
missing robots, redirects, challenges, rate limits and changed terms are not
bypassed. The gateway never uses account information, CAPTCHA services,
mirrors, or paid calls. Revalidate terms at least every 30 days and respect
publisher pacing. A short process-local cache avoids unnecessary requests.

The production/Actions workflow has no local approval receipt, so the
December 30 trial will not automatically request these new candidates.
Publishing a candidate adapter is not equivalent to enabling its collection.
