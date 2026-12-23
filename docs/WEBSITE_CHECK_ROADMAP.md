# Website Check (`/website-check/`) Roadmap

**Status:** Static, `noindex,nofollow`, LDW-owned proof ONLY.
**Governing issues:** [#166](https://github.com/LowcountryDigitalWorks/lowcountrydigitalworks.com/issues/166) (page UX & preview gate) · [#94](https://github.com/LowcountryDigitalWorks/lowcountrydigitalworks.com/issues/94) (live URL/email scanning — **NO-GO**) · [#147](https://github.com/LowcountryDigitalWorks/lowcountrydigitalworks.com/issues/147) (service maturity & commercial readiness).
**Cost & safety posture:** `$0` incremental spend, analytics **OFF**, zero secrets, zero live scanning, zero URL/email forms, zero customer data collection.

## Phase 0 — Baseline on `main` (`7a913921`)
- Single canonical route `src/pages/website-check.astro` rendering `src/data/audit-sample.json` through `projectPublicationSafeWebsiteCheck()`.
- Shows one accepted historical `static-assets-short-cache` remeasurement (`11 → 1`) and one provider-controlled residual (`MONITOR / NO ACTION`), with explicit `notMeasured` boundaries and one `/discovery/` CTA.
- Offline intake helper `src/lib/prospect-intake-contract.mjs` (merged via PR `#167`) remains strictly unimported (`scanAuthorized: false`, `networkAuthorized: false`, `emailRetained: false`, `emailDeliveryAuthorized: false`).
- Excluded from `sitemap.xml` and marked `<meta name="robots" content="noindex,nofollow">`.

## Phase 1 — Security baseline & static saved-results UX (this PR, `#166`)
- **Security baseline (`package.json` / `package-lock.json`):** Scoped `svgo` override (`css-select: 7.0.0`, `css-what: 8.1.0`) resolving `css-what 7.0.0` (3 moderate advisories: `GHSA-4x64-245j-54h4`, `GHSA-2xp8-p559-r942`, `GHSA-9j36-46c5-8qff`) and transitive `domutils` findings (`GHSA-42h4-gpjh-8xhf`, `GHSA-67qx-9g9r-35qr`, etc.) without altering `astro`, `wrangler`, or `miniflare > ws: 8.23.0`.
- **Separate baseline security items (not bundled here):** `npm audit` on 2026-12-22 also flags `vite 8.3.5` (critical `GHSA-p4f5-76q4-ffq7`, patched `>=8.3.7`) and `semver 7.8.5` (moderate `GHSA-rfgr-cjwv-66j6`, patched `>=7.8.6`). Track in a dedicated dependency PR rather than mixing into `#166`.
- **Static UX polish (`src/pages/website-check.astro`):** Adds a native, keyboard-accessible `>=44px` "See the saved results" jump link to `#findings-title` (`tabindex="-1"`, `scroll-margin-top`, `:focus-visible` outline). Zero JS, forms, `fetch`, email, or live scanning.
- **Hard merge gate:** Owner visual **APPROVE / REVISE** on an immutable, commit-specific `workers.dev` preview across `1440px` desktop, `390 / 375×667 / 360 / 320px` mobile, and `200%` zoom, alongside passing hosted CI checks and author-excluded independent review.

## Phase 2 — Visual alignment & CSP hygiene (after Phase 1 approval)
- Complete any Coastal v2c/R5 surface polish requested during Eddie's visual preview review (no duplicate `/site-audit/` or `/audit/` routes).
- Diagnose and remove any `data:font/woff2` CSP violation source reported in Lighthouse without weakening `font-src 'self'` or adding `unsafe-inline`.
- Keep all tests (`audit-sample.spec.mjs`, axe a11y, 320px reflow, CSP inline-style guard) green.

## Phase 3 — LDW-owned prospect widget (**NO-GO** under `#94`)
Do **not** implement or deploy any interactive URL/email flow until all `#94` gates pass independently:
- **Ownership decision:** LDW-owned widget (no SellSEO embed dependency).
- **Target flow:** URL input → bounded public-site preview (actual source/method/time/unknowns) → email required only for explicitly requested fuller report → separate unchecked optional marketing consent → single `/discovery/` CTA.
- **Security gates:** Runtime DNS resolution & all-address validation, SSRF/rebinding resistance, pinned egress, redirect revalidation, strict body/header/time limits, rate limits & daily cost ceiling, Cloudflare Turnstile server-side Siteverify.
- **Privacy & ops gates:** Minimal retention, unguessable `noindex` report links, approved transactional email provider, ClientOps data handling, independent author-excluded security review.

## Phase 4 — Indexability & service-catalog decision (separate gate, `#147`)
- Keep `/website-check/` `noindex,nofollow` and excluded from primary nav and `sitemap.xml` until separate SEO, service-catalog, and commercial readiness approvals are granted.
- Do not publish universal grades, rankings/traffic/revenue claims, or deprecated GSC Sitemaps API `indexed="0"` metrics.
