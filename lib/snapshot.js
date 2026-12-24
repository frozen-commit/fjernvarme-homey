'use strict';

/**
 * Turns normalised readings into the snapshot the device, the widgets and the
 * settings view use. Shared by every backend (lib/sync.js for KMD,
 * lib/eforsyning-sync.js for E|Forsyning), so figures and prices are calculated
 * in one place.
 */

const { danishDate, rateFor, expectedReturn, motivationFor, priceDay } = require('./tariffs');

/** Round to a number of decimals, passing null/NaN through. */
function roundValue(value, decimals) {
  const num = Number(value);
  if (value == null || !Number.isFinite(num)) return null;
  const factor = 10 ** decimals;
  return Math.round(num * factor) / factor;
}

function sumPoints(points, factor, prefix) {
  return points
    .filter((point) => point.value > 0 && point.date.startsWith(prefix))
    .reduce((sum, point) => sum + point.value * factor, 0);
}

/** The newest day that is marked as complete and has a number for. */
function latestComplete(points) {
  return points
    .filter((point) => point.complete && point.value != null)
    .reduce((best, point) => (!best || point.date > best.date ? point : best), null);
}

/**
 * What a month's m³ cost, at the average m³ price of its days. `scale` is how
 * much more kWh the month has than its days; without a monthly m³ total the
 * volume behind those extra kWh is unknown.
 */
function monthVolumeCost(days, monthM3, scale) {
  if (days.every((day) => !day.volumePrice)) return 0;
  const cost = totalCost(days, 'volume');
  if (cost != null && scale < 1.01) return cost;
  if (monthM3 == null) return null;
  const kwh = days.reduce((sum, day) => sum + day.kwh, 0);
  return monthM3 * (days.reduce((sum, day) => sum + day.kwh * day.volumePrice, 0) / kwh);
}

/** Total of some priced days, or null when one of them has no figure. */
function totalCost(days, key) {
  return days.some((day) => day[key] == null) ? null : days.reduce((sum, day) => sum + day[key], 0);
}

/**
 * `temps.measuredExpected` is the return temperature the utility itself expects.
 * `daily`, `monthly` and `circMonthly` are lists of { date, value, complete }.
 * `heatFactor` converts the energy values to kWh; `circMonthly` is in m³.
 * `history` is the stored daily history including the days just read.
 */
