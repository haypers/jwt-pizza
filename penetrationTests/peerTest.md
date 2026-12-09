# CS 329 Deliverable 12 — JWT Pizza Penetration Test Report

**Peer 1:** Hayden Perkes — https://pizza.ofthegoverned.com (backend https://pizza-service.ofthegoverned.com)

**Peer 2:** Kyle Agren — https://pizza.kyleagren.com (backend https://pizza-service.kyleagren.com)

Both peers started from the same root jwt-pizza repository. This is an authorized, instructor-assigned mutual penetration test on non-production course test services.

## Self attacks

### Peer 1 (Hayden Perkes) — self attacks on pizza.ofthegoverned.com

**Default Admin Credentials**

| Item | Result |
| --- | --- |
| Date | December 7, 2026 (MT) |
| Target | https://pizza-service.ofthegoverned.com/api/auth |
| Classification | A07:2021 — Identification and Authentication Failures |
| Severity | 4 - Critical |
| Description | **Succeeded.** The deployment still had the seeded default administrator account active with the well-known default password. A login with the default credentials returned `HTTP/1.1 200 OK`, a valid JWT, and a user object with `"roles":[{"role":"admin"}]`, giving full admin access to anyone who knows the jwt-pizza defaults. |
| Images | N/A (CLI evidence captured in the self-attack file `01-default-admin-credentials.md`) |
| Corrections | Recommended in the self-attack file (marked "not applied" there): rotate the default admin password to a strong unique secret, and ideally remove or rename the default seed account before and after any deploy. Status checked Dec 8, 2026 during the peer test: **fixed** — the default admin login now returns HTTP 401 on our backend. |

**No Login Rate Limiting / Brute Force**

| Item | Result |
| --- | --- |
| Date | December 7, 2026 (MT) |
| Target | https://pizza-service.ofthegoverned.com/api/auth |
| Classification | A07:2021 — Identification and Authentication Failures |
| Severity | 3 - High |
| Description | **Succeeded.** The login endpoint accepted unlimited password guesses against a known account with no lockout, throttling, CAPTCHA, or backoff. Burp Suite Community Intruder (Sniper) was run against `PUT /api/auth` with a small password wordlist in the `password` field. Every guess got an immediate response with no lockout; the correct password returned `200 OK` while the others returned error statuses, clearly distinguishing the hit. |
| Images | The self-attack file `02-no-login-rate-limiting.md` refers to a Burp Intruder results screenshot "submitted with the deliverable"; no screenshot file is stored with the source notes. |
| Corrections | Recommended in the self-attack file (marked "not applied" there): add rate limiting or account lockout on repeated failed logins (per-IP and per-account throttling with exponential backoff), and consider CAPTCHA after N failures. Status checked Dec 8, 2026 during the peer test: **still open** — 12 wrong logins against our backend all returned 401 with no `429`, lockout, or CAPTCHA. This is the one issue from the peer-test comparison still open on our site. |

**Price Tampering (Client-Supplied Price Trusted)**

| Item | Result |
| --- | --- |
| Date | December 7, 2026 (MT) |
| Target | https://pizza-service.ofthegoverned.com/api/order |
| Classification | A04:2021 — Insecure Design (also A08 — Software and Data Integrity Failures) |
| Severity | 4 - Critical |
| Description | **Succeeded.** The create-order endpoint trusted the `price` supplied by the client instead of recomputing it server-side from the menu. Authenticated as a newly registered diner, an order was submitted for a menu item whose real price is `0.0042` with a client-supplied price of `0.0001`. Result: `HTTP/1.1 200 OK`; the order was accepted and stored with `price: 0.0001`, and a JWT fulfillment token was issued for the under-priced order. |
| Images | N/A (CLI evidence captured in the self-attack file `03-price-tampering.md`) |
| Corrections | Recommended in the self-attack file (marked "not applied" there): never trust client-supplied prices — look up each item's authoritative price by `menuId` from the menu on the server, compute the order total server-side, and reject or ignore any client-provided price. The source files do not record whether this was later fixed on our site. |

**Verbose Error / Stack-Trace Disclosure**

| Item | Result |
| --- | --- |
| Date | December 7, 2026 (MT) |
| Target | https://pizza-service.ofthegoverned.com/api/franchise |
| Classification | A05:2021 — Security Misconfiguration |
| Severity | 2 - Medium |
| Description | **Succeeded.** A forbidden action returned a full server stack trace that leaks internal file paths and code structure. As a non-admin diner, a franchise-create request (`POST /api/franchise`) returned `HTTP/1.1 403` with a body containing a full stack trace, including an internal path such as `/usr/src/app/routes/franchiseRouter.js:88`. |
| Images | N/A (CLI evidence captured in the self-attack file `04-stack-trace-disclosure.md`) |
| Corrections | Recommended in the self-attack file (marked "not applied" there): disable detailed error output in production — return a generic error message to clients and log the stack trace server-side only. Status checked Dec 8, 2026 during the peer test: **fixed** — the same malformed-JSON request to our backend returns only `{"message":"invalid json"}` with no stack trace or file paths. |

