'use strict';

// The price per m³ of circulating heating water (Envafors, Kalundborg, Lolland,
// Kerteminde): part of every total, but shown on its own next to "Din pris".

const test = require('node:test');
const assert = require('node:assert/strict');

const api = require('../../api');
const { KmdClient } = require('../../lib/kmd');
const { runSync } = require('../../lib/sync');
const { pricedHistory, rateFor } = require('../../lib/tariffs');
const FjernvarmeDevice = loadDevice();
const { createApp, stubKmd } = require('./helpers');

function loadDevice() {
  const Module = require('node:module');
  const original = Module._load;
  Module._load = (request, ...rest) =>
    request === 'homey' ? { Device: class { log() {} error() {} } } : original(request, ...rest);
  try {
    return require('../../drivers/fjernvarme/device');
  } finally {
    Module._load = original;
  }
}

const at = (t, date) => t.mock.timers.enable({ apis: ['Date'], now: new Date(`${date}T08:00:00Z`) });
const UNITS = ['kWh', 'm³'];
const YEAR = new Date('2026-01-01T00:00:00Z');
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.02, `${actual} != ${expected}`);
const sync = (config, options = {}) =>
  runSync({ token: 'x', config: { utilityId: 'envafors', ...config }, historyFrom: YEAR, ...options });

// Envafors 2026: 0.67125 DKK/kWh and 4 DKK/m³
const DAY = 50 * 0.67125 + 2 * 4;

test('the day, month and year include the m³ charge', async (t) => {
  at(t, '2026-12-23');
  stubKmd(t, { units: UNITS, day: () => ({ kwh: 50, m3: 2, ret: 40, fwd: 70 }) });
  const { economy, annual, heat } = await sync();
  near(economy.costDay, DAY);
  near(economy.costMonth, 21 * DAY);
  near(economy.costYear, (heat.kwhYear / 50) * DAY);
  near(annual.costYearConsumption, economy.costYear);
  assert.equal(annual.costYearMissing, null);
});

test('the m³ charge is not folded into the price per kWh', async (t) => {
  at(t, '2026-12-23');
  // More water on the latest day: the share comes from that day.
  stubKmd(t, { units: UNITS, day: (date) => ({ kwh: 50, m3: date === '2026-12-21' ? 3 : 2, ret: 40, fwd: 70 }) });
  const { economy } = await sync({ utilityId: 'kalundborg-forsyning' });
  assert.equal(economy.motivationDkkPerKwh, 0.0188);
  assert.ok(Math.abs(economy.effectivePriceDkkPerKwh - 0.7875) < 0.0002);
  assert.equal(economy.volumeDkkPerKwh, 0.0375); // 3 × 0.625 / 50
});

test('the estimate uses the measured m³ per kWh, or leaves the charge out', async (t) => {
  at(t, '2026-12-23');
  let m3 = 2;
  stubKmd(t, { units: UNITS, day: () => ({ kwh: 50, m3, ret: 40, fwd: 70 }) });
  const fixed = 828.75 + 27.13 * 100;
  const withVolume = (await sync({ areaM2: 100 })).annual;
  assert.equal(withVolume.m3PerKwh, 0.04);
  near(withVolume.costYearEstimate, 8500 * (0.67125 + 0.04 * 4) + fixed);
  m3 = null;
  const without = (await sync({ areaM2: 100 })).annual;
  assert.equal(without.m3PerKwh, null);
  near(without.costYearEstimate, 8500 * 0.67125 + fixed);
});

test('without m³ figures there is no cost, instead of one that is too low', async (t) => {
  at(t, '2026-12-23');
  stubKmd(t, { day: () => ({ kwh: 50, ret: 40, fwd: 70 }) });
  const { economy, annual, history } = await sync();
  assert.deepEqual([economy.costDay, economy.costMonth, economy.costYear], [null, null, null]);
  assert.equal(annual.costYearMissing, 'volume');
  assert.equal(economy.noValidTariff, false);
  assert.equal(economy.effectivePriceDkkPerKwh, null);
  assert.equal(pricedHistory(history, { utilityId: 'envafors' })[0].missing, 'volume');
});

test('a utility without a m³ price is not affected by the water', async (t) => {
  at(t, '2026-12-23');
  stubKmd(t, { units: UNITS, day: () => ({ kwh: 50, m3: 2, ret: 34, fwd: 60 }) });
  const { economy, annual, circulation } = await sync({ utilityId: 'struer-energi' });
  near(economy.costDay, 50 * 0.725);
  assert.equal(economy.volumeDkkPerKwh, null);
  assert.equal(annual.m3PerKwh, null);
  assert.equal(circulation.m3LastDay, 2);
});

test('tap water is never priced', async (t) => {
  at(t, '2026-12-23');
  stubKmd(t, { day: () => ({ kwh: 50, m3: 2, ret: 40, fwd: 70 }) });
  t.mock.method(KmdClient.prototype, 'getActiveMeters', async () => [
    { ConsumptionType: 5, Id: 1, Units: [{ Name: 'kWh' }] },
    { ConsumptionType: 6, Id: 2, Units: [{ Name: 'm³' }] },
  ]);
  const { economy, water } = await sync();
  assert.equal(water.m3LastDay, 2);
  assert.equal(economy.costDay, null);
});

