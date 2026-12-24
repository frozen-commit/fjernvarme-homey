'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { UTILITIES, byId } = require('../../lib/utilities');
const { rateFor, tariffFor, expectedReturn, motivationFor, pricedHistory } = require('../../lib/tariffs');
const { runSync } = require('../../lib/sync');
const { createApp, stubKmd } = require('./helpers');

const at = (t, date) => t.mock.timers.enable({ apis: ['Date'], now: new Date(`${date}T08:00:00Z`) });
const day = (kwh, ret, fwd = 60) => () => ({ kwh, ret, fwd });

test('no two tariffs of a utility cover the same day', () => {
  for (const { id, tariffs } of UTILITIES) {
    tariffs.forEach((tariff, i) => {
      assert.ok(tariff.validFrom <= tariff.validTo, id);
      if (i) assert.ok(tariffs[i - 1].validTo < tariff.validFrom, id);
    });
  }
});

test('a tariff only applies inside its period', () => {
  const kredslob = byId('kredslob');
  assert.equal(tariffFor(kredslob, '2025-12-31'), null);
  assert.equal(tariffFor(kredslob, '2026-12-31').priceDkkPerKwh, 0.668);
  assert.equal(tariffFor(kredslob, '2027-01-01').priceDkkPerKwh, 0.7175);
  assert.equal(tariffFor(byId('struer-energi'), '2027-01-01'), null);
  assert.equal(tariffFor(byId('frederikshavn-forsyning'), '2026-10-31'), null);
  assert.equal(tariffFor(byId('frederikshavn-forsyning'), '2026-11-01').priceDkkPerKwh, 0.87375);
  assert.equal(tariffFor(byId('silkeborg-forsyning'), '2027-01-31').priceDkkPerKwh, 0.855);
  assert.equal(tariffFor(byId('silkeborg-forsyning'), '2027-02-01').priceDkkPerKwh, 1.04);
});

test('bonus and fee count from the edge of the band', () => {
  const cases = [
    // [utility, date, return, flow, expected, DKK/kWh]
    ['energi-ikast', '2027-01-10', 30, 60, 37, 0], // only a fee, above 37
    ['energi-ikast', '2027-01-10', 39, 60, 37, -0.0075],
    ['frederiksberg-forsyning', '2026-12-10', 40, 60, 50, 0],
    ['kredslob', '2027-01-10', 32, 60, 35, 0], // neutral 30-40
    ['kredslob', '2027-01-10', 28, 60, 35, 0.0215],
    ['kredslob', '2027-01-10', 42, 60, 35, -0.0215],
    ['struer-energi', '2026-12-10', 34.5, 60, 34, 0], // 33-35 at 60 °C flow
    ['struer-energi', '2026-12-10', 30, 60, 34, 0.03],
    ['struer-energi', '2026-12-10', 34, 68, 31, -0.02], // 30-32 at 68 °C flow
  ];
  for (const [utilityId, date, ret, flow, expected, dkk] of cases) {
    const rate = rateFor({ utilityId }, date);
    assert.equal(expectedReturn(rate, flow), expected, utilityId);
    assert.equal(motivationFor(rate, ret, flow), dkk, `${utilityId} ${ret} °C`);
  }
});

test('a fee-only tariff with a curve gives a fee above it and no bonus below it', () => {
  const rate = { price: 0.8, perK: 0.01, low: null, high: 40, curve: [[57, 49], [79, 30]] };
  assert.equal(expectedReturn(rate, 57), 49);
  assert.equal(motivationFor(rate, 45, 57), 0);
  assert.equal(motivationFor(rate, 50, 57), -0.01);
  assert.equal(motivationFor(rate, 32, 79), -0.02);
});

