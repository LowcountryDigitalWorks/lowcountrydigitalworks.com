import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** @param {Buffer} raw */
export function assertVcard3CrlfBytes(raw) {
  for (let i = 0; i < raw.length; i += 1) {
    if (raw[i] === 0x0a && (i === 0 || raw[i - 1] !== 0x0d)) {
      throw new Error(`vCard must use CRLF line endings (bare LF at byte ${i})`);
    }
    if (raw[i] === 0x0d && (i + 1 >= raw.length || raw[i + 1] !== 0x0a)) {
      throw new Error(`vCard must use CRLF line endings (bare CR at byte ${i})`);
    }
  }
  const text = raw.toString('utf8');
  expect(text).toContain('VERSION:3.0');
  expect(text).toContain('FN:Eddie Gugino');
  expect(text).toContain('ADR;TYPE=WORK:;;;Beaufort;SC;;United States');
}

const routes = [
  '/',
  '/accessibility/',
  '/services/',
  '/services/websites/',
  '/services/website-care/',
  '/services/business-systems-automation/',
  '/services/digital-ownership-platform-administration/',
  '/services/technology-consulting/',
  '/work/',
  '/work/document-control/',
  '/work/secure-exchange/',
  '/work/gas-engine/',
  '/approach/',
  '/about/',
  '/guides/',
  '/guides/modernize-or-rebuild-business-website/',
  '/guides/website-maintenance-after-launch/',
  '/guides/website-ownership-handoff/',
  '/contact/',
  '/connect/',
  '/discovery/',
  '/start/',
  '/privacy/',
  '/terms/',
  '/share/',
];

for (const route of routes) {
  test(`${route} renders with landmarks and no serious accessibility violations`, async ({ page }) => {
    const response = await page.goto(route);
    expect(response?.ok()).toBeTruthy();
    await expect(page.locator('main')).toBeVisible();
    await expect(page.locator('h1')).toHaveCount(1);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.filter(v => ['critical','serious'].includes(v.impact ?? ''))).toEqual([]);
  });
}

test('production brand assets remain authoritative in header and footer', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('header img[src*="logo-horizontal.svg"]')).toBeVisible();
  await expect(page.locator('footer img[src*="logo-horizontal-white.svg"]')).toBeVisible();
});

test('primary navigation reflects the accepted consultancy IA and keeps Secure Share separate', async ({ page }) => {
  await page.goto('/');
  const desktopLinks = page.locator('.desktop-nav > a');
  await expect(desktopLinks).toHaveCount(6);
  await expect(page.locator('.desktop-nav a[href="/services/"]')).toHaveText('Services');
  await expect(page.locator('.desktop-nav a[href="/work/"]')).toHaveText('Work');
  await expect(page.locator('.desktop-nav a[href="/approach/"]')).toHaveText('Approach');
  await expect(page.locator('.desktop-nav a[href="/about/"]')).toHaveText('About');
  await expect(page.locator('.desktop-nav a[href="/connect/"]').first()).toHaveText('Connect');
  await expect(page.locator('.desktop-nav a[href="/discovery/"]')).toHaveText('Project discovery');
  await expect(page.locator('footer a[href="/discovery/"]')).toHaveText('Project discovery');
  await expect(page.locator('header a[href="/share/"]')).toHaveCount(0);
  await expect(page.locator('header a[href="/contact/"]')).toHaveCount(0);
  await expect(page.locator('.desktop-nav a[href="/guides/"]')).toHaveCount(0);
  await expect(page.locator('footer a[href="/guides/"]')).toHaveText('Guides');
});

