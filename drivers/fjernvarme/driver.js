'use strict';

const Homey = require('homey');

module.exports = class FjernvarmeDriver extends Homey.Driver {
  async onInit() {
    this.log('Fjernvarme driver initialised');
  }

  async onPairListDevices() {
    const { byId } = require('../../lib/utilities');
    const { utilityId, plant, utility } = this.homey.app.config;
    const util = byId(utilityId);
    const label = util ? `${util.name}${util.city ? `, ${util.city.split('/')[0].trim()}` : ''}` : `${plant}/${utility}`;
    return [
      {
        name: `Fjernvarme (${label})`,
        data: {
          id: 'fjernvarme',
        },
      },
    ];
  }
};
