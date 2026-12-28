import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const STANDARD_PACKAGES = [
  'Website Care',
  'Reputation Essentials',
  'AI Workflow Readiness',
  'Custom Astro Site Build',
];

test('start page presents quote-only packages and the three-step intake path', async ({ page }) => {
  const response = await page.goto('/start/');
  expect(response?.ok()).toBeTruthy();

  await expect(page.getByRole('heading', { level: 1, name: /See the work, then start with a short intake/i })).toBeVisible();
  await expect(page.getByText('Port Royal, SC').first()).toBeVisible();
  await expect(page.getByText('Beaufort, SC area').first()).toBeVisible();
  await expect(page.getByRole('heading', { name: /founding/i })).toHaveCount(0);
  await expect(page.locator('#founding, .start-founding')).toHaveCount(0);

  for (const name of STANDARD_PACKAGES) {
    const card = page.locator('.start-package', { hasText: name });
    await expect(card.getByText('Custom quote — request pricing')).toBeVisible();
    await expect(card.getByText('Pricing confirmed during discovery')).toBeVisible();
  }

  await expect(page.getByRole('heading', { name: '2-minute intake' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Proposal & SOW review' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Kickoff & launch' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Payment terms, confirmed in writing.' })).toBeVisible();
  await expect(page.getByText(/written proposal and invoice after discovery/)).toBeVisible();
  await expect(page.getByRole('heading', { name: /Edwin \(Eddie\) Gugino, CISSP/ })).toBeVisible();
  await expect(page.locator('img[src="/founder/eddie-gugino-founder.webp"]')).toBeVisible();

  await expect(page.locator('iframe, main form')).toHaveCount(0);
  const intakeButton = page.locator('#intake a.button');
  await expect(intakeButton).toHaveAttribute('href', 'https://eddie-lowcountry.formaloo.me/o1whk7');
  await expect(intakeButton).toHaveAttribute('target', '_blank');
  await expect(intakeButton).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(intakeButton).toHaveAttribute('referrerpolicy', 'no-referrer');
  await expect(page.getByRole('link', { name: 'Open the existing guided request' })).toHaveAttribute('href', '/discovery/');
  await expect(page.locator('#intake a[href="/connect/"]')).toHaveCount(0);

  const html = await page.content();
  expect(html).not.toMatch(/\$35|\$50|\$59|\$99|\$229|\$499/);
  expect(html).not.toMatch(/founding/i);
  expect(html).not.toMatch(/Stripe|ACH/);
  expect(html).not.toMatch(/\d{2,5}\s+\w+\s+(Street|St|Avenue|Ave|Road|Rd|Drive|Dr)\b/i);

  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.filter((v) => ['critical', 'serious'].includes(v.impact ?? ''))).toEqual([]);
});

test('home, services, and service-detail pages link into the start intake flow', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: /See packages and start/ })).toHaveAttribute('href', '/start/');
  await expect(page.locator('footer a[href="/start/"]')).toHaveText('Start a project');

  await page.goto('/services/');
  await expect(page.locator('.plan-compare-cta a[href="/start/"]')).toHaveText('See packages and start');

  await page.goto('/services/websites/');
  await expect(page.locator('.svc-cta a[href="/start/"]')).toHaveText('See packages and start');
  await expect(page.locator('.svc-cta a.button')).toHaveAttribute('href', '/connect/');
});
