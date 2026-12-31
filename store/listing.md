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
> Hos værker på KMD godkender du hver opdatering med MitID. Hos værker på
> E|Forsyning indtaster du forbrugernummer og webpinkode én gang, og så opdaterer
> appen selv. Dine egne tal bliver til sensorer, grafer pr. dag og flows på din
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
> At KMD utilities you approve each update with MitID. At E|Forsyning utilities you
> enter your customer number and web PIN once, and the app then updates by itself.
> Your own figures become sensors, daily charts and flows on your Homey. Nothing is
> sent anywhere else.

## Felter i dashboardet

| Felt | Værdi |
| --- | --- |
| Support | `https://github.com/frozen-commit/fjernvarme-homey/issues` |
| Source / hjemmeside | `https://github.com/frozen-commit/fjernvarme-homey` |
| Privatlivspolitik | `https://github.com/frozen-commit/fjernvarme-homey/blob/main/PRIVACY.md` |
| Changelog | Kopier fra `CHANGELOG.md` (afsnittet for den version, der udgives) |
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

## Butiksbilleder

Kilderne ligger i `tools/artwork/`, og `node tools/artwork/render_pngs.js` laver PNG'erne.
App Image er et beskåret billede fra Pexels (kilde og licens står i `NOTICE`), og Driver
Image er et 3D-render fra Blender (`driver_image.py`). Widget-previews laves med `python tools/artwork/make_widget_previews.py` først.

| Fil | Indhold |
| --- | --- |
| `assets/icon.svg` | App-ikon: stregtegning af panelradiator med varmebuer, transparent baggrund |
| `drivers/fjernvarme/assets/icon.svg` | Driver-ikon: stregtegning af varmemåler med to rør og display, transparent baggrund |
| `assets/images/{small,large,xlarge}.png` | App Image: stue med radiator under vinduet, gardin, plante og sofa (Muharrem Alper, Pexels) |
| `drivers/fjernvarme/assets/images/{small,large,xlarge}.png` | Driver Image: 3D-render af en varmemåler på to rør, hvid baggrund |
| `widgets/<id>/preview-{light,dark}.png` | Widget-previews 1024x1024: enkle former uden tekst, transparent baggrund |
