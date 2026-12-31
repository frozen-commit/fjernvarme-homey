'use strict';

/**
 * E|Forsyning client (DFF-EDB): login with a customer number and web PIN, no MitID.
 *
 * Confirmed against Fjernvarme Horsens in December 2026. Units, field variations,
 * e-mail login, several installations and "no data" answers at other utilities are
 * not confirmed.
 *
 * The access hash is part of every URL, and the customer number of some. Errors and
 * log lines therefore only name the step, never a URL or anything from a response.
 */

const crypto = require('crypto');
const http = require('./http');
const { KmdClient } = require('./kmd');
const { localized } = require('./messages');

const DIRECTORY_URL = 'https://umbraco.eforsyning.dk/umbraco/dff/dffapi/GetVaerkerMedEforsyningerForTekniker';
const FILTER_DAY = 'afDagsvis';
const FILTER_MONTH = 'afMaanedsvis';
const RETRY_DELAYS_MS = [1500, 4000];
const DAY_MS = 864e5;

class EforsyningError extends Error {
  constructor(message) {
    super(message);
    this.name = 'EforsyningError';
  }
}

/** The customer number or web PIN was refused, so trying again will not help. */
class EforsyningLoginError extends EforsyningError {
  constructor(message) {
    super(message);
    this.name = 'EforsyningLoginError';
  }
}

const formatError = (detail) => localized('error.efFormat', { detail }, EforsyningError);
const missing = (name) => ({ key: 'detail.missing', tokens: { name } });
/** The steps a call can fail in; error messages name them. */
const step = (name) => ({ key: `step.${name}` });
const md5 = (text) => crypto.createHash('md5').update(text, 'utf8').digest('hex');
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
/** A list with one element may arrive as the element itself. */
const listOf = (value) => (Array.isArray(value) ? value : value == null ? [] : [value]).filter(isObject);
const isoDay = (time) => new Date(time).toISOString().slice(0, 10);

/** md5(md5(web PIN) + Token), lowercase hex. */
function accessHash(pin, token) {
  return md5(md5(pin) + token);
}

/** The login kind in the URL. Only `consumer` is confirmed. */
function loginId(user) {
  const raw = String(user || '').replace(/[\s\u00a0\u200b]/g, '');
  if (raw.includes('@')) return { kind: 'euser', id: raw.toLowerCase() };
  return { kind: /^[+-]?\d/.test(raw) ? 'consumer' : 'user', id: raw.toUpperCase() };
}

/** "1.234,56" -> 1234.56. Null for anything that is not a number. */
function danishNumber(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  const text = String(value ?? '').replace(/[\s\u00a0]/g, '');
  if (/^[+-]?\d{1,3}(\.\d{3})+(,\d+)?$/.test(text)) return Number(text.replace(/\./g, '').replace(',', '.'));
  if (/^[+-]?\d+([.,]\d+)?$/.test(text)) return Number(text.replace(',', '.'));
  return null;
}

/** "31-12-2026" -> UTC time, or null. */
function parseDate(value) {
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(String(value || '').trim());
  if (!match) return null;
  const time = Date.UTC(Number(match[3]), Number(match[2]) - 1, Number(match[1]));
  return isoDay(time) === `${match[3]}-${match[2]}-${match[1]}` ? time : null;
}

/** kWh per unit. An unknown unit is an error: read as kWh it would give a wrong figure. */
function energyFactor(unit) {
  const name = String(unit || '').trim().toLowerCase();
  if (!['kwh', 'mwh', 'gj'].includes(name)) throw localized('error.efUnit', {}, EforsyningError);
  return KmdClient.energyFactor({ Name: name });
}

const isCubicMetres = (unit) => ['m3', 'm³'].includes(String(unit || '').trim().toLowerCase());

const inside = (value, min, max) => (value != null && value >= min && value <= max ? value : null);

/**
 * The lines of a getforbrug answer as { from, to, kwh, m3, ret, fwd, exp, cooling }.
 *
 * `from` and `to` are the UTC times of FraDatoStr and TilDatoStr. The consumption
 * belongs to the days from `from` up to, but not including, `to`. No lines is a valid
 * answer; a structure we do not know throws, so it cannot end up as 0 kWh.
 */
