import { test, expect } from '@playwright/test';

test.skip(({ isMobile }) => isMobile, 'viewports are set per test');

const BAR = '.mobile-contact-bar';
const NARROW_SHORT = [[320, 568]];
const SCHEMES = ['dark', 'light'];

// Pre-k6d (k6c / b0a55cb) Home/About clearances and computed tokens the 320-only query must not change.
const UNCHANGED_CLEAR = {
  '375x667': { home: 28.3, about: 27.9 },
  '390x667': { home: 28.3, about: 65.3 },
  '360x780': { home: 64.7, about: 121.3 },
  '390x844': { home: 120.5, about: 179.9 },
};
const UNCHANGED_STYLE = {
  '375x667': {
    homeH1Fs: '32.8px', homeOwnerPad: '17.6px', homeOwnerMt: '4px',
    aboutLeadGap: '24px', aboutOwnerPad: '16px',
    pictureAR: '2 / 1', promptFs: '15px', descFs: '14px',
    slidePT: '9.6px', slidePB: '13.6px', slideGap: '9.6px', cardH: 541.2,
  },
  '390x667': {
    homeH1Fs: '32.8px', homeOwnerPad: '17.6px', homeOwnerMt: '4px',
    aboutLeadGap: '24px', aboutOwnerPad: '16px',
    pictureAR: '2 / 1', promptFs: '15px', descFs: '14px',
    slidePT: '9.6px', slidePB: '13.6px', slideGap: '9.6px',
  },
  '360x780': {
    homeH1Fs: '30.4px', homeOwnerPad: '17.6px', homeOwnerMt: '24px',
    aboutLeadGap: '24px',
    pictureAR: '2 / 1', promptFs: '15px', descFs: '14px',
    slidePT: '9.6px', slidePB: '13.6px', slideGap: '9.6px',
  },
  '390x844': {
    homeH1Fs: '32.8px', homeOwnerPad: '17.6px', homeOwnerMt: '24px',
    aboutLeadGap: '24px',
    pictureAR: '2 / 1', promptFs: '15px', descFs: '14px',
    slidePT: '9.6px', slidePB: '13.6px', slideGap: '9.6px',
  },
  '1440x900': {
    pictureAR: '16 / 9', promptFs: '16px', descFs: '15px',
    slidePT: '14.4px', slidePB: '20.8px', slideGap: '14.4px',
    homeOwnerH: 192.7, aboutOwnerH: 500.9, cardH: 685.7,
  },
};

function closeTo(actual, expected, at, label, tol = 0.3) {
  expect(Math.abs(actual - expected), `${at} ${label} within ${tol}px of ${expected} (got ${actual})`).toBeLessThanOrEqual(tol);
}

async function settle(page) {
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
}

async function pageClearance(page, cardSel) {
  return page.evaluate(({ cardSel, barSel }) => {
    const card = document.querySelector(cardSel);
    const bar = document.querySelector(barSel);
    if (!card || !bar) return null;
    const cr = card.getBoundingClientRect();
    const br = bar.getBoundingClientRect();
    return { clear: br.top - cr.bottom, barTop: br.top, cardBottom: cr.bottom, cardH: cr.height };
  }, { cardSel, barSel: BAR });
}

