'use strict';

/**
 * KMD Easy Energy / Min Forsyning 2 authentication.
 *
 * The identity provider (easy-energy-identity.kmd.dk) only supports the
 * authorization_code grant with PKCE (no refresh token). Its e-mail/password
 * form is protected by Google reCAPTCHA v3, so credentials cannot be posted by
 * a headless client. Instead we hold on to the authenticated identity session
 * (the .AspNetCore.Identity.Application cookie family) and let the provider
 * issue a fresh authorization code silently on every sync. When that session is
 * gone the provider shows the login form again and AuthRequiredError is raised.
 */

const crypto = require('crypto');
const { CookieJar, HttpClient } = require('./http');

const IDENTITY_BASE = 'https://easy-energy-identity.kmd.dk';
const NEMLOGIN_URL = 'https://nemlog-in.mitid.dk';

/** Shared Min Forsyning 2 (minforsyning-2.kmd.dk) OIDC client. */
const DEFAULT_MF2 = {
  client_id: '1DA5CFAF-F67F-4DA1-A1A6-513A7768F994',
  redirect_uri: 'https://minforsyning-2.kmd.dk/login',
  post_logout_uri: 'https://minforsyning-2.kmd.dk/login',
  login_type: 'mf',
};

class AuthRequiredError extends Error {
  constructor(message = 'KMD-sessionen er udløbet: log ind igen') {
    super(message);
    this.name = 'AuthRequiredError';
    this.code = 'AUTH_REQUIRED';
  }
}

