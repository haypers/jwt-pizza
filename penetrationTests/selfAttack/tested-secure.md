# Tested and Found Secure

These attacks were attempted and did **not** succeed — documented to show coverage.

- **Date:** December 7, 2026 (MT)
- **Targets:** https://pizza-service.ofthegoverned.com

## SQL injection on login
Submitted SQL-injection payloads in the login `email` field (e.g. `' OR '1'='1`) to `PUT /api/auth`.
Result: `404` / auth failure — no authentication bypass. Queries appear parameterized. **Secure.**

## Broken access control on admin endpoints
As a non-admin diner:
- `POST /api/franchise` (create franchise, admin-only) -> `403 Forbidden`
- `PUT /api/order/menu` (add menu item, admin-only) -> `403 Forbidden`

Server-side role checks correctly reject privilege escalation on these endpoints. **Secure.**
