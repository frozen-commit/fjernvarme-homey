'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { KmdClient, readSeries } = require('../../lib/kmd');
const { runSync } = require('../../lib/sync');
const { historyWindow } = require('../../lib/history');
const { createApp, stubKmd } = require('./helpers');

const config = { utilityId: 'struer-energi' };
const now = (t, date) => {
  t.mock.timers.reset();
  t.mock.timers.enable({ apis: ['Date'], now: new Date(`${date}T08:00:00Z`) });
};
const day = () => ({ kwh: 60, ret: 34, fwd: 60 });

test('readSeries tells an empty answer from an unknown one', () => {
  assert.deepEqual(readSeries({ Series: [] }), []);
  assert.deepEqual(readSeries({ Series: [{ Data: [] }] }), []);
  assert.deepEqual(readSeries({ Series: [{ Data: [{ DateFrom: '2026-12-01T00:00:00', Value: null }] }] }), [
    { date: '2026-12-01', value: null, complete: true },
  ]);
  const unknown = [
    null,
    {},
    { series: [] },
    { Series: [{ Points: [] }] },
    { Series: [{ Data: [{ DateFrom: '2026-12-01', Amount: 5 }] }] },
    { Series: [{ Data: [{ Start: '2026-12-01', Value: 5 }] }] },
    { Series: [{ Data: [{ DateFrom: '2026-12-01', Value: { Amount: 5 } }] }] },
  ];
  for (const raw of unknown) assert.throws(() => readSeries(raw), /ændret svarformat/, JSON.stringify(raw));
});

test('a changed format fails the sync and keeps the old figures', async (t) => {
  now(t, '2026-12-23');
  stubKmd(t, { day });
  t.mock.method(KmdClient.prototype, 'getConsumptionTimeSeries', async () => ({ series: [] }));
  const snapshot = { fetchedAt: '2026-12-20T08:00:00.000Z', heat: { kwhYear: 12000 } };
  const { app, store } = await createApp({ snapshot, lastSyncAt: snapshot.fetchedAt });
  t.after(() => app.onUninit());
  app._login = { complete: async () => ({ accessToken: 'x', jar: { toJSON: () => ({}) } }) };
  await assert.rejects(app.completeLoginAndSync(), /ændret svarformat/);
  assert.equal(store.snapshot, snapshot);
  assert.equal(store.lastSyncAt, snapshot.fetchedAt);
  assert.equal(app.status.state, 'error');
});

test('a newest day without a number is skipped, not read as 0', async (t) => {
  now(t, '2026-12-23');
  stubKmd(t, { day: (date) => ({ kwh: 60, ret: 34, fwd: 60, missing: date === '2026-12-21' }) });
  const original = KmdClient.prototype.getConsumptionTimeSeries;
  t.mock.method(KmdClient.prototype, 'getConsumptionTimeSeries', async function call(options) {
    const raw = await original.call(this, options);
    for (const row of raw.Series[0].Data) if (row.DateFrom.startsWith('2026-12-21')) row.Value = null;
    return raw;
  });
  const { heat } = await runSync({ token: 'x', config });
  assert.equal(heat.latestDay, '2026-12-20');
  assert.equal(heat.kwhLastDay, 60);
});

test('no measurements at all gives empty figures', async (t) => {
  now(t, '2026-12-23');
  stubKmd(t, { day });
  t.mock.method(KmdClient.prototype, 'getConsumptionTimeSeries', async () => ({ Series: [] }));
  const { heat, economy } = await runSync({ token: 'x', config });
  assert.deepEqual([heat.kwhLastDay, heat.kwhMonth, heat.kwhYear, economy.costMonth], [null, null, null, null]);
});

test('New Year: the latest day is still found on 1 January', async (t) => {
  now(t, '2027-01-01');
  stubKmd(t, { day });
  const { heat } = await runSync({ token: 'x', config });
  assert.equal(heat.latestDay, '2026-12-30');
  assert.equal(heat.kwhYear, 0);
});

test('a failed history call does not move the fetch date', async (t) => {
  now(t, '2026-12-10');
  stubKmd(t, { day });
  const { app, store } = await createApp();
  t.after(() => app.onUninit());
  const sync = () => {
    app._login = { complete: async () => ({ accessToken: 'x', jar: { toJSON: () => ({}) } }) };
    return app.completeLoginAndSync();
  };
  const original = KmdClient.prototype.getConsumptionTimeSeries;
  let calls = 0;
  t.mock.method(KmdClient.prototype, 'getConsumptionTimeSeries', async function call(options) {
    calls += 1;
    if (calls === 3) throw new Error('KMD API HTTP 500');
    return original.call(this, options);
  });
  await sync();
  assert.equal(app.status.state, 'ok');
  assert.equal(store.historyFetchedAt, undefined);

  now(t, '2026-12-17');
  const { history } = await sync();
  assert.ok(store.historyFetchedAt);
  assert.ok(history[0].date <= '2026-01-01', `starts ${history[0].date}`);
});

test('days KMD delivers late are filled in, with temperatures', async (t) => {
  now(t, '2026-12-10');
  stubKmd(t, { day, lagDays: 7 });
  const first = await runSync({ token: 'x', config, historyFrom: historyWindow() });
  now(t, '2026-12-17');
  stubKmd(t, { day });
  const historyFrom = historyWindow({ lastFetchedAt: first.fetchedAt, dataSince: first.dataSince, history: first.history });
  assert.equal(historyFrom.toISOString().slice(0, 10), '2026-11-29');
  const second = await runSync({ token: 'x', config, history: first.history, historyFrom });
  const december = second.history.filter((point) => point.date >= '2026-12-01');
  assert.equal(december.length, 15);
  assert.ok(december.every((point) => point.ret === 34));
});
