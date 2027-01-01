'use strict';

/**
 * Prices and cooling incentive, day by day.
 *
 * A tariff only counts inside its own period (validFrom..validTo, both
 * included). Outside every known period the price is null, never the nearest
 * tariff: a missing figure is visible, a wrong one is not.
 */

const { byId } = require('./utilities');

const round = (value, decimals) => {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
};

/** A number, or null. Number(null) and Number('') are 0, which is never what we want here. */
function toNumber(value) {
  if (value == null || value === '' || typeof value === 'boolean') return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

/** A positive setting, or null when the field is empty (stored as 0). */
function setting(value) {
  const num = toNumber(value);
  return num != null && num > 0 ? num : null;
}

/** Danish calendar date (yyyy-mm-dd). Homey's own clock runs in UTC. */
function danishDate(value = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Copenhagen',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
      .formatToParts(value)
      .map((part) => [part.type, part.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

/** The utility's tariff on a date, or null when none is known for it. */
function tariffFor(utility, date) {
  const list = (utility && utility.tariffs) || [];
  return list.find((t) => t.validFrom <= date && (!t.validTo || date <= t.validTo)) || null;
}

/**
 * The rate for one day: the tariff with the user's own settings on top.
 * `low`/`high` is the band without bonus or fee; `low` is null when the tariff
 * only has a fee (published as "bonus below 0 °C").
 */
function rateFor(config, date) {
  const tariff = tariffFor(byId(config && config.utilityId), date);
  const t = tariff || {};
  const manualLow = setting(config && config.bonusTemp);
  const manualHigh = setting(config && config.penaltyTemp);
  const manualPerK = setting(config && config.motivationPctPerK); // entered as øre per °C
  const price = setting(config && config.priceDkkPerKwh) ?? toNumber(t.priceDkkPerKwh);
  // An incentive in percent follows the price, also one the user entered.
  const percent = (value) => (price == null || toNumber(value) == null ? null : (price * toNumber(value)) / 100);
  const tariffPerK = toNumber(t.motivationDkkPerKwhPerK) ?? percent(t.motivationPctPerK);
  // A tariff with different rates for bonus and fee; the user's own rate replaces both.
  const side = (perKwh, pct) => (manualPerK != null ? null : toNumber(perKwh) ?? percent(pct));
  return {
    tariff,
    price,
    // DKK per m³ of circulating water, or null when the utility does not charge it.
    pricePerM3: setting(config && config.priceDkkPerM3) ?? setting(t.priceDkkPerM3),
    perK: manualPerK != null ? manualPerK / 100 : tariffPerK,
    // The most the bonus or fee can be, in DKK per kWh. It belongs to the tariff's own rate.
    maxMotivation: manualPerK != null ? null : percent(t.motivationMaxPct),
    // Only on a tariff with two rates, each with its own maximum. Null = use the two above.
    bonusPerK: side(t.motivationBonusDkkPerKwhPerK, t.motivationBonusPctPerK),
    feePerK: side(t.motivationPenaltyDkkPerKwhPerK, t.motivationPenaltyPctPerK),
    maxBonus: side(null, t.motivationBonusMaxPct),
    maxFee: side(null, t.motivationPenaltyMaxPct),
    low: manualLow != null ? manualLow : setting(t.bonusTemp),
    high: manualHigh != null ? manualHigh : setting(t.penaltyTemp),
    // The user's own limits are fixed temperatures, so they switch the curve off.
    curve: manualLow == null && manualHigh == null && Array.isArray(t.neutralCurve) ? t.neutralCurve : null,
    // The band is set by the cooling, so the utility's own expected return does not apply.
    ignoreMeasured: t.ignoreMeasuredExpected === true,
  };
}

/** Linear interpolation on [[flow, return], ...], clamped at both ends. */
function interpolate(curve, flow) {
  const points = [...curve].sort((a, b) => a[0] - b[0]);
  if (flow <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i += 1) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    if (flow <= x1) return y0 + ((y1 - y0) * (flow - x0)) / (x1 - x0);
  }
  return points[points.length - 1][1];
}

/**
 * The band for a day's flow temperature. With a curve the whole band moves along it.
 * `measured` is the expected return temperature the utility sent for that day
 * (E|Forsyning); it replaces the value read from the curve, unless the tariff says
 * not to. Such a tariff has no band at all on a day without a flow temperature.
 */
function neutralBand(rate, forwardTemp, measured) {
  const { low, high, curve } = rate;
  const flow = toNumber(forwardTemp);
  const known = rate.ignoreMeasured ? null : toNumber(measured);
  if (rate.ignoreMeasured && curve && flow == null) return { low: null, high: null };
  if (curve && curve.length >= 2 && (known != null || flow != null)) {
    const center = known != null ? known : interpolate(curve, flow);
    const half = low != null && high != null ? (high - low) / 2 : 0;
    // A tariff with only one limit keeps only that one along the curve.
    return {
      low: low == null && high != null ? null : center - half,
      high: high == null && low != null ? null : center + half,
    };
  }
  return { low, high };
}

/** The return temperature shown as "expected": the middle of the band, or its only limit. */
function expectedReturn(rate, forwardTemp, measured) {
  const { low, high } = neutralBand(rate, forwardTemp, measured);
  if (low != null && high != null) return round((low + high) / 2, 1);
  const only = high != null ? high : low;
  if (only != null) return round(only, 1);
  const known = rate.ignoreMeasured ? null : toNumber(measured);
  return known == null ? null : round(known, 1);
}

/** Degrees that count: positive below the band (bonus), negative above it (fee), 0 inside. */
function degreesOutside(rate, returnTemp, forwardTemp, measured) {
  const ret = toNumber(returnTemp);
  const { low, high } = neutralBand(rate, forwardTemp, measured);
  if (ret == null || (low == null && high == null)) return null;
  if (low != null && ret < low) return round(low - ret, 1);
  if (high != null && ret > high) return round(high - ret, 1);
  return 0;
}

/** DKK per kWh off (positive) or on (negative) the price for a day, or null when unknown. */
function motivationFor(rate, returnTemp, forwardTemp, measured) {
  const bonusPerK = rate.bonusPerK ?? rate.perK;
  const feePerK = rate.feePerK ?? rate.perK;
  if (!bonusPerK && !feePerK) return null;
  const degrees = degreesOutside(rate, returnTemp, forwardTemp, measured);
  if (degrees == null) return null;
  const perK = degrees > 0 ? bonusPerK : feePerK;
  const max = (degrees > 0 ? rate.maxBonus : rate.maxFee) ?? rate.maxMotivation ?? Infinity;
  return round(Math.max(-max, Math.min(max, degrees * perK)), 4);
}

/**
 * Cost of one history day. `energy` is kWh times the price, `energyCost` is the
 * same with that day's own bonus or fee, and `volume` is m³ times the m³ price.
 * `cost` is `energyCost` plus `volume`, and every total is made of it. A day
 * without a temperature counts as neutral.
 * A missing price or m³ figure gives null, and `missing` says which one it was.
 */
function priceDay(config, point) {
  const rate = rateFor(config, point.date);
  if (rate.price == null) {
    return { energy: null, energyCost: null, volume: null, volumePrice: 0, cost: null, motivation: null, missing: 'tariff' };
  }
  const motivation = motivationFor(rate, point.ret, point.fwd, point.exp);
  const energy = point.kwh * rate.price;
  const energyCost = point.kwh * Math.max(rate.price - (motivation || 0), 0);
  const m3 = toNumber(point.m3);
  const volume = rate.pricePerM3 == null ? 0 : m3 == null ? null : m3 * rate.pricePerM3;
  return {
    energy,
    energyCost,
    volume,
    volumePrice: rate.pricePerM3 || 0,
    cost: volume == null ? null : energyCost + volume,
    motivation,
    missing: volume == null ? 'volume' : null,
  };
}

/** History for the charts, with the cost of each day (null = see `missing`). */
function pricedHistory(history, config) {
  return (Array.isArray(history) ? history : []).map((point) => {
    const { cost, missing } = priceDay(config, point);
    return { ...point, cost: cost == null ? null : round(cost, 4), missing };
  });
}

module.exports = {
  toNumber,
  danishDate,
  tariffFor,
  rateFor,
  expectedReturn,
  degreesOutside,
  motivationFor,
  priceDay,
  pricedHistory,
};