function buildSnapshot({
  config,
  now,
  daily,
  monthly,
  heatFactor = 1,
  energyUnit = 'kWh',
  history: historyPoints,
  historyFetched,
  circulation = null,
  circMonthly = [],
  water = null,
  temps,
  balance = null,
  source,
  log = () => {},
}) {
  const iso = (d) => d.toISOString().slice(0, 10);
  const monthPrefix = iso(now).slice(0, 7);
  const yearPrefix = String(now.getUTCFullYear());

  const lastComplete = latestComplete(daily);
  const kwhLastDay = lastComplete ? lastComplete.value * heatFactor : null;
  const kwhMonth = sumPoints(daily, heatFactor, monthPrefix);
  const kwhYear = sumPoints(daily, heatFactor, yearPrefix);
  // Nothing measured is not the same as 0 kWh.
  const hasDaily = daily.some((point) => point.value != null);
  const hasYear = hasDaily || monthly.some((point) => point.value != null);
  const kwhMonthFromMonthly = sumPoints(monthly, heatFactor, monthPrefix);
  // KMD only returns real numbers from the month the account started reporting;
  // earlier months are 0 (and marked complete), so state the first month with data.
  const monthsWithData = monthly
    .filter((pt) => pt.value > 0)
    .map((pt) => pt.date.slice(0, 7))
    .sort();
  const dataSince = monthsWithData.length ? monthsWithData[0] : null;
  if (dataSince) log(`data fra ${dataSince}`);
  // KMD's daily series is partial for older months, so the year total is built
  // from the monthly series for completed months plus the current month's days.
  const completedMonthsKwh = sumPoints(monthly, heatFactor, yearPrefix) - kwhMonthFromMonthly;
  const kwhYearMonthly = completedMonthsKwh + kwhMonth;
  const kwhYearBest = kwhYearMonthly > kwhYear ? kwhYearMonthly : kwhYear;
  log(
    `year: daily=${kwhYear.toFixed(0)} monthly+daily=${kwhYearMonthly.toFixed(0)} -> ${kwhYearBest.toFixed(0)} kWh`,
  );

  // --- Economy ---------------------------------------------------------------
  // Every day is priced with the tariff that applied on it (lib/tariffs.js).
  // Without a valid tariff the figure is null, not a guess.
  const rate = rateFor(config, danishDate(now));
  const tariff = rate.tariff;
  const pricePerKwh = rate.price;
  const { measuredExpected, ...shownTemps } = temps;
  shownTemps.expectedReturnTemp = expectedReturn(rate, temps.forwardTemp, measuredExpected);
  const motivation = motivationFor(rate, temps.returnTemp, temps.forwardTemp, measuredExpected);
  if (pricePerKwh == null) log('ingen gyldig takst i dag');

  const historyByDate = new Map(historyPoints.map((pt) => [pt.date, pt]));
  const pricedDays = (prefix) =>
    daily
      .filter((pt) => pt.value > 0 && pt.date.startsWith(prefix))
      .map((pt) => {
        const { ret, fwd, exp, m3 } = historyByDate.get(pt.date) || {};
        const kwh = pt.value * heatFactor;
        return { kwh, ...priceDay(config, { date: pt.date, kwh, ret, fwd, exp, m3 }) };
      });

  // Months where the daily series is partial: spread the monthly total over the
  // days we have, so kWh and DKK for the year describe the same consumption.
  const yearMonths = [];
  for (let month = 0; month <= now.getUTCMonth(); month += 1) {
    const prefix = `${yearPrefix}-${String(month + 1).padStart(2, '0')}`;
    const days = pricedDays(prefix);
    const dayKwh = days.reduce((sum, day) => sum + day.kwh, 0);
    const useMonthly = kwhYearMonthly > kwhYear && prefix !== monthPrefix;
    const kwh = useMonthly ? sumPoints(monthly, heatFactor, prefix) : dayKwh;
    if (!(kwh > 0)) continue;
    // KMD's own m³ total for a completed month covers days the daily series lacks.
    const monthM3 = prefix !== monthPrefix ? sumPoints(circMonthly, 1, prefix) || null : null;
    if (dayKwh > 0) {
      const scale = kwh / dayKwh;
      const energy = totalCost(days, 'energy');
      const energyCost = totalCost(days, 'energyCost');
      const volume = monthVolumeCost(days, monthM3, scale);
      yearMonths.push({
        base: energy == null || volume == null ? null : energy * scale + volume,
        cost: energy == null || volume == null ? null : energyCost * scale + volume,
        missing: energy == null ? 'tariff' : volume == null ? 'volume' : null,
      });
    } else {
      yearMonths.push(priceDay(config, { date: `${prefix}-01`, kwh, m3: monthM3 }));
    }
  }
  const costYearBase = hasYear ? totalCost(yearMonths, 'base') : null;
  const costYearWithBonus = hasYear ? totalCost(yearMonths, 'cost') : null;
  const costMonth = hasDaily ? totalCost(pricedDays(monthPrefix), 'base') : null;
  const lastDay = lastComplete
    ? priceDay(config, { date: lastComplete.date, kwh: kwhLastDay, m3: (historyByDate.get(lastComplete.date) || {}).m3 })
    : null;
  const costDay = lastDay ? lastDay.base : null;

  // ---- What the year is expected to cost -----------------------------------
  // The full-year estimate comes from the floor area, because extrapolating
  // October/November (peak season) to a whole year over-estimates by a factor of
  // two or more. Its price uses the average bonus of the last year's days.
  const AREA_KWH_PER_M2_YEAR = 85; // typical Danish detached-house heating norm
  const areaM2 = Number(config.areaM2) > 0 ? Number(config.areaM2) : 0;
  // Unknown fees are not 0, so then there is no fixed fee and no total either.
  const feesKnown = tariff && (tariff.fixedFeeDkkPerYear != null || tariff.fixedFeeDkkPerM2Year != null);
  const fixedFeeYear = feesKnown
    ? (Number(tariff.fixedFeeDkkPerYear) || 0) + (Number(tariff.fixedFeeDkkPerM2Year) || 0) * areaM2
    : null;
  const yearAgo = iso(new Date(now.getTime() - 365 * 864e5));
  const measured = historyPoints
    .filter((pt) => pt.date >= yearAgo)
    .map((pt) => ({ kwh: pt.kwh, motivation: priceDay(config, pt).motivation }))
    .filter((pt) => pt.motivation != null);
  const measuredKwh = measured.reduce((sum, pt) => sum + pt.kwh, 0);
  const averageMotivation = measuredKwh > 0
    ? measured.reduce((sum, pt) => sum + pt.kwh * pt.motivation, 0) / measuredKwh
    : 0;
  const unitPrice = pricePerKwh == null ? null : Math.max(pricePerKwh - averageMotivation, 0);
  // The m³ part uses the m³ per kWh measured over the same year. Without any
  // measurement it is left out, and the settings view says so.
  const withVolume = historyPoints.filter((pt) => pt.date >= yearAgo && pt.m3 != null && pt.kwh > 0);
  const volumeKwh = withVolume.reduce((sum, pt) => sum + pt.kwh, 0);
  const m3PerKwh = rate.pricePerM3 != null && volumeKwh > 0
    ? withVolume.reduce((sum, pt) => sum + pt.m3, 0) / volumeKwh
    : null;
  const volumePerKwh = m3PerKwh == null ? 0 : m3PerKwh * rate.pricePerM3;
  const areaKwhEstimate = areaM2 > 0 ? roundValue(areaM2 * AREA_KWH_PER_M2_YEAR, 0) : null;
  const annual = {
    areaM2,
    fixedFeeYear: roundValue(fixedFeeYear, 2),
    unitPriceDkkPerKwh: roundValue(unitPrice, 4),
    // actual so far this year
    kwhYear: hasYear ? roundValue(kwhYearBest, 0) : null,
    costYearConsumption: roundValue(costYearWithBonus, 2),
    // why the cost is missing: 'tariff' = no valid tariff, 'volume' = no m³ figure
    costYearMissing: (yearMonths.find((month) => month.missing) || {}).missing || null,
    costYearTotal: costYearWithBonus == null || fixedFeeYear == null ? null : roundValue(costYearWithBonus + fixedFeeYear, 2),
    // full-year estimate from the floor area, not from the current season
    normKwhPerM2Year: AREA_KWH_PER_M2_YEAR,
    kwhYearEstimate: areaKwhEstimate,
    costYearEstimate:
      areaKwhEstimate == null || unitPrice == null || fixedFeeYear == null
        ? null
        : roundValue(areaKwhEstimate * (unitPrice + volumePerKwh) + fixedFeeYear, 2),
    // null = the utility has no m³ price, or nothing is measured yet
    m3PerKwh: roundValue(m3PerKwh, 4),
  };

  const economy = {
    tariffYear: tariff ? Number(tariff.validFrom.slice(0, 4)) : null,
    noValidTariff: pricePerKwh == null,
    priceDkkPerKwh: pricePerKwh,
    priceDkkPerM3: rate.pricePerM3,
    // The m³ charge of the latest day spread over its kWh. Shown on its own and
    // never part of effectivePriceDkkPerKwh.
    volumeDkkPerKwh:
      lastDay && lastDay.volumePrice > 0 && lastDay.volume != null && kwhLastDay > 0
        ? roundValue(lastDay.volume / kwhLastDay, 4)
        : null,
    motivationDkkPerKwh: motivation,
    // What the household pays per kWh right now: the tariff price minus a cooling
    // bonus (or plus a fee). Positive motivation = money off.
    effectivePriceDkkPerKwh:
      pricePerKwh == null || motivation == null ? null : roundValue(Math.max(pricePerKwh - motivation, 0), 4),
    costDay: roundValue(costDay, 2),
    costMonth: roundValue(costMonth, 2),
    costYear: roundValue(costYearBase, 2),
  };

  const recent = daily
    .slice(-14)
    .filter((pt) => pt.value != null)
    .map((pt) => ({ date: pt.date, kwh: pt.value * heatFactor }));

  return {
    fetchedAt: new Date().toISOString(),
    utility: { plant: config.plant, utility: config.utility },
    energyUnit,
    heat: {
      kwhLastDay,
      kwhMonth: hasDaily ? kwhMonth : null,
      kwhMonthFromMonthly,
      kwhYear: hasYear ? kwhYearBest : null,
      kwhYearDaily: kwhYear,
      meterTotal: null,
      latestDay: lastComplete ? lastComplete.date : null,
      recent,
    },
    circulation,
    water,
    temps: shownTemps,
    dataSince,
    history: historyPoints,
    // false = the history call failed, so the next sync must cover this period too
    historyFetched,
    economy,
    annual,
    balance: balance && typeof balance === 'object' ? { balance: balance.Balance ?? null, due: balance.DueBalance ?? null } : null,
    source,
  };
}

module.exports = { buildSnapshot, roundValue, sumPoints, latestComplete };
