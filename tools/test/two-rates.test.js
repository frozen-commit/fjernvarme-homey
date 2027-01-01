'use strict';

// Tariffs with one rate for the bonus and another for the fee, and FD Hvidovre,
// whose band is a cooling. Every reading here is invented.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const api = require('../../api');
const { UTILITIES, byId } = require('../../lib/utilities');
const { rateFor, expectedReturn, degreesOutside, motivationFor, priceDay } = require('../../lib/tariffs');
const { buildSnapshot } = require('../../lib/snapshot');

const HVIDOVRE = { utilityId: 'fd-hvidovre' };
const round4 = (value) => Math.round(value * 1e4) / 1e4;
const amount = (config, date, ret, fwd, exp) => motivationFor(rateFor(config, date), ret, fwd, exp);

/** A utility that only exists in one test. */
function addUtility(t, tariff) {
  const utility = {
    id: 'test-utility',
    tariffs: [{ validFrom: '2026-01-01', validTo: '2026-12-31', priceDkkPerKwh: 1, bonusTemp: 30, penaltyTemp: 40, ...tariff }],
  };
  UTILITIES.push(utility);
  t.after(() => UTILITIES.splice(UTILITIES.indexOf(utility), 1));
  return { utilityId: utility.id };
}

test('two rates: the bonus rate below the band, the fee rate above it, each with its own maximum', (t) => {
  const config = addUtility(t, {
    motivationBonusPctPerK: 0.5,
    motivationPenaltyPctPerK: 2,
    motivationBonusMaxPct: 3,
    motivationPenaltyMaxPct: 10,
  });
  const on = (ret) => amount(config, '2026-12-10', ret, 70);
  assert.equal(on(35), 0);
  assert.equal(on(28), 0.01);
  assert.equal(on(42), -0.04);
  assert.equal(on(20), 0.03); // 10 °C would be 5 %
  assert.equal(on(50), -0.1); // 10 °C would be 20 %
  // the percentages follow the user's own price, and the user's own rate replaces both
  assert.equal(amount({ ...config, priceDkkPerKwh: 2 }, '2026-12-10', 28, 70), 0.02);
  assert.equal(amount({ ...config, motivationPctPerK: 5 }, '2026-12-10', 20, 70), 0.5);
  assert.equal(amount({ ...config, motivationPctPerK: 5 }, '2026-12-10', 50, 70), -0.5);
});

test('two rates: a maximum on one side only', (t) => {
  const config = addUtility(t, {
    motivationBonusPctPerK: 1,
    motivationPenaltyPctPerK: 2,
    motivationBonusMaxPct: 5,
    motivationPenaltyMaxPct: null,
  });
  assert.equal(amount(config, '2026-12-10', 10, 70), 0.05);
  assert.equal(amount(config, '2026-12-10', 80, 70), -0.8);
});

test('two rates in DKK, and the utilities that have them', () => {
  const roskilde = { utilityId: 'fors-roskilde' }; // expected 40 °C at 70 °C flow
  assert.equal(amount(roskilde, '2026-12-10', 30, 70), 0.0264);
  assert.equal(amount(roskilde, '2026-12-10', 50, 70), -0.0529);
  const trustrup = { utilityId: 'trustrup-lyngby-varmevaerk' }; // neutral 30-35 °C
  assert.equal(amount(trustrup, '2027-01-10', 32, 70), 0);
  assert.equal(amount(trustrup, '2027-01-10', 28, 70), 0.0122);
  assert.equal(amount(trustrup, '2027-01-10', 37, 70), -0.0244);
  assert.equal(amount(trustrup, '2027-01-10', 60, 75), -0.1525); // at most 25 %
});

test('two rates without a band in the tariff give no amount until the user enters the limits', () => {
  for (const utilityId of ['sonderborg-varme', 'ans-kraftvarmevaerk', 'hvide-sande-fjernvarme', 'skive-fjernvarme']) {
    assert.equal(amount({ utilityId }, '2026-12-10', 50, 70, 35), null, utilityId);
  }
  const config = { utilityId: 'sonderborg-varme', bonusTemp: 30, penaltyTemp: 35 };
  assert.equal(amount(config, '2026-12-10', 20, 70), 0.058);
  assert.equal(amount(config, '2026-12-10', 45, 70), -0.029);
});

