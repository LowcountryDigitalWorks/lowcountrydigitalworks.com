// Build-time intake handoff. A Formaloo URL is used only when it is an https Formaloo host
// with no credentials or custom port. An invalid supplied URL falls back to /connect/.
// When no env override is set, the public URL in wrangler.jsonc vars is the default.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const INTAKE_FALLBACK_HREF = '/connect/';
export const INTAKE_DISCOVERY_HREF = '/discovery/';
export const INTAKE_ENV_KEYS = ['PUBLIC_LDW_INTAKE_FORM_URL', 'LDW_INTAKE_FORM_URL'];
export const DEFAULT_INTAKE_FORM_URL = 'https://eddie-lowcountry.formaloo.me/o1whk7';

const FORMALOO_HOST = /^(?:[a-z0-9-]+\.)?formaloo\.(?:com|co|me)$/i;
const WRANGLER_PATH = fileURLToPath(new URL('../../wrangler.jsonc', import.meta.url));

export function readWranglerIntakeFormUrl() {
  try {
    const config = JSON.parse(readFileSync(WRANGLER_PATH, 'utf8'));
    const value = config?.vars?.PUBLIC_LDW_INTAKE_FORM_URL;
    return typeof value === 'string' ? value : '';
  } catch {
    return '';
  }
}

function firstConfiguredValue(env) {
  const fromEnv = INTAKE_ENV_KEYS.map((key) => env?.[key]).find((value) => typeof value === 'string' && value.trim());
  if (fromEnv) return { source: 'env', value: fromEnv };
  const fromWrangler = readWranglerIntakeFormUrl();
  if (fromWrangler.trim()) return { source: 'wrangler', value: fromWrangler };
  if (DEFAULT_INTAKE_FORM_URL) return { source: 'default', value: DEFAULT_INTAKE_FORM_URL };
  return { source: 'none', value: '' };
}

export function resolveIntakeFormUrl(env = process.env) {
  const configured = firstConfiguredValue(env);
  if (!configured.value) return null;

  let url;
  try {
    url = new URL(configured.value.trim());
  } catch {
    return null;
  }

  if (url.protocol !== 'https:') return null;
  if (url.username || url.password || url.port) return null;
  if (!FORMALOO_HOST.test(url.hostname)) return null;
  return url.href;
}

export function intakeHandoff(env = process.env) {
  const formUrl = resolveIntakeFormUrl(env);
  if (formUrl) {
    return {
      mode: 'formaloo',
      href: formUrl,
      external: true,
      label: 'Start the 2-minute intake',
    };
  }

  return {
    mode: 'contact',
    href: INTAKE_FALLBACK_HREF,
    external: false,
    label: 'Contact Eddie to start',
  };
}
