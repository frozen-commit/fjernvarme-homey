'use strict';

const { AuthRequiredError } = require('./auth');
const { HttpClient } = require('./http');
const { KmdClient, ZOOM_DAY, ZOOM_MONTH } = require('./kmd');
const { mergeDaily } = require('./history');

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

function pointDate(point) {
  const raw = point.DateFrom || point.dateFrom || point.Date || '';
  return String(raw);
}

function sumSeries(series, factor, filter) {
  let total = 0;
  let count = 0;
  for (const pt of series) {
    const value = Number(pt.Value || pt.value || 0);
    if (!Number.isFinite(value) || value <= 0) continue;
    if (filter && !filter(pointDate(pt))) continue;
    total += value * factor;
    count += 1;
  }
  return { total, count };
}

/**
 * Fetch a snapshot for one utility and normalise it into the shape the Homey
 * device consumes. Never logs tokens or identifiers.
 */
/**
 * The return temperature the tariff treats as neutral.
 *
 * Utilities that publish a flow-dependent band (Struer: 33-35 C at 60 C flow,
 * 30-32 C at 66-70 C) get their band interpolated on the measured flow; the rest
 * fall back to the middle of bonusTemp..penaltyTemp.
 *
 * @param {object|null} tariff
 * @param {number|null} forwardTemp
 * @returns {number|null}
 */
