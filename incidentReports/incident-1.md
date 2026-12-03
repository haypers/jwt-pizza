# Incident: 2026-12-03 11-15-17

All times below are America/Denver (Mountain Time, UTC-7) unless noted.

## Summary

Between **11:15:17 AM** and **11:16:45 AM** on **Thursday, December 3, 2026**, every pizza order to my JWT Pizza service failed. `POST /api/order` returned HTTP 500 with the message `Failed to fulfill order at factory` and no JWT. The JWT Pizza Factory (the vendor) had injected its `fail` chaos type for my API key, so factory calls returned HTTP 500 with `{ message: "chaos monkey", reportUrl }`.

My box watcher detected the first failure at **11:15:17 AM**, at the same moment the request completed, and paged me by email and chat about 30 seconds later. Grafana moved to Alerting at **11:15:40 AM**. I diagnosed the incident from the Pizza Dashboard, opened the factory `reportUrl` myself around **11:16:30 AM**, and the next factory request at **11:16:45 AM** succeeded with a valid JWT. User-visible impact lasted **1 minute 28 seconds**. This was a high-severity but short-lived incident: 100% of order attempts failed while the chaos was active. No application code changes were required.

## Detection

Detection was effectively immediate. The first failing order completed at **11:15:17.055 AM**.

At the next Grafana evaluation (**11:15:40 AM**, 23 seconds after onset) these rules transitioned from Normal to Alerting:

- `JWT Pizza CHAOS - followLinkToEndChaos in API responses` (`ag64llcaqf01sb`)
- `JWT Pizza CHAOS - factory reportUrl seen` (`eg64llc3g7nr4c`)
- `JWT Pizza - pizza creation failures` (`fg64llcho4um8c`; 1 non-200 factory response in 2 minutes)

Those alerts created IRM groups **#10** (11:15:42 AM), **#11** (11:15:46 AM), and **#12** (11:15:50 AM). The existing `JWT Pizza Chaos` rule (`bg64fskxjqtq8d`; 4 HTTP 5xx in 2 minutes) went Pending at 11:15:40 AM, then Alerting at **11:16:40 AM** once Grafana counted 4 matching 5xx lines, creating IRM group **#13** at 11:16:44 AM.

Time-to-detection was under one second for the first observed failure. Synthetic traffic was already running every 30–60 seconds, and the first request after chaos began was caught.

## Impact

For **1 minute 28 seconds**, between **11:15:17 AM and 11:16:45 AM** (18:15:17Z–18:16:45Z) on **12/03/2026**, pizza creation failed

Grafana Loki recorded **4** failed `POST /api/order` requests and **4** matching factory calls in that window. All four were HTTP 500, returned `Failed to fulfill order at factory` at the service, and included a factory body of `{ message: "chaos monkey", reportUrl }` with no JWT:

| Time (MT) | Source (inferred from cadence) |
| --- | --- |
| 11:15:17.055 AM | Box watcher (30-second order loop) |
| 11:15:45.045 AM | Grafana Synthetic Monitoring MultiHTTP check 12191 (60-second interval) |
| 11:15:47.187 AM | Box watcher |
| 11:16:17.298 AM | Box watcher |

Those 4 requests are 100% of order attempts during the outage. In the surrounding 15-minute Loki window (11:10–11:25 AM) every other `POST /api/order` followed the same 30-second watcher and 60-second synthetic-check cadence, and there were no other HTTP 5xx responses. I did not find additional failed orders from other clients. Menu and other non-order endpoints continued to return 200. No customer support tickets were raised.

## Timeline

All times are America/Denver (Mountain Time, UTC-7). UTC is included for correlation with Grafana and Loki.

