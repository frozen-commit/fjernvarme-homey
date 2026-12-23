'use strict';

/**
 * KMD-baserede danske fjernvarmeværker med forudberegnede login-parametre og
 * takster.
 *
 * Kilder:
 *  - listen og taksterne: DKAnord/fjernvarme-dk-ha (MIT), utilities.json
 *  - login: discovery mod værkernes portaler
 *
 * `login: null` betyder at discovery ikke kunne finde parametre; appen proever
 * igen ved login.
 *
 * `tariffs` gælder kun fra validFrom til og med validTo (se lib/tariffs.js).
 * Mangler der en takst for en dag, viser appen ingen pris for den. En ny takst
 * tilføjes som endnu et element; ret ikke i en gammel, for historikken bruger den.
 */

const UTILITIES = [
  {
    "id": "kredslob",
    "name": "Kredsløb",
    "city": "Aarhus / Brabrand",
    "portalUrl": "https://minvarme.kredslob.dk/",
    "status": "confirmed",
    "confirmed": true,
    "login": {
      "clientId": "48A281C0-95CB-48EE-A018-3F7941E6D46A",
      "redirectUri": "https://minvarme.kredslob.dk/min-varme",
      "postLogoutUri": "https://minvarme.kredslob.dk",
      "loginType": "plugin",
      "utilityCode": "0455000"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.668,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Fra DKAnord/fjernvarme-dk-ha utilities.json (22-12-2026). Kun varmeprisen er lagt ind; faste bidrag og motivation mangler."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.7175,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": 0.01075,
        "bonusTemp": 30,
        "penaltyTemp": 40,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Kredsløb standard (ikke Vejlby-rabat), kr. inkl. moms. Offentliggjort som gældende 1. januar–31. december 2027: 0,7175 kr/kWh og 0,01075 kr/kWh/°C (bonus under 30 °C, gebyr over 40 °C)."
      }
    ]
  },
  {
    "id": "galten-varmevaerk",
    "name": "Galten Varmeværk",
    "city": "Galten",
    "portalUrl": "https://minvarme.kredslob.dk/",
    "status": "pending_test",
    "confirmed": false,
    "login": {
      "clientId": "48A281C0-95CB-48EE-A018-3F7941E6D46A",
      "redirectUri": "https://minvarme.kredslob.dk/min-varme",
      "postLogoutUri": "https://minvarme.kredslob.dk",
      "loginType": "plugin",
      "utilityCode": "0455000"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.45,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Fra DKAnord/fjernvarme-dk-ha utilities.json (22-12-2026). Kun varmeprisen er lagt ind; faste bidrag og motivation mangler."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.515,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "fixedFeeDkkPerYear": 351.25,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Takstblad 2027 (gældende fra 2027-01-01): Forbrugsbidrag 412,00 kr./MWh ekskl. moms / 515,00 kr./MWh inkl. moms (0,515 kr./kWh inkl. moms). Effektbidrag 3,55 ekskl. / 4,44 kr./m³/år inkl. moms, produktionsomkostninger 3.120,00 ekskl. / 3.900,00 kr./år inkl. moms og målerbidrag 281,00 ekskl. / 351,25 kr./år inkl. moms. Afkølingstarif (årsafkøling ΔT): 7,50 kr./MWh/K inkl. moms under 30 °C ΔT."
      }
    ]
  },
  {
    "id": "energi-ikast",
    "name": "Energi Ikast",
    "city": "Ikast",
    "portalUrl": "https://energi-ikast.dk/",
    "status": "confirmed",
    "confirmed": true,
    "login": {
      "clientId": "1DA5CFAF-F67F-4DA1-A1A6-513A7768F994",
      "redirectUri": "https://minforsyning-2.kmd.dk/login",
      "postLogoutUri": "https://minforsyning-2.kmd.dk/login",
      "loginType": "mf",
      "utilityCode": "0464000"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.59625,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Fra DKAnord/fjernvarme-dk-ha utilities.json (22-12-2026). Kun varmeprisen er lagt ind; faste bidrag og motivation mangler."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.57375,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": 0.00375,
        "bonusTemp": 0,
        "penaltyTemp": 37,
        "fixedFeeDkkPerYear": 875,
        "fixedFeeDkkPerM2Year": 25,
        "sourceNote": "Takstblad 2027 (Ikast/Bording, gældende fra 2027-01-01): Forbrugspris 459,00 kr./MWh ekskl. moms / 573,75 kr./MWh inkl. moms (0,57375 kr./kWh inkl. moms). Arealafgift 25,00 kr./m²/år og fast målerabonnement 875,00 kr./år inkl. moms. Samme dynamiske motivationstarif (+3,75 kr./°C/MWh inkl. moms, kun tillæg, maks. +10 %). Engesvang-zonen 2027: 663,75 kr./MWh = 0,66375 kr./kWh inkl. moms."
      }
    ]
  },
  {
    "id": "struer-energi",
    "name": "Struer Energi",
    "city": "Struer",
    "portalUrl": "https://struerenergi.dk/selvbetjening/",
    "status": "pending_test",
    "confirmed": false,
    "login": {
      "clientId": "1DA5CFAF-F67F-4DA1-A1A6-513A7768F994",
      "redirectUri": "https://minforsyning-2.kmd.dk/login",
      "postLogoutUri": "https://minforsyning-2.kmd.dk/login",
      "loginType": "mf",
      "utilityCode": "0460000"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.725,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": 0.01,
        "bonusTemp": 33,
        "penaltyTemp": 35,
        "neutralCurve": [[60, 34], [68, 31]],
        "fixedFeeDkkPerYear": 975,
        "fixedFeeDkkPerM2Year": 10.25,
        "sourceNote": "Tariffer 2026 (Struer Energi Fjernvarme A/S): Energipris 0,580 kr./kWh ekskl. moms / 0,725 kr./kWh inkl. moms. Abonnementsbidrag standardisoleret bolig: 8,20 ekskl. / 10,25 kr./m²/år inkl. moms (BR18 lavenergi: 6,15 ekskl. / 7,69 inkl.; kælder: 2,05 ekskl. / 2,56 inkl.). Måler- og administrationsbidrag: 780,00 ekskl. / 975,00 kr./år inkl. moms. Motivationstarif: ±0,008 kr./kWh/K ekskl. moms / ±0,0"
      }
    ]
  },
  {
    "id": "envafors",
    "name": "Envafors / SK Forsyning",
    "city": "Slagelse / Korsør",
    "portalUrl": "https://www.envafors.dk/slagelse/selvbetjening/min-side",
    "status": "pending_test",
    "confirmed": false,
    "login": {
      "clientId": "1DA5CFAF-F67F-4DA1-A1A6-513A7768F994",
      "redirectUri": "https://minforsyning-2.kmd.dk/login",
      "postLogoutUri": "https://minforsyning-2.kmd.dk/login",
      "loginType": "mf",
      "utilityCode": "0984000"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.67125,
        "priceDkkPerM3": 4,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "fixedFeeDkkPerYear": 828.75,
        "fixedFeeDkkPerM2Year": 27.13,
        "sourceNote": "Priser for fjernvarme 2026 (SK Varme A/S / Envafors A/S, Slagelse og Korsør): Variabel afgift 537,00 kr./MWh ekskl. moms / 671,25 kr./MWh inkl. moms (0,67125 kr./kWh). Cirkuleret fjernvarmevand: 3,20 ekskl. / 4,00 kr./m³ inkl. moms (afkøling afregnes via vandmængden). Fast afgift (0–999 m² BBR, maks. 160 m² for enfamilieboliger): 21,70 ekskl. / 27,13 kr./m²/år inkl. moms. Årsabonnement måler (<= 2"
      }
    ]
  },
  {
    "id": "frederikshavn-forsyning",
    "name": "Frederikshavn Forsyning",
    "city": "Frederikshavn",
    "portalUrl": "https://www.forsyningen.dk/selvbetjening",
    "status": "confirmed",
    "confirmed": true,
    "login": {
      "clientId": "1DA5CFAF-F67F-4DA1-A1A6-513A7768F994",
      "redirectUri": "https://minforsyning-2.kmd.dk/login",
      "postLogoutUri": "https://minforsyning-2.kmd.dk/login",
      "loginType": "mf",
      "utilityCode": "0644000"
    },
    "tariffs": [
      {
        "validFrom": "2026-11-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.87375,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Fra DKAnord/fjernvarme-dk-ha utilities.json (22-12-2026). Kun varmeprisen er lagt ind; faste bidrag og motivation mangler."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.9625,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": 30,
        "penaltyTemp": 40,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Udmeldt varmepris 2027 (Frederikshavn Varme A/S, gældende fra 2027-01-01): Variabel pris 962,50 kr./MWh inkl. moms (0,9625 kr./kWh). Motivationstarif videreføres (ca. 1 % pr. °C ved afvigelse under 30 °C / over 40 °C)."
      }
    ]
  },
  {
    "id": "vestforsyning",
    "name": "Vestforsyning",
    "city": "Holstebro",
    "portalUrl": "https://www.vestforsyning.dk/selvbetjening/",
    "status": "confirmed",
    "confirmed": true,
    "login": {
      "clientId": "1DA5CFAF-F67F-4DA1-A1A6-513A7768F994",
      "redirectUri": "https://minforsyning-2.kmd.dk/login",
      "postLogoutUri": "https://minforsyning-2.kmd.dk/login",
      "loginType": "mf",
      "utilityCode": "0859000"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.67375,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Fra DKAnord/fjernvarme-dk-ha utilities.json (22-12-2026). Kun varmeprisen er lagt ind; faste bidrag og motivation mangler."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.70125,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": 0.00375,
        "bonusTemp": null,
        "penaltyTemp": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": 21.2125,
        "sourceNote": "Offentliggjorte 2027-takster (gældende fra 2027-01-01): Variabelt varmeforbrug 0,561 kr./kWh ekskl. moms / 0,70125 kr./kWh inkl. moms. Fast abonnement: 16,97 ekskl. / 21,2125 kr./m²/år inkl. moms (måler indgår). Motivationstarif: ±0,00375 kr./kWh/K inkl. moms mod fremløbsafhængig forventet returtemperatur (+4 K neutralzone)."
      }
    ]
  },
  {
    "id": "beof",
    "name": "Bornholms Energi & Forsyning (BEOF)",
    "city": "Bornholm",
    "portalUrl": "https://minforsyning.beof.dk/",
    "status": "confirmed",
    "confirmed": true,
    "login": {
      "clientId": "1DA5CFAF-F67F-4DA1-A1A6-513A7768F994",
      "redirectUri": "https://minforsyning-2.kmd.dk/login",
      "postLogoutUri": "https://minforsyning-2.kmd.dk/login",
      "loginType": "mf",
      "utilityCode": "0176000"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.7275,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Fra DKAnord/fjernvarme-dk-ha utilities.json (22-12-2026). Kun varmeprisen er lagt ind; faste bidrag og motivation mangler."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.7421,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": 35,
        "penaltyTemp": 40,
        "fixedFeeDkkPerYear": 2897,
        "fixedFeeDkkPerM2Year": 52.3,
        "sourceNote": "Takstblad 2027 (Bornholms Energi & Forsyning, gældende fra 2027-01-01): Variabel afgift 742,10 kr./MWh inkl. moms (0,7421 kr./kWh). Fast afgift: 52,30 kr./m²/år inkl. moms. Fast abonnement: 2.897,00 kr./år inkl. moms. Afkølingsafregning: ±1 % pr. °C ift. forventet/acceptabel returtemperatur (35–40 °C)."
      }
    ]
  },
  {
    "id": "kalundborg-forsyning",
    "name": "Kalundborg Forsyning",
    "city": "Kalundborg",
    "portalUrl": "https://kalfor.dk/selvbetjening/min-forsyning",
    "status": "confirmed",
    "confirmed": true,
    "login": {
      "clientId": "1DA5CFAF-F67F-4DA1-A1A6-513A7768F994",
      "redirectUri": "https://minforsyning-2.kmd.dk/login",
      "postLogoutUri": "https://minforsyning-2.kmd.dk/login",
      "loginType": "mf",
      "utilityCode": "0177001"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.80625,
        "priceDkkPerM3": 0.625,
        "motivationDkkPerKwhPerK": 0.00375,
        "bonusTemp": 45,
        "penaltyTemp": 45,
        "fixedFeeDkkPerYear": 337.5,
        "fixedFeeDkkPerM2Year": 45.625,
        "sourceNote": "Takster 2026 (Kalundborg Varmeforsyning): Variabel energipris 645,00 kr./MWh ekskl. moms / 806,25 kr./MWh inkl. moms (0,80625 kr./kWh). Belastningsbidrag: 0,50 ekskl. / 0,625 kr./m³ inkl. moms. Fast arealpris: 36,50 ekskl. / 45,625 kr./m²/år inkl. moms. Målerleje: 270,00 ekskl. / 337,50 kr./år inkl. moms (<= 1.000 m²). Motivationsfaktor: ±3,00 kr./MWh/°C ekskl. moms / ±0,00375 kr./kWh/°C inkl. mom"
      }
    ]
  },
  {
    "id": "albertslund-forsyning",
    "name": "Albertslund Forsyning",
    "city": "Albertslund",
    "portalUrl": "https://forsyning.albertslund.dk/selvbetjening",
    "status": "confirmed",
    "confirmed": true,
    "login": {
      "clientId": "1DA5CFAF-F67F-4DA1-A1A6-513A7768F994",
      "redirectUri": "https://minforsyning-2.kmd.dk/login",
      "postLogoutUri": "https://minforsyning-2.kmd.dk/login",
      "loginType": "mf",
      "utilityCode": "0165000"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.84048,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Fra DKAnord/fjernvarme-dk-ha utilities.json (22-12-2026). Kun varmeprisen er lagt ind; faste bidrag og motivation mangler."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.79863,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": 35,
        "penaltyTemp": 40,
        "fixedFeeDkkPerYear": 260.8,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Fjernvarmetakster 2027 (månedsdifferentieret MWh-pris fra 638,83 kr./MWh i aug til 988,28 kr./MWh i jan inkl. moms; simpelt årssnit 638,90 kr./MWh ekskl. moms / 798,63 kr./MWh = 0,79863 kr./kWh inkl. moms). Faste takster: kW-takst 2.017,20 ekskl. / 2.521,50 kr./kW/år inkl. moms og målertakst 208,64 ekskl. / 260,80 kr./år inkl. moms. Afkølingstakst: ±1 %/°C under 35 °C / over 40 °C."
      }
    ]
  },
  {
    "id": "frederiksberg-forsyning",
    "name": "Frederiksberg Forsyning",
    "city": "Frederiksberg",
    "portalUrl": "https://www.frb-forsyning.dk/selvbetjening/",
    "status": "pending_test",
    "confirmed": false,
    "login": null,
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.62426,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": 0.00531,
        "bonusTemp": 0,
        "penaltyTemp": 50,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": 26.25,
        "sourceNote": "Priser for varme 2026 (Frederiksberg Fjernvarme, inkl. moms): Variabel takst 624,26 kr./MWh (0,62426 kr./kWh). Fast arealbidrag: 26,25 kr./m²/år inkl. moms. Afkølingstillæg (kun straf): +5,31 kr./MWh/°C inkl. moms (+0,00531 kr./kWh/°C) ved returtemperatur over 50 °C."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.61716,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Fra DKAnord/fjernvarme-dk-ha utilities.json (22-12-2026). Kun varmeprisen er lagt ind; faste bidrag og motivation mangler."
      }
    ]
  },
  {
    "id": "silkeborg-forsyning",
    "name": "Silkeborg Forsyning",
    "city": "Silkeborg",
    "portalUrl": "https://www.silkeborgforsyning.dk/selvbetjening/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "tariffs": [
      {
        "validFrom": "2026-08-15",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.855,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Fra DKAnord/fjernvarme-dk-ha utilities.json (22-12-2026). Kun varmeprisen er lagt ind; faste bidrag og motivation mangler."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-01-31",
        "priceDkkPerKwh": 0.855,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Januar 2027 ifølge noten til taksten fra 2027-02-01: uændret 0,855 kr./kWh. Faste bidrag for januar er ikke oplyst."
      },
      {
        "validFrom": "2027-02-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 1.04,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "fixedFeeDkkPerYear": 1100,
        "fixedFeeDkkPerM2Year": 20.5,
        "sourceNote": "Varslet prisstigning pr. 2027-02-01 (jan 2027 uændret 0,855 kr./kWh): Variabel forbrugspris 1.040,00 kr./MWh inkl. moms (1,04 kr./kWh). Fast effektbidrag: 20,50 kr./m²/år og målerabonnement: 1.100,00 kr./år inkl. moms."
      }
    ]
  },
  {
    "id": "bronderslev-forsyning",
    "name": "Brønderslev Forsyning",
    "city": "Brønderslev",
    "portalUrl": "https://www.bronderslevforsyning.dk/",
    "status": "confirmed",
    "confirmed": true,
    "login": {
      "clientId": "1DA5CFAF-F67F-4DA1-A1A6-513A7768F994",
      "redirectUri": "https://minforsyning-2.kmd.dk/login",
      "postLogoutUri": "https://minforsyning-2.kmd.dk/login",
      "loginType": "mf",
      "utilityCode": "0682000"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.75825,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": 0,
        "penaltyTemp": 30,
        "fixedFeeDkkPerYear": 918.75,
        "fixedFeeDkkPerM2Year": 18.35,
        "sourceNote": "Takster varme 2026 (Brønderslev Varme A/S, inkl. moms): Variabel forbrugsafgift 758,25 kr./MWh (0,75825 kr./kWh). Fast bidrag: 18,35 kr./m²/år og abonnement: 918,75 kr./år inkl. moms (QP 1,5/SCYLAR). Motivationstarif (kun tillæg, ingen bonus): +1 %/°C ved årsgennemsnitlig returtemperatur over 30 °C."
      }
    ]
  },
  {
    "id": "lolland-forsyning",
    "name": "Lolland Forsyning",
    "city": "Nakskov / Lolland",
    "portalUrl": "https://lollandforsyning.dk/kunde/varme/",
    "status": "pending_test",
    "confirmed": false,
    "login": {
      "clientId": "1DA5CFAF-F67F-4DA1-A1A6-513A7768F994",
      "redirectUri": "https://minforsyning-2.kmd.dk/login",
      "postLogoutUri": "https://minforsyning-2.kmd.dk/login",
      "loginType": "mf",
      "utilityCode": "0636000"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.445,
        "priceDkkPerM3": 2.8125,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": 35.3,
        "sourceNote": "Priser og gebyrer 2026 (Lolland Varme A/S, inkl. moms): Variabel energipris 445,00 kr./MWh (0,445 kr./kWh). Mængdepris (cirkuleret vand): 2,8125 kr./m³ inkl. moms. Fast arealbidrag: 35,30 kr./m²/år inkl. moms."
      }
    ]
  },
  {
    "id": "halsnaes-forsyning",
    "name": "Halsnæs Forsyning",
    "city": "Frederiksværk / Halsnæs",
    "portalUrl": "https://hnf.dk/selvbetjening/",
    "status": "pending_test",
    "confirmed": false,
    "login": {
      "clientId": "1DA5CFAF-F67F-4DA1-A1A6-513A7768F994",
      "redirectUri": "https://minforsyning-2.kmd.dk/login",
      "postLogoutUri": "https://minforsyning-2.kmd.dk/login",
      "loginType": "mf",
      "utilityCode": "0698000"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.83,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": 0,
        "penaltyTemp": 40,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": 34.62,
        "sourceNote": "Takstblad varme 2026 (Halsnæs Forsyning, inkl. moms): Forbrugsafgift 830,00 kr./MWh (0,83 kr./kWh). Fast bidrag: 34,62 kr./m²/år inkl. moms. Motivationstarif (kun straf): +0,4 %/°C ved returtemperatur over fremløbsafhængig tabelværdi (49 °C ved 57 °C fremløb til 30 °C ved >= 79 °C; 40 °C ved 65 °C som fallback)."
      }
    ]
  },
  {
    "id": "kerteminde-forsyning",
    "name": "Kerteminde Forsyning",
    "city": "Kerteminde",
    "portalUrl": "https://www.kertemindeforsyning.dk/minforsyning-forbrugsapp",
    "status": "pending_test",
    "confirmed": false,
    "login": {
      "clientId": "1DA5CFAF-F67F-4DA1-A1A6-513A7768F994",
      "redirectUri": "https://minforsyning-2.kmd.dk/login",
      "postLogoutUri": "https://minforsyning-2.kmd.dk/login",
      "loginType": "mf",
      "utilityCode": "0178000"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.642,
        "priceDkkPerM3": 5.34,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "fixedFeeDkkPerYear": 864,
        "fixedFeeDkkPerM2Year": 22,
        "sourceNote": "Prisliste 2026 (Kerteminde Fjernvarme A/S, inkl. moms): Energipris 642,00 kr./MWh (0,642 kr./kWh). Vandmængdeafgift: 5,34 kr./m³ inkl. moms. Fast arealbidrag: 22,00 kr./m²/år og abonnement: 864,00 kr./år inkl. moms."
      }
    ]
  },
  {
    "id": "nyborg-forsyning",
    "name": "Nyborg Forsyning & Service",
    "city": "Nyborg",
    "portalUrl": "https://minforsyning-2.kmd.dk/?plant=120&utility=0&plus=True",
    "status": "pending_test",
    "confirmed": false,
    "login": {
      "clientId": "1DA5CFAF-F67F-4DA1-A1A6-513A7768F994",
      "redirectUri": "https://minforsyning-2.kmd.dk/login",
      "postLogoutUri": "https://minforsyning-2.kmd.dk/login",
      "loginType": "mf",
      "utilityCode": "0120000"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.75,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "fixedFeeDkkPerYear": 750,
        "fixedFeeDkkPerM2Year": 16,
        "sourceNote": "Varmepriser 2026 (NFS Varme A/S / Nyborg Forsyning & Service, inkl. moms): Forbrugspris 750,00 kr./MWh (0,75 kr./kWh). Fast afgift (0–5.000 m²): 16,00 kr./m²/år og abonnement: 750,00 kr./år inkl. moms. Ingen særskilt afkølingstarif i takstblad 2026 (leveringsbestemmelser angiver generelt retur ≤ 40 °C / afkøling ≥ 30 °C)."
      }
    ]
  }
];

function byId(id) {
  return UTILITIES.find((u) => u.id === id) || null;
}

module.exports = { UTILITIES, byId };
