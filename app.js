'use strict';

const Homey = require('homey');

const { CookieJar } = require('./lib/http');
const { AuthRequiredError } = require('./lib/auth');
const { MitidLoginSession } = require('./lib/nemlogin');
const { runSync } = require('./lib/sync');
const { historyWindow } = require('./lib/history');
const { framesToDataUris } = require('./lib/qr');

const DEFAULT_CONFIG = {
  utilityId: 'struer',
  plant: '460',
  utility: '0',
  mitidUserId: '',
  syncHour: 6,
  autoSync: false,
  priceDkkPerKwh: 0,
  bonusTemp: 30,
  penaltyTemp: 40,
  motivationPctPerK: 0,
  notifyOtp: true,
    areaM2: 0,
};

const POLL_INTERVAL_MS = 2000;
const POLL_TIMEOUT_MS = 5 * 60 * 1000;

module.exports = class FjernvarmeApp extends Homey.App {
  async onInit() {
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
    this.log('Fjernvarme initialised', JSON.stringify({ plant: this.config.plant, utility: this.config.utility }));
  }

  async onUninit() {
    this._stopPolling();
    this._login = null;
  }

  _registerFlowCards() {
    this.homey.flow.getActionCard('sync_now').registerRunListener(async () => {
      await this.beginSync({ reason: 'flow' });
      return true;
    });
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
    if (!this.homey.notifications) return;
    await this.homey.notifications.createNotification({
      excerpt: `MitID-kode ${otp}: tast koden i MitID-appen for at hente fjernvarmedata`,
    });
  }

  /** Complete the approved login and run one sync. */
  async completeLoginAndSync() {
    if (!this._login) throw new Error('Ingen aktiv MitID-session');
    if (this._syncing) throw new Error('En synkronisering kører allerede');
    this._syncing = true;
    try {
      const { accessToken, jar } = await this._login.complete();
      this.setJar(jar);
      this._login = null;
      this._loginStartedAt = 0;
      const window = historyWindow({
        lastFetchedAt: this.homey.settings.get('historyFetchedAt') || null,
        dataSince: this.snapshot && this.snapshot.dataSince,
        full: Boolean(this._forceFull),
      });
      const snapshot = await runSync({
        token: accessToken,
        jar,
        config: this.config,
        login: this._lastLogin || null,
        history: (this.snapshot && this.snapshot.history) || [],
        historyFrom: window,
        log: (...args) => this.log(...args),
      });
      this._forceFull = false;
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
    this.homey.settings.set('historyFetchedAt', snapshot.fetchedAt);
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
      const window = historyWindow({
        lastFetchedAt: this.homey.settings.get('historyFetchedAt') || null,
        dataSince: this.snapshot && this.snapshot.dataSince,
        full: Boolean(this._forceFull),
      });
      const snapshot = await runSync({
        jar,
        config: this.config,
        login,
        history: (this.snapshot && this.snapshot.history) || [],
        historyFrom: window,
        log: (...a) => this.log(...a),
      });
      this._forceFull = false;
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
    const card = this.homey.flow.getDeviceTriggerCard('sync_completed');
    if (device && card) {
      await card
        .trigger(device, {
          kwh_day: snapshot.heat && snapshot.heat.kwhLastDay != null ? snapshot.heat.kwhLastDay : 0,
          return_temp: snapshot.temps && snapshot.temps.returnTemp != null ? snapshot.temps.returnTemp : 0,
        })
        .catch((e) => this.error('trigger sync_completed failed', e));
    }
  }

  async _triggerFailed(message) {
    const device = await this._device();
    const card = this.homey.flow.getDeviceTriggerCard('sync_failed');
    if (device && card) {
      await card.trigger(device, { error: String(message || 'ukendt fejl') }).catch(() => {});
    }
  }
};