test('FD Hvidovre: the band is a cooling of 25-35 °C', () => {
  const cooled = (date, cooling, fwd = 70) => amount(HVIDOVRE, date, fwd - cooling, fwd, 28);
  for (const [date, price] of [['2026-12-10', 0.47787], ['2027-01-10', 0.53502]]) {
    for (const fwd of [60, 70, 85]) {
      assert.equal(cooled(date, 33, fwd), 0);
      assert.equal(cooled(date, 25, fwd), 0);
      assert.equal(cooled(date, 35, fwd), 0);
      assert.equal(cooled(date, 36, fwd), round4(price * 0.005));
      assert.equal(cooled(date, 22, fwd), -round4(price * 0.03));
    }
    assert.equal(amount(HVIDOVRE, date, 40, 70, 28), 0);
  }
});

test('FD Hvidovre: at most 10 % in 2026, no maximum in 2027', () => {
  const cooled = (date, cooling) => amount(HVIDOVRE, date, 85 - cooling, 85, 28);
  assert.equal(cooled('2026-12-10', 60), round4(0.47787 * 0.1)); // 25 °C would be 12.5 %
  assert.equal(cooled('2026-12-10', 10), -round4(0.47787 * 0.1)); // 15 °C would be 15 %
  assert.equal(cooled('2027-01-10', 60), round4(0.53502 * 0.125));
  assert.equal(cooled('2027-01-10', 10), -round4(0.53502 * 0.15));
});

test("FD Hvidovre: the utility's own expected return temperature is not used", () => {
  const rate = rateFor(HVIDOVRE, '2027-01-10');
  assert.equal(expectedReturn(rate, 70, 28), 40);
  assert.equal(expectedReturn(rate, 64, 28), 34);
  assert.equal(degreesOutside(rate, 46, 70, 28), -1);
  // without a flow temperature the cooling is unknown, so there is no bonus or fee
  assert.equal(expectedReturn(rate, null, 28), null);
  assert.equal(motivationFor(rate, 50, null, 28), null);
  // the user's own limits are return temperatures and still win
  assert.equal(amount({ ...HVIDOVRE, bonusTemp: 30, penaltyTemp: 40 }, '2027-01-10', 42, 70, 28), -0.0107);
});

test('FD Hvidovre: the snapshot shows 40 °C expected at 70 °C flow, and the fee is in the cost', () => {
  const snapshot = buildSnapshot({
    config: HVIDOVRE,
    now: new Date('2027-01-10T10:00:00Z'),
    daily: [{ date: '2027-01-08', value: 50, complete: true }],
    monthly: [],
    history: [{ date: '2027-01-08', kwh: 50, complete: true, ret: 48, fwd: 70, exp: 28 }],
    historyFetched: true,
    temps: { returnTemp: 48, forwardTemp: 70, cooling: 22, measuredExpected: 28 },
    source: 'eforsyning',
  });
  assert.equal(snapshot.temps.expectedReturnTemp, 40);
  assert.equal(snapshot.economy.motivationDkkPerKwh, -0.0161);
  assert.equal(snapshot.economy.costDay, Math.round(50 * (0.53502 + 0.0161) * 100) / 100);
});

test('FD Hvidovre: listed as not tested yet, with both rates for the settings view', async (t) => {
  assert.equal(UTILITIES.filter((u) => u.id === 'fd-hvidovre').length, 1);
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-10T10:00:00Z') });
  const { utilities } = await api.utilities({ homey: { app: { config: {} } } });
  const u = utilities.find(({ id }) => id === 'fd-hvidovre');
  assert.deepEqual(
    [u.backend, u.supported, u.confirmed, u.coolingBand, u.bonusPctPerK, u.bonusMaxPct, u.feePctPerK, u.feeMaxPct],
    ['eforsyning', true, false, true, 0.5, 10, 1, 10],
  );
  assert.equal(byId('fd-hvidovre').tariffs[1].motivationBonusMaxPct, null);
});

/** Run the settings view's own showUtilityHint() for one utility; texts come back as their keys. */
async function settingsHint(id) {
  const html = fs.readFileSync(path.join(__dirname, '../../settings/index.html'), 'utf8');
  const [source] = html.match(/function showUtilityHint\(\) \{[\s\S]*?\n {8}\}/);
  const { utilities } = await api.utilities({ homey: { app: { config: {} } } });
  const fields = { utilitySelect: { value: id } };
  const $ = (name) => (fields[name] ??= {});
  new Function('$', 'utilityList', 't', 'fmtNum', 'lang', `${source}; showUtilityHint();`)($, utilities, (key) => key, String, 'da');
  return { low: fields.bonusTemp.placeholder, high: fields.penaltyTemp.placeholder, hint: fields.tariffHint.textContent.split(' · ') };
}

