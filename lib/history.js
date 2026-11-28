'use strict';

/**
 * Daily consumption history for the chart in the settings view.
 *
 * Homey's Insights can only store a value at the moment it is written, so the
 * app keeps its own daily history from KMD instead: the first sync backfills
 * everything the account has, later syncs only fetch the days since the last
 * fetch (with a small overlap, because KMD backfills with ~2 days lag).
 */

const DAY_MS = 864e5;
const MAX_POINTS = 800;
/** KMD's daily data lags ~2 days, so re-read a few days on every incremental fetch. */
const OVERLAP_DAYS = 4;

function dayKey(value) {
  return String(value || '').slice(0, 10);
}

/**
 * Merge two daily series on their date key.
 *
 * A point marked complete wins over an incomplete one; otherwise the incoming
 * point replaces the stored one (KMD may correct a day later).
 *
 * @param {Array<{date: string, kwh: number}>} existing
 * @param {Array<{date: string, kwh: number}>} incoming
 * @returns {Array<{date: string, kwh: number}>} sorted, oldest first
 */
function mergeDaily(existing, incoming) {
  const map = new Map();
  const pickTemps = (point) => {
    const out = {};
    if (point && Number.isFinite(Number(point.ret)) && Number(point.ret) > 0) out.ret = Number(point.ret);
    if (point && Number.isFinite(Number(point.fwd)) && Number(point.fwd) > 0) out.fwd = Number(point.fwd);
    return out;
  };
  for (const point of Array.isArray(existing) ? existing : []) {
    const key = dayKey(point && point.date);
    if (!key) continue;
    map.set(key, {
      date: key,
      kwh: Number(point.kwh) || 0,
      complete: point.complete !== false,
      ...pickTemps(point),
    });
  }
  for (const point of Array.isArray(incoming) ? incoming : []) {
    const key = dayKey(point && point.date);
    if (!key) continue;
    const prev = map.get(key);
    const next = {
      date: key,
      kwh: Number(point.kwh) || 0,
      complete: point.complete !== false,
      ...pickTemps(prev),
      ...pickTemps(point),
    };
    if (!prev || next.complete || !prev.complete) map.set(key, next);
  }
  const merged = [...map.values()].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return merged.length > MAX_POINTS ? merged.slice(merged.length - MAX_POINTS) : merged;
}

/**
 * Which range should the next daily fetch cover?
 *
 * No stored fetch yet, or an explicit "force everything" -> back to the start of
 * the account (or 400 days back when that is unknown). Otherwise only the days
 * after the previous fetch, minus a small overlap.
 *
 * @param {{lastFetchedAt?: string|null, dataSince?: string|null, full?: boolean, now?: Date}} options
 * @returns {Date}
 */
function historyWindow({ lastFetchedAt = null, dataSince = null, full = false, now = new Date() } = {}) {
  if (full || !lastFetchedAt) {
    if (dataSince && /^\d{4}-\d{2}$/.test(String(dataSince))) {
      return new Date(`${dataSince}-01T00:00:00Z`);
    }
    return new Date(now.getTime() - 400 * DAY_MS);
  }
  const last = new Date(lastFetchedAt);
  if (!Number.isFinite(last.getTime())) return new Date(now.getTime() - 400 * DAY_MS);
  return new Date(last.getTime() - OVERLAP_DAYS * DAY_MS);
}

/** Totals for a range, used by the chart header. */
function summarise(history, days = 90, now = new Date()) {
  const list = Array.isArray(history) ? history : [];
  if (!list.length) return { points: [], total: 0, average: 0, max: 0, days: 0 };
  const cutoff = new Date(now.getTime() - (days - 1) * DAY_MS).toISOString().slice(0, 10);
  const points = list.filter((p) => p.date >= cutoff);
  const use = points.length ? points : list;
  const total = use.reduce((sum, p) => sum + (Number(p.kwh) || 0), 0);
  const max = use.reduce((best, p) => Math.max(best, Number(p.kwh) || 0), 0);
  return {
    points: use,
    total: Math.round(total * 10) / 10,
    average: use.length ? Math.round((total / use.length) * 10) / 10 : 0,
    max: Math.round(max * 10) / 10,
    days: use.length,
  };
}

module.exports = { mergeDaily, historyWindow, summarise, dayKey, OVERLAP_DAYS, MAX_POINTS };
