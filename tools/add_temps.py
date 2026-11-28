"""Add KMD cooling/temperature support to lib/kmd.js and lib/sync.js."""

import io

# ---------------------------------------------------------------- lib/kmd.js
p = "lib/kmd.js"
s = io.open(p, encoding="utf-8").read()

anchor = "  /** GET /api/customer/getcurrentsettlementperiod */"
addition = '''  /**
   * POST /api/cooling/getcoolinginfo
   * Returns { CoolingData: [{ DateFrom | Date | Period, DegreesOut, DegreesIn, Flow, Energy }] }
   * DegreesOut = return temperature (°C), DegreesIn = supply temperature (°C).
   */
  async getCoolingInfo({ measurementPointId, meterTypeId, zoomLevel, dateFrom, dateTo }) {
    const payload = {
      MeasurementPointId: measurementPointId,
      DateFrom: dateKey(dateFrom, '00:00:00'),
      DateTo: dateKey(dateTo, '23:59:59'),
      ZoomLevel: zoomLevel,
    };
    if (meterTypeId != null) payload.MetertypeId = meterTypeId;
    const data = await this.call('POST', '/api/cooling/getcoolinginfo', payload);
    return (data && data.CoolingData) || [];
  }

'''
assert anchor in s
s = s.replace(anchor, addition + anchor, 1)

# dateKey helper next to formatApiDate
anchor2 = "/** Extract the series array from a consumptionTimeSeries response. */"
helper = '''/** Local-date ISO string used by the cooling endpoint (no timezone shift). */
function dateKey(value, time) {
  const d = value instanceof Date ? value : new Date(value);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}T${time}.000Z`;
}

'''
assert anchor2 in s
s = s.replace(anchor2, helper + anchor2, 1)
s = s.replace("  formatApiDate,\n};", "  formatApiDate,\n  dateKey,\n};")
io.open(p, "w", encoding="utf-8").write(s)

# --------------------------------------------------------------- lib/sync.js
p = "lib/sync.js"
s = io.open(p, encoding="utf-8").read()

s = s.replace(
    "const { KmdClient, ZOOM_DAY, ZOOM_MONTH } = require('./kmd');",
    "const { KmdClient, ZOOM_DAY, ZOOM_MONTH } = require('./kmd');",
)

anchor3 = "  let water = null;"
temps_block = '''  // --- Temperatures from /api/cooling/getcoolinginfo -------------------------
  // DegreesOut = return, DegreesIn = supply/forward. Data is sparse and lags a day
  // or two, so we take the newest daily point and fall back to the monthly average.
  const temps = { forwardTemp: null, returnTemp: null, expectedReturnTemp: null, cooling: null };
  try {
    const nowLocal = new Date();
    const monthRows = await client.getCoolingInfo({
      measurementPointId: heatIds.measurementPointId,
      meterTypeId: heatMeter.MeterTypeId,
      zoomLevel: ZOOM_MONTH,
      dateFrom: new Date(nowLocal.getFullYear(), 0, 1),
      dateTo: nowLocal,
    });
    const dayRows = await client.getCoolingInfo({
      measurementPointId: heatIds.measurementPointId,
      meterTypeId: heatMeter.MeterTypeId,
      zoomLevel: ZOOM_DAY,
      dateFrom: new Date(nowLocal.getTime() - 21 * 864e5),
      dateTo: nowLocal,
    });
    log(`cooling: ${monthRows.length} månedsrækker, ${dayRows.length} døgnrækker`);

    const num = (v) => {
      const n = Number(v);
      return Number.isFinite(n) ? n : null;
    };
    const rowDate = (row) => {
      const raw = String(row.DateFrom || row.Date || row.Period || '');
      const m = raw.match(/^(\\d{4})-(\\d{1,2})-?(\\d{0,2})?/);
      if (!m) return null;
      const month = Number(m[2]);
      const day = m[3] ? Number(m[3]) : null;
      return { year: Number(m[1]), month, day };
    };
    const plausibleReturn = (v) => v != null && v >= 5 && v <= 95;
    const plausibleForward = (v) => v != null && v >= 20 && v <= 130;

    // newest daily point with a plausible return temperature
    let latestDaily = null;
    for (const row of dayRows) {
      const out = num(row.DegreesOut);
      if (!plausibleReturn(out)) continue;
      const d = rowDate(row);
      if (!latestDaily || (d && latestDaily.d && (d.month > latestDaily.d.month || (d.month === latestDaily.d.month && (d.day || 0) > (latestDaily.d.day || 0))))) {
        latestDaily = { out, in: num(row.DegreesIn), d };
      }
    }

    // monthly row for the current month
    const curMonth = nowLocal.getMonth() + 1;
    let monthAvg = null;
    for (const row of monthRows) {
      const d = rowDate(row);
      if (!d || d.month !== curMonth) continue;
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

'''
assert anchor3 in s
s = s.replace(anchor3, temps_block + anchor3, 1)

# use the computed temps in the snapshot
old_temps = """    temps: {
      forwardTemp: null,
      returnTemp: null,
      expectedReturnTemp: null,
      cooling: null,
    },"""
assert old_temps in s
s = s.replace(old_temps, "    temps,", 1)

io.open(p, "w", encoding="utf-8").write(s)
print("kmd.js + sync.js opdateret med temperaturer")
