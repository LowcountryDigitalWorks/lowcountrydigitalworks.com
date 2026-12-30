/* LDW analytics + consent adapter. ONE external file, no inline script. Emitted to dist/ldw-analytics.js ONLY when ANALYTICS_ENABLED=1 at build time.

   Behaviour (Basic Consent Mode with hard script-load gating):
   - Runs only on the production hostnames baked in at build, and never on excluded private routes (/share, /admin, /api).
   - Before an affirmative choice NOTHING from Google or Microsoft is loaded or requested. Only the consent banner (first-party DOM) is shown.
   - Consent is saved in first-party localStorage; deny-only session storage and an essential first-party fallback cookie can protect failed revocations. Global Privacy Control (navigator.globalPrivacyControl) is treated as "reject" until the visitor chooses.
   - Analytics category: a single upgraded Google Tag Manager container (published v2) with the approved GA4 destination.
     The container owns the initial page_view; the adapter does not send another. Advertising consent stays denied.
   - Both categories require the exact canonical public path, a safe referrer, and a verified clean address BEFORE loading any vendor script.
     Unknown/private paths, unsafe referrers and failed URL cleanup skip collection for this page. Query strings and non-anchor fragments
     are removed; legitimate in-page anchors are preserved. No raw URL attribution is collected.
   - Session replay (Clarity) is separately opted in, with forms, inputs and contact links masked.
   - Events come only from inert data-ldw-* attributes on real anchors (the links work with JavaScript off). Allowlisted low-cardinality values only
     (event, method, placement, service, optional slot): no hrefs, phone numbers, emails, link text, query strings, fragments or form contents are ever sent.
   - Revocation records the new choice, expires denied-category cookies and reloads to unload SDKs. Unwritable consent storage fails closed. */
