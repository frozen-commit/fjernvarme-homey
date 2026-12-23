'use strict';

/** Compact "right now" data for the dashboard widget. */

module.exports = {
  async current({ homey }) {
    const app = homey.app || {};
    const snapshot = app.snapshot || {};
    const config = app.config || {};
    const heat = snapshot.heat || {};
    const temps = snapshot.temps || {};
    const economy = snapshot.economy || {};
    const annual = snapshot.annual || {};

    return {
      ok: true,
      utility: config.utilityId || null,
      status: (app.status && app.status.state) || 'idle',
      fetchedAt: snapshot.fetchedAt || null,
      latestDay: heat.latestDay || null,
      kwhDay: heat.kwhLastDay == null ? null : Number(heat.kwhLastDay),
      kwhMonth: heat.kwhMonth == null ? null : Number(heat.kwhMonth),
      kwhYear: heat.kwhYear == null ? null : Number(heat.kwhYear),
      returnTemp: temps.returnTemp == null ? null : Number(temps.returnTemp),
      forwardTemp: temps.forwardTemp == null ? null : Number(temps.forwardTemp),
      expectedReturn: temps.expectedReturnTemp == null ? null : Number(temps.expectedReturnTemp),
      cooling: temps.cooling == null ? null : Number(temps.cooling),
      priceOere:
        economy.effectivePriceDkkPerKwh != null
          ? Math.round(Number(economy.effectivePriceDkkPerKwh) * 1000) / 10
          : economy.priceDkkPerKwh != null
            ? Math.round(Number(economy.priceDkkPerKwh) * 1000) / 10
            : null,
      // m³ charge of the latest day; not part of priceOere
      volumeOere: economy.volumeDkkPerKwh == null ? null : Math.round(Number(economy.volumeDkkPerKwh) * 1000) / 10,
      noValidTariff: Boolean(economy.noValidTariff),
      bonusOere:
        economy.motivationDkkPerKwh != null ? Math.round(Number(economy.motivationDkkPerKwh) * 1000) / 10 : null,
      costMonth: economy.costMonth == null ? null : Number(economy.costMonth),
      balance: snapshot.balance && snapshot.balance.balance != null ? Number(snapshot.balance.balance) : null,
      annualEstimate: annual.costYearEstimate == null ? null : Number(annual.costYearEstimate),
    };
  },
};
