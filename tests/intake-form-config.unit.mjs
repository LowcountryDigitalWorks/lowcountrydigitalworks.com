import { test } from 'node:test';
import assert from 'node:assert/strict';
import { intakeHandoff, resolveIntakeFormUrl } from '../src/lib/intake-form-config.mjs';

test('missing intake URL falls back to the existing contact path', () => {
  assert.equal(resolveIntakeFormUrl({}), null);
  assert.deepEqual(intakeHandoff({}), {
    mode: 'contact',
    href: '/connect/',
    external: false,
    label: 'Contact Eddie to start',
  });
});

test('accepts only https Formaloo hosts without credentials or custom ports', () => {
  assert.equal(resolveIntakeFormUrl({ PUBLIC_LDW_INTAKE_FORM_URL: 'https://form.formaloo.com/example' }), 'https://form.formaloo.com/example');
  assert.equal(resolveIntakeFormUrl({ LDW_INTAKE_FORM_URL: 'https://ldw.formaloo.co/intake' }), 'https://ldw.formaloo.co/intake');
  assert.equal(resolveIntakeFormUrl({ PUBLIC_LDW_INTAKE_FORM_URL: 'http://form.formaloo.com/example' }), null);
  assert.equal(resolveIntakeFormUrl({ PUBLIC_LDW_INTAKE_FORM_URL: 'https://evil.example/form' }), null);
  assert.equal(resolveIntakeFormUrl({ PUBLIC_LDW_INTAKE_FORM_URL: 'https://user:pass@form.formaloo.com/example' }), null);
  assert.equal(resolveIntakeFormUrl({ PUBLIC_LDW_INTAKE_FORM_URL: 'https://form.formaloo.com:8443/example' }), null);
  assert.equal(resolveIntakeFormUrl({ PUBLIC_LDW_INTAKE_FORM_URL: 'not a url' }), null);
});

test('a valid Formaloo URL becomes the hosted intake handoff', () => {
  const handoff = intakeHandoff({ PUBLIC_LDW_INTAKE_FORM_URL: 'https://form.formaloo.com/ldw-intake' });
  assert.equal(handoff.mode, 'formaloo');
  assert.equal(handoff.external, true);
  assert.equal(handoff.href, 'https://form.formaloo.com/ldw-intake');
});
