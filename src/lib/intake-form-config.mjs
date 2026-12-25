// Build-time intake handoff. A Formaloo URL is used only when it is an https Formaloo host
// with no credentials or custom port. Anything else falls back to the existing /connect/ path
// so a missing or invalid env value never breaks the static build or publishes a private ID.

export const INTAKE_FALLBACK_HREF = '/connect/';
export const INTAKE_DISCOVERY_HREF = '/discovery/';
export const INTAKE_ENV_KEYS = ['PUBLIC_LDW_INTAKE_FORM_URL', 'LDW_INTAKE_FORM_URL'];

const FORMALOO_HOST = /^(?:[a-z0-9-]+\.)?formaloo\.(?:com|co|me)$/i;

export function resolveIntakeFormUrl(env = process.env) {
  const raw = INTAKE_ENV_KEYS.map((key) => env?.[key]).find((value) => typeof value === 'string' && value.trim());
  if (!raw) return null;

  let url;
  try {
    url = new URL(raw.trim());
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
