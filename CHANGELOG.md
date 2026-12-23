# Changelog

## 1.0.2

- Fixed: a connection lost in the middle of a response never settled, which left
  the sync lock set and blocked every later sync until the app was restarted.
  Requests now also have a total time limit of two minutes.
- Fixed: the return temperature, and the bonus and price derived from it, kept
  using December's newest day until late January.

## 1.0.1

- Corrected the developer name shown in the App Store. No functional changes.

## 1.0.0

First public release.

- Danish district heating (KMD Min Forsyning 2) as Homey sensors: consumption for
  the latest day, month and year, return/flow temperature, cooling, circulating
  water, balance, heat price, daily and monthly cost and the cooling bonus or fee.
- MitID login inside the app (OIDC PKCE, NemLog-in and MitID SRP in plain
  JavaScript), with the four-digit code shown in the app and an `otp_ready` flow
  trigger so a flow can push it to the phone.
- 17 Danish utilities preconfigured by name; unknown utilities can be entered as
  plant/utility or discovered from the portal.
- Settings in Danish by default with an English switch; prices and cooling
  thresholds come from the selected utility's tariff.
- Daily consumption history fetched from KMD: the first sync backfills everything
  the account has, later syncs only fetch the days since (with an overlap), and
  "Fetch the full history again" re-reads everything.
- Three dashboard widgets: consumption history, return temperature (with the
  neutral value for each day's flow) and a compact "now" view.
- Yearly cost: fixed fees from the tariff plus the year-to-date consumption, with
  a full-year estimate based on the entered floor area.
- Flow cards: sync now, data was synced, sync failed, return temperature above
  expected, monthly cost crossed the limit, no sync for too long, MitID code is
  ready, and a "monthly cost is above" condition.
