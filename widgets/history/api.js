'use strict';

/**
 * Data for the dashboard widget.
 *
 * The daily history is stored by the app itself (see lib/history.js), because
 * Homey's Insights cannot be backfilled: a capability value is only recorded at
 * the moment the app writes it, which means Insights has one point per sync.
 */

module.exports = {
  async history({ homey, query }) {
    const app = homey.app || {};
    const snapshot = app.snapshot || {};
    const days = query && query.days ? Number(query.days) : null;
    return {
      ok: true,
      history: Array.isArray(snapshot.history) ? snapshot.history : [],
      fetchedAt: snapshot.fetchedAt || null,
      dataSince: snapshot.dataSince || null,
      latestDay: snapshot.heat ? snapshot.heat.latestDay || null : null,
      // Prices so the widget can show what the visible period cost.
      economy: snapshot.economy
        ? {
            priceDkkPerKwh: snapshot.economy.priceDkkPerKwh,
            effectivePriceDkkPerKwh: snapshot.economy.effectivePriceDkkPerKwh,
            motivationDkkPerKwh: snapshot.economy.motivationDkkPerKwh,
          }
        : null,
      days: Number.isFinite(days) && days > 0 ? days : null,
    };
  },
};
