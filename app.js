'use strict';

const Homey = require('homey');

const { CookieJar } = require('./lib/http');
const { AuthRequiredError } = require('./lib/auth');
const { MitidLoginSession } = require('./lib/nemlogin');
const { runSync } = require('./lib/sync');
const { historyWindow } = require('./lib/history');
const { toNumber } = require('./lib/tariffs');
const { framesToDataUris } = require('./lib/qr');

const DEFAULT_CONFIG = {
  utilityId: 'struer',
  plant: '460',
  utility: '0',
  mitidUserId: '',
  priceDkkPerKwh: 0,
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

module.exports = class FjernvarmeApp extends Homey.App {
  async onInit() {
    this._migrateSettings();
    this.config = { ...DEFAULT_CONFIG, ...(this.homey.settings.get('config') || {}) };
    this.snapshot = this.homey.settings.get('snapshot') || null;
    this.status = this.homey.settings.get('status') || { state: 'idle', message: '' };
    // A stale auth_required/error from an earlier attempt must not hide the fact
    // that we already have data; report it as ok with the data's timestamp.
    const staleStates = ['auth_required', 'error', 'awaiting_mitid', 'syncing'];
    if (this.snapshot && this.snapshot.fetchedAt && staleStates.includes(this.status.state) && !this._login) {
      this.status = { state: 'ok', message: 'Data fra ' + this.snapshot.fetchedAt, at: this.snapshot.fetchedAt };
      this.homey.settings.set('status', this.status);
    }
    this._syncing = false;
    this._login = null;
    this._pollTimer = null;
    this._pollDeadline = 0;
    this._otpNotified = null;
    this._qrSvgs = null;

    this._registerFlowCards();
    this._startStaleCheck();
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
    this._stopPolling();
    this._stopStaleCheck();
    this._login = null;
  }

  _registerFlowCards() {
    this.homey.flow.getActionCard('sync_now').registerRunListener(async () => {
      await this.beginSync({ reason: 'flow' });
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
    this.config = { ...this.config, ...(patch || {}) };
    this.homey.settings.set('config', this.config);
    return this.config;
  }

  _setStatus(status) {
    this.status = { ...status, updatedAt: new Date().toISOString() };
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

  /** Start a MitID login and keep polling in the background until approved. */
  /**
   * Resolve KMD login parameters for the selected utility: baked-in values from
   * lib/utilities.js first, otherwise live discovery on the utility portal.
   */
  async _resolveLogin() {
    const { byId } = require('./lib/utilities');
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

  async startLogin(options = {}) {
    // A "force everything" sync re-reads the whole history instead of only the
    // days since the previous fetch.
    if (options && options.full) this._forceFull = true;
    if (!this.config.mitidUserId) throw new Error('MitID Bruger-ID mangler i indstillingerne');
    // Only one MitID session at a time. Starting a second one while the first is
    // awaiting approval makes MitID deliver the approval to the wrong session,
    // which surfaces as "M2 verification failed".
    if (this._login && !this._syncing) {
      const age = Date.now() - (this._loginStartedAt || 0);
      if (age < 5 * 60 * 1000) {
        this.log('startLogin: en session er allerede aktiv, genbruger den');
        return this.loginState;
      }
      this.log('startLogin: forrige session er for gammel, starter en ny');
      this._stopPolling();
      this._login = null;
    }

    this._setStatus({ state: 'syncing', message: 'Starter MitID-login…' });
    const login = await this._resolveLogin();
    const session = new MitidLoginSession({
      mitidUserId: this.config.mitidUserId,
      plant: this.config.plant,
      utility: this.config.utility,
      login,
      log: (...args) => this.log('[mitid]', ...args),
    });
    this._lastLogin = login;
    await session.start();
    this._login = session;
    this._loginStartedAt = Date.now();
    this._otpNotified = null;
    this._qrSvgs = null;
    this._setStatus({ state: 'awaiting_mitid', message: 'Åbn MitID-appen og godkend' });
    this._startPolling();
    return this.loginState;
  }

  _startPolling() {
    this._stopPolling();
    this._pollDeadline = Date.now() + POLL_TIMEOUT_MS;
    this._pollTimer = this.homey.setInterval(() => {
      this._pollOnce().catch((err) => {
        this.error('MitID poll fejlede', err);
        this._stopPolling();
        this._setStatus({ state: 'error', message: err.message });
      });
    }, POLL_INTERVAL_MS);
  }

  _stopPolling() {
    if (this._pollTimer) {
      this.homey.clearInterval(this._pollTimer);
      this._pollTimer = null;
    }
  }

  async _pollOnce() {
    if (!this._login) {
      this._stopPolling();
      return;
    }
    if (Date.now() > this._pollDeadline) {
      this._stopPolling();
      this._login = null;
      this._setStatus({ state: 'error', message: 'MitID-login timede ud efter 5 minutter' });
      return;
    }
    const result = await this._login.poll();
    if (result.status === 'otp') {
      if (this._otpNotified !== result.otp) {
        this._otpNotified = result.otp;
        if (this.config.notifyOtp) await this._notifyOtp(result.otp).catch((e) => this.error('notify', e));
      }
      this._setStatus({ state: 'awaiting_mitid', message: `Tast koden ${result.otp} i MitID-appen` });
    } else if (result.status === 'qr') {
      this._qrSvgs = framesToDataUris(result.qrFrames || []);
      this._setStatus({ state: 'awaiting_mitid', message: 'Scan QR-koden med MitID-appen' });
    } else if (result.status === 'verified') {
      this._qrSvgs = null;
      this._setStatus({ state: 'awaiting_mitid', message: 'Godkend login i MitID-appen' });
    } else if (result.status === 'approved') {
      this._stopPolling();
      this._qrSvgs = null;
      await this.completeLoginAndSync();
    } else {
      this._setStatus({ state: 'awaiting_mitid', message: 'Venter på MitID-appen…' });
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
        excerpt: `MitID-kode ${otp}: tast koden i MitID-appen for at hente fjernvarmedata`,
      })
      .catch((err) => this.error('notification fejlede', err));
  }

  _historyWindow() {
    return historyWindow({
      lastFetchedAt: this.homey.settings.get('historyFetchedAt') || null,
      dataSince: this.snapshot && this.snapshot.dataSince,
      history: this.snapshot && this.snapshot.history,
      full: Boolean(this._forceFull),
    });
  }

  /** Complete the approved login and run one sync. */
  async completeLoginAndSync() {
    if (!this._login) throw new Error('Ingen aktiv MitID-session');
    if (this._syncing) throw new Error('En synkronisering kører allerede');
    this._syncing = true;
    try {
      const { accessToken, jar } = await this._login.complete();
      this._login = null;
      this._loginStartedAt = 0;
      const snapshot = await runSync({
        token: accessToken,
        jar,
        config: this.config,
        login: this._lastLogin || null,
        history: (this.snapshot && this.snapshot.history) || [],
        historyFrom: this._historyWindow(),
        log: (...args) => this.log(...args),
      });
      await this._store(snapshot, 'MitID');
      return snapshot;
    } catch (err) {
      this._login = null;
      this._loginStartedAt = 0;
      this._setStatus({ state: 'error', message: err.message });
      await this._triggerFailed(err.message);
      throw err;
    } finally {
      this._syncing = false;
    }
  }

  cancelLogin() {
    this._stopPolling();
    this._login = null;
    this._otpNotified = null;
    this._qrSvgs = null;
    this._setStatus({ state: 'idle', message: 'MitID-login afbrudt' });
    return { active: false };
  }

  /** Used by the Flow action card and the settings "start" button. */
  async beginSync({ reason = 'manual' } = {}) {
    const state = await this.startLogin();
    this.log(`sync started (${reason})`);
    return state;
  }

  // ----------------------------------------------------------------- syncing

  async _store(snapshot, how) {
    this.snapshot = snapshot;
    this.homey.settings.set('snapshot', snapshot);
    this.homey.settings.set('lastSyncAt', snapshot.fetchedAt);
    // Only when the history was read; otherwise the next sync would skip the gap.
    if (snapshot.historyFetched) {
      this.homey.settings.set('historyFetchedAt', snapshot.fetchedAt);
      this._forceFull = false;
    }
    this._setStatus({ state: 'ok', message: `Synkroniseret (${how})`, at: snapshot.fetchedAt });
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
    if (full) this._forceFull = true;
    const jar = this.getJar();
    if (jar.isEmpty()) throw new AuthRequiredError('Ingen session: brug MitID-login');
    this._syncing = true;
    this._setStatus({ state: 'syncing', message: 'Henter data fra KMD…' });
    try {
      const login = await this._resolveLogin();
      const snapshot = await runSync({
        jar,
        config: this.config,
        login,
        history: (this.snapshot && this.snapshot.history) || [],
        historyFrom: this._historyWindow(),
        log: (...a) => this.log(...a),
      });
      this.setJar(jar);
      return await this._store(snapshot, reason);
    } catch (err) {
      const state = err instanceof AuthRequiredError ? 'auth_required' : 'error';
      this._setStatus({ state, message: err.message, at: new Date().toISOString() });
      await this._triggerFailed(err.message);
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
      if (!isOver || wasOver) return;
      const card = this.homey.flow.getTriggerCard('return_over_expected');
      if (!card) return;
      await card
        .trigger({
          actual: Math.round(actual * 10) / 10,
          expected: Math.round(expected * 10) / 10,
          difference: Math.round((actual - expected) * 10) / 10,
        })
        .catch(() => {});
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

  async _triggerFailed(message) {
    const card = this.homey.flow.getTriggerCard('sync_failed');
    if (card) {
      await card.trigger({ error: String(message || 'ukendt fejl') }).catch(() => {});
    }
  }
};
