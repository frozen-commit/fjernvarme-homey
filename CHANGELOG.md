# Changelog

## 1.5.4

- Nyt app-ikon (hus med varmebølger) og nyt driver-ikon (varmemåler).
- Opdaterede ikoner på enhedens felter for varmepris og år til dato.

## 1.5.3

- Enhedens egne felter har nu ikoner (tegnet af en tester), så Homey viser dem med et ikon i stedet for en stiplet firkant.
- Enheden hedder nu "Fjernvarme (<værk>, <by>)" og omdøbes, når man gemmer et andet værk. Før blev navnet sat ved parringen og blev stående som "Fjernvarme (460/0)".
- Nye installationer starter på Struer Energi i stedet for et gammelt værks-id.

## 1.5.2

- FD Hvidovre er afprøvet med en rigtig sync og vises ikke længere som "ikke afprøvet endnu".

## 1.5.1

- Værkslisten er sorteret alfabetisk, og der er kommet et søgefelt over listen: skriv et navn eller en by, og listen viser kun det der matcher. Danske bogstaver kan skrives uden prikker og ringe ("rodovre" finder Rødovre, "vraa" finder Vrå).

## 1.5.0

- 38 værker har fået deres 2027-takst: pris pr. kWh, m³-pris og faste bidrag. 19 af dem har
  også afkølingsmotivation for 2027, enten med faste grænser eller med en kurve pr.
  fremløbstemperatur. De øvrige står uden motivation, fordi takstbladet ikke giver grænser
  appen kan regne med (trinwise satser, grafer eller uafklarede tal).
- DKAnords liste er opdateret (27/12-2026). Nye værker: Bramming Fjernvarme (E|Forsyning) og
  Forsyning Helsingør (KMD, uden login-parametre, så den vises som ikke understøttet endnu).
  Svendborg har fået 2027, og 14 værker har fået motivationssatser fra DKAnord. Satserne
  virker først, når grænserne kendes, eller brugeren skriver dem i indstillingerne.
- En takst kan nu have en slutdato (effective_to). Den bruges til de tre værker hvis 2027-takst
  kun løber en del af året: Ans til 31/5, Ansager til 31/5 og Skårup til 31/3.
- Indstillingerne viser "forventet retur afhænger af fremløbet" og tomme felter for Bonus
  under og Gebyr over, når taksten har en kurve pr. fremløbstemperatur. Før blev der vist et
  fast tal, der kun passede ved én fremløbstemperatur.
- Nyt værk: FD Hvidovre (E|Forsyning) med takster for 2026 og 2027. Det vises som "ikke
  afprøvet endnu", indtil appen har hentet data derfra. Værkets neutrale område er en
  afkøling på 25-35 °C, så den forventede retur vises som fremløbet minus 30 °C og ikke
  som det tal, E|Forsyning sender.
- Takster med forskellig sats for bonus og gebyr bliver nu beregnet, med et loft for hver
  side, hvor taksten har et. Før gav de hverken bonus eller gebyr.
- Det giver bonus og gebyr for første gang hos Fors i Roskilde og Trustrup-Lyngby
  Varmeværk. "Din pris", historikken og udgiften pr. dag, måned og år ændrer sig der, og
  månedsgrænsen kan blive nået tidligere eller senere.
- Ans Kraftvarmeværk, Skive Fjernvarme, Sønderborg Varme og Hvide Sande Fjernvarme har nu
  også begge satser. Grænserne for bonus og gebyr mangler i takstdata, så beløbet
  beregnes først, når du selv skriver grænserne i indstillingerne.
- Indstillingerne viser begge satser og siger til, når grænserne mangler.
- De tre widgets, indstillingerne, statusbeskederne og fejlene følger nu Homeys sprog, dansk
  på dansk og engelsk ellers. Det kom i 1.4.1-buildet, som ikke blev frigivet.
- Nye App Image og Driver Image. Temperatur-widgettens preview havde rød og grøn byttet om.

## 1.4.1

- The three widgets follow the language of the Homey: Danish, and English for all
  other languages. They were in Danish only.
- The settings view starts in the language of the Homey too. A language picked in the
  settings still wins. It always started in Danish.
- Status messages, errors, the MitID code notification and the error text in the "Sync
  failed" flow card were in Danish only. They now follow the Homey, so the error text in
  the "Sync failed" flow card is English on Homeys that are not Danish. The settings
  view shows them in the language picked there.
- The temperature widget no longer shows "0 with fee" or "0 with bonus".
- App Store text: the readme said that you log in once with MitID. At KMD utilities
  each update needs a MitID approval, and the readme now says so.
- New App Image (a radiator under a window in a living room, by Image Hunter on
  Pexels) and Driver Image (a heat meter on two pipes).
- The dial in the driver icon was drawn as a filled disc; it is now a line.
- The preview of the temperature widget had red and green swapped.

## 1.4.0

- App Store presentation: the readme is now a short plain-text summary, the
  description is a single line, the app icon and driver icon are line drawings on
  a transparent background, the App Image is a warm living room in winter with a
  radiator under the window, the Driver Image is a heat meter on a white
  background, and the widget previews are simple shapes without text on a
  transparent background.
