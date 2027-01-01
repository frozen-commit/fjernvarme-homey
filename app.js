'use strict';

const Homey = require('homey');

const { CookieJar } = require('./lib/http');
const { AuthRequiredError } = require('./lib/auth');
const { MitidLoginSession } = require('./lib/nemlogin');
const { runSync } = require('./lib/sync');
const { EforsyningLoginError } = require('./lib/eforsyning');
const { runEforsyningSync } = require('./lib/eforsyning-sync');
const { byId } = require('./lib/utilities');
const { deviceName } = require('./lib/device-name');
const { historyWindow } = require('./lib/history');
const { toNumber } = require('./lib/tariffs');
const { framesToDataUris } = require('./lib/qr');
const { translate, describe, messageOf, localized } = require('./lib/messages');

const DEFAULT_CONFIG = {
  utilityId: 'struer-energi',
  plant: '460',
  utility: '0',
  mitidUserId: '',
  priceDkkPerKwh: 0,
  priceDkkPerM3: 0,
  // 0 = use the utility's tariff
  bonusTemp: 0,
  penaltyTemp: 0,
  motivationPctPerK: 0, // øre per °C, despite the name
  notifyOtp: true,
  staleDays: 3,
  monthCostThreshold: 0, // 0 = off; DKK amount that fires the monthly trigger
  areaM2: 0,
};

const SETTINGS_VERSION = 2;
const POLL_INTERVAL_MS = 2000;
const POLL_TIMEOUT_MS = 5 * 60 * 1000;
const MAX_POLL_ERRORS = 3; // failed polls in a row before the login is given up

// E|Forsyning needs no approval, so the app syncs by itself.
const AUTO_CHECK_MS = 30 * 60 * 1000;
const AUTO_FIRST_CHECK_MS = 2 * 60 * 1000;
const AUTO_INTERVAL_MS = 12 * 60 * 60 * 1000;
const AUTO_RETRY_MS = 60 * 60 * 1000; // doubled for every failure in a row, up to AUTO_INTERVAL_MS
const AUTO_REFUSED_MS = 24 * 60 * 60 * 1000;
const MAX_REFUSED = 3; // refused logins in a row before the app stops by itself

