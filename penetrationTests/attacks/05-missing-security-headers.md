# Attack 05 — Missing Security Headers (Clickjacking / Transport)

- **Date:** Dec 8, 2026 (Mountain Time)
- **Tester:** Hayden Perkes
- **Targets:** https://pizza.kyleagren.com (frontend), https://pizza-service.kyleagren.com (backend)
- **OWASP 2021:** A05 — Security Misconfiguration
- **Severity:** 1 (Low)
- **Result:** SUCCESS

## Description
Neither the frontend nor the backend sends standard browser security headers.
Missing `X-Frame-Options` / CSP `frame-ancestors` means the site can be embedded
in an attacker's iframe for clickjacking. Missing `Strict-Transport-Security`
(HSTS) allows downgrade/SSL-strip scenarios, missing `X-Content-Type-Options:
nosniff` allows MIME sniffing, and there is no `Content-Security-Policy` to
limit XSS/injection.

## Evidence
```
$ curl -sI https://pizza-service.kyleagren.com/ | grep -iE \
    'content-security|x-frame|x-content|strict-transport|referrer'
(no matches)

$ curl -sI https://pizza.kyleagren.com/ | grep -iE \
    'content-security|x-frame|x-content|strict-transport|referrer'
(no matches)
```
No CSP, X-Frame-Options, X-Content-Type-Options, HSTS, or Referrer-Policy on
either host.

## Suggested Correction (for the site owner)
Add `helmet()` on the backend and set security headers (CSP with
`frame-ancestors 'none'`, HSTS, `X-Content-Type-Options: nosniff`,
`Referrer-Policy`) on the frontend via CloudFront response-headers policy.

## Our repo (ofthegoverned.com) status
FIXED. Our backend sends `Strict-Transport-Security`, `X-Frame-Options: DENY`,
`X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, and a
`Permissions-Policy`; our frontend ships a `Content-Security-Policy` meta tag
(including `frame-ancestors 'none'`). Not vulnerable.