function parseReadings(raw) {
  if (!isObject(raw)) throw formatError('getforbrug');
  // The error text for a year without data ("Opslag på årsmærke fejlede"). Not
  // confirmed at Horsens; it comes from the Home Assistant integration.
  if ('response' in raw && !raw.ForbrugsLinjer) return [];
  if (!isObject(raw.ForbrugsLinjer)) throw formatError(missing('ForbrugsLinjer'));
  const lines = listOf(raw.ForbrugsLinjer.TForbrugsLinje);
  if (!lines.length) {
    if (danishNumber(raw.ForbrugsLinjer.AntLinjer) > 0) throw formatError(missing('TForbrugsLinje'));
    return [];
  }
  let energySeen = false;
  const rows = [];
  for (const line of lines) {
    const from = parseDate(line.FraDatoStr);
    const to = parseDate(line.TilDatoStr);
    let kwh = null;
    let m3 = null;
    for (const counter of listOf(line.TForbrugsTaellevaerk)) {
      const name = String(counter.IndexNavn || '').trim().toUpperCase();
      const used = danishNumber(counter.Forbrug);
      if (name === 'ENG1') {
        energySeen = true;
        if (used != null && used >= 0) kwh = (kwh || 0) + used * energyFactor(counter.Enhed_Txt);
      } else if (name === 'M3' && isCubicMetres(counter.Enhed_Txt) && used != null && used >= 0) {
        m3 = (m3 || 0) + used;
      }
    }
    if (from == null || to == null || to < from) {
      // Without consumption nothing is lost by skipping the line.
      if (kwh || m3) throw formatError({ key: 'detail.date' });
      continue;
    }
    const ret = inside(danishNumber(line.TempRetur), 5, 95);
    const fwd = inside(danishNumber(line.Tempfrem), 20, 130);
    rows.push({
      from,
      to,
      kwh,
      m3,
      ret,
      fwd: ret != null && fwd != null && fwd > ret ? fwd : null,
      exp: inside(danishNumber(line.Forv_Retur), 5, 95),
      cooling: inside(danishNumber(line.Afkoling), 0.1, 100),
    });
  }
  if (!energySeen) throw formatError(missing('ENG1'));
  if (rows.every((row) => row.kwh == null)) throw formatError({ key: 'detail.readingsNotNumbers' });
  return rows;
}

/**
 * Lines as one point per day. A line over several days is spread evenly, so totals
 * and costs stay right, and its days are marked incomplete because the split is not
 * measured. A line inside one day (a meter change) is added to that day.
 */
function dailyPoints(lines) {
  const days = new Map();
  for (const line of [...lines].sort((a, b) => a.from - b.from || a.to - b.to)) {
    const span = Math.max(1, Math.round((line.to - line.from) / DAY_MS));
    for (let i = 0; i < span; i += 1) {
      const date = isoDay(line.from + i * DAY_MS);
      const old = days.get(date);
      const add = (key) => (line[key] == null ? (old ? old[key] : null) : ((old && old[key]) || 0) + line[key] / span);
      const temps = line.ret == null && old ? old : line;
      days.set(date, {
        date,
        kwh: add('kwh'),
        m3: add('m3'),
        ret: temps.ret,
        fwd: temps.fwd,
        exp: temps.exp,
        cooling: temps.cooling,
        complete: span === 1 && (!old || old.complete),
      });
    }
  }
  return [...days.values()].sort((a, b) => (a.date < b.date ? -1 : 1));
}

/** One client per sync. The credentials and the access hash only live in this object. */
class EforsyningClient {
  constructor({ user, pin, supplierId, server = null, retryDelays = RETRY_DELAYS_MS, log = () => {} }) {
    this.login_ = loginId(user);
    this.pin = String(pin || '');
    this.supplierId = String(supplierId || '').toLowerCase();
    this.server = server;
    this.retryDelays = retryDelays;
    this.log = log;
    this.access = '';
    this.sessionId = crypto.randomBytes(4).toString('hex');
  }

  /** One JSON call. Redirects are not followed, because the URL holds the access hash. */
  async call(what, url, payload) {
    const body = payload === undefined ? null : JSON.stringify(payload);
    let res;
    for (let attempt = 0; ; attempt += 1) {
      try {
        res = await http.rawRequest(url, {
          method: body == null ? 'GET' : 'POST',
          headers: {
            'User-Agent': 'Fjernvarme DK for Homey',
            Accept: 'application/json',
            'X-Session-ID': this.sessionId,
            'X-Correlation-ID': crypto.randomBytes(4).toString('hex'),
            ...(body == null ? {} : { 'Content-Length': Buffer.byteLength(body) }),
          },
          body,
        });
      } catch (err) {
        // err.message holds the path, and with it the customer number and the hash.
        const code = /^[A-Z_]+$/.test(err.code || '') ? err.code : '';
        throw localized(code ? 'error.efOfflineCode' : 'error.efOffline', { detail: what, code }, EforsyningError);
      }
      if ((res.status !== 429 && res.status < 500) || attempt >= this.retryDelays.length) break;
      await new Promise((resolve) => setTimeout(resolve, this.retryDelays[attempt]));
    }
    if (res.status !== 200) throw localized('error.efHttp', { status: res.status, detail: what }, EforsyningError);
    try {
      return JSON.parse(res.text.replace(/^\uFEFF/, ''));
    } catch {
      throw formatError({ key: 'detail.notJson', tokens: { what } });
    }
  }

