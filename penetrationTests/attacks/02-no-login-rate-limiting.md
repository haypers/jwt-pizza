# Attack 02 — No Login Rate Limiting (Brute Force)

- **Date:** Dec 8, 2026 (Mountain Time)
- **Tester:** Hayden Perkes
- **Target:** https://pizza-service.kyleagren.com/api/auth
- **OWASP 2021:** A07 — Identification and Authentication Failures
- **Severity:** 3 (High)
- **Result:** SUCCESS

## Description
The login endpoint applies no rate limiting, throttling, or account lockout.
Repeated failed authentication attempts against a single account are all
served normally, so an attacker can brute-force credentials offline-style at
full speed. An initial 10-attempt probe is shown below; it was later escalated
to 500 paced attempts (see the Escalation section) to confirm the result holds
at scale, paced to avoid any AWS cost spike.

## Evidence
```
$ for i in $(seq 1 10); do
    curl -s -o /dev/null -w "%{http_code} " -X PUT \
      https://pizza-service.kyleagren.com/api/auth \
      -H 'Content-Type: application/json' \
      -d '{"email":"a@jwt.com","password":"wrongpw'$i'"}'
  done

404 404 404 404 404 404 404 404 404 404
```
No `429 Too Many Requests`, no lockout, no CAPTCHA, no increasing delay after
repeated failures.

## Suggested Correction (for the site owner)
Add rate limiting / exponential backoff on `/api/auth` (e.g. express-rate-limit)
and temporary lockout after a threshold of failed attempts per account/IP.

## Our repo (ofthegoverned.com) status
SAME ISSUE. 12 wrong logins against our backend all returned 401 with no
`429`, no lockout, and no CAPTCHA (responses are slow due to bcrypt hashing,
but that is not rate limiting). Our site is also vulnerable — this is on the
list for Grok Build to fix.

## Escalation: 500 paced attempts
To go beyond the small 10-attempt sample above, a larger run of **500 login
attempts** was sent against `PUT /api/auth`, paced at roughly one request every
120 ms over about a minute (deliberately spread out so there was no traffic
spike and no AWS cost spike for the site owner).

```
$ sort ratelimit_run.txt | uniq -c
    500 404

$ grep -c '^429' ratelimit_run.txt
0
```

Status distribution: **500 × HTTP 404** (wrong credentials), 0 × 429, 0 × other.
There were **zero `429 Too Many Requests` responses and no lockout**, confirming
the endpoint has no rate limiting even at scale — 500 guesses in a minute were
all served normally.
