'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { runSync } = require('../../lib/sync');
const { stubKmd } = require('./helpers');

// December is 30 °C and January 45 °C; KMD is two days behind.
const cases = [
  ['2026-12-23', 30],
  ['2027-01-02', 30], // newest day with data is still 31 December
  ['2027-01-05', 45],
  ['2027-01-20', 45],
  ['2027-01-25', 45],
];

for (const [today, expected] of cases) {
  test(`return temperature on ${today} comes from the newest day`, async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: new Date(`${today}T08:00:00Z`) });
    stubKmd(t, { day: (date) => ({ kwh: 60, ret: date < '2027' ? 30 : 45, fwd: 65 }) });
    const snapshot = await runSync({ token: 'x', config: { utilityId: 'struer-energi' } });
    assert.equal(snapshot.temps.returnTemp, expected);
  });
}
