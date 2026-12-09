# CS 329 Deliverable 12 — JWT Pizza Penetration Test Report

**Peer 1:** Hayden Perkes — https://pizza.ofthegoverned.com (backend https://pizza-service.ofthegoverned.com)

**Peer 2:** Kyle Agren — https://pizza.kyleagren.com (backend https://pizza-service.kyleagren.com)

## Self attacks

### Peer 1 (Hayden Perkes) — self attacks

### Attack Record 1: Default Admin Credentials

- **Date:** December 7, 2026 (MT)
- **Target:** https://pizza-service.ofthegoverned.com/api/auth
- **Classification:** A07:2021 — Identification and Authentication Failures
- **Description:** Succeeded. The seeded default administrator login returned `HTTP/1.1 200 OK` with an admin JWT. `a@jwt.com` / `admin` is the documented default seed from the shared base jwt-pizza repo, so only someone who knows that repo would know it.
- **Corrections:** Rotate the default admin password. Fixed — checked Dec 8, 2026 during the peer test, the default admin login now returns HTTP 401.

---

### Attack Record 2: No Login Rate Limiting / Brute Force

- **Date:** December 7, 2026 (MT)
- **Target:** https://pizza-service.ofthegoverned.com/api/auth
- **Classification:** A07:2021 — Identification and Authentication Failures
- **Description:** Succeeded. Burp Suite Intruder sent a wordlist to `PUT /api/auth` for a known account; every guess got an immediate response with no lockout.
- **Corrections:** Add rate limiting and account lockout on repeated failed logins. Still open — checked Dec 8, 2026 during the peer test, 12 wrong logins all returned 401 with no `429` or lockout.

---

### Attack Record 3: Price Tampering (Client-Supplied Price Trusted)

- **Date:** December 7, 2026 (MT)
- **Target:** https://pizza-service.ofthegoverned.com/api/order
- **Classification:** A04:2021 — Insecure Design (also A08 — Software and Data Integrity Failures)
- **Description:** Succeeded. A diner's order with a client-supplied price of `0.0001` for an item whose real price is `0.0042` was accepted (`HTTP/1.1 200 OK`) and stored at `0.0001`.
- **Corrections:** Price each item server-side from the menu by `menuId` and ignore client-provided prices. Fixed — on Dec 8, 2026, Kyle tried to set a pizza's price from the console on our site and was unsuccessful.

---

### Attack Record 4: Verbose Error / Stack-Trace Disclosure

- **Date:** December 7, 2026 (MT)
- **Target:** https://pizza-service.ofthegoverned.com/api/franchise
- **Classification:** A05:2021 — Security Misconfiguration
- **Description:** Succeeded. As a non-admin diner, `POST /api/franchise` returned `HTTP/1.1 403` with a full stack trace that includes a path like `/usr/src/app/routes/franchiseRouter.js:88`. It leaks file paths, not customer data.
- **Corrections:** Return a generic error message to clients and log stack traces server-side. Fixed — checked Dec 8, 2026 during the peer test, the same request returns only `{"message":"invalid json"}`.

---

### Attack Record 5: Missing Security Headers

