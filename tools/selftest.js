'use strict';

/**
 * Load every module that does not need the Homey runtime and check basic
 * exports. Catches wrong relative require paths (a bug that only shows up on a
 * device, not in `homey app validate`).
 *
 * Run: node tools/selftest.js
 */

const path = require('path');
const fs = require('fs');

const root = path.join(__dirname, '..');
const failures = [];

function check(label, fn) {
  try {
    fn();
    console.log('ok   ', label);
  } catch (err) {
    failures.push({ label, error: err.message });
    console.log('FAIL ', label, '-', err.message);
  }
}

const modules = [
  'lib/http.js',
  'lib/auth.js',
  'lib/kmd.js',
  'lib/discovery.js',
  'lib/nemlogin.js',
  'lib/qr.js',
  'lib/sync.js',
  'lib/utilities.js',
  'lib/mitid/srp.js',
  'lib/mitid/client.js',
  'lib/vendor/qrcode.js',
];

for (const rel of modules) {
  check(rel, () => {
    const mod = require(path.join(root, rel));
    if (!mod || (typeof mod === 'object' && Object.keys(mod).length === 0)) {
      throw new Error('modulet eksporterer intet');
    }
  });
}

check('lib/utilities: Struer findes med login og takst', () => {
  const { byId } = require(path.join(root, 'lib/utilities'));
  const u = byId('struer-energi');
  if (!u) throw new Error('struer-energi mangler i listen');
  if (!u.login || !u.login.utilityCode) throw new Error('login-parametre mangler');
  if (!u.tariff || u.tariff.priceDkkPerKwh == null) throw new Error('takst mangler');
});

check('lib/qr: genererer SVG data-uri', () => {
  const { framesToDataUris } = require(path.join(root, 'lib/qr'));
  const uris = framesToDataUris([{ v: 1, p: 1, t: 2, h: 'abc', uc: 1 }]);
  if (!uris.length || !uris[0].startsWith('data:image/svg+xml;base64,')) throw new Error('ugyldig data-uri');
});

check('app.json: alle driver-capabilities er deklareret', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8'));
  const declared = new Set(Object.keys(manifest.capabilities || {}));
  const builtin = new Set(['measure_temperature', 'meter_water', 'meter_power', 'measure_power', 'alarm_generic']);
  for (const driver of manifest.drivers || []) {
    for (const cap of driver.capabilities || []) {
      if (builtin.has(cap)) continue;
      if (!declared.has(cap)) throw new Error(`${driver.id}: capability '${cap}' er ikke deklareret i app.json`);
    }
  }
});

check('settings/index.html: /homey.js + onHomeyReady', () => {
  const html = fs.readFileSync(path.join(root, 'settings/index.html'), 'utf8');
  if (!html.includes('src="/homey.js"')) throw new Error('mangler /homey.js script');
  if (!html.includes('function onHomeyReady')) throw new Error('mangler onHomeyReady');
  if (!html.includes('Homey.ready()')) throw new Error('kalder ikke Homey.ready()');
});

check('lib/sync: neutralReturnTemp følger fremløbskurven', () => {
  const { neutralReturnTemp } = require(path.join(root, 'lib/sync'));
  const { byId } = require(path.join(root, 'lib/utilities'));
  const tariff = byId('struer-energi').tariff;
  if (!Array.isArray(tariff.neutralCurve)) throw new Error('Struer-taksten mangler neutralCurve');
  const cases = [
    [60, 34],
    [62.8, 33],
    [68, 31],
    [80, 31],
  ];
  for (const [flow, expected] of cases) {
    const got = neutralReturnTemp(tariff, flow);
    if (got !== expected) throw new Error(`fremløb ${flow} gav ${got}, forventede ${expected}`);
  }
  if (neutralReturnTemp(null, 60) !== null) throw new Error('uden takst skal give null');
  if (neutralReturnTemp({ bonusTemp: 33, penaltyTemp: 35 }, 60) !== 34) {
    throw new Error('fallback til midten af båndet virker ikke');
  }
});

check('lib/history: merge og vindue', () => {
  const { mergeDaily, historyWindow } = require(path.join(root, 'lib/history'));
  const merged = mergeDaily(
    [{ date: '2026-11-20', kwh: 10 }, { date: '2026-11-21', kwh: 11 }],
    [{ date: '2026-11-21', kwh: 12 }, { date: '2026-11-22', kwh: 13 }],
  );
  if (merged.length !== 3) throw new Error(`merge gav ${merged.length} punkter`);
  if (merged[1].kwh !== 12) throw new Error('ny værdi vandt ikke');
  const full = historyWindow({ lastFetchedAt: null, dataSince: '2026-10' });
  if (full.toISOString().slice(0, 7) !== '2026-10') throw new Error('fuld hentning starter ikke ved dataSince');
  const inc = historyWindow({ lastFetchedAt: '2026-11-28T10:00:00Z', dataSince: '2026-10' });
  if (inc.toISOString().slice(0, 10) !== '2026-11-24') throw new Error(`inkrementel overlap forkert: ${inc.toISOString()}`);
});

check('lib/sync: rundings-helper er hoisted (bruges før økonomi-afsnittet)', () => {
  const source = fs.readFileSync(path.join(root, 'lib/sync.js'), 'utf8');
  if (!/function roundValue\(/.test(source)) throw new Error('roundValue mangler som funktionsdeklaration');
  const historyBlock = source.indexOf('kwh: roundValue(');
  const constAlias = source.indexOf('const round = roundValue;');
  if (historyBlock === -1) throw new Error('history-blokken bruger ikke roundValue');
  if (constAlias !== -1 && historyBlock > constAlias) throw new Error('history-blokken ligger efter const-aliaset');
});

check('app.js: alle flow-kort i app.json er koblet op', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8'));
  const flow = manifest.flow || {};
  const appSource = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  const ids = [];
  for (const group of ['triggers', 'conditions', 'actions']) {
    for (const card of flow[group] || []) ids.push(card.id);
  }
  if (!ids.length) throw new Error('ingen flow-kort i app.json');
  for (const id of ids) {
    if (!appSource.includes("'" + id + "'")) throw new Error(`flow-kortet '${id}' bruges ikke i app.js`);
  }
  if (appSource.includes('getDeviceTriggerCard')) {
    throw new Error('getDeviceTriggerCard bruges, men kortene er deklareret som app-triggere (brug getTriggerCard)');
  }
});

if (failures.length) {
  console.error(`\n${failures.length} fejl`);
  process.exit(1);
}
console.log('\nalle tjek ok');
