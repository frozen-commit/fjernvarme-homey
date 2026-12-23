'use strict';

const Homey = require('homey');

const round = (value, decimals) => {
  if (value == null || !Number.isFinite(Number(value))) return null;
  const factor = 10 ** decimals;
  return Math.round(Number(value) * factor) / factor;
};

module.exports = class FjernvarmeDevice extends Homey.Device {
  async onInit() {
    this.log('Fjernvarme device initialised');
    if (this.homey.app.snapshot) {
      await this.applySnapshot(this.homey.app.snapshot).catch((err) => this.error('applySnapshot', err));
    }
  }

  async onDeleted() {
    this.log('Fjernvarme device deleted');
  }

  /** Push a normalised snapshot into device capabilities. */
  async applySnapshot(snapshot) {
    if (!snapshot) return;
    const set = async (capability, value, { clear = false } = {}) => {
      if (value == null && !clear) return;
      try {
        await this.setCapabilityValue(capability, value);
      } catch (err) {
        this.error(`setCapabilityValue(${capability}) failed`, err);
      }
    };

    const heat = snapshot.heat || {};
    const temps = snapshot.temps || {};
    const water = snapshot.water || {};

    await set('fjernvarme_kwh_day', round(heat.kwhLastDay, 2));
    await set('fjernvarme_kwh_month', round(heat.kwhMonth, 1));
    await set('fjernvarme_kwh_year', round(heat.kwhYear, 1));
    await set('measure_temperature', round(temps.returnTemp, 1));
    await set('fjernvarme_forward_temp', round(temps.forwardTemp, 1));
    await set('fjernvarme_expected_return_temp', round(temps.expectedReturnTemp, 1));
    await set('fjernvarme_cooling', round(temps.cooling, 1));
    // Volume is the district-heating circulating water (m3), matching the HA
    // integration. The utility's drinking-water meter is kept in the snapshot.
    const circulation = snapshot.circulation || {};
    await set('meter_water', round(circulation.m3Year != null ? circulation.m3Year : water.m3Year, 3));
    const econ = snapshot.economy || {};
    // Without a valid tariff these are cleared: the old figure would be wrong.
    const clear = { clear: true };
    // Shown in oere per kWh: 0.725 kr./kWh -> 72.5 oere, 0.042 -> 4.2 oere.
    await set('fjernvarme_price', econ.priceDkkPerKwh == null ? null : round(econ.priceDkkPerKwh * 100, 1), clear);
    await set('fjernvarme_cost_day', round(econ.costDay, 2), clear);
    await set('fjernvarme_cost_month', round(econ.costMonth, 2), clear);
    await set('fjernvarme_motivation', econ.motivationDkkPerKwh == null ? null : round(econ.motivationDkkPerKwh * 100, 1), clear);
    await set(
      'fjernvarme_price_effective',
      econ.effectivePriceDkkPerKwh == null ? null : round(econ.effectivePriceDkkPerKwh * 100, 1),
      clear,
    );
    // Only a few utilities bill the circulating water, so only their devices get it.
    const volumeCapability = 'fjernvarme_price_volume';
    if (econ.priceDkkPerM3 != null && !this.hasCapability(volumeCapability)) {
      await this.addCapability(volumeCapability).catch((err) => this.error('addCapability failed', err));
    }
    if (this.hasCapability(volumeCapability)) {
      await set(volumeCapability, econ.volumeDkkPerKwh == null ? null : round(econ.volumeDkkPerKwh * 100, 1), clear);
    }
    await set('fjernvarme_balance', round(snapshot.balance && (snapshot.balance.Balance ?? snapshot.balance.balance), 2));
    // Danish, human readable timestamp instead of the raw ISO string.
    let synced = snapshot.fetchedAt;
    try {
      synced = new Date(snapshot.fetchedAt).toLocaleString('da-DK', {
        dateStyle: 'short',
        timeStyle: 'short',
        // Homey's own clock runs in UTC, so pin the display to Danish time.
        timeZone: 'Europe/Copenhagen',
      });
    } catch (err) {
      /* keep ISO */
    }
    await set('fjernvarme_last_sync', synced);
  }
};
