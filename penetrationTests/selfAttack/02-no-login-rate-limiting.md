# Finding 2 — No Login Rate Limiting / Brute Force Possible

- **Date:** December 7, 2026 (MT)
- **Target:** https://pizza-service.ofthegoverned.com/api/auth
- **OWASP:** A07:2021 — Identification and Authentication Failures
- **Severity:** 3 (High)

## Description
The login endpoint accepts unlimited password guesses against a known account with no lockout, throttling, CAPTCHA, or backoff. This makes online password brute-forcing feasible.

## Evidence
Ran Burp Suite Community **Intruder** (Sniper) against `PUT /api/auth` with a small password wordlist, placing the payload in the `password` field for `a@jwt.com`. Every guess received an immediate response with no lockout; the correct password returned `200 OK` while the rest returned error statuses, clearly distinguishing the hit.

*(See Burp Intruder results screenshot submitted with the deliverable.)*

## Correction
`PUT`/`POST /api/auth` are rate-limited per IP (40/min in production). Ten failed logins for the same email in 15 minutes return HTTP 429.
