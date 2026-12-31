'use strict';

/**
 * KMD Easy Energy plugin API client (easy-energy-plugin-api.kmd.dk).
 * Ported from the Home Assistant integration's api/kmd_client.py.
 */

const { toNumber } = require('./tariffs');
const { localized } = require('./messages');

const API_BASE = 'https://easy-energy-plugin-api.kmd.dk';

const ZOOM_YEAR = 0;
const ZOOM_MONTH = 1;
const ZOOM_DAY = 2;
const ZOOM_HOUR = 3;

class KmdApiError extends Error {
  constructor(message, status, path, detail) {
    super(message);
    this.name = 'KmdApiError';
    this.status = status;
    this.path = path;
    this.detail = detail || null;
  }
}

const missing = (name) => ({ key: 'detail.missing', tokens: { name } });
const formatError = (detail, path) => localized('error.kmdFormat', { detail }, KmdApiError, null, path);

class KmdClient {
  constructor(http, accessToken, { customerId = null, customerNumber = null, referer = 'https://minforsyning-2.kmd.dk/' } = {}) {
    this.http = http;
    const token = String(accessToken || '').trim();
    this.authHeader = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
    this.customerId = customerId;
    this.customerNumber = customerNumber;
    this.referer = referer;
  }

  setCustomer(customerId, customerNumber) {
    this.customerId = customerId || null;
    this.customerNumber = customerNumber || null;
  }

  headers() {
    const h = {
      Accept: 'application/json, text/plain, */*',
      Authorization: this.authHeader,
      'Content-Type': 'application/json',
    };
    if (this.referer) h.Referer = this.referer;
    if (this.customerId) h['Customer-Id'] = String(this.customerId);
    if (this.customerNumber) h['Customer-Number'] = String(this.customerNumber);
    return h;
  }

  async call(method, path, payload, { retries = 1 } = {}) {
    const url = `${API_BASE}${path}`;
    const body = payload == null ? null : JSON.stringify(payload);
    let res = await this.http.request(url, { method, headers: this.headers(), body });

    // KMD's plugin API occasionally answers 500 for a valid request; one retry
    // after a short pause is usually enough and keeps the sync from failing.
    for (let attempt = 0; attempt < retries && res.status >= 500; attempt += 1) {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      res = await this.http.request(url, { method, headers: this.headers(), body });
    }

    const snippet = (res.text || '').replace(/\s+/g, ' ').trim().slice(0, 160);
    if (res.status === 401 || res.status === 403) {
      throw localized('error.kmdToken', { status: res.status, path }, KmdApiError, res.status, path, snippet);
    }
    if (res.status >= 400) {
      throw localized('error.kmdHttp', { status: res.status, path }, KmdApiError, res.status, path, snippet);
    }
    const text = (res.text || '').trim();
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch (e) {
      throw localized('error.kmdJson', { path }, KmdApiError, res.status, path);
    }
  }

  /** GET /api/profile/get */
  async getProfile() {
    return this.call('GET', '/api/profile/get');
  }

  /** POST /api/meter/customerActiveMeters */
  async getActiveMeters() {
    const data = await this.call('POST', '/api/meter/customerActiveMeters', { IncludeUnits: true });
    if (Array.isArray(data)) return data;
    return (data && (data.Meters || data.meters)) || [];
  }

  /** POST /api/consumption/consumptionTimeSeries */
  async getConsumptionTimeSeries({ installationId, measurementPointId, unit, zoomLevel, dateFrom, dateTo }) {
    return this.call('POST', '/api/consumption/consumptionTimeSeries', {
      InstallationId: installationId,
      MeasurementPointId: measurementPointId,
      Unit: unit,
      ZoomLevel: zoomLevel,
      PriceData: false,
      Interval: 'PT1H',
      DateFrom: formatApiDate(dateFrom),
      DateTo: formatApiDate(dateTo),
    });
  }

  /**
   * POST /api/cooling/getcoolinginfo
   * Returns { CoolingData: [{ DateFrom | Date | Period, DegreesOut, DegreesIn, Flow, Energy }] }
   * DegreesOut = return temperature (°C), DegreesIn = supply temperature (°C).
   */
  async getCoolingInfo({ measurementPointId, meterTypeId, zoomLevel, dateFrom, dateTo }) {
    const payload = {
      MeasurementPointId: measurementPointId,
      DateFrom: dateKey(dateFrom, '00:00:00'),
      DateTo: dateKey(dateTo, '23:59:59'),
      ZoomLevel: zoomLevel,
    };
    if (meterTypeId != null) payload.MetertypeId = meterTypeId;
    const data = await this.call('POST', '/api/cooling/getcoolinginfo', payload);
    if (data && !Array.isArray(data.CoolingData)) {
      throw formatError(missing('CoolingData'), '/api/cooling/getcoolinginfo');
    }
    return data ? data.CoolingData : [];
  }

