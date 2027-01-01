'use strict';

const Homey = require('homey');

module.exports = class FjernvarmeDriver extends Homey.Driver {
  async onInit() {
    this.log('Fjernvarme driver initialised');
  }

  async onPairListDevices() {
    const { deviceName } = require('../../lib/device-name');
    return [
      {
        name: deviceName(this.homey.app.config),
        data: {
          id: 'fjernvarme',
        },
      },
    ];
  }
};
