'use strict';

/**
 * Daily return temperatures for the dashboard widget.
 *
 * Each day carries the measured return temperature, the flow temperature and
 * the neutral return temperature the tariff expects for that day's flow, so the
 * widget can show which days earned a cooling bonus and which cost a fee.
 */

const { byId } = require('../../lib/utilities');
const { rateFor, expectedReturn, degreesOutside } = require('../../lib/tariffs');

module.exports = {
  async temperatures({ homey }) {
    const app = homey.app || {};
    const snapshot = app.snapshot || {};
    const config = app.config || {};
    const utility = byId(config.utilityId);

    const history = Array.isArray(snapshot.history) ? snapshot.history : [];
    const points = history
      .filter((point) => point && point.date && Number(point.ret) > 0)
      .map((point) => {
        const rate = rateFor(config, point.date);
        return {
          date: point.date,
          ret: Number(point.ret),
          fwd: Number.isFinite(Number(point.fwd)) ? Number(point.fwd) : null,
          expected: expectedReturn(rate, point.fwd, point.exp),
          // degrees with a bonus (+) or a fee (-); 0 inside the neutral band
          degrees: degreesOutside(rate, point.ret, point.fwd, point.exp),
          kwh: Number(point.kwh) || 0,
        };
      });

    const economy = snapshot.economy || {};
    return {
      ok: true,
      points,
      fetchedAt: snapshot.fetchedAt || null,
      dataSince: snapshot.dataSince || null,
      utility: utility ? { id: utility.id, name: utility.name } : null,
      pricePerKwh: Number.isFinite(Number(economy.effectivePriceDkkPerKwh))
        ? Number(economy.effectivePriceDkkPerKwh)
        : Number.isFinite(Number(economy.priceDkkPerKwh))
          ? Number(economy.priceDkkPerKwh)
          : null,
      motivationDkkPerKwh: Number.isFinite(Number(economy.motivationDkkPerKwh))
        ? Number(economy.motivationDkkPerKwh)
        : null,
    };
  },
};
