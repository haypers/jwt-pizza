# Attack 07 — Broken Access Control / IDOR

- **Date:** Dec 8, 2026 (Mountain Time)
- **Tester:** Hayden Perkes
- **Target:** https://pizza-service.kyleagren.com (backend)
- **OWASP 2021:** A01 — Broken Access Control
- **Severity:** 4 (Critical, if it had worked)
- **Result:** DEFENDED (failed)

## Description
Broken object-level and function-level access control: using a regular
authenticated diner's session, attempted admin-only actions (creating a
franchise, adding/replacing a menu item) and attempted to modify another
user's account by changing the user id in the URL (IDOR on `PUT /api/user/1`,
the admin user). If any of these succeeded, a normal customer could take over
admin data or another user's account.

## Evidence
All requests were performed with a regular diner's Bearer token:
```
POST /api/franchise   (create a franchise)            -> HTTP 403
PUT  /api/order/menu  (add/replace a menu item)       -> HTTP 403
PUT  /api/user/1      (modify the admin user, IDOR)   -> HTTP 403,
                                                        body {"message":"unauthorized"}
```
All admin-only and cross-user actions were rejected for a diner token.

## Suggested Correction (for the site owner)
Continue enforcing role checks (admin-only middleware) on franchise and menu
routes, and ownership/admin checks on user routes so a user can only modify
their own account unless they are an admin (already correct here).

## Our repo (ofthegoverned.com) status
FIXED / not vulnerable (same as Kyle). With a freshly registered diner token
on our backend:
```
POST /api/franchise   -> HTTP 403  {"message":"unable to create a franchise"}
PUT  /api/order/menu  -> HTTP 403  {"message":"unable to add menu item"}
PUT  /api/user/1      -> HTTP 403  {"message":"unauthorized"}
```
All three were rejected, matching Kyle's behavior.
