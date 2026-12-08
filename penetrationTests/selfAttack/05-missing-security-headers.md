# Finding 5 — Missing Security Headers

- **Date:** December 7, 2026 (MT)
- **Target:** https://pizza.ofthegoverned.com
- **OWASP:** A05:2021 — Security Misconfiguration
- **Severity:** 1 (Low)

## Description
The frontend responses omit standard hardening headers, leaving the site more exposed to clickjacking, MIME sniffing, and protocol-downgrade risks.

## Evidence
```
curl -I https://pizza.ofthegoverned.com
```
Missing from the response: `Strict-Transport-Security` (HSTS), `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, and `Referrer-Policy`.

## Correction
The API sets HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy`. CORS only allowlists `https://pizza.ofthegoverned.com`. The frontend HTML includes a CSP meta tag; production sourcemaps are disabled.
