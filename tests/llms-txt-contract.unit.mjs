import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const llmsTxt = readFileSync(new URL('../public/llms.txt', import.meta.url), 'utf8');
const sitemapXml = readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8');

const sitemapUrls = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const llmsLinks = [...llmsTxt.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map((m) => m[1]);

const EXCLUDED_ROUTES = [
  '/hilton-head-seo/',
  '/hilton-head-web-design/',
  '/website-check/',
  '/share/',
];

test('llms.txt has expected title header and well-formed unique apex HTTPS links', () => {
  assert.ok(llmsTxt.startsWith('# Lowcountry Digital Works\n'), 'llms.txt must start with H1 title');
  assert.ok(llmsLinks.length >= sitemapUrls.length, 'llms.txt must cover all sitemap URLs');
  assert.equal(new Set(llmsLinks).size, llmsLinks.length, 'llms.txt must not contain duplicate links');

  for (const raw of llmsLinks) {
    const url = new URL(raw);
    assert.equal(url.protocol, 'https:', raw);
    assert.equal(url.host, 'lowcountrydigitalworks.com', raw);
    assert.equal(url.search, '', raw);
    assert.equal(url.hash, '', raw);
    assert.match(url.pathname, /^\/(?:[a-z0-9-]+\/)*$/, raw);
  }
});

test('llms.txt covers every public sitemap URL', () => {
  const linkSet = new Set(llmsLinks);
  for (const url of sitemapUrls) {
    assert.ok(linkSet.has(url), `sitemap URL missing from llms.txt: ${url}`);
  }
});

test('llms.txt excludes noindex drafts and private utility routes', () => {
  const paths = llmsLinks.map((raw) => new URL(raw).pathname);
  for (const excluded of EXCLUDED_ROUTES) {
    assert.ok(!paths.includes(excluded), `excluded route must not appear in llms.txt: ${excluded}`);
  }
});

test('llms.txt keeps Beaufort area positioning without routine Hilton Head claim', () => {
  assert.match(llmsTxt, /Beaufort, SC area/);
  assert.match(llmsTxt, /Hilton Head Island are considered case by case/i);
});
EOF
