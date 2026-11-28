'use strict';

/**
 * NemLog-in (MitID broker) + KMD identity login for Min Forsyning 2.
 *
 * Flow, ported from the Home Assistant integration (kmd_mitid_auth.py):
 *   1. GET  /oidc/authorize                     -> identity "choose provider" form
 *   2. POST ExternalLogin (provider=NemLogIn)   -> NemLog-in MitID page
 *   3. POST nemlog-in.../login/mitid/initialize -> Aux (core client + auth session)
 *   4. MitID app authenticator (SRP)            -> MitID authorization code
 *   5. POST completion form + auto-post hops    -> KMD ?code=
 *   6. POST /oidc/token (PKCE)                  -> access token
 *
 * Step 3/4 is driven by the caller so the Homey UI can show the 4-digit code or
 * the animated QR frames while the user approves in the MitID app.
 */

const crypto = require('crypto');
const { CookieJar, HttpClient, rawRequest } = require('./http');
const { DEFAULT_MF2, utilityCode, buildAuthorizeUrl, pkcePair } = require('./auth');
const { MitIDClient } = require('./mitid/client');

const IDENTITY_BASE = 'https://easy-energy-identity.kmd.dk';
const NEMLOGIN_URL = 'https://nemlog-in.mitid.dk/login/mitid';
const MAX_FORM_HOPS = 8;

// ---------------------------------------------------------------- HTML helpers

function unescapeHtml(text) {
  return String(text)
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(parseInt(d, 10)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&nbsp;/g, ' ');
}

