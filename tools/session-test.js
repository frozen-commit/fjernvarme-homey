'use strict';

/**
 * End-to-end probe: stored identity session -> silent OIDC -> KMD API.
 *
 * Usage: node tools/session-test.js <cookies.json> [plant] [utility]
 * Prints only counts/units; never cookie or token values.
 */

const fs = require('fs');
const { CookieJar, HttpClient } = require('../lib/http');
const { getAccessToken } = require('../lib/auth');
const { KmdClient, ZOOM_DAY, ZOOM_HOUR, extractSeries } = require('../lib/kmd');

async function main() {
  const cookiesPath = process.argv[2];
  const plant = process.argv[3] || '460';
  const utility = process.argv[4] || '0';
  if (!cookiesPath) {
    console.error('Usage: node tools/session-test.js <cookies.json> [plant] [utility]');
    process.exit(1);
  }
  const data = JSON.parse(fs.readFileSync(cookiesPath, 'utf8'));
  const jar = new CookieJar();
  for (const [host, cookies] of Object.entries(data)) {
    for (const [name, value] of Object.entries(cookies)) {
      jar.set(host, { name, value });
    }
  }
  console.log('cookies:', JSON.stringify(jar.names()));

  const token = await getAccessToken({ jar, plant, utility });
  console.log('token: OK, length', token.length, 'prefix', token.slice(0, 12) + '...');

  const http = new HttpClient({ jar });
  const client = new KmdClient(http, token);

  const profile = await client.getProfile();
  console.log('profile keys:', profile && typeof profile === 'object' ? Object.keys(profile).join(', ') : typeof profile);

  const meters = await client.getActiveMeters();
  console.log('meters:', meters.length);
  for (const m of meters) {
    const units = (m.Units || []).map((u) => u && u.Name).filter(Boolean);
    console.log(
      `  - id=${m.Id} mp=${m.MeasurementPointId || m.MeasurementPointID || '?'} name=${JSON.stringify(
        m.Name || m.Description || '',
      )} units=[${units.join(', ')}]`,
    );
  }

  if (meters.length) {
    const meter = meters[0];
    const units = meter.Units || [];
    const energy = KmdClient.findEnergyUnit(units);
    const factor = KmdClient.energyFactor(energy);
    const to = new Date();
    const from = new Date(Date.now() - 7 * 24 * 3600 * 1000);
    const raw = await client.getConsumptionTimeSeries({
      installationId: meter.InstallationId || meter.InstallationID || meter.Id,
      measurementPointId: meter.MeasurementPointId || meter.MeasurementPointID,
      unit: energy,
      zoomLevel: ZOOM_DAY,
      dateFrom: from,
      dateTo: to,
    });
    const series = extractSeries(raw);
    console.log('daily series points:', series.length, 'unit:', energy && energy.Name, 'factor:', factor);
    const tail = series.slice(-6);
    for (const pt of tail) {
      console.log(`  ${pt.DateFrom} value=${pt.Value} kWh=${(Number(pt.Value || 0) * factor).toFixed(3)} complete=${pt.IsComplete}`);
    }

    const hourly = await client.getConsumptionTimeSeries({
      installationId: meter.InstallationId || meter.InstallationID || meter.Id,
      measurementPointId: meter.MeasurementPointId || meter.MeasurementPointID,
      unit: energy,
      zoomLevel: ZOOM_HOUR,
      dateFrom: new Date(Date.now() - 2 * 24 * 3600 * 1000),
      dateTo: to,
    });
    console.log('hourly series points:', extractSeries(hourly).length);
  }

  const balance = await client.getBalance().catch((e) => ({ error: e.message }));
  console.log('balance:', JSON.stringify(balance).slice(0, 300));

  const period = await client.getCurrentSettlementPeriod().catch((e) => ({ error: e.message }));
  console.log('settlement period:', JSON.stringify(period).slice(0, 300));
}

main().catch((err) => {
  console.error('FAILED:', err.name, err.message);
  if (err.name === 'AuthRequiredError') console.error('  -> sessionen er ikke logget ind (login-formular returneret)');
  process.exit(1);
});
