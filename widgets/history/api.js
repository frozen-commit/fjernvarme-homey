'use strict';

/**
 * Data for the dashboard widget.
 *
 * The daily history is stored by the app itself (see lib/history.js), because
 * Homey's Insights cannot be backfilled: a capability value is only recorded at
 * the moment the app writes it, which means Insights has one point per sync.
 */

const { pricedHistory } = require('../../lib/tariffs');

module.exports = {
  async history({ homey, query }) {
    const app = homey.app || {};
    const snapshot = app.snapshot || {};
    const days = query && query.days ? Number(query.days) : null;
    return {
      ok: true,
      // Each day carries its own cost, null when no tariff covers it.
      history: pricedHistory(snapshot.history, app.config),
      fetchedAt: snapshot.fetchedAt || null,
      dataSince: snapshot.dataSince || null,
      latestDay: snapshot.heat ? snapshot.heat.latestDay || null : null,
      days: Number.isFinite(days) && days > 0 ? days : null,
    };
  },
};
