'use strict';

const { byId } = require('./utilities');

/**
 * The device name, e.g. "Fjernvarme (FD Hvidovre, Hvidovre)".
 * Falls back to the manual plant/utility numbers only when no utility is chosen.
 */
function deviceName(config) {
  const util = byId(config && config.utilityId);
  if (util) {
    const city = util.city ? String(util.city).split('/')[0].trim() : '';
    return `Fjernvarme (${util.name}${city ? `, ${city}` : ''})`;
  }
  const plant = config && config.plant;
  const utility = config && config.utility;
  if ((plant != null && plant !== '') || (utility != null && utility !== '')) {
    return `Fjernvarme (${plant || ''}/${utility || ''})`;
  }
  return 'Fjernvarme';
}

module.exports = { deviceName };
