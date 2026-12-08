# Finding 3 — Price Tampering (Client-Supplied Price Trusted)

- **Date:** December 7, 2026 (MT)
- **Target:** https://pizza-service.ofthegoverned.com/api/order
- **OWASP:** A04:2021 — Insecure Design (also A08 — Data Integrity Failures)
- **Severity:** 4 (Critical)

## Description
The create-order endpoint trusts the `price` value supplied by the client instead of recomputing it server-side from the menu. A diner can order any item for an arbitrary price.

## Evidence
Authenticated as a newly registered diner account, submitted an order for a menu item whose real price is `0.0042`, but with a client-supplied price of `0.0001`:
```
POST /api/order
Authorization: Bearer <diner token>
Content-Type: application/json

{"franchiseId":<id>,"storeId":<id>,"items":[{"menuId":2,"description":"...","price":0.0001}]}
```
Result: `HTTP/1.1 200 OK`; the order was accepted and stored with `price: 0.0001`, and a JWT fulfillment token was issued for the under-priced order.

## Correction (not applied)
Never trust client-supplied prices. On the server, look up each item's authoritative price by `menuId` from the menu and compute the order total server-side; reject or ignore any client-provided price.
