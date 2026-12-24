'use strict';

// E|Forsyning. Every value here is invented; only the shape follows a real answer
// from Fjernvarme Horsens (December 2026).

const test = require('node:test');
const assert = require('node:assert/strict');

const http = require('../../lib/http');
const api = require('../../api');
const { accessHash, danishNumber, dailyPoints, loginId, parseReadings } = require('../../lib/eforsyning');
const { runEforsyningSync, yearsToRead } = require('../../lib/eforsyning-sync');
const { byId } = require('../../lib/utilities');
const { priceDay } = require('../../lib/tariffs');
const { createApp } = require('./helpers');

const USER = '90000123';
const PIN = 'invented-pin';
const TOKEN = 'ABCDEF0123456789ABCDEF0123456789';
const HASH = accessHash(PIN, TOKEN);
const PERSON = 'Testperson';
const SERVER = 'https://apiapp.example.invalid/horsens/';
const HORSENS = byId('fjernvarme-horsens');
const config = { utilityId: HORSENS.id };
const DAY_MS = 864e5;

const at = (t, date) => {
  t.mock.timers.reset();
  t.mock.timers.enable({ apis: ['Date'], now: new Date(`${date}T10:00:00Z`) });
};
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.02, `${actual} != ${expected}`);
const dmy = (iso) => iso.split('-').reverse().join('-');
const addDays = (iso, days) => new Date(Date.parse(iso) + days * DAY_MS).toISOString().slice(0, 10);
const comma = (value, decimals = 3) => value.toFixed(decimals).replace('.', ',');

function line(from, to, { eng = '0,050', unit = 'MWh', m3 = '2,000', ret = '30,3675', fwd = '52,2243', exp = '39', cooling = '21,5104' } = {}) {
  return {
    FraDatoStr: dmy(from),
    TilDatoStr: dmy(to),
    Tempfrem: fwd,
    TempRetur: ret,
    Forv_Retur: exp,
    Afkoling: cooling,
    AflType: '30',
    Pris: '0',
    TForbrugsTaellevaerk: [
      { IndexNavn: 'ENG1', Enhed_Txt: unit, Forbrug: eng },
      { IndexNavn: 'M3', Enhed_Txt: 'm³', Forbrug: m3 },
      { IndexNavn: 'ENG2', Enhed_Txt: 'M3*TF', Forbrug: '104,000' },
      { IndexNavn: 'TV2', Enhed_Txt: 'M3*TF', Forbrug: '60,000' },
      { IndexNavn: 'TIME_', Enhed_Txt: 'Timer', Forbrug: '24' },
    ],
  };
}
const answer = (lines) => ({ ForbrugsLinjer: { AntLinjer: String(lines.length), TForbrugsLinje: lines } });
const days = (from, to, options) => {
  const lines = [];
  for (let day = from; day < to; day = addDays(day, 1)) lines.push(line(day, addDays(day, 1), typeof options === 'function' ? options(day) : options));
  return lines;
};