function base64Url(buf) {
  return Buffer.from(buf)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function pkcePair() {
  const verifier = base64Url(crypto.randomBytes(32));
  const challenge = base64Url(crypto.createHash('sha256').update(verifier).digest());
  return { verifier, challenge };
}

function utilityCode(plant, utility) {
  const p = String(plant == null ? '' : plant).trim();
  const u = String(utility == null ? '' : utility).trim();
  if (!/^\d{1,4}$/.test(p) || !/^\d{1,3}$/.test(u)) {
    throw new Error('Ugyldigt plant/utility (fx plant=460, utility=0)');
  }
  return `${p.padStart(4, '0')}${u.padStart(3, '0')}`;
}

function buildAuthorizeUrl({ plant, utility, code, clientId, redirectUri, postLogoutUri, loginType, codeChallenge }) {
  const params = new URLSearchParams({
    client_id: clientId || DEFAULT_MF2.client_id,
    redirect_uri: redirectUri || DEFAULT_MF2.redirect_uri,
    response_type: 'code',
    scope: 'openid profile pluginapi_int',
    nonce: crypto.randomBytes(16).toString('hex'),
    state: crypto.randomBytes(16).toString('hex'),
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
    utility: code || utilityCode(plant, utility),
    login_type: loginType || DEFAULT_MF2.login_type,
    post_logout_redirect_uri: postLogoutUri || DEFAULT_MF2.post_logout_uri,
    app: crypto.randomUUID(),
  });
  return `${IDENTITY_BASE}/oidc/authorize?${params.toString()}`;
}

/**
 * Run the silent part of the authorization code flow with a stored session.
 * Returns the raw access token.
 */
async function getAccessToken({ jar, plant, utility, utilityCodeValue, clientId, redirectUri, postLogoutUri, loginType }) {
  const { verifier, challenge } = pkcePair();
  const client = new HttpClient({ jar: jar || new CookieJar() });
  const url = buildAuthorizeUrl({
    plant,
    utility,
    code: utilityCodeValue,
    clientId,
    redirectUri,
    postLogoutUri,
    loginType,
    codeChallenge: challenge,
  });

  // 1. Authorize. With a live identity session this 302s straight to
  //    redirect_uri?code=...; without one it renders the login form (200).
  let res = await client.get(url, { follow: false });
  let hops = 0;
  let code = null;

  while (hops < 8) {
    if (res.status >= 300 && res.status < 400 && res.headers.location) {
      const location = new URL(res.headers.location, res.url);
      const codeParam = location.searchParams.get('code');
      const error = location.searchParams.get('error');
      if (error) {
        throw new Error(`KMD OIDC-fejl: ${error} ${location.searchParams.get('error_description') || ''}`.trim());
      }
      if (codeParam && location.hostname === new URL(redirectUri || DEFAULT_MF2.redirect_uri).hostname) {
        code = codeParam;
        break;
      }
      res = await client.get(location.toString(), { follow: false });
      hops += 1;
      continue;
    }
    break;
  }

  if (!code) {
    // A 200 here means the provider wants an interactive login.
    if (res.status === 200 && /loginForm|Input\.Email|Input\.Password/i.test(res.text || '')) {
      throw new AuthRequiredError();
    }
    const snippet = (res.text || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 240);
    throw new Error(`KMD OIDC: intet authorization code (HTTP ${res.status}) ${snippet}`);
  }

  // 2. Exchange the code for an access token.
  const tokenRes = await client.postForm(`${IDENTITY_BASE}/oidc/token`, {
    grant_type: 'authorization_code',
    client_id: clientId || DEFAULT_MF2.client_id,
    code_verifier: verifier,
    code,
    redirect_uri: redirectUri || DEFAULT_MF2.redirect_uri,
  });
  if (tokenRes.status >= 400) {
    throw new Error(`KMD token-udveksling fejlede: HTTP ${tokenRes.status} ${(tokenRes.text || '').slice(0, 200)}`);
  }
  const data = tokenRes.json();
  if (!data.access_token) throw new Error('KMD token-svar uden access_token');
  return data.access_token;
}

/**
 * Interactive login attempt: posts the e-mail/password form. Kept for
 * completeness and diagnostics only — KMD rejects it without a reCAPTCHA v3
 * token, which cannot be produced outside a real browser on their origin.
 */
async function loginWithPassword({ jar, plant, utility, email, password, clientId, redirectUri }) {
  const { verifier, challenge } = pkcePair();
  const client = new HttpClient({ jar: jar || new CookieJar() });
  const authorizeUrl = buildAuthorizeUrl({
    plant,
    utility,
    clientId,
    redirectUri,
    codeChallenge: challenge,
  });
  const page = await client.get(authorizeUrl, { follow: false });
  let html = page.text || '';
  let pageUrl = page.url;
  if (page.status >= 300 && page.status < 400 && page.headers.location) {
    const res2 = await client.get(new URL(page.headers.location, pageUrl).toString(), { follow: false });
    html = res2.text || '';
    pageUrl = res2.url;
  }
  const actionMatch = html.match(/<form id="loginForm"[^>]*action="([^"]+)"/i);
  const tokenMatch = html.match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/i);
  if (!actionMatch) throw new Error('KMD login-side havde ingen loginForm');
  const action = new URL(actionMatch[1].replace(/&amp;/g, '&'), pageUrl).toString();
  const post = await client.postForm(
    action,
    {
      'Input.Email': email,
      'Input.Password': password,
      'Input.CaptchaToken': '',
      __RequestVerificationToken: tokenMatch ? tokenMatch[1] : '',
    },
    { follow: false, headers: { Referer: pageUrl, Origin: IDENTITY_BASE } },
  );
  const text = (post.text || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  if (/ikke sikre p/i.test(text)) {
    throw new Error('KMD kræver reCAPTCHA ved e-mail-login (kan ikke køres fra Homey). Brug session-login i stedet.');
  }
  if (/Forkert/i.test(text)) {
    throw new Error('KMD afviste e-mail/adgangskode');
  }
  throw new Error('KMD e-mail-login gav ikke et authorization code');
}

module.exports = {
  IDENTITY_BASE,
  NEMLOGIN_URL,
  DEFAULT_MF2,
  AuthRequiredError,
  utilityCode,
  buildAuthorizeUrl,
  getAccessToken,
  loginWithPassword,
  pkcePair,
};
