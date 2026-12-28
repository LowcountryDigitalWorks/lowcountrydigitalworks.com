# Changelog

All notable repository and website changes are recorded here.

## [Unreleased]

### Added

- WEB-START-001 keeps `/start/` quote-only: the advertised early-client rate card and processor-specific payment copy are removed, and payment terms are described as set out in the written proposal and invoice.
- WEB-START-001 adds `/start/` as a commercial service intake and conversion path: core services, quote-only standard packages, a three-step onboarding flow, proposal-and-invoice payment transparency, and a static-first intake handoff that uses a build-time Formaloo URL only when configured and otherwise falls back to `/connect/`.
- WEB-START-001 now publishes the owner-confirmed public Formaloo intake URL `https://eddie-lowcountry.formaloo.me/o1whk7` through `wrangler.jsonc` `vars.PUBLIC_LDW_INTAKE_FORM_URL`, while an invalid or non-Formaloo override still falls back to `/connect/`.
- WEB-GUIDE-001 adds the first-hand field note at `/guides/modernize-or-rebuild-business-website/`, indexes it on `/guides/`, links it from `/services/websites/` via the existing `service-details.json` guide relationship, and registers the guide plus the three product-approved Work detail routes (`/work/owner-console/`, `/work/reputation/`, `/work/interview-facilitator/`) in `public/sitemap.xml`, `wrangler.jsonc`, `scripts/validate_repository.py`, and browser/indexability regressions.
- WEB-TRUST-001 routes the existing permissioned East Coast Foam and Donovan Family Dentistry proof into the homepage and Websites service decision paths using stable client-work identifiers and a data-first service relationship.
- Added focused browser/data regressions for exact client links, client-before-internal reading order, preserved internal project routes/thumbnails, Websites-service relationship integrity, claim guards, and mobile overflow.
- Added a permissioned `Client work` section to `/work/` for East Coast Foam and Donovan Family Dentistry, clearly separated from LDW-owned systems and internal proof with factual live-site and ownership boundaries.
- Added browser regression coverage for client-first reading order, exact production links, preserved internal project routes/boundaries, prohibited-claim safeguards, accessibility coverage, and mobile overflow.
- Added a restrained founder LinkedIn identity link using LinkedIn’s official self-hosted blue `[in]` logo and a Person `sameAs` reference without embedding third-party scripts or trackers.
- Added browser regression coverage for the owner-approved 15+ year founder background, Risk Management Framework wording, healthcare/dental perspective, and LinkedIn identity.
- Added home-page `WebSite` Microdata for the preferred site name `Lowcountry Digital Works` with `LDW` as the alternate name, without adding inline scripts or weakening CSP.
- Added regression coverage that keeps the site-name entity home-page-only and preserves the no-inline-JSON-LD security posture.
- Added an optional SuiteDash-hosted Guided Project Discovery handoff on `/connect/`, while preserving text/call/email/contact-card actions as the primary direct-contact paths.
- Added browser regression coverage proving the guided form stays secondary, uses the canonical #314 URL, exposes an LDW Privacy link and sensitive-data warning, and is not embedded as a form or iframe.
- Added a focused Accessibility Statement and narrow Website Terms surface, with the existing Privacy page upgraded into a fuller evidence-aligned Privacy Notice.
- Added regression coverage and route/sitemap/Worker registration for the legal/accessibility surfaces without introducing a consent manager, tracking, account system, or new runtime dependency.
- Added the stable mobile-first `/connect/` business-card/QR destination with public business contact actions, verified Facebook/X links, and a portable vCard.
- Added five focused service-detail routes and four evidence-oriented Work detail routes without introducing a CMS, database, authentication layer, or new framework.
- Added founder presentation architecture on Home/About with an explicit pre-production owner-photo placeholder rather than synthetic imagery.
- Added schema.org ProfessionalService, Person, Service, and Breadcrumb microdata using visible page content so structured data does not require weakening the existing CSP.
- Added verified Facebook/X `sameAs` entity links and richer Open Graph/Twitter metadata.
- Added expanded browser/accessibility, mobile-overflow, route, sitemap, social/entity, and service/work boundary regression coverage.

### Changed

