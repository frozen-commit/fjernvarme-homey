'use strict';

/**
 * KMD login discovery for a utility portal.
 *
 * Ported from the Home Assistant integration (_discover_oidc_config_uncached).
 * Evidence order:
 *   1. a direct identity link carrying client_id/redirect_uri/utility
 *   2. an Easy Energy plugin JS -> plugin client + plant/utility from the settings API
 *   3. a minforsyning-2.kmd.dk?plant=…&utility=… link -> shared MF2 client
 */

const { CookieJar, HttpClient } = require('./http');
const { DEFAULT_MF2 } = require('./auth');

const IDENTITY_BASE = 'https://easy-energy-identity.kmd.dk';
const PLUGIN_API_BASE = 'https://easy-energy-plugin-api.kmd.dk';
const SKIP_HOSTS = new Set([
  'minforsyning-2.kmd.dk',
  'easy-energy-identity.kmd.dk',
  'easy-energy-plugin-settings.kmd.dk',
  'easy-energy-plugin-api.kmd.dk',
]);
const PLUGIN_JS_RE = /https:\/\/easy-energy-plugin-settings\.kmd\.dk\/plugin\/js\/([0-9a-fA-F-]+)/;
const MAX_FETCHES = 6;

function pad(num, width) {
  return String(num).trim().padStart(width, '0');
}

/** PPPPUUU from a minforsyning-2 style URL. */
function mf2UtilityCode(url) {
  try {
    const u = new URL(url);
    if (!/minforsyning/.test(u.hostname) && !/plant=/.test(u.search)) return null;
    const plant = u.searchParams.get('plant');
    const utility = u.searchParams.get('utility');
    if (plant == null || utility == null) return null;
    if (!/^\d{1,4}$/.test(plant) || !/^\d{1,3}$/.test(utility)) return null;
    return `${pad(plant, 4)}${pad(utility, 3)}`;
  } catch {
    return null;
  }
}

/** OIDC parameters embedded in an identity/authorize URL. */
function oidcFromUrl(url) {
  let u;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (!u.hostname.includes('easy-energy-identity') && !/\/oidc\/authorize/.test(u.pathname)) return null;
  let clientId = u.searchParams.get('client_id');
  let redirect = u.searchParams.get('redirect_uri') || u.searchParams.get('post_logout_redirect_uri');
  if (!clientId || !redirect) {
    // ASP.NET wraps the authorize URL in ReturnUrl=(encoded)
    const returnUrl = u.searchParams.get('ReturnUrl') || u.searchParams.get('returnUrl');
    if (returnUrl) {
      const inner = oidcFromUrl(new URL(returnUrl, 'https://easy-energy-identity.kmd.dk').toString());
      if (inner) return inner;
    }
  }
  if (!clientId || !redirect) return null;
  return {
    clientId,
    redirectUri: redirect,
    postLogoutUri: u.searchParams.get('post_logout_redirect_uri') || redirect,
    loginType: u.searchParams.get('login_type') || (redirect.includes('minforsyning-2') ? 'mf' : 'plugin'),
    utilityCode: u.searchParams.get('utility') || null,
  };
}

function decodeEntities(html) {
  return String(html)
    .replace(/&#0*38;|&amp;/g, '&')
    .replace(/&#0*61;/g, '=')
    .replace(/&#0*63;/g, '?')
    .split(String.fromCharCode(92) + '/').join('/');
}

function urlsInHtml(html) {
  const out = new Set();
  const patterns = [
    /https?:\/\/[^\s"'<>()]+/gi,
    /href\s*=\s*"([^"]+)"/gi,
    /href\s*=\s*'([^']+)'/gi,
  ];
  for (const re of patterns) {
    let m;
    while ((m = re.exec(html)) !== null) {
      out.add(m[1] || m[0]);
    }
  }
  return [...out];
}