test('an incentive in percent follows the price and stops at the maximum', () => {
  const amount = (config, date, ret, fwd) => motivationFor(rateFor(config, date), ret, fwd);
  const horsens = { utilityId: 'fjernvarme-horsens' }; // 1 %, at most 35 %; expected 39 °C at 52 °C flow
  assert.equal(amount(horsens, '2026-12-10', 29, 52), 0.0685);
  assert.equal(amount(horsens, '2027-01-10', 29, 52), 0.0705);
  assert.equal(amount(horsens, '2026-12-10', 49, 52), -0.0685);
  assert.equal(amount(horsens, '2026-12-10', 80, 95), -0.2397); // 47 °C above 33: 35 % of 0.685
  assert.equal(amount({ ...horsens, priceDkkPerKwh: 1 }, '2026-12-10', 29, 52), 0.1);
  assert.equal(amount({ ...horsens, motivationPctPerK: 2 }, '2026-12-10', 80, 95), -0.94); // the user's own 2 øre
  assert.equal(amount({ utilityId: 'frederikshavn-forsyning' }, '2027-01-10', 25, 60), 0.0481);
  assert.equal(amount({ utilityId: 'beof' }, '2027-01-10', 37, 60), 0);
  assert.equal(amount({ utilityId: 'bronderslev-forsyning' }, '2026-12-10', 25, 60), 0); // only a fee
  assert.equal(amount({ utilityId: 'halsnaes-forsyning' }, '2026-12-10', 51, 57), -0.0066);
  assert.equal(amount({ utilityId: 'bronderslev-forsyning' }, '2027-01-10', 35, 60), null); // no tariff, no guess
});

test('the manual fields replace the tariff', () => {
  const config = { utilityId: 'struer-energi', bonusTemp: 20, penaltyTemp: 25, motivationPctPerK: 5, priceDkkPerKwh: 0.9 };
  const rate = rateFor(config, '2026-12-10');
  assert.equal(rate.price, 0.9);
  assert.equal(motivationFor(rate, 27, 60), -0.1);
  // empty fields are stored as 0 and mean "use the tariff"
  assert.equal(rateFor({ ...config, priceDkkPerKwh: 0 }, '2026-12-10').price, 0.725);
  // and a manual price also works where the app knows no tariff
  assert.equal(rateFor({ utilityId: '', priceDkkPerKwh: 0.9 }, '2026-12-10').price, 0.9);
});

test('history days have their own cost, null without a tariff', () => {
  const priced = pricedHistory(
    [
      { date: '2025-12-31', kwh: 10 },
      { date: '2026-12-31', kwh: 10 },
      { date: '2027-01-01', kwh: 10, ret: 28, fwd: 60 },
    ],
    { utilityId: 'kredslob' },
  );
  assert.deepEqual(priced.map((point) => point.cost), [null, 6.68, 6.96]);
});

test('a sync after the tariff ended has kWh but no prices', async (t) => {
  at(t, '2027-01-10');
  stubKmd(t, { day: day(60, 30) });
  const { heat, economy, annual } = await runSync({ token: 'x', config: { utilityId: 'struer-energi' } });
  assert.equal(heat.kwhMonth, 8 * 60);
  assert.equal(economy.noValidTariff, true);
  for (const key of ['priceDkkPerKwh', 'effectivePriceDkkPerKwh', 'costDay', 'costMonth', 'costYear']) {
    assert.equal(economy[key], null, key);
  }
  assert.equal(annual.costYearConsumption, null);
});

test('unknown fixed fees are not counted as 0', async (t) => {
  at(t, '2026-12-23');
  stubKmd(t, { day: day(60, 34) });
  const estimate = async (utilityId) => (await runSync({ token: 'x', config: { utilityId, areaM2: 100 } })).annual;
  // Real tariffs publish their fixed fees, so unknown fees are simulated here.
  const util = UTILITIES.find((u) => u.id === 'kredslob');
  const saved = util.tariffs.map((x) => [x.fixedFeeDkkPerYear, x.fixedFeeDkkPerM2Year]);
  for (const x of util.tariffs) {
    x.fixedFeeDkkPerYear = null;
    x.fixedFeeDkkPerM2Year = null;
  }
  t.after(() => util.tariffs.forEach((x, i) => {
    [x.fixedFeeDkkPerYear, x.fixedFeeDkkPerM2Year] = saved[i];
  }));
  const unknown = await estimate('kredslob');
  assert.ok(unknown.costYearConsumption > 0);
  assert.deepEqual([unknown.fixedFeeYear, unknown.costYearTotal, unknown.costYearEstimate], [null, null, null]);
  const known = await estimate('struer-energi');
  assert.equal(known.fixedFeeYear, 2000);
  assert.equal(known.costYearEstimate, 8500 * 0.725 + 2000);
});