- Fixed: the "Monthly cost crossed the limit" trigger was skipped on every sync
  where the return temperature was not above the expected value, because the
  temperature check returned early. The month-cost trigger is now evaluated on
  its own.
- Fixed: dates from the utility's service are validated as `yyyy-mm-dd` and
  escaped before they are inserted into the chart markup in the settings view and
  in the history and temperature widgets.

## 1.3.0

- All 75 E|Forsyning utilities from DKAnord's list are in the picker, not only
  Fjernvarme Horsens. 57 are confirmed there and 18 show as "not tested yet". Only
  Fjernvarme Horsens has been synced with the app so far.

## 1.2.1

- New: Fjernvarme Horsens, the first utility on E|Forsyning. You log in with your
  customer number and web PIN instead of MitID, and the app then syncs by itself
  twice a day. The number and PIN are stored in the app settings on your Homey; see
  PRIVACY.md.
- E|Forsyning's accounting year (1 July to 30 June in Horsens) is read together with the
  previous one, so the figures per month and year still follow the calendar.
- The expected return temperature at E|Forsyning utilities is the utility's own figure
  for each day.
- When you change utility, the old utility's history is no longer mixed with the new one.
- A cooling incentive in percent of the heat price is now calculated, with its maximum
  where the tariff has one. Besides Horsens (1 % per °C, at most 35 %) it adds the
  missing bonus or fee at Frederikshavn, Bornholm (BEOF) and Albertslund, and the
  missing fee at Brønderslev and Halsnæs. It changes "Your price", the history and
  the cost per day, month and year there.
- The price per m³ of circulating heating water is now part of the costs at the
  utilities that charge it: Envafors, Kalundborg, Lolland (both areas) and
  Kerteminde. It is included per day, month and year, in the history and in the
  yearly cost. Those figures were too low before.
- Because the monthly cost includes the m³ charge, the "Monthly cost crossed the
  limit" and "Monthly cost is above" flow cards can start earlier in the month for
  these utilities. That is intended. Raise the limit if you want the old timing.
- Fixed: the cost of the latest day and of the month left out the cooling bonus or fee,
  which the history and the yearly cost include. All of them now use the same cost per
  day: energy with bonus or fee, plus any m³ charge.
- The two monthly cost flow cards use that amount too, so the limit can be reached
  earlier with a fee and later with a bonus.
- In Insights the cost per day and month changes level from the first sync after the
  update. Earlier points are not corrected.
- The bonus or fee per day is an estimate at some utilities. Horsens, for example,
  settles it on the average for the whole year, and Brønderslev only has a fee, so warm
  days can add a fee in the app that the yearly statement does not have.
- "Your price" is still the energy price with bonus or fee. The m³ charge has its own
  line in øre/kWh, from the latest day, and its own sensor on the device.
- New field for the price per m³ in the settings, for utilities and price areas
  that are not in the list.
- The expected year total uses your own measured m³ per kWh from the last year.
  Without m³ figures the charge is left out of the estimate and the app says so.
- If a day's m³ figure is missing, the cost is left empty instead of being too low.
  The first sync after the update reads the m³ figures for the whole history.

## 1.1.0

- Tariffs have a validity period and every day is priced with the tariff that
  applied on it. Where the app has no valid tariff it says so instead of showing
  a price; entering the heat price in the settings still works.
- Fixed: 2027 prices were used for 2026 consumption at eight utilities.
- The fixed fee and the expected year total are left empty when the utility's fixed
  fees are unknown, instead of counting them as 0.
- Fixed: the cooling bonus or fee is counted from the edge of the neutral band,
  tariffs with only a fee no longer give a fee below their limit, and yearly costs
  use each day's own bonus instead of the latest day's.
- Fixed: the fields for bonus, fee and incentive in the settings had no effect.
- Fixed: a changed response format at KMD was stored as 0 kWh. The sync now fails
  and the previous figures are kept.
- Fixed: gaps in the history are closed. The first sync after the update reads the
  full history again.
- Fixed: the "return temperature above expected" flow could start for utilities
  without an expected temperature.
- Fixed: a network error while waiting for MitID left a dead login, so "Start" and
  the "Sync now" flow card did nothing for up to five minutes. Up to three failed
  polls in a row are now tolerated, and a login that ends can be restarted at once.
- Fixed: two starts at the same time created two MitID sessions, and a late answer
  could overwrite the status of a newer login.
- The "Sync failed" flow now also starts when the login cannot start, is rejected
  or times out.
- Login cookies are no longer stored after a sync. Those from earlier versions are
  deleted, including a browser session you pasted yourself.
- Added Glostrup Forsyning, Ringsted Forsyning and Fors A/S (Roskilde), and
  Silkeborg's Min Forsyning 2 parameters. The utility list, the login parameters
  and all tariffs are generated from DKAnord/fjernvarme-dk-ha by
  tools/gen_utilities.py, including the fixed fees the tariffs publish.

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