/** A stand-in server. `forbrug({ year, filter, body })` returns a getforbrug answer. */
function stubServer(t, options = {}) {
  const calls = [];
  const state = {
    result: 1,
    token: TOKEN,
    aarsmaerke: { aarsmaerke: 2026, aarsmaerke_start: '01-07-2026', aarsmaerke_slut: '30-06-2027' },
    installations: [{ AktivNr: 1, InstallationNr: 1, ForbrugerNr: USER, Adresse: 'Testvej 1', ITP: 'Fjernvarme / FJV', ItpForkortelse: 'FJV', 'Målertype': 'Testmåler', 'MålerNr': '555' }],
    indflyttet: '01-01-2015',
    // Real lines start on the last day of the previous accounting year.
    forbrug: ({ year }) => answer(year === 2026 ? days('2026-06-30', '2026-12-23') : year === 2025 ? days('2025-06-30', '2026-06-30') : []),
    ...options,
  };
  t.mock.method(http, 'rawRequest', async (url, { method, body, headers }) => {
    const { pathname, searchParams } = new URL(url);
    const step = pathname.split('/').pop();
    const sent = body ? JSON.parse(body) : null;
    calls.push({ url, method, step, body: sent, headers });
    if (state.fail) {
      const failed = state.fail({ url, step, body: sent });
      if (failed) return failed;
    }
    const reply = (value) => ({ status: 200, headers: {}, setCookie: [], text: JSON.stringify(value) });
    if (step === 'GetVaerkerMedEforsyningerForTekniker') {
      return reply([{ forsyningId: 'other', appServerUri: 'https://other.invalid/x/' }, { forsyningId: HORSENS.eforsyning.supplierId.toLowerCase(), appServerUri: ` ${SERVER}` }]);
    }
    if (pathname.includes('getsecuritytoken')) return reply({ Token: state.token });
    if (pathname.includes('/system/login/')) return reply({ Result: step === accessHash(PIN, state.token) ? state.result : 0 });
    assert.equal(searchParams.get('id'), HASH);
    if (step === 'getebrugerinfo') return reply({ id: 77, navn: PERSON, email: 'person@example.invalid', indflyttet: state.indflyttet });
    if (step === 'FindInstallationer') return reply({ Installationer: state.installations });
    if (step === 'getaktuelaarsmaerke') return reply(state.aarsmaerke);
    if (step === 'getforbrug') return reply(state.forbrug({ year: sent.AarsMaerke, filter: sent.Aflaesningsfilter, body: sent }));
    throw new Error(`unexpected call: ${step}`);
  });
  return { calls, state };
}

const sync = (options = {}) =>
  runEforsyningSync({ config, utility: HORSENS, credentials: { user: USER, pin: PIN }, retryDelays: [], ...options });

test('the login follows the confirmed protocol', async (t) => {
  at(t, '2026-12-23');
  const { calls } = stubServer(t);
  await sync();
  assert.equal(accessHash('1234', 'abc'), 'd41c95c2d62877a31379e6cb6903787e');
  assert.equal(calls[1].url, `${SERVER}system/getsecuritytoken/project/app/consumer/${USER}`);
  assert.equal(calls[2].url, `${SERVER}system/login/project/app/consumer/${USER}/installation/1/id/${HASH}`);
  const forbrug = calls.filter((call) => call.step === 'getforbrug');
  assert.deepEqual(forbrug.map((call) => call.body.AarsMaerke), [2026, 2025]);
  assert.equal(forbrug[0].url, `${SERVER}api/getforbrug?id=${HASH}&unr=${USER}&anr=1&inr=1`);
  assert.equal(Object.keys(forbrug[0].body).length, 17);
  assert.equal(forbrug[0].body.Aflaesningsfilter, 'afDagsvis');
  assert.ok(calls.every((call) => call.headers['X-Session-ID'] && call.headers['X-Correlation-ID']));
  assert.deepEqual(loginId(' 12 34 '), { kind: 'consumer', id: '1234' });
  assert.deepEqual(loginId('Navn@Example.dk'), { kind: 'euser', id: 'navn@example.dk' });
});

test('Danish numbers', () => {
  const cases = [['1,234', 1.234], ['1.234,56', 1234.56], ['30,3675048355899', 30.3675048355899], ['39', 39], ['0', 0], ['-0,5', -0.5], ['1.234.567', 1234567], [2.5, 2.5], ['', null], [null, null], ['-', null], ['1,2,3', null]];
  for (const [text, number] of cases) assert.equal(danishNumber(text), number, String(text));
});