| Time (MT) | UTC | Event |
| --- | --- | --- |
| 11:14:44 AM | 18:14:44Z | Last successful synthetic order (check 12191) before the incident. |
| 11:14:47 AM | 18:14:47Z | Last successful watcher order before the incident. |
| 11:15:17 AM | 18:15:17Z | First failing order. Factory returned 500 `chaos monkey` with a `reportUrl`. Service returned 500 `Failed to fulfill order at factory` with no JWT. Watcher paged; IRM group **#9** created. |
| 11:15:40 AM | 18:15:40Z | Grafana state history: `followLinkToEndChaos`, `factory reportUrl seen`, and `pizza creation failures` went Normal → Alerting. `JWT Pizza Chaos` went Normal → Pending (1 of 4 5xx). Server AI Watchdog identified the link and notified me of its presence. |
| 11:15:42 AM | 18:15:42Z | IRM group **#10** created (`followLinkToEndChaos in API responses`). |
| 11:15:45 AM | 18:15:45Z | Second failing order (synthetic check 12191). |
| 11:15:46 AM | 18:15:46Z | IRM group **#11** created (`factory reportUrl seen`). |
| 11:15:47 AM | 18:15:47Z | Third failing order (watcher). |
| 11:15:50 AM | 18:15:50Z | IRM group **#12** created (`pizza creation failures`). |
| ~11:16 AM | ~18:16Z | I acknowledged the pages, opened the Pizza Dashboard, and diagnosed the `fail` chaos from the Incident row (factory logs showing `reportUrl`). |
| 11:16:17 AM | 18:16:17Z | Fourth and last failing order (watcher). |
| ~11:16:30 AM | ~18:16:30Z | I opened the factory `reportUrl` from the error response. I did not change any application code. |
| 11:16:40 AM | 18:16:40Z | `JWT Pizza Chaos` went Pending → Alerting (Grafana value A=4, four 5xx in 2 minutes). |
| 11:16:44 AM | 18:16:44Z | IRM group **#13** created (`JWT Pizza Chaos`). |
| 11:16:45 AM | 18:16:45Z | First successful order after the fix (synthetic check 12191), HTTP 200 with a valid JWT. Impact ended. |
| 11:16:47 AM | 18:16:47Z | First successful watcher order after the fix (valid JWT). A reload of the fix URL returned `{"message":"No chaos currently executing"}`. |
| 11:18:40 AM | 18:18:40Z | `JWT Pizza Chaos` and `pizza creation failures` returned to Normal (NoData). |
| 11:18:44 AM | 18:18:44Z | IRM group **#13** resolved. |
| 11:19:07 AM | 18:19:07Z | IRM group **#9** resolved. |
| 11:19:50 AM | 18:19:50Z | IRM group **#12** resolved. |
| 11:21:40 AM | 18:21:40Z | `followLinkToEndChaos` and `factory reportUrl seen` returned to Normal (NoData). |
| 11:21:42 AM | 18:21:42Z | IRM group **#10** resolved. |
| 11:21:46 AM | 18:21:46Z | IRM group **#11** resolved. All incident alert groups were then resolved. |

## Response

I was on call and watching email and actively at my desk. After the 11:15:17 AM page I was on the incident within about a minute. I used the Pizza Dashboard Incident row to confirm this was factory fail, reviewed the note about the link form my watchdog, then opened the `reportUrl` from the factory response myself around 11:16:30 AM.

IRM also sent email from the `jwt-pizza-chaos` escalation chain (including repeating `oncall@` mail until groups resolved). I did not need to escalate to anyone else. Alerts and IRM groups cleared on their own after traffic returned to normal; I did not change alert rules during the incident.

## Root cause

The root cause was instructor-injected chaos in the JWT Pizza Factory, the upstream vendor, targeted at my factory API key. The chaos type was `fail`: the factory answered order requests with HTTP 500 and `{ message: "chaos monkey", reportUrl }`.

My service behaved correctly. It logged the factory response, returned HTTP 500 `Failed to fulfill order at factory` to clients, and did not issue a JWT. Nothing in jwt-pizza or jwt-pizza-service needed to change in order to restore service. The action required to end this class of incident is to follow the factory `reportUrl`.

## Resolution

I restored service by opening the `reportUrl` included in the factory error response and in the HTTP logs.

## Prevention

I plan to use the data from this experience to better train my watchdog and to setup more specialized notifiactons.

