'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

const { rawRequest } = require('../../lib/http');
const sync = require('../../lib/sync');
const { createApp } = require('./helpers');

async function serve(t, handler) {
  const server = http.createServer(handler);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => {
    server.closeAllConnections();
    server.close();
  });
  return `http://127.0.0.1:${server.address().port}/`;
}

const halfThenDrop = (req, res) => {
  res.writeHead(200, { 'Content-Length': 1000 });
  res.write('{"Series":');
  setTimeout(() => res.socket.destroy(), 20);
};

test('a complete response still resolves', async (t) => {
  const url = await serve(t, (req, res) => res.end('hej'));
  const res = await rawRequest(url);
  assert.equal(res.status, 200);
  assert.equal(res.text, 'hej');
});

test('a connection lost mid-response rejects', { timeout: 5000 }, async (t) => {
  const url = await serve(t, halfThenDrop);
  await assert.rejects(rawRequest(url), /afbrudt midt i svaret/);
});

test('a chunked response cut off mid-body rejects', { timeout: 5000 }, async (t) => {
  const url = await serve(t, (req, res) => {
    res.write('del');
    setTimeout(() => res.socket.destroy(), 20);
  });
  await assert.rejects(rawRequest(url), /afbrudt midt i svaret/);
});

test('a response that trickles forever hits the total time limit', { timeout: 5000 }, async (t) => {
  const url = await serve(t, (req, res) => {
    const timer = setInterval(() => res.write('.'), 20);
    res.on('close', () => clearInterval(timer));
  });
  await assert.rejects(rawRequest(url, { timeoutMs: 1000, totalTimeoutMs: 200 }), /200 ms in total/);
});

test('a lost connection releases the sync lock, so the next login can sync', { timeout: 5000 }, async (t) => {
  const url = await serve(t, halfThenDrop);
  let broken = true;
  t.mock.method(sync, 'runSync', async () => {
    if (broken) await rawRequest(url);
    return { fetchedAt: new Date().toISOString(), history: [] };
  });
  const { app, fired } = await createApp();
  t.after(() => app.onUninit());
  const approved = () => ({ complete: async () => ({ accessToken: 'x', jar: { toJSON: () => ({}) } }) });

  app._login = approved();
  await assert.rejects(app.completeLoginAndSync(), /afbrudt midt i svaret/);
  assert.equal(app._syncing, false);
  assert.equal(app.status.state, 'error');
  assert.ok(fired.some((event) => event.id === 'sync_failed'));

  broken = false;
  app._login = approved();
  await app.completeLoginAndSync();
  assert.equal(app.status.state, 'ok');
});
