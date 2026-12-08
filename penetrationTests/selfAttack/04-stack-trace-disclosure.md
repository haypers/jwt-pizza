# Finding 4 — Verbose Error / Stack-Trace Disclosure

- **Date:** December 7, 2026 (MT)
- **Target:** https://pizza-service.ofthegoverned.com/api/franchise
- **OWASP:** A05:2021 — Security Misconfiguration
- **Severity:** 2 (Medium)

## Description
A forbidden action returns a full server stack trace that leaks internal file paths and code structure, aiding an attacker's reconnaissance.

## Evidence
As a non-admin diner, attempted to create a franchise:
```
POST /api/franchise
Authorization: Bearer <diner token>
Content-Type: application/json
```
Result: `HTTP/1.1 403` with a response body containing a full stack trace, including an internal path such as `/usr/src/app/routes/franchiseRouter.js:88`.

## Correction (not applied)
Disable detailed error output in production. Return a generic error message to clients and log the stack trace server-side only.