test('the year uses each day\'s own bonus, not the latest day\'s', async (t) => {
  at(t, '2026-12-23');
  // Neutral all year, except a fee of 5 °C since 12 December.
  stubKmd(t, { day: (date) => ({ kwh: 10, ret: date < '2026-12-12' ? 34 : 40, fwd: 60 }) });
  const from = new Date('2026-01-01T00:00:00Z');
  const { economy, annual, heat } = await runSync({ token: 'x', config: { utilityId: 'struer-energi' }, historyFrom: from });
  assert.equal(economy.motivationDkkPerKwh, -0.05);
  assert.equal(economy.costYear, Math.round((heat.kwhYear * 0.725 + 10 * 10 * 0.05) * 100) / 100);
  assert.equal(annual.costYearConsumption, economy.costYear);
});

test('day, month and year are the sum of the same days in the history', async (t) => {
  at(t, '2026-12-23');
  // Kalundborg has both a bonus, a fee and a m³ price: 45 °C, 0.00375 DKK/kWh/°C, 0.625 DKK/m³.
  const temperature = { '2026-12-19': 35, '2026-12-20': 55, '2026-12-21': 35 };
  let latest = 35;
  stubKmd(t, {
    units: ['kWh', 'm³'],
    day: (date) => ({
      kwh: 40 + Number(date.slice(8)),
      m3: 2,
      ret: date === '2026-12-21' ? latest : temperature[date] || (date < '2026-06-01' ? 50 : 45),
      fwd: 70,
    }),
  });
  const config = { utilityId: 'kalundborg-forsyning' };
  const historyFrom = new Date('2025-11-01T00:00:00Z');
  const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.02, `${actual} != ${expected}`);
  const compare = async () => {
    const { economy, annual, history } = await runSync({ token: 'x', config, historyFrom });
    const priced = pricedHistory(history, config);
    const sum = (prefix) => priced.filter((pt) => pt.date.startsWith(prefix)).reduce((total, pt) => total + pt.cost, 0);
    near(economy.costDay, sum('2026-12-21'));
    near(economy.costMonth, sum('2026-12'));
    near(economy.costYear, sum('2026'));
    assert.equal(economy.costYear, annual.costYearConsumption);
    return { costDay: economy.costDay, cost: (date) => sum(date) };
  };

  const bonus = await compare();
  near(bonus.costDay, 61 * (0.80625 - 0.0375) + 2 * 0.625);
  near(bonus.cost('2026-12-20'), 60 * (0.80625 + 0.0375) + 2 * 0.625);
  latest = 55;
  near((await compare()).costDay, 61 * (0.80625 + 0.0375) + 2 * 0.625);
  latest = null; // no temperature yet: neutral, as in the history
  near((await compare()).costDay, 61 * 0.80625 + 2 * 0.625);
});

test('the monthly limit uses the cost with bonus or fee', async (t) => {
  at(t, '2026-12-23');
  let ret = 40; // a fee of 5 °C at Struer
  stubKmd(t, { day: () => ({ kwh: 50, ret, fwd: 60 }) });
  const crossed = async () => {
    const { economy } = await runSync({ token: 'x', config: { utilityId: 'struer-energi' }, historyFrom: new Date('2026-12-01T00:00:00Z') });
    const { app, fired } = await createApp({ config: { utilityId: 'struer-energi', monthCostThreshold: 780 } });
    t.after(() => app.onUninit());
    await app._evaluateMonthCost({ economy });
    return fired.filter(({ id }) => id === 'month_cost_threshold').map(({ tokens }) => tokens.cost);
  };
  // 21 days of 50 kWh are 761.25 DKK without bonus or fee
  assert.deepEqual(await crossed(), [813.75]);
  ret = 28;
  assert.deepEqual(await crossed(), []);
});
