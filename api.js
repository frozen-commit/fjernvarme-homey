'use strict';

const { CookieJar } = require('./lib/http');
const { AuthRequiredError } = require('./lib/auth');
const { danishDate, pricedHistory, rateFor, tariffFor, toNumber } = require('./lib/tariffs');
const { describe, localized } = require('./lib/messages');

const IDENTITY_HOST = 'easy-energy-identity.kmd.dk';
const PORTAL_HOST = 'minforsyning-2.kmd.dk';

/**
 * Parse a pasted cookie blob into name/value pairs.
 * Accepts "a=1; b=2", one per line, or DevTools "Copy all" rows (tab separated).
 */
function parseCookieBlob(text) {
  const out = {};
  const raw = String(text || '').trim();
  if (!raw) return out;
  for (const chunk of raw.split(/[;\n\r]+/)) {
    const line = chunk.trim();
    if (!line) continue;
    if (line.includes('\t')) {
      const [name, value] = line.split('\t');
      if (name && value != null && !/\s/.test(name)) out[name.trim()] = String(value).trim();
      continue;
    }
    const eq = line.indexOf('=');
    if (eq < 1) continue;
    const name = line.slice(0, eq).trim();
    if (name && !/\s/.test(name)) out[name] = line.slice(eq + 1).trim();
  }
  return out;
}

/** Text for the settings view, in the language picked there or else the Homey's. */
function message(homey, source) {
  return describe(homey.app.config.uiLang || homey.app.language, source);
}

function summariseCookies(jar) {
  const hosts = {};
  for (const [host, cookies] of Object.entries(jar.hosts)) {
    hosts[host] = { count: Object.keys(cookies).length, names: Object.keys(cookies).sort() };
  }
  return hosts;
}