  /** GET /api/customer/getcurrentsettlementperiod */
  async getCurrentSettlementPeriod() {
    return this.call('GET', '/api/customer/getcurrentsettlementperiod');
  }

  /** GET /api/balancestatement/getbalance */
  async getBalance() {
    return this.call('GET', '/api/balancestatement/getbalance');
  }

  /** Find a unit by name (kWh / MWh / GJ / m³). */
  static findUnit(units, name) {
    const target = String(name || '').toLowerCase();
    for (const unit of units || []) {
      if (unit && String(unit.Name || '').toLowerCase() === target) return unit;
    }
    return null;
  }

  static findEnergyUnit(units) {
    for (const name of ['kWh', 'MWh', 'GJ']) {
      const found = KmdClient.findUnit(units, name);
      if (found) return found;
    }
    return (units || [])[0] || null;
  }

  /**
   * The heat meter's volume unit. An exact m³ wins; names like "m³·°C" or "m³/h"
   * are other registers and never match, because the volume can be billed.
   */
  static findVolumeUnit(units) {
    const name = (unit) => String((unit && unit.Name) || '').toLowerCase().replace(/³/g, '3').replace(/\s+/g, '');
    const list = units || [];
    return (
      list.find((unit) => name(unit) === 'm3') ||
      list.find((unit) => name(unit).includes('m3') && !/[°*·×/]|m3x?c/.test(name(unit))) ||
      null
    );
  }

  /** Multiplier converting raw values in `unit` to kWh. */
  static energyFactor(unit) {
    const raw = unit && typeof unit === 'object' ? unit.Name || unit.Description || '' : String(unit || '');
    const norm = String(raw).trim().toLowerCase().replace(/\s+/g, '');
    if (norm === 'mwh' || norm === 'megawatthour' || norm === 'megawatt-hour') return 1000;
    if (norm === 'gj' || norm === 'gigajoule') return 1 / 0.0036;
    return 1;
  }
}

function formatApiDate(value) {
  const dt = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(dt.getTime())) throw localized('error.badDate', { date: String(value) });
  return `${dt.toISOString().slice(0, 19)}.000Z`;
}

/** Local-date ISO string used by the cooling endpoint (no timezone shift). */
function dateKey(value, time) {
  const d = value instanceof Date ? value : new Date(value);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}T${time}.000Z`;
}

/** Extract the raw rows from a consumptionTimeSeries response (developer tools). */
function extractSeries(raw) {
  const list = (raw && raw.Series) || [];
  if (!Array.isArray(list) || list.length === 0) return [];
  return (list[0] && list[0].Data) || [];
}

/**
 * Rows of a consumptionTimeSeries response as { date, value, complete }.
 *
 * An empty series is a valid answer. A response without the expected structure
 * throws: read as "no rows" it would become 0 kWh in a sync that looks fine.
 * `value` is null when KMD has no number for the period.
 */
function readSeries(raw) {
  const unknown = (detail) => formatError(detail, 'consumptionTimeSeries');
  if (!raw || !Array.isArray(raw.Series)) throw unknown(missing('Series'));
  if (!raw.Series.length) return [];
  const rows = raw.Series[0] && raw.Series[0].Data;
  if (!Array.isArray(rows)) throw unknown(missing('Data'));
  const points = rows
    .filter((row) => row && typeof row === 'object')
    .map((row) => ({
      date: String(row.DateFrom || row.dateFrom || row.Date || '').slice(0, 10),
      hasValue: 'Value' in row || 'value' in row,
      raw: row.Value != null ? row.Value : row.value,
      value: toNumber(row.Value != null ? row.Value : row.value),
      complete: row.IsComplete !== false,
    }));
  const known = points.filter((point) => /^\d{4}-\d{2}/.test(point.date) && point.hasValue);
  if (rows.length && !known.length) throw unknown({ key: 'detail.dateOrValue' });
  const filled = known.filter((point) => point.raw != null);
  if (filled.length && filled.every((point) => point.value == null)) throw unknown({ key: 'detail.valuesNotNumbers' });
  return known.map(({ date, value, complete }) => ({ date, value, complete }));
}

module.exports = {
  KmdClient,
  KmdApiError,
  API_BASE,
  ZOOM_YEAR,
  ZOOM_MONTH,
  ZOOM_DAY,
  ZOOM_HOUR,
  extractSeries,
  readSeries,
  formatApiDate,
  dateKey,
};
