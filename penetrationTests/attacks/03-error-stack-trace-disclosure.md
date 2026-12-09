# Attack 03 — Verbose Error / Stack Trace Disclosure

- **Date:** Dec 8, 2026 (Mountain Time)
- **Tester:** Hayden Perkes
- **Target:** https://pizza-service.kyleagren.com
- **OWASP 2021:** A05 — Security Misconfiguration
- **Severity:** 2 (Medium)
- **Result:** SUCCESS

## Description
Sending a malformed JSON body causes the server to return the full Node.js
exception, including the stack trace. This leaks the server's absolute file
paths (`/usr/src/app/...`), the framework/middleware in use (body-parser,
raw-body), and internal structure — useful reconnaissance for an attacker.

## Evidence
```
$ curl -X PUT https://pizza-service.kyleagren.com/api/auth \
    -H 'Content-Type: application/json' \
    -d '{bad json'

{"message":"Expected property name or '}' in JSON at position 1 (line 1 column 2)",
 "stack":"SyntaxError: Expected property name or '}' in JSON at position 1 ...
    at JSON.parse (<anonymous>)
    at parse (/usr/src/app/node_modules/body-parser/lib/types/json.js:96:19)
    at /usr/src/app/node_modules/body-parser/lib/read.js:128:18
    at AsyncResource.runInAsyncScope (node:async_hooks:227:14)
    at invokeCallback (/usr/src/app/node_modules/raw-body/index.js:238:16) ..."}
```

## Suggested Correction (for the site owner)
Set `NODE_ENV=production` and/or a global error handler that returns a generic
message and status code, and never serializes `err.stack` in responses.

## Our repo (ofthegoverned.com) status
FIXED. The same malformed-JSON request to our backend returns only
`{"message":"invalid json"}` with no stack trace or file paths. Not vulnerable.