module.exports = class FjernvarmeApp extends Homey.App {
  async onInit() {
    this._migrateSettings();
    this.config = { ...DEFAULT_CONFIG, ...(this.homey.settings.get('config') || {}) };
    this.snapshot = this.homey.settings.get('snapshot') || null;
    this.status = this._storedStatus();
    // A stale auth_required/error from an earlier attempt must not hide the fact
    // that we already have data; report it as ok with the data's timestamp.
    const staleStates = ['auth_required', 'error', 'awaiting_mitid', 'syncing'];
    // Versions up to 1.4.0 stored a Danish text without a key, so replace that as well.
    const untranslated = this.status.state === 'ok' && !this.status.messageKey;
    if (this.snapshot && this.snapshot.fetchedAt && (staleStates.includes(this.status.state) || untranslated) && !this._login) {
      const { fetchedAt } = this.snapshot;
      this._setStatus({ state: 'ok', messageKey: 'status.dataFrom', tokens: { date: fetchedAt }, at: fetchedAt });
    }
    this._syncing = false;
    this._resetAuto();
    this._login = null;
    this._starting = null;
    this._loginRun = 0;
    this._pollTimer = null;
    this._pollDeadline = 0;
    this._otpNotified = null;
    this._qrSvgs = null;

    this._registerFlowCards();
    this._startStaleCheck();
    this._startAutoSync();
    this.log('Fjernvarme initialised', JSON.stringify({ plant: this.config.plant, utility: this.config.utility }));
  }

  /** One-off changes to what earlier versions stored. */
  _migrateSettings() {
    const { settings } = this.homey;
    if (Number(settings.get('settingsVersion')) >= SETTINGS_VERSION) return;
    // Versions up to 1.0.2 stored the login cookies of every sync without using them.
    settings.unset('session');
    // Those versions could also leave holes in the history. Without this date the
    // next sync reads everything again.
    settings.unset('historyFetchedAt');
    // 30 and 40 were defaults that had no effect. The limits are used now, so an
    // untouched default must mean "use the tariff".
    const config = settings.get('config');
    if (config) {
      settings.set('config', {
        ...config,
        bonusTemp: config.bonusTemp === 30 ? 0 : config.bonusTemp,
        penaltyTemp: config.penaltyTemp === 40 ? 0 : config.penaltyTemp,
      });
    }
    settings.set('settingsVersion', SETTINGS_VERSION);
  }

  async onUninit() {
    this._stopStaleCheck();
    this._stopAutoSync();
    this._clearLogin();
  }

  _registerFlowCards() {
    this.homey.flow.getActionCard('sync_now').registerRunListener(async () => {
      // Homey shows the message of an error on the flow card.
      await this.beginSync({ reason: 'flow' }).catch((err) => {
        throw new Error(describe(this.language, err));
      });
      return true;
    });

    // "Monthly cost is above X" - a condition so flows can require it in an AND.
    const monthCard = this.homey.flow.getConditionCard('month_cost_over');
    if (monthCard) {
      monthCard.registerRunListener(async (args) => {
        const economy = (this.snapshot && this.snapshot.economy) || {};
        const cost = Number(economy.costMonth);
        if (!Number.isFinite(cost)) return false;
        return cost > Number(args.threshold);
      });
    }
  }

  /** Reminder when the data has not been synced for a number of days. */
  _startStaleCheck() {
    this._stopStaleCheck();
    this._staleTimer = this.homey.setInterval(
      () => this._checkStale().catch((err) => this.error('stale check', err)),
      6 * 60 * 60 * 1000,
    );
    this._checkStale().catch((err) => this.error('stale check', err));
  }

  _stopStaleCheck() {
    if (this._staleTimer) {
      this.homey.clearInterval(this._staleTimer);
      this._staleTimer = null;
    }
  }

  async _checkStale() {
    const last = this.homey.settings.get('lastSyncAt');
    if (!last) return;
    const configured = Number(this.config.staleDays);
    const days = Number.isFinite(configured) && configured > 0 ? configured : 3;
    const age = (Date.now() - new Date(last).getTime()) / 864e5;
    if (!(age >= days)) return;
    if (this.homey.settings.get('flagStaleNotified')) return;
    this.homey.settings.set('flagStaleNotified', true);
    const card = this.homey.flow.getTriggerCard('sync_stale');
    if (!card) return;
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat('da-DK', {
        timeZone: 'Europe/Copenhagen',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
        .formatToParts(new Date(last))
        .map((part) => [part.type, part.value]),
    );
    await card
      .trigger({
        days: Math.floor(age),
        last_sync: `${parts.day}/${parts.month}/${parts.year}`,
      })
      .catch(() => {});
  }

  // ------------------------------------------------------------------ config

  getJar() {
    return new CookieJar(this.homey.settings.get('session') || null);
  }

  setJar(jar) {
    this.homey.settings.set('session', jar.toJSON());
  }

  async setConfig(patch) {
    if (patch && patch.utilityId != null && patch.utilityId !== this.config.utilityId) {
      // A web PIN belongs to one utility and must never be sent to another one.
      this.clearEforsyning();
      if (this._login || this._starting) this.cancelLogin();
    }
    this.config = { ...this.config, ...(patch || {}) };
    this.homey.settings.set('config', this.config);
    if (patch && (patch.utilityId !== undefined || patch.plant !== undefined || patch.utility !== undefined)) {
      await this._renameDevice();
    }
    return this.config;
  }

  /** Keep the device name in step with the chosen utility. Homey only sets it at pairing. */
  async _renameDevice() {
    try {
      const device = await this._device();
      if (!device || typeof device.getName !== 'function') return;
      const name = deviceName(this.config);
      if (device.getName() !== name && typeof device.setName === 'function') await device.setName(name);
    } catch (err) {
      this.error('rename device failed', err);
    }
  }

  _storedStatus() {
    const stored = this.homey.settings.get('status') || { state: 'idle', message: '' };
    // Versions up to 1.4.0 stored "login cancelled" in Danish only; it says nothing new.
    return stored.state === 'idle' && !stored.messageKey ? { ...stored, message: '' } : stored;
  }

  /** The language of the Homey: Danish texts for 'da', English for all others. */
  get language() {
    const { i18n } = this.homey;
    return i18n ? i18n.getLanguage() : 'da';
  }

  _setStatus(status) {
    // The key is what counts: the settings view can use another language than the Homey.
    this.status = { ...status, message: describe(this.language, status), updatedAt: new Date().toISOString() };
    this.homey.settings.set('status', this.status);
  }

  // ------------------------------------------------------------------- login

  get loginState() {
    if (!this._login) return { active: false, otp: this._otpNotified, qrSvgs: this._qrSvgs };
    return {
      active: this._login.stage !== 'done',
      stage: this._login.stage,
      otp: this._login.lastOtp,
      qrSvgs: this._qrSvgs,
    };
  }

  /**
   * Resolve KMD login parameters for the selected utility: baked-in values from
   * lib/utilities.js first, otherwise live discovery on the utility portal.
   */
  async _resolveLogin() {
    const util = byId(this.config.utilityId);
    if (util && util.login) return util.login;
    const portal = (util && util.portalUrl) || this.config.portalUrl;
    if (portal) {
      const { discoverKmdConfig } = require('./lib/discovery');
      const cfg = await discoverKmdConfig(portal, { log: (...a) => this.log('[discovery]', ...a) });
      this.log(`login fundet via discovery: ${cfg.source} ${cfg.loginType} ${cfg.utilityCode}`);
      return cfg;
    }
    return {
      clientId: null,
      redirectUri: null,
      postLogoutUri: null,
      loginType: 'mf',
      utilityCode: null,
    };
  }

  /**
   * Start a MitID login and keep polling in the background until approved.
   *
   * Only one MitID session at a time, also while the first is still starting:
   * with two, MitID can deliver the approval to the wrong one, which surfaces as
   * "M2 verification failed".
   */
  async startLogin(options = {}) {
    if (this.usesEforsyning) throw localized('error.usesPin');
    if (!this.config.mitidUserId) throw localized('error.noMitidUser');
    if (this._syncing) throw localized('error.syncRunning');
    // A "force everything" sync re-reads the whole history instead of only the
    // days since the previous fetch.
    if (options && options.full) this._forceFull = true;
    if (this._starting) return this._starting;
    if (this._login) {
      this.log('startLogin: en session er allerede aktiv, genbruger den');
      return this.loginState;
    }
    const starting = this._beginLogin().finally(() => {
      if (this._starting === starting) this._starting = null;
    });
    this._starting = starting;
    return starting;
  }

  async _beginLogin() {
    this._loginRun += 1;
    const run = this._loginRun;
    const assertCurrent = () => {
      if (run !== this._loginRun) throw localized('status.cancelled');
    };
    this._setStatus({ state: 'syncing', messageKey: 'status.starting' });
    try {
      const login = await this._resolveLogin();
      assertCurrent();
      const session = new MitidLoginSession({
        mitidUserId: this.config.mitidUserId,
        plant: this.config.plant,
        utility: this.config.utility,
        login,
        log: (...args) => this.log('[mitid]', ...args),
      });
      await session.start();
      assertCurrent();
      this._lastLogin = login;
      this._login = session;
    } catch (err) {
      // After a cancel the status belongs to the cancel, or to a newer login.
      if (run === this._loginRun) await this._failLogin(err);
      throw err;
    }
    this._pollErrors = 0;
    this._pollDeadline = Date.now() + POLL_TIMEOUT_MS;
    this._setStatus({ state: 'awaiting_mitid', messageKey: 'status.openApp' });
    this._schedulePoll(this._login);
    return this.loginState;
  }

  /** Forget the current login. Answers still on their way for it are ignored. */
  _clearLogin() {
    this._loginRun += 1;
    this._stopPolling();
    this._starting = null;
    this._login = null;
    this._otpNotified = null;
    this._qrSvgs = null;
  }

  /** End the login with an error, so a new one can start right away. */
  async _failLogin(err) {
    this.error('MitID-login fejlede', err);
    this._clearLogin();
    this._setStatus({ state: 'error', ...messageOf(err) });
    await this._triggerFailed(err);
  }

  /** The next poll is planned when the previous one is done, so answers cannot overtake each other. */
  _schedulePoll(session) {
    this._stopPolling();
    this._pollTimer = this.homey.setTimeout(async () => {
      this._pollTimer = null;
      try {
        await this._pollOnce(session);
      } catch (err) {
        if (this._login === session) await this._failLogin(err);
        return;
      }
      if (this._login === session && !this._syncing) this._schedulePoll(session);
    }, POLL_INTERVAL_MS);
  }

  _stopPolling() {
    if (this._pollTimer) {
      this.homey.clearTimeout(this._pollTimer);
      this._pollTimer = null;
    }
  }

  async _pollOnce(session) {
    if (this._login !== session) return;
    if (Date.now() > this._pollDeadline) throw localized('error.loginTimeout');
    let result;
    try {
      result = await session.poll();
      this._pollErrors = 0;
    } catch (err) {
      if (this._login !== session) return;
      // A status from MitID (rejected, expired) is final; a network error may pass.
      this._pollErrors += 1;
      if (err.mitidStatus || this._pollErrors > MAX_POLL_ERRORS) throw err;
      this.log(`MitID poll fejlede (${this._pollErrors}/${MAX_POLL_ERRORS}), prøver igen: ${err.message}`);
      return;
    }
    if (this._login !== session) return;
    if (result.status === 'otp') {
      this._setStatus({ state: 'awaiting_mitid', messageKey: 'status.enterCode', tokens: { code: result.otp } });
      if (this._otpNotified !== result.otp) {
        this._otpNotified = result.otp;
        if (this.config.notifyOtp) await this._notifyOtp(result.otp).catch((e) => this.error('notify', e));
      }
    } else if (result.status === 'qr') {
      this._qrSvgs = framesToDataUris(result.qrFrames || []);
      this._setStatus({ state: 'awaiting_mitid', messageKey: 'status.scanQr' });
    } else if (result.status === 'verified') {
      this._qrSvgs = null;
      this._setStatus({ state: 'awaiting_mitid', messageKey: 'status.approve' });
    } else if (result.status === 'approved') {
      this._qrSvgs = null;
      // Reports its own errors: status, flow trigger and cleared login.
      await this.completeLoginAndSync().catch((err) => this.error('sync efter MitID fejlede', err));
    } else {
      this._setStatus({ state: 'awaiting_mitid', messageKey: 'status.waiting' });
    }
  }

  async _notifyOtp(otp) {
    // createNotification writes to Homey's own notification list; a real phone
    // push has to come from a flow using Homey's "Send push notification" card,
    // so this trigger is what lets the user build that flow.
    const card = this.homey.flow.getTriggerCard('otp_ready');
    if (card) {
      await card.trigger({ code: String(otp) }).catch(() => {});
    }
    if (!this.homey.notifications) {
      this.log('notifications manager mangler; kun flow-triggeren blev affyret');
      return;
    }
    await this.homey.notifications
      .createNotification({
        excerpt: translate(this.language, 'notify.otp', { code: otp }),
      })
      .catch((err) => this.error('notification fejlede', err));
  }

  /**
   * Which account the figures belong to. Kept in its own setting, because it can
   * hold the customer number and the snapshot is sent to the settings view.
   */
  _origin(credentials = null) {
    const { utilityId, plant, utility } = this.config;
    if (credentials) return ['eforsyning', utilityId, credentials.user, credentials.installation || ''].join('|');
    return ['kmd', utilityId || `${plant}/${utility}`].join('|');
  }

  /** The stored history, or nothing when it belongs to another account. */
  _storedHistory(origin) {
    const stored = this.homey.settings.get('snapshotOrigin');
    // Snapshots from earlier versions have no origin and always came from KMD.
    const same = stored ? stored === origin : origin.startsWith('kmd|');
    return (same && this.snapshot && this.snapshot.history) || [];
  }

  _historyWindow(origin) {
    const history = this._storedHistory(origin);
    return historyWindow({
      lastFetchedAt: this.homey.settings.get('historyFetchedAt') || null,
      dataSince: history.length ? this.snapshot.dataSince : null,
      history,
      full: Boolean(this._forceFull) || !history.length,
    });
  }

  /** Complete the approved login and run one sync. */
  async completeLoginAndSync() {
    const session = this._login;
    if (!session) throw localized('error.noMitidSession');
    if (this._syncing) throw localized('error.syncRunning');
    if (session.stage === 'waiting') throw localized('error.notApproved');
    this._stopPolling();
    this._syncing = true;
    try {
      const { accessToken, jar } = await session.complete();
      this._clearLogin();
      const origin = this._origin();
      const snapshot = await runSync({
        token: accessToken,
        jar,
        config: this.config,
        login: this._lastLogin || null,
        history: this._storedHistory(origin),
        historyFrom: this._historyWindow(origin),
        log: (...args) => this.log(...args),
      });
      await this._store(snapshot, 'MitID', origin);
      return snapshot;
    } catch (err) {
      await this._failLogin(err);
      throw err;
    } finally {
      this._syncing = false;
    }
  }

  cancelLogin() {
    // Once approved, the sync finishes by itself and reports its own result.
    if (this._syncing) return this.loginState;
    this._clearLogin();
    this._setStatus({ state: 'idle', messageKey: 'status.cancelled' });
    return { active: false };
  }

  // -------------------------------------------------------------- E|Forsyning

  get usesEforsyning() {
    const utility = byId(this.config.utilityId);
    return Boolean(utility && utility.eforsyning);
  }

  /** The stored login for the selected utility, or null. Holds the web PIN: never log or return it to a view. */
  _credentials() {
    const stored = this.homey.settings.get('eforsyning');
    return stored && stored.user && stored.pin && stored.utilityId === this.config.utilityId ? stored : null;
  }

  /** What the settings view may know about the login. */
  get eforsyningState() {
    const credentials = this._credentials();
    return {
      active: this.usesEforsyning,
      saved: Boolean(credentials),
      userEnding: credentials && credentials.user.length > 5 ? credentials.user.slice(-3) : '',
      installation: credentials ? credentials.installation || '' : '',
      installations: (credentials && this.homey.settings.get('eforsyningInstallations')) || [],
    };
  }

  /** Save the login. An empty field keeps what is stored. */
  saveEforsyning({ user, pin, installation } = {}) {
    if (!this.usesEforsyning) throw localized('error.notEforsyning');
    const old = this._credentials() || {};
    const next = {
      utilityId: this.config.utilityId,
      user: String(user || '').replace(/[\s\u00a0\u200b]/g, '') || old.user,
      pin: String(pin || '') || old.pin,
      installation: installation == null ? old.installation || '' : String(installation),
    };
    if (!next.user || !next.pin) throw localized('error.fillBoth');
    if (next.user !== old.user) {
      if (!pin) throw localized('error.pinToo');
      next.installation = '';
      this.homey.settings.unset('eforsyningInstallations');
    }
    this.homey.settings.set('eforsyning', next);
    this._resetAuto();
  }

  /** Delete the stored login. The figures already fetched are kept. */
  clearEforsyning() {
    for (const key of ['eforsyning', 'eforsyningInstallations', 'eforsyningServer']) this.homey.settings.unset(key);
    this._resetAuto();
  }

  async syncEforsyning({ reason = 'manual' } = {}) {
    if (this._syncing) throw localized('error.syncRunning');
    const credentials = this._credentials();
    if (!credentials) throw localized('error.noPinLogin');
    this._syncing = true;
    const origin = this._origin(credentials);
    // Saved again or deleted while the sync runs: its answer is about an old login.
    const current = () => this._credentials() && this._origin(this._credentials()) === origin;
    this._setStatus({ state: 'syncing', messageKey: 'status.fetchingEforsyning' });
    try {
      const { snapshot, server, installations } = await runEforsyningSync({
        config: this.config,
        utility: byId(this.config.utilityId),
        credentials,
        server: this.homey.settings.get('eforsyningServer') || null,
        history: this._storedHistory(origin),
        log: (...args) => this.log(...args),
      });
      if (!current()) throw localized('error.loginChanged');
      this.homey.settings.set('eforsyningServer', server);
      this.homey.settings.set('eforsyningInstallations', installations);
      this._resetAuto();
      return await this._store(snapshot, 'E|Forsyning', origin);
    } catch (err) {
      this.error(`E|Forsyning-sync fejlede (${reason})`, err);
      if (err.installations && current()) this.homey.settings.set('eforsyningInstallations', err.installations);
      const repeated = reason === 'auto' && this._auto.failures > 0;
      this._autoFailed(err);
      this._setStatus({ state: 'error', ...messageOf(err) });
      // A server that is down for a day must not start the user's flow every hour.
      if (!repeated) await this._triggerFailed(err);
      throw err;
    } finally {
      this._syncing = false;
    }
  }

  _startAutoSync() {
    this._stopAutoSync();
    this._resetAuto();
    this._autoFirst = this.homey.setTimeout(() => this._autoSync(), AUTO_FIRST_CHECK_MS);
    this._autoTimer = this.homey.setInterval(() => this._autoSync(), AUTO_CHECK_MS);
  }

  _stopAutoSync() {
    if (this._autoFirst) this.homey.clearTimeout(this._autoFirst);
    if (this._autoTimer) this.homey.clearInterval(this._autoTimer);
    this._autoFirst = null;
    this._autoTimer = null;
  }

  _resetAuto() {
    this._auto = { failures: 0, refused: 0, notBefore: 0 };
  }

  /** Wait longer after every failure, and stop when the login keeps being refused. */
  _autoFailed(err) {
    const auto = this._auto;
    auto.failures += 1;
    auto.refused = err instanceof EforsyningLoginError ? auto.refused + 1 : 0;
    const wait = auto.refused ? AUTO_REFUSED_MS : Math.min(AUTO_RETRY_MS * 2 ** (auto.failures - 1), AUTO_INTERVAL_MS);
    auto.notBefore = auto.refused >= MAX_REFUSED ? Infinity : Date.now() + wait;
  }

  /** Called every half hour; syncs when the figures are 12 hours old. Never throws. */
  async _autoSync() {
    if (this._syncing || !this.usesEforsyning) return;
    const credentials = this._credentials();
    if (!credentials || Date.now() < this._auto.notBefore) return;
    const last = new Date(this.homey.settings.get('lastSyncAt') || 0).getTime();
    const same = this.homey.settings.get('snapshotOrigin') === this._origin(credentials);
    if (same && Date.now() - last < AUTO_INTERVAL_MS) return;
    await this.syncEforsyning({ reason: 'auto' }).catch(() => {}); // reported by syncEforsyning
  }

  /** Used by the Flow action card and the settings "start" button. */
  async beginSync({ reason = 'manual' } = {}) {
    if (this.usesEforsyning) {
      if (this._syncing) throw localized('error.syncRunning');
      if (!this._credentials()) throw localized('error.noPinLogin');
      // Not awaited: a flow card has to answer within seconds. Errors go to the status and the "Sync failed" card.
      this.syncEforsyning({ reason }).catch(() => {});
      return { active: false };
    }
    const state = await this.startLogin();
    this.log(`sync started (${reason})`);
    return state;
  }

  // ----------------------------------------------------------------- syncing

  async _store(snapshot, how, origin = this._origin()) {
    this.snapshot = snapshot;
    this.homey.settings.set('snapshot', snapshot);
    this.homey.settings.set('snapshotOrigin', origin);
    this.homey.settings.set('lastSyncAt', snapshot.fetchedAt);
    // Only when the history was read; otherwise the next sync would skip the gap.
    if (snapshot.historyFetched) {
      this.homey.settings.set('historyFetchedAt', snapshot.fetchedAt);
      this._forceFull = false;
    }
    this._setStatus({ state: 'ok', messageKey: 'status.synced', tokens: { source: how }, at: snapshot.fetchedAt });
    await this._publish(snapshot);
    return snapshot;
  }

  /** Sync with a pasted/injected token (advanced troubleshooting). */
  async syncWithToken(token) {
    return this._store(
      await runSync({ token, jar: this.getJar(), config: this.config, log: (...a) => this.log(...a) }),
      'token',
    );
  }

  /** Sync using the stored identity cookie (only works if KMD ever allows SSO). */
  async syncNow({ reason = 'manual', full = false } = {}) {
    if (this.usesEforsyning) return this.syncEforsyning({ reason });
    if (this._syncing) throw localized('error.syncRunning');
    if (full) this._forceFull = true;
    const jar = this.getJar();
    if (jar.isEmpty()) throw localized('error.useMitid', {}, AuthRequiredError);
    this._syncing = true;
    this._setStatus({ state: 'syncing', messageKey: 'status.fetchingKmd' });
    try {
      const login = await this._resolveLogin();
      const origin = this._origin();
      const snapshot = await runSync({
        jar,
        config: this.config,
        login,
        history: this._storedHistory(origin),
        historyFrom: this._historyWindow(origin),
        log: (...a) => this.log(...a),
      });
      this.setJar(jar);
      return await this._store(snapshot, reason, origin);
    } catch (err) {
      const state = err instanceof AuthRequiredError ? 'auth_required' : 'error';
      this._setStatus({ state, ...messageOf(err), at: new Date().toISOString() });
      await this._triggerFailed(err);
      throw err;
    } finally {
      this._syncing = false;
    }
  }

  async _device() {
    const driver = this.homey.drivers.getDriver('fjernvarme');
    const devices = driver.getDevices();
    return devices[0] || null;
  }

  async _publish(snapshot) {
    const device = await this._device();
    if (device) await device.applySnapshot(snapshot);
    const card = this.homey.flow.getTriggerCard('sync_completed');
    if (card) {
      await card
        .trigger({
          kwh_day: snapshot.heat && snapshot.heat.kwhLastDay != null ? snapshot.heat.kwhLastDay : 0,
          return_temp: snapshot.temps && snapshot.temps.returnTemp != null ? snapshot.temps.returnTemp : 0,
        })
        .catch((e) => this.error('trigger sync_completed failed', e));
    }
    await this._evaluateTriggers(snapshot);
    // a successful sync clears the stale reminder
    this.homey.settings.set('flagStaleNotified', false);
  }

  /** Fire the return-temperature trigger only when it crosses above expected. */
  async _evaluateTriggers(snapshot) {
    try {
      const temps = snapshot.temps || {};
      const actual = toNumber(temps.returnTemp);
      const expected = toNumber(temps.expectedReturnTemp);
      const wasOver = Boolean(this.homey.settings.get('flagOverExpected'));
      const isOver = actual != null && expected != null && actual > expected;
      this.homey.settings.set('flagOverExpected', isOver);
      if (isOver && !wasOver) {
        const card = this.homey.flow.getTriggerCard('return_over_expected');
        if (card) {
          await card
            .trigger({
              actual: Math.round(actual * 10) / 10,
              expected: Math.round(expected * 10) / 10,
              difference: Math.round((actual - expected) * 10) / 10,
            })
            .catch(() => {});
        }
      }
    } catch (err) {
      this.error('evaluate triggers', err);
    }

    try {
      await this._evaluateMonthCost(snapshot);
    } catch (err) {
      this.error('evaluate month cost', err);
    }
  }

  /**
   * Fire once when the month-to-date cost crosses the configured amount.
   *
   * Homey matches a trigger's own arguments, so the threshold cannot live in the
   * flow card; it is an app setting instead, and the flag resets when the month
   * changes.
   */
  async _evaluateMonthCost(snapshot) {
    const threshold = Number(this.config.monthCostThreshold);
    if (!Number.isFinite(threshold) || threshold <= 0) return;
    const economy = (snapshot && snapshot.economy) || {};
    const cost = Number(economy.costMonth);
    if (!Number.isFinite(cost)) return;

    const month = new Date().toISOString().slice(0, 7);
    const stored = this.homey.settings.get('costOverFlag') || {};
    if (stored.month !== month) {
      this.homey.settings.set('costOverFlag', { month, fired: false });
    }
    const state = this.homey.settings.get('costOverFlag') || {};
    if (cost <= threshold || state.fired) return;

    this.homey.settings.set('costOverFlag', { month, fired: true });
    const card = this.homey.flow.getTriggerCard('month_cost_threshold');
    if (!card) return;
    await card
      .trigger({
        cost: Math.round(cost * 100) / 100,
        threshold,
        month,
      })
      .catch(() => {});
  }

  async _triggerFailed(err) {
    const card = this.homey.flow.getTriggerCard('sync_failed');
    if (card) {
      await card.trigger({ error: describe(this.language, err) || translate(this.language, 'widget.unknownError') }).catch(() => {});
    }
  }
};
