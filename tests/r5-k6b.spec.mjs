import { test, expect } from '@playwright/test';

test.skip(({ isMobile }) => isMobile, 'viewports are set per test');

const BAR = '.mobile-contact-bar';
const SHORT = [[375, 667], [390, 667]];
const TALL_PHONE = [[360, 780], [390, 844]];

async function clearance(page, cardSel) {
  return page.evaluate(({ cardSel, barSel }) => {
    const card = document.querySelector(cardSel);
    const bar = document.querySelector(barSel);
    if (!card || !bar) return null;
    const cr = card.getBoundingClientRect();
    const br = bar.getBoundingClientRect();
    const hero = document.querySelector('main > .hero, main > .page-hero');
    const hs = hero ? getComputedStyle(hero) : null;
    const navy = document.querySelector('.hero-navy-plate');
    const copy = document.querySelector('.about-lead__copy');
    const owner = document.querySelector('.hero-owner-card');
    return {
      clear: br.top - cr.bottom,
      barTop: br.top,
      cardBottom: cr.bottom,
      cardTop: cr.top,
      heroPT: hs ? hs.paddingTop : null,
      navyPB: navy ? getComputedStyle(navy).paddingBottom : null,
      navyPT: navy ? getComputedStyle(navy).paddingTop : null,
      ownerMT: owner ? getComputedStyle(owner).marginTop : null,
      copyPT: copy ? getComputedStyle(copy).paddingTop : null,
    };
  }, { cardSel, barSel: BAR });
}

test('k6b P2-1: on short phones the Home founder card clears the contact bar by at least 24px; taller phones keep the pre-k6b spacing', async ({ browser }) => {
  for (const [width, height] of SHORT) {
    const context = await browser.newContext({ viewport: { width, height }, colorScheme: 'dark' });
    const page = await context.newPage();
    await page.goto('/');
    const m = await clearance(page, '.hero-owner-card');
    const at = `${width}x${height}`;
    expect(m, at).toBeTruthy();
    expect(m.clear, `${at} Home founder clearance`).toBeGreaterThanOrEqual(24);
    await context.close();
  }
  for (const [width, height] of TALL_PHONE) {
    const context = await browser.newContext({ viewport: { width, height }, colorScheme: 'dark' });
    const page = await context.newPage();
    await page.goto('/');
    const m = await clearance(page, '.hero-owner-card');
    const at = `${width}x${height}`;
    expect(m.clear, `${at} Home founder still clears`).toBeGreaterThanOrEqual(24);
    // layouts above 700px keep the pre-k6b hero-to-card spacing
    expect(m.heroPT, `${at} hero padding-top unchanged`).toBe('12px');
    expect(m.navyPB, `${at} navy padding-bottom unchanged`).toBe('40px');
    expect(m.ownerMT, `${at} owner margin-top unchanged`).toBe('24px');
    await context.close();
  }
});

test('k6b P2-2: on short phones the About founder card clears the contact bar by at least 24px; taller phones keep the pre-k6b padding', async ({ browser }) => {
  for (const [width, height] of [...SHORT, ...TALL_PHONE]) {
    const context = await browser.newContext({ viewport: { width, height }, colorScheme: 'dark' });
    const page = await context.newPage();
    await page.goto('/about/');
    const m = await clearance(page, '.about-owner-card');
    const at = `${width}x${height}`;
    expect(m, at).toBeTruthy();
    expect(m.clear, `${at} About founder clearance`).toBeGreaterThanOrEqual(24);
    if (height > 700) {
      expect(m.heroPT, `${at} About hero padding-top unchanged`).toBe('12px');
    }
    await context.close();
  }
});

test('k6b: Services card 01 WEB keeps one pill and one text link, Website Care on top, no Also: prefix', async ({ browser }) => {
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    const context = await browser.newContext({ viewport: { width, height }, colorScheme: 'dark' });
    const page = await context.newPage();
    await page.goto('/services/');
    const card = page.locator('.svc-card').first();
    await card.scrollIntoViewIfNeeded();
    const at = String(width);
    await expect(card.getByRole('heading', { name: 'Websites & Website Care' })).toBeVisible();
    const care = card.locator('a.svc-card__also');
    const build = card.locator('.svc-card__actions a.svc-card__cta');
    await expect(care, at).toHaveCount(1);
    await expect(build, at).toHaveCount(1);
    await expect(care).toHaveAttribute('href', '/services/website-care/');
    await expect(build).toHaveAttribute('href', '/services/websites/');
    await expect(card.getByRole('link', { name: /Also:\s*Website Care/ })).toHaveCount(0);
    const geo = await card.evaluate((el) => {
      const care = el.querySelector('a.svc-card__also');
      const build = el.querySelector('.svc-card__actions a.svc-card__cta');
      const box = (n) => {
        const r = n.getBoundingClientRect();
        const cs = getComputedStyle(n);
        return { top: r.top, h: r.height, w: r.width, td: cs.textDecorationLine, radius: cs.borderRadius, bg: cs.backgroundColor };
      };
      return { care: box(care), build: box(build) };
    });
    expect(geo.care.top, `${at} Website Care above Improve`).toBeLessThan(geo.build.top);
    expect(Math.min(geo.care.h, geo.care.w), `${at} Website Care target`).toBeGreaterThanOrEqual(44);
    expect(Math.min(geo.build.h, geo.build.w), `${at} Improve target`).toBeGreaterThanOrEqual(44);
    expect(geo.care.td, `${at} Website Care is underlined`).toMatch(/underline/);
    expect(geo.build.radius, `${at} Improve is a pill`).not.toBe('0px');
    await context.close();
  }
});
