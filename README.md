# Fjernvarme DK for Homey

Homey Pro app that brings Danish district heating ("fjernvarme") consumption into
Homey as sensors and flow cards. Data comes from the utility's own self-service
portal through KMD's Easy Energy / Min Forsyning 2 platform or E|Forsyning.

> Unofficial community app. Not affiliated with KMD, E|Forsyning, the utility companies or
> Athom. Use at your own risk.

## What you get

| Capability | Meaning |
| --- | --- |
| `fjernvarme_kwh_day` | Consumption for the latest complete day (kWh) |
| `fjernvarme_kwh_month` | Month to date (kWh) |
| `fjernvarme_kwh_year` | Year to date (kWh) |
| `measure_temperature` | Return temperature (°C) |
| `fjernvarme_forward_temp` | Flow/supply temperature (°C) |
| `fjernvarme_expected_return_temp` | Neutral return temperature the tariff expects (°C) |
| `fjernvarme_cooling` | Flow − return (°C) |
| `fjernvarme_balance` | Balance on the account (DKK) |
| `meter_water` | Circulating water year to date (m³) |
| `fjernvarme_price` | Heat price from the utility tariff (øre/kWh) |
| `fjernvarme_price_effective` | Energy price minus the cooling bonus or plus the fee (øre/kWh), without any m³ charge |
| `fjernvarme_price_volume` | m³ charge of the latest day spread over its kWh (øre/kWh). Only added for utilities that charge per m³ |
| `fjernvarme_cost_day` | Cost for the latest day (DKK), including the cooling bonus or fee and any m³ charge |
| `fjernvarme_cost_month` | Cost month to date (DKK), including the cooling bonus or fee and any m³ charge |
| `fjernvarme_motivation` | Cooling bonus, positive, or penalty, negative (øre/kWh) |
| `fjernvarme_last_sync` | When data was last fetched |

Cooling economics follow the utility's published tariff: a heat price per kWh, a
neutral band for the return temperature and a per-degree incentive. Where the
utility publishes a flow-dependent band (as Struer Energi does: 33–35 °C neutral
at 60 °C flow, 30–32 °C at 66–70 °C), `fjernvarme_expected_return_temp` is
interpolated from the actual flow temperature instead of using a fixed midpoint.

Flow cards:

| Card | Type | Purpose |
| --- | --- | --- |
| `sync_now` | action | Start a sync from a flow. KMD needs a MitID approval; E\|Forsyning runs by itself |
| `otp_ready` | trigger | The MitID code is ready, carrying the code as a token |
| `sync_completed` | trigger | Data was fetched, with the latest day's kWh and return temperature |
| `sync_failed` | trigger | A sync failed, with the error message |
| `return_over_expected` | trigger | Fires when the return temperature crosses above the neutral value for that flow temperature |
| `month_cost_threshold` | trigger | Fires once when the month-to-date cost crosses the amount set in the app settings |
| `sync_stale` | trigger | Fires once when the data has not been synced for the configured number of days |
| `month_cost_over` | condition | "Monthly cost is above X" for use as an AND in a flow |