function sameSite(candidate, portalUrl) {
  try {
    const c = new URL(candidate);
    const p = new URL(portalUrl);
    if (SKIP_HOSTS.has(c.hostname)) return false;
    const cRoot = c.hostname.split('.').slice(-2).join('.');
    const pRoot = p.hostname.split('.').slice(-2).join('.');
    return cRoot === pRoot;
  } catch {
    return false;
  }
}

/**
 * Resolve login parameters for one utility portal.
 * @returns {Promise<{clientId: string, redirectUri: string, postLogoutUri: string, loginType: string, utilityCode: string|null, source: string}>}
 */
async function discoverKmdConfig(portalUrl, { log = () => {}, timeoutMs = 25000 } = {}) {
  const http = new HttpClient({ jar: new CookieJar(), timeoutMs });
  const queue = [portalUrl];
  const seen = new Set();
  let mf2Code = null;
  let pluginJsUrl = null;
  let fetches = 0;

  while (queue.length && fetches < MAX_FETCHES) {
    const url = queue.shift();
    if (seen.has(url)) continue;
    seen.add(url);
    let res;
    try {
      res = await http.get(url, { follow: true, maxRedirects: 6 });
    } catch (err) {
      log(`discovery: kunne ikke hente ${url} (${err.message})`);
      continue;
    }
    fetches += 1;
    const base = res.url || url;
    seen.add(base);
    mf2Code = mf2Code || mf2UtilityCode(base);

    const html = decodeEntities(res.text || '');
    for (const raw of urlsInHtml(html)) {
      let abs;
      try {
        abs = new URL(raw, base).toString();
      } catch {
        continue;
      }
      const direct = oidcFromUrl(abs);
      if (direct && direct.utilityCode) {
        return { ...direct, source: 'identity-link' };
      }
      mf2Code = mf2Code || mf2UtilityCode(abs);
      const js = abs.match(PLUGIN_JS_RE);
      if (js && !pluginJsUrl) pluginJsUrl = js[0];
      if (!seen.has(abs) && !queue.includes(abs) && sameSite(abs, portalUrl)) queue.push(abs);
    }
    if (pluginJsUrl || mf2Code) break;
  }

  if (pluginJsUrl) {
    const jsRes = await http.get(pluginJsUrl, { follow: true });
    const jsText = decodeEntities(jsRes.text || '');
    const cid = jsText.match(/OIDCClientId\s*:\s*"([^"]+)"/)?.[1];
    const redirect = jsText.match(/OIDCRedirectUri\s*:\s*"([^"]+)"/)?.[1];
    const postLogout = jsText.match(/OIDCPostLogoutRedirectUri\s*:\s*"([^"]+)"/)?.[1];
    if (cid && redirect) {
      let code = null;
      try {
        const settings = await http.get(`${PLUGIN_API_BASE}/api/settings/plugins/client/${cid}`, { follow: true });
        if (settings.status < 400) {
          const data = settings.json();
          const plant = data.PlantNumber ?? data.plantNumber;
          const util = data.UtilityNumber ?? data.utilityNumber;
          if (plant != null && util != null) code = `${pad(plant, 4)}${pad(util, 3)}`;
        }
      } catch (err) {
        log(`plugin settings fejlede: ${err.message}`);
      }
      return {
        clientId: cid,
        redirectUri: redirect,
        postLogoutUri: postLogout || redirect,
        loginType: 'plugin',
        utilityCode: code,
        source: 'plugin-js',
      };
    }
  }

  if (mf2Code) {
    return {
      clientId: DEFAULT_MF2.client_id,
      redirectUri: DEFAULT_MF2.redirect_uri,
      postLogoutUri: DEFAULT_MF2.post_logout_uri,
      loginType: 'mf',
      utilityCode: mf2Code,
      source: 'mf2-link',
    };
  }

  throw new Error(
    'Kunne ikke finde KMD-loginoplysninger på værkets portal. Udfyld plant/utility manuelt under Avanceret.',
  );
}

module.exports = { discoverKmdConfig, mf2UtilityCode, oidcFromUrl };
