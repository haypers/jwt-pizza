# Attacks That Were Defended (tested, failed)

These were attempted against https://pizza-service.kyleagren.com and did NOT
succeed — the partner's site handled them correctly.

## Price Tampering (DEFENDED)
Attempted to order menu item 2 (real price 0.0042) at a forged price of 0.0001.
The server ignored the client-supplied price and stored the real menu price.
```
$ curl -X POST .../api/order -H 'Authorization: Bearer <diner>' \
    -d '{"franchiseId":1,"storeId":1,
         "items":[{"menuId":2,"description":"Pepperoni","price":0.0001}]}'
{"order":{...,"items":[{"menuId":2,"description":"Spicy treat","price":0.0042}]}}
```
Result: price corrected server-side → attack failed (good).

## SQL Injection on Login (DEFENDED)
Attempted an auth-bypass payload in the login email field.
```
$ curl -X PUT .../api/auth -d '{"email":"a@jwt.com'"'"' OR 1=1 -- ","password":"x"}'
HTTP 404  (no bypass; queries are parameterized)
```
Result: no injection → attack failed (good).
