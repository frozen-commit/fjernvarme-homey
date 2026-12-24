# Store listing — tekst klar til Athom-dashboardet

Kopier felterne herunder ind i <https://tools.developer.homey.app> når `homey app publish`
har lagt udkastet op.

## Dansk

**Navn:** Fjernvarme DK

**Kort beskrivelse (max 80 tegn):**

> Dansk fjernvarme i Homey: forbrug, temperatur, pris og afkølingsbonus.

**Lang beskrivelse:**

> Fjernvarme DK henter dine egne tal fra fjernvarmeværkets selvbetjening
> (KMD Min Forsyning 2 eller E|Forsyning) og gør dem til sensorer, grafer og flows i Homey.
>
> Du logger ind med MitID inde i appen. Appen viser den firecifrede kode, du skal
> taste i MitID-appen, og henter derefter data. Der er ingen server, ingen konto
> og ingen telemetri: alt kører på din egen Homey, og login foregår direkte mod
> værkets selvbetjening.
>
> Fjernvarme Horsens bruger E|Forsyning: her logger du ind med forbrugernummer
> og webpinkode i stedet for MitID, og appen henter selv data to gange i døgnet.
> Koden gemmes på din Homey og sendes kun til E|Forsyning.
>
> **Sensorer:** forbrug seneste døgn, denne måned og år til dato, retur- og
> fremløbstemperatur, afkøling, cirkulationsvand, saldo, varmepris, pris pr. døgn
> og måned samt afkølingsbonus eller -gebyr i øre pr. kWh.
>
> **Forbrugshistorik:** første sync henter hele historikken, senere syncs kun de
> nye dage. Historikken vises som søjler pr. dag med gennemsnitslinje, pris
> for perioden og detaljer pr. dag.
>
> **Tre widgets til dashboards:** Forbrugshistorik (kWh pr. dag), Returtemperatur
> (grøn under og rød over dagens forventede retur, med forventet- og
> gennemsnitslinje) og Fjernvarme nu (retur, fremløb, døgn, din pris, måned,
> saldo og sidst synkroniseret).
>
> **Årsudgift:** faste bidrag fra værkets takst plus forbrug år til dato, og et
> skøn for hele året ud fra boligarealet.
>
> **Flows:** synk nu, data blev hentet, sync fejlede, retur over forventet,
> månedspris over grænsen, ingen sync i for mange dage, MitID-koden er klar, og
> en betingelse for "månedspris er over X".
>
> Appen indeholder 95 forudindstillede danske fjernvarmeværker: 20 på KMD Min
> Forsyning og 75 på E|Forsyning. Nogle af E|Forsyning-værkerne står som "ikke
> afprøvet endnu". Ukendte værker kan indtastes manuelt. Widgets kræver Homey Pro med firmware 12.3 eller nyere.

**Kategori:** Energi

**Nøgleord:** fjernvarme, energi, forbrug, KMD, E|Forsyning

## English

**Name:** Fjernvarme DK

**Short description (max 80 characters):**

> Danish district heating in Homey: consumption, temperature, price and bonus.

**Long description:**

> Fjernvarme DK reads your own figures from the district heating utility's
> self-service portal (KMD Min Forsyning 2 or E|Forsyning) and turns them into Homey sensors,
> charts and flows.
>
> You log in with MitID inside the app. The app shows the four-digit code to enter
> in the MitID app and then fetches the data. There is no server, no account and
> no telemetry: everything runs on your own Homey and the login goes straight to
> the utility's self-service.
>
> Fjernvarme Horsens uses E|Forsyning: there you log in with your customer
> number and web PIN instead of MitID, and the app fetches data by itself twice
> a day. The PIN is stored on your Homey and only sent to E|Forsyning.
>
> **Sensors:** consumption for the latest day, this month and year to date, return
> and flow temperature, cooling, circulating water, balance, heat price, cost per
> day and month, and the cooling bonus or fee in øre per kWh.
>
> **Consumption history:** the first sync fetches everything there is, later syncs
> only the new days. It is drawn as daily bars with an average line, the cost for
> the period and per-day details.
>
> **Three dashboard widgets:** Consumption history (kWh per day), Return
> temperature (green below and red above the expected value for that day's flow,
> with expected and average lines) and District heating now (return, flow, latest
> day, your price, month, balance and last sync).
>
> **Yearly cost:** fixed fees from the utility tariff plus consumption year to
> date, and a full-year estimate based on the floor area.
>
> **Flows:** sync now, data was synced, sync failed, return above expected,
> monthly cost above the limit, no sync for too long, MitID code is ready, and a
> condition for "monthly cost is above X".
>
> The app includes 95 preconfigured Danish utilities: 20 on KMD Min Forsyning and
> 75 on E|Forsyning. Some E|Forsyning utilities are marked "not tested yet".
> Others can be entered manually. Widgets require Homey Pro with firmware 12.3 or newer.

## Felter i dashboardet

| Felt | Værdi |
| --- | --- |
| Support | `https://github.com/frozen-commit/fjernvarme-homey/issues` |
| Source / hjemmeside | `https://github.com/frozen-commit/fjernvarme-homey` |
| Privatlivspolitik | `https://github.com/frozen-commit/fjernvarme-homey/blob/main/PRIVACY.md` |
| Changelog | Kopier fra `CHANGELOG.md` (afsnittet 1.0.0) |
| Screenshots | `store/screenshots/widget-history.png`, `widget-temperature.png`, `widget-now.png`, `settings.png` |

## Bemærkninger til review

- Appen bruger fjernvarmeværkets egen selvbetjening via KMD's offentlige API'er
  til Min Forsyning 2. Der er ingen scraping af HTML, kun de samme JSON-kald som
  portalen selv bruger, med brugerens eget MitID-login.
- Værker på E|Forsyning (Fjernvarme Horsens) bruger forbrugernummer og webpinkode.
  De gemmes i appens indstillinger på Homey, så appen kan synkronisere uden
  brugeren. Det står i PRIVACY.md og ved felterne i indstillingerne.
- MitID-login kræver en godkendelse pr. sync. Appen viser koden i indstillingerne
  og har en flow-trigger, så brugeren selv kan sende den som push.
- Widgets og `compatibility >= 12.3.0` betyder, at appen kun kører på Homey Pro,
  ikke Homey Cloud. Det er angivet med `platforms: ["local"]`.
