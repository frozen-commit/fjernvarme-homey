'use strict';

const Module = require('node:module');
const path = require('node:path');

const root = path.join(__dirname, '..', '..');

/** Load app.js with a stand-in for the `homey` module, which only exists on a Homey. */
function loadApp() {
  const original = Module._load;
  Module._load = function load(request, ...rest) {
    if (request === 'homey') {
      return {
        App: class {
          log() {}

          error() {}
        },
      };
    }
    return original.call(this, request, ...rest);
  };
  try {
    const file = path.join(root, 'app.js');
    delete require.cache[file];
    return require(file);
  } finally {
    Module._load = original;
  }
}

/** An initialised app with in-memory settings; `fired` collects flow triggers. */
async function createApp(settings = {}, { language = 'da' } = {}) {
  const App = loadApp();
  const app = new App();
  const store = { config: { mitidUserId: 'test', utilityId: 'struer-energi' }, ...settings };
  const fired = [];
  const card = () => ({ registerRunListener() {} });
  app.homey = {
    i18n: { getLanguage: () => language },
    settings: {
      get: (key) => (key in store ? store[key] : null),
      set: (key, value) => {
        store[key] = value;
      },
      unset: (key) => {
        delete store[key];
      },
    },
    setInterval,
    clearInterval,
    setTimeout,
    clearTimeout,
    flow: {
      getActionCard: card,
      getConditionCard: card,
      getTriggerCard: (id) => ({
        trigger: async (tokens) => {
          fired.push({ id, tokens });
        },
      }),
    },
    drivers: { getDriver: () => ({ getDevices: () => [] }) },
  };
  await app.onInit();
  return { app, store, fired };
}

const DAY_MS = 864e5;
const isoDay = (time) => new Date(time).toISOString().slice(0, 10);

/**
 * Replace KmdClient's network calls for one test.
 *
 * `day(date)` returns { kwh, ret, fwd, m3 } for each day up to `lagDays` ago.
 * `units` are the heat meter's units, `calls` collects the series requested.
 */
function stubKmd(t, { day, lagDays = 2, units = ['kWh'], calls = [], partialDays = () => false }) {
  const { KmdClient, ZOOM_DAY, ZOOM_MONTH } = require('../../lib/kmd');
  const days = (from) => {
    const out = [];
    const end = isoDay(Date.now() - lagDays * DAY_MS);
    for (let time = new Date(from).getTime(); isoDay(time) <= end; time += DAY_MS) out.push(isoDay(time));
    return out;
  };
  const stub = (name, fn) => t.mock.method(KmdClient.prototype, name, fn);
  stub('getProfile', async () => ({ Customers: [{ Id: 1, Number: 2 }] }));
  stub('getActiveMeters', async () => [{ ConsumptionType: 5, Id: 1, Units: units.map((Name) => ({ Name })) }]);
  stub('getBalance', async () => null);
  stub('getConsumptionTimeSeries', async ({ unit, zoomLevel, dateFrom }) => {
    calls.push({ unit: unit.Name, zoomLevel, from: isoDay(dateFrom) });
    const figure = /m3|m³/i.test(unit.Name) ? 'm3' : 'kwh';
    const totals = new Map();
    for (const date of days(dateFrom)) {
      if (zoomLevel !== ZOOM_MONTH && partialDays(date)) continue;
      const key = zoomLevel === ZOOM_MONTH ? `${date.slice(0, 7)}-01` : date;
      const value = day(date)[figure];
      totals.set(key, value == null ? null : (totals.get(key) || 0) + value);
    }
    const Data = [...totals].map(([date, Value]) => ({ DateFrom: `${date}T00:00:00`, Value, IsComplete: true }));
    return { Series: [{ Data }] };
  });
  stub('getCoolingInfo', async ({ zoomLevel, dateFrom }) =>
    zoomLevel === ZOOM_DAY
      ? days(dateFrom).map((date) => ({
          DateFrom: `${date}T00:00:00`,
          DegreesOut: day(date).ret,
          DegreesIn: day(date).fwd,
        }))
      : [],
  );
}

module.exports = { createApp, stubKmd };
