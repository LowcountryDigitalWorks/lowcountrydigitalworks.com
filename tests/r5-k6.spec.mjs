import { test, expect } from '@playwright/test';
import { createHash } from 'node:crypto';
import jsQR from 'jsqr';
import { readFileSync } from 'node:fs';

// k6: Eddie's Android review fixes (About/Services hero hug, Home hero ECF plate removed, vCard).
// These tests never click tel:, sms:, mailto: or social links; they read hrefs and attributes only.
test.skip(({ isMobile }) => isMobile, 'viewports are set per test');

const VCARD = '/eddie-gugino-lowcountry-digital-works.vcf';
const VCARD_SHA256 = 'a5ced6c1699b951ac56452d3fb10f1659116e7728c58e7e3a0312bb35b1e92eb';
const CONNECT_URL = 'https://lowcountrydigitalworks.com/connect/';
const TOWNS = ['Beaufort', 'Port Royal', 'Habersham', "Lady's Island", 'Burton', 'St. Helena Island', 'Fripp Island', 'Bluffton', 'Okatie', 'Ridgeland', 'Hardeeville'];
const UNCHANGED = [
  'BEGIN:VCARD', 'VERSION:3.0', 'FN:Eddie Gugino', 'N:Gugino;Eddie;;;',
  'ORG:Lowcountry Digital Works LLC', 'TITLE:Founder',
  'EMAIL;TYPE=WORK:eddie@lowcountrydigitalworks.com',
  'URL:https://lowcountrydigitalworks.com/',
  'URL:https://www.linkedin.com/in/edwin-gugino-3003885a',
  'ADR;TYPE=WORK:;;;Beaufort;SC;;United States', 'END:VCARD',
];

const box = (e) => { const b = e.getBoundingClientRect(); return { top: b.top, bottom: b.bottom, height: b.height, width: b.width }; };

test('k6: About hero copy plate hugs its content on short and tall phones and on desktop; founder card is not trapped below a hollow plate', async ({ browser }) => {
  for (const [width, height] of [[360, 780], [390, 667], [390, 844], [1440, 900]]) {
    const context = await browser.newContext({ viewport: { width, height }, colorScheme: 'dark' });
    const page = await context.newPage();
    await page.goto('/about/');
    const at = `${width}x${height}`;
    const m = await page.evaluate(() => {
      const copy = document.querySelector('.about-lead__copy');
      const last = copy.querySelector('.actions .text-link, .actions a:last-child');
      const card = document.querySelector('.about-owner-card');
      const hero = document.querySelector('.page-hero');
      const cb = last.getBoundingClientRect(); const cp = copy.getBoundingClientRect();
      const cc = card.getBoundingClientRect();
      return {
        leftover: cp.bottom - cb.bottom,
        copyH: cp.height, vh: window.innerHeight,
        founderBelow: cc.top + 0.5 >= cb.bottom,
        founderBeside: cc.left + 0.5 >= cp.right,
        founderTop: cc.top,
        copyMin: getComputedStyle(copy).minHeight,
        heroMin: getComputedStyle(hero).minHeight,
      };
    });
    expect(m.copyMin, `${at} copy min-height`).toMatch(/^(0px|auto)$/);
    expect(m.leftover, `${at} leftover inside the copy plate`).toBeLessThanOrEqual(24);
    if (width < 900) expect(m.founderBelow, `${at} founder card below the copy`).toBe(true);
    else expect(m.founderBeside, `${at} founder card beside the copy`).toBe(true);
    if (width <= 390) {
      expect(m.copyH, `${at} copy does not fill the viewport`).toBeLessThan(m.vh * 0.7);
      // On a typical phone (844) the founder card enters the first screen above the contact bar.
      if (height >= 780) expect(m.founderTop, `${at} founder on the first screen`).toBeLessThan(height - 80);
    }
    await context.close();
  }
});