test('a snapshot in the shared format, with the calendar year from two accounting years', async (t) => {
  at(t, '2026-12-23');
  stubServer(t);
  const { snapshot, server, installations } = await sync({ config: { ...config, areaM2: 100 } });
  const { heat, temps, circulation, economy, annual, history } = snapshot;
  assert.equal(server, SERVER);
  assert.equal(installations.length, 1);
  assert.equal(heat.latestDay, '2026-12-22'); // the line 22-12 to 23-12
  near(heat.kwhLastDay, 50);
  near(heat.kwhMonth, 22 * 50);
  near(heat.kwhYear, 356 * 50); // 1 January to 22 December, across 30 June
  assert.equal(snapshot.dataSince, '2025-06');
  assert.equal(history.length, 541);
  assert.equal(new Set(history.map((point) => point.date)).size, 541);
  assert.deepEqual(history.at(-1), { date: '2026-12-22', kwh: 50, complete: true, ret: 30.4, fwd: 52.2, exp: 39, m3: 2 });
  assert.equal(temps.expectedReturnTemp, 39);
  assert.equal(temps.cooling, 21.5);
  assert.ok(!('measuredExpected' in temps));
  near(circulation.m3Month, 44);
  near(circulation.m3Year, 712);
  assert.equal(snapshot.balance, null);
  // 8.6 °C below the expected 39 °C, at 1 % per °C
  assert.equal(economy.motivationDkkPerKwh, 0.0589);
  near(economy.costDay, 50 * (0.685 - 0.0589));
  near(economy.costMonth, 22 * 50 * (0.685 - 0.0589));
  near(economy.costYear, 356 * 50 * (0.685 - 0.0589));
  assert.equal(annual.costYearConsumption, economy.costYear);
  near(annual.fixedFeeYear, 825 + 100 * 30.625);
});

test('January: the new tariff, and the accounting year that started in July', async (t) => {
  at(t, '2027-01-03');
  stubServer(t, { forbrug: ({ year }) => answer(year === 2026 ? days('2026-06-30', '2027-01-03') : days('2025-06-30', '2026-06-30')) });
  const { snapshot } = await sync();
  near(snapshot.heat.kwhYear, 100);
  near(snapshot.economy.costYear, 100 * (0.705 - 0.0606)); // 8.6 °C bonus at the 2027 price
});

test('energy units come from the line, and an unknown one stops the sync', () => {
  const kwh = (eng, unit) => parseReadings(answer([line('2026-12-01', '2026-12-02', { eng, unit })]))[0].kwh;
  near(kwh('0,050', 'MWh'), 50);
  near(kwh('50,000', 'kWh'), 50);
  near(kwh('0,180', 'GJ'), 50);
  assert.throws(() => kwh('5', 'Gcal'), /energienhed/);
});

test('no lines is a valid answer, a changed format is not', () => {
  for (const raw of [answer([]), { ForbrugsLinjer: { AntLinjer: '0' } }, { response: 'Opslag på årsmærke fejlede' }]) {
    assert.deepEqual(parseReadings(raw), []);
  }
  const good = line('2026-12-01', '2026-12-02');
  const bad = [
    null,
    [],
    {},
    { ForbrugsLinjer: { AntLinjer: '3' } },
    answer([{ ...good, TilDatoStr: '2026-12-02' }]),
    answer([{ ...good, TForbrugsTaellevaerk: [{ IndexNavn: 'M3', Enhed_Txt: 'm³', Forbrug: '1' }] }]),
    answer([line('2026-12-01', '2026-12-02', { eng: 'x' })]),
  ];
  for (const raw of bad) assert.throws(() => parseReadings(raw), /ændret svarformat/, JSON.stringify(raw));
  // one line or counter sent as an object instead of a list
  const single = { ...good, TForbrugsTaellevaerk: good.TForbrugsTaellevaerk[0] };
  assert.equal(parseReadings({ ForbrugsLinjer: { AntLinjer: '1', TForbrugsLinje: single } }).length, 1);
});

test('lines over several days keep the total and are never the latest day', () => {
  const points = dailyPoints(parseReadings(answer([
    line('2026-12-01', '2026-12-02'),
    line('2026-12-02', '2026-12-05', { eng: '0,150', m3: '6,000' }),
    // a meter change: two lines on one day
    line('2026-12-05', '2026-12-05', { eng: '0,020', m3: '1,000' }),
    line('2026-12-05', '2026-12-06', { eng: '0,030', m3: '1,000' }),
  ])));
  assert.deepEqual(points.map((point) => [point.date, Math.round(point.kwh), point.m3, point.complete]), [
    ['2026-12-01', 50, 2, true],
    ['2026-12-02', 50, 2, false],
    ['2026-12-03', 50, 2, false],
    ['2026-12-04', 50, 2, false],
    ['2026-12-05', 50, 2, true],
  ]);
});

