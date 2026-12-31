# Store listing — tekst klar til Athom-dashboardet

Kopier felterne herunder ind i <https://tools.developer.homey.app> når `homey app publish`
har lagt udkastet op. Butikssidens beskrivelse står i `app.json` → `description`, og
readme-teksten ligger i `README.txt` (engelsk) og `README.da.txt` (dansk) i bundlen.

## Dansk

**Navn:** Fjernvarme DK

**Kort beskrivelse (max 80 tegn, samme som `app.json`):**

> Se hvad din fjernvarme reelt koster

**Lang beskrivelse / readme (samme som `README.da.txt`):**

> Fjernvarme DK henter din fjernvarme ind i Homey, så du kan følge dit forbrug, dine
> temperaturer, din pris og din afkølingsbonus uden at skulle slå dem op i værkets
> selvbetjening.
>
> Log ind én gang med MitID, eller med forbrugernummer og webpinkode hos værker på
> E|Forsyning, og dine egne tal bliver til sensorer, grafer pr. dag og flows på din
> Homey. Der sendes ikke data nogen andre steder hen.

**Kategori:** Energi

**Nøgleord:** fjernvarme, energi, forbrug, KMD, E|Forsyning

## English

**Name:** Fjernvarme DK

**Short description (max 80 characters, same as `app.json`):**

> See what your district heating really costs

**Long description / readme (same as `README.txt`):**

> Fjernvarme DK brings your district heating into Homey, so you can follow your
> consumption, temperatures, price and cooling bonus without looking them up in the
> utility's self-service portal.
>
> Log in once with MitID, or with your customer number and web PIN at utilities on
> E|Forsyning, and your own figures become sensors, daily charts and flows on your
> Homey. Nothing is sent anywhere else.

## Felter i dashboardet

| Felt | Værdi |
| --- | --- |
| Support | `https://github.com/frozen-commit/fjernvarme-homey/issues` |
| Source / hjemmeside | `https://github.com/frozen-commit/fjernvarme-homey` |
| Privatlivspolitik | `https://github.com/frozen-commit/fjernvarme-homey/blob/main/PRIVACY.md` |
| Changelog | Kopier fra `CHANGELOG.md` (afsnittet 1.4.0) |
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

## Butiksbilleder (1.4.0)

Kilderne er SVG i `tools/artwork/` og rasteriseres med `node tools/artwork/render_pngs.js`.
Widget-previews laves med `python tools/artwork/make_widget_previews.py` først.

| Fil | Indhold |
| --- | --- |
| `assets/icon.svg` | App-ikon: stregtegning af panelradiator med varmebuer, transparent baggrund |
| `drivers/fjernvarme/assets/icon.svg` | Driver-ikon: stregtegning af varmemåler med to rør og display, transparent baggrund |
| `assets/images/{small,large,xlarge}.png` | App Image: stue med vindue ud til sne, radiator under vinduet, termostat og plante |
| `drivers/fjernvarme/assets/images/{small,large,xlarge}.png` | Driver Image: varmemåler på hvide baggrund |
| `widgets/<id>/preview-{light,dark}.png` | Widget-previews 1024x1024: enkle former uden tekst, transparent baggrund |
