import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  DEFAULT_INTAKE_FORM_URL,
  intakeHandoff,
  readWranglerIntakeFormUrl,
  resolveIntakeFormUrl,
} from '../src/lib/intake-form-config.mjs';

const LIVE_FORM_URL = 'https://eddie-lowcountry.formaloo.me/o1whk7';

test('the committed public Formaloo URL is the default intake handoff', () => {
  assert.equal(DEFAULT_INTAKE_FORM_URL, LIVE_FORM_URL);
  assert.equal(readWranglerIntakeFormUrl(), LIVE_FORM_URL);
  assert.equal(JSON.parse(readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8')).vars.PUBLIC_LDW_INTAKE_FORM_URL, LIVE_FORM_URL);
  assert.equal(resolveIntakeFormUrl({}), LIVE_FORM_URL);
  assert.deepEqual(intakeHandoff({}), {
    mode: 'formaloo',
    href: LIVE_FORM_URL,
    external: true,
    label: 'Start the 2-minute intake',
  });
});

test('accepts only https Formaloo hosts without credentials or custom ports', () => {
  assert.equal(resolveIntakeFormUrl({ PUBLIC_LDW_INTAKE_FORM_URL: 'https://form.formaloo.com/example' }), 'https://form.formaloo.com/example');
  assert.equal(resolveIntakeFormUrl({ LDW_INTAKE_FORM_URL: 'https://ldw.formaloo.co/intake' }), 'https://ldw.formaloo.co/intake');
  assert.equal(resolveIntakeFormUrl({ PUBLIC_LDW_INTAKE_FORM_URL: LIVE_FORM_URL }), LIVE_FORM_URL);
  assert.equal(resolveIntakeFormUrl({ PUBLIC_LDW_INTAKE_FORM_URL: 'http://form.formaloo.com/example' }), null);
  assert.equal(resolveIntakeFormUrl({ PUBLIC_LDW_INTAKE_FORM_URL: 'https://evil.example/form' }), null);
  assert.equal(resolveIntakeFormUrl({ PUBLIC_LDW_INTAKE_FORM_URL: 'https://user:pass@form.formaloo.com/example' }), null);
  assert.equal(resolveIntakeFormUrl({ PUBLIC_LDW_INTAKE_FORM_URL: 'https://form.formaloo.com:8443/example' }), null);
  assert.equal(resolveIntakeFormUrl({ PUBLIC_LDW_INTAKE_FORM_URL: 'not a url' }), null);
});

test('an invalid env override falls back to the existing contact path', () => {
  assert.deepEqual(intakeHandoff({ PUBLIC_LDW_INTAKE_FORM_URL: 'https://evil.example/form' }), {
    mode: 'contact',
    href: '/connect/',
    external: false,
    label: 'Contact Eddie to start',
  });
});

test('a valid Formaloo URL becomes the hosted intake handoff', () => {
  const handoff = intakeHandoff({ PUBLIC_LDW_INTAKE_FORM_URL: 'https://form.formaloo.com/ldw-intake' });
  assert.equal(handoff.mode, 'formaloo');
  assert.equal(handoff.external, true);
  assert.equal(handoff.href, 'https://form.formaloo.com/ldw-intake');
});
