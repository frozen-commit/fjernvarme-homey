'use strict';

// The utility picker: alphabetical order, and typing finds a utility with or without diacritics.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const api = require('../../api');

function pickerFunctions() {
  const html = fs.readFileSync(path.join(__dirname, '../../settings/index.html'), 'utf8');
  const grab = (name) => {
    const m = html.match(new RegExp(`function ${name}\\([^)]*\\) \\{[\\s\\S]*?\\n {8}\\}`));
    assert.ok(m, `settings/index.html has no ${name}`);
    return m[0];
  };
  return new Function(`${grab('sortUtilitiesByName')}; ${grab('utilityMatches')}; return { sortUtilitiesByName, utilityMatches };`)();
}

test('the picker is alphabetical, so a long list can be read', async (t) => {
  const { sortUtilitiesByName } = pickerFunctions();
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-10T10:00:00Z') });
  const { utilities } = await api.utilities({ homey: { app: { config: {} } } });
  const sorted = sortUtilitiesByName(utilities);
  const collator = new Intl.Collator('da', { sensitivity: 'base' });
  for (let i = 1; i < sorted.length; i += 1) {
    assert.ok(collator.compare(sorted[i - 1].name, sorted[i].name) <= 0, `${sorted[i - 1].name} before ${sorted[i].name}`);
  }
  assert.equal(sorted.length, utilities.length);
  assert.ok(sorted.findIndex((u) => u.id === 'auning-varmevaerk') < sorted.findIndex((u) => u.id === 'avedore-fjernvarme'));
  assert.ok(sorted.findIndex((u) => u.id === 'vildbjerg-varme') < sorted.findIndex((u) => u.id === 'vraa-varmevaerk'));
});

test('typing finds a utility by name or city, with or without the Danish letters', () => {
  const { utilityMatches } = pickerFunctions();
  const vraa = { name: 'Vrå Varmeværk', city: 'Vrå' };
  const rodovre = { name: 'Rødovre Fjernvarme', city: 'Rødovre' };
  const vest = { name: 'Vestforsyning', city: 'Holstebro' };
  assert.equal(utilityMatches(vraa, 'vraa'), true);
  assert.equal(utilityMatches(vraa, 'Vrå'), true);
  assert.equal(utilityMatches(rodovre, 'rodovre'), true);
  assert.equal(utilityMatches(rodovre, 'RØDOVRE'), true);
  assert.equal(utilityMatches(vest, 'holstebro'), true);
  assert.equal(utilityMatches(vest, '  '), true);
  assert.equal(utilityMatches(vest, 'zzz'), false);
});