  /** The utility's API server, from the public list. A known address is used if the list is down. */
  async findServer() {
    try {
      const list = await this.call(step('directory'), DIRECTORY_URL);
      const row = listOf(list).find((item) => String(item.forsyningId || '').trim().toLowerCase() === this.supplierId);
      const uri = String((row && row.appServerUri) || '').trim();
      if (!/^https:\/\/[^/\s?#@]+\/[^\s?#]*$/i.test(uri)) throw localized('error.efNotListed', {}, EforsyningError);
      this.server = uri.replace(/\/*$/, '/');
    } catch (err) {
      if (!this.server) throw err;
      this.log(`${err.message}; bruger den kendte server`);
    }
    return this.server;
  }

  async login() {
    const { kind, id } = this.login_;
    if (!id || !this.pin) throw localized('error.noPinLogin', {}, EforsyningLoginError);
    await this.findServer();
    const who = `${kind}/${encodeURIComponent(id)}`;
    const answer = await this.call(step('token'), `${this.server}system/getsecuritytoken/project/app/${who}`);
    if (!isObject(answer) || !('Token' in answer)) throw formatError(missing('Token'));
    if (!answer.Token) throw localized('error.efUserUnknown', {}, EforsyningLoginError);
    const access = accessHash(this.pin, String(answer.Token));
    const result = await this.call(step('login'), `${this.server}system/login/project/app/${who}/installation/1/id/${access}`);
    if (!isObject(result) || !('Result' in result)) throw formatError(step('login'));
    if (Number(result.Result) !== 1) throw localized('error.efRefused', {}, EforsyningLoginError);
    this.access = access;
  }

  api(path, query = '') {
    return `${this.server}api/${path}?id=${this.access}${query}`;
  }

  /** The installations, and the day the customer moved in. Everything else in the answers is dropped here. */
  async getInstallations() {
    const info = await this.call(step('user'), this.api('getebrugerinfo'));
    if (!isObject(info) || info.id == null) throw formatError(step('user'));
    const found = await this.call(step('installations'), this.api('FindInstallationer'), {
      Soegetekst: '',
      Skip: '0',
      Take: '10000',
      EBrugerId: info.id,
      Huskeliste: 'null',
      MedtagTilknyttede: 'true',
    });
    if (!isObject(found) || !('Installationer' in found)) throw formatError(missing('Installationer'));
    const seen = new Map();
    const installations = listOf(found.Installationer).map((item) => {
      const active = String(item.AktivNr ?? 1);
      const number = String(item.InstallationNr ?? 1);
      const base = `${active}-${number}`;
      const count = (seen.get(base) || 0) + 1;
      seen.set(base, count);
      const kind = [item.ITP, item.ItpForkortelse].filter(Boolean).join(' ');
      return {
        key: count > 1 ? `${base}-${count}` : base,
        // Shown in the settings, so no address, meter number or customer number.
        label: [`Installation ${number}`, `aktiv ${active}`, item.ITP, item['Målertype']].filter(Boolean).join(' · '),
        heat: /varme|fjv/i.test(kind),
        active,
        number,
        customer: this.customerOf(item, info),
      };
    });
    return { installations, movedIn: parseDate(info.indflyttet) };
  }

  /** `unr`: the customer number of the login. Another one only for a connected property. */
  customerOf(item, info) {
    const plain = (value) => String(value ?? '').trim().replace(/^0+/, '');
    const { kind, id } = this.login_;
    if (kind === 'consumer') {
      const own = !plain(item.ForbrugerNr) || plain(item.ForbrugerNr) === plain(id);
      return own ? id : String(item.ForbrugerNr).trim();
    }
    return String(item.EjendomNr ?? item.ForbrugerNr ?? info.ejendomnr ?? '').trim();
  }

  /** { year, start, end } of the accounting year. Horsens: 1 July to 30 June. */
  async getAccountingYear() {
    const raw = await this.call(step('year'), this.api('getaktuelaarsmaerke'), {});
    const year = isObject(raw) ? Number(raw.aarsmaerke) : NaN;
    if (!Number.isInteger(year) || year < 2000) throw formatError(step('year'));
    return { year, start: parseDate(raw.aarsmaerke_start), end: parseDate(raw.aarsmaerke_slut) };
  }

  async getReadings(installation, year, filter = FILTER_DAY) {
    const { customer, active, number } = installation;
    const query = `&unr=${encodeURIComponent(customer)}&anr=${encodeURIComponent(active)}&inr=${encodeURIComponent(number)}`;
    return parseReadings(
      await this.call(step('readings'), this.api('getforbrug', query), {
        Ejendomnr: customer,
        AktivNr: active,
        I_Nr: number,
        AarsMaerke: year,
        ForbrugsAfgraensning_FraDato: '0',
        ForbrugsAfgraensning_TilDato: '0',
        ForbrugsAfgraensning_FraAflaesning: '0',
        ForbrugsAfgraensning_TilAflaesning: '2',
        ForbrugsAfgraensning_MedtagMellemliggendeMellemaflas: 'true',
        Optioner: 'foBestemtBeboer, foSkabDetaljer, foMedtagWebAflaes',
        AHoejDetail: 'false',
        Aflaesningsfilter: filter,
        AflaesningsFilterDag: 'ULTIMO',
        AflaesningsUdjaevning: 'true',
        SletFiltreredeAflaesninger: 'true',
        MedForventetForbrug: 'true',
        OmregnForbrugTilAktuelleEnhed: 'true',
      }),
    );
  }
}

module.exports = {
  EforsyningClient,
  EforsyningError,
  EforsyningLoginError,
  FILTER_DAY,
  FILTER_MONTH,
  accessHash,
  danishNumber,
  dailyPoints,
  loginId,
  parseReadings,
};
