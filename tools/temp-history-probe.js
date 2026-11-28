'use strict';

/**
 * How much daily cooling (return/flow temperature) does KMD actually return?
 *
 * The chart can only plot a per-day temperature line if the cooling endpoint
 * gives one row per day over a long range, so measure that before building it.
 *
 * Usage: node tools/temp-history-probe.js <mitid-bruger-id>
 */

const { MitidLoginSession } = require('../lib/nemlogin');
const { HttpClient } = require('../lib/http');
const { KmdClient, ZOOM_DAY } = require('../lib/kmd');
const { classifyMeter, extractCustomers, customerIdentity } = require('../lib/sync');

function day(value) {
  return String(value || '').slice(0, 10);
}

async function main() {
  const userId = process.argv[2];
  if (!userId) {
    console.error('Usage: node tools/temp-history-probe.js <mitid-bruger-id>');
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

  for (const days of [21, 70]) {
    const now = new Date();
    const from = new Date(now.getTime() - days * 864e5);
    const raw = await client.getCoolingInfo({
      measurementPointId: heat.MeasurementPointId,
      meterTypeId: heat.MeterTypeId,
      zoomLevel: ZOOM_DAY,
      dateFrom: from,
      dateTo: now,
    });
    const rows = (raw && raw.CoolingData) || [];
    console.log('');
    console.log(`=== cooling ${days} dage: ${rows.length} raekker (raw keys: ${Object.keys(raw || {}).join(',')}) ===`);
    let usable = 0;
    for (const row of rows) {
      const ret = Number(row.DegreesOut);
      const flow = Number(row.DegreesIn);
      const ok = Number.isFinite(ret) && ret > 5 && ret < 95 && Number.isFinite(flow) && flow > 20 && flow > ret;
      if (ok) usable += 1;
      console.log(
        `   ${day(row.DateFrom || row.Date || row.Period)}  retur=${row.DegreesOut}  frem=${row.DegreesIn}  flow=${row.Flow}  energi=${row.Energy}  ${ok ? '' : '(ubrugelig)'}`,
      );
    }
    console.log(`   brugbare raekker: ${usable}/${rows.length}`);
  }
}

main().catch((err) => {
  console.error('FAILED:', err.message);
  process.exit(2);
});