- WEB-TRUST-001 now labels the homepage’s existing three LDW-owned project cards as `LDW systems & internal proof` immediately after real client proof, preserving the internal/client distinction and existing maturity boundaries.
- Strengthened founder copy with owner-approved 15+ years of technology experience across IT, system administration, cybersecurity, compliance, DevSecOps, consulting, and technical delivery; added the healthcare/dental perspective while keeping employer chronology off-site.
- Added a 24-hour browser-cache policy for LDW-owned unhashed logo, technology-mark, favicon, and Apple touch icon assets while preserving the existing one-year immutable policy for content-hashed `/_astro/*` assets.
- Added repository validation that requires the bounded static-image cache rules in both source and built `_headers` output.

### Security / privacy / cost

- WEB-GUIDE-001 adds static editorial content and deterministic route/sitemap registration only; no new dependency, CMS, form, tracker, analytics, provider/DNS mutation, or recurring cost ($0).
- WEB-TRUST-001 adds no new client claim, testimonial, logo, screenshot, iframe/embed, tracker, analytics, dependency, runtime processor, customer data, PHI/CUI, or recurring cost; it inherits the verified protected-main dependency/security baseline and does not modify dependency policy or risk acceptances.
- WEB-PROOF-001 adds no testimonial, logo, screenshot, client tracking, analytics, authentication, runtime processor, new dependency, customer data, PHI/CUI, or recurring cost; client proof is limited to owner-permissioned factual public work and explicit non-claims.
- WEB-FOUNDER-001 adds no LinkedIn script, embed, tracker, analytics, authentication, new dependency, runtime service, third-party image request, or recurring cost; the profile link uses LinkedIn’s official self-hosted blue `[in]` logo.
- WEB-DISCOVERY-001 adds no form processor, iframe, third-party script, CRM automation, analytics, storage, new dependency, or recurring cost to the LDW website; SuiteDash remains the authoritative raw-intake system.
- WEB-LEGAL-001 preserves the existing no-nonessential-cookie/no-behavioral-tracking posture and does not add a cookie banner, CMP, analytics, advertising pixel, database, auth, public form processor, or payment collection.
- WEB-LEGAL-001 public legal copy was owner-approved and merged; it introduced no DNS, email, account, billing, or provider changes.
- The cache change does not alter HTML caching, CSP/security headers, Worker routing, Secure Share, Cloudflare-managed `/cdn-cgi/*` resources, DNS, or email configuration.
- Unhashed image URLs intentionally do not use `immutable`; same-path replacements may remain cached for at most 24 hours.
- New recurring cost: **$0**.

## [0.6.0] - 2026-08-28

### Added

- Added the LDW-branded `/share/` Secure Share information/warning page for temporary credentials, sensitive values, and specifically requested non-regulated files.
- Added a same-origin `/share/continue` Worker transition that redirects only to the runtime-configured approved Secure Share destination.
- Added focused Worker, repository, browser, responsive, accessibility, noindex, sitemap, and open-redirect regression coverage for Secure Share.

### Security / privacy / cost

- The tokenized Secure Share destination is not stored in Astro source, generated HTML, browser JavaScript, Wrangler configuration, tests, or public documentation; production uses the `SECURE_SHARE_DESTINATION_URL` Worker Secret binding.
- The Worker validates HTTPS and the exact approved `share.lowcountrydigitalworks.com` hostname, rejects credential-bearing or nonstandard-port URLs, ignores caller-supplied redirect parameters, and fails closed when configuration is missing or invalid.
- `/share/` is `noindex,noarchive`, omitted from ordinary marketing navigation and the sitemap, and explicitly prohibits PHI, CUI, payment-card information, government identifiers, all other regulated data, and unrelated files.
- Existing CSP nonce behavior remains intact; no CMS, database, analytics, tracking, redirect SaaS, new hostname, new dependency, or DNS/email change is introduced.
- Expected new recurring subscription cost: **$0**.

## [0.5.4] - 2026-08-17

### Added

- Added a small, dependency-free Worker middleware that retrieves selected built page responses through the Workers Static Assets `ASSETS` binding and adds a fresh 128-bit CSP nonce to the existing `script-src` directive.
- Added focused unit coverage for nonce freshness and encoding, exact CSP mutation, fail-closed behavior, response preservation, and non-HTML pass-through.
- Added selective Worker-first routing for the seven public HTML pages while leaving 404 handling and ordinary static assets on the direct Static Assets path.

