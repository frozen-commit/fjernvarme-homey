'use strict';

/**
 * Probe the MitID/NemLog-in chain up to (but not including) a real approval.
 *
 * Usage: node tools/mitid-probe.js <mitid-user-id>
 * A bogus user id is fine: the run should reach MitID's identify call and fail
 * with control.identity_not_found, which proves the whole plumbing works.
 */

const { MitidLoginSession } = require('../lib/nemlogin');

async function main() {
  const userId = process.argv[2];
  if (!userId) {
    console.error('Usage: node tools/mitid-probe.js <mitid-user-id>');
    process.exit(1);
  }
  const session = new MitidLoginSession({
    mitidUserId: userId,
    plant: '460',
    utility: '0',
    log: (msg) => console.log('[login]', msg),
  });
  try {
    const started = await session.start();
    console.log('start ok:', JSON.stringify(started));
    if (process.argv[3] === '--wait') {
      for (let i = 0; i < 40; i += 1) {
        const poll = await session.poll();
        console.log('poll:', JSON.stringify({ status: poll.status, otp: poll.otp }));
        if (poll.status === 'approved') {
          const result = await session.complete();
          console.log('token: OK, length', result.accessToken.length);
          return;
        }
        await new Promise((r) => setTimeout(r, 2000));
      }
    }
  } catch (err) {
    console.log('FAILED:', err.message);
    if (err.mitidErrorCode) console.log('  mitid code:', err.mitidErrorCode);
    process.exit(2);
  }
}

main();