`homey.notifications.createNotification` only writes to Homey's own notification
list; an app cannot send a phone push. For a real push, build a flow: **when the
MitID code is ready → send a push notification** (Homey's own card) with the `code`
token. The settings switch only controls the in-app notification.

The threshold for `month_cost_threshold` is an app setting rather than a flow
argument, because Homey matches a trigger's own arguments and the app cannot know
which values a user configured in their flows.

Since 1.2.1 the monthly cost that `month_cost_threshold` and `month_cost_over` use
includes the cooling bonus or fee and any m³ charge. A fee or a m³ charge makes them
start earlier in the month than before, a bonus later. That is intended: the amount is
now the sum of the days in the history.

## Consumption history and Homey Insights

Homey's Insights can only store a value at the moment the app writes it, and a
backfill is not possible. The utility's own daily series is therefore kept by the app:

* the **first** sync fetches every day the account has (back to the month KMD
  starts reporting, otherwise 400 days);
* later syncs fetch only the days since the last complete day, minus four days of
  overlap, because KMD backfills with about two days of lag;
* **Fetch the full history again** in the settings re-reads everything (for the KMD
  utilities it needs a fresh MitID approval like any sync; E|Forsyning runs by itself).

The settings view draws the result as a daily bar chart (30 / 90 / 365 days) with
totals, average and maximum, so the curve does not depend on how often you sync.
Only days with a non-zero reading are stored.

## Dashboard widgets

Three widgets are included:

| Widget | Shows |
| --- | --- |
| `history` | Daily kWh bars with an average line, the cost for the visible period, and a tap per day |
| `temperature` | Daily return temperature, green with a bonus / red with a fee for that day's flow, with dashed expected and dotted average lines |
| `now` | Compact tiles: return (with expected), flow (with cooling), latest day, your price (with bonus or fee, and the m³ charge next to it), month to date, balance, last sync |

The same history is available as a Homey **dashboard widget**
(`widgets/history`), which bypasses the Insights limitation entirely: the widget
calls its own API and draws the bars itself.

* `app.json` → `widgets.history` declares name, height and API route. The
  `widgets` key is an object keyed by widget id, not an array.
* `widgets/history/api.js` returns `snapshot.history` with the cost of each day
  (kWh × that day's tariff minus its cooling bonus, plus any m³ charge), so the widget can add up the
  visible period.
* `widgets/history/public/index.html` renders the chart with the Homey widget CSS
  variables (`.homey-widget`, `--homey-su-*`, `--homey-color-blue`).
* `preview-light.png` / `preview-dark.png` are required for the widget gallery.

A second widget, `widgets/temperature` ("Return temperature"), plots the daily
return temperature from the utility's data (KMD's cooling endpoint or E|Forsyning's
daily lines) together with the neutral
temperature the tariff expects for that day's flow (dashed line) and the period
average (dotted line). Bars are green on days with a bonus, red on days with a
fee and neutral inside the tariff's band, and a tap shows return, expected and flow for
that specific day. Both widgets need a sync to fill the history; the settings
button **Fetch the full history again** backfills older days, including their
temperatures.

Widgets need `compatibility` `>=12.3.0` and are not supported on Homey Cloud.

## Tariffs

`lib/utilities.js` holds a `tariffs` list per utility. Each tariff has `validFrom`
and `validTo`, and `lib/tariffs.js` prices every day with the one that covers it.
Without one the price is empty ("no valid tariff for the period"), never the
nearest tariff. Add a new year as another entry and leave the old one in place.

| Field | Value |
| --- | --- |
| `validFrom`, `validTo` | `"yyyy-mm-dd"`, both days included. Periods of one utility are sorted and never overlap |
| `priceDkkPerKwh` | DKK per kWh incl. VAT. `null` = no price for the period |
| `priceDkkPerM3` | DKK per m³ of circulating heating water incl. VAT. `0` or `null` = the utility does not charge it |
| `fixedFeeDkkPerYear`, `fixedFeeDkkPerM2Year` | DKK incl. VAT. Both `null` = unknown, so no yearly total. One `null` = that fee does not exist |
| `motivationDkkPerKwhPerK` | DKK per kWh per °C, the same rate for bonus and fee. `null` = no amount is calculated |
| `motivationPctPerK` | Optional, instead of the field above: percent of the heat price per °C. It follows the price of the day, also one the user entered |
| `motivationMaxPct` | Optional: the most the percentage bonus or fee can be, in percent of the heat price |
| `motivationBonusPctPerK`, `motivationPenaltyPctPerK` | Optional, instead of the percentage above: percent of the heat price per °C when the bonus and the fee have different rates |
| `motivationBonusMaxPct`, `motivationPenaltyMaxPct` | Goes with the two fields above: the most each side can be, in percent of the heat price. `null` = the tariff states no maximum |
| `motivationBonusDkkPerKwhPerK`, `motivationPenaltyDkkPerKwhPerK` | The same as two amounts in DKK per kWh per °C |
| `bonusTemp` | Bonus below this return temperature. `0` or `null` = no bonus |
| `penaltyTemp` | Fee above this return temperature. `null` = no fee |
| `neutralCurve` | Optional, `[[flow, return], ...]` with at least two points: the middle of the band for each flow temperature, or the fee limit when there is no bonus. The band keeps its width, `penaltyTemp - bonusTemp` |
| `ignoreMeasuredExpected` | Optional, `true` when the band is a cooling (flow minus return) and not a return temperature: the curve decides, not the expected return temperature E\|Forsyning sends. A day without a flow temperature then has no bonus or fee |
| `effective_to` | Optional end date for the period, `yyyy-mm-dd`, when the tariff only runs part of its year (a heating year that ends 31 May). Without it the period ends with the tariff year or the day before the next tariff |
| `sourceNote` | Text, not shown in the app |

The bonus or fee is counted from the edge of the neutral band. The heat price, m³ price, limits and
incentive a user enters in the settings replace the tariff on all days. An incentive entered
by the user has no maximum and counts for both the bonus and the fee.

A tariff with rates but without limits (`bonusTemp`, `penaltyTemp` and `neutralCurve` all empty)
gives no amount until the user enters the limits. That is the case for Sønderborg, Ans, Hvide
Sande and Skive: upstream publishes no limits for them.

FD Hvidovre's band is a cooling of 25-35 °C, so its curve is the flow temperature minus 30 °C
with 5 °C to each side. The "Return temperature above expected" flow card (`return_over_expected`)
compares with the middle of that band, the flow temperature minus 30 °C, so it can fire up to
5 °C before there is a fee.

The cost per day, month and year is the sum of the same daily cost as in the history: energy
with that day's bonus or fee, plus any m³ charge. A day without a return temperature counts
without bonus or fee until the temperature arrives. For earlier months where KMD has fewer
days than its monthly total, the year scales the known days up to that total.

Some utilities settle the incentive on the average temperatures of the whole year (Horsens,
Brønderslev, Kalundborg and Bornholm do) or of each month (Albertslund). The app calculates it
day by day, so the sum is an estimate there. Brønderslev only has a fee, so warm days can add
a fee in the app even when the average for the year stays below the limit.

The m³ charge is priced from the heat meter's own volume (`circulation`), never
from the tap water meter (`water`). It is part of the cost per day, month and year.
It is not part of "Din pris", which stays energy plus bonus or fee; it has its own
line in øre/kWh, calculated from the latest day. When a utility charges per m³ and
a day has no m³ figure, the cost is empty and the app says that the figure is missing.

## Yearly cost

The settings view has an **Årsudgift** card: the fixed fees from the tariff
(per year plus per m² of the entered floor area), the actual consumption cost for
the year to date, and a full-year estimate. The estimate is deliberately derived
from the floor area (85 kWh/m²/year, a typical Danish detached-house norm) and
not from the consumption so far, because extrapolating the October/November peak
season to twelve months over-estimates by a factor of two or more. Without a
floor area the card shows the fixed fee and the year-to-date figures only.

A m³ charge is added to the estimate with the m³ per kWh measured over the last
year. Without any m³ figures it is left out, and the card says so.

## Settings

The settings view is **Danish by default** with a language switch (Dansk /
English) in the top right corner; the choice is stored with the app and also
controls number and date formatting. Prices and cooling thresholds are shown
with the selected utility's tariff as placeholder, and an empty field means "use
the tariff" rather than an override.

## How login works (important)

### KMD utilities: MitID

KMD's identity provider only issues an access token after a real interactive
login:

* the e-mail/password form is protected by Google reCAPTCHA v3, so a headless
  client cannot use it;
* there is no refresh token, and an existing browser session is not reused
  (`/oidc/authorize` always asks again).

The app therefore performs a **MitID login per sync**, exactly like the Home
Assistant integration it is modelled on. You enter your MitID Bruger-ID once, the
app shows the 4-digit code (or the animated QR) and you approve in the MitID app.
The 4-digit code is also sent as a push notification, so a sync can be started
from a flow.

### E|Forsyning utilities: customer number and web PIN

There is no MitID here, so the app logs in and syncs by itself: about every 12 hours,
again after an hour (then 2, 4, 8 and 12) when a sync fails, and after a day when the
login was refused. After three refused logins in a row it stops until you save the login
or start a sync yourself. "Sync now" works from a flow as well.

The customer number and web PIN are stored in the app settings on the Homey, under
their own key that no endpoint returns. The access hash made from the PIN is part of
E|Forsyning's URLs, so errors and log lines only name the step that failed.

* **Accounting year.** E|Forsyning answers per accounting year (Horsens: 1 July to
  30 June). Every sync reads the current and the previous one, which always covers the
  calendar year that the app's year figures follow.
* **Days.** A line from 22-12 to 23-12 is the consumption of 22-12. Month totals are
  summed from the days, because the utility's month lines are shifted by a day.
* **Lines over several days** are spread evenly, so totals are right. Such days are
  never shown as "latest day".
* **Units** come from each line (kWh, MWh or GJ). An unknown unit stops the sync.
* **Expected return temperature** is the utility's own figure per day when the tariff has
  a curve, except at FD Hvidovre (see `ignoreMeasuredExpected` under Tariffs).
* **Several installations**: a single heating installation is chosen by itself,
  otherwise you choose in the settings.

Confirmed with real data from Fjernvarme Horsens only. Not confirmed: other utilities'
units and fields, e-mail login, several installations and answers without data.

`node tools/eforsyning-cli.js` runs one sync from a terminal and prints the figures. It
asks for the customer number and web PIN and stores nothing.

## Supported utilities

All 75 E|Forsyning utilities in DKAnord's list are in the picker, besides Fjernvarme Horsens
which was the first. DKAnord marks 57 of them as confirmed and 18 as still waiting for
the first test; the 18 show as "not tested yet" in the picker. FD Hvidovre is not in that list;
it comes from `tools/local_tariffs.json` and also shows as "not tested yet". Only Fjernvarme Horsens
has been synced here. The rest of this section is about KMD.

20 KMD-based utilities are preconfigured with login parameters (Kredsløb, Energi
Ikast, Struer Energi, Frederikshavn, Vestforsyning, BEOF, Kalundborg, Albertslund,
Silkeborg, Brønderslev, Lolland, Halsnæs, Kerteminde, Nyborg, Glostrup, Ringsted,
Fors A/S (Roskilde), ...). The picker has 97 entries in all: those 20, Frederiksberg
Forsyning without login parameters (see below), and 76 on E|Forsyning. Two login
mechanisms are used for the KMD ones, and the app picks the right one per utility:

* **Min Forsyning 2** – shared OIDC client, tenant selected by `plant`/`utility`
* **Easy Energy plugin** – per-utility OIDC client (`OIDCClientId` /
  `OIDCRedirectUri` from the utility's plugin bundle)

For utilities that are not in the list, the app tries to discover the parameters
from the portal (`lib/discovery.js`) and otherwise accepts a manual
`plant`/`utility` override.

Among the KMD utilities only Struer Energi has been verified against live data by the
author so far. Fjernvarme Horsens is verified on E|Forsyning (see above).

Lolland Forsyning has two price areas. The main entry is Nakskov/Søllested, and
**Lolland Forsyning (øst)** covers Bandholm, Nørreballe, Østofte and Stokkemarke.
Pick the one that matches your address: the heat price differs by 0,17 to
0,20 kr. per kWh, and in 2026 the m³ price differs by 0,82 kr.

Frederiksberg Forsyning is in the picker but uses KMD EnergyKey / Webtools 3, a
different backend that this app does not support yet; it shows as unsupported.

The utility list, the login parameters and the tariffs are imported from
[DKAnord/fjernvarme-dk-ha](https://github.com/DKAnord/fjernvarme-dk-ha) (MIT)
with `tools/gen_utilities.py`, so a new tariff or utility does not have to be
typed in by hand. Tariffs that upstream has not published yet are kept in
`tools/local_tariffs.json` with their source note and are merged in by the same
script. So are utilities that upstream does not have: with `loginFrom` (the id of a KMD utility to
take the login from) or `"eforsyning": { "supplierId": "..." }`.

## Install (development)

Homey CLI requires Node.js 24+ and, for `homey app install`, a computer on the
same network as the Homey.

```bash
npm i -g homey
homey login
homey select --name <your Homey>
git clone <this repo>
cd fjernvarme-homey
homey app install
```

Then in the Homey app: **Devices → Add → Fjernvarme DK**, and
**More → Apps → Fjernvarme DK → Settings** to pick your utility and log in (MitID for the KMD
utilities, customer number and web PIN for E|Forsyning).

## Development

```bash
npm test                                  # self test + regression tests, no login needed
node tools/mitid-probe.js 12345678        # walks the whole MitID chain up to identify
node tools/login-cli.js <bruger-id>       # real login, prints the 4-digit code
node tools/login-cli.js <bruger-id> --sync   # + runs the exact sync the app uses
node tools/hourly-summary.js <bruger-id>     # is the hourly series fresher than the daily one?
node tools/login-cli.js <id> --deep          # per-unit series shapes (last points per zoom)
node tools/eforsyning-cli.js <utility>       # one E|Forsyning sync from a terminal, stores nothing
python3 tools/gen_utilities.py --upstream <path/to/utilities.json>   # regenerate lib/utilities.js from the HA list
python3 tools/artwork/make_widget_previews.py   # widget preview SVGs
python3 tools/artwork/driver_image.py tools/artwork/driver-image.png   # Driver Image, a Blender render (needs bpy)
node tools/artwork/render_pngs.js            # store PNGs from tools/artwork (needs sharp)
python3 tools/release.py 1.3.0            # bump version + build ../fjernvarme-homey.zip
homey app validate
```

The App Image is a picture from Pexels, `tools/artwork/app-image.jpg`, cropped from the original
(5760x3840, the 2760x1932 area from x 3000, y 1560) and scaled to 2000x1400. Its source and licence are in [NOTICE](NOTICE). `render_pngs.js` makes the three store sizes from it.

Layout:

```
app.js                  app lifecycle, login orchestration, auto sync, flow cards
api.js                  endpoints used by settings/index.html
lib/auth.js             OIDC PKCE, token exchange, silent re-authorize attempt
lib/nemlogin.js         NemLog-in + KMD identity + MitID orchestration
lib/mitid/              MitID SRP + app authenticator (vendored)
lib/discovery.js        find client_id/redirect/plant+utility from a portal URL
lib/kmd.js              KMD plugin API client
lib/http.js             HTTP(S) requests with a cookie jar, timeouts and a total limit
lib/history.js          the daily history and which days a sync reads
lib/sync.js             reads KMD's API for a snapshot
lib/eforsyning.js       E|Forsyning client and parsing
lib/eforsyning-sync.js  reads E|Forsyning for a snapshot
lib/snapshot.js         figures and prices, shared by both backends
lib/utilities.js        the utility list with login parameters and dated tariffs
lib/tariffs.js          the tariff, band and cost for a given day
lib/qr.js               MitID animated QR -> SVG data URIs
settings/index.html     custom app settings view
locales/                text for widgets, status, errors and notifications in English and Danish
lib/messages.js         picks the text in the right language
drivers/fjernvarme/     the device
tools/                  developer scripts (KMD login CLI, E|Forsyning CLI, utility import, icon/release)
```

## Credits

See [NOTICE](NOTICE). Protocol work and the utility list come from
[DKAnord/fjernvarme-dk-ha](https://github.com/DKAnord/fjernvarme-dk-ha) (MIT);
the MitID client is vendored from
[@saturate/mitid](https://www.npmjs.com/package/@saturate/mitid) (MIT, a port of
[Hundter/MitID-BrowserClient](https://github.com/Hundter/MitID-BrowserClient)).

## License

MIT
