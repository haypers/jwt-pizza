# Peer Penetration Test — Target: Kyle Agren's JWT Pizza

## Authorization and scope
This folder documents the **CS 329 Deliverable 12 mutual peer penetration test**
between **Hayden Perkes** (tester, author of these reports) and his classmate
**Kyle Agren**. Both students gave each other permission to test: Hayden tested
Kyle's site, and Kyle tested Hayden's site during the same session.

- **Date:** Dec 8, 2026 (Mountain Time)
- **Tester:** Hayden Perkes
- **Targets** (Kyle's site):
  - Frontend: https://pizza.kyleagren.com
  - Backend:  https://pizza-service.kyleagren.com
- **Our site** (for comparison and monitoring):
  - Frontend: https://pizza.ofthegoverned.com
  - Backend:  https://pizza-service.ofthegoverned.com

The targets are **non-production course test services** with no real money or
data at risk. Testing was kept **low-volume** so it would not run up Kyle's AWS
bill: the largest test (the 500-attempt rate-limit run in attack 02) was paced
over time rather than sent as a burst.

Both students started from the **same root jwt-pizza repository**, so each
attack targets a vulnerability that exists in the base repo and records whether
the partner had patched it. Each attack file also has an **"Our repo
(ofthegoverned.com) status"** section comparing the same issue on our own site.

## Severity scale
| Level | Meaning |
|------:|---------|
| 4 | Critical — full compromise / takeover |
| 3 | High — significant unauthorized access or abuse |
| 2 | Medium — meaningful info disclosure / misconfig |
| 1 | Low — hardening gap, limited direct impact |
| 0 | Informational |

## Attacks summary
| # | Attack | OWASP 2021 | Severity | Result on Kyle's site |
|---|--------|------------|:--------:|:---------------------:|
| 01 | [Default admin credentials](01-default-admin-credentials.md) | A07 | 4 | SUCCESS |
| 02 | [No login rate limiting](02-no-login-rate-limiting.md) (brute force; 10 then 500 paced attempts) | A07 | 3 | SUCCESS |
| 03 | [Error / stack trace disclosure](03-error-stack-trace-disclosure.md) | A05 | 2 | SUCCESS |
| 04 | [CORS misconfiguration & framework disclosure](04-cors-misconfiguration.md) | A05 | 2 | SUCCESS |
| 05 | [Missing security headers](05-missing-security-headers.md) (clickjacking/transport) | A05 | 1 | SUCCESS |
| 06 | [Privilege escalation (role injection)](06-privilege-escalation-role-injection.md) | A04/A01 | 4 | DEFENDED |
| 07 | [Broken access control / IDOR](07-broken-access-control-idor.md) | A01 | 4 | DEFENDED |

**Bottom line on Kyle's site:** 5 of 7 attacks succeeded (01–05) and 2 were
defended (06–07).

> **Note:** An attack may SUCCEED or FAIL. Defended results (06, 07, and the
> attempts in `defended-attacks.md`) are documented intentionally — a failed
> attempt still shows the strategy was tested and how the site responded.

### Other files in this folder
| File | What it covers |
|------|----------------|
| [defended-attacks.md](defended-attacks.md) | Two more attempts Kyle's site blocked: **price tampering** (the server replaced the forged 0.0001 price with the real menu price 0.0042 — patched by Kyle) and **SQL injection** on login (no bypass — queries are parameterized). |
| [08-monitoring-report.md](08-monitoring-report.md) | Passive, black-box monitoring of **our own site** while Kyle ran his reciprocal attack. |
| `ratelimit_run.txt` | Raw status codes from the 500-attempt run for attack 02 (all 500 were 404, zero 429s). |

## Proof-of-impact (attack 01)
Using the **default admin credentials**, a marker franchise and store were
created on Kyle's live site to demonstrate full administrative and data-side
control:

- Franchise: **`PENTEST-POC-Hayden-Dec8`** (id 3)
- Store: **`PENTEST-POC-Store`** (id 4), under that franchise — it shows up in
  the store dropdown on his ordering page.

Nothing of Kyle's was deleted or altered. These markers were **left in place as
proof at Hayden's request** (not deleted). They are clearly labeled and easy for
Kyle to remove later if he wants.

## Our repo comparison (same root repo)
| # | Attack | Kyle's site | Our site (ofthegoverned.com) |
|---|--------|:-----------:|:----------------------------:|
| 01 | Default admin credentials | VULNERABLE | FIXED |
| 02 | No login rate limiting | VULNERABLE | VULNERABLE (to fix) |
| 03 | Error / stack trace disclosure | VULNERABLE | FIXED |
| 04 | CORS misconfiguration | VULNERABLE | FIXED |
| 05 | Missing security headers | VULNERABLE | FIXED |
| 06 | Privilege escalation (role injection) | DEFENDED | FIXED (not vulnerable) |
| 07 | Broken access control / IDOR | DEFENDED | FIXED (not vulnerable) |

On our own site, the only open issue from this list is **#02, login rate
limiting**.

## Monitoring of our site during Kyle's attack
While Kyle ran his reciprocal attack on our site, we watched our own site from
the outside only (**black-box** — no AWS CloudWatch or Grafana log access was
available, so his individual requests could not be seen). Light `GET` samples
about every 90 seconds from about 6:16 PM to 6:31 PM MT showed **no visible
change**: no franchise/store added or removed, no menu or price change, no
redeploy, no outage, and our security headers stayed in place. See
[08-monitoring-report.md](08-monitoring-report.md) for the full timeline,
limitations, and recommendations.

## Next steps
1. Write the joint `penetrationTests/peerTest.md` with Kyle (due Dec 9, 2026).
2. Implement fixes via Grok Build — notably **our own login rate limiting**
   (#02), the one issue still open on our site. Kyle owns remediation on his
   side; no corrections were applied to his code.
3. **Nothing in this folder is committed.** Hayden will review and commit.

> These files are documented findings only; remediation of the partner's site is
> the site owner's responsibility.
