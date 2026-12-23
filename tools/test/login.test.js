'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const nemlogin = require('../../lib/nemlogin');
const sync = require('../../lib/sync');
const { createApp } = require('./helpers');

const POLL_MS = 2000;
const flush = async () => {
  for (let i = 0; i < 20; i += 1) await new Promise((resolve) => setImmediate(resolve));
};
function deferred() {
  const d = {};
  d.promise = new Promise((resolve, reject) => Object.assign(d, { resolve, reject }));
  return d;
}

/** An app whose MitID sessions follow `script`; `sessions` lists those created. */
async function setup(t, script = {}) {
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'], now: new Date('2026-12-23T08:00:00Z') });
  const sessions = [];
  const original = nemlogin.MitidLoginSession;
  t.after(() => {
    nemlogin.MitidLoginSession = original;
  });
  nemlogin.MitidLoginSession = class {
    constructor() {
      this.stage = 'new';
      this.polls = 0;
      this.index = sessions.push(this) - 1;
    }

    async start() {
      if (script.start) await script.start(this);
      this.stage = 'waiting';
    }

    async poll() {
      this.polls += 1;
      const result = await (script.poll ? script.poll(this) : { status: 'waiting' });
      if (result.status === 'approved') this.stage = 'approved';
      return result;
    }

    async complete() {
      if (script.complete) await script.complete(this);
      return { accessToken: 'x', jar: {} };
    }
  };
  const runSync = t.mock.method(sync, 'runSync', async () => ({ fetchedAt: new Date().toISOString(), history: [] }));
  const created = await createApp();
  t.after(() => created.app.onUninit());
  const tick = async (ms = POLL_MS) => {
    t.mock.timers.tick(ms);
    await flush();
  };
  const failures = () => created.fired.filter((event) => event.id === 'sync_failed').length;
  return { ...created, sessions, tick, failures, runSync };
}

const networkError = () => {
  throw new Error('read ECONNRESET');
};

test('an approved login syncs once and ends in ok', async (t) => {
  const answers = [{ status: 'otp', otp: '1234' }, { status: 'verified' }, { status: 'approved' }];
  const { app, fired, tick, runSync } = await setup(t, { poll: (s) => answers[s.polls - 1] });
  await app.startLogin();
  await tick();
  assert.match(app.status.message, /1234/);
  await tick();
  await tick();
  assert.equal(app.status.state, 'ok');
  assert.equal(runSync.mock.callCount(), 1);
  assert.deepEqual(app.loginState, { active: false, otp: null, qrSvgs: null });
  assert.deepEqual(fired.map((event) => event.id), ['otp_ready', 'sync_completed']);
});

test('a few network errors in a row do not end the login', async (t) => {
  const { app, sessions, tick, failures } = await setup(t, {
    poll: (s) => (s.polls <= 3 ? networkError() : { status: 'approved' }),
  });
  await app.startLogin();
  for (let i = 0; i < 4; i += 1) await tick();
  assert.equal(sessions.length, 1);
  assert.equal(app.status.state, 'ok');
  assert.equal(failures(), 0);
});

test('persistent network errors end the login, and a new one can start at once', async (t) => {
  const { app, sessions, tick, failures } = await setup(t, { poll: networkError });
  await app.startLogin();
  for (let i = 0; i < 4; i += 1) await tick();
  assert.equal(app.status.state, 'error');
  assert.equal(app.loginState.active, false);
  assert.equal(failures(), 1);
  await app.startLogin();
  assert.equal(sessions.length, 2);
  await tick();
  assert.equal(sessions[1].polls, 1);
});

test('a rejection from MitID ends the login on the first answer', async (t) => {
  const { app, sessions, tick, failures } = await setup(t, {
    poll: () => {
      throw Object.assign(new Error('Unexpected poll status: rejected'), { mitidStatus: 'rejected' });
    },
  });
  await app.startLogin();
  await tick();
  assert.equal(sessions[0].polls, 1);
  assert.equal(app.status.state, 'error');
  assert.equal(failures(), 1);
});