async function card01Actions(page) {
  await page.evaluate((barSel) => {
    void barSel;
    const card = document.querySelector('.svc-card');
    if (card) card.scrollIntoView({ block: 'nearest' });
  }, BAR);
  await page.waitForTimeout(50);
  return page.evaluate((barSel) => {
    const card = document.querySelector('.svc-card');
    const bar = document.querySelector(barSel);
    const also = card && card.querySelector('a.svc-card__also');
    const cta = card && card.querySelector('.svc-card__actions a.svc-card__cta');
    if (!card || !bar || !also || !cta) return null;
    const cr = card.getBoundingClientRect();
    const br = bar.getBoundingClientRect();
    const ar = also.getBoundingClientRect();
    const tr = cta.getBoundingClientRect();
    const pic = card.querySelector('.svc-card__visual picture');
    const prompt = card.querySelector('.svc-card__prompt');
    const desc = card.querySelector('.svc-card__desc');
    const cs = getComputedStyle(card);
    return {
      cardH: cr.height,
      cardTop: cr.top,
      alsoClear: br.top - ar.bottom,
      ctaClear: br.top - tr.bottom,
      alsoH: ar.height,
      alsoW: ar.width,
      ctaH: tr.height,
      ctaW: tr.width,
      alsoTop: ar.top,
      ctaTop: tr.top,
      alsoHref: also.getAttribute('href'),
      ctaHref: cta.getAttribute('href'),
      alsoText: (also.textContent || '').trim(),
      pictureAR: pic ? getComputedStyle(pic).aspectRatio : null,
      promptFs: prompt ? getComputedStyle(prompt).fontSize : null,
      descFs: desc ? getComputedStyle(desc).fontSize : null,
      slidePT: cs.paddingTop,
      slidePB: cs.paddingBottom,
      slideGap: cs.gap,
    };
  }, BAR);
}

test('k6d P1-1: at 320x568 the Home founder card and About owner card clear the contact bar by at least 24px in light and dark, with tap targets at least 44px', async ({ browser }) => {
  for (const [width, height] of NARROW_SHORT) {
    for (const colorScheme of SCHEMES) {
      const at = `${width}x${height} ${colorScheme}`;
      const context = await browser.newContext({ viewport: { width, height }, colorScheme, reducedMotion: 'reduce' });
      const page = await context.newPage();
      await page.goto('/');
      await settle(page);
      const home = await pageClearance(page, '.hero-owner-card');
      expect(home, at).toBeTruthy();
      expect(home.clear, `${at} Home founder clearance`).toBeGreaterThanOrEqual(24);
      const homeTaps = await page.evaluate(() => {
        return ['.cta-plate .button', '.cta-plate .text-link', '.hero-work-link'].map((s) => {
          const r = document.querySelector(s).getBoundingClientRect();
          return { s, h: r.height, w: r.width };
        });
      });
      for (const t of homeTaps) {
        expect(Math.min(t.h, t.w), `${at} ${t.s} target`).toBeGreaterThanOrEqual(44);
      }

      await page.goto('/about/');
      await settle(page);
      const about = await pageClearance(page, '.about-owner-card');
      expect(about, at).toBeTruthy();
      expect(about.clear, `${at} About owner clearance`).toBeGreaterThanOrEqual(24);
      const aboutTaps = await page.evaluate(() => {
        return ['.about-lead .actions .button', '.about-lead .actions .text-link'].map((s) => {
          const r = document.querySelector(s).getBoundingClientRect();
          return { s, h: r.height, w: r.width };
        });
      });
      for (const t of aboutTaps) {
        expect(Math.min(t.h, t.w), `${at} ${t.s} target`).toBeGreaterThanOrEqual(44);
      }
      await context.close();
    }
  }
});

test('k6d P2-1: at 320x568, when Services card 01 is top-aligned, Website Care and the Improve pill clear the contact bar by at least 24px in light and dark, keep 44px targets, and keep link-above-pill order', async ({ browser }) => {
  for (const [width, height] of NARROW_SHORT) {
    for (const colorScheme of SCHEMES) {
      const at = `${width}x${height} ${colorScheme}`;
      const context = await browser.newContext({ viewport: { width, height }, colorScheme, reducedMotion: 'reduce' });
      const page = await context.newPage();
      await page.goto('/services/');
      await settle(page);
      const m = await card01Actions(page);
      expect(m, at).toBeTruthy();
      expect(m.alsoHref).toBe('/services/website-care/');
      expect(m.ctaHref).toBe('/services/websites/');
      expect(m.alsoText, `${at} no Also: prefix`).not.toMatch(/^Also:/);
      expect(m.alsoTop, `${at} Website Care above Improve`).toBeLessThan(m.ctaTop);
      expect(m.alsoClear, `${at} Website Care clearance`).toBeGreaterThanOrEqual(24);
      expect(m.ctaClear, `${at} Improve pill clearance`).toBeGreaterThanOrEqual(24);
      expect(Math.min(m.alsoH, m.alsoW), `${at} Website Care target`).toBeGreaterThanOrEqual(44);
      expect(Math.min(m.ctaH, m.ctaW), `${at} Improve target`).toBeGreaterThanOrEqual(44);
      await context.close();
    }
  }
});

