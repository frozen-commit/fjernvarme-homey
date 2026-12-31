'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');

const { createApp } = require('./helpers');
const { translate, describe, localized } = require('../../lib/messages');
const { EforsyningClient, EforsyningError } = require('../../lib/eforsyning');
const http = require('../../lib/http');
const api = require('../../api');

const shown = async (app) => (await api.state({ homey: app.homey })).status.message;

async function start(t, settings, language) {
  const context = await createApp(settings, { language });
  t.after(() => context.app.onUninit());
  context.app.homey.app = context.app;
  return context;
}

test('Danish for Danish, English for every other language', () => {
  assert.equal(translate('da', 'status.enterCode', { code: '1234' }), 'Tast koden 1234 i MitID-appen');
  assert.equal(translate('en', 'status.enterCode', { code: '1234' }), 'Enter the code 1234 in the MitID app');
  assert.equal(translate('de', 'error.syncRunning'), 'A sync is already running');
  // Text from a server is shown as it is, also when it looks like a token.
  assert.equal(translate('en', 'error.oidc', { detail: '__status__ $& denied' }), 'KMD OIDC error: __status__ $& denied');
});

test('the status follows the Homey, and the language picked in the settings wins there', async (t) => {
  const { app } = await start(t, {}, 'en');
  app.cancelLogin();
  assert.equal(await shown(app), 'MitID login cancelled');
  await app.setConfig({ uiLang: 'da' });
  assert.equal(await shown(app), 'MitID-login afbrudt');
});

test('a status stored by an earlier version does not stay in Danish', async (t) => {
  const old = { state: 'ok', message: 'Synkroniseret (MitID)' };
  const synced = await start(t, { status: old, snapshot: { fetchedAt: '2026-12-30T10:00:00.000Z' } }, 'en');
  assert.equal(await shown(synced.app), 'Data from 2026-12-30T10:00:00.000Z');
  const idle = await start(t, { status: { state: 'idle', message: 'MitID-login afbrudt' } }, 'en');
  assert.equal(await shown(idle.app), '');
});

test('errors reach the settings view, the flow card and the flow trigger in the right language', async (t) => {
  const { app, fired } = await start(t, { config: { utilityId: 'struer-energi', mitidUserId: '' } }, 'en');
  assert.equal((await api.loginStart({ homey: app.homey })).error, 'The MitID user ID is missing in the settings');
  await app._failLogin(localized('error.loginTimeout'));
  assert.equal(fired.at(-1).tokens.error, 'The MitID login timed out after 5 minutes');
  assert.equal(await shown(app), 'The MitID login timed out after 5 minutes');

  let run;
  app.homey.flow.getActionCard = () => ({ registerRunListener: (listener) => { run = listener; } });
  app._registerFlowCards();
  await assert.rejects(run(), /^Error: The MitID user ID is missing/);
});

test('the MitID notification follows the Homey', async (t) => {
  for (const [language, start_] of [['en', 'MitID code 1234:'], ['da', 'MitID-kode 1234:']]) {
    const { app } = await start(t, {}, language);
    const sent = [];
    app.homey.notifications = { createNotification: async ({ excerpt }) => sent.push(excerpt) };
    await app._notifyOtp('1234');
    assert.equal(sent.length, 1);
    assert.ok(sent[0].startsWith(start_), sent[0]);
  }
});

test('an E|Forsyning error names the step in both languages and still holds no URL', async (t) => {
  t.mock.method(http, 'rawRequest', async () => {
    throw Object.assign(new Error('https://example.test/secret'), { code: 'ECONNRESET' });
  });
  const client = new EforsyningClient({ supplierId: 'x', user: '1', pin: '2' });
  await assert.rejects(client.call({ key: 'step.readings' }, 'https://example.test/secret'), (err) => {
    assert.ok(err instanceof EforsyningError);
    assert.equal(err.message, 'Ingen forbindelse til E|Forsyning (forbrug, ECONNRESET)');
    assert.equal(describe('en', err), 'No connection to E|Forsyning (consumption, ECONNRESET)');
    assert.doesNotMatch(JSON.stringify([err.tokens, err.stack]), /secret/);
    assert.deepEqual(Object.keys(err), ['name']); // nothing new in the log
    return true;
  });
});
