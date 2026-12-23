'use strict';

const { AuthRequiredError } = require('./auth');
const { HttpClient } = require('./http');
const { KmdClient, ZOOM_DAY, ZOOM_MONTH, readSeries } = require('./kmd');
const { mergeDaily, coolingWindow, volumeWindow, withVolumes } = require('./history');
const { danishDate, rateFor, expectedReturn, motivationFor, priceDay } = require('./tariffs');

/**
 * Round to a number of decimals, passing null/NaN through.
 *
 * Declared at module level (function declaration) so it is hoisted: the history
 * block and the tariff curve run before the economy section, and a `const`
 * further down would throw a temporal-dead-zone ReferenceError there.
 */
function roundValue(value, decimals) {
  const num = Number(value);
  if (value == null || !Number.isFinite(num)) return null;
  const factor = 10 ** decimals;
  return Math.round(num * factor) / factor;
}

/** KMD consumption type ids. */
const CONSUMPTION_TYPE_HEATING = 5;
const CONSUMPTION_TYPE_WATER = 6;

const HEAT_WORDS = ['varme', 'fjernvarme', 'heating', 'heat', 'district'];
const WATER_WORDS = ['vand', 'water'];

function unitNames(meter) {
  const names = [];
  for (const unit of meter.Units || meter.units || []) {
    if (!unit || typeof unit !== 'object') continue;
    for (const key of ['Name', 'Description', 'UnitName', 'Symbol', 'UnitCode']) {
      if (unit[key]) names.push(String(unit[key]));
    }
  }
  return names;
}

function normUnits(names) {
  return new Set(
    names.map((n) =>
      String(n)
        .toLowerCase()
        .replace(/³/g, '3')
        .replace(/°/g, '')
        .replace(/\s+/g, ''),
    ),
  );
}

function typeText(meter) {
  const parts = [];
  for (const key of [
    'ConsumptionTypeName',
    'UtilityTypeName',
    'SupplyTypeName',
    'MeterTypeName',
    'ProductType',
    'TypeName',
    'TypeCode',
    'UtilityType',
    'MeterType',
  ]) {
    const val = meter[key];
    if (val != null && typeof val !== 'object') parts.push(String(val));
  }
  return parts.join(' ').toLowerCase();
}

function consumptionTypeId(meter) {
  for (const key of ['ConsumptionType', 'ConsumptionTypeId', 'UtilityTypeId', 'TypeId', 'Type']) {
    const val = meter[key];
    if (val == null || typeof val === 'boolean') continue;
    if (typeof val === 'number') return val;
    if (typeof val === 'string' && /^\d+$/.test(val.trim())) return parseInt(val, 10);
  }
  return null;
}

/** heat | water | electricity | unknown */
function classifyMeter(meter) {
  if (!meter || typeof meter !== 'object') return 'unknown';
  const typeId = consumptionTypeId(meter);
  const text = typeText(meter);
  const units = normUnits(unitNames(meter));
  const hasHeatUnit = [...units].some((u) => u.includes('mwh') || u === 'gj' || u.startsWith('gj'));
  const hasEnergy = hasHeatUnit || [...units].some((u) => u.includes('kwh'));
  const hasVolume = [...units].some((u) => u.includes('m3'));
  const hasTemp = [...units].some((u) => u === 'c' || u.endsWith('c') || u.includes('temp'));

  if (typeId === CONSUMPTION_TYPE_HEATING) return 'heat';
  if (typeId === CONSUMPTION_TYPE_WATER) return 'water';

  if (HEAT_WORDS.some((w) => text.includes(w)) && !WATER_WORDS.some((w) => text.includes(w))) return 'heat';
  if (/\bel\b|electric|elmåler|elmaaler/.test(text)) return 'electricity';
  if (hasHeatUnit || (hasEnergy && (hasVolume || hasTemp))) return 'heat';
  if (hasVolume && !hasEnergy) return 'water';
  return 'unknown';
}

