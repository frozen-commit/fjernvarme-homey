'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { deviceName } = require('../../lib/device-name');

test('the device is named after the chosen utility, also after the user changes it', () => {
  assert.equal(deviceName({ utilityId: 'fd-hvidovre' }), 'Fjernvarme (FD Hvidovre, Hvidovre)');
  assert.equal(deviceName({ utilityId: 'struer-energi' }), 'Fjernvarme (Struer Energi, Struer)');
  // two utilities share a city string with a slash: only the first part is used
  assert.equal(deviceName({ utilityId: 'lolland-forsyning' }), 'Fjernvarme (Lolland Forsyning, Nakskov)');
});

test('without a known utility the name falls back to plant/utility, and to plain Fjernvarme', () => {
  assert.equal(deviceName({ utilityId: 'struer', plant: '460', utility: '0' }), 'Fjernvarme (460/0)');
  assert.equal(deviceName({ utilityId: '', plant: '', utility: '' }), 'Fjernvarme');
  assert.equal(deviceName({}), 'Fjernvarme');
});