**Missing Security Headers**

| Item | Result |
| --- | --- |
| Date | December 7, 2026 (MT) |
| Target | https://pizza.ofthegoverned.com |
| Classification | A05:2021 — Security Misconfiguration |
| Severity | 1 - Low |
| Description | **Succeeded.** Frontend responses omitted standard hardening headers, leaving the site more exposed to clickjacking, MIME sniffing, and protocol-downgrade risks. `curl -I https://pizza.ofthegoverned.com` showed no `Strict-Transport-Security` (HSTS), `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, or `Referrer-Policy`. |
| Images | N/A (CLI evidence captured in the self-attack file `05-missing-security-headers.md`) |
| Corrections | Recommended in the self-attack file (marked "not applied" there): add the standard security headers (HSTS, CSP, X-Frame-Options / `frame-ancestors`, X-Content-Type-Options: nosniff, Referrer-Policy) at the CDN/frontend layer. Status checked Dec 8, 2026 during the peer test: **fixed** — our backend sends HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, and a `Permissions-Policy`, and our frontend ships a CSP meta tag including `frame-ancestors 'none'`. |

### Peer 2 (Kyle Agren) — self attacks on pizza.kyleagren.com

_To be provided by Kyle Agren and merged before submission (5 attack records)._

## Peer attacks

### Peer 1 (Hayden Perkes) attacks on Peer 2 (Kyle Agren)

**Default Admin Credentials**

| Item | Result |
| --- | --- |
| Date | December 8, 2026 (MT) |
| Target | https://pizza-service.kyleagren.com (backend) |
| Classification | A07:2021 — Identification and Authentication Failures |
| Severity | 4 - Critical |
| Description | **Succeeded.** The seeded default administrator account from the base jwt-pizza repository had never been changed. Logging in with it returned `HTTP/2 200` and a valid session token with the `admin` role, granting full administrative control (create/delete franchises and stores, edit the menu, manage users). A wrong password for the same account returned 404, confirming the default was the live credential. As proof of control, the admin token was used to create a marker franchise `PENTEST-POC-Hayden-Dec8` (id 3) and, under it, a store `PENTEST-POC-Store` (id 4) that is selectable in the site's store dropdown. Nothing of Kyle's was deleted or altered; both markers were left in place as proof. |
| Images | N/A (curl output captured in `attacks/01-default-admin-credentials.md`) |
| Corrections | Suggested for the site owner: change the default admin password to a strong unique value (and rotate the seeded account), or remove the seeded admin after first setup. Not applied by the tester — remediation is Kyle's responsibility. Our site (ofthegoverned.com): fixed. |

**No Login Rate Limiting (Brute Force)**

| Item | Result |
| --- | --- |
| Date | December 8, 2026 (MT) |
| Target | https://pizza-service.kyleagren.com/api/auth |
| Classification | A07:2021 — Identification and Authentication Failures |
| Severity | 3 - High |
| Description | **Succeeded.** The login endpoint applies no rate limiting, throttling, or account lockout. An initial probe of 10 wrong-password logins all returned 404 with no `429`, lockout, CAPTCHA, or increasing delay. It was then escalated to 500 login attempts paced at roughly one request every 120 ms over about a minute (spread out to avoid any traffic or AWS cost spike). Result: 500 × HTTP 404, 0 × 429, 0 × other — no rate limiting even at scale. |
| Images | N/A (curl output captured in `attacks/02-no-login-rate-limiting.md`; raw status codes for the 500-attempt run in `attacks/ratelimit_run.txt`) |
| Corrections | Suggested for the site owner: add rate limiting / exponential backoff on `/api/auth` (e.g. express-rate-limit) and temporary lockout after a threshold of failed attempts per account/IP. Our site (ofthegoverned.com): same issue — still open. |

**Verbose Error / Stack-Trace Disclosure**

| Item | Result |
| --- | --- |
| Date | December 8, 2026 (MT) |
| Target | https://pizza-service.kyleagren.com |
| Classification | A05:2021 — Security Misconfiguration |
| Severity | 2 - Medium |
| Description | **Succeeded.** Sending a malformed JSON body to `PUT /api/auth` caused the server to return the full Node.js exception, including the stack trace. This leaks the server's absolute file paths (`/usr/src/app/...`), the framework/middleware in use (body-parser, raw-body), and internal structure — useful reconnaissance for an attacker. |
| Images | N/A (curl output captured in `attacks/03-error-stack-trace-disclosure.md`) |
| Corrections | Suggested for the site owner: set `NODE_ENV=production` and/or add a global error handler that returns a generic message and status code and never serializes `err.stack` in responses. Our site (ofthegoverned.com): fixed. |

**Privilege Escalation via Role Injection (Mass Assignment)**

| Item | Result |
| --- | --- |
| Date | December 8, 2026 (MT) |
| Target | https://pizza-service.kyleagren.com (backend) |
| Classification | A04:2021 — Insecure Design (with A01:2021 — Broken Access Control) |
| Severity | 0 - Unsuccessful |
| Description | **Defended (failed).** Attempted to register a brand-new account that already holds the `admin` role by injecting a `"roles":[{"role":"admin"}]` field into the `POST /api/auth` registration body. The injected admin role was ignored and the account was created as a plain `diner` (id 9). No privilege escalation occurred. (The attack file notes the potential impact would have been 4 - Critical had it worked.) |
| Images | N/A (curl output captured in `attacks/06-privilege-escalation-role-injection.md`) |
| Corrections | None needed — already defended. The attack file recommends continuing to ignore client-supplied roles server-side and always assigning the default `diner` role on registration, with admin roles grantable only through an authenticated admin action. Our site (ofthegoverned.com): not vulnerable (same behavior). |

**Broken Access Control / IDOR**

| Item | Result |
| --- | --- |
| Date | December 8, 2026 (MT) |
| Target | https://pizza-service.kyleagren.com (backend) |
| Classification | A01:2021 — Broken Access Control |
| Severity | 0 - Unsuccessful |
| Description | **Defended (failed).** Using a regular authenticated diner's session, attempted admin-only actions and an IDOR on another user's account. `POST /api/franchise` (create a franchise) returned HTTP 403; `PUT /api/order/menu` (add/replace a menu item) returned HTTP 403; `PUT /api/user/1` (modify the admin user) returned HTTP 403 with `{"message":"unauthorized"}`. All admin-only and cross-user actions were rejected for a diner token. (The attack file notes the potential impact would have been 4 - Critical had it worked.) |
| Images | N/A (curl output captured in `attacks/07-broken-access-control-idor.md`) |
| Corrections | None needed — already defended. The attack file recommends continuing to enforce admin-only middleware on franchise and menu routes and ownership/admin checks on user routes. Our site (ofthegoverned.com): not vulnerable (same three requests all returned 403). |

### Peer 2 (Kyle Agren) attacks on Peer 1 (Hayden Perkes)

_To be provided by Kyle Agren and merged before submission (5 attack records)._

## Combined summary of learnings

Both peers started from the same root jwt-pizza repository, so most findings came from a shared set of common weaknesses: default seeded admin credentials, no rate limiting on login, verbose error output, missing security headers, client-trusted order prices, and access-control checks around roles and user records. Testing our own deployment first (December 7, 2026) found all five of our self attacks successful — default admin credentials (4), price tampering (4), no login rate limiting (3), stack-trace disclosure (2), and missing security headers (1) — and gave us a checklist to reuse against Kyle's deployment the next day.

On Kyle's site (December 8, 2026), three of the five reported peer attacks succeeded: default admin credentials (4), no login rate limiting (3), and stack-trace disclosure (2). The default-admin attack was the most serious: it gave full administrative control, which we demonstrated with a clearly labeled marker franchise and store left in place as proof, without deleting or altering anything of Kyle's. Kyle had defended the two access-control attempts — role injection at registration and broken access control / IDOR — and his site also blocked price tampering and SQL injection on login in separate attempts. On our own site, the follow-up checks recorded during the peer test show that the default admin credentials, stack-trace disclosure, missing security headers, role injection, and access-control/IDOR issues are fixed or not vulnerable; the one issue still open on our site is login rate limiting, which is on the list to fix. Whether our price-tampering finding was later fixed is not recorded in the source files.

The 0–4 severity scale was valuable because it separates attacks that failed (0 - Unsuccessful) from successful findings by impact, so defended attempts can still be documented as tested strategies without being counted as vulnerabilities, while the successful findings are ranked so remediation can be prioritized — starting with the default admin credentials and login rate limiting.

_Kyle Agren will add his learnings when the two halves of this report are merged._

## Peer star rating

Hayden will give Kyle a star rating in the Pizza Factory, using the assignment's 1–5 star scale:

- ⭐: Peer did not respond sufficiently to collaborate.
- ⭐⭐: Coordination meeting was scheduled and held.
- ⭐⭐⭐: Peer's website was available for attack.
- ⭐⭐⭐⭐: Peer attacked your website.
- ⭐⭐⭐⭐⭐: Peer made a significant effort to both harden their website and attack yours.

**Rating for Kyle Agren:** _(to be finalized in the Pizza Factory)_
