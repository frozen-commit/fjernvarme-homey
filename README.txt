Fjernvarme DK for Homey
=======================

Danish district heating in Homey: consumption, temperature, price and cooling
bonus.

Fjernvarme DK reads your own figures from the district heating utility's
self-service portal (KMD Min Forsyning 2 or E|Forsyning) and turns them into Homey sensors,
charts and flows.

You log in with MitID inside the app. The app shows the four-digit code to enter
in the MitID app and then fetches the data. There is no server, no account and no
telemetry: everything runs on your own Homey and the login goes straight to
the utility's self-service.

Fjernvarme Horsens uses E|Forsyning: there you log in with your customer number
and web PIN instead of MitID, and the app fetches data by itself twice a day.
The PIN is stored on your Homey and only sent to E|Forsyning.

Sensors
-------
Consumption for the latest day, this month and year to date, return and flow
temperature, cooling, circulating water, balance, heat price, cost per day and
month, and the cooling bonus or fee in oere per kWh.

Consumption history
-------------------
The first sync fetches everything there is, later syncs only the new days. It is
drawn as daily bars with an average line, the cost for the period and per-day
details.

Three dashboard widgets
-----------------------
- Consumption history: kWh per day with the average and the cost for the period.
- Return temperature: green below and red above the expected value for that day's
  flow, with expected and average lines.
- District heating now: return, flow, latest day, your price, month, balance and
  last sync.

Yearly cost
-----------
Fixed fees from the utility tariff plus consumption year to date, and a full-year
estimate based on the floor area.

Flows
-----
Sync now, data was synced, sync failed, return above expected, monthly cost above
the limit, no sync for too long, MitID code is ready, and a condition for
"monthly cost is above X".

Good to know
------------
- The app includes 95 preconfigured Danish utilities: 20 on KMD Min Forsyning and
  75 on E|Forsyning. Some E|Forsyning utilities are marked "not tested yet".
  Others can be entered manually.
- MitID (the KMD utilities) needs one approval per sync. The code is shown in the settings and a flow
  can send it as a push notification.
- Widgets require Homey Pro with firmware 12.3 or newer.

Source, issues and privacy policy
---------------------------------
https://github.com/frozen-commit/fjernvarme-homey
