'use strict';

/**
 * One E|Forsyning sync from a terminal, without a Homey.
 *
 * Asks for the customer number and web PIN (not shown, not stored, not accepted as
 * arguments, so they stay out of the shell history) and prints the figures the app
 * would show. No name, address, number or hash is printed.
 *
 * Usage: node tools/eforsyning-cli.js [utility id] [installation key]
 */

const readline = require('readline');
const { byId } = require('../lib/utilities');
const { runEforsyningSync } = require('../lib/eforsyning-sync');

function ask(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    let asked = false;
    rl._writeToOutput = (text) => {
      if (!asked) process.stdout.write(text);
      asked = true;
    };
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write('\n');
      resolve(answer.trim());
    });
  });
}

async function main() {
  const [utilityId = 'fjernvarme-horsens', installation = ''] = process.argv.slice(2);
  const utility = byId(utilityId);
  if (!utility || !utility.eforsyning) throw new Error(`${utilityId} bruger ikke E|Forsyning`);
  const user = await ask('Forbrugernummer (vises ikke): ');
  const pin = await ask('Webpinkode (vises ikke): ');
  const { snapshot, installations } = await runEforsyningSync({
    config: { utilityId },
    utility,
    credentials: { user, pin, installation },
    log: (text) => console.log(text),
  });
  const { heat, temps, circulation, economy, annual, history } = snapshot;
  console.log({ installations, heat: { ...heat, recent: undefined }, temps, circulation, economy, annual });
  console.log(`historik: ${history.length} dage, ${(history[0] || {}).date} til ${(history[history.length - 1] || {}).date}`);
  console.log('seneste 3 dage:', history.slice(-3));
}

main().catch((err) => {
  console.error(`Fejl: ${err.message}`);
  for (const { key, label } of err.installations || []) console.error(`  ${key}  ${label}`);
  process.exitCode = 1;
});
