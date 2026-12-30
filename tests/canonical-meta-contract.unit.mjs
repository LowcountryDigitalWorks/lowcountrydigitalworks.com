import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const PAGES_DIR = new URL('../src/pages/', import.meta.url);
const SITEMAP_PATH = new URL('../public/sitemap.xml', import.meta.url);

const sitemapXml = readFileSync(SITEMAP_PATH, 'utf8');
const sitemapPaths = new Set(
  [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname),
);

const pageFiles = readdirSync(PAGES_DIR)
  .filter((name) => name.endsWith('.astro') && name !== '404.astro')
  .sort();

const EXPECTED_NOINDEX_PAGES = new Set([
  'discovery.astro',
  'hilton-head-seo.astro',
  'hilton-head-web-design.astro',
  'local-visibility-sample.astro',
  'share.astro',
  'website-check.astro',
]);

function extractBaseLayoutProps(source) {
  const match = source.match(/<BaseLayout\b([\s\S]*?)>/);
  return match ? match[1] : null;
}

function isNoindex(props) {
  return (
    /\bnoindex\s*=\s*\{true\}/.test(props) ||
    /(?:^|\s)noindex(?:\s|$)/.test(props) ||
    /robots\s*=\s*"[^"]*\bnoindex\b/i.test(props)
  );
}

test('every top-level Astro page declares BaseLayout title and description', () => {
  assert.ok(pageFiles.length >= 15, `expected >= 15 pages, found ${pageFiles.length}`);
  for (const file of pageFiles) {
    const src = readFileSync(new URL(file, PAGES_DIR), 'utf8');
    const props = extractBaseLayoutProps(src);
    assert.ok(props !== null, `${file}: missing <BaseLayout ...>`);
    assert.match(props, /\btitle=(?:"[^"]+"|\{[^}]+\})/, `${file}: missing BaseLayout title`);
    assert.match(props, /\bdescription=(?:"[^"]+"|\{[^}]+\})/, `${file}: missing BaseLayout description`);

    const canonical = props.match(/\bcanonicalPath="([^"]+)"/);
    if (canonical) {
      assert.match(canonical[1], /^\/(?:[a-z0-9-]+\/)*$/, `${file}: malformed canonicalPath ${canonical[1]}`);
    }
  }
});

test('noindex hygiene matches sitemap inclusion and exclusion contract', () => {
  for (const file of pageFiles) {
    const src = readFileSync(new URL(file, PAGES_DIR), 'utf8');
    const props = extractBaseLayoutProps(src);
    const route = file === 'index.astro' ? '/' : `/${file.replace(/\.astro$/, '')}/`;
    const noindex = isNoindex(props);

    if (EXPECTED_NOINDEX_PAGES.has(file)) {
      assert.equal(noindex, true, `${file}: expected noindex directive`);
      assert.ok(!sitemapPaths.has(route), `${file}: noindex route ${route} must not appear in sitemap.xml`);
    } else {
      assert.equal(noindex, false, `${file}: unexpected noindex directive`);
    }
  }
});

test('services.astro links to Bluffton pages without routine Hilton Head or street address claims', () => {
  const src = readFileSync(new URL('services.astro', PAGES_DIR), 'utf8');
  assert.ok(src.includes('href="/bluffton-seo/"'), 'services.astro must link to /bluffton-seo/');
  assert.ok(src.includes('href="/bluffton-web-design/"'), 'services.astro must link to /bluffton-web-design/');
  assert.ok(pageFiles.includes('bluffton-seo.astro'), 'bluffton-seo.astro route must exist');
  assert.ok(pageFiles.includes('bluffton-web-design.astro'), 'bluffton-web-design.astro route must exist');
  assert.match(src, /Beaufort, SC area/);
  assert.match(src, /showPreviewCareOptions \? 'section section--plain' : 'section section--warm'/);
});
