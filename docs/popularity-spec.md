# 0x6.ai /popularity.json — unified spec v1

Every 0x6.ai work implements exactly this. No per-site variations.

## Endpoint
- URL: `https://<work-domain>/popularity.json` (e.g. https://agentusecases.0x6.ai/popularity.json)
- Method GET, HTTP 200, `Content-Type: application/json; charset=utf-8`
- Headers: `Access-Control-Allow-Origin: *`, `Cache-Control: public, max-age=3600`
- Must be reachable by a plain non-browser client (Node fetch from GitHub Actions runners):
  exempt this exact path from any Cloudflare bot challenge / WAF / Turnstile.

## Body (exact keys, no extras)
```json
{
  "version": 1,
  "id": "<apps.json id of this work>",
  "metric": "pageviews_30d",
  "score": 12345,
  "window_days": 30,
  "updated": "2026-10-21T00:00:00Z"
}
```
- `score`: non-negative integer = human page views over the trailing 30 days, bots/crawlers excluded.
- `updated`: ISO 8601 UTC with `Z`, time the number was computed.
- Use the exact work ID from `apps.json`. LINE stickers is pinned and needs no endpoint.

## Counting rule (same for all)
- Count page views of the work's public web pages on its own domain only.
- Exclude bots (Cloudflare bot flag / known crawler UAs), health checks, and `/popularity.json` itself.
- No app downloads, followers, or other metrics mixed in, so scores are comparable.
- Aggregate number only: no IPs, user IDs, or other personal data stored or exposed.
- Recompute once per day (daily; not hourly). If no data yet, publish `"score": 0`.

## Consumer (owned by 0x6.ai bot)
- A daily GitHub Actions job in nctu6.github.io fetches every endpoint, validates the schema
  (version==1, id matches, integer score), keeps the last good value on failure, and writes
  `popularity.json` in the site repo. The browser never calls the work domains.

## Adding a new work
- Every new listed app on its own domain in `apps.json` (`"listed": true`) must set
  `"popularityApi": "https://<domain>/popularity.json"`, where `<domain>` is that entry's `domain`.
- The work must implement this spec exactly, with no variations: same URL path, headers, body keys, metric and counting rule.
- Until it has data, the endpoint still publishes `"score": 0`.
- Only a pinned app (`"pinned": true`, currently LINE stickers) may omit `popularityApi`.
- A work hosted entirely on a third-party platform, such as a YouTube channel, can set `"popularityApi": null`.
  The portfolio lists these works without a popularity score. For other listed works,
  `scripts/update-popularity.mjs` warns when the endpoint is missing or differs from `https://<domain>/popularity.json`.

## Shared page counter

The seven hosts in `worker/popularity/index.mjs` use the `portfolio-pageviews` Worker and its own D1 database.
The Worker counts successful browser document requests on the listed public paths. It stores only a work ID,
Taipei date and daily count. A read of the feed freezes the total for the preceding 30 complete days.
No historical traffic is inferred. A database failure returns 503 so the collector keeps the prior value.

For a new installation apply `worker/popularity/schema.sql` to the configured D1 database.
All seven HTTPS hosts need a trailing `/*` route because [Cloudflare route matching](https://developers.cloudflare.com/workers/configuration/routing/routes/)
includes the query string. The Worker checks the pathname against the site's public list.
Bare and tagged homepages increment the same counter. Redirects, assets and non-page traffic
do not count. No query parameter enters D1.

Before publishing a wildcard, install each suffix listed in `worker/popularity/bypass.json`
as a no-script route under `https://<host>/`. These exceptions keep API, authentication,
media and private traffic on their original custom domains. Keep uses the existing
`keep-site` binding. Preserve the exact robots.txt routes for SFR, AtC and Tallybud
in `worker/robots/wrangler.jsonc` and Keep's exact route to `keep-site`.

AtC's path allowlist permits GET and HEAD with a query only for the HTTPS root.
Keep the empty-query restriction for other paths, including `/popularity.json`.
The AtC origin rejects queries on its static homepage, so the Worker strips them only
from this upstream request. The browser keeps its original URL. Pass other sites'
queries through unchanged, including CAMai's language redirects.
Verify each feed with the collector's user agent and compare each homepage snapshot with the aggregate.

## Concurrent refreshes

Both scheduled and manual refreshes share the `portfolio-snapshots` group and publish from master.
`scripts/publish-snapshot.sh` fetches the current branch tip after leaving the queue and pushes
without force. If the branch advances during generation, it rebuilds on the new tip, up to three
attempts. A push error with an unchanged remote fails the job. No content change means no commit.
