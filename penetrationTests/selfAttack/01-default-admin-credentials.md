# Finding 1 — Default Admin Credentials

- **Date:** December 7, 2026 (MT)
- **Target:** https://pizza-service.ofthegoverned.com/api/auth
- **OWASP:** A07:2021 — Identification and Authentication Failures
- **Severity:** 4 (Critical)

## Description
The deployment ships with the default seeded administrator account still active and using the well-known default password. Anyone who knows the jwt-pizza defaults gets full admin access.

## Evidence
Login request with the default credentials:
```
PUT /api/auth HTTP/1.1
Host: pizza-service.ofthegoverned.com
Content-Type: application/json

{"email":"a@jwt.com","password":"admin"}
```
Result: `HTTP/1.1 200 OK`, a valid JWT is returned, and the user object shows `"roles":[{"role":"admin"}]`.

## Correction
Do not treat `a@jwt.com` / `admin` as a production password. After deploy, rotate that account (or replace it) and clear the `auth` table so old JWTs die. Login now requires email and password, JWTs expire in 8 hours, and failed logins are rate-limited.