test('a utility with month lines only still gets its totals', async (t) => {
  at(t, '2026-12-23');
  const month = (from, to) => line(from, to, { eng: comma(((Date.parse(to) - Date.parse(from)) / DAY_MS) * 0.05) });
  stubServer(t, {
    forbrug: ({ year, filter }) => answer(year === 2026 && filter === 'afMaanedsvis' ? [month('2026-10-31', '2026-11-30'), month('2026-11-30', '2026-12-23')] : []),
  });
  const { heat, economy } = (await sync()).snapshot;
  near(heat.kwhMonth, 22 * 50);
  assert.equal(heat.kwhLastDay, null);
  assert.equal(economy.costDay, null);
});

test('missing m³ is missing, not 0', async (t) => {
  at(t, '2026-12-23');
  stubServer(t, { forbrug: ({ year }) => answer(year === 2026 ? days('2026-12-01', '2026-12-23', { m3: '' }) : []) });
  const { snapshot } = await sync();
  assert.equal(snapshot.circulation, null);
  assert.ok(snapshot.history.every((point) => !('m3' in point)));
});

test('which accounting years are read', () => {
  const start = Date.UTC(2026, 6, 1);
  const end = Date.UTC(2027, 5, 30);
  assert.deepEqual(yearsToRead({ year: 2026, start, end }, null, '2026-12-23'), [2026, 2025]);
  assert.deepEqual(yearsToRead({ year: 2026, start, end }, Date.UTC(2026, 8, 1), '2026-12-23'), [2026]);
  assert.deepEqual(yearsToRead({ year: 2026, start, end }, null, '2027-07-02'), [2027, 2026, 2025]);
  assert.deepEqual(yearsToRead({ year: 2026, start: null, end: null }, null, '2026-12-23'), [2026, 2025]);
});

test('an empty current year fails, instead of showing only the old one', async (t) => {
  at(t, '2026-12-23');
  const { state } = stubServer(t, { forbrug: ({ year }) => (year === 2026 ? { response: 'fejl' } : answer(days('2025-06-30', '2026-06-30'))) });
  await assert.rejects(sync(), /ingen målinger for regnskabsåret 2026/);
  at(t, '2026-07-03');
  assert.equal((await sync()).snapshot.heat.latestDay, '2026-06-29');
  // a server that answers every year with the same lines
  at(t, '2026-12-23');
  state.forbrug = () => answer(days('2026-12-01', '2026-12-23'));
  near((await sync()).snapshot.heat.kwhMonth, 22 * 50);
});

test('several installations: one heating installation is chosen, otherwise the user chooses', async (t) => {
  at(t, '2026-12-23');
  const heat = { AktivNr: 1, InstallationNr: 1, ForbrugerNr: USER, Adresse: 'Testvej 1', ITP: 'Fjernvarme / FJV' };
  const { state, calls } = stubServer(t, { installations: [{ ...heat, InstallationNr: 9, ITP: 'Vand' }, heat] });
  const inr = () => new URL(calls.filter((call) => call.step === 'getforbrug').at(-1).url).searchParams.get('inr');
  await sync();
  assert.equal(inr(), '1');
  state.installations = [heat, { ...heat, InstallationNr: 2 }];
  await assert.rejects(sync(), (err) => {
    assert.match(err.message, /flere installationer/);
    assert.deepEqual(err.installations.map((item) => item.key), ['1-1', '1-2']);
    assert.doesNotMatch(JSON.stringify(err.installations), /Testvej|90000123/);
    return true;
  });
  await sync({ credentials: { user: USER, pin: PIN, installation: '1-2' } });
  assert.equal(inr(), '2');
  await assert.rejects(sync({ credentials: { user: USER, pin: PIN, installation: '1-7' } }), /findes ikke længere/);
});

