'use strict';

/**
 * Terminal login + structure probe for KMD Min Forsyning 2 (Struer Energi).
 *
 * Prints the MitID 4-digit code / QR hint, waits for approval, then dumps the
 * *shape* of the KMD API responses (keys, counts, units) so the sync mapping
 * can be verified. No tokens, addresses or customer numbers are printed.
 *
 * Usage:
 *   node tools/login-cli.js <mitid-bruger-id>            # login + probe
 *   node tools/login-cli.js <mitid-bruger-id> --token    # print token only
 */

const { MitidLoginSession } = require('../lib/nemlogin');
const { HttpClient } = require('../lib/http');
const { KmdClient, ZOOM_DAY, ZOOM_HOUR, extractSeries } = require('../lib/kmd');
const { classifyMeter, extractCustomers, customerIdentity, meterIds } = require('../lib/sync');

function shape(value, depth = 0) {
  if (value === null || value === undefined) return value === null ? 'null' : 'undefined';
  if (Array.isArray(value)) {
    return value.length ? [shape(value[0], depth + 1), `… ${value.length} items`] : [];
  }
  if (typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = depth >= 2 ? typeof v : shape(v, depth + 1);
    }
    return out;
  }
  return typeof value;
}

async function main() {
  const userId = process.argv[2];
  const tokenOnly = process.argv.includes('--token');
  if (!userId) {
    console.error('Usage: node tools/login-cli.js <mitid-bruger-id> [--token]');
    process.exit(1);
  }

  const session = new MitidLoginSession({
    mitidUserId: userId,
    plant: '460',
    utility: '0',
    log: (msg) => console.log('[login]', msg),
  });

  console.log('Starter MitID-login…');
  await session.start();

  let approved = false;
  const deadline = Date.now() + 300000;
  while (Date.now() < deadline) {
    const poll = await session.poll();
    if (poll.status === 'otp') console.log(`\n  MitID-kode: ${poll.otp}   <-- tast denne i MitID-appen\n`);
    else if (poll.status === 'qr') console.log('  QR anmodet – scan i MitID-appen (eller slå engangskoder til)');
    else if (poll.status === 'verified') console.log('  Kode verificeret, venter på godkendelse…');
    else if (poll.status === 'approved') { approved = true; break; }
    await new Promise((r) => setTimeout(r, 2000));
  }
  if (!approved) throw new Error('Ingen godkendelse inden for 5 minutter');

  console.log('Godkendt, henter token…');
  const { accessToken, jar } = await session.complete();
  console.log('Token modtaget, længde', accessToken.length);
  if (tokenOnly) {
    console.log(accessToken);
    return;
  }

  if (process.argv.includes('--months')) {
    const { HttpClient } = require('../lib/http');
    const { KmdClient, ZOOM_MONTH, ZOOM_DAY } = require('../lib/kmd');
    const { extractCustomers, customerIdentity, classifyMeter, meterIds } = require('../lib/sync');
    const http = new HttpClient({ jar });
    const client = new KmdClient(http, accessToken);
    const profile = await client.getProfile();
    const customer = extractCustomers(profile)[0];
    const { id, number } = customerIdentity(customer);
    client.setCustomer(id, number);
    const meters = await client.getActiveMeters();
    const heat = meters.find((m) => classifyMeter(m) === 'heat');
    const ids = meterIds(heat);
    const unit = KmdClient.findEnergyUnit(heat.Units || []) || { Name: 'kWh' };
    const now = new Date();
    const raw = await client.getConsumptionTimeSeries({
      ...ids, unit, zoomLevel: ZOOM_MONTH,
      dateFrom: new Date(Date.UTC(now.getUTCFullYear() - 2, 0, 1)), dateTo: now,
    });
    console.log('');
    console.log('=== monthly serie (' + unit.Name + ') ===');
    for (const series of (raw && raw.Series) || []) {
      console.log('serie keys:', Object.keys(series).join(','), '| punkter:', (series.Data || []).length);
      for (const pt of series.Data || []) {
        console.log('   ', pt.DateFrom, '->', pt.DateTo, '| value:', pt.Value, '| complete:', pt.IsComplete);
      }
    }
    return;
  }

  if (process.argv.includes('--sync')) {
    const { runSync } = require('../lib/sync');
    console.log('\n=== sync (samme kode som appen bruger) ===');
    const snapshot = await runSync({
      token: accessToken,
      jar,
      config: { plant: '460', utility: '0', priceDkkPerKwh: 0.65 },
      log: (msg) => console.log('[sync]', msg),
    });
    console.log(JSON.stringify(snapshot, null, 2));
    return;
  }

  const http = new HttpClient({ jar });
  const client = new KmdClient(http, accessToken);

  const profile = await client.getProfile();
  console.log('\n=== profile ===');
  console.log(JSON.stringify(shape(profile), null, 2).slice(0, 2500));

  const customers = extractCustomers(profile);
  console.log(`\nkundeforhold: ${customers.length}`);

  let meters = [];
  const tried = [];
  if (customers.length) {
    for (const [idx, customer] of customers.entries()) {
      const { id, number } = customerIdentity(customer);
      client.setCustomer(id, number);
      try {
        const found = await client.getActiveMeters();
        tried.push({ idx: idx + 1, count: found.length, kinds: found.map(classifyMeter) });
        if (found.some((m) => classifyMeter(m) === 'heat')) {
          meters = found;
          break;
        }
        if (!meters.length) meters = found;
      } catch (err) {
        tried.push({ idx: idx + 1, error: err.message });
      }
    }
  } else {
    meters = await client.getActiveMeters();
  }
  console.log('meter-forsøg:', JSON.stringify(tried));
  console.log(`målere: ${meters.length}`);

  for (const meter of meters) {
    const kind = classifyMeter(meter);
    const units = (meter.Units || []).map((u) => (u ? `${u.Name}${u.Decimals != null ? '' : ''}` : '?'));
    console.log(`\n--- meter ${kind} ---`);
    console.log('keys:', Object.keys(meter).join(', '));
    console.log('units:', units.join(', '));
    console.log('shape:', JSON.stringify(shape(meter)).slice(0, 900));

    if (process.argv.includes('--deep')) {
      const ids = meterIds(meter);
      const now = new Date();
      const from = new Date(now.getTime() - 10 * 864e5);
      for (const unit of meter.Units || []) {
        for (const [label, zoom] of [['day', ZOOM_DAY], ['hour', ZOOM_HOUR]]) {
          try {
            const raw = await client.getConsumptionTimeSeries({
              ...ids,
              unit,
              zoomLevel: zoom,
              dateFrom: from,
              dateTo: now,
            });
            const series = extractSeries(raw);
            console.log(`  ${unit.Name}/${label}: ${series.length} punkter; keys=${series[0] ? Object.keys(series[0]).join(',') : '-'}`);
            if (series.length) {
              const tail = series.slice(-3).map((p) => ({ ...p }));
              console.log('    sidste:', JSON.stringify(tail));
            }
          } catch (err) {
            console.log(`  ${unit.Name}/${label}: FEJL ${err.message}`);
          }
        }
      }
    }
  }

  const balance = await client.getBalance().catch((e) => ({ error: e.message }));
  console.log('\n=== balance ===');
  console.log(JSON.stringify(shape(balance)).slice(0, 800));

  const period = await client.getCurrentSettlementPeriod().catch((e) => ({ error: e.message }));
  console.log('\n=== settlement period ===');
  console.log(JSON.stringify(shape(period)).slice(0, 800));
}

main().catch((err) => {
  console.error('FAILED:', err.message);
  process.exit(2);
});
