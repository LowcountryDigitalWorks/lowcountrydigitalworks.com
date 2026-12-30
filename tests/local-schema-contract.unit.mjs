import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

function readPage(file) {
  return readFileSync(new URL(`../src/pages/${file}`, import.meta.url), 'utf8');
}

function assertAlternatingSections(source, file) {
  const matches = [...source.matchAll(/<section[^>]*class="[^"]*\bsection--(plain|warm)\b[^"]*"/g)].map(
    (m) => m[1],
  );
  assert.ok(matches.length >= 4, `${file}: expected at least 4 content sections`);
  for (let i = 1; i < matches.length; i += 1) {
    assert.notEqual(
      matches[i],
      matches[i - 1],
      `${file}: back-to-back section--${matches[i]} at index ${i}`,
    );
  }
}

const INDEXABLE_PAGES = ['bluffton-seo.astro', 'bluffton-web-design.astro'];
const NOINDEX_DRAFTS = ['hilton-head-seo.astro', 'hilton-head-web-design.astro'];

for (const file of INDEXABLE_PAGES) {
  test(`${file} emits @graph Service, BreadcrumbList, and FAQPage and stays indexable`, () => {
    const src = readPage(file);
    assert.ok(src.includes('"@graph"'), `${file}: missing @graph schema`);
    assert.ok(src.includes('"@type": "Service"'), `${file}: missing Service schema`);
    assert.ok(src.includes('"@type": "BreadcrumbList"'), `${file}: missing BreadcrumbList schema`);
    assert.ok(src.includes('"@type": "FAQPage"'), `${file}: missing FAQPage schema`);
    assert.ok(
      src.includes('"@id": "https://lowcountrydigitalworks.com/#localbusiness"'),
      `${file}: missing provider @id`,
    );
    assert.ok(!src.includes('noindex={true}'), `${file}: indexable Bluffton page must not be noindex`);
    assertAlternatingSections(src, file);
  });
}

for (const file of NOINDEX_DRAFTS) {
  test(`${file} stays noindex with @graph Service and BreadcrumbList`, () => {
    const src = readPage(file);
    assert.ok(src.includes('noindex={true}'), `${file}: draft must remain noindex`);
    assert.ok(src.includes('"@graph"'), `${file}: missing @graph schema`);
    assert.ok(src.includes('"@type": "Service"'), `${file}: missing Service schema`);
    assert.ok(src.includes('"@type": "BreadcrumbList"'), `${file}: missing BreadcrumbList schema`);
    assert.ok(
      src.includes('"@id": "https://lowcountrydigitalworks.com/#localbusiness"'),
      `${file}: missing provider @id`,
    );
    assert.match(src, /case by case/i, `${file}: must state case-by-case positioning`);
    assertAlternatingSections(src, file);
  });
}