test('the known server is used when the public list is down', async (t) => {
  at(t, '2026-12-23');
  stubServer(t, { fail: ({ step }) => step.startsWith('GetVaerker') && { status: 503, text: '' } });
  await assert.rejects(sync(), /HTTP 503/);
  assert.ok((await sync({ server: SERVER })).snapshot);
});

test("the day's own expected return temperature replaces the curve, but not the user's limits", () => {
  const curve = { price: 0.685, perK: 0.01, low: 37, high: 37, curve: [[50, 40], [75, 33]] };
  const { motivationFor, expectedReturn } = require('../../lib/tariffs');
  assert.equal(expectedReturn(curve, 52, 39), 39);
  assert.equal(motivationFor(curve, 36, 52, 39), 0.03);
  assert.equal(motivationFor({ ...curve, low: 30, high: 40, curve: null }, 36, 52, 39), 0);
  // Horsens: 9 °C below at 1 % of 0.685
  assert.equal(priceDay(config, { date: '2026-12-10', kwh: 50, ret: 30, fwd: 52, exp: 39 }).motivation, 0.0617);
});

// ---------------------------------------------------------------- in the app

const saved = { utilityId: HORSENS.id, user: USER, pin: PIN, installation: '' };
async function eforsyningApp(t, settings = {}) {
  const context = await createApp({ config, eforsyning: saved, ...settings });
  const logs = [];
  const { app } = context;
  app.log = (...args) => logs.push(args.map(String).join(' '));
  app.error = (...args) => logs.push(args.map((arg) => (arg && arg.stack) || String(arg)).join(' '));
  t.after(() => app.onUninit());
  return { ...context, logs, homey: { ...app.homey, app } };
}
const settled = async (app) => {
  while (app._syncing) await new Promise((resolve) => setImmediate(resolve));
};

test('secrets and personal data stay out of the snapshot, the settings view, the log and errors', async (t) => {
  at(t, '2026-12-23');
  const { state } = stubServer(t);
  const { app, store, fired, logs, homey } = await eforsyningApp(t);
  const secrets = new RegExp([PIN, TOKEN, HASH, USER, PERSON, 'example.invalid', 'Testvej'].join('|'), 'i');
  await app.syncEforsyning();
  assert.equal(app.status.state, 'ok');
  assert.doesNotMatch(JSON.stringify([store.snapshot, store.status, store.config, await api.state({ homey })]), secrets);
  // Only the login itself holds the number and PIN; the hash and token are nowhere.
  assert.doesNotMatch(JSON.stringify(store), new RegExp([TOKEN, HASH, PERSON].join('|')));

  const failures = [
    ({ url }) => { if (/login|getsecuritytoken|getforbrug/.test(url)) throw new Error(`Timeout after 30000 ms: ${url}`); },
    ({ step, url }) => step === 'getforbrug' && { status: 404, text: url },
    ({ step, url }) => step === 'getebrugerinfo' && { status: 200, text: `<html>${url} ${PERSON}` },
    ({ url }) => /system\/login/.test(url) && { status: 302, headers: { location: url }, text: '' },
  ];
  for (const fail of failures) {
    state.fail = fail;
    await assert.rejects(app.syncEforsyning());
    assert.equal(app.status.state, 'error');
    assert.doesNotMatch(JSON.stringify([app.status, fired, await api.state({ homey })]), secrets);
  }
  assert.ok(logs.length);
  assert.doesNotMatch(logs.join('\n'), secrets);
  assert.ok(store.snapshot.heat.kwhYear > 0, 'the old figures are kept');
});

