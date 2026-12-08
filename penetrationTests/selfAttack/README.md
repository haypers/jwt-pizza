# Self-Penetration Test — jwt-pizza (Deliverable 12, Step 2)

- **Tester:** Hayden Perkes (self-attack)
- **Date:** December 7, 2026 (Mountain Time)
- **Frontend target:** https://pizza.ofthegoverned.com
- **Backend/API target:** https://pizza-service.ofthegoverned.com
- **Method:** Manual testing with curl plus Burp Suite Community (Intruder) against my own deployment.

## Severity scale
| Level | Meaning |
|---|---|
| 4 | Critical |
| 3 | High |
| 2 | Medium |
| 1 | Low |
| 0 | Informational |

## Findings summary
| # | Finding | OWASP | Severity | File |
|---|---|---|---|---|
| 1 | Default admin credentials | A07 | 4 | [01-default-admin-credentials.md](01-default-admin-credentials.md) |
| 2 | No login rate limiting / brute force | A07 | 3 | [02-no-login-rate-limiting.md](02-no-login-rate-limiting.md) |
| 3 | Price tampering (client-supplied price) | A04 / A08 | 4 | [03-price-tampering.md](03-price-tampering.md) |
| 4 | Verbose error / stack-trace disclosure | A05 | 2 | [04-stack-trace-disclosure.md](04-stack-trace-disclosure.md) |
| 5 | Missing security headers | A05 | 1 | [05-missing-security-headers.md](05-missing-security-headers.md) |

## Tested and found secure
See [tested-secure.md](tested-secure.md) — SQL injection on login, and broken-access-control checks on admin endpoints.

> Corrections from this self-test have been applied in jwt-pizza-service and jwt-pizza. Additional hardening (franchise delete auth, SQL injection on profile update, JWT expiry, CORS allowlist, rate limits) is included in the same change set.