test('a month with missing days uses the monthly m³ total', async (t) => {
  at(t, '2026-12-23');
  stubKmd(t, {
    units: UNITS,
    day: () => ({ kwh: 50, m3: 2, ret: 40, fwd: 70 }),
    partialDays: (date) => date < '2026-12-01' && Number(date.slice(8)) > 10,
  });
  const { economy, heat } = await sync();
  assert.equal(heat.kwhYear, 355 * 50);
  near(economy.costYear, 355 * DAY);
});

test('a manual m³ price replaces the tariff, also where the list has none', async (t) => {
  assert.equal(rateFor({ utilityId: 'envafors' }, '2026-12-10').pricePerM3, 4);
  assert.equal(rateFor({ utilityId: 'envafors', priceDkkPerM3: 5 }, '2026-12-10').pricePerM3, 5);
  assert.equal(rateFor({ utilityId: 'envafors', priceDkkPerM3: 0 }, '2026-12-10').pricePerM3, 4);
  assert.equal(rateFor({ utilityId: 'struer-energi' }, '2026-12-10').pricePerM3, null);

  at(t, '2026-12-23');
  stubKmd(t, { units: UNITS, day: () => ({ kwh: 50, m3: 2, ret: 40, fwd: 70 }) });
  const { app } = await createApp();
  t.after(() => app.onUninit());
  await api.saveConfig({ homey: app.homey && { ...app.homey, app }, body: { priceDkkPerM3: '1.5' } });
  assert.equal(app.config.priceDkkPerM3, 1.5);
  const { economy } = await sync({ utilityId: '', priceDkkPerKwh: 0.9, priceDkkPerM3: app.config.priceDkkPerM3 });
  near(economy.costDay, 50 * 0.9 + 2 * 1.5);
});

test('history from an earlier version gets its m³ figures once', async (t) => {
  at(t, '2026-12-23');
  const calls = [];
  stubKmd(t, { units: UNITS, calls, day: () => ({ kwh: 50, m3: 2, ret: 40, fwd: 70 }) });
  const old = [{ date: '2025-11-01', kwh: 50 }, { date: '2025-11-02', kwh: 50 }];
  const recent = new Date('2026-12-15T00:00:00Z');
  const first = await sync({}, { history: old, historyFrom: recent });
  const from = () => calls.filter((call) => call.unit === 'm³')[0].from;
  assert.equal(from(), '2025-11-01');
  assert.ok(first.history.every((point) => point.m3 === 2));
  calls.length = 0;
  const second = await sync({}, { history: first.history, historyFrom: recent });
  assert.equal(from(), '2026-01-01');
  assert.ok(second.history.every((point) => point.m3 === 2));
});

test('0 m³ before the first measurement is unknown, later it is 0', async (t) => {
  at(t, '2026-12-23');
  stubKmd(t, {
    units: UNITS,
    day: (date) => ({ kwh: 50, m3: date < '2026-12-01' || date === '2026-12-10' ? 0 : 2, ret: 40, fwd: 70 }),
  });
  const { history, economy } = await sync();
  const m3 = (date) => history.find((point) => point.date === date).m3;
  assert.deepEqual([m3('2026-11-30'), m3('2026-12-01'), m3('2026-12-10')], [undefined, 2, 0]);
  near(economy.costMonth, 21 * DAY - 8);
  assert.equal(economy.costYear, null);
});

test('only a plain m³ register is used as volume', () => {
  const pick = (...names) => (KmdClient.findVolumeUnit(names.map((Name) => ({ Name }))) || {}).Name;
  assert.equal(pick('kWh', 'm³·°C', 'm³/h', 'M3'), 'M3');
  assert.equal(pick('kWh', 'm3*C', 'm3xC', 'm3°C'), undefined);
  assert.equal(pick('kWh', 'Volumen (m3)'), 'Volumen (m3)');
  assert.equal(KmdClient.findVolumeUnit(undefined), null);
});

test('the device only gets the m³ sensor when the utility bills it', async () => {
  const device = new FjernvarmeDevice();
  const values = {};
  const added = [];
  Object.assign(device, {
    hasCapability: (id) => added.includes(id),
    addCapability: async (id) => added.push(id),
    setCapabilityValue: async (id, value) => { values[id] = value; },
  });
  await device.applySnapshot({ economy: { priceDkkPerM3: null, volumeDkkPerKwh: null } });
  assert.deepEqual(added, []);
  await device.applySnapshot({ economy: { priceDkkPerM3: 4, volumeDkkPerKwh: 0.1234 } });
  assert.deepEqual(added, ['fjernvarme_price_volume']);
  assert.equal(values.fjernvarme_price_volume, 12.3);
});
