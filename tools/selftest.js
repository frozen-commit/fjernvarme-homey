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
  'lib/tariffs.js',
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
  if (!u.tariffs.length || u.tariffs[0].priceDkkPerKwh == null) throw new Error('takst mangler');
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

check('app.json: hver custom capability har sit eget ikon', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8'));
  const seen = new Map();
  for (const [cap, def] of Object.entries(manifest.capabilities || {})) {
    const rel = def.icon;
    if (!rel) throw new Error(`${cap}: mangler icon`);
    if (!rel.startsWith('/assets/')) throw new Error(`${cap}: icon skal ligge under /assets/ (${rel})`);
    const file = path.join(root, rel.replace(/^\//, ''));
    if (!fs.existsSync(file)) throw new Error(`${cap}: ${rel} findes ikke`);
    const svg = fs.readFileSync(file, 'utf8');
    if (!svg.includes('viewBox="0 0 24 24"')) throw new Error(`${cap}: ${rel} har ikke viewBox 0 0 24 24`);
    if (seen.has(rel)) throw new Error(`${cap} og ${seen.get(rel)} deler ikon (${rel})`);
    seen.set(rel, cap);
  }
});

check('settings/index.html: /homey.js + onHomeyReady', () => {
  const html = fs.readFileSync(path.join(root, 'settings/index.html'), 'utf8');
  if (!html.includes('src="/homey.js"')) throw new Error('mangler /homey.js script');
  if (!html.includes('function onHomeyReady')) throw new Error('mangler onHomeyReady');
  if (!html.includes('Homey.ready()')) throw new Error('kalder ikke Homey.ready()');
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

check('SVG-markup: datoer valideres og escapes i alle tre visninger', () => {
  for (const rel of [
    'settings/index.html',
    'widgets/history/public/index.html',
    'widgets/temperature/public/index.html',
  ]) {
    const html = fs.readFileSync(path.join(root, rel), 'utf8');
    if (!html.includes('function isoDay(')) throw new Error(`${rel}: mangler isoDay()`);
    if (!html.includes('function esc(')) throw new Error(`${rel}: mangler esc()`);
    if (!html.includes('esc(point.date)')) throw new Error(`${rel}: data-date escapes ikke`);
    if (html.includes("data-date=\"' + point.date")) throw new Error(`${rel}: rå dato i markup`);
  }
});

check('locales: samme nøgler og pladsholdere på dansk og engelsk, og koden bruger kun kendte nøgler', () => {
  const keys = (obj, prefix = '') =>
    Object.entries(obj).flatMap(([key, value]) =>
      typeof value === 'object' ? keys(value, `${prefix}${key}.`) : [`${prefix}${key}`]);
  const read = (lang) => keys(JSON.parse(fs.readFileSync(path.join(root, `locales/${lang}.json`), 'utf8'))).sort();
  const en = read('en');
  if (en.join() !== read('da').join()) throw new Error('locales/en.json og locales/da.json har ikke samme nøgler');
  const flat = (obj, prefix = '') =>
    Object.entries(obj).flatMap(([key, value]) =>
      typeof value === 'object' ? flat(value, `${prefix}${key}.`) : [[`${prefix}${key}`, value]]);
  const tokensOf = (lang) =>
    Object.fromEntries(flat(JSON.parse(fs.readFileSync(path.join(root, `locales/${lang}.json`), 'utf8')))
      .map(([key, text]) => [key, (text.match(/__[a-zA-Z]+__/g) || []).sort().join()]));
  const [daTokens, enTokens] = [tokensOf('da'), tokensOf('en')];
  for (const key of en) if (daTokens[key] !== enTokens[key]) throw new Error(`${key}: ikke samme pladsholdere på dansk og engelsk`);
  const code = ['app.js', 'api.js', ...fs.readdirSync(path.join(root, 'lib')).filter((f) => f.endsWith('.js')).map((f) => `lib/${f}`)];
  for (const rel of code) {
    const used = fs.readFileSync(path.join(root, rel), 'utf8').match(/(?<=')(?:status|error|detail|notify)\.[a-zA-Z]+(?=')/g) || [];
    for (const key of used) if (!en.includes(key)) throw new Error(`${rel}: ukendt nøgle ${key}`);
  }
  for (const id of ['history', 'temperature', 'now']) {
    const rel = `widgets/${id}/public/index.html`;
    const html = fs.readFileSync(path.join(root, rel), 'utf8');
    const used = html.match(/\b(?:widget|history|temperature|now)\.[a-zA-Z]+(?=['"])/g) || [];
    if (!used.length) throw new Error(`${rel}: bruger ingen oversættelser`);
    for (const key of used) if (!en.includes(key)) throw new Error(`${rel}: ukendt nøgle ${key}`);
    // The fallback texts in the widget must stay the same as in locales/en.json.
    const texts = JSON.parse(fs.readFileSync(path.join(root, 'locales/en.json'), 'utf8'));
    const english = (key) => key.split('.').reduce((node, part) => node[part], texts);
    const fallback = [
      ...html.matchAll(/^ {8}'([a-z]+\.[a-zA-Z]+)': '(.*)',$/gm),
      ...html.matchAll(/data-t="([^"]+)"[^>]*>([^<]*)</g),
      ...html.matchAll(/data-t-title="([^"]+)" title="([^"]*)"/g),
    ];
    if (!fallback.length) throw new Error(`${rel}: ingen engelsk standardtekst`);
    for (const [, key, text] of fallback) if (text !== english(key)) throw new Error(`${rel}: ${key} er ikke som i locales/en.json`);
  }
});

check('butiksmateriale: billedstørrelser og gennemsigtige previews', () => {
  const png = (rel) => {
    const buf = fs.readFileSync(path.join(root, rel));
    if (buf.slice(1, 4).toString() !== 'PNG') throw new Error(`${rel}: ikke en PNG`);
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), colorType: buf[25] };
  };
  const expected = {
    'assets/images/small.png': [250, 175],
    'assets/images/large.png': [500, 350],
    'assets/images/xlarge.png': [1000, 700],
    'drivers/fjernvarme/assets/images/small.png': [75, 75],
    'drivers/fjernvarme/assets/images/large.png': [500, 500],
    'drivers/fjernvarme/assets/images/xlarge.png': [1000, 1000],
  };
  for (const [rel, [w, h]] of Object.entries(expected)) {
    const img = png(rel);
    if (img.width !== w || img.height !== h) throw new Error(`${rel}: ${img.width}x${img.height}, forventet ${w}x${h}`);
  }
  for (const id of ['history', 'temperature', 'now']) {
    for (const mode of ['light', 'dark']) {
      const rel = `widgets/${id}/preview-${mode}.png`;
      const img = png(rel);
      if (img.width !== 1024 || img.height !== 1024) throw new Error(`${rel}: ${img.width}x${img.height}, forventet 1024x1024`);
      if (img.colorType !== 6) throw new Error(`${rel}: ingen alpha-kanal (gennemsigtig baggrund)`);
    }
  }
  for (const rel of ['assets/icon.svg', 'drivers/fjernvarme/assets/icon.svg']) {
    const svg = fs.readFileSync(path.join(root, rel), 'utf8');
    if (!svg.includes('viewBox="0 0 960 960"')) throw new Error(`${rel}: viewBox er ikke 960x960`);
  }
});

if (failures.length) {
  console.error(`\n${failures.length} fejl`);
  process.exit(1);
}
console.log('\nalle tjek ok');