- **Date:** December 7, 2026 (MT)
- **Target:** https://pizza.ofthegoverned.com
- **Classification:** A05:2021 — Security Misconfiguration
- **Description:** Succeeded. `curl -I https://pizza.ofthegoverned.com` showed none of the standard security headers (HSTS, CSP, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`).
- **Corrections:** Add the standard security headers at the CDN/frontend layer. Fixed — checked Dec 8, 2026 during the peer test, our backend sends HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and `Referrer-Policy: no-referrer`, and our frontend ships a CSP with `frame-ancestors 'none'`.

---

### Peer 2 (Kyle Agren) — self attacks

### Attack Record 1: Login with curl without password

- **Date:** December 7, 2026
- **Target:** pizza-service.kyleagren.com
- **Classification:** Identification & Authentication Failures
- **Description:** Was able to log in by curling the login as an admin without using a password.
- **Corrections:** Login (PUT /api/auth) now requires both an email and a password and returns 400 if either is missing. Before, getUser skipped the password check when no password was sent, so an email alone was enough to get a token.

---

### Attack Record 2: Attempt to inject SQL

- **Date:** December 7, 2026
- **Target:** pizza-service.kyleagren.com
- **Classification:** Injection
- **Description:** All users were overwritten in the DB
- **Corrections:** Changed updateUser to use parameterized queries (? placeholders) instead of building the UPDATE statement out of user input. The injected name closed the string and commented out the WHERE id= clause, so the update hit every user. updateUser now also returns the updated user by id. I also found and fixed a second injection point in GET /api/franchise: page and limit were put straight into the LIMIT/OFFSET clause. They are now converted to whole numbers, and limit is capped at 100. Restored the admin account and deleted the attacker-modified users through the API.

---

### Attack Record 3: Try to delete franchise while not authenticated

- **Date:** December 7, 2026
- **Target:** pizza-service.kyleagren.com
- **Classification:** Broken Access Control
- **Description:** Able to delete franchise while unauthenticated
- **Corrections:** DELETE /api/franchise/:franchiseId now requires a valid token (authenticateToken) and the Admin role, and returns 403 otherwise. Recreated the deleted franchise and its store.

---

### Attack Record 4: Try to change the price of a pizza in the console

- **Date:** December 7, 2026
- **Target:** pizza-service.kyleagren.com
- **Classification:** Insecure Design
- **Description:** Was able to order a pizza and set my own price in the console ($0). Also discovered a bug that you can order pizza if there are no franchises through the console
- **Corrections:** Order items are now priced from the menu table. The price and description in the request are ignored, and an unknown menuId returns 400. The order sent to the pizza factory and returned to the client is built from those menu rows, not from the request body.

---

### Attack Record 5: Try to get API info we shouldn't be able to access

- **Date:** December 7, 2026
- **Target:** pizza-service.kyleagren.com
- **Classification:** Security Misconfiguration
- **Description:** You can get a lot of info out of the api/docs
- **Corrections:** Removed the database host from the config section of /api/docs. Also masked the database password in the "Error initializing database" log message.

---

## Peer attacks

### Peer 1 (Hayden Perkes) attacks on Peer 2 (Kyle Agren)

### Attack Record 1: Privilege Escalation via Role Injection (Mass Assignment)

- **Date:** December 8, 2026 (MT)
- **Target:** https://pizza-service.kyleagren.com (backend)
- **Classification:** A04:2021 — Insecure Design (with A01:2021 — Broken Access Control)
- **Description:** Unsuccessful — defended. Injecting `"roles":[{"role":"admin"}]` into the `POST /api/auth` registration body was ignored, and the account was created as a plain `diner`.
- **Corrections:** None needed — already defended. Keep ignoring client-supplied roles on registration. Our site (ofthegoverned.com): not vulnerable (same behavior).

---

### Attack Record 2: Broken Access Control / IDOR

- **Date:** December 8, 2026 (MT)
- **Target:** https://pizza-service.kyleagren.com (backend)
- **Classification:** A01:2021 — Broken Access Control
- **Description:** Unsuccessful — defended. With a regular diner's session, `POST /api/franchise`, `PUT /api/order/menu`, and `PUT /api/user/1` all returned HTTP 403.
- **Corrections:** None needed — already defended. Keep admin-only and ownership checks on those routes. Our site (ofthegoverned.com): not vulnerable (same three requests returned 403).

---

### Attack Record 3: Default Admin Credentials

- **Date:** December 8, 2026 (MT)
- **Target:** https://pizza-service.kyleagren.com (backend)
- **Classification:** A07:2021 — Identification and Authentication Failures
- **Description:** Succeeded. The seeded default administrator login returned `HTTP/2 200` and an admin session token; as proof, it created a marker franchise `PENTEST-POC-Hayden-Dec8` (id 3) and store `PENTEST-POC-Store` (id 4) (nothing of Kyle's altered). `a@jwt.com` / `admin` is the documented default seed from the shared base jwt-pizza repo, so only someone who knows that repo would know it.
- **Corrections:** Suggested for the site owner: change the default admin password or remove the seeded admin after first setup. Our site (ofthegoverned.com): fixed — the default admin login returns HTTP 401.

---

### Attack Record 4: No Login Rate Limiting (Brute Force)

- **Date:** December 8, 2026 (MT)
- **Target:** https://pizza-service.kyleagren.com/api/auth
- **Classification:** A07:2021 — Identification and Authentication Failures
- **Description:** Succeeded. 500 paced wrong-password logins to `/api/auth` all returned HTTP 404, with no `429` or lockout. No credentials were obtained; this missing control would enable brute force.
- **Corrections:** Suggested for the site owner: add rate limiting and temporary lockout on `/api/auth`. Our site (ofthegoverned.com): same issue — still open, and on our list to fix.

---

### Attack Record 5: Verbose Error / Stack-Trace Disclosure

- **Date:** December 8, 2026 (MT)
- **Target:** https://pizza-service.kyleagren.com
- **Classification:** A05:2021 — Security Misconfiguration
- **Description:** Succeeded. A malformed JSON body sent to `PUT /api/auth` returned the full Node.js stack trace, leaking server file paths (`/usr/src/app/...`). It leaks file paths, not customer data.
- **Corrections:** Suggested for the site owner: use a global error handler that returns a generic message and never includes `err.stack`. Our site (ofthegoverned.com): fixed.

---

### Peer 2 (Kyle Agren) attacks on Peer 1 (Hayden Perkes)

### Attack Record 1: Login with curl without password

- **Date:** December 8, 2026
- **Target:** https://pizza-service.ofthegoverned.com
- **Classification:** Identification and Authentication Failures
- **Description:** Tried to log in with curl only using the email, but did not get authenticated successfully, received a response that a password is required.
- **Corrections:** None needed.

---

### Attack Record 2: Attempt to inject SQL

- **Date:** December 8, 2026
- **Target:** https://pizza-service.ofthegoverned.com
- **Classification:** Injection
- **Description:** Attempted to inject SQL to rename all the users in the DB, but was rebuffed by authorization
- **Corrections:** None needed

---

### Attack Record 3: Try to delete franchise while not authenticated

- **Date:** December 8, 2026
- **Target:** https://pizza-service.ofthegoverned.com
- **Classification:** Broken Access Control
- **Description:** Tried to delete a franchise while not being authenticated, but was unsuccessful.
- **Corrections:** None necessary.

---

### Attack Record 4: Try to change the price of a pizza in the console

- **Date:** December 8, 2026
- **Target:** https://pizza-service.ofthegoverned.com
- **Classification:** Insecure Design
- **Description:** Tried to set the price of the pizza from the console, but was unsuccessful
- **Corrections:** None necessary.

---

### Attack Record 5: Try to get API info we shouldn't be able to access

- **Date:** December 8, 2026
- **Target:** https://pizza-service.ofthegoverned.com
- **Classification:** Security Misconfiguration
- **Description:** Tried to access the API docs in search of credentials / user information, but all PII was stripped out and example user details were all that was available
- **Corrections:** None necessary.

---

## Combined summary of learnings

Hayden and Kyle both started from the same root jwt-pizza repository, so our self attacks turned up many of the same kinds of weaknesses in the shared base code: authentication gaps, SQL injection, price tampering, access-control checks, and information disclosure. Each of us found and fixed issues on our own deployment. Kyle found and fixed a login that accepted an email without a password, SQL injection in user updates and the franchise list, unauthenticated franchise deletion, price tampering, and database details exposed through `/api/docs`. Hayden found and fixed default admin credentials, price tampering, stack-trace disclosure, and missing security headers.

When we attacked each other's sites, most attempts ran into defenses the other had already hardened. All five of Kyle's attacks on Hayden's site were unsuccessful: login without a password, SQL injection, unauthenticated franchise deletion, price tampering, and API docs disclosure. Two of Hayden's five attacks on Kyle's site were also defended — role injection at registration and broken access control / IDOR — and Kyle's site likewise blocked price tampering and SQL injection on login in separate attempts. The three that succeeded on Kyle's site were lower-impact: the default seed admin credentials (`a@jwt.com` / `admin`, documented in the shared base repo), missing login rate limiting, and stack-trace disclosure. No customer data was exposed and the default credential is only useful to someone who knows the shared base repo.

Our one remaining gap is login rate limiting, which both sites lacked and which is on our list to fix. Working from a shared codebase made it easy to see what each of us chose to harden, and testing both our own site and a partner's showed that documenting failed attacks is just as useful as documenting successful ones.