test('settings: a cooling band shows no fixed limits, and missing limits are pointed out', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-10T10:00:00Z') });
  const hvidovre = await settingsHint('fd-hvidovre');
  assert.deepEqual([hvidovre.low, hvidovre.high], ['', '']);
  assert.deepEqual(hvidovre.hint, ['price.tariff', 'price.followsFlow', 'price.bonusPctMax', 'price.feePctMax']);
  for (const id of ['ans-kraftvarmevaerk', 'skive-fjernvarme', 'sonderborg-varme', 'hvide-sande-fjernvarme']) {
    const { hint } = await settingsHint(id);
    assert.ok(hint.some((key) => key.startsWith('price.bonusPct')) && hint.some((key) => key.startsWith('price.feePct')), id);
    assert.equal(hint.at(-1), 'price.noLimits', id);
  }
  const roskilde = await settingsHint('fors-roskilde');
  assert.deepEqual(roskilde.hint, ['price.tariff', 'price.followsFlow', 'price.bonusOre', 'price.feeOre']);
  const kredslob = await settingsHint('kredslob');
  assert.deepEqual([kredslob.low, kredslob.high, kredslob.hint], ['30', '40', ['price.tariff', 'price.band']]);
});

// ---------------------------------------------------------------- one rate

/** The calculation as it was before two rates existed, as a reference for the other tariffs. */
function oneRate(tariff, { ret, fwd, exp }) {
  const number = (value) => (value == null ? null : Number(value));
  const limit = (value) => (value > 0 ? value : null);
  const price = number(tariff.priceDkkPerKwh);
  const percent = (value) => (price == null || value == null ? null : (price * value) / 100);
  const perK = number(tariff.motivationDkkPerKwhPerK) ?? percent(tariff.motivationPctPerK);
  let low = limit(tariff.bonusTemp);
  let high = limit(tariff.penaltyTemp);
  const curve = tariff.neutralCurve;
  if (curve && (exp != null || fwd != null)) {
    let center = exp;
    if (center == null) {
      const next = curve.findIndex(([flow]) => fwd <= flow);
      if (next === 0) center = curve[0][1];
      else if (next < 0) center = curve[curve.length - 1][1];
      else {
        const [[x0, y0], [x1, y1]] = [curve[next - 1], curve[next]];
        center = y0 + ((y1 - y0) * (fwd - x0)) / (x1 - x0);
      }
    }
    const half = low != null && high != null ? (high - low) / 2 : 0;
    [low, high] = [low == null && high != null ? null : center - half, high == null && low != null ? null : center + half];
  }
  if (!perK || ret == null || (low == null && high == null)) return null;
  const round1 = (value) => Math.round(value * 10) / 10;
  const degrees = low != null && ret < low ? round1(low - ret) : high != null && ret > high ? round1(high - ret) : 0;
  const max = percent(tariff.motivationMaxPct) ?? Infinity;
  return round4(Math.max(-max, Math.min(max, degrees * perK)));
}

test('every tariff with one rate gives exactly the same figures as before', () => {
  let compared = 0;
  for (const utility of UTILITIES) {
    for (const tariff of utility.tariffs) {
      if (tariff.motivationBonusPctPerK != null || tariff.motivationBonusDkkPerKwhPerK != null) continue;
      // A tariff that ignores the utility's measured expected return is a new rule, not the old one.
      if (tariff.ignoreMeasuredExpected === true) continue;
      for (const ret of [null, 18, 29.7, 33, 36.4, 41, 52.3, 80]) {
        for (const fwd of [null, 48, 61.5, 70, 95]) {
          for (const exp of [null, 28, 39]) {
            const day = { date: tariff.validFrom, kwh: 50, ret, fwd, exp };
            const expected = tariff.priceDkkPerKwh == null ? null : oneRate(tariff, day);
            const label = `${utility.id} ${JSON.stringify(day)}`;
            const priced = priceDay({ utilityId: utility.id }, day);
            assert.equal(priced.motivation, expected, label);
            if (expected != null) assert.equal(priced.energyCost, 50 * Math.max(tariff.priceDkkPerKwh - expected, 0), label);
            compared += 1;
          }
        }
      }
    }
  }
  assert.ok(compared > 10000, String(compared));
});