module.exports = {
  /** GET /utilities - the named KMD utility list for the picker */
  async utilities({ homey }) {
    const { UTILITIES } = require('./lib/utilities');
    const today = danishDate();
    return {
      current: homey.app.config.utilityId || '',
      utilities: UTILITIES.map((u) => {
        const tariff = tariffFor(u, today) || {};
        const rate = rateFor({ utilityId: u.id }, today);
        return {
          id: u.id,
          name: u.name,
          city: u.city,
          portalUrl: u.portalUrl,
          loginType: u.login ? u.login.loginType : null,
          utilityCode: u.login ? u.login.utilityCode : null,
          priceDkkPerKwh: toNumber(tariff.priceDkkPerKwh),
          priceDkkPerM3: toNumber(tariff.priceDkkPerM3),
          tariffYear: tariff.validFrom ? tariff.validFrom.slice(0, 4) : null,
          bonusTemp: toNumber(tariff.bonusTemp),
          penaltyTemp: toNumber(tariff.penaltyTemp),
          followsFlow: Array.isArray(tariff.neutralCurve),
          // the band is a cooling, so its limits in °C return differ from day to day
          coolingBand: rate.ignoreMeasured,
          // in DKK also when the tariff has it in percent of the price
          motivationDkkPerKwhPerK: rate.perK,
          motivationPctPerK: toNumber(tariff.motivationPctPerK),
          motivationMaxPct: toNumber(tariff.motivationMaxPct),
          // tariffs with different rates for bonus and fee
          bonusPctPerK: toNumber(tariff.motivationBonusPctPerK),
          bonusMaxPct: toNumber(tariff.motivationBonusMaxPct),
          bonusDkkPerKwhPerK: rate.bonusPerK,
          feePctPerK: toNumber(tariff.motivationPenaltyPctPerK),
          feeMaxPct: toNumber(tariff.motivationPenaltyMaxPct),
          feeDkkPerKwhPerK: rate.feePerK,
          backend: u.eforsyning ? 'eforsyning' : 'kmd',
          supported: Boolean(u.login || u.eforsyning),
          // confirmed in DKAnord's list, see tools/gen_utilities.py
          confirmed: Boolean(u.confirmed),
        };
      }),
    };
  },

  /** GET /state */
  async state({ homey }) {
    const app = homey.app;
    const jar = app.getJar();
    return {
      config: app.config,
      status: { ...app.status, message: message(homey, app.status) },
      lastSyncAt: homey.settings.get('lastSyncAt') || null,
      historyFetchedAt: homey.settings.get('historyFetchedAt') || null,
      session: { present: !jar.isEmpty(), hosts: summariseCookies(jar) },
      login: app.loginState,
      eforsyning: app.eforsyningState,
      snapshot: app.snapshot && {
        ...app.snapshot,
        history: pricedHistory(app.snapshot.history, app.config),
      },
    };
  },

  /** POST /saveConfig */
  async saveConfig({ homey, body }) {
    const patch = body || {};
    const clean = {};
    if (patch.uiLang != null) clean.uiLang = ['da', 'en'].includes(String(patch.uiLang)) ? String(patch.uiLang) : 'da';
    if (patch.utilityId != null) clean.utilityId = String(patch.utilityId).trim();
    if (patch.portalUrl != null) clean.portalUrl = String(patch.portalUrl).trim();
    if (patch.plant != null) clean.plant = String(patch.plant).trim();
    if (patch.utility != null) clean.utility = String(patch.utility).trim();
    if (patch.mitidUserId != null) clean.mitidUserId = String(patch.mitidUserId).trim();
    if (patch.notifyOtp != null) clean.notifyOtp = !!patch.notifyOtp;
    if (patch.areaM2 != null) clean.areaM2 = Math.max(0, Number(patch.areaM2) || 0);
    if (patch.staleDays != null) clean.staleDays = Math.min(60, Math.max(1, parseInt(patch.staleDays, 10) || 3));
    if (patch.monthCostThreshold != null) clean.monthCostThreshold = Math.max(0, Number(patch.monthCostThreshold) || 0);
    if (patch.priceDkkPerKwh != null) clean.priceDkkPerKwh = Number(patch.priceDkkPerKwh) || 0;
    if (patch.priceDkkPerM3 != null) clean.priceDkkPerM3 = Math.max(0, Number(patch.priceDkkPerM3) || 0);
    if (patch.bonusTemp != null) clean.bonusTemp = Number(patch.bonusTemp) || 0;
    if (patch.penaltyTemp != null) clean.penaltyTemp = Number(patch.penaltyTemp) || 0;
    if (patch.motivationPctPerK != null) clean.motivationPctPerK = Number(patch.motivationPctPerK) || 0;
    return homey.app.setConfig(clean);
  },

  /** POST /loginStart */
  async loginStart({ homey, body }) {
    try {
      const state = await homey.app.startLogin({ full: Boolean(body && body.full) });
      return { ok: true, ...state };
    } catch (err) {
      return { ok: false, error: message(homey, err) };
    }
  },

  /** POST /loginPoll - read-only view of the background poller's state */
  async loginPoll({ homey }) {
    try {
      return { ok: true, ...homey.app.loginState };
    } catch (err) {
      return { ok: false, error: message(homey, err) };
    }
  },

  /** POST /loginComplete */
  async loginComplete({ homey }) {
    try {
      const snapshot = await homey.app.completeLoginAndSync();
      return { ok: true, snapshot };
    } catch (err) {
      return { ok: false, error: message(homey, err) };
    }
  },

  /** POST /eforsyningSync - save what was typed and start a sync; the view follows it in /state */
  async eforsyningSync({ homey, body }) {
    try {
      const { user, pin, installation } = body || {};
      if (user || pin || installation != null) homey.app.saveEforsyning({ user, pin, installation });
      await homey.app.beginSync({ reason: 'settings' });
      return { ok: true };
    } catch (err) {
      return { ok: false, error: message(homey, err) };
    }
  },

  /** POST /eforsyningClear - delete the customer number and web PIN */
  async eforsyningClear({ homey }) {
    homey.app.clearEforsyning();
    return { ok: true };
  },

  /** POST /loginCancel */
  async loginCancel({ homey }) {
    return { ok: true, ...homey.app.cancelLogin() };
  },

  /** POST /sync (stored cookie session) */
  async sync({ homey, body }) {
    try {
      const snapshot = await homey.app.syncNow({ reason: 'settings', full: Boolean(body && body.full) });
      return { ok: true, snapshot };
    } catch (err) {
      return { ok: false, error: message(homey, err) };
    }
  },

  /** POST /saveSession - optional fallback: paste identity cookies manually */
  async saveSession({ homey, body }) {
    const text = body && (body.cookies || body.cookie);
    const host = (body && body.host) || IDENTITY_HOST;
    const pairs = parseCookieBlob(text);
    if (!Object.keys(pairs).length) throw new Error(message(homey, localized('error.noCookies')));
    const jar = new CookieJar(null);
    const cookieString = Object.entries(pairs)
      .map(([k, v]) => `${k}=${v}`)
      .join('; ');
    jar.importString(host, cookieString);
    if (host === IDENTITY_HOST) jar.importString(PORTAL_HOST, cookieString);
    homey.app.setJar(jar);
    return { ok: true, saved: Object.keys(pairs).length, hosts: summariseCookies(jar) };
  },

  /** POST /clearSession */
  async clearSession({ homey }) {
    homey.app.setJar(new CookieJar(null));
    return { ok: true };
  },

  /** POST /testSession */
  async testSession({ homey }) {
    const app = homey.app;
    const jar = app.getJar();
    if (jar.isEmpty()) return { ok: false, error: message(homey, localized('error.noSavedSession')) };
    const { getAccessToken } = require('./lib/auth');
    const { HttpClient } = require('./lib/http');
    const { KmdClient } = require('./lib/kmd');
    const { classifyMeter } = require('./lib/sync');
    try {
      const token = await getAccessToken({ jar, plant: app.config.plant, utility: app.config.utility });
      const client = new KmdClient(new HttpClient({ jar }), token);
      const meters = await client.getActiveMeters().catch(() => []);
      app.setJar(jar);
      return {
        ok: true,
        tokenLength: token.length,
        meterCount: meters.length,
        meterKinds: meters.map((m) => classifyMeter(m)),
        units: meters.map((m) => (m.Units || []).map((u) => u && u.Name).filter(Boolean)),
      };
    } catch (err) {
      return { ok: false, error: message(homey, err), code: err instanceof AuthRequiredError ? 'AUTH_REQUIRED' : undefined };
    }
  },
};

module.exports.parseCookieBlob = parseCookieBlob;
