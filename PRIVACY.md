# Privacy policy / Privatlivspolitik

Fjernvarme DK for Homey · `dk.fjernvarme`

## English

Fjernvarme DK runs entirely on your own Homey. There is no server, no account and
no telemetry.

**What the app handles**

- Your MitID user ID, the utility you selected and the prices/thresholds you enter
  are stored in Homey's own app settings on your device.
- The session cookies and the access token from a login are only kept in memory
  while the sync runs. They are not stored.
- Only if you paste a browser session yourself ("Advanced: store a browser
  session") are those cookies stored in Homey's app settings on your device.
- If your utility uses E|Forsyning, your customer number and web PIN are stored in
  Homey's app settings on your device, because the app syncs by itself. They are
  not encrypted by the app, and Homey's own backup of your Homey may include them.
  They are only sent to E|Forsyning, over HTTPS, and are never logged or shown again
  in the settings; only the last three characters of the customer number are.
- E|Forsyning also returns your name, address and contact details at login. The app
  uses the internal user ID and the move-in date during the sync and stores none of it.
  If you have several installations, their number and meter type are stored so you can
  choose one.
- Consumption, temperature and balance figures are fetched directly from KMD's or
  E|Forsyning's API with your own login and stored on your device so the widgets and the history
  can be shown without a new login.

**What the app does not do**

- It does not send data to the developer or to any third party other than the one
  behind your utility's self-service (see below).
- It does not collect analytics, crash reports or usage statistics.
- It does not store your MitID password or any MitID secret; the login is approved
  in the MitID app.

**Third parties**

The app talks only to the login and API endpoints your utility uses for its
self-service portal: MitID, NemLog-in and KMD, or E|Forsyning (DFF-EDB). Their processing of your data is covered by your
agreement with your utility.

**Removing your data**

Uninstalling the app from Homey deletes its settings, including an E|Forsyning
login and any browser session you pasted. The E|Forsyning login is also deleted when
you press "Delete login" in the settings or choose another utility. You can also clear that session in the app settings ("Advanced: store a browser session" →
"Clear session").

## Dansk

Fjernvarme DK kører udelukkende på din egen Homey. Der er ingen server, ingen konto
og ingen telemetri.

**Hvad appen gemmer**

- Dit MitID-bruger-ID, det valgte værk samt de priser og grænser du indtaster,
  gemmes i Homeys egne app-indstillinger på din enhed.
- Sessionscookies og access-token fra et login ligger kun i hukommelsen, mens
  synkroniseringen kører. De gemmes ikke.
- Kun hvis du selv indsætter en browser-session ("Avanceret: gem en
  browser-session"), gemmes de cookies i Homeys app-indstillinger på din enhed.
- Bruger dit værk E|Forsyning, gemmes dit forbrugernummer og din webpinkode i Homeys
  app-indstillinger på din enhed, fordi appen synkroniserer af sig selv. Appen
  krypterer dem ikke, og Homeys egen backup af din Homey kan indeholde dem. De sendes
  kun til E|Forsyning, over HTTPS, og de logges eller vises aldrig igen; kun
  forbrugernummerets sidste tre tegn vises i indstillingerne.
- E|Forsyning sender også dit navn, din adresse og dine kontaktoplysninger ved login.
  Appen bruger det interne bruger-ID og indflytningsdatoen under synkroniseringen og
  gemmer intet af det. Har du flere installationer, gemmes deres nummer og målertype,
  så du kan vælge en.
- Forbrugs-, temperatur- og saldotal hentes direkte fra KMD's eller E|Forsynings API
  med dit eget login og gemmes på enheden, så widgets og historik kan vises uden nyt login.

**Hvad appen ikke gør**

- Den sender ikke data til udvikleren eller til andre tredjeparter end den, der står
  bag dit værks selvbetjening (se nedenfor).
- Den indsamler ikke analyser, crash-rapporter eller brugsstatistik.
- Den gemmer ikke din MitID-kode eller andre MitID-hemmeligheder; godkendelsen
  sker i MitID-appen.

**Tredjepart**

Appen kommunikerer kun med de login- og API-endpoints, som dit værk bruger til sin
selvbetjening: MitID, NemLog-in og KMD, eller E|Forsyning (DFF-EDB). Deres behandling af dine data er omfattet af din aftale med
værket.

**Sletning af dine data**

Afskaffer du appen på Homey, slettes dens indstillinger, herunder et E|Forsyning-login
og en eventuel indsat browser-session. E|Forsyning-login slettes også, når du trykker
"Slet login" i indstillingerne eller vælger et andet værk. Du kan også rydde sessionen i appens indstillinger under "Avanceret: gem en
browser-session" → "Ryd session".
