# Attack 06 — Privilege Escalation via Role Injection (Mass Assignment)

- **Date:** Dec 8, 2026 (Mountain Time)
- **Tester:** Hayden Perkes
- **Target:** https://pizza-service.kyleagren.com (backend)
- **OWASP 2021:** A04 — Insecure Design (with A01 — Broken Access Control)
- **Severity:** 4 (Critical, if it had worked)
- **Result:** DEFENDED (failed)

## Description
Mass-assignment privilege escalation: attempted to register a brand-new account
that already holds the `admin` role by injecting a `roles` field into the
registration body. If the server trusted client-supplied roles at sign-up, an
anonymous user could self-promote to administrator and gain full control of the
site (franchises, stores, menu, users).

## Evidence
```
$ curl -s -X POST https://pizza-service.kyleagren.com/api/auth \
    -H 'Content-Type: application/json' \
    -d '{"name":"inj","email":"inj_<ts>@test.local","password":"Pw!12345",
         "roles":[{"role":"admin"}]}'

{"user":{"name":"inj","email":"inj_<ts>@test.local",
         "roles":[{"role":"diner"}],"id":9},
 "token":"..."}
```
The injected `admin` role was ignored; the account was created as a plain
`diner`. No privilege escalation occurred.

## Suggested Correction (for the site owner)
Continue to ignore client-supplied roles server-side and always assign the
default `diner` role on registration (already correct here). Granting admin or
franchise-admin roles should only be possible through an authenticated admin
action.

## Our repo (ofthegoverned.com) status
FIXED / not vulnerable (same as Kyle). Registering with
`"roles":[{"role":"admin"}]` on our backend returned HTTP 200 with the new
account created as `"roles":[{"role":"diner"}]` (user id 7) — the injected
admin role was discarded.
