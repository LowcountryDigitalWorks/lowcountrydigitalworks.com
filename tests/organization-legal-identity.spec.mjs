import { test, expect } from '@playwright/test';

// The accepted public brand is not the legal entity name. Keep one Organization
// identity across microdata and JSON-LD without adding duplicate organizations.
for (const route of ['/', '/services/', '/about/', '/contact/']) {
  test(`accepted Organization legal identity stays consistent on ${route}`, async ({ page }) => {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);

    const organizations = page.locator('[itemscope][itemtype="https://schema.org/Organization"]');
    await expect(organizations).toHaveCount(1);
    const organization = organizations.first();
    await expect(organization).toHaveAttribute(
      'itemid',
      'https://lowcountrydigitalworks.com/#organization',
    );
    await expect(organization.locator('strong[itemprop="name"]')).toHaveText('Lowcountry Digital Works');
    await expect(organization.locator('meta[itemprop="legalName"]')).toHaveAttribute(
      'content',
      'Lowcountry Digital Works LLC',
    );
    await expect(organization.locator('[itemprop="url"]')).toHaveAttribute('href', '/');
    await expect(organization.locator('[itemprop="founder"] [itemprop="name"]')).toHaveCount(1);

    // Exactly one JSON-LD graph exposes the same canonical Organization and LocalBusiness identity.
    const jsonLdScripts = page.locator('script[type="application/ld+json"]');
    await expect(jsonLdScripts).toHaveCount(1);
    const payload = JSON.parse(await jsonLdScripts.first().textContent());
    expect(payload['@context']).toBe('https://schema.org');
    expect(Array.isArray(payload['@graph'])).toBe(true);
    const orgNode = payload['@graph'].find((node) => node['@id'] === 'https://lowcountrydigitalworks.com/#organization');
    expect(orgNode).toBeTruthy();
    expect(orgNode['@type']).toBe('Organization');
    expect(orgNode.name).toBe('Lowcountry Digital Works');
    expect(orgNode.legalName).toBe('Lowcountry Digital Works LLC');
    const localNode = payload['@graph'].find((node) => node['@id'] === 'https://lowcountrydigitalworks.com/#localbusiness');
    expect(localNode).toBeTruthy();
    expect(localNode['@type']).toEqual(['LocalBusiness', 'ProfessionalService']);
    expect(localNode.address?.addressLocality).toBe('Beaufort');
    expect(localNode.address?.addressRegion).toBe('SC');
  });
}
