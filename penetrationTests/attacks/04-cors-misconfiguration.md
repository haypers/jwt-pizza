# Attack 04 — CORS Misconfiguration & Framework Disclosure

- **Date:** Dec 8, 2026 (Mountain Time)
- **Tester:** Hayden Perkes
- **Target:** https://pizza-service.kyleagren.com
- **OWASP 2021:** A05 — Security Misconfiguration
- **Severity:** 2 (Medium)
- **Result:** SUCCESS

## Description
The backend returns `Access-Control-Allow-Origin: *` together with
`Access-Control-Allow-Credentials: true`. This combination is an unsafe CORS
policy — it signals intent to share credentialed responses with any origin.
The server also advertises `X-Powered-By: Express`, disclosing the framework
to attackers for free.

## Evidence
```
$ curl -sI https://pizza-service.kyleagren.com/

HTTP/2 200
x-powered-by: Express
access-control-allow-origin: *
access-control-allow-methods: GET, POST, PUT, DELETE
access-control-allow-headers: Content-Type, Authorization
access-control-allow-credentials: true
```

## Suggested Correction (for the site owner)
Restrict `Access-Control-Allow-Origin` to the known frontend origin instead of
`*`, and do not combine a wildcard origin with credentialed CORS. Disable the
`X-Powered-By` header (`app.disable('x-powered-by')` or helmet).

## Our repo (ofthegoverned.com) status
FIXED. Our backend does not send `Access-Control-Allow-Origin: *`, does not send
`Access-Control-Allow-Credentials: true`, and does not expose `X-Powered-By`.
Not vulnerable.
