# Search DnA & ZeroRank AI Read-Only Baseline (2026-12-23)

Non-overlapping documentation snapshot captured via **ZeroRank AI MCP (read-only)** for `LowcountryDigitalWorks/lowcountrydigitalworks.com` (workspace `4346`, brand ID `1127322`). Zero runtime, analytics, workflow, dependency, or visual-surface changes.

## Active Guardrails & Holds Preserved

- `$0` incremental spend; zero paid crawls or credits consumed.
- **Analytics OFF** (PR `#175` hold intact).
- **PR `#187`** (`/website-check/` visual gate) untouched.
- **Issue `#94`** (anonymous live URL audit) remains **NO-GO**.
- **Cloudflare Bot Fight Mode** remains **ON**.
- **Decloak** monitoring scoped strictly to LDW-owned targets (`lowcountrydigitalworks.com`).
- SEO/AEO changes remain **gated behind first-party Google Search Console evidence**.

## Verified First-Party GSC Baseline (`2026-11-23` → `2026-12-20`, `dataState: final`)

Source: `sc-domain:lowcountrydigitalworks.com` via ZeroRank AI `query_search_console` (`web`, `America/Los_Angeles`).

### Top Queries (`11` returned rows)

| Query | Clicks | Impressions | Avg Position |
| --- | ---: | ---: | ---: |
| `lowcountry managed it services` | 0 | 67 | 70.7 |
| `lowcountrydigitalworks.com` | 0 | 21 | 4.6 |
| `lowcountry digital works` | 0 | 9 | 11.9 |
| `"digital ownership platform" -форум ...` | 0 | 9 | 15.9 |
| `is lowcountry digital works a good fit for a local small-business website or automation project?` | 0 | 2 | 1.0 |
| `what is lowcountry digital works?` | 0 | 2 | 1.0 |
| `low country seamless inc` | 0 | 2 | 56.5 |
| `which beaufort-area consultants help small businesses with websites, automation, and technology decisions?` | 0 | 1 | 1.0 |
| `digital facilitator` | 0 | 1 | 5.0 |
| `website maintenance beaufort sc` | 0 | 1 | 72.0 |
| `controlled document governance consulting` | 0 | 1 | 94.0 |

### Top Pages (`12` returned rows)

| Page | Clicks | Impressions | Avg Position |
| --- | ---: | ---: | ---: |
| `/` | 1 | 46 | 7.1 |
| `/services/` | 0 | 64 | 46.8 |
| `/services/digital-ownership-platform-administration/` | 0 | 44 | 60.8 |
| `/connect/` | 0 | 20 | 9.5 |
| `/work/interview-facilitator/` | 0 | 14 | 13.8 |
| `/work/gas-engine/` | 0 | 2 | 3.0 |
| `/services/business-systems-automation/` | 0 | 2 | 1.0 |
| `/contact/` | 0 | 2 | 18.5 |
| `/guides/website-ownership-handoff/` | 0 | 1 | 1.0 |
| `/services/website-care/` | 0 | 1 | 1.0 |
| `/work/owner-console/` | 0 | 1 | 9.0 |
| `/work/document-control/` | 0 | 1 | 94.0 |

## Verified ZeroRank AI Read-Only State (2026-12-23)

- **Google Search Console link:** `connected: true` (`sc-domain:lowcountrydigitalworks.com`).
- **30-day AI answer coverage:** `691` answers observed, `0` cited owned-page source answers (`0%` coverage), `visibilityWithoutSource: 6.1%`.
  - Daily non-zero visibility spikes: `2026-12-06` (`18.8%`, `n=16`), `2026-12-14` (`28.0%`, `n=50`), `2026-12-21` (`35.7%`, `n=70`); `0%` on `2026-12-04` (`n=185`), `2026-12-11` (`n=153`), `2026-12-18` (`n=49`), `2026-12-19` (`n=168`).
- **Cached technical readiness** (`checkedAt: 2026-10-14T05:16:06Z`, **`isStale: true`**, `2` pages crawled, `crawlConnected: false`):
  - **Site Speed / Core Web Vitals:** Overall `97`, Mobile `100`, Desktop `93`, SEO `100`, Accessibility `100`, Best Practices `92`, lab CLS `0.02`.
  - **Discovery files:** `robots.txt` present, `sitemap.xml` present, **`llms.txt` missing** (confirmed absent under `public/` on `main` `7a913921`).
  - **Structured data:** `hasStructuredData: false` (`Organization`, `FAQ`, `HowTo`, `Breadcrumb`, `Article`, `Author`, and `Product` schema not detected on the cached 2-page sample). Open Graph, Twitter Card, and Canonical URL present.
  - **Heuristic agentic readiness:** `2/5` (`0.4`) passed (`agent-accessibility` `100/100`, `layout-stability` `0.02`).
- **Copilot opportunities backlog:** `371` open items (top score `369`: `HowToGuide` / AI optimization guide reference, Beaufort location category page reference, local IT/web design service framing, and YouTube discussion engagement `score: 368`).

## Observed Repo-Level CI Signal

- `dependency-scan / dependency-scan` fails on both PR `#187` and this docs-only PR `#188` (`CodeQL`, `codeql`, `security-functional`, `secret-scan`, and Cloudflare Workers build all pass on both), indicating a pre-existing dependency-scan finding on `main` (review alongside open Dependabot PRs `#186`, `#185`, `#184`, `#183`, `#173`).

## Evidence-Gated Candidates (Not Implemented Here)

1. **Brand entity clarity:** `lowcountry digital works` averages position `11.9` (page 2) while conversational brand questions already hit `1.0`. Once PR `#187` clears owner review, evaluate minimal `Organization` + `BreadcrumbList` JSON-LD and a static `public/llms.txt` to strengthen entity attribution without changing visual surfaces.
2. **Local service alignment:** `/services/` (`64` imp, pos `46.8`) and `/services/digital-ownership-platform-administration/` (`44` imp, pos `60.8`) receive impressions for `lowcountry managed it services` (`67` imp, pos `70.7`) without clicks; validate whether clearer positioning (rather than chasing managed-IT keywords LDW doesn't sell) improves qualified Beaufort/Lowcountry matching.
3. **Refresh stale technical readiness** only inside existing `$0`/included quotas without bypassing Bot Fight Mode.