test('the settings view saves, syncs and deletes the login', async (t) => {
  at(t, '2026-12-23');
  stubServer(t);
  const { app, store, homey } = await eforsyningApp(t, { eforsyning: undefined });
  assert.match((await api.eforsyningSync({ homey, body: {} })).error, /mangler/);
  assert.match((await api.eforsyningSync({ homey, body: { user: USER } })).error, /Udfyld/);
  assert.deepEqual(await api.eforsyningSync({ homey, body: { user: ' 9000 0123', pin: PIN } }), { ok: true });
  assert.equal(app.status.state, 'syncing');
  assert.match((await api.eforsyningSync({ homey, body: {} })).error, /kører allerede/);
  await settled(app);
  assert.equal(app.status.state, 'ok');
  assert.deepEqual((await api.state({ homey })).eforsyning, {
    active: true, saved: true, userEnding: '123', installation: '', installations: [{ key: '1-1', label: 'Installation 1 · aktiv 1 · Fjernvarme / FJV · Testmåler' }],
  });
  assert.match((await api.eforsyningSync({ homey, body: { user: '90000999' } })).error, /webpinkoden/);
  await api.eforsyningClear({ homey });
  assert.equal(store.eforsyning, undefined);
  assert.ok(store.snapshot);
});

test('the PIN is deleted when another utility is chosen, and MitID is refused for this one', async (t) => {
  const { app, store } = await eforsyningApp(t);
  await assert.rejects(app.startLogin(), /webpinkode/);
  await app.setConfig({ areaM2: 100, utilityId: HORSENS.id });
  assert.ok(store.eforsyning);
  await app.setConfig({ utilityId: 'struer-energi' });
  assert.equal(store.eforsyning, undefined);
});

test("another account's history is not mixed in", async (t) => {
  at(t, '2026-12-23');
  stubServer(t);
  const old = { fetchedAt: '2026-12-20T08:00:00.000Z', history: [{ date: '2025-01-01', kwh: 999 }] };
  const { app, store } = await eforsyningApp(t, { snapshot: old });
  assert.equal(app._storedHistory('kmd|struer-energi').length, 1); // from an earlier version
  await app.syncEforsyning();
  assert.equal(store.snapshot.history[0].date, '2025-06-30');
  store.snapshot.history.unshift({ date: '2025-02-01', kwh: 10, complete: true });
  await app.syncEforsyning();
  assert.equal(store.snapshot.history[0].date, '2025-02-01');
  assert.equal(app._storedHistory('kmd|struer-energi').length, 0);
});

test('automatic sync: every 12 hours, slower after errors, and it stops when the login is refused', async (t) => {
  at(t, '2026-12-23');
  const { state, calls } = stubServer(t);
  const { app, fired } = await eforsyningApp(t);
  const runs = async (hours) => {
    t.mock.timers.tick(hours * 60 * 60 * 1000);
    const before = calls.length;
    await app._autoSync();
    return calls.length > before;
  };
  const failed = () => fired.filter((event) => event.id === 'sync_failed').length;
  assert.equal(await runs(0), true);
  assert.equal(await runs(11), false);
  assert.equal(await runs(1), true);

  state.fail = () => { throw new Error('down'); };
  assert.equal(await runs(12), true);
  assert.equal(await runs(0.5), false);
  assert.equal(await runs(0.5), true); // after 1 hour
  assert.equal(await runs(1), false);
  assert.equal(await runs(1), true); // after 2
  assert.equal(failed(), 1);

  state.fail = null;
  state.result = 0;
  assert.equal(await runs(12), true);
  assert.match(app.status.message, /afviste/);
  assert.equal(await runs(12), false);
  assert.equal(await runs(12), true);
  assert.equal(await runs(24), true);
  assert.equal(await runs(240), false); // three refusals
  state.result = 1;
  await app.syncEforsyning();
  assert.equal(await runs(12), true);
});

test('"Sync now" from a flow starts a sync without waiting for it', async (t) => {
  at(t, '2026-12-23');
  stubServer(t);
  const { app } = await eforsyningApp(t);
  await app.beginSync({ reason: 'flow' });
  assert.equal(app.status.state, 'syncing');
  await settled(app);
  assert.equal(app.status.state, 'ok');
});
