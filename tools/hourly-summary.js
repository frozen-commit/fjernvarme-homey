'use strict';

/**
 * How fresh is KMD's hourly series compared with the daily one?
 *
 * Logs in once, then prints only the interesting part: the newest hours that
 * actually carry a value, so we can tell whether hourly data is fresher than
 * the daily settle that lags ~2 days.
 *
 * Usage: node tools/hourly-summary.js <mitid-bruger-id>
 */

const { MitidLoginSession } = require('../lib/nemlogin');
const { HttpClient } = require('../lib/http');
const { KmdClient, ZOOM_DAY, ZOOM_HOUR, extractSeries } = require('../lib/kmd');
const { classifyMeter, extractCustomers, customerIdentity, meterIds } = require('../lib/sync');

function stamp(point) {
  return String(point.DateFrom || '').replace('T', ' ').slice(0, 16);
}

function report(label, series) {
  const withValue = series.filter((p) => Number(p.Value) > 0);
  const newest = withValue[withValue.length - 1];
  const oldest = withValue[0];
  console.log('');
  console.log(`=== ${label} ===`);
  console.log(`punkter: ${series.length} | med vaerdi: ${withValue.length}`);
  if (!newest) {
    console.log('ingen punkter med vaerdi');
    return;
  }
  console.log(`nyeste med vaerdi: ${stamp(newest)} = ${newest.Value} (IsComplete=${newest.IsComplete})`);
  console.log(`aaldste med vaerdi: ${stamp(oldest)}`);
  console.log('sidste 8 punkter med vaerdi:');
  for (const p of withValue.slice(-8)) {
    console.log(`   ${stamp(p)}  ${String(p.Value).padStart(8)}  complete=${p.IsComplete}`);
  }
  const zeroTail = series.slice(series.indexOf(newest) + 1).length;
  console.log(`nulpunkter efter nyeste vaerdi: ${zeroTail}`);
}

async function main() {
  const userId = process.argv[2];
  if (!userId) {
    console.error('Usage: node tools/hourly-summary.js <mitid-bruger-id>');
    process.exit(1);
  }

  const session = new MitidLoginSession({
    mitidUserId: userId,
    plant: '460',
    utility: '0',
    log: (msg) => console.log('[login]', msg),
  });
  console.log('Starter MitID-login...');
  await session.start();

  let approved = false;
  const deadline = Date.now() + 300000;
  while (Date.now() < deadline) {
    const poll = await session.poll();
    if (poll.status === 'otp') console.log(`\n  MitID-kode: ${poll.otp}   <-- tast denne i MitID-appen\n`);
    else if (poll.status === 'qr') console.log('  QR anmodet - scan i MitID-appen');
    else if (poll.status === 'verified') console.log('  Kode verificeret, venter paa godkendelse...');
    else if (poll.status === 'approved') { approved = true; break; }
    await new Promise((r) => setTimeout(r, 2000));
  }
  if (!approved) throw new Error('Ingen godkendelse inden for 5 minutter');

  const { accessToken, jar } = await session.complete();
  console.log('Token modtaget');

  const client = new KmdClient(new HttpClient({ jar }), accessToken);
  const profile = await client.getProfile();
  const customer = extractCustomers(profile)[0];
  const { id, number } = customerIdentity(customer);
  client.setCustomer(id, number);

  const meters = await client.getActiveMeters();
  const heat = meters.find((m) => classifyMeter(m) === 'heat');
  if (!heat) throw new Error('ingen varmemaaler');
  const ids = meterIds(heat);
  const unit = KmdClient.findEnergyUnit(heat.Units || []) || { Name: 'kWh' };
  const now = new Date();
  const from = new Date(now.getTime() - 10 * 864e5);

  const hourly = extractSeries(await client.getConsumptionTimeSeries({
    ...ids, unit, zoomLevel: ZOOM_HOUR, dateFrom: from, dateTo: now,
  }));
  report(`time (${unit.Name}), 10 doegn`, hourly);

  const daily = extractSeries(await client.getConsumptionTimeSeries({
    ...ids, unit, zoomLevel: ZOOM_DAY, dateFrom: from, dateTo: now,
  }));
  report(`doegn (${unit.Name}), 10 doegn`, daily);

  // Does the cooling endpoint accept hourly resolution?
  try {
    const cooling = await client.getCoolingInfo({
      measurementPointId: heat.MeasurementPointId,
      meterTypeId: heat.MeterTypeId,
      zoomLevel: ZOOM_HOUR,
      dateFrom: from,
      dateTo: now,
    });
    const rows = (cooling && cooling.CoolingData) || [];
    console.log('');
    console.log(`=== cooling zoom=time: ${rows.length} raekker ===`);
    if (rows.length) {
      const tail = rows.slice(-3);
      for (const r of tail) console.log('   ', JSON.stringify(r));
    }
  } catch (err) {
    console.log('');
    console.log('cooling zoom=time fejlede:', err.message);
  }
}

main().catch((err) => {
  console.error('FAILED:', err.message);
  process.exit(2);
});