test('services page presents four problem-led service families and detail routes', async ({ page }) => {
  await page.goto('/services/');
  await expect(page.locator('.svc-card')).toHaveCount(4);
  await expect(page.locator('.svc-card__prompt')).toHaveCount(4);
  await expect(page.locator('.svc-card__icon .ui-icon')).toHaveCount(4);
  await expect(page.getByRole('heading', { level: 1, name: 'Start with what your business needs to work better.' })).toBeVisible();
  await expect(page.getByText('Our website feels dated, confusing, hard to maintain', { exact: false })).toBeVisible();
  await expect(page.getByText('We keep repeating the same work', { exact: false })).toBeVisible();
  await expect(page.locator('.svc-card a[href="/connect/"]')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Websites & Website Care' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Business Systems & Automation' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Digital Ownership & Platform Administration' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Technology Consulting' })).toBeVisible();

  await page.goto('/services/business-systems-automation/');
  await expect(page.locator('article[itemtype="https://schema.org/Service"]')).toHaveCount(1);
  await expect(page.locator('[itemtype="https://schema.org/BreadcrumbList"]')).toHaveCount(1);
  await expect(page.getByText('configure', { exact: false })).toBeVisible();
  // R5 interiors: one CTA per detail page (the band button, label = service.cta), no hero button.
  await expect(page.locator('.svc-cta a.button')).toHaveAttribute('href', '/connect/');
  await expect(page.locator('main a.button[href="/connect/"]')).toHaveCount(1);
  await expect(page.locator('.svc-outcomes__item')).toHaveCount(3);
  await expect(page.locator('.svc-outcomes')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Less repetitive manual work' })).toBeVisible();
  await expect(page.locator('.faq-item')).toHaveCount(3);
  await expect(page.getByText('Do you start by building custom software?')).toBeVisible();
  await expect(page.getByText('Will the automation become another system we have to maintain as the source of truth?')).toBeVisible();
  await expect(page.locator('[data-related-work]')).toHaveCount(2);
  await expect(page.getByRole('heading', { name: 'Document Control' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Secure Exchange' })).toBeVisible();
  await expect(page.getByText('Document Control and Secure Exchange show how LDW explores real workflow gaps', { exact: false })).toBeVisible();

  await page.goto('/services/website-care/');
  await expect(page.locator('.svc-outcomes__item')).toHaveCount(3);
  await expect(page.getByRole('heading', { name: 'A healthier site over time' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Read what website maintenance should actually check →' }))
    .toHaveAttribute('href', '/guides/website-maintenance-after-launch/');
  await expect(page.getByRole('link', { name: 'View Website Quality Toolkit source' })).toHaveAttribute('href', 'https://github.com/LowcountryDigitalWorks/website-quality-toolkit');

  await page.goto('/services/websites/');
  // R5 interiors: three example outcomes per page; the fourth Websites outcome is the documentation line in "What the work covers".
  await expect(page.locator('.svc-outcomes__item')).toHaveCount(3);
  await expect(page.getByRole('heading', { name: 'A clearer first impression' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Read the modernize vs. rebuild guide →' }))
    .toHaveAttribute('href', '/guides/modernize-or-rebuild-business-website/');
  await expect(page.getByText('That operating discipline is evidence of the method, not a client case study.', { exact: false })).toBeVisible();
});
test('Digital Ownership service provides a contextual path to the first-hand ownership guide', async ({ page }) => {
  await page.goto('/services/digital-ownership-platform-administration/');
  await expect(page.getByRole('link', { name: 'Read the website ownership & handoff guide →' }))
    .toHaveAttribute('href', '/guides/website-ownership-handoff/');
  await expect(page.getByText('LDW does not need to become the permanent recovery owner', { exact: false })).toBeVisible();
});


test('desktop three-outcome layout and sticky-header anchors preserve their UX invariants', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/services/business-systems-automation/');

  const grid = page.locator('.svc-outcomes');
  await expect(grid).toHaveCount(1);
  const gridState = await grid.evaluate((element) => ({
    columns: getComputedStyle(element).gridTemplateColumns.split(/\s+/).filter(Boolean).length,
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  }));
  expect(gridState.columns).toBe(3);
  expect(gridState.overflow).toBeFalsy();

  await page.goto('/services/business-systems-automation/#fit');
  await expect(page.locator('#fit')).toBeVisible();
  const anchorState = await page.evaluate(() => {
    const header = document.querySelector('.site-header');
    const target = document.querySelector('#fit');
    if (!header || !target) throw new Error('Expected sticky header and #fit target');
    return {
      headerBottom: header.getBoundingClientRect().bottom,
      targetTop: target.getBoundingClientRect().top,
    };
  });
  expect(anchorState.targetTop).toBeGreaterThan(anchorState.headerBottom);
});

test('homepage presents customer-first Coastal v2c entry paths and keeps discovery on its dedicated route', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Your website should bring in calls, not questions.' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Talk through your project' }).first()).toHaveAttribute('href', '/discovery/');
  await expect(page.locator('.desktop-nav a[href="/discovery/"]')).toHaveText('Project discovery');
  await expect(page.getByRole('link', { name: 'See the work' })).toHaveAttribute('href', '#client-work');
  await expect(page.locator('.hero-owner-card')).toHaveCount(1);
  await expect(page.locator('.problem-choice')).toHaveCount(4);
  await expect(page.getByText('I need a better website or online presence.', { exact: true })).toBeVisible();
  await expect(page.getByText("We waste time doing things manually / our tools don't talk.", { exact: true })).toBeVisible();
  await expect(page.getByText("I'm not sure what we own (domain, hosting, logins).", { exact: true })).toBeVisible();
  await expect(page.getByText("Something else / I'm not sure.", { exact: true })).toBeVisible();
  await expect(page.locator('.problem-choice[href="/services/websites/"]')).toHaveCount(1);
  await expect(page.locator('.problem-choice[href="/services/business-systems-automation/"]')).toHaveCount(1);
  await expect(page.locator('.problem-choice[href="/services/digital-ownership-platform-administration/"]')).toHaveCount(1);
  await expect(page.locator('.problem-choice[href="/discovery/"]')).toHaveCount(1);
  await expect(page.locator('#main-content form')).toHaveCount(0);
  await expect(page.locator('a[href*="suitedash"]')).toHaveCount(0);
  await expect(page.locator('.portfolio-grid--home .portfolio-card')).toHaveCount(5);
  await expect(page.getByText("LDW's custom-developed SEO research tool helps our team compare website findings", { exact: false })).toBeVisible();
  await expect(page.getByText('An internal dashboard prototype for bringing an owner’s priorities', { exact: false })).toBeVisible();
  const homeWorkThumbs = page.locator('.portfolio-grid--home .portfolio-card__visual img');
  const expectedWorkImageDimensions = [[720, 450], [720, 450], [1846, 1009], [1828, 1008]];
  await expect(homeWorkThumbs).toHaveCount(expectedWorkImageDimensions.length);
  for (let i = 0; i < expectedWorkImageDimensions.length; i += 1) {
    await expect(homeWorkThumbs.nth(i)).toHaveAttribute('loading', 'lazy');
    await homeWorkThumbs.nth(i).scrollIntoViewIfNeeded();
    await expect.poll(async () => homeWorkThumbs.nth(i).evaluate((img) => [img.complete, img.naturalWidth, img.naturalHeight]))
      .toEqual([true, ...expectedWorkImageDimensions[i]]);
  }
  await expect(page.locator('.faq-item')).toHaveCount(4);
  await expect(page.getByText('Do I need to know which LDW service I need?')).toBeVisible();
});

test('project discovery is a branded, accessible, privacy-first handoff to the quick request', async ({ page }) => {
  const response = await page.goto('/discovery');
  expect(response?.ok()).toBeTruthy();
  await expect(page.getByRole('heading', { level: 1, name: /Starting from scratch is fine too/i })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'A few useful details, then a human review.' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Privacy Notice' })).toHaveAttribute('href', '/privacy/');
  await expect(page.getByText(/passwords, MFA or recovery codes, API keys or tokens/i)).toBeVisible();
  await expect(page.getByText(/you don't need to send the same files again/i)).toBeVisible();
  await expect(page.locator('iframe, main form')).toHaveCount(0);

  const intakeLinks = page.locator('a[href="https://eddie-lowcountry.formaloo.me/o1whk7"]');
  await expect(intakeLinks).toHaveCount(2);
  for (const link of await intakeLinks.all()) {
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(link).toHaveAttribute('referrerpolicy', 'no-referrer');
  }
  await expect(page.locator('a[href="https://getaiform.com/r/XAqAsatn7H"]')).toHaveCount(0);

  const csp = response?.headers()['content-security-policy'];
  if (csp) expect(csp).not.toContain('getaiform.com');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex,nofollow');
});

test('Approach matches the accepted assess, improve-or-build, handoff-or-care method', async ({ page }) => {
  await page.goto('/approach/');
  await expect(page.getByRole('heading', { level: 1, name: 'From “this is not working” to a clear next step.' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Assess' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Improve or build' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Handoff or care' })).toBeVisible();
  await expect(page.locator('.approach-expectations .card')).toHaveCount(4);
  await expect(page.getByRole('heading', { name: 'Be willing not to build' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Tell Eddie what is not working' })).toHaveAttribute('href', '/connect/');
  await expect(page.getByRole('link', { name: 'Talk it through with Eddie' })).toHaveAttribute('href', '/connect/');
  await expect(page.getByRole('link', { name: 'See the evidence →' })).toHaveAttribute('href', '/work/');
  await expect(page.getByRole('link', { name: 'Find a service →' })).toHaveAttribute('href', '/services/');
  await expect(page.locator('a[href="/contact/"]')).toHaveCount(0);
});
test('Guides remain small, first-hand, source-linked, and publicity-safe', async ({ page }) => {
  await page.goto('/guides/');
  await expect(page.getByRole('heading', { level: 1, name: 'Practical guidance for owning and operating your digital systems.' })).toBeVisible();
  await expect(page.locator('.guide-card')).toHaveCount(3);
  await expect(page.getByRole('link', { name: 'Read the ownership guide →' })).toHaveAttribute('href', '/guides/website-ownership-handoff/');
  await expect(page.getByRole('link', { name: 'Read the modernize vs. rebuild guide →' })).toHaveAttribute('href', '/guides/modernize-or-rebuild-business-website/');
  await expect(page.getByRole('link', { name: 'Read the maintenance guide →' })).toHaveAttribute('href', '/guides/website-maintenance-after-launch/');
  await expect(page.getByText('No publishing treadmill.')).toBeVisible();
  await expect(page.locator('#main-content')).not.toContainText('Donovan Family Dentistry');
  await expect(page.locator('#main-content')).not.toContainText('East Coast Foam');

  await page.goto('/guides/website-ownership-handoff/');
  await expect(page.getByRole('heading', { level: 1, name: /Website ownership & handoff: what your business should control/i })).toBeVisible();
  await expect(page.locator('article[itemtype="https://schema.org/Article"]')).toHaveCount(1);
  await expect(page.locator('article [itemprop="author"][itemtype="https://schema.org/Person"] [itemprop="name"]')).toHaveText('Eddie Gugino');
  await expect(page.locator('time[itemprop="dateModified"]')).toHaveAttribute('datetime', '2026-10-01');
  await expect(page.locator('[itemprop="publisher"][itemid="https://lowcountrydigitalworks.com/#organization"]')).toHaveCount(1);
  await expect(page.locator('.guide-control-item')).toHaveCount(7);
  await expect(page.getByText('This is an operational guide, not legal advice.', { exact: false })).toBeVisible();
  await expect(page.getByText('Named access is easier to audit, reduce, and remove than a shared password.')).toBeVisible();
  await expect(page.getByText('A handoff should transfer operating context, not just send a ZIP file.')).toBeVisible();
  await expect(page.locator('.guide-source-list a')).toHaveCount(5);
  await expect(page.getByRole('link', { name: 'Digital Ownership service' })).toHaveAttribute('href', '/services/digital-ownership-platform-administration/');
  await expect(page.locator('#main-content')).not.toContainText('Donovan Family Dentistry');
  await expect(page.locator('#main-content')).not.toContainText('East Coast Foam');
  await expect(page.locator('#main-content form')).toHaveCount(0);

  await page.goto('/guides/website-maintenance-after-launch/');
  await expect(page.getByRole('heading', { level: 1, name: /Website maintenance after launch: what should actually be checked/i })).toBeVisible();
  await expect(page.locator('article[itemtype="https://schema.org/Article"]')).toHaveCount(1);
  await expect(page.locator('article [itemprop="author"][itemtype="https://schema.org/Person"] [itemprop="name"]')).toHaveText('Eddie Gugino');
  await expect(page.locator('time[itemprop="dateModified"]')).toHaveAttribute('datetime', '2026-10-01');
  await expect(page.locator('[itemprop="publisher"][itemid="https://lowcountrydigitalworks.com/#organization"]')).toHaveCount(1);
  await expect(page.getByText('Maintain the business path and the actual stack—not a generic checklist.')).toBeVisible();
  await expect(page.getByText('no tool alone can determine whether a site meets accessibility standards', { exact: false })).toBeVisible();
  await expect(page.getByText('There is no single honest rule that every business website needs the same daily, weekly, monthly, and quarterly checklist.', { exact: false })).toBeVisible();
  await expect(page.getByText('Static / low-runtime')).toBeVisible();
  await expect(page.getByText('CMS / plugin-heavy')).toBeVisible();
  await expect(page.locator('.guide-source-list a')).toHaveCount(6);
  await expect(page.locator('a[href="https://www.w3.org/WAI/standards-guidelines/wcag/"]')).toBeVisible();
  await expect(page.locator('a[href="https://www.w3.org/WAI/test-evaluate/"]')).toBeVisible();
  await expect(page.locator('a[href="https://developers.google.com/search/docs/appearance/page-experience"]')).toBeVisible();
  await expect(page.locator('a[href="https://developers.google.com/search/docs/appearance/core-web-vitals"]')).toBeVisible();
  await expect(page.locator('a[href="https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap"]')).toBeVisible();
  await expect(page.locator('a[href="https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls"]')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Website Care service' })).toHaveAttribute('href', '/services/website-care/');
  await expect(page.getByRole('link', { name: 'Ownership & handoff guide' })).toHaveAttribute('href', '/guides/website-ownership-handoff/');
  await expect(page.getByRole('link', { name: 'Talk through your site' })).toHaveAttribute('href', '/connect/');
  await expect(page.locator('#main-content')).not.toContainText('Donovan Family Dentistry');
  await expect(page.locator('#main-content')).not.toContainText('East Coast Foam');
  await expect(page.locator('#main-content form')).toHaveCount(0);

  await page.goto('/guides/modernize-or-rebuild-business-website/');
  await expect(page.getByRole('heading', { level: 1, name: /Modernize or rebuild\? How to decide what your business website actually needs/i })).toBeVisible();
  await expect(page.locator('article[itemtype="https://schema.org/Article"]')).toHaveCount(1);
  await expect(page.locator('article [itemprop="author"][itemtype="https://schema.org/Person"] [itemprop="name"]')).toHaveText('Eddie Gugino');
  await expect(page.locator('time[itemprop="dateModified"]')).toHaveAttribute('datetime', '2026-12-25');
  await expect(page.locator('[itemprop="publisher"][itemid="https://lowcountrydigitalworks.com/#organization"]')).toHaveCount(1);
  await expect(page.getByText('Do not rebuild a business website because of age alone.')).toBeVisible();
  await expect(page.getByText('blanket redirects to the homepage', { exact: false })).toBeVisible();
  await expect(page.locator('.guide-control-item')).toHaveCount(8);
  await expect(page.locator('.guide-source-list a')).toHaveCount(5);
  await expect(page.locator('a[href="https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes"]')).toBeVisible();
  await expect(page.locator('a[href="https://developers.google.com/search/docs/crawling-indexing/site-move-no-url-changes"]')).toBeVisible();
  await expect(page.locator('a[href="https://developers.google.com/search/docs/crawling-indexing/301-redirects"]')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Websites service →' })).toHaveAttribute('href', '/services/websites/');
  await expect(page.getByRole('link', { name: 'Ownership & handoff guide →' })).toHaveAttribute('href', '/guides/website-ownership-handoff/');
  await expect(page.getByRole('link', { name: 'Website maintenance guide →' })).toHaveAttribute('href', '/guides/website-maintenance-after-launch/');
  await expect(page.getByRole('link', { name: 'Talk through your website' })).toHaveAttribute('href', '/connect/');
  await expect(page.locator('#main-content')).not.toContainText('Donovan Family Dentistry');
  await expect(page.locator('#main-content')).not.toContainText('East Coast Foam');
  await expect(page.locator('#main-content form')).toHaveCount(0);
});


test('guide educational diagrams stay semantic, bounded, and mobile-readable', async ({ page }) => {
  await page.goto('/guides/website-ownership-handoff/');
  const ownership = page.locator('[data-education-diagram="ownership"]');
  await expect(ownership).toHaveCount(1);
  await expect(ownership.locator('figcaption')).toContainText('Website ownership map');
  await expect(ownership.locator('.ownership-node')).toHaveCount(6);
  await expect(ownership.getByText('Your business', { exact: true })).toBeVisible();
  await expect(ownership.getByText('Domain & DNS', { exact: true })).toBeVisible();
  await expect(ownership.getByText('Recovery, MFA & billing', { exact: true })).toBeVisible();
  await expect(ownership.locator('img, svg, canvas, script')).toHaveCount(0);

  await page.goto('/guides/website-maintenance-after-launch/');
  const care = page.locator('[data-education-diagram="care-loop"]');
  await expect(care).toHaveCount(1);
  await expect(care.locator('figcaption')).toContainText('Website care loop');
  await expect(care.locator('.care-loop > li')).toHaveCount(7);
  await expect(care.getByText('Observe', { exact: true })).toBeVisible();
  await expect(care.getByText('Validate', { exact: true })).toBeVisible();
  await expect(care.getByText('Repeat', { exact: true })).toBeVisible();
  await expect(care.locator('img, svg, canvas, script')).toHaveCount(0);

  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ['/guides/website-ownership-handoff/', '/guides/website-maintenance-after-launch/']) {
    await page.goto(route);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
    expect(overflow, `${route} educational diagram should not overflow horizontally`).toBeFalsy();
  }
});

test('work page separates permissioned client proof from LDW systems and preserves internal routes', async ({ page }) => {
  await page.goto('/work/');
  await expect(page.getByRole('heading', { level: 1, name: 'See the problem, the proof, and the boundary.' })).toBeVisible();

  const clientWork = page.locator('[data-client-work]');
  const internalProof = page.locator('[data-internal-proof]');
  await expect(clientWork).toHaveCount(1);
  await expect(internalProof).toHaveCount(1);
  await expect(clientWork.getByRole('heading', { level: 2, name: "Local sites we've rebuilt." })).toBeVisible();
  await expect(internalProof.getByText('LDW systems & internal proof', { exact: true })).toBeVisible();

  const clientBeforeInternal = await page.evaluate(() => {
    const client = document.querySelector('[data-client-work]');
    const internal = document.querySelector('[data-internal-proof]');
    if (!client || !internal) return false;
    return Boolean(client.compareDocumentPosition(internal) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  expect(clientBeforeInternal).toBeTruthy();

  const eastCoastFoam = clientWork.locator('[data-client-proof="East Coast Foam"]');
  await expect(eastCoastFoam.getByRole('heading', { level: 3, name: 'East Coast Foam' })).toBeVisible();
  await expect(eastCoastFoam.getByText('Website modernization & managed production', { exact: true })).toBeVisible();
  await expect(eastCoastFoam.getByRole('link', { name: 'Visit the live site →' })).toHaveAttribute('href', 'https://eastcoastfoamllc.com/');
  await expect(eastCoastFoam).toContainText('Customer owns the production repository and infrastructure');
  await expect(eastCoastFoam).toContainText('No revenue, lead, ranking, or energy-result claim.');

  const donovan = clientWork.locator('[data-client-proof="Donovan Family Dentistry"]');
  await expect(donovan.getByRole('heading', { level: 3, name: 'Donovan Family Dentistry' })).toBeVisible();
  await expect(donovan.getByText('Website modernization & launch hardening', { exact: true })).toBeVisible();
  await expect(donovan.getByRole('link', { name: 'Visit the live site →' })).toHaveAttribute('href', 'https://donovanfamilydentistry.com/');
  await expect(donovan).toContainText('Public website work only.');
  await expect(donovan).toContainText('No patient-growth, treatment-outcome, HIPAA-certification, compliance-certification, or customer-owned-repository claim.');

  await expect(internalProof.locator('.portfolio-card')).toHaveCount(5);
  await expect(internalProof.locator('.portfolio-card__context')).toHaveCount(5);
  const workThumbs = internalProof.locator('.portfolio-card__visual img');
  const expectedWorkImageDimensions = [[720, 450], [720, 450], [1846, 1009], [1828, 1008]];
  await expect(workThumbs).toHaveCount(expectedWorkImageDimensions.length);
  for (let i = 0; i < expectedWorkImageDimensions.length; i += 1) {
    await expect.poll(async () => workThumbs.nth(i).evaluate((img) => [img.complete, img.naturalWidth, img.naturalHeight]))
      .toEqual([true, ...expectedWorkImageDimensions[i]]);
  }

  await expect(internalProof.getByRole('heading', { level: 3, name: 'Document Control' })).toBeVisible();
  await expect(internalProof.getByRole('heading', { level: 3, name: 'G.A.S. Engine' })).toBeVisible();
  await expect(internalProof.getByRole('heading', { level: 3, name: 'Owner Console' })).toBeVisible();
  await expect(internalProof.getByRole('heading', { level: 3, name: 'Reputation / MGR' })).toBeVisible();
  await expect(internalProof.getByRole('heading', { level: 3, name: 'Interview Facilitator' })).toBeVisible();
  await expect(internalProof.locator('a[href="/work/document-control/"]')).toHaveCount(2);
  await expect(internalProof.locator('a[href="/work/secure-exchange/"]')).toHaveCount(0);
  await expect(internalProof.locator('a[href="/work/gas-engine/"]')).toHaveCount(2);

  const documentControlCard = internalProof.locator('.portfolio-card').filter({ hasText: 'Document Control' });
  const gasCard = internalProof.locator('.portfolio-card').filter({ hasText: 'G.A.S. Engine' });
  const reputationCard = internalProof.locator('.portfolio-card').filter({ hasText: 'Reputation / MGR' });
  await expect(documentControlCard.locator('.portfolio-card__boundary')).toContainText('Active development · not a production customer deployment.');
  await expect(gasCard.locator('.portfolio-card__boundary')).toContainText('Internal infrastructure · not customer SaaS.');
  await expect(reputationCard.locator('.portfolio-card__boundary')).toContainText('Active product research · no working app or customer service.');
  await expect(internalProof).toContainText('Owner Console');
  await expect(internalProof).toContainText('No live accounts or actions');

  await expect(page.getByText('They are not customer case studies.', { exact: false })).toHaveCount(0);
  await expect(page.getByText('These are LDW-owned examples of method and product development. They are not presented as completed customer case studies.', { exact: true })).toHaveCount(0);
  await expect(page.locator('#main-content')).not.toContainText('increased revenue');
  await expect(page.locator('#main-content')).not.toContainText('more leads');
  await expect(page.locator('#main-content')).not.toContainText('improved rankings');
  await expect(page.locator('#main-content')).not.toContainText('patient growth');
  await expect(page.locator('#main-content')).not.toContainText('treatment outcomes');
  await expect(page.locator('#main-content')).not.toContainText('HIPAA certified');
  await expect(page.locator('#main-content')).not.toContainText('customer-owned source repository');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/work/');
  const mobileClearance = await page.evaluate(() => ({
    bodyPadding: Number.parseFloat(getComputedStyle(document.body).paddingBottom),
  }));
  expect(mobileClearance.bodyPadding).toBeGreaterThanOrEqual(80);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
  expect(overflow, '/work/ client proof should not overflow horizontally').toBeFalsy();

  await page.goto('/work/gas-engine/');
  await expect(page.locator('.project-detail-grid .lede')).toContainText("G.A.S. is LDW's custom-developed SEO research tool");
  await expect(page.getByText('Current boundary:', { exact: false })).toBeVisible();
  await expect(page.getByRole('link', { name: 'See the evidence' })).toHaveAttribute('href', '#proof');
  await expect(page.locator('#proof')).toHaveCount(1);
  await expect(page.locator('.project-detail-grid .lede')).toContainText("LDW's custom-developed SEO research tool");
  await expect(page.locator('.project-process__step')).toHaveCount(4);
  await expect(page.locator('.faq-item')).toHaveCount(2);
  await expect(page.getByText('Can a customer buy G.A.S. Engine as standalone software?')).toBeVisible();
  await expect(page.getByRole('link', { name: 'View source' })).toHaveAttribute('href', 'https://github.com/LowcountryDigitalWorks/gas-engine');
  await expect(page.locator('.project-visual')).toHaveCount(1);
  await expect(page.locator('img[src="/work-assets/gas-workbench-current.png"]')).toBeVisible();
  await expect(page.getByText('Current Workbench screen', { exact: false })).toBeVisible();

  await page.goto('/work/document-control/');
  await expect(page.getByText('It is not a production customer deployment', { exact: false })).toBeVisible();
  await expect(page.getByText('Is Document Control a finished DMS or eQMS that LDW is selling today?')).toBeVisible();
  await expect(page.locator('.project-visual')).toHaveCount(2);
  await expect(page.locator('img[src="/work-assets/document-control-overview.jpg"]')).toBeVisible();
  await expect(page.locator('img[src="/work-assets/document-control-workflow.jpg"]')).toBeVisible();

  await page.goto('/work/secure-exchange/');
  await expect(page.locator('.project-visual')).toHaveCount(2);
  await expect(page.locator('img[src="/work-assets/secure-exchange-intake.jpg"]')).toBeVisible();
  await expect(page.getByText('Dark-mode staff work item demonstrating resolution', { exact: false })).toBeVisible();
});

test('founder structure uses the owner-approved portrait and approved trust facts', async ({ page }) => {
  // R5 polish: the founder photo appears once per page. On Home it lives in the "Work with Eddie" band (Coordinator pick), not the hero card.
  const portraitExpectations = [
    { route: '/', width: '320', height: '320', naturalHeight: 600 },
    { route: '/about/', width: '480', height: '480', naturalHeight: 600 },
  ];
  for (const { route, width, height, naturalHeight } of portraitExpectations) {
    await page.goto(route);
    const portrait = page.locator('[data-founder-portrait]');
    await expect(portrait).toHaveCount(1);
    await expect(portrait).toHaveAttribute('src', '/founder/eddie-gugino-founder.webp');
    await expect(portrait).toHaveAttribute('alt', 'Eddie Gugino, founder of Lowcountry Digital Works');
    await expect(portrait).toHaveAttribute('width', width);
    await expect(page.locator('img[src="/founder/eddie-gugino-founder.webp"]')).toHaveCount(1);
    await expect(portrait).toHaveAttribute('height', height);
    await portrait.scrollIntoViewIfNeeded();
    await expect.poll(async () => portrait.evaluate((img) => ({
      complete: img.complete,
      naturalWidth: img.naturalWidth,
      naturalHeight: img.naturalHeight,
    }))).toEqual({ complete: true, naturalWidth: 480, naturalHeight });
    await expect(page.locator('[data-owner-asset-pending="founder-photo"]')).toHaveCount(0);
  }

  await page.goto('/');
  await expect(page.locator('#main-content').getByText('Eddie Gugino', { exact: false })).toBeVisible();
  await expect(page.locator('.hero-owner-card').getByText('15+ years across IT, systems, security, and delivery', { exact: false })).toBeVisible();
  await expect(page.locator('.hero-owner-card').getByText('You work directly with the person doing the work.', { exact: false })).toBeVisible();

  await page.goto('/about/');
  await expect(page.getByRole('heading', { level: 1, name: 'Local, practical, and accountable by design.' })).toBeVisible();
  await expect(page.getByText('Beaufort, South Carolina · Owner-operated', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'One accountable point of contact from the first conversation through handoff.' })).toBeVisible();
  await expect(page.locator('[itemtype="https://schema.org/Person"]')).toHaveCount(2);
  await expect(page.getByText('CISSP certification', { exact: false })).toBeVisible();
  await expect(page.getByText('degrees in Cybersecurity and Network Systems Management', { exact: false })).toBeVisible();
  await expect(page.getByText('Risk Management Framework (RMF) compliance and security assessment', { exact: false })).toBeVisible();
  await expect(page.getByText('Navy Corpsman service with', { exact: false })).toBeVisible();
  await expect(page.getByText('enterprise hospital IT', { exact: false })).toBeVisible();
  const linkedIn = page.getByRole('link', { name: 'View Eddie on LinkedIn →' });
  await expect(linkedIn).toHaveAttribute('href', 'https://www.linkedin.com/in/edwin-gugino-3003885a');
  await expect(linkedIn).toHaveAttribute('rel', /\bme\b/);
  const linkedInLogo = linkedIn.locator('img[src="/brand/social/linkedin/LI-In-Bug.png"]');
  await expect(linkedInLogo).toHaveAttribute('alt', '');
  await expect(linkedInLogo).toHaveAttribute('width', '28');
  await expect(linkedInLogo).toHaveAttribute('height', '24');
  await linkedInLogo.scrollIntoViewIfNeeded();
  await expect.poll(async () => linkedInLogo.evaluate((img) => ({
    complete: img.complete,
    naturalWidth: img.naturalWidth,
    naturalHeight: img.naturalHeight,
  }))).toEqual({ complete: true, naturalWidth: 635, naturalHeight: 540 });
  await expect(page.locator('[itemtype="https://schema.org/Person"] link[itemprop="sameAs"][href="https://www.linkedin.com/in/edwin-gugino-3003885a"]')).toHaveCount(1);
  await expect(page.locator('body')).not.toContainText('Coalfire');
  await expect(page.locator('body')).not.toContainText('security clearance');
  await expect(page.locator('body')).not.toContainText('Authority to Operate');
});

test('Connect is a mobile-first stable contact destination with accessible contact-card and social iconography', async ({ page }) => {
  await page.goto('/connect/');
  const main = page.locator('#main-content');
  await expect(main.getByRole('heading', { level: 1, name: 'Tell me what is getting in the way.' })).toBeVisible();
  await expect(main.getByText('You do not need a polished scope or the right technical terminology.', { exact: false })).toBeVisible();
  await expect(main.getByText('Eddie Gugino', { exact: false })).toBeVisible();
  await expect(main.getByRole('heading', { name: 'A useful first message can be simple.' })).toBeVisible();
  await expect(main.locator('a[href="sms:+18436333123"]')).toBeVisible();
  await expect(main.locator('a[href="tel:+18436333123"]')).toBeVisible();
  await expect(main.locator('a[href="mailto:eddie@lowcountrydigitalworks.com"]')).toBeVisible();
  await expect(main.locator('a[href="mailto:eddie@lowcountrydigitalworks.com"]')).not.toHaveCSS('grid-column', '1 / -1');
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    const emailWithinViewport = await main.locator('a[href="mailto:eddie@lowcountrydigitalworks.com"]').evaluate((link) => {
      const bounds = link.getBoundingClientRect();
      return bounds.left >= 0 && bounds.right <= document.documentElement.clientWidth;
    });
    expect(emailWithinViewport, `Connect email action should fit at ${width}px`).toBeTruthy();
    const pageOverflows = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
    expect(pageOverflows, `Connect should not overflow at ${width}px`).toBeFalsy();
  }
  await expect(main.locator('a[href="https://www.facebook.com/LowcountryDigitalWorks/"]')).toBeVisible();
  await expect(main.locator('a[href="https://x.com/LocoDW"]')).toBeVisible();
  const contactCard = main.locator('a[href^="/eddie-gugino-lowcountry-digital-works.vcf"]');
  await expect(contactCard).toBeVisible();
  await expect(contactCard).toContainText('Save contact');
  await expect(main).not.toContainText('Save vCard');
  // k5d: Text, Call and Email live on the contact card itself (the separate action tiles are gone).
  await expect(main.locator('.biz-card .biz-card__actions .ui-icon')).toHaveCount(3);
  await expect(main.locator('.biz-card .biz-card__actions a')).toHaveCount(3);
  await expect(main.locator('.connect-actions')).toHaveCount(0);
  await expect(main.locator('.connect-links .ui-icon')).toHaveCount(2);
  await expect(main.locator('.ui-icon[aria-hidden="true"]')).toHaveCount(5);

  const discovery = main.locator('.connect-discovery');
  await expect(discovery).toHaveCount(1);
  await expect(discovery.getByRole('heading', { name: "Tell us what you're trying to improve." })).toBeVisible();
  const discoveryLink = discovery.getByRole('link', { name: 'Open guided project form' });
  await expect(discoveryLink).toHaveAttribute('href', 'https://eddie-lowcountry.formaloo.me/o1whk7');
  await expect(discovery.getByText('Hosted by Formaloo.', { exact: false })).toBeVisible();
  await expect(discovery.getByRole('link', { name: 'Read the LDW Privacy Notice.' })).toHaveAttribute('href', '/privacy/');
  await expect(discovery.getByText('Do not submit passwords', { exact: false })).toBeVisible();
  await expect(discovery.getByText('not a quote, contract, or commitment', { exact: false })).toBeVisible();

  const disclosurePrecedesCta = await discovery.evaluate((section) => {
    const disclosure = section.querySelector('.connect-discovery__handoff');
    const cta = section.querySelector('a[href="https://eddie-lowcountry.formaloo.me/o1whk7"]');
    if (!disclosure || !cta) return false;
    const relation = disclosure.compareDocumentPosition(cta);
    return Boolean(relation & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  expect(disclosurePrecedesCta).toBeTruthy();

  await expect(main.locator('a[href*="suitedash"]')).toHaveCount(0);
  await expect(main.locator('form, iframe')).toHaveCount(0);

  const contactCardLink = main.locator('a.biz-card__save[href^="/eddie-gugino-lowcountry-digital-works.vcf"]');
  await expect(contactCardLink).toHaveAttribute('download', '');
  await contactCardLink.focus();
  await expect(contactCardLink).toBeFocused();

  const vcard = await page.request.get('/eddie-gugino-lowcountry-digital-works.vcf');
  expect(vcard.ok()).toBeTruthy();
  assertVcard3CrlfBytes(Buffer.from(await vcard.body()));
});

test('Contact and footer iconography supplements visible labels rather than replacing them', async ({ page }) => {
  await page.goto('/contact/');
  const main = page.locator('#main-content');
  await expect(main.getByRole('link', { name: /Text 843-633-3123/ })).toBeVisible();
  await expect(main.getByRole('link', { name: /Call 843-633-3123/ })).toBeVisible();
  await expect(main.getByRole('link', { name: 'Facebook' })).toBeVisible();
  await expect(main.getByRole('link', { name: 'X', exact: true })).toBeVisible();
  await expect(main.locator('.ui-icon[aria-hidden="true"]')).toHaveCount(6);

  const footer = page.locator('footer');
  await expect(footer.getByRole('link', { name: 'Facebook' })).toBeVisible();
  await expect(footer.getByRole('link', { name: 'X', exact: true })).toBeVisible();
  await expect(footer.getByRole('link', { name: 'LinkedIn' })).toBeVisible();
  // R5 polish (owner REVISE 9): one oyster tile for all three marks; each glyph keeps its own brand colour (LinkedIn [in] unaltered).
  for (const name of ['facebook', 'x', 'linkedin']) await expect(footer.locator(`.social-mark--${name}`)).toHaveCSS('background-color', 'rgb(239, 233, 221)');
  await expect(footer.locator('.social-mark--facebook')).toHaveCSS('color', 'rgb(24, 119, 242)');
  await expect(footer.locator('.social-mark--x')).toHaveCSS('color', 'rgb(0, 0, 0)');
  await expect(footer.locator('.social-mark--linkedin')).toHaveCSS('color', 'rgb(10, 102, 194)');
  // R5 interiors: LinkedIn is now an Icon like Facebook and X (was an <img>), so five icons.
  // k5f: the footer Appearance control adds three icon-only radios (sun, moon, monitor) with their own accessible names; the five
  // label-supplementing icons are counted outside it.
  await expect(footer.locator('.ui-icon[aria-hidden="true"]:not([data-appearance-control] .ui-icon)')).toHaveCount(5);
  await expect(footer.locator('[data-appearance-control] .ui-icon[aria-hidden="true"]')).toHaveCount(3);
});

test('privacy page reflects the current no-nonessential-cookie posture without a cosmetic consent banner', async ({ page }) => {
  await page.goto('/privacy/');
  await expect(page.getByRole('heading', { name: 'Cookies, browser storage, and tracking' })).toBeVisible();
  if (process.env.ANALYTICS_ENABLED === '1') {
    // Analytics build: the disclosure replaces the no-analytics sentences. The banner itself is created at runtime on the production host only, so static markup still has no cookie/consent element.
    await expect(page.getByText('uses analytics and site-experience tools', { exact: false })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Your analytics choices' })).toBeVisible();
    await expect(page.getByText('does not intentionally use advertising trackers', { exact: false })).toHaveCount(0);
  } else {
    await expect(page.getByText('does not intentionally use advertising trackers', { exact: false })).toBeVisible();
    await expect(page.getByText('does not display a cookie banner merely for appearance', { exact: false })).toBeVisible();
  }
  await expect(page.getByRole('heading', { name: 'Do Not Track and cross-site collection' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Review, correction, and deletion requests' })).toBeVisible();
  await expect(page.getByText('Lowcountry Digital Works LLC, operating as Lowcountry Digital Works', { exact: false })).toBeVisible();
  await expect(page.getByText('Effective date:', { exact: false })).toBeVisible();
  await expect(page.locator('[class*="cookie"], [id*="cookie"], [class*="consent"], [id*="consent"]')).toHaveCount(0);
});

test('legal and accessibility surfaces preserve narrow public-site boundaries', async ({ page }) => {
  await page.goto('/accessibility/');
  await expect(page.getByRole('heading', { level: 1, name: 'Accessibility Statement' })).toBeVisible();
  await expect(page.getByText('targets WCAG 2.2 Level AA where applicable', { exact: false })).toBeVisible();
  await expect(page.getByText('not a guarantee', { exact: false })).toBeVisible();
  await expect(page.locator('#main-content').getByRole('link', { name: 'eddie@lowcountrydigitalworks.com' })).toHaveAttribute('href', 'mailto:eddie@lowcountrydigitalworks.com');

  await page.goto('/terms/');
  await expect(page.getByRole('heading', { level: 1, name: 'Website Terms' })).toBeVisible();
  await expect(page.getByText('does not by itself create a client relationship', { exact: false })).toBeVisible();
  await expect(page.getByText('does not by itself certify', { exact: false })).toBeVisible();
  await expect(page.getByText('Lowcountry Digital Works LLC, operating as Lowcountry Digital Works', { exact: false })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Privacy Notice' })).toHaveAttribute('href', '/privacy/');
  await expect(page.getByRole('link', { name: 'Accessibility Statement' })).toHaveAttribute('href', '/accessibility/');

  const footer = page.locator('footer');
  await expect(footer.getByRole('link', { name: 'Privacy', exact: true })).toHaveAttribute('href', '/privacy/');
  // Analytics build only: the footer also carries the revoke link ("Privacy choices"); the default build must not.
  await expect(footer.getByRole('link', { name: 'Privacy choices' })).toHaveCount(process.env.ANALYTICS_ENABLED === '1' ? 1 : 0);
  await expect(footer.getByRole('link', { name: 'Accessibility' })).toHaveAttribute('href', '/accessibility/');
  await expect(footer.getByRole('link', { name: 'Website Terms' })).toHaveAttribute('href', '/terms/');
});

test('verified public entity links expose one Organization identity without private-location claims', async ({ page }) => {
  await page.goto('/');
  const entity = page.locator('footer [itemtype="https://schema.org/Organization"]').first();
  await expect(entity).toHaveCount(1);
  await expect(entity).toHaveAttribute('itemid', 'https://lowcountrydigitalworks.com/#organization');
  await expect(entity.locator('strong[itemprop="name"]')).toHaveText('Lowcountry Digital Works');
  const founder = entity.locator('[itemprop="founder"][itemtype="https://schema.org/Person"]');
  await expect(founder).toHaveCount(1);
  await expect(founder.locator('[itemprop="name"]')).toHaveText('Eddie Gugino');
  await expect(founder.locator('[itemprop="jobTitle"]')).toHaveText('Founder');
  await expect(entity.locator('a[itemprop="url"]')).toHaveAttribute('href', '/');
  await expect(entity.locator('[itemprop="areaServed"]')).toHaveText('South Carolina Lowcountry');
  await expect(entity.locator('a[itemprop="email"]')).toHaveAttribute('href', 'mailto:eddie@lowcountrydigitalworks.com');
  await expect(entity.locator('a[itemprop="telephone"]')).toHaveAttribute('href', 'tel:+18436333123');
  await expect(entity.locator('a[itemprop="sameAs"]')).toHaveCount(3);
  await expect(entity.locator('a[href="https://www.facebook.com/LowcountryDigitalWorks/"]')).toHaveCount(1);
  await expect(entity.locator('a[href="https://x.com/LocoDW"]')).toHaveCount(1);
  await expect(entity.locator('a[href="https://www.linkedin.com/in/edwin-gugino-3003885a"]')).toHaveCount(1);
  await expect(page.locator('[itemtype="https://schema.org/ProfessionalService"]')).toHaveCount(0);
  await expect(entity.locator('[itemprop="address"]')).toHaveCount(0);
  await expect(page.locator('a[href*="linkedin.com/company"]')).toHaveCount(0);

  await page.goto('/services/business-systems-automation/');
  const provider = page.locator('[itemprop="provider"][itemtype="https://schema.org/Organization"]');
  await expect(provider).toHaveCount(1);
  await expect(provider).toHaveAttribute('itemid', 'https://lowcountrydigitalworks.com/#organization');
});

test('home page exposes one WebSite identity for preferred site-name discovery', async ({ page }) => {
  await page.goto('/');
  const website = page.locator('[itemtype="https://schema.org/WebSite"]');
  await expect(website).toHaveCount(1);
  await expect(website).toHaveAttribute('itemid', 'https://lowcountrydigitalworks.com/#website');
  await expect(website.locator('link[itemprop="url"]')).toHaveAttribute('href', 'https://lowcountrydigitalworks.com/');
  await expect(website.locator('meta[itemprop="name"]')).toHaveAttribute('content', 'Lowcountry Digital Works');
  await expect(website.locator('meta[itemprop="alternateName"]')).toHaveAttribute('content', 'LDW');
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);

  await page.goto('/services/');
  await expect(page.locator('[itemtype="https://schema.org/WebSite"]')).toHaveCount(0);
});

test('page metadata includes canonical Open Graph and Twitter fields', async ({ page }) => {
  await page.goto('/services/websites/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://lowcountrydigitalworks.com/services/websites/');
  await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute('content', 'Lowcountry Digital Works');
  await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute('content', /Websites/);
  await expect(page.locator('meta[name="twitter:description"]')).toHaveAttribute('content', /accessible/i);

  await page.goto('/contact/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://lowcountrydigitalworks.com/connect/');
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', 'https://lowcountrydigitalworks.com/connect/');

  await page.goto('/connect/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://lowcountrydigitalworks.com/connect/');
});

test('robots preserves search and AI-answer visibility while opting out of training', async ({ page }) => {
  const response = await page.request.get('/robots.txt');
  expect(response.ok()).toBeTruthy();
  const robots = (await response.text())
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line && !line.startsWith('#'))
    .join('\n');
  expect(robots).toContain('Content-Signal: search=yes, ai-input=yes, ai-train=no, use=reference');
  expect(robots).toContain('User-agent: GPTBot\nDisallow: /');
  expect(robots).toContain('Sitemap: https://lowcountrydigitalworks.com/sitemap.xml');
  expect(robots).not.toContain('User-agent: OAI-SearchBot\nDisallow:');
  expect(robots).not.toContain('User-agent: Google-Extended\nDisallow:');
});

test('technology marks are served locally without third-party image requests', async ({ page }) => {
  await page.goto('/work/');
  const marks = page.locator('.technology-compact__item img');
  await expect(marks).toHaveCount(5);
  const origins = await marks.evaluateAll(images => images.map(image => new URL(image.src).origin));
  const pageOrigin = new URL(page.url()).origin;
  expect(origins.every(origin => origin === pageOrigin)).toBeTruthy();
});

test('contact keeps direct email text and phone actions without a public form', async ({ page }) => {
  await page.goto('/contact/');
  const main = page.locator('#main-content');
  await expect(main.locator('a[href="mailto:eddie@lowcountrydigitalworks.com"]')).toBeVisible();
  await expect(main.locator('a[href="sms:+18436333123"]')).toBeVisible();
  await expect(main.locator('a[href="tel:+18436333123"]')).toBeVisible();
  await expect(main.locator('form')).toHaveCount(0);
});

test('Secure Share preserves approved warnings and fixed same-origin CTA', async ({ page }) => {
  await page.goto('/share/');
  await expect(page.getByRole('heading', { level: 1, name: 'Share requested sensitive information.' })).toBeVisible();
  await expect(page.getByText('Non-regulated files specifically requested by Lowcountry Digital Works.')).toBeVisible();
  await expect(page.getByText('Medical records or protected health information (PHI).')).toBeVisible();
  await expect(page.getByText('Controlled Unclassified Information (CUI).')).toBeVisible();
  await expect(page.getByText('Payment-card information.')).toBeVisible();
  await expect(page.getByText(/government identifiers/)).toBeVisible();
  await expect(page.getByText('Any other regulated data.')).toBeVisible();
  await expect(page.getByText(/unrelated to a Lowcountry Digital Works request/)).toBeVisible();
  await expect(page.getByText('Maximum 10 files per submission.')).toBeVisible();
  await expect(page.getByText('Maximum 500 MB per file.')).toBeVisible();
  await expect(page.getByText("You'll continue to the Secure Share portal.")).toBeVisible();

  const cta = page.getByRole('link', { name: 'Continue to Secure Share' });
  await expect(cta).toHaveAttribute('href', '/share/continue');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex,noarchive');
  await expect(page.locator('header a[href="/share/"]')).toHaveCount(0);
  await expect(page.locator('main a[href^="http://"], main a[href^="https://"]')).toHaveCount(0);
});

test('mobile layout has no horizontal overflow across all public and utility routes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of routes) {
    await page.goto(route);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
    expect(overflow, `${route} should not overflow horizontally`).toBeFalsy();
  }
});

test('shared footer contact stays visible and unclipped across mobile and tablet breakpoints', async ({ page }) => {
  // Explicitly straddle the two responsive transitions and the observed
  // production overflow range. Page scrollWidth alone misses overflow:hidden.
  for (const width of [320, 375, 760, 761, 768, 820, 900, 1000, 1001, 1024, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ['/', '/services/website-care/']) {
      await page.goto(route);
      const geometry = await page.evaluate(() => {
        const clientWidth = document.documentElement.clientWidth;
        const footerLinks = ['email', 'telephone'].map((itemprop) => {
          const anchor = document.querySelector(`footer .footer-contact a[itemprop="${itemprop}"]`);
          if (!anchor) return { itemprop, present: false };
          const rect = anchor.getBoundingClientRect();
          return {
            itemprop,
            present: true,
            width: rect.width,
            left: rect.left,
            right: rect.right,
            visible: getComputedStyle(anchor).visibility === 'visible',
          };
        });
        return {
          clientWidth,
          scrollWidth: document.documentElement.scrollWidth,
          footerLinks,
        };
      });
      expect(geometry.scrollWidth, `document overflow at ${route} / ${width}px`)
        .toBeLessThanOrEqual(geometry.clientWidth + 1);
      for (const link of geometry.footerLinks) {
        const context = `${link.itemprop} at ${route} / ${width}px`;
        expect(link.present, `${context}: contact link missing`).toBe(true);
        expect(link.visible, `${context}: contact link hidden`).toBe(true);
        expect(link.width, `${context}: contact link collapsed`).toBeGreaterThan(0);
        expect(link.left, `${context}: contact clipped on the left`).toBeGreaterThanOrEqual(-1);
        expect(link.right, `${context}: contact clipped on the right`)
          .toBeLessThanOrEqual(geometry.clientWidth + 1);
      }
    }
  }
});

test('footer contact remains readable without clipping at 125 percent root text size', async ({ page }) => {
  // Reproduce text enlargement, not device-pixel zoom. Keep the browser's
  // CSS viewport fixed while increasing rem-based layout and text by 25%.
  for (const width of [320, 375, 761, 768, 900, 1001, 1024, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ['/', '/services/website-care/']) {
      await page.goto(route);
      const result = await page.evaluate(() => {
        document.documentElement.style.fontSize = '125%';
        const link = document.querySelector('footer .footer-contact a[itemprop="email"]');
        const span = link?.querySelector('span');
        const bounds = link?.getBoundingClientRect();
        return {
          rootFontPx: Number.parseFloat(getComputedStyle(document.documentElement).fontSize),
          clientWidth: document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth,
          left: bounds?.left,
          right: bounds?.right,
          linkWidth: bounds?.width,
          text: span?.textContent?.trim(),
          wrap: span ? getComputedStyle(span).overflowWrap : null,
        };
      });
      const context = `${route} at ${width}px, 125% root text`;
      expect(result.rootFontPx, context).toBeGreaterThanOrEqual(19.5);
      expect(result.text?.length, context).toBeGreaterThan(0);
      expect(result.wrap, context).toBe('anywhere');
      expect(result.linkWidth, context).toBeGreaterThan(0);
      expect(result.left, context).toBeGreaterThanOrEqual(-1);
      expect(result.right, context).toBeLessThanOrEqual(result.clientWidth + 1);
      expect(result.scrollWidth, context).toBeLessThanOrEqual(result.clientWidth + 1);
    }
  }
});

test('homepage internal navigation targets resolve', async ({ page }) => {
  await page.goto('/');
  const hrefs = await page.locator('a[href^="/"]').evaluateAll(as => [...new Set(as.map(a => a.getAttribute('href')).filter(Boolean))]);
  for (const href of hrefs) {
    if (href === '/share/continue') continue;
    const response = await page.request.get(href);
    expect(response.ok(), `${href} should resolve`).toBeTruthy();
  }
});

test('sitemap includes expanded public routes and excludes Secure Share', async ({ page }) => {
  const response = await page.request.get('/sitemap.xml');
  expect(response.ok()).toBeTruthy();
  const xml = await response.text();
  expect(xml).toContain('https://lowcountrydigitalworks.com/connect/');
  expect(xml).not.toContain('https://lowcountrydigitalworks.com/contact/');
  expect(xml).toContain('https://lowcountrydigitalworks.com/guides/');
  expect(xml).toContain('https://lowcountrydigitalworks.com/guides/modernize-or-rebuild-business-website/');
  expect(xml).toContain('https://lowcountrydigitalworks.com/guides/website-maintenance-after-launch/');
  expect(xml).toContain('https://lowcountrydigitalworks.com/guides/website-ownership-handoff/');
  expect(xml).toContain('https://lowcountrydigitalworks.com/services/website-care/');
  expect(xml).toContain('https://lowcountrydigitalworks.com/work/gas-engine/');
  expect(xml).toContain('https://lowcountrydigitalworks.com/work/owner-console/');
  expect(xml).toContain('https://lowcountrydigitalworks.com/work/reputation/');
  expect(xml).toContain('https://lowcountrydigitalworks.com/work/interview-facilitator/');
  expect(xml).not.toContain('https://lowcountrydigitalworks.com/share');
});

test('Manrope is delivered locally and used as the lead interface font', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const fontState = await page.evaluate(() => ({
    bodyFamily: getComputedStyle(document.body).fontFamily,
    manropeAvailable: document.fonts.check('16px "Manrope Variable"', 'Lowcountry Digital Works'),
    fontOrigins: performance.getEntriesByType('resource')
      .map(entry => entry.name)
      .filter(name => /\.(woff2?|ttf|otf)(\?|$)/i.test(name))
      .map(name => new URL(name).origin),
    pageOrigin: location.origin,
  }));
  expect(fontState.bodyFamily).toContain('Manrope Variable');
  expect(fontState.manropeAvailable).toBeTruthy();
  expect(fontState.fontOrigins.length).toBeGreaterThan(0);
  expect(fontState.fontOrigins.every(origin => origin === fontState.pageOrigin)).toBeTruthy();
});