test('k6: Services has no empty band between the hero plate and "Start from the problem" on phones; the cue stays in view above the contact bar', async ({ browser }) => {
  for (const [width, height] of [[360, 780], [390, 667], [390, 844]]) {
    const context = await browser.newContext({ viewport: { width, height }, colorScheme: 'dark' });
    const page = await context.newPage();
    await page.goto('/services/');
    const at = `${width}x${height}`;
    const cue = page.locator('a.hero-next');
    await expect(cue, at).toBeVisible();
    await expect(cue).toHaveAttribute('href', '#start');
    const m = await page.evaluate(() => {
      const plate = document.querySelector('.page-hero-plate');
      const next = document.querySelector('a.hero-next');
      const hero = document.querySelector('.page-hero');
      const bar = document.querySelector('.mobile-contact-bar');
      const p = plate.getBoundingClientRect(); const n = next.getBoundingClientRect();
      return {
        gap: n.top - p.bottom,
        cueH: n.height,
        cueBottom: n.bottom,
        barTop: bar ? bar.getBoundingClientRect().top : window.innerHeight,
        heroMin: getComputedStyle(hero).minHeight,
        cueMt: getComputedStyle(next).marginTop,
      };
    });
    expect(m.heroMin, `${at} hero min-height`).toBe('0px');
    expect(m.gap, `${at} plate-to-cue gap`).toBeGreaterThanOrEqual(8);
    expect(m.gap, `${at} plate-to-cue gap`).toBeLessThanOrEqual(32);
    expect(m.cueH, `${at} cue target`).toBeGreaterThanOrEqual(44);
    expect(m.cueBottom, `${at} cue clears the contact bar`).toBeLessThanOrEqual(m.barTop - 8);
    await context.close();
  }
  // Desktop: the cue is a phone-only element; the plate still hugs its content.
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' });
  const page = await context.newPage();
  await page.goto('/services/');
  await expect(page.locator('a.hero-next')).toBeHidden();
  const leftover = await page.evaluate(() => {
    const plate = document.querySelector('.page-hero-plate');
    const last = plate.querySelector('.actions a:last-child, .actions');
    return plate.getBoundingClientRect().bottom - last.getBoundingClientRect().bottom;
  });
  expect(leftover, 'desktop plate leftover').toBeLessThanOrEqual(32);
  await context.close();
});

test('k6: Home hero no longer shows the East Coast Foam lockup plate or caption; ECF proof remains elsewhere', async ({ browser }) => {
  for (const [width, height] of [[390, 844], [768, 1024], [1440, 900]]) {
    const context = await browser.newContext({ viewport: { width, height }, colorScheme: 'dark' });
    const page = await context.newPage();
    await page.goto('/');
    const at = `${width}x${height}`;
    await expect(page.locator('.hero-phone-mobile'), at).toHaveCount(0);
    await expect(page.locator('.hero .example-label'), at).toHaveCount(0);
    await expect(page.locator('.hero img[src*="east-coast-foam-lockup"]'), at).toHaveCount(0);
    // The stage is hidden on narrow layouts once the phone plate is gone; the desktop collage may still include ECF.
    if (width < 900) {
      const stage = page.locator('.hero .hero-stage');
      if (await stage.count()) await expect(stage, at).toBeHidden();
    }
    // ECF proof on the same page, in the client-work grid (not the hero).
    const proof = page.locator('[data-client-proof="east-coast-foam"]');
    await proof.scrollIntoViewIfNeeded();
    await expect(proof, `${at} ClientProofGrid`).toBeVisible();
    await expect(proof.locator('img[src*="east-coast-foam"]')).toBeVisible();
    await context.close();
  }
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' });
  const page = await context.newPage();
  await page.goto('/services/');
  const card = page.locator('.svc-card').first();
  await card.scrollIntoViewIfNeeded();
  await expect(card.getByRole('heading', { name: 'Websites & Website Care' })).toBeVisible();
  await expect(card.getByText('East Coast Foam', { exact: true })).toBeVisible();
  await context.close();
});

function unfoldVcf(buf) {
  // vCard 3.0 unfolding: drop CRLF immediately followed by a space or tab.
  return Buffer.from(buf).toString('utf8').replace(/\r\n[ \t]/g, '');
}

test('k6: vCard has one TEL;TYPE=CELL,VOICE,TEXT, a counties-first NOTE listing 11 towns equally, no PHOTO, no other field changes', async ({ page }) => {
  const res = await page.request.get(VCARD);
  expect(res.ok()).toBeTruthy();
  const body = Buffer.from(await res.body());
  expect(createHash('sha256').update(body).digest('hex'), 'vCard bytes').toBe(VCARD_SHA256);
  // The shipped file matches the git source (CRLF, no rewrite at build).
  const source = readFileSync(new URL('../public/eddie-gugino-lowcountry-digital-works.vcf', import.meta.url));
  expect(Buffer.compare(body, source), 'built vCard equals source').toBe(0);
  for (let i = 0; i < body.length; i += 1) {
    if (body[i] === 0x0A) expect(body[i - 1], `LF at ${i}`).toBe(0x0D);
    if (body[i] === 0x0D) expect(body[i + 1], `CR at ${i}`).toBe(0x0A);
  }
  const text = unfoldVcf(body);
  const tels = text.match(/^TEL;.*$/gm) || [];
  expect(tels, 'exactly one TEL').toEqual(['TEL;TYPE=CELL,VOICE,TEXT:+18436333123']);
  expect(text).not.toMatch(/TYPE=WORK,VOICE/);
  expect(text).not.toMatch(/^PHOTO/m);
  for (const line of UNCHANGED) expect(text, line).toContain(line);
  const note = (text.match(/^NOTE:(.*)$/m) || [, ''])[1];
  const notePlain = note.replace(/\\,/g, ',');
  expect(notePlain.startsWith('Service area: Beaufort and Jasper counties, SC'), 'NOTE leads with the whole area').toBe(true);
  const countiesAt = notePlain.indexOf('Beaufort and Jasper counties');
  const northAt = notePlain.indexOf('north of the Broad River');
  const southAt = notePlain.indexOf('south of the Broad River');
  expect(countiesAt, 'counties before the split').toBeGreaterThanOrEqual(0);
  expect(northAt, 'north split after the whole area').toBeGreaterThan(countiesAt);
  expect(southAt, 'south split after north').toBeGreaterThan(northAt);
  for (const town of TOWNS) expect(notePlain, town).toContain(town);
  expect(TOWNS, 'eleven towns').toHaveLength(11);
  expect(notePlain).toContain('Hilton Head by request only.');
  // The only vCard on the site.
  await page.goto('/connect/');
  const hrefs = await page.locator('a[href*=".vcf"]').evaluateAll((els) => [...new Set(els.map((a) => a.getAttribute('href').split('#')[0]))]);
  expect(hrefs).toEqual([VCARD]);
});

