import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('WEB-PRICING-001 (#163) Services scope clarity & static comparison', () => {
  test('renders a static side-by-side scope comparison table and practical scope terms without JS', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 900 } });
    const page = await ctx.newPage();
    const response = await page.goto('/services/');
    expect(response?.ok()).toBeTruthy();

    const table = page.locator('#plans table.plan-compare-table');
    await expect(table).toBeVisible();
    await expect(table.locator('thead th[scope="col"]')).toHaveText([
      'Scope dimension',
      'Launch',
      'Business',
      'Growth',
      'Custom',
    ]);
    await expect(table.locator('tbody tr')).toHaveCount(5);
    await expect(table.locator('tbody th[scope="row"]')).toHaveText([
      'Starting point',
      'Existing site migration',
      'Review cycles',
      'Templates & integrations',
      'Ownership & Website Care',
    ]);

    const terms = page.locator('#plans .plan-terms__item');
    await expect(terms).toHaveCount(6);
    await expect(terms.locator('dt')).toHaveText([
      'How quotes work',
      'Who supplies content',
      'Third-party costs',
      'Revisions & change orders',
      'What happens after launch',
      'Timelines & honest limits',
    ]);

    // Commercial publication gate: no public dollar figures, no "recommended" badges, no Care tier leakage.
    const plansText = await page.locator('#plans').innerText();
    expect(plansText).not.toMatch(/\$\s?\d/);
    expect(plansText).not.toMatch(/\brecommended\b/i);
    expect(plansText).toMatch(/optional and separate/i);
    expect(plansText).toMatch(/billed directly to your own accounts/i);
    expect(plansText).toMatch(/written change order/i);

    await ctx.close();
  });

  test('keeps zero horizontal page overflow at 360px and 390px mobile viewports', async ({ page }) => {
    for (const width of [360, 390]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto('/services/');
      await expect(page.locator('#plans table.plan-compare-table')).toBeVisible();
      await expect(page.locator('#plans .plan-terms')).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `page overflow at ${width}px`).toBeLessThanOrEqual(0);
    }
  });

  test('passes axe accessibility checks on #plans in both light and dark modes', async ({ page }) => {
    for (const colorScheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto('/services/');
      const results = await new AxeBuilder({ page }).include('#plans').analyze();
      expect(results.violations, `axe violations in ${colorScheme} mode`).toEqual([]);
    }
  });
});