function extractCustomers(profile) {
  if (!profile || typeof profile !== 'object') return [];
  for (const key of ['Customers', 'customers', 'CustomerRelations', 'CustomerRelationships', 'Relations', 'Accounts']) {
    const val = profile[key];
    if (Array.isArray(val) && val.some((x) => x && typeof x === 'object')) {
      return val.filter((x) => x && typeof x === 'object');
    }
  }
  for (const nest of ['Profile', 'Data', 'Result', 'profile', 'data', 'result']) {
    const inner = profile[nest];
    if (inner && typeof inner === 'object') {
      const found = extractCustomers(inner);
      if (found.length) return found;
    }
  }
  return [];
}

function customerIdentity(customer) {
  if (!customer || typeof customer !== 'object') return { id: null, number: null };
  const low = {};
  for (const [k, v] of Object.entries(customer)) low[String(k).toLowerCase()] = v;
  const id = low.customerid || low.customerrelationid || low.accountid || low.id;
  const number = low.customernumber || low.customerno || low.accountnumber || low.agreementnumber || low.debtornumber || low.number;
  return { id: id ? String(id) : null, number: number ? String(number) : null };
}

function meterIds(meter) {
  return {
    installationId: meter.InstallationId || meter.InstallationID || meter.Id,
    measurementPointId: meter.MeasurementPointId || meter.MeasurementPointID || meter.MeteringPointId || meter.Id,
  };
}

function sumPoints(points, factor, prefix) {
  return points
    .filter((point) => point.value > 0 && point.date.startsWith(prefix))
    .reduce((sum, point) => sum + point.value * factor, 0);
}

/** The newest day KMD marks as complete and has a number for. */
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
 * Fetch a snapshot for one utility and normalise it into the shape the Homey
 * device consumes. Never logs tokens or identifiers.
 */