test('a slow poll is not overtaken by another one', async (t) => {
  const slow = deferred();
  const { app, sessions, tick } = await setup(t, { poll: () => slow.promise });
  await app.startLogin();
  for (let i = 0; i < 5; i += 1) await tick();
  assert.equal(sessions[0].polls, 1);
  slow.resolve({ status: 'approved' });
  await flush();
  assert.equal(app.status.state, 'ok');
  await tick();
  assert.equal(sessions[0].polls, 1);
  assert.equal(app.status.state, 'ok');
});

test('two starts at the same time share one MitID session', async (t) => {
  const start = deferred();
  const { app, sessions } = await setup(t, { start: () => start.promise });
  const both = Promise.all([app.startLogin(), app.startLogin()]);
  await flush();
  start.resolve();
  await both;
  await app.startLogin();
  assert.equal(sessions.length, 1);
});

test('a failed start is reported and does not block the next one', async (t) => {
  const { app, failures } = await setup(t, { start: (s) => (s.index === 0 ? networkError() : undefined) });
  await assert.rejects(app.startLogin(), /ECONNRESET/);
  assert.equal(app.status.state, 'error');
  assert.equal(failures(), 1);
  await app.startLogin();
  assert.equal(app.status.state, 'awaiting_mitid');
});

test('answers for a cancelled login are ignored', async (t) => {
  const old = deferred();
  const { app, sessions, tick, runSync, failures } = await setup(t, {
    poll: (s) => (s.index === 0 ? old.promise : { status: 'otp', otp: '5678' }),
  });
  await app.startLogin();
  await tick();
  app.cancelLogin();
  assert.equal(app.status.state, 'idle');
  await app.startLogin();
  old.reject(Object.assign(new Error('late'), { mitidStatus: 'expired' }));
  await flush();
  assert.equal(app.status.state, 'awaiting_mitid');
  await tick();
  assert.match(app.status.message, /5678/);
  assert.equal(sessions.length, 2);
  assert.equal(runSync.mock.callCount(), 0);
  assert.equal(failures(), 0);
});

test('a cancel during the start wins, also over a new start', async (t) => {
  const first = deferred();
  const { app, sessions, tick, failures } = await setup(t, {
    start: (s) => (s.index === 0 ? first.promise : undefined),
  });
  const cancelled = assert.rejects(app.startLogin(), /afbrudt/);
  await flush();
  app.cancelLogin();
  await app.startLogin();
  first.resolve();
  await cancelled;
  await tick();
  assert.equal(sessions[0].polls, 0);
  assert.equal(sessions[1].polls, 1);
  assert.equal(app.status.state, 'awaiting_mitid');
  assert.equal(failures(), 0);
});

test('a login nobody approves ends after 5 minutes', async (t) => {
  const { app, tick, failures } = await setup(t);
  await app.startLogin();
  for (let ms = 0; ms <= 5 * 60 * 1000 + POLL_MS; ms += POLL_MS) await tick();
  assert.match(app.status.message, /timede ud/);
  assert.equal(app.loginState.active, false);
  assert.equal(failures(), 1);
});

test('nothing can start or cancel while a sync is running', async (t) => {
  const completing = deferred();
  const { app, sessions, tick, runSync } = await setup(t, {
    poll: () => ({ status: 'approved' }),
    complete: () => completing.promise,
  });
  await app.startLogin();
  await tick();
  await assert.rejects(app.startLogin(), /kører allerede/);
  await assert.rejects(app.syncNow(), /kører allerede/);
  app.cancelLogin();
  completing.resolve();
  await flush();
  assert.equal(app.status.state, 'ok');
  assert.equal(sessions.length, 1);
  assert.equal(runSync.mock.callCount(), 1);
});

test('asking to complete too early keeps the login alive', async (t) => {
  const { app, sessions, tick } = await setup(t);
  await app.startLogin();
  await assert.rejects(app.completeLoginAndSync(), /ikke godkendt endnu/);
  await tick();
  assert.equal(sessions[0].polls, 1);
});