async function decodeElement(context, locator) {
  const png = await locator.screenshot({ animations: 'disabled' });
  const blank = await context.newPage();
  const px = await blank.evaluate(async (d) => {
    const img = new Image(); img.src = `data:image/png;base64,${d}`; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    return { w: c.width, h: c.height, data: Array.from(g.getImageData(0, 0, c.width, c.height).data) };
  }, png.toString('base64'));
  await blank.close();
  const r = jsQR(Uint8ClampedArray.from(px.data), px.w, px.h, { inversionAttempts: 'dontInvert' });
  return r ? r.data : null;
}


test('k6/k6b: on Services card 01 WEB, Website Care (text link) sits above Improve or build a website (pill); both are >=44px links', async ({ browser }) => {
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    const context = await browser.newContext({ viewport: { width, height }, colorScheme: 'dark' });
    const page = await context.newPage();
    await page.goto('/services/');
    const card = page.locator('.svc-card').first();
    await card.scrollIntoViewIfNeeded();
    const at = String(width);
    await expect(card.getByRole('heading', { name: 'Websites & Website Care' })).toBeVisible();
    const care = card.getByRole('link', { name: 'Website Care', exact: true });
    const build = card.getByRole('link', { name: 'Improve or build a website' });
    await expect(care, at).toBeVisible();
    await expect(build, at).toBeVisible();
    await expect(care).toHaveAttribute('href', '/services/website-care/');
    await expect(build).toHaveAttribute('href', '/services/websites/');
    await expect(card.getByRole('link', { name: /Also:\s*Website Care/ })).toHaveCount(0);
    const careLink = card.locator('a.svc-card__also');
    const buildLink = card.locator('.svc-card__actions a.svc-card__cta');
    await expect(careLink).toHaveCount(1);
    await expect(buildLink).toHaveCount(1);
    await expect(careLink).toHaveAttribute('href', '/services/website-care/');
    await expect(buildLink).toHaveAttribute('href', '/services/websites/');
    const geo = await card.evaluate((el) => {
      const care = el.querySelector('a.svc-card__also');
      const build = el.querySelector('.svc-card__actions a.svc-card__cta');
      const cs = (n) => getComputedStyle(n);
      const box = (n) => {
        const r = n.getBoundingClientRect();
        return { t: n.textContent.replace(/\s+/g, ' ').trim(), href: n.getAttribute('href'), top: r.top, h: r.height, w: r.width, bg: cs(n).backgroundColor, td: cs(n).textDecorationLine, radius: cs(n).borderRadius, cls: n.className };
      };
      return { care: box(care), build: box(build) };
    });
    expect(geo.care.top, `${at} Website Care above Improve`).toBeLessThan(geo.build.top);
    expect(Math.min(geo.care.h, geo.care.w), `${at} Website Care target`).toBeGreaterThanOrEqual(44);
    expect(Math.min(geo.build.h, geo.build.w), `${at} Improve target`).toBeGreaterThanOrEqual(44);
    // pill-vs-link treatment travels with the content: Improve is the pill, Website Care is the text link.
    expect(geo.build.radius, `${at} Improve is a pill`).not.toBe('0px');
    expect(geo.care.td, `${at} Website Care is a text link`).toMatch(/underline/);
    expect(geo.build.cls).toContain('svc-card__cta');
    expect(geo.care.cls).toContain('svc-card__also');
    await context.close();
  }
});

test('k6: the /connect/ QR still decodes to the canonical URL in light and dark, and the plate stays white', async ({ browser }) => {
  for (const scheme of ['light', 'dark']) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: scheme });
    const page = await context.newPage();
    await page.goto('/connect/');
    const plate = page.locator('.biz-card__qr--wide .biz-card__qr-plate');
    await plate.scrollIntoViewIfNeeded();
    expect(await plate.evaluate((p) => getComputedStyle(p).backgroundColor)).toBe('rgb(255, 255, 255)');
    expect(await decodeElement(context, plate), `${scheme} decode`).toBe(CONNECT_URL);
    await context.close();
  }
});
