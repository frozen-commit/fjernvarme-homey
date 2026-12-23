'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const sync = require('../../lib/sync');
const { CookieJar } = require('../../lib/http');
const { MitIDClient } = require('../../lib/mitid/client');
const { createApp } = require('./helpers');

test('login cookies and token are not stored after a sync', async (t) => {
  t.mock.method(sync, 'runSync', async () => ({ fetchedAt: new Date().toISOString(), history: [] }));
  const { app, store } = await createApp();
  t.after(() => app.onUninit());
  const jar = new CookieJar();
  jar.storeFromResponse('https://easy-energy-identity.kmd.dk/', ['.AspNetCore.Identity.Application=SECRET; Secure']);
  app._login = { complete: async () => ({ accessToken: 'TOKEN', jar }) };
  await app.completeLoginAndSync();
  assert.equal(app.status.state, 'ok');
  assert.doesNotMatch(JSON.stringify(store), /SECRET|TOKEN/);
});

test('the update cleans old settings once', async (t) => {
  const old = {
    session: { hosts: { 'kmd.dk': { a: { value: 'SECRET' } } } },
    historyFetchedAt: '2026-12-01T00:00:00Z',
    config: { mitidUserId: 'x', utilityId: 'struer-energi', bonusTemp: 30, penaltyTemp: 40 },
  };
  const { app, store } = await createApp(old);
  t.after(() => app.onUninit());
  assert.equal(store.session, undefined);
  assert.equal(store.historyFetchedAt, undefined);
  assert.equal(app.config.bonusTemp, 0);
  assert.equal(app.config.penaltyTemp, 0);

  // a session and a limit of 30 °C the user sets afterwards survive a restart
  const again = await createApp({ ...store, session: old.session, config: { ...store.config, bonusTemp: 30 } });
  t.after(() => again.app.onUninit());
  assert.equal(again.store.session, old.session);
  assert.equal(again.app.config.bonusTemp, 30);
});

test('a failed MitID lookup does not repeat the user id', async () => {
  const client = new MitIDClient({ rawRequest: async () => ({ status: 500, headers: {}, setCookie: [], text: '{}' }) });
  await assert.rejects(client.identifyAndGetAuthenticators('MY-USER-ID'), (err) => {
    assert.doesNotMatch(err.message, /MY-USER-ID/);
    return true;
  });
});

test('no expected temperature does not trigger "above expected"', async (t) => {
  const { app, fired } = await createApp();
  t.after(() => app.onUninit());
  await app._evaluateTriggers({ temps: { returnTemp: 35, expectedReturnTemp: null } });
  assert.deepEqual(fired, []);
});
