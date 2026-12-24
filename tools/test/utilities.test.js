'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const api = require('../../api');
const { UTILITIES } = require('../../lib/utilities');

test('the picker is told which utilities DKAnord has confirmed', async (t) => {
  const pending = { id: 'pending', name: 'Pending', status: 'pending_test', confirmed: false, login: null, eforsyning: { supplierId: 'x' }, tariffs: [] };
  UTILITIES.push(pending);
  t.after(() => UTILITIES.pop());
  const { utilities } = await api.utilities({ homey: { app: { config: {} } } });
  const find = (id) => utilities.find((u) => u.id === id);
  const flags = ({ backend, supported, confirmed }) => ({ backend, supported, confirmed });
  assert.deepEqual(flags(find('fjernvarme-horsens')), { backend: 'eforsyning', supported: true, confirmed: true });
  assert.deepEqual(flags(find('pending')), { backend: 'eforsyning', supported: true, confirmed: false });
  assert.equal(find('struer-energi').confirmed, true);
});