async function runSync({ jar, token, config, login = null, history = null, historyFrom = null, log = () => {} }) {
  const http = new HttpClient({ jar });
  let accessToken = token;
  if (!accessToken) {
    // Imported lazily to avoid a circular dependency with app.js
    const { getAccessToken } = require('./auth');
    accessToken = await getAccessToken({
      jar,
      plant: config.plant,
      utility: config.utility,
      utilityCodeValue: login ? login.utilityCode : null,
      clientId: login ? login.clientId : undefined,
      redirectUri: login ? login.redirectUri : undefined,
      postLogoutUri: login ? login.postLogoutUri : undefined,
      loginType: login ? login.loginType : undefined,
    });
  }

  const client = new KmdClient(http, accessToken);
  const profile = await client.getProfile();
  const customers = extractCustomers(profile);
  log(`KMD profile: ${customers.length} kundeforhold`);

  let meters = [];
  let chosenCustomer = null;
  if (customers.length) {
    for (const customer of customers) {
      const { id, number } = customerIdentity(customer);
      client.setCustomer(id, number);
      let candidate = [];
      try {
        candidate = await client.getActiveMeters();
      } catch (err) {
        log(`meters fejlede for kundeforhold: ${err.message}`);
        continue;
      }
      if (candidate.some((m) => classifyMeter(m) === 'heat')) {
        meters = candidate;
        chosenCustomer = customer;
        break;
      }
      if (!meters.length) meters = candidate;
    }
  } else {
    meters = await client.getActiveMeters();
  }

  const heatMeter = meters.find((m) => classifyMeter(m) === 'heat');
  const waterMeter = meters.find((m) => classifyMeter(m) === 'water');
  if (!heatMeter) {
    throw new Error(`Fandt ingen fjernvarmemåler (${meters.length} målere: ${meters.map(classifyMeter).join(', ')})`);
  }

  const now = new Date();
  // From 1 January, but always at least 35 days: KMD lags a couple of days, so a
  // window starting on 1 January has no complete day in it at New Year.
  const dailyFrom = new Date(Math.min(Date.UTC(now.getUTCFullYear(), 0, 1), now.getTime() - 35 * 864e5));
  const heatIds = meterIds(heatMeter);
  const heatUnit = KmdClient.findEnergyUnit(heatMeter.Units || []) || { Name: 'kWh' };
  const heatFactor = KmdClient.energyFactor(heatUnit);

  const dailyRaw = await client.getConsumptionTimeSeries({
    ...heatIds,
    unit: heatUnit,
    zoomLevel: ZOOM_DAY,
    dateFrom: dailyFrom,
    dateTo: now,
  });
  const daily = readSeries(dailyRaw);
  log(`daily points: ${daily.length} (${heatUnit.Name})`);

  const monthRaw = await client.getConsumptionTimeSeries({
    ...heatIds,
    unit: heatUnit,
    zoomLevel: ZOOM_MONTH,
    dateFrom: new Date(Date.UTC(now.getUTCFullYear() - 1, 0, 1)),
    dateTo: now,
  });
  const monthly = readSeries(monthRaw);
  log(`monthly points: ${monthly.length}`);

  // Daily history for the chart. The first sync backfills everything the account
  // has; later syncs only read the days since the previous fetch.
  let historyPoints = Array.isArray(history) ? history : [];
  let historyFetched = false;
  try {
    let rows = daily;
    if (historyFrom) {
      const from = new Date(historyFrom);
      if (Number.isFinite(from.getTime())) {
        const raw = await client.getConsumptionTimeSeries({
          ...heatIds,
          unit: heatUnit,
          zoomLevel: ZOOM_DAY,
          dateFrom: from,
          dateTo: now,
        });
        // Keep the days from the daily series too: it covers the whole year and
        // closes gaps that lie before this window.
        const fetched = readSeries(raw);
        rows = [...daily, ...fetched];
        historyFetched = true;
        log(`history: ${fetched.length} punkter fra ${from.toISOString().slice(0, 10)}`);
      }
    }
    // Daily return / forward temperatures for the same window, keyed by date.
    const tempsByDate = new Map();
    try {
      const from = coolingWindow({ history: historyPoints, historyFrom, now });
      const cooling = await client.getCoolingInfo({
        measurementPointId: heatIds.measurementPointId,
        meterTypeId: heatMeter.MeterTypeId,
        zoomLevel: ZOOM_DAY,
        dateFrom: from,
        dateTo: now,
      });
      const rowsCooling = Array.isArray(cooling) ? cooling : [];
      for (const row of rowsCooling) {
        const raw = String(row.DateFrom || row.Date || row.Period || '');
        const match = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
        if (!match) continue;
        const date = `${match[1]}-${String(match[2]).padStart(2, '0')}-${String(match[3]).padStart(2, '0')}`;
        const ret = Number(row.DegreesOut);
        const fwd = Number(row.DegreesIn);
        if (!Number.isFinite(ret) || ret < 5 || ret > 95) continue;
        tempsByDate.set(date, {
          ret: roundValue(ret, 1),
          fwd: Number.isFinite(fwd) && fwd >= 20 && fwd <= 130 && fwd > ret ? roundValue(fwd, 1) : null,
        });
      }
      log(`history: ${tempsByDate.size} dage med temperatur`);
    } catch (err) {
      log(`history-temperaturer fejlede: ${err.message}`);
    }

    const fresh = rows
      .map((pt) => {
        return {
          date: pt.date,
          kwh: pt.value == null ? null : roundValue(pt.value * heatFactor, 2),
          complete: pt.complete,
          ...(tempsByDate.get(pt.date) || {}),
        };
      })
      .filter((pt) => pt.kwh > 0);
    historyPoints = mergeDaily(historyPoints, fresh);
    log(`history: ${historyPoints.length} dage i alt`);
  } catch (err) {
    log(`history fejlede: ${err.message}`);
  }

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
  if (dataSince) log(`KMD-data fra ${dataSince} (aeltest: ${monthsWithData[0]})`);
  // KMD's daily series is partial for older months, so the year total is built
  // from the monthly series for completed months plus the current month's days.
  const completedMonthsKwh = sumPoints(monthly, heatFactor, yearPrefix) - kwhMonthFromMonthly;
  const kwhYearMonthly = completedMonthsKwh + kwhMonth;
  const kwhYearBest = kwhYearMonthly > kwhYear ? kwhYearMonthly : kwhYear;
  log(
    `year: daily=${kwhYear.toFixed(0)} monthly+daily=${kwhYearMonthly.toFixed(0)} -> ${kwhYearBest.toFixed(0)} kWh`,
  );

  // The heat meter also reports circulating water (m3) on the same measurement point.
  let circulation = null;
  // Some utilities bill it, so the daily figures are kept with the history too.
  let circMonthly = [];
  const circUnit = KmdClient.findVolumeUnit(heatMeter.Units);
  if (circUnit) {
    try {
      const circRaw = await client.getConsumptionTimeSeries({
        ...heatIds,
        unit: circUnit,
        zoomLevel: ZOOM_DAY,
        dateFrom: volumeWindow({ history: historyPoints, historyFrom, earliest: dailyFrom, now }),
        dateTo: now,
      });
      const circDaily = readSeries(circRaw);
      const volumes = new Map(circDaily.filter((pt) => pt.value != null).map((pt) => [pt.date, roundValue(pt.value, 3)]));
      historyPoints = withVolumes(historyPoints, volumes);
      const circLast = latestComplete(circDaily);
      const circMonth = sumPoints(circDaily, 1, monthPrefix);
      let circYear = sumPoints(circDaily, 1, yearPrefix);
      try {
        const circMonthRaw = await client.getConsumptionTimeSeries({
          ...heatIds,
          unit: circUnit,
          zoomLevel: ZOOM_MONTH,
          dateFrom: new Date(Date.UTC(now.getUTCFullYear() - 1, 0, 1)),
          dateTo: now,
        });
        circMonthly = readSeries(circMonthRaw);
        const circCompleted = sumPoints(circMonthly, 1, yearPrefix) - sumPoints(circMonthly, 1, monthPrefix);
        circYear = Math.max(circYear, circCompleted + circMonth);
      } catch (err) {
        log(`cirkulations-måned fejlede: ${err.message}`);
      }
      circulation = {
        m3LastDay: circLast ? circLast.value : null,
        m3Month: circMonth,
        m3Year: circYear,
        unit: circUnit.Name || 'm3',
      };
      log(`circulation: ${circulation.m3LastDay} ${circulation.unit}`);
    } catch (err) {
      log(`cirkulationsvand fejlede: ${err.message}`);
    }
  }

  // --- Temperatures from /api/cooling/getcoolinginfo -------------------------
  // DegreesOut = return, DegreesIn = supply/forward. Data is sparse and lags a day
  // or two, so we take the newest daily point and fall back to the monthly average.
  const temps = { forwardTemp: null, returnTemp: null, expectedReturnTemp: null, cooling: null };
  try {
    const nowLocal = new Date();
    let monthRows = [];
    try {
      monthRows = await client.getCoolingInfo({
        measurementPointId: heatIds.measurementPointId,
        meterTypeId: heatMeter.MeterTypeId,
        zoomLevel: ZOOM_MONTH,
        dateFrom: new Date(nowLocal.getFullYear(), 0, 1),
        dateTo: nowLocal,
      });
    } catch (err) {
      log(`cooling måned fejlede: ${err.message}`);
    }
    let dayRows = [];
    try {
      dayRows = await client.getCoolingInfo({
        measurementPointId: heatIds.measurementPointId,
        meterTypeId: heatMeter.MeterTypeId,
        zoomLevel: ZOOM_DAY,
        dateFrom: new Date(nowLocal.getTime() - 21 * 864e5),
        dateTo: nowLocal,
      });
    } catch (err) {
      log(`cooling døgn fejlede: ${err.message}`);
    }
    log(`cooling: ${monthRows.length} månedsrækker, ${dayRows.length} døgnrækker`);

    const num = (v) => {
      const n = Number(v);
      return Number.isFinite(n) ? n : null;
    };
    const rowDate = (row) => {
      const raw = String(row.DateFrom || row.Date || row.Period || '');
      const m = raw.match(/^(\d{4})-(\d{1,2})-?(\d{0,2})?/);
      if (!m) return null;
      const month = Number(m[2]);
      const day = m[3] ? Number(m[3]) : null;
      return { year: Number(m[1]), month, day };
    };
    const plausibleReturn = (v) => v != null && v >= 5 && v <= 95;
    const plausibleForward = (v) => v != null && v >= 20 && v <= 130;

    // Sortable yyyymmdd. The year has to be part of it: in January the 21-day
    // window still holds December rows, and 12 > 1 would keep picking those.
    const dateRank = (d) => (d ? d.year * 10000 + d.month * 100 + (d.day || 0) : 0);

    // newest daily point with a plausible return temperature
    let latestDaily = null;
    for (const row of dayRows) {
      const out = num(row.DegreesOut);
      if (!plausibleReturn(out)) continue;
      const d = rowDate(row);
      if (!latestDaily || dateRank(d) > dateRank(latestDaily.d)) {
        latestDaily = { out, in: num(row.DegreesIn), d };
      }
    }

    // monthly row for the current month
    const curMonth = nowLocal.getMonth() + 1;
    let monthAvg = null;
    for (const row of monthRows) {
      const d = rowDate(row);
      if (!d || d.year !== nowLocal.getFullYear() || d.month !== curMonth) continue;
      const out = num(row.DegreesOut);
      if (!plausibleReturn(out)) continue;
      const inflow = num(row.DegreesIn);
      monthAvg = { out, in: plausibleForward(inflow) && inflow > out ? inflow : null };
    }

    const rt = latestDaily ? latestDaily.out : monthAvg ? monthAvg.out : null;
    const ft = latestDaily && latestDaily.in != null && plausibleForward(latestDaily.in) && latestDaily.in > (latestDaily.out || 0)
      ? latestDaily.in
      : monthAvg
        ? monthAvg.in
        : null;
    temps.returnTemp = rt;
    temps.forwardTemp = ft;
    temps.cooling = rt != null && ft != null && ft > rt ? Math.round((ft - rt) * 10) / 10 : null;
    temps.source = latestDaily ? 'cooling-daily' : monthAvg ? 'cooling-monthly' : null;
  } catch (err) {
    log(`temperaturer fejlede: ${err.message}`);
  }

  let water = null;
  if (waterMeter) {
    const waterIds = meterIds(waterMeter);
    const waterUnit = (waterMeter.Units || []).find((u) => /m3|m³/i.test(u.Name || '')) || { Name: 'm³' };
    const waterRaw = await client.getConsumptionTimeSeries({
      ...waterIds,
      unit: waterUnit,
      zoomLevel: ZOOM_DAY,
      dateFrom: dailyFrom,
      dateTo: now,
    });
    const waterDaily = readSeries(waterRaw);
    const waterLast = latestComplete(waterDaily);
    water = {
      m3LastDay: waterLast ? waterLast.value : null,
      m3Month: sumPoints(waterDaily, 1, monthPrefix),
      m3Year: sumPoints(waterDaily, 1, yearPrefix),
      unit: waterUnit.Name || 'm³',
    };
  }

  const balance = await client.getBalance().catch((err) => {
    log(`balance fejlede: ${err.message}`);
    return null;
  });

  // --- Economy ---------------------------------------------------------------
  // Every day is priced with the tariff that applied on it (lib/tariffs.js).
  // Without a valid tariff the figure is null, not a guess.
  const rate = rateFor(config, danishDate(now));
  const tariff = rate.tariff;
  const pricePerKwh = rate.price;
  temps.expectedReturnTemp = expectedReturn(rate, temps.forwardTemp);
  const motivation = motivationFor(rate, temps.returnTemp, temps.forwardTemp);
  if (pricePerKwh == null) log('ingen gyldig takst i dag');

  const historyByDate = new Map(historyPoints.map((pt) => [pt.date, pt]));
  const pricedDays = (prefix) =>
    daily
      .filter((pt) => pt.value > 0 && pt.date.startsWith(prefix))
      .map((pt) => {
        const { ret, fwd, m3 } = historyByDate.get(pt.date) || {};
        const kwh = pt.value * heatFactor;
        return { kwh, ...priceDay(config, { date: pt.date, kwh, ret, fwd, m3 }) };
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
    energyUnit: heatUnit.Name || 'kWh',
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
    temps,
    dataSince,
    history: historyPoints,
    // false = the history call failed, so the next sync must cover this period too
    historyFetched,
    economy,
    annual,
    balance: balance && typeof balance === 'object' ? { balance: balance.Balance ?? null, due: balance.DueBalance ?? null } : null,
    source: 'kmd',
  };
}

module.exports = { runSync, classifyMeter, extractCustomers, customerIdentity, meterIds };