(function () {
  'use strict';
  var HOSTS = /*__ANALYTICS_HOSTS__*/[];
  var ROUTES = /*__ANALYTICS_ROUTES__*/[];
  var OTHER = '/other/';
  var GA4_ID = 'G-127KLSQHRB';
  var GTM_ID = 'GTM-WZJ8HHKK';
  var CLARITY_ID = 'zabyszkk6y';
  var STORE_KEY = 'ldw-consent-v1';
  var DENY_KEY = STORE_KEY + '-denied';
  var denyChannel = null;
  var MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;
  var EXCLUDED = ['/share', '/admin', '/api'];

  var EVENTS = { service_cta_click: 1, contact_method_click: 1, contact_card_download: 1, discovery_handoff_click: 1 };
  var PLACEMENTS = ['connect_card', 'connect_actions', 'service_detail', 'mobile_bar', 'footer', 'discovery_hero', 'discovery_bottom', 'home_hero', 'home_cta_band', 'services_hub'];
  var SERVICES = ['websites', 'website-care', 'business-systems-automation', 'digital-ownership-platform-administration', 'technology-consulting'];
  var METHODS = { phone: 'tel:', sms: 'sms:', email: 'mailto:' };
  var SLOTS = ['surface', 'primary', 'secondary'];

  var host = String(location.hostname).toLowerCase();
  var path = String(location.pathname).toLowerCase();
  if (HOSTS.indexOf(host) === -1) return;
  for (var x = 0; x < EXCLUDED.length; x++) if (path === EXCLUDED[x] || path.indexOf(EXCLUDED[x] + '/') === 0) return;

  var loaded = { analytics: false, clarity: false };
  var choiceRevision = 0;
  var banner = null;
  var boxes = null;
  var opener = null;

  // Deny-only first-party fallback: never carries a grant, identifier, or vendor data.
  function deniedCookie() {
    return document.cookie.split(';').some(function (part) { return part.trim() === DENY_KEY + '=1'; });
  }
  function setDenyCookie(deny) {
    try {
      document.cookie = DENY_KEY + '=' + (deny ? '1' : '') + '; path=/; SameSite=Lax; Max-Age=' +
        (deny ? '31536000' : '0') + (location.protocol === 'https:' ? '; Secure' : '');
      return deniedCookie() === deny;
    } catch (e) { return false; }
  }

  // A previously saved opt-in is usable only while storage is writable and the saved value round-trips.
  // A deny-only session marker protects reloads if a failed revocation cannot erase the old local choice.
  function readChoice() {
    try { if (deniedCookie()) return { a: false, c: false }; } catch (e) { return null; }
    try {
      if (window.sessionStorage.getItem(DENY_KEY) === '1') return { a: false, c: false };
    } catch (e) { /* local persistence is checked separately */ }
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      var c = JSON.parse(raw);
      if (c && c.v === 1 && typeof c.t === 'number' && Date.now() - c.t < MAX_AGE_MS) {
        if (c.a === 1 || c.c === 1) {
          window.localStorage.setItem(STORE_KEY, raw);
          if (window.localStorage.getItem(STORE_KEY) !== raw) return null;
        }
        return { a: c.a === 1, c: c.c === 1 };
      }
    } catch (e) { /* storage unavailable: fail closed */ }
    return null;
  }
  function writeChoice(a, c) {
    try {
      var raw = JSON.stringify({ v: 1, a: a ? 1 : 0, c: c ? 1 : 0, t: Date.now() });
      window.localStorage.setItem(STORE_KEY, raw);
      if (window.localStorage.getItem(STORE_KEY) !== raw) return false;
      if (!setDenyCookie(false)) return false;
      try { window.sessionStorage.removeItem(DENY_KEY); } catch (e) { /* readback below fails closed */ }
      var saved = readChoice();
      return !!saved && saved.a === a && saved.c === c;
    } catch (e) { return false; }
  }
  function forgetChoice(broadcast) {
    // Persist denial in this tab before notifying peers. Receiving tabs also persist it,
    // without rebroadcasting, so a stale shared grant cannot revive on their next load.
    try { window.sessionStorage.setItem(DENY_KEY, '1'); } catch (e) { /* best effort */ }
    setDenyCookie(true);
    try { window.localStorage.removeItem(STORE_KEY); } catch (e) { /* next init checks writeability */ }
    if (broadcast !== false && denyChannel) { try { denyChannel.postMessage('deny'); } catch (e) { /* optional channel */ } }
  }

  function addScript(src) {
    var s = document.createElement('script');
    s.async = true;
    s.src = src;
    (document.head || document.documentElement).appendChild(s);
  }

  // Map any pathname to a known route of this build or OTHER. Matching is exact (after lower-casing and adding a missing trailing slash);
  // nothing from an unknown path is kept.
  function safePath(pathname) {
    var p = String(pathname).toLowerCase();
    if (p.charAt(p.length - 1) !== '/') p += '/';
    return ROUTES.indexOf(p) === -1 ? OTHER : p;
  }
  var routePath = safePath(path);

  function safeReferrer() {
    try {
      var r = new URL(document.referrer);
      if (r.protocol !== 'https:' && r.protocol !== 'http:') return '';
      return r.origin === location.origin ? r.origin + safePath(r.pathname) : r.origin + '/';
    } catch (e) { return ''; }
  }

  function loadAnalytics() {
    if (loaded.analytics || !safeVendorPage()) return;
    loaded.analytics = true;
    var pageLocation = location.origin + routePath;
    var pageReferrer = safeReferrer();
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' });
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
    window.gtag('js', new Date());
    window.gtag('config', GA4_ID, {
      send_page_view: false, // Published GTM v2 owns the initial view.
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_flags: 'SameSite=Lax;Secure',
      page_path: routePath,
      page_location: pageLocation,
      page_referrer: pageReferrer
    });
    // Published container v2 owns the initial view. Never add a second loader or manual page_view.
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    addScript('https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(GTM_ID));
  }

  // Both SDKs may read the live URL independently of adapter overrides. Remove queries and non-anchor fragments
  // before either SDK starts. If the History API is absent, throws or does not actually clean the address, fail closed.
  function cleanAddressForVendor() {
    var keepHash = /^#[a-z][a-z0-9-]{0,63}$/.test(location.hash) && document.getElementById(location.hash.slice(1)) ? location.hash : '';
    if (!location.search && location.hash === keepHash) return true;
    try {
      if (!window.history || typeof window.history.replaceState !== 'function') return false;
      window.history.replaceState(window.history.state, '', location.pathname + keepHash);
    } catch (e) { return false; }
    return location.search === '' && location.hash === keepHash && location.pathname === routePath;
  }

  // Both SDKs may read document.referrer independently of configuration. Accept only no referrer, a bare external
  // origin or an exact canonical same-origin public route; otherwise skip both tools for this page.
  function referrerSafeForVendor() {
    var raw = String(document.referrer || '');
    if (!raw) return true;
    var r;
    try { r = new URL(raw); } catch (e) { return false; }
    if (r.protocol !== 'https:' && r.protocol !== 'http:') return false;
    if (r.username || r.password || r.search || r.hash) return false;
    if (r.origin === location.origin) return raw === r.origin + r.pathname && ROUTES.indexOf(r.pathname) !== -1;
    return raw === r.origin + '/';
  }

  // Vendor SDKs can read live browser values independently of gtag overrides.
  function safeVendorPage() {
    return routePath !== OTHER && location.pathname === routePath &&
      referrerSafeForVendor() && cleanAddressForVendor();
  }

  var clarityBlocked = false;
  function loadClarity() {
    if (loaded.clarity || clarityBlocked) return;
    if (routePath === OTHER) return;
    if (!safeVendorPage()) { clarityBlocked = true; return; }
    loaded.clarity = true;
    var mask = document.querySelectorAll('form, input, textarea, select, a[href^="tel:"], a[href^="sms:"], a[href^="mailto:"]');
    for (var i = 0; i < mask.length; i++) mask[i].setAttribute('data-clarity-mask', 'True');
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
    addScript('https://www.clarity.ms/tag/' + encodeURIComponent(CLARITY_ID));
  }

  function applyChoice(choice) {
    if (choice.a) loadAnalytics();
    if (choice.c) loadClarity();
  }

  function whenIdle(fn) {
    function schedule() {
      if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(fn, { timeout: 4000 });
      else window.setTimeout(fn, 1500);
    }
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });
  }

  function expireCookies(keep) {
    keep = keep || { a: false, c: false };
    // Browser policy or storage access may throw. Cleanup is best effort; denial and SDK unload must not depend on it.
    var names;
    try { names = document.cookie.split(';').map(function (c) { return c.split('=')[0].trim(); }); }
    catch (e) { return; }
    var owned = /^(_ga(_[A-Za-z0-9]+)?|_gid|_gat(_[A-Za-z0-9_]+)?|_gcl_[a-z]+|_clck|_clsk|CLID|ANONCHK|MR|MUID|SM)$/;
    var domains = ['', '; domain=' + host, '; domain=.' + host.replace(/^www\./, '')];
    names.forEach(function (n) {
      if (!n || !owned.test(n)) return;
      var google = /^_(?:ga|gid|gat|gcl)/.test(n);
      if ((google && keep.a) || (!google && keep.c)) return;
      domains.forEach(function (d) {
        var expired = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; Max-Age=0; path=/' + d;
        try { document.cookie = expired; } catch (e) { /* continue other variants and cookies */ }
        try { document.cookie = expired + '; Secure; SameSite=Lax'; } catch (e) { /* retry on next init */ }
      });
    });
  }

  // ---- events (data-ldw-event / -method / -placement / -service / optional -slot on real anchors) ----
  function eventFor(anchor) {
    var name = anchor.getAttribute('data-ldw-event');
    if (!EVENTS[name]) return null;
    var placement = anchor.getAttribute('data-ldw-placement');
    if (PLACEMENTS.indexOf(placement) === -1) return null;
    var href = anchor.getAttribute('href') || '';
    if (name === 'contact_method_click') {
      var method = anchor.getAttribute('data-ldw-method');
      if (!METHODS[method] || href.toLowerCase().indexOf(METHODS[method]) !== 0) return null;
      return { name: name, params: { method: method, placement: placement } };
    }
    if (name === 'service_cta_click') {
      var service = anchor.getAttribute('data-ldw-service');
      if (SERVICES.indexOf(service) === -1) return null;
      var params = { service_id: service, placement: placement };
      var slot = anchor.getAttribute('data-ldw-slot');
      if (slot !== null && slot !== '') {
        if (SLOTS.indexOf(slot) === -1) return null;
        params.slot = slot;
      }
      return { name: name, params: params };
    }
    if (name === 'contact_card_download') {
      if (!/\.vcf(?:[?#]|$)/i.test(href)) return null;
      return { name: name, params: { placement: placement } };
    }
    if (name === 'discovery_handoff_click') {
      var h; try { h = new URL(href, location.href).hostname.toLowerCase(); } catch (e) { return null; }
      if (h !== 'eddie-lowcountry.formaloo.me') return null;
      return { name: name, params: { destination: 'formaloo', placement: placement } };
    }
    return null;
  }

  // BEGIN navigationParams (pure; tested directly from this shipped template)
  function navigationParams(href, placement, currentHref, routes) {
    var placements = ['header', 'mobile_nav', 'footer', 'home_choice', 'service_card', 'work_card', 'content', 'primary_cta'];
    if (placements.indexOf(placement) === -1 || typeof href !== 'string' || !href.trim()) return null;
    function knownPath(path) {
      if (path.charAt(path.length - 1) !== '/') path += '/';
      if (!/^\/(?:[a-z0-9-]+\/)*$/.test(path) || /^\/(?:share|admin|api)\//.test(path)) return null;
      return routes.indexOf(path) === -1 ? null : path;
    }
    try {
      var from = new URL(currentHref), to = new URL(href, from);
      if (!/^https?:$/.test(from.protocol) || to.origin !== from.origin || to.username || to.password || from.username || from.password) return null;
      var source = knownPath(from.pathname), destination = knownPath(to.pathname);
      if (!source || !destination || source === destination) return null;
      return { source_route: source, destination_route: destination, placement: placement };
    } catch (e) { return null; }
  }
  // END navigationParams

  document.addEventListener('click', function (e) {
    if (!loaded.analytics || !window.gtag) return;
    var node = e.target && e.target.closest ? e.target.closest('a[data-ldw-event], a[data-ldw-nav-placement]') : null;
    if (!node) return;
    var ev = eventFor(node);
    if (ev) {
      ev.params.transport_type = 'beacon';
      window.gtag('event', ev.name, ev.params);
    }
    // Separate navigation intent from service/contact intent; never delay or cancel navigation.
    if (node.hasAttribute('download') || node.hasAttribute('data-ldw-consent-open')) return;
    var nav = navigationParams(node.getAttribute('href'), node.getAttribute('data-ldw-nav-placement'), location.href, ROUTES);
    if (nav) {
      nav.transport_type = 'beacon';
      window.gtag('event', 'internal_navigation_click', nav);
    }
  }, true);

  // ---- consent banner (first-party DOM only; opens from the footer "Privacy choices" link) ----
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function button(label, cls, onclick) {
    var b = el('button', 'ldw-consent__btn ' + cls, label);
    b.type = 'button';
    b.addEventListener('click', onclick);
    return b;
  }
  function checkbox(id, label, detail, checked) {
    var wrap = el('div', 'ldw-consent__opt');
    var input = el('input'); input.type = 'checkbox'; input.id = id; input.checked = checked;
    var lab = el('label'); lab.htmlFor = id;
    lab.appendChild(el('strong', '', label));
    lab.appendChild(el('span', 'ldw-consent__detail', detail));
    wrap.appendChild(input); wrap.appendChild(lab);
    return { wrap: wrap, input: input };
  }

  function announce(text) {
    var s = document.getElementById('ldw-consent-status');
    if (!s) { s = el('div', 'ldw-consent__sr'); s.id = 'ldw-consent-status'; s.setAttribute('role', 'status'); document.body.appendChild(s); }
    s.textContent = '';
    window.setTimeout(function () { s.textContent = text; }, 50);
  }

  function setHeight() {
    document.documentElement.style.setProperty('--ldw-consent-h', banner && !banner.hidden ? Math.ceil(banner.getBoundingClientRect().height) + 'px' : '0px');
  }

  function closeBanner(focusBack) {
    if (!banner) return;
    banner.hidden = true;
    document.body.classList.remove('ldw-consent-open');
    setHeight();
    if (focusBack && opener && opener.focus) opener.focus();
  }

  function unloadVendors() {
    choiceRevision++;
    window['ga-disable-' + GA4_ID] = true;
    loaded.analytics = false;
    loaded.clarity = false;
    // The old SDK runtime must be discarded even when cookie cleanup is unavailable.
    try { expireCookies(); }
    finally { window.location.reload(); }
  }

  // Other tabs may revoke while this tab is idle, visible, or in the back-forward cache.
  // Never start a tool merely because another tab granted it.
  function reconcileChoice(forceDeny) {
    choiceRevision++;
    if (forceDeny) forgetChoice(false);
    var current = forceDeny ? { a: false, c: false } : (readChoice() || { a: false, c: false });
    if ((loaded.analytics && !current.a) || (loaded.clarity && !current.c)) unloadVendors();
  }

  function commit(a, c) {
    choiceRevision++;
    var before = readChoice() || { a: false, c: false };
    var saved = writeChoice(a, c);
    if (!saved) {
      forgetChoice();
      a = false; c = false;
    }
    var revoked = ((before.a || loaded.analytics) && !a) || ((before.c || loaded.clarity) && !c);
    if (revoked) {
      // Reload to unload SDKs; init also expires denied-category cookies after the old runtime is gone.
      unloadVendors();
      return;
    }
    if (!saved) {
      expireCookies();
      closeBanner(true);
      announce('Privacy choices could not be saved. Optional tools remain off.');
      return;
    }
    closeBanner(true);
    announce('Privacy choices saved.');
    applyChoice({ a: a, c: c });
  }

  function buildBanner() {
    var current = readChoice() || { a: false, c: false };
    var root = el('section', 'ldw-consent');
    root.id = 'ldw-consent';
    root.setAttribute('role', 'region');
    root.setAttribute('aria-labelledby', 'ldw-consent-title');
    root.tabIndex = -1;
    root.hidden = true;
    var title = el('h2', 'ldw-consent__title', 'Your privacy choices'); title.id = 'ldw-consent-title';
    root.appendChild(title);
        root.appendChild(el('p', 'ldw-consent__text', 'We would like to use optional tools to see which pages and buttons are used so we can improve this site. Nothing optional loads unless you choose it.'));
    var link = el('a', 'ldw-consent__link', 'Privacy Notice'); link.href = '/privacy/';
    var pl = el('p', 'ldw-consent__text ldw-consent__text--small'); pl.appendChild(link);
    root.appendChild(pl);

    var prefs = el('div', 'ldw-consent__prefs'); prefs.id = 'ldw-consent-prefs'; prefs.hidden = true;
    var fs = el('fieldset', 'ldw-consent__fieldset');
    fs.appendChild(el('legend', 'ldw-consent__legend', 'Optional tools'));
    var oa = checkbox('ldw-consent-a', 'Site analytics', 'Google Analytics and Google Tag Manager: which pages and contact buttons are used. No advertising features.', current.a);
    var oc = checkbox('ldw-consent-c', 'Session replay and heatmaps', 'Microsoft Clarity: how pages are scrolled and clicked. Forms and contact details are masked.', current.c);
    fs.appendChild(oa.wrap); fs.appendChild(oc.wrap);
    fs.appendChild(el('p', 'ldw-consent__text ldw-consent__text--small', 'Remembering this choice uses local storage in your browser on this site.'));
    prefs.appendChild(fs);
    prefs.appendChild(button('Save choices', 'ldw-consent__btn--save', function () { commit(oa.input.checked, oc.input.checked); }));
    boxes = { a: oa.input, c: oc.input, prefs: prefs };

    var actions = el('div', 'ldw-consent__actions');
    var prefBtn = button('Preferences', 'ldw-consent__btn--quiet', function () {
      var open = prefs.hidden;
      prefs.hidden = !open;
      prefBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      setHeight();
    });
    prefBtn.setAttribute('aria-expanded', 'false'); prefBtn.setAttribute('aria-controls', 'ldw-consent-prefs');
    actions.appendChild(button('Reject all', 'ldw-consent__btn--choice', function () { commit(false, false); }));
    actions.appendChild(button('Accept all', 'ldw-consent__btn--choice', function () { commit(true, true); }));
    actions.appendChild(prefBtn);
    root.appendChild(actions);
    root.appendChild(prefs);

    root.addEventListener('keydown', function (e) { if (e.key === 'Escape' && readChoice()) closeBanner(true); });
    var skip = document.querySelector('.skip-link');
    document.body.insertBefore(root, skip ? skip.nextSibling : document.body.firstChild);
    return root;
  }

  function openBanner(moveFocus) {
    if (!banner) banner = buildBanner();
    var cur = readChoice() || { a: false, c: false };
    boxes.a.checked = cur.a; boxes.c.checked = cur.c;
    banner.hidden = false;
    document.body.classList.add('ldw-consent-open');
    setHeight();
    if (moveFocus) banner.focus();
  }

  function init() {
    var choice = readChoice();
    if (!choice && navigator.globalPrivacyControl === true) { writeChoice(false, false); choice = { a: false, c: false }; }
    expireCookies(choice);
    if (!choice) openBanner(false);
    else {
      var revision = choiceRevision;
      whenIdle(function () {
        if (choiceRevision !== revision) return;
        var current = readChoice();
        if (current) applyChoice(current);
      });
    }
    window.addEventListener('storage', function (e) {
      if (e.key === STORE_KEY || e.key === null) reconcileChoice(false);
    });
    try {
      if (typeof BroadcastChannel === 'function') {
        denyChannel = new BroadcastChannel('ldw-consent-denials');
        denyChannel.onmessage = function (e) { if (e.data === 'deny') reconcileChoice(true); };
      }
    } catch (e) { /* storage and lifecycle events remain available */ }
    window.addEventListener('pageshow', function (e) { if (e.persisted) reconcileChoice(false); });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible' && (loaded.analytics || loaded.clarity)) reconcileChoice(false);
    });
    window.addEventListener('resize', setHeight);
    document.addEventListener('click', function (e) {
      var o = e.target && e.target.closest ? e.target.closest('[data-ldw-consent-open]') : null;
      if (!o) return;
      e.preventDefault();
      opener = o;
      openBanner(true);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