### Security / privacy / cost

- The repository-owned CSP remains authoritative; the Worker preserves every directive, does not allow `unsafe-inline` or `unsafe-eval`, and returns anomalous HTML responses unchanged if the existing policy cannot be safely updated.
- Astro remains a static build, with no SSR adapter, database, authentication, CMS, analytics, tracking, form processor, public API, or new dependency.
- Page requests now consume Workers Free-plan invocations; ordinary static assets remain direct and free. Expected new recurring subscription cost: **$0**.

## [0.5.3] - 2026-08-16

### Changed

- Added a Workers Static Assets browser-cache override only for content-hashed `/_astro/*` assets: `Cache-Control: public, max-age=31536000, immutable`.
- Tightened the `/services/` meta description while preserving the current service scope and messaging.
- Added repository validation proving the immutable cache rule is present in both source and built `_headers`, remains limited to the fingerprinted Astro asset path, and the built Services metadata matches the approved concise copy.
- Website package version advanced to `0.5.3`.

### Security / privacy / cost

- Existing CSP, script/font restrictions, TLS, HSTS, DNS, Cloudflare bot settings, analytics policy, and stable-name public asset caching remain unchanged.
- No dependency, runtime service, scanner, database, analytics, tracking, or paid SaaS is added.
- New recurring cost: **$0**.

## [0.5.2] - 2026-08-14

### Changed

- Expanded the existing ownership/transition service into **Digital Asset Ownership & Vendor Transitions** rather than creating a separate product or cybersecurity service page.
- Home-page problem messaging now explicitly covers uncertain account ownership, obsolete access, business-controlled primary accounts, named/delegated administration, least privilege, MFA/recovery readiness, and documented vendor handoff.
- Services content now covers digital asset/account inventory, domain/DNS/hosting/repository transitions, vendor/user access cleanup, MFA/recovery posture review, offboarding, handoff documentation, and secure credential-sharing setup when delegated access is unavailable.
- Services metadata now describes digital asset ownership and vendor transitions as part of the existing consulting/service mix.
- Content-editing guidance now preserves the boundary that this is consulting/implementation work, not an LDW password vault, access-management dashboard, or Secure Secrets product.
- Browser regression coverage now verifies the new ownership/vendor-transition messaging and service examples.
- Website package version advanced to `0.5.2`.

### Security / privacy / cost

- The public copy does not state or imply that Lowcountry Digital Works stores client master passwords or recovery codes, guarantees account recovery, adjudicates legal ownership, or provides compliance certification.
- No CMS, database, authentication, analytics, tracking, password storage, account portal, form processor, SaaS dependency, or new runtime service is added.
- No DNS, email-routing, Cloudflare-account, GitHub-App, or billing change is introduced.
- New recurring cost: **$0**.

## [0.5.1] - 2026-08-11

### Added

- Public Lowcountry Digital Works business phone contact: `843-633-3123`.
- Separate **Call** and **Text** actions on the Contact page using standard `tel:` and `sms:` links.
- Business phone display in the site footer.
- Browser regression coverage confirming the email, phone, call/text links, footer phone, and no-public-form boundary.

### Changed

- `src/data/contact.json` is now the single repository-controlled source for both the public email address and business phone contact data.
- Website package version advanced to `0.5.1`.

### Security / privacy / cost

- The phone number is intentionally public business contact information; no private personal number is introduced.
- No contact form, message processor, analytics, tracking, database, authentication, or new runtime service is added.
- No DNS, email-routing, Cloudflare-account, or billing change is introduced.
- New recurring cost: **$0**.

## [0.5.0] - 2026-08-11

### Added

- New public **Work** page with truthful status labels for the live Lowcountry Digital Works website and LDW products in active development.
- Document Control and Secure Exchange selected-work summaries, with Secure Exchange explicitly described as active development whose production infrastructure is not yet provisioned.
- Home-page selected-work and technology sections.
- Locally hosted monochrome technology marks for GitHub, Cloudflare, Astro, TypeScript, and Python.
- `docs/technology-marks.md` documenting icon source, trademark limits, same-origin delivery, and the no-endorsement boundary.
- Browser regression coverage for Work-page status labels and same-origin technology marks.

### Changed

