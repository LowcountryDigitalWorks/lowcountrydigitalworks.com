#!/usr/bin/env node
/**
 * Fail-closed validator for LDW website design token contract (WEB-COASTAL-SYSTEM-001 / #160).
 * Source-only; does not build CSS or mutate production output.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  hasActiveCssAtRule,
  hasActiveCssImport,
  parseRootCustomProperties,
  parseSelectorCustomProperties
} from './design_token_contract_lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTRACT_PATH = path.join(ROOT, 'design', 'site-token-contract.json');

function fail(message) {
  console.error(`[design-token-contract] ${message}`);
  process.exitCode = 1;
}

function normalizeHex(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!/^#[0-9a-fA-F]{6}$/.test(trimmed)) return null;
  return trimmed.toUpperCase();
}

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function loadRootProps(cssText, label, report) {
  const parsed = parseRootCustomProperties(cssText);
  if (parsed.error) {
    report(`${label} CSS parse error: ${parsed.error}`);
    return null;
  }
  if (!parsed.props) {
    report(`${label} must define at least one :root block`);
    return null;
  }
  for (const conflict of parsed.conflicts) {
    const where = conflict.scope === 'block' ? 'within :root block' : 'across :root blocks';
    report(
      `${label} conflicting declarations for ${conflict.name} (${where}): ${conflict.first} vs ${conflict.second}`
    );
  }
  if (parsed.conflicts.length > 0) {
    return null;
  }
  return parsed.props;
}

function main() {
  if (!fs.existsSync(CONTRACT_PATH)) {
    fail('missing design/site-token-contract.json');
    return;
  }

  const contract = JSON.parse(read('design/site-token-contract.json'));
  let errors = 0;
  const report = (message) => {
    errors += 1;
    fail(message);
  };

  const colorsJson = JSON.parse(read('brand/colors.json'));
  const brandCss = read('brand/css/brand-tokens.css');
  const brandProps = loadRootProps(brandCss, 'brand/css/brand-tokens.css', report);
  if (!brandProps) {
    process.exit(1);
  }

  for (const [varName, hex] of Object.entries(contract.brand_literals.colors)) {
    const actual = brandProps.get(varName);
    const expected = normalizeHex(hex);
    const actualHex = normalizeHex(actual);
    if (actualHex !== expected) {
      report(`${varName} expected ${expected}, found ${actual ?? 'missing'}`);
    }
  }

  const jsonHexByToken = {
    '--ldw-estuary-navy': colorsJson.estuary_navy?.hex,
    '--ldw-cypress-teal': colorsJson.cypress_teal?.hex,
    '--ldw-warm-oyster': colorsJson.warm_oyster?.hex,
    '--ldw-soft-white': colorsJson.soft_white?.hex,
    '--ldw-white': colorsJson.white?.hex,
    '--ldw-black': colorsJson.black?.hex
  };
  for (const [varName, jsonHex] of Object.entries(jsonHexByToken)) {
    const brandHex = normalizeHex(brandProps.get(varName));
    const expected = normalizeHex(jsonHex);
    if (brandHex !== expected) {
      report(`brand/colors.json and brand-tokens.css mismatch for ${varName}`);
    }
  }

  const designCss = read(contract.design_application_literals.source_file);
  const brandCanonical = 'brand/css/brand-tokens.css';
  if (!hasActiveCssImport(designCss, contract.design_application_literals.source_file, brandCanonical)) {
    report('design/tokens.css must actively @import brand/css/brand-tokens.css');
  }
  const designProps = loadRootProps(designCss, contract.design_application_literals.source_file, report);
  if (designProps) {
    for (const [name, hex] of Object.entries(contract.design_application_literals.values)) {
      const actual = designProps.get(name);
      const isHex = hex.startsWith('#');
      if (isHex) {
        if (normalizeHex(actual) !== normalizeHex(hex)) {
          report(`${name} expected ${hex}, found ${actual ?? 'missing'}`);
        }
      } else if (actual !== hex) {
        report(`${name} expected ${hex}, found ${actual ?? 'missing'}`);
      }
    }
    for (const [alias, brandVar] of Object.entries(contract.design_application_literals.aliases_to_brand)) {
      const actual = designProps.get(alias);
      const expected = `var(${brandVar})`;
      if (actual !== expected) {
        report(`${alias} expected ${expected}, found ${actual ?? 'missing'}`);
      }
    }
  }

  const globalCss = read(contract.site_runtime_aliases.source_file);
  if (
    !hasActiveCssImport(
      globalCss,
      contract.site_runtime_aliases.source_file,
      contract.site_runtime_aliases.import_brand_tokens
    )
  ) {
    report('src/styles/global.css must actively import brand/css/brand-tokens.css');
  }
  const siteProps = loadRootProps(globalCss, contract.site_runtime_aliases.source_file, report);
  if (siteProps) {
    for (const [alias, brandVar] of Object.entries(contract.site_runtime_aliases.aliases_to_brand)) {
      const actual = siteProps.get(alias);
      const expected = `var(${brandVar})`;
      if (actual !== expected) {
        report(`site ${alias} expected ${expected}, found ${actual ?? 'missing'}`);
      }
    }
    for (const [name, value] of Object.entries(contract.site_runtime_aliases.literals)) {
      const actual = siteProps.get(name);
      const isHex = value.startsWith('#');
      if (isHex) {
        if (normalizeHex(actual) !== normalizeHex(value)) {
          report(`site ${name} expected ${value}, found ${actual ?? 'missing'}`);
        }
      } else if (actual !== value) {
        report(`site ${name} expected ${value}, found ${actual ?? 'missing'}`);
      }
    }
    for (const [name, entry] of Object.entries(contract.site_runtime_aliases.intentional_drift)) {
      const actual = siteProps.get(name);
      if (normalizeHex(actual) !== normalizeHex(entry.literal)) {
        report(`intentional drift ${name} expected ${entry.literal}, found ${actual ?? 'missing'}`);
      }
    }
  }

  if (contract.r5_coastal_theme) {
    const r5 = contract.r5_coastal_theme;
    const themeCss = read(r5.source_file);
    const checkR5Selector = (selector, expectedTokens, label) => {
      const parsed = parseSelectorCustomProperties(themeCss, selector);
      if (parsed.error) {
        report(`${r5.source_file} (${label}) CSS parse error: ${parsed.error}`);
        return;
      }
      if (!parsed.props) {
        report(`${r5.source_file} missing top-level selector ${selector}`);
        return;
      }
      const contractedNames = new Set(Object.keys(expectedTokens));
      for (const conflict of parsed.conflicts) {
        if (contractedNames.has(conflict.name)) {
          const where = conflict.scope === 'block' ? 'within block' : 'across blocks';
          report(
            `${r5.source_file} (${label}) conflicting declarations for ${conflict.name} (${where}): ${conflict.first} vs ${conflict.second}`
          );
        }
      }
      for (const [name, value] of Object.entries(expectedTokens)) {
        const actual = parsed.props.get(name);
        if (value.startsWith('#')) {
          if (normalizeHex(actual) !== normalizeHex(value)) {
            report(`r5 ${label} ${name} expected ${value}, found ${actual ?? 'missing'}`);
          }
        } else if (actual !== value) {
          report(`r5 ${label} ${name} expected ${value}, found ${actual ?? 'missing'}`);
        }
      }
    };

    checkR5Selector(r5.base_selector, r5.base_tokens, 'base');
    checkR5Selector(r5.active_theme_selector, r5.active_theme_tokens, 'd2');

    const baseCss = read(r5.fallback_source_file);
    for (const atRule of r5.required_fallback_at_rules) {
      if (!hasActiveCssAtRule(baseCss, atRule)) {
        report(`${r5.fallback_source_file} missing required active fallback rule: ${atRule}`);
      }
    }
  }

  if (errors === 0) {
    console.log('[design-token-contract] PASS');
    process.exit(0);
  }
  process.exit(1);
}

main();