function attr(tag, name) {
  const re = new RegExp(`${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i');
  const m = tag.match(re);
  if (!m) return null;
  return unescapeHtml(m[2] != null ? m[2] : m[3] != null ? m[3] : m[4] || '');
}

/** Minimal form scanner: enough for ASP.NET Identity / SAML auto-post forms. */
function parseForms(html) {
  const forms = [];
  const formRe = /<form\b([^>]*)>([\s\S]*?)<\/form>/gi;
  let match;
  while ((match = formRe.exec(html)) !== null) {
    const attrs = match[1] || '';
    const body = match[2] || '';
    const form = {
      id: attr(attrs, 'id'),
      action: attr(attrs, 'action') || '',
      method: (attr(attrs, 'method') || 'get').toLowerCase(),
      inputs: [],
      submits: [],
      hasSelect: /<select\b/i.test(body),
      hasTextarea: /<textarea\b/i.test(body),
    };
    const tagRe = /<(input|button)\b([^>]*)>/gi;
    let tagMatch;
    while ((tagMatch = tagRe.exec(body)) !== null) {
      const name = attr(tagMatch[2], 'name');
      const type = (attr(tagMatch[2], 'type') || (tagMatch[1].toLowerCase() === 'button' ? 'submit' : 'text')).toLowerCase();
      const value = attr(tagMatch[2], 'value') || '';
      const checked = /\bchecked\b/i.test(tagMatch[2]);
      if (!name) continue;
      if (type === 'submit') {
        form.submits.push({ name, value });
        continue;
      }
      if (type === 'button' || type === 'image' || type === 'reset') continue;
      if ((type === 'checkbox' || type === 'radio') && !checked) continue;
      form.inputs.push({ name, type, value });
    }
    forms.push(form);
  }
  return forms;
}

function formPayload(form) {
  const payload = {};
  for (const input of form.inputs || []) payload[input.name] = input.value;
  const submits = (form.submits || []).filter(
    (s) => !/cancel|annuller/i.test(`${s.name} ${s.value}`),
  );
  const chosen = submits[0] || (form.submits || [])[0];
  if (chosen) payload[chosen.name] = chosen.value;
  return payload;
}

function isAutoPostForm(form) {
  const interactive = (form.inputs || []).some((i) =>
    ['text', 'email', 'password', 'tel', 'number', 'search', 'url', 'checkbox', 'radio'].includes(i.type),
  );
  return !interactive && !form.hasSelect && !form.hasTextarea;
}

function isExternalProviderForm(form) {
  if ((form.id || '') === 'external-account') return true;
  const names = new Set([...(form.inputs || []), ...(form.submits || [])].map((i) => i.name));
  return names.has('provider') && !names.has('SAMLResponse') && !names.has('MitIDAuthCode');
}

function visibleText(html) {
  return unescapeHtml(String(html || '').replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

// ------------------------------------------------------------------- session

class MitidLoginSession {
  /**
   * @param {object} opts
   * @param {string} opts.mitidUserId  MitID Bruger-ID (not e-mail/CPR)
   * @param {string} opts.plant        e.g. "460"
   * @param {string} opts.utility      e.g. "0"
   */
  constructor({ mitidUserId, plant, utility, login = null, clientId, redirectUri, postLogoutUri, loginType, log = () => {} }) {
    if (!mitidUserId) throw new Error('MitID Bruger-ID mangler');
    this.mitidUserId = String(mitidUserId).trim();
    this.plant = plant;
    this.utility = utility;
    const cfg = login || {};
    this.clientId = cfg.clientId || clientId || DEFAULT_MF2.client_id;
    this.redirectUri = cfg.redirectUri || redirectUri || DEFAULT_MF2.redirect_uri;
    this.postLogoutUri = cfg.postLogoutUri || postLogoutUri || this.redirectUri;
    this.loginType = cfg.loginType || loginType || DEFAULT_MF2.login_type;
    this.utilityCodeValue = cfg.utilityCode || null;
    this.log = log;

    this.jar = new CookieJar();
    this.http = new HttpClient({ jar: this.jar, timeoutMs: 40000 });
    this.verifier = null;
    this.verificationToken = '';
    this.mitid = null;
    this.stage = 'new';
    this.lastOtp = null;
  }

  /** Follow redirects manually until a non-3xx response, keeping every cookie. */
  async follow(res, maxHops = 10) {
    let current = res;
    for (let hop = 0; hop < maxHops; hop += 1) {
      if (!(current.status >= 300 && current.status < 400) || !current.headers.location) return current;
      const next = new URL(current.headers.location, current.url).toString();
      this.log(`redirect ${hop + 1}: ${new URL(next).host}`);
      current = await this.http.get(next, { follow: false });
    }
    return current;
  }

  async start() {
    const { verifier, challenge } = pkcePair();
    this.verifier = verifier;
    const authorizeUrl = buildAuthorizeUrl({
      plant: this.plant,
      utility: this.utility,
      code: this.utilityCodeValue,
      clientId: this.clientId,
      redirectUri: this.redirectUri,
      postLogoutUri: this.postLogoutUri,
      loginType: this.loginType,
      codeChallenge: challenge,
    });

    // 1. Authorize -> identity login page (or straight to NemLog-in)
    let res = await this.http.get(authorizeUrl, { follow: false });
    this.log(`authorize: HTTP ${res.status}`);

    if (!(res.status >= 300 && res.status < 400)) {
      throw new Error(`KMD authorize svarede HTTP ${res.status}`);
    }
    // 2. Walk redirects (ADFS -> NemLog-in) and submit the provider form if the
    //    identity app still shows its "choose login method" page.
    res = await this.follow(await this.http.get(new URL(res.headers.location, res.url).toString(), { follow: false }));
    let providerForm = parseForms(res.text || '').find(isExternalProviderForm);
    if (providerForm) {
      const action = new URL(providerForm.action || res.url, res.url).toString();
      const payload = formPayload(providerForm);
      if (!payload.provider) payload.provider = 'NemLogIn';
      this.log('submitter NemLogIn-provider');
      res = await this.follow(
        await this.http.postForm(action, payload, {
          follow: false,
          headers: { Referer: res.url, Origin: IDENTITY_BASE },
        }),
      );
    }

    // 3. NemLog-in MitID page -> initialize
    const nemloginHtml = res.text || '';
    const rvtMatch = nemloginHtml.match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/i);
    if (!rvtMatch) {
      const hint = visibleText(nemloginHtml).slice(0, 160);
      throw new Error(`NemLog-in: ingen RequestVerificationToken (${new URL(res.url).host} ${hint})`);
    }
    this.verificationToken = rvtMatch[1];

    const initRes = await this.http.postForm(
      `${NEMLOGIN_URL}/initialize`,
      { __RequestVerificationToken: this.verificationToken },
      {
        follow: false,
        headers: {
          Accept: '*/*',
          'X-Requested-With': 'XMLHttpRequest',
          Origin: 'https://nemlog-in.mitid.dk',
          Referer: NEMLOGIN_URL,
        },
      },
    );
    if (initRes.status >= 400) throw new Error(`NemLog-in initialize: HTTP ${initRes.status}`);
    let initJson = initRes.json();
    if (typeof initJson === 'string') initJson = JSON.parse(initJson);
    if (!initJson.Aux) throw new Error('NemLog-in initialize: Aux mangler');

    const aux = JSON.parse(Buffer.from(initJson.Aux, 'base64').toString('utf8'));
    const clientHash = Buffer.from(aux.coreClient.checksum, 'base64').toString('hex');
    const authSessionId = aux.parameters.authenticationSessionId;
    this.log(`mitid session: ${authSessionId.slice(0, 8)}… checksum ok`);

    // 4. MitID app authenticator
    this.mitid = new MitIDClient({ jar: this.jar, rawRequest, timeoutMs: 40000 });
    await this.mitid.init(clientHash, authSessionId);
    let authenticators;
    try {
      authenticators = await this.mitid.identifyAndGetAuthenticators(this.mitidUserId);
    } catch (err) {
      if (String(err.mitidErrorCode || '').includes('identity_not_found')) {
        throw new Error('MitID Bruger-ID blev ikke fundet. Tjek at du tastede dit MitID Bruger-ID (ikke e-mail eller CPR).');
      }
      throw err;
    }
    if (!authenticators.APP) {
      throw new Error(`MitID-appen er ikke tilgængelig for denne bruger (${Object.keys(authenticators).join(', ')})`);
    }
    await this.mitid.startAppAuthentication();
    this.stage = 'waiting';
    return { status: 'waiting' };
  }

  /** One poll iteration. */
  async poll() {
    if (!this.mitid || this.stage !== 'waiting') {
      throw new Error('Ingen aktiv MitID-session');
    }
    const result = await this.mitid.pollAppAuthentication();
    if (result.status === 'otp') this.lastOtp = result.otp;
    if (result.status === 'approved') this.stage = 'approved';
    return result;
  }

  /** Finish SRP, return to NemLog-in, capture the code, exchange it for a token. */
  async complete() {
    if (this.stage !== 'approved') throw new Error('MitID er ikke godkendt endnu');
    await this.mitid.completeAppAuthentication();
    const authCode = await this.mitid.finalize();
    this.stage = 'finalizing';
    this.log('MitID godkendt, henter adgangskode hos KMD');

    const sessionUuid = this.jar.headerFor(NEMLOGIN_URL).match(/SessionUuid=([^;]+)/);
    const challengeCookie = this.jar.headerFor(NEMLOGIN_URL).match(/Challenge=([^;]+)/);

    let res = await this.http.postForm(
      NEMLOGIN_URL,
      {
        __RequestVerificationToken: this.verificationToken,
        NewCulture: '',
        MitIDUseConfirmed: 'True',
        MitIDAuthCode: authCode,
        MitIDAuthenticationCancelled: '',
        MitIDCoreClientError: '',
        SessionStorageActiveSessionUuid: sessionUuid ? sessionUuid[1] : '',
        SessionStorageActiveChallenge: challengeCookie ? challengeCookie[1] : '',
      },
      { follow: false, headers: { Referer: NEMLOGIN_URL } },
    );
    if (res.status >= 300 && res.status < 400) {
      res = await this.http.get(new URL(res.headers.location, res.url).toString(), { follow: false });
    }
    this.log(`nemlog-in completion: HTTP ${res.status}`);

    // Multiple identities -> pick the first
    if (res.url && res.url.includes('/loginoption')) {
      const form = parseForms(res.text || [])[0];
      if (form) {
        const payload = formPayload(form);
        res = await this.http.postForm(new URL(form.action || res.url, res.url).toString(), payload, {
          follow: false,
          headers: { Referer: res.url },
        });
        if (res.status >= 300 && res.status < 400) {
          res = await this.http.get(new URL(res.headers.location, res.url).toString(), { follow: false });
        }
      }
    }

    // Auto-post hops: NemLog-in -> idpproxy -> identity.kmd.dk -> easy-energy-identity
    let current = res;
    let code = null;
    for (let hop = 0; hop < MAX_FORM_HOPS; hop += 1) {
      const currentUrl = new URL(current.url);
      if (currentUrl.searchParams.get('code')) {
        code = currentUrl.searchParams.get('code');
        break;
      }
      if (current.status >= 300 && current.status < 400 && current.headers.location) {
        const next = new URL(current.headers.location, current.url);
        if (next.searchParams.get('code')) {
          code = next.searchParams.get('code');
          break;
        }
        current = await this.http.get(next.toString(), { follow: false });
        continue;
      }
      const forms = parseForms(current.text || '');
      const form = forms.find((f) => isAutoPostForm(f) && !isExternalProviderForm(f));
      if (!form) {
        const hint = visibleText(current.text || '').slice(0, 200);
        if (form && isExternalProviderForm(form)) {
          throw new Error(
            'MitID lykkedes, men værkets portal kræver et første login i en browser (accepter vilkår) før det virker her.',
          );
        }
        throw new Error(`KMD gav ingen adgangskode efter MitID (${hint || 'ingen formular'})`);
      }
      const action = new URL(form.action || current.url, current.url).toString();
      current = await this.http.postForm(action, formPayload(form), { follow: false, headers: { Referer: current.url } });
      this.log(`form hop ${hop + 1}: HTTP ${current.status}`);
    }
    if (!code) throw new Error('KMD gav ingen adgangskode efter MitID');

    const tokenRes = await this.http.postForm(`${IDENTITY_BASE}/oidc/token`, {
      grant_type: 'authorization_code',
      client_id: this.clientId,
      code_verifier: this.verifier,
      code,
      redirect_uri: this.redirectUri,
    });
    if (tokenRes.status >= 400) {
      throw new Error(`KMD token-udveksling fejlede: HTTP ${tokenRes.status}`);
    }
    const data = tokenRes.json();
    if (!data.access_token) throw new Error('KMD token-svar uden access_token');
    this.stage = 'done';
    return { accessToken: data.access_token, jar: this.jar };
  }
}

module.exports = { MitidLoginSession, parseForms, formPayload, visibleText, utilityCode };