- Primary navigation now includes Work.
- `src/data/work.json` provides repository-controlled editing for selected work and technology descriptions.
- Sitemap, repository validator, content-editing documentation, and architecture documentation now include the Work page and technology assets.
- Website package version advanced to `0.5.0`.

### Security / privacy / cost

- Technology images are served from the LDW origin; no third-party image CDN, analytics, tracker, CMS, database, authentication, or new runtime service is introduced.
- No production Secure Exchange infrastructure or sensitive-data processing is implied or introduced by the public product description.
- New recurring cost: **$0**.

## [0.4.0] - 2026-08-11

### Added

- Repository-controlled editable content files under `src/data/` for Home, Services, Approach, About, and Contact copy.
- Richer Home-page context covering common project starting points, delivery expectations, and the LDW ownership/cost/handoff model.
- Concrete examples beneath each service area plus clearer ways a project can begin.
- Additional About, Approach, and Contact context without inventing clients, staff, history, certifications, or business scale.
- `docs/content-editing.md` with the protected-branch GitHub web-edit workflow and the future Pages CMS evaluation boundary.

### Changed

- Public pages now separate routine business copy from Astro layout code so ordinary content changes do not require editing page structure.
- Visual presentation gains a restrained branded hero treatment, trust/principle chips, accent cards, structured lists, stronger section hierarchy, and responsive callout layouts while preserving the approved Tidal Framework direction.
- Website package version advanced to `0.4.0`.

### Security / cost

- No CMS, database, authentication, analytics, form processor, new runtime service, or paid SaaS is introduced.
- Pages CMS remains an optional future editing UI pending a separate GitHub App permissions and protected-main workflow review.
- New recurring cost: **$0**.

## [0.3.1] - 2026-08-11

### Changed

- **UX-01:** reduced service/about card `h2` sizing to a card-specific 23–28px responsive scale so wide desktop card grids remain scannable without changing page/section heading hierarchy.
- **UX-02:** added privacy-preserving self-hosted Manrope Variable delivery through pinned `@fontsource-variable/manrope` `5.3.0`; no Google Fonts/CDN request or CSP relaxation is introduced.
- Brand typography tokens now prefer the actually delivered `Manrope Variable` family while retaining the approved Manrope/Source Sans 3/Inter/system fallback stack.

### Validation

- Added browser regression coverage confirming Manrope is available from same-origin resources and used as the lead interface font.
- Added desktop regression coverage keeping service-card heading scale at or below 28px.

## [0.3.0] - 2026-08-10

### Added

- Astro static-site foundation with Home, Services, Approach, About, Contact, Privacy / Website Use, and 404 routes.
- Production Brand Package v2 masters, browser/icon exports, social preview, and brand metadata.
- Reconciled UX/design documentation and durable production brand validation.
- Playwright browser, responsive, and axe-core accessibility tests.
- npm dependency management and expanded repository validation.

### Changed

- Cloudflare asset output from the bootstrap `public/` HTML to Astro `dist/`.
- Production logo usage replaces the temporary text wordmark and retires the translucent watermark treatment.
- Raw brand colors now come from the production brand token files.
- Dependabot covers npm as well as GitHub Actions and no longer requests a nonexistent label.
- Cloudflare account/Worker access was re-verified before production launch without recreating infrastructure.

### Remaining infrastructure

- Complete any remaining custom-domain/DNS validation separately under the protected infrastructure change process.
- Recreate/recover the non-Gmail Google services identity separately; Zoho email hosting remains unchanged.

## [0.2.0] - 2026-08-07

### Added

- Repository governance and documentation structure.
- Architecture decision records for hosting, static-first delivery, analytics, contact processing, and payments.
- Pull-request and issue templates.
- CODEOWNERS and Dependabot configuration for GitHub Actions.
- Dependency-free repository validation script and GitHub Actions workflow.
- Sitemap and robots consistency baseline.
- Public organization and repository operating-model drafts.
- Credential-pattern validation compatible with current and stateless GitHub App installation tokens.
- Public ownership documentation that keeps detailed temporary recovery-owner inventory private.

## [0.1.0] - 2026-08-07

### Added

- Initial static business-site bootstrap.
- Cloudflare Workers Static Assets configuration.
- Security headers, robots file, favicon, and custom 404 page.
- Initial Workers deployment at `lowcountrydigitalworks.eddie-78a.workers.dev`.
