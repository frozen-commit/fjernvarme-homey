'use strict';

/**
 * Daily consumption history for the chart in the settings view.
 *
 * Homey's Insights can only store a value at the moment it is written, so the
 * app keeps its own daily history from KMD instead: the first sync backfills
 * everything the account has, later syncs only fetch the days since the last
 * complete day (with a small overlap, because KMD backfills with ~2 days lag).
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
  const pickExtras = (point) => {
    const out = {};
    if (point && Number.isFinite(Number(point.ret)) && Number(point.ret) > 0) out.ret = Number(point.ret);
    if (point && Number.isFinite(Number(point.fwd)) && Number(point.fwd) > 0) out.fwd = Number(point.fwd);
    if (point && Number.isFinite(Number(point.exp)) && Number(point.exp) > 0) out.exp = Number(point.exp);
    if (point && point.m3 != null && Number.isFinite(Number(point.m3))) out.m3 = Number(point.m3);
    return out;
  };
  for (const point of Array.isArray(existing) ? existing : []) {
    const key = dayKey(point && point.date);
    if (!key) continue;
    map.set(key, {
      date: key,
      kwh: Number(point.kwh) || 0,
      complete: point.complete !== false,
      ...pickExtras(point),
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
      ...pickExtras(prev),
      ...pickExtras(point),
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
 * the account (or 400 days back when that is unknown). Otherwise from the last
 * complete day we hold, minus a small overlap. The last fetch alone is not
 * enough: when KMD was further behind than the overlap, those days were never read.
 *
 * @param {{lastFetchedAt?: string|null, dataSince?: string|null, history?: Array, full?: boolean, now?: Date}} options
 * @returns {Date}
 */
function historyWindow({ lastFetchedAt = null, dataSince = null, history = [], full = false, now = new Date() } = {}) {
  const everything = () => new Date(now.getTime() - 400 * DAY_MS);
  if (full || !lastFetchedAt) {
    if (dataSince && /^\d{4}-\d{2}$/.test(String(dataSince))) {
      return new Date(`${dataSince}-01T00:00:00Z`);
    }
    return everything();
  }
  const last = new Date(lastFetchedAt).getTime();
  if (!Number.isFinite(last)) return everything();
  const complete = newestDate(history, (point) => point.complete !== false);
  const start = complete ? Math.min(last, Date.parse(`${complete}T00:00:00Z`)) : last;
  return new Date(start - OVERLAP_DAYS * DAY_MS);
}

/**
 * Same idea for the temperatures, which come from another endpoint and can fail
 * on their own: go back to the newest day that has one.
 */
function coolingWindow({ history = [], historyFrom = null, now = new Date() } = {}) {
  const from = historyFrom ? new Date(historyFrom).getTime() : now.getTime() - 21 * DAY_MS;
  if (!historyFrom) return new Date(from);
  const newest = newestDate(history, (point) => Number(point.ret) > 0);
  const start = newest ? Date.parse(`${newest}T00:00:00Z`) - OVERLAP_DAYS * DAY_MS : now.getTime() - 400 * DAY_MS;
  return new Date(Math.min(from, start));
}

/**
 * And for the circulating water: back to the newest day that has a figure, or to
 * the first day of the history when none has (histories from before 1.2.0).
 */
function volumeWindow({ history = [], historyFrom = null, earliest, now = new Date() }) {
  if (!historyFrom) return earliest;
  const newest = newestDate(history, (point) => point.m3 != null);
  const first = (Array.isArray(history) ? history : []).map((point) => point.date).sort()[0];
  const start = newest
    ? Date.parse(`${newest}T00:00:00Z`) - OVERLAP_DAYS * DAY_MS
    : Math.max(first ? Date.parse(`${first}T00:00:00Z`) : 0, now.getTime() - MAX_POINTS * DAY_MS);
  return new Date(Math.min(earliest.getTime(), new Date(historyFrom).getTime() || Infinity, start));
}

/**
 * Put the m³ figures (date -> m³) on the history. KMD fills days before the
 * meter started reporting with 0, so a leading 0 means unknown; a 0 later on is a
 * day with next to no circulation.
 */
function withVolumes(history, volumes) {
  const measured = (point) => (volumes.has(point.date) ? volumes.get(point.date) : point.m3);
  const first = history.find((point) => measured(point) > 0);
  return history.map((point) => {
    const { m3: _old, ...rest } = point;
    const m3 = measured(point);
    return m3 == null || !first || point.date < first.date ? rest : { ...rest, m3 };
  });
}

function newestDate(history, matches) {
  return (Array.isArray(history) ? history : [])
    .filter((point) => point && point.date && matches(point))
    .reduce((best, point) => (point.date > best ? point.date : best), '');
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

module.exports = { mergeDaily, historyWindow, coolingWindow, volumeWindow, withVolumes, summarise, dayKey, OVERLAP_DAYS, MAX_POINTS };