test('k6d: 375x667, 390x667, 360x780, 390x844, and 1440 Home/About/Services spacing is unchanged from pre-k6d', async ({ browser }) => {
  for (const [width, height] of [[375, 667], [390, 667], [360, 780], [390, 844], [1440, 900]]) {
    const at = `${width}x${height}`;
    const clear = UNCHANGED_CLEAR[at];
    const style = UNCHANGED_STYLE[at];
    const context = await browser.newContext({ viewport: { width, height }, colorScheme: 'dark', reducedMotion: 'reduce' });
    const page = await context.newPage();

    await page.goto('/');
    await settle(page);
    const home = await pageClearance(page, '.hero-owner-card');
    const homeStyle = await page.evaluate(() => {
      const h1 = document.querySelector('.hero h1');
      const owner = document.querySelector('.hero-owner-card');
      return {
        h1Fs: h1 ? getComputedStyle(h1).fontSize : null,
        ownerPad: owner ? getComputedStyle(owner).paddingTop : null,
        ownerMt: owner ? getComputedStyle(owner).marginTop : null,
        ownerH: owner ? owner.getBoundingClientRect().height : null,
      };
    });
    if (style.homeH1Fs) expect(homeStyle.h1Fs, `${at} Home h1 font-size`).toBe(style.homeH1Fs);
    if (style.homeOwnerPad) expect(homeStyle.ownerPad, `${at} Home owner padding`).toBe(style.homeOwnerPad);
    if (style.homeOwnerMt) expect(homeStyle.ownerMt, `${at} Home owner margin-top`).toBe(style.homeOwnerMt);
    if (clear) closeTo(home.clear, clear.home, at, 'Home founder clearance');
    if (style.homeOwnerH) closeTo(homeStyle.ownerH, style.homeOwnerH, at, 'Home owner height');

    await page.goto('/about/');
    await settle(page);
    const about = await pageClearance(page, '.about-owner-card');
    const aboutStyle = await page.evaluate(() => {
      const lead = document.querySelector('.about-lead');
      const owner = document.querySelector('.about-owner-card');
      return {
        leadGap: lead ? getComputedStyle(lead).gap : null,
        ownerPad: owner ? getComputedStyle(owner).paddingTop : null,
        ownerH: owner ? owner.getBoundingClientRect().height : null,
      };
    });
    if (style.aboutLeadGap) expect(aboutStyle.leadGap, `${at} About lead gap`).toBe(style.aboutLeadGap);
    if (style.aboutOwnerPad) expect(aboutStyle.ownerPad, `${at} About owner padding`).toBe(style.aboutOwnerPad);
    if (clear) closeTo(about.clear, clear.about, at, 'About owner clearance');
    if (style.aboutOwnerH) closeTo(aboutStyle.ownerH, style.aboutOwnerH, at, 'About owner height');

    await page.goto('/services/');
    await settle(page);
    const svc = await card01Actions(page);
    expect(svc.pictureAR, `${at} card 01 picture aspect-ratio`).toBe(style.pictureAR);
    expect(svc.promptFs, `${at} card 01 prompt font-size`).toBe(style.promptFs);
    expect(svc.descFs, `${at} card 01 desc font-size`).toBe(style.descFs);
    expect(svc.slidePT, `${at} card 01 padding-top`).toBe(style.slidePT);
    expect(svc.slidePB, `${at} card 01 padding-bottom`).toBe(style.slidePB);
    expect(svc.slideGap, `${at} card 01 gap`).toBe(style.slideGap);
    if (style.cardH) closeTo(svc.cardH, style.cardH, at, 'Services card 01 height');
    await context.close();
  }
});
