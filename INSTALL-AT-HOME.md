# Installér Fjernvarme-appen på Havehuset

Appen kan **ikke** installeres over Athom-cloud-relayen herfra. Multipart-upload til
`/api/manager/devkit/` fejler med `400` (HTML "Internal Server Error", `x-homey-original-status: 500`).
Det er en kendt fejl på Homey Pro / Pro mini med firmware 13.5.5, og den rammer også en tom
"hello world"-app. Installation skal køres fra en maskine på samme netværk som Homey.

## Forudsætninger på computeren hjemme

- Node.js 24 eller nyere
- Homey CLI: `npm i -g homey`

## Trin

```bash
# 1. Log ind (åbn linket og godkend i browseren)
homey login

# 2. Vælg Havehuset
homey select --name Havehuset

# 3. Gå ind i app-mappen (den udpakkede fjernvarme-homey) og installer
cd sti/til/fjernvarme-homey
homey app install
```

Forventet output slutter med:

```
✓ Installing Homey App on `Havehuset` (...)
✓ Homey App `dk.fjernvarme` successfully installed
```

Hvis du vil se logudskrift direkte: `homey app run --remote` i stedet for `install`.

## Bagefter, i Homey-appen

1. **Enheder → Tilføj → Fjernvarme → Fjernvarme (460/0)**
2. **Mere → Apps → Fjernvarme → Indstillinger**
3. Kontrollér `plant=460`, `utility=0`, skriv MitID Bruger-ID, tryk **Start MitID-login**
4. Godkend i MitID-appen (4-cifret kode vises i indstillingerne og som push)
5. Data hentes automatisk og fordeles på sensorerne

## Flow-kort

- **Synkroniser nu** (action): starter MitID-login og sender koden som push
- **Data blev synkroniseret** (trigger): tokens `kwh_day`, `return_temp`
- **Sync fejlede** (trigger): token `error`

## Værksvælger

Appen indeholder de 11 KMD-baserede værker fra HA-integrationens `utilities.json`
(navn + by), med forudberegnede login-parametre:

| Værk | KMD-type | Kode |
| --- | --- | --- |
| Kredsløb, Galten | plugin-klient | 0455000 |
| Energi Ikast | Min Forsyning 2 | 0464000 |
| Struer Energi (live-testet) | Min Forsyning 2 | 0460000 |
| Envafors / SK Forsyning | Min Forsyning 2 | 0984000 |
| Frederikshavn Forsyning | Min Forsyning 2 | 0644000 |
| Vestforsyning | Min Forsyning 2 | 0859000 |
| Bornholms Energi & Forsyning | Min Forsyning 2 | 0176000 |
| Kalundborg Forsyning | Min Forsyning 2 | 0177001 |
| Albertslund Forsyning | Min Forsyning 2 | 0165000 |
| Nykøbing Sjælland Varmeværk | ikke fundet (manuel) | - |

Vælges i indstillingerne under **Forsyningsselskab**. Ukendte værker kan sættes
manuelt med plant/utility, og appen prøver selv at finde parametrene på portalen
(`lib/discovery.js`) hvis værket ikke er i listen.
