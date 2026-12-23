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

## Next Evidence-Gated Candidates (Not Implemented Here)

1. Confirm actual first-party GSC query/impression/click trends via linked property `sc-domain:lowcountrydigitalworks.com` before drafting any new content or schema.
2. Evaluate whether adding a minimal static `public/llms.txt` and `Organization` / `BreadcrumbList` JSON-LD aligns with current content guidelines once PR `#187` clears owner visual review.
3. Refresh cached technical readiness only when approved inside existing `$0`/included quotas without bypassing Bot Fight Mode.
