# 08 — Passive Monitoring of Our Site During Kyle's Attack Window

- **Date:** Dec 8, 2026 (Mountain Time)
- **Engagement:** CS 329 Deliverable 12 mutual peer penetration test — Kyle Agren attacked our (Hayden Perkes's) site while we attacked his.
- **Monitored:**
  - Frontend: https://pizza.ofthegoverned.com
  - Backend:  https://pizza-service.ofthegoverned.com

## Method and limitation
Monitoring was **behavioral (black-box) probing only**.

- The box had **no AWS CloudWatch access** (the `aws` CLI is not installed and no
  credentials were available), and the available Grafana endpoint is an OTLP
  metrics-ingest endpoint, not a log-query API. Because of this, **Kyle's actual
  HTTP requests could not be observed** — we could only watch what our public
  endpoints returned from the outside.
- The monitor sent light `GET` requests about every 90 seconds to:
  - `/` (frontend)
  - `/` (backend root, which reports the deployed `version`)
  - `/api/order/menu`
  - `/api/franchise?page=0&limit=20`
- **Passive by design:** no login attempts, no attack traffic, and nothing was
  blocked, rate-limited, or changed on our site (per Hayden's instruction to let
  Kyle do what he wanted).
- The monitor ran from about **6:16 PM to 6:31 PM MT**.

## Timeline
| Time (MT) | Sample | Frontend | Backend root | Menu | Franchise list |
|-----------|--------|:--------:|:------------:|:----:|----------------|
| 6:16:44 PM | baseline | 200 | 200, version `20261208.202732` | 200, 5 items | pizzaPocket / SLC only |
| 6:17:16 PM | s1 | 200 | 200, `20261208.202732` | 200, 5 items | pizzaPocket / SLC only |
| 6:18:47 PM | s2 | 200 | 200, `20261208.202732` | 200, 5 items | pizzaPocket / SLC only |
| 6:20:19 PM | s3 | 200 | 200, `20261208.202732` | 200, 5 items | pizzaPocket / SLC only |
| 6:21:51 PM | s4 | 200 | 200, `20261208.202732` | 200, 5 items | pizzaPocket / SLC only |
| 6:23:23 PM | s5 | 200 | 200, `20261208.202732` | 200, 5 items | pizzaPocket / SLC only |
| 6:24:55 PM | s6 | 200 | 200, `20261208.202732` | 200, 5 items | pizzaPocket / SLC only |
| 6:26:27 PM | s7 | 200 | 200, `20261208.202732` | 200, 5 items | pizzaPocket / SLC only |
| 6:28:00 PM | s8 | 200 | 200, `20261208.202732` | 200, 5 items | pizzaPocket / SLC only |
| 6:29:32 PM | s9 | 200 | 200, `20261208.202732` | 200, 5 items | pizzaPocket / SLC only |
| 6:31:04 PM | s10 | 200 | 200, `20261208.202732` | 200, 5 items | pizzaPocket / SLC only |

**Baseline (6:16:44 PM MT):**
- Frontend: HTTP 200
- Backend: HTTP 200, version `20261208.202732`
- Menu (5 items): Veggie 0.0038, Pepperoni 0.0042, Margarita 0.0042,
  Crusty 0.0028, Charred Leopard 0.0099
- Franchises: only `pizzaPocket` with store `SLC`

**Across all 10 follow-up samples (through 6:31:04 PM MT):** every check was
identical to the baseline —
- response body hashes unchanged (frontend `a79b688356e42322`, backend
  `5966ee8b93a5ccca`, menu `4886045ca4f09e5d`, franchise `71f180c868963a67`)
- response headers unchanged
- frontend asset files unchanged (`/assets/index-CPMHpvyu.js`,
  `/assets/index-ClXdIQ-J.css`)
- backend version unchanged (`20261208.202732`)
- menu unchanged (same 5 items and prices)
- franchise list unchanged (only `pizzaPocket` / `SLC`)

**Latency** stayed normal throughout, with no errors and no spikes:
- Frontend: 0.04–0.12 s
- Backend root / menu / franchise: 0.47–0.85 s

## Result
**No visible change on our public site** during Kyle's attack window:
- No franchise or store was added or removed.
- No menu item or price changed.
- No redeploy (backend version unchanged, frontend assets unchanged).
- No outage or errors.

Our security posture, as seen from the outside, stayed in place the whole time:
- Backend response headers included **HSTS** (`strict-transport-security`),
  **`X-Frame-Options: DENY`**, **`X-Content-Type-Options: nosniff`**, and
  **`Referrer-Policy: no-referrer`**.
- The frontend's CSP `<meta>` tag (including `frame-ancestors 'none'`) was intact.
- A CORS check sending `Origin: https://example.com` did **not** return an
  `Access-Control-Allow-Origin` header.

## Inference
Public `GET` requests can only show changes to what the site serves publicly.
They **cannot reveal which endpoints Kyle hit**. For example:
- brute-force login attempts,
- attempts with the default admin credentials, and
- injection or header probes

would not change the menu, the franchise list, or the deployed version, so this
monitoring would not see them.

**Conclusion:** nothing Kyle did left a visible mark on our public site.
Reconstructing his exact attempts would require access to server-side logs
(CloudWatch or Grafana), which was not available during this test.

## Recommendation (for future tests)
Enable CloudWatch log access, or a Grafana Loki query path, so the defender can
see request-level activity (endpoints hit, status codes, source, timing) while a
partner is testing.
