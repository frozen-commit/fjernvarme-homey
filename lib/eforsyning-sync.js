'use strict';

/** Fetches a snapshot from E|Forsyning, in the same shape as lib/sync.js does for KMD. */

const { EforsyningClient, EforsyningError, FILTER_DAY, FILTER_MONTH, dailyPoints } = require('./eforsyning');
const { mergeDaily } = require('./history');
const { buildSnapshot, roundValue, sumPoints, latestComplete } = require('./snapshot');
const { danishDate } = require('./tariffs');

const DAY_MS = 864e5;
/** Days into an accounting year where no readings yet is normal. */
const NEW_YEAR_GRACE_DAYS = 14;

/** The user's choice, or the only (heat) installation there is. */
function chooseInstallation(installations, key) {
  if (!installations.length) throw new EforsyningError('E|Forsyning returnerede ingen installationer');
  const heat = installations.filter((item) => item.heat);
  const candidates = heat.length ? heat : installations;
  const chosen = key ? installations.find((item) => item.key === key) : candidates.length === 1 ? candidates[0] : null;
  if (chosen) return chosen;
  const error = new EforsyningError(
    key ? 'Den valgte installation findes ikke længere. Vælg igen i indstillingerne' : 'Du har flere installationer. Vælg en i indstillingerne',
  );
  error.installations = installations.map(({ key: id, label }) => ({ key: id, label }));
  throw error;
}

/**
 * The accounting years to read. Two of them always cover the calendar year, whatever
 * month the utility's year starts in. When the current one has ended without the
 * utility moving on, the next is tried too.
 */
function yearsToRead({ year, start, end }, movedIn, today) {
  const years = [year];
  if (end != null && Date.parse(today) > end) years.unshift(year + 1);
  if (movedIn == null || start == null || movedIn < start) years.push(year - 1);
  return years;
}

async function readLines(client, installation, accountingYear, movedIn, today, log) {
  const seen = new Set();
  const lines = [];
  for (const year of yearsToRead(accountingYear, movedIn, today)) {
    let rows = await client.getReadings(installation, year, FILTER_DAY);
    let filter = 'døgn';
    if (!rows.length) {
      rows = await client.getReadings(installation, year, FILTER_MONTH);
      filter = 'måned';
    }
    log(`E|Forsyning ${year}: ${rows.length} linjer (${filter})`);
    const started = accountingYear.start != null && Date.parse(today) - accountingYear.start > NEW_YEAR_GRACE_DAYS * DAY_MS;
    if (!rows.length && year === accountingYear.year && started) {
      // Older years alone would look like a sync that went well.
      throw new EforsyningError(`E|Forsyning har ingen målinger for regnskabsåret ${year}`);
    }
    // Should the server answer an unknown year with another year's lines, they count once.
    const fresh = rows.filter((row) => !seen.has(`${row.from}|${row.to}`));
    for (const row of fresh) seen.add(`${row.from}|${row.to}`);
    lines.push(...fresh);
  }
  if (!lines.length) throw new EforsyningError('E|Forsyning har ingen målinger for installationen');
  return lines;
}

/**
 * `credentials` = { user, pin, installation }. Returns { snapshot, server, installations },
 * where `server` is the address to use if the public list is down next time.
 */
async function runEforsyningSync({ config, utility, credentials, server = null, history = [], retryDelays, log = () => {} }) {
  const client = new EforsyningClient({
    user: credentials.user,
    pin: credentials.pin,
    supplierId: utility.eforsyning.supplierId,
    server,
    retryDelays,
    log,
  });
  await client.login();
  const { installations, movedIn } = await client.getInstallations();
  log(`E|Forsyning: ${installations.length} installation(er)`);
  const installation = chooseInstallation(installations, credentials.installation);

  const now = new Date();
  const lines = await readLines(client, installation, await client.getAccountingYear(), movedIn, danishDate(now), log);
  const points = dailyPoints(lines);

  const daily = points.filter((pt) => pt.kwh != null).map((pt) => ({ date: pt.date, value: pt.kwh, complete: pt.complete }));
  const volumes = points.filter((pt) => pt.m3 != null).map((pt) => ({ date: pt.date, value: pt.m3, complete: pt.complete }));
  const fresh = points
    .filter((pt) => pt.kwh > 0)
    .map((pt) => ({
      date: pt.date,
      kwh: roundValue(pt.kwh, 2),
      complete: pt.complete,
      ...(pt.m3 == null ? {} : { m3: roundValue(pt.m3, 3) }),
      ...(pt.ret == null ? {} : { ret: roundValue(pt.ret, 1) }),
      ...(pt.fwd == null ? {} : { fwd: roundValue(pt.fwd, 1) }),
      ...(pt.exp == null ? {} : { exp: roundValue(pt.exp, 1) }),
    }));

  // Month totals are summed from the days: the utility's own month lines run from
  // the last day of one month to the last day of the next, not calendar months.
  const months = new Map();
  for (const { date, value } of daily) months.set(date.slice(0, 7), (months.get(date.slice(0, 7)) || 0) + value);
  const monthly = [...months].map(([month, value]) => ({ date: `${month}-01`, value, complete: true }));

  const today = now.toISOString().slice(0, 10);
  const latestVolume = latestComplete(volumes);
  const recentTemps = new Date(now.getTime() - 21 * DAY_MS).toISOString().slice(0, 10);
  const warm = points.filter((pt) => pt.ret != null && pt.date >= recentTemps).pop() || {};

  const snapshot = buildSnapshot({
    config,
    now,
    daily,
    monthly,
    history: mergeDaily(history, fresh),
    historyFetched: true,
    circulation: volumes.length
      ? {
          m3LastDay: latestVolume ? latestVolume.value : null,
          m3Month: sumPoints(volumes, 1, today.slice(0, 7)),
          m3Year: sumPoints(volumes, 1, today.slice(0, 4)),
          unit: 'm³',
        }
      : null,
    temps: {
      returnTemp: warm.ret ?? null,
      forwardTemp: warm.fwd ?? null,
      cooling: roundValue(warm.cooling ?? (warm.fwd != null ? warm.fwd - warm.ret : null), 1),
      measuredExpected: warm.exp ?? null,
      source: warm.ret == null ? null : 'eforsyning-daily',
    },
    source: 'eforsyning',
    log,
  });
  return {
    snapshot,
    server: client.server,
    installations: installations.map(({ key, label }) => ({ key, label })),
  };
}

module.exports = { runEforsyningSync, chooseInstallation, yearsToRead };
