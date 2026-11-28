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

if (failures.length) {
  console.error(`\n${failures.length} fejl`);
  process.exit(1);
}
console.log('\nalle tjek ok');