function neutralReturnTemp(tariff, forwardTemp) {
  if (!tariff) return null;
  const curve = Array.isArray(tariff.neutralCurve)
    ? tariff.neutralCurve
        .filter((pt) => Array.isArray(pt) && pt.length === 2 && Number.isFinite(Number(pt[0])))
        .map((pt) => [Number(pt[0]), Number(pt[1])])
        .sort((a, b) => a[0] - b[0])
    : [];
  const flow = Number(forwardTemp);
  if (curve.length >= 2 && Number.isFinite(flow)) {
    if (flow <= curve[0][0]) return roundValue(curve[0][1], 1);
    if (flow >= curve[curve.length - 1][0]) return roundValue(curve[curve.length - 1][1], 1);
    for (let i = 1; i < curve.length; i += 1) {
      const [x0, y0] = curve[i - 1];
      const [x1, y1] = curve[i];
      if (flow <= x1) {
        const value = y0 + ((y1 - y0) * (flow - x0)) / (x1 - x0);
        return roundValue(value, 1);
      }
    }
    return roundValue(curve[curve.length - 1][1], 1);
  }
  if (tariff.bonusTemp != null && tariff.penaltyTemp != null) {
    const center = (Number(tariff.bonusTemp) + Number(tariff.penaltyTemp)) / 2;
    if (Number.isFinite(center) && center > 0) return roundValue(center, 1);
  }
  return null;
}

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
  const yearStart = new Date(Date.UTC(now.getUTCFullYear(), 0, 1));
  const heatIds = meterIds(heatMeter);
  const heatUnit = KmdClient.findEnergyUnit(heatMeter.Units || []) || { Name: 'kWh' };
  const heatFactor = KmdClient.energyFactor(heatUnit);

  const dailyRaw = await client.getConsumptionTimeSeries({
    ...heatIds,
    unit: heatUnit,
    zoomLevel: ZOOM_DAY,
    dateFrom: yearStart,
    dateTo: now,
  });
  const daily = ((dailyRaw && dailyRaw.Series) || [])[0]?.Data || [];
  log(`daily points: ${daily.length} (${heatUnit.Name})`);

  const monthRaw = await client.getConsumptionTimeSeries({
    ...heatIds,
    unit: heatUnit,
    zoomLevel: ZOOM_MONTH,
    dateFrom: new Date(Date.UTC(now.getUTCFullYear() - 1, 0, 1)),
    dateTo: now,
  });
  const monthly = ((monthRaw && monthRaw.Series) || [])[0]?.Data || [];
  log(`monthly points: ${monthly.length}`);

  // Daily history for the chart. The first sync backfills everything the account
  // has; later syncs only read the days since the previous fetch.
  let historyPoints = Array.isArray(history) ? history : [];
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
        rows = ((raw && raw.Series) || [])[0]?.Data || [];
        log(`history: ${rows.length} punkter fra ${from.toISOString().slice(0, 10)}`);
      }
    }
    // Daily return / forward temperatures for the same window, keyed by date.
    const tempsByDate = new Map();
    try {
      const from = historyFrom ? new Date(historyFrom) : new Date(now.getTime() - 21 * 864e5);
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
        const date = pointDate(pt).slice(0, 10);
        const temps2 = tempsByDate.get(date) || {};
        return {
          date,
          kwh: roundValue(Number(pt.Value || 0) * heatFactor, 2),
          complete: pt.IsComplete !== false,
          ...temps2,
        };
      })
      .filter((pt) => pt.date && pt.kwh > 0);
    historyPoints = mergeDaily(historyPoints, fresh);
    log(`history: ${historyPoints.length} dage i alt`);
  } catch (err) {
    log(`history fejlede: ${err.message}`);
  }

  const iso = (d) => d.toISOString().slice(0, 10);
  const monthPrefix = iso(now).slice(0, 7);
  const yearPrefix = String(now.getUTCFullYear());

  const lastComplete = [...daily]
    .filter((pt) => pt.IsComplete !== false)
    .sort((a, b) => pointDate(a).localeCompare(pointDate(b)))
    .pop();
  const kwhLastDay = lastComplete ? Number(lastComplete.Value || 0) * heatFactor : null;
  const kwhMonth = sumSeries(daily, heatFactor, (d) => d.startsWith(monthPrefix)).total;
  const kwhYear = sumSeries(daily, heatFactor, (d) => d.startsWith(yearPrefix)).total;
  const kwhMonthFromMonthly = sumSeries(monthly, heatFactor, (d) => d.startsWith(monthPrefix)).total;
  // KMD only returns real numbers from the month the account started reporting;
  // earlier months are 0 (and marked complete), so state the first month with data.
  const monthsWithData = monthly
    .filter((pt) => Number(pt.Value) > 0)
    .map((pt) => pointDate(pt).slice(0, 7))
    .filter(Boolean)
    .sort();
  const dataSince = monthsWithData.length ? monthsWithData[0] : null;
  if (dataSince) log(`KMD-data fra ${dataSince} (aeltest: ${monthsWithData[0]})`);
  // KMD's daily series is partial for older months, so the year total is built
  // from the monthly series for completed months plus the current month's days.
  const completedMonthsKwh = sumSeries(
    monthly,
    heatFactor,
    (d) => d.startsWith(yearPrefix) && !d.startsWith(monthPrefix),
  ).total;
  const kwhYearMonthly = completedMonthsKwh + kwhMonth;
  const kwhYearBest = kwhYearMonthly > kwhYear ? kwhYearMonthly : kwhYear;
  log(
    `year: daily=${kwhYear.toFixed(0)} monthly+daily=${kwhYearMonthly.toFixed(0)} -> ${kwhYearBest.toFixed(0)} kWh`,
  );

  // The heat meter also reports circulating water (m3) on the same measurement point.
  let circulation = null;
  const circUnit = (heatMeter.Units || []).find((u) => /m3|m³/i.test(u.Name || ''));
  if (circUnit) {
    try {
      const circRaw = await client.getConsumptionTimeSeries({
        ...heatIds,
        unit: circUnit,
        zoomLevel: ZOOM_DAY,
        dateFrom: yearStart,
        dateTo: now,
      });
      const circDaily = ((circRaw && circRaw.Series) || [])[0]?.Data || [];
      const circLast = [...circDaily]
        .filter((pt) => pt.IsComplete !== false)
        .sort((a, b) => pointDate(a).localeCompare(pointDate(b)))
        .pop();
      const circMonth = sumSeries(circDaily, 1, (d) => d.startsWith(monthPrefix)).total;
      let circYear = sumSeries(circDaily, 1, (d) => d.startsWith(yearPrefix)).total;
      try {
        const circMonthRaw = await client.getConsumptionTimeSeries({
          ...heatIds,
          unit: circUnit,
          zoomLevel: ZOOM_MONTH,
          dateFrom: new Date(Date.UTC(now.getUTCFullYear() - 1, 0, 1)),
          dateTo: now,
        });
        const circMonthly = ((circMonthRaw && circMonthRaw.Series) || [])[0]?.Data || [];
        const circCompleted = sumSeries(
          circMonthly,
          1,
          (d) => d.startsWith(yearPrefix) && !d.startsWith(monthPrefix),
        ).total;
        circYear = Math.max(circYear, circCompleted + circMonth);
      } catch (err) {
        log(`cirkulations-måned fejlede: ${err.message}`);
      }
      circulation = {
        m3LastDay: circLast ? Number(circLast.Value || 0) : null,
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
      dateFrom: yearStart,
      dateTo: now,
    });
    const waterDaily = ((waterRaw && waterRaw.Series) || [])[0]?.Data || [];
    const waterLast = [...waterDaily]
      .filter((pt) => pt.IsComplete !== false)
      .sort((a, b) => pointDate(a).localeCompare(pointDate(b)))
      .pop();
    water = {
      m3LastDay: waterLast ? Number(waterLast.Value || 0) : null,
      m3Month: sumSeries(waterDaily, 1, (d) => d.startsWith(monthPrefix)).total,
      m3Year: sumSeries(waterDaily, 1, (d) => d.startsWith(yearPrefix)).total,
      unit: waterUnit.Name || 'm³',
    };
  }

  const balance = await client.getBalance().catch((err) => {
    log(`balance fejlede: ${err.message}`);
    return null;
  });

  // --- Economy from the utility's 2026 tariff --------------------------------
  const { byId } = require('./utilities');
  const util = byId(config.utilityId);
  const tariff = (util && util.tariff) || null;
  const pricePerKwh = Number(config.priceDkkPerKwh) > 0
    ? Number(config.priceDkkPerKwh)
    : tariff && tariff.priceDkkPerKwh != null
      ? Number(tariff.priceDkkPerKwh)
      : null;

  // Neutral return-temperature band from the tariff; a missing band means the
  // utility does not publish a cooling incentive.
  const expectedReturnTemp = neutralReturnTemp(tariff, temps.forwardTemp);

  // fall back to the middle of the neutral band when no curve is published

  temps.expectedReturnTemp = expectedReturnTemp;

  const round = roundValue;
  const motivationPerK = tariff && tariff.motivationDkkPerKwhPerK ? Number(tariff.motivationDkkPerKwhPerK) : 0;
  const motivation =
    expectedReturnTemp != null && temps.returnTemp != null && motivationPerK
      ? round((expectedReturnTemp - temps.returnTemp) * motivationPerK, 4)
      : null;

  // ---- What the year is expected to cost -----------------------------------
  // Fixed fees come straight from the tariff. The consumption part is reported
  // as the actual year-to-date figure; a full-year estimate is only given from
  // the floor area, because extrapolating October/November (peak season) to a
  // whole year over-estimates by a factor of two or more.
  const AREA_KWH_PER_M2_YEAR = 85; // typical Danish detached-house heating norm
  const areaM2 = Number(config.areaM2) > 0 ? Number(config.areaM2) : 0;
  const fixedFeeYear =
    (tariff && Number(tariff.fixedFeeDkkPerYear) ? Number(tariff.fixedFeeDkkPerYear) : 0) +
    (tariff && Number(tariff.fixedFeeDkkPerM2Year) ? Number(tariff.fixedFeeDkkPerM2Year) * areaM2 : 0);
  const unitPrice = (() => {
    if (pricePerKwh == null) return null;
    return motivation == null ? pricePerKwh : Math.max(pricePerKwh - motivation, 0);
  })();
  const areaKwhEstimate = areaM2 > 0 ? roundValue(areaM2 * AREA_KWH_PER_M2_YEAR, 0) : null;
  const annual = {
    areaM2,
    fixedFeeYear: roundValue(fixedFeeYear, 2) || 0,
    unitPriceDkkPerKwh: unitPrice == null ? null : roundValue(unitPrice, 4),
    // actual so far this year
    kwhYear: roundValue(kwhYearBest, 0),
    costYearConsumption: unitPrice == null ? null : roundValue(kwhYearBest * unitPrice, 2),
    costYearTotal: unitPrice == null ? null : roundValue(kwhYearBest * unitPrice + fixedFeeYear, 2),
    // full-year estimate from the floor area, not from the current season
    normKwhPerM2Year: AREA_KWH_PER_M2_YEAR,
    kwhYearEstimate: areaKwhEstimate,
    costYearEstimate:
      areaKwhEstimate == null || unitPrice == null
        ? null
        : roundValue(areaKwhEstimate * unitPrice + fixedFeeYear, 2),
  };

  const economy = {
    tariffYear: tariff ? tariff.year : null,
    priceDkkPerKwh: pricePerKwh,
    motivationDkkPerKwh: motivation,
    // What the household actually pays per kWh: the tariff price minus a cooling
    // bonus (or plus a penalty). Positive motivation = money off.
    effectivePriceDkkPerKwh:
      pricePerKwh == null || motivation == null ? null : round(Math.max(pricePerKwh - motivation, 0), 4),
    costDay: pricePerKwh != null && kwhLastDay != null ? round(kwhLastDay * pricePerKwh, 2) : null,
    costMonth: pricePerKwh != null ? round(kwhMonth * pricePerKwh, 2) : null,
    costYear: pricePerKwh != null ? round(kwhYearBest * pricePerKwh, 2) : null,
  };

  const recent = daily
    .slice(-14)
    .map((pt) => ({ date: pointDate(pt).slice(0, 10), kwh: Number(pt.Value || 0) * heatFactor }))
    .filter((row) => row.date);

  return {
    fetchedAt: new Date().toISOString(),
    utility: { plant: config.plant, utility: config.utility },
    energyUnit: heatUnit.Name || 'kWh',
    heat: {
      kwhLastDay,
      kwhMonth,
      kwhMonthFromMonthly,
      kwhYear: kwhYearBest,
      kwhYearDaily: kwhYear,
      meterTotal: null,
      latestDay: lastComplete ? pointDate(lastComplete).slice(0, 10) : null,
      recent,
    },
    circulation,
    water,
    temps,
    dataSince,
    history: historyPoints,
    economy,
    annual,
    balance: balance && typeof balance === 'object' ? { balance: balance.Balance ?? null, due: balance.DueBalance ?? null } : null,
    source: 'kmd',
  };
}

module.exports = { runSync, classifyMeter, extractCustomers, customerIdentity, meterIds, neutralReturnTemp };
