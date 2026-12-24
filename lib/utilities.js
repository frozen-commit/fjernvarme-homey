'use strict';

/**
 * Danske fjernvarmeværker på KMD Min Forsyning 2 / Easy Energy og E|Forsyning,
 * med forudberegnede login-parametre og offentliggjorte takster.
 *
 * Genereret af tools/gen_utilities.py. Redigér ikke filen i hånden.
 *
 * Kilder:
 *  - listen, login-parametrene og taksterne: DKAnord/fjernvarme-dk-ha (MIT)
 *  - login: discovery mod værkernes portaler
 *
 * `login: null` betyder at login-parametrene ikke er kendt; appen prøver
 * discovery igen ved login. `eforsyning` findes kun på værker, der bruger
 * E|Forsyning (forbrugernummer og webpinkode i stedet for MitID).
 * `tariffs: []` betyder at værket ikke har en offentlig takst.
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
        "motivationDkkPerKwhPerK": 0.01,
        "bonusTemp": 30.0,
        "penaltyTemp": 40.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1060.0,
        "fixedFeeDkkPerM2Year": 23.75,
        "sourceNote": "Kredsløb standard (ikke Vejlby-rabat), kr. inkl. moms. 2026-takst på Kredsløbs prisside: Forbrugsbidrag 668,00 kr./MWh (0,6680 kr./kWh), årligt effektbidrag 23,75 kr./m² (11,88 kr./m² lavenergi), standard abonnement måler 1,5–2,5 m³/t 1.060 kr./år (større målere 2.410/3.210/4.820 kr./år) og 0,010 kr./kWh/°C (bonus < 30 °C, gebyr > 40 °C)."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.7175,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": 0.01075,
        "bonusTemp": 30.0,
        "penaltyTemp": 40.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1150.0,
        "fixedFeeDkkPerM2Year": 26.0,
        "sourceNote": "Kredsløb standard (ikke Vejlby-rabat), kr. inkl. moms. Offentliggjort som gældende 1. januar–31. december 2027: Forbrugsbidrag 717,50 kr./MWh (0,7175 kr./kWh), årligt effektbidrag 26,00 kr./m² (13,00 kr./m² lavenergi), standard abonnement måler 1,5–2,5 m³/t 1.150 kr./år (større målere 2.614/3.480/5.227 kr./år) og 0,01075 kr./kWh/°C (bonus < 30 °C, gebyr > 40 °C)."
      }
    ]
  },
  {
    "id": "galten-varmevaerk",
    "name": "Galten Varmeværk",
    "city": "Galten",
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
        "priceDkkPerKwh": 0.45,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 337.5,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Takstblad 2026: Forbrugsbidrag 360,00 kr./MWh ekskl. moms / 450,00 kr./MWh inkl. moms (0,45 kr./kWh inkl. moms; generel +4 % regulering varslet pr. 2026-07-01). Faste bidrag (rumfangsbaseret): Effektbidrag 3,40 ekskl. / 4,25 kr./m³/år inkl. moms, produktionsomkostninger 3.000,00 ekskl. / 3.750,00 kr./enhed/år inkl. moms og målerbidrag 270,00 ekskl. / 337,50 kr./år inkl. moms. Afkølingstarif (kun s"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.515,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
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
        "motivationDkkPerKwhPerK": 0.00375,
        "bonusTemp": null,
        "penaltyTemp": 37.0,
        "neutralCurve": [
          [
            50.0,
            42.0
          ],
          [
            70.0,
            32.0
          ]
        ],
        "fixedFeeDkkPerYear": 875.0,
        "fixedFeeDkkPerM2Year": 25.0,
        "sourceNote": "Takstblad 2026 (Ikast/Bording): Forbrugspris 477,00 kr./MWh ekskl. moms / 596,25 kr./MWh inkl. moms (0,59625 kr./kWh inkl. moms). Arealafgift 20,00 ekskl. / 25,00 kr./m²/år inkl. moms samt fast målerabonnement 700,00 ekskl. / 875,00 kr./år inkl. moms. Motivationstarif (kun tillæg, ingen bonus): +3,00 kr. ekskl. / +3,75 kr. inkl. moms pr. °C/MWh (0,00375 kr./°C/kWh) over fremløbsafhængigt loft (42 "
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.57375,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": 0.00375,
        "bonusTemp": null,
        "penaltyTemp": 37.0,
        "neutralCurve": [
          [
            50.0,
            42.0
          ],
          [
            70.0,
            32.0
          ]
        ],
        "fixedFeeDkkPerYear": 875.0,
        "fixedFeeDkkPerM2Year": 25.0,
        "sourceNote": "Takstblad 2027 (Ikast/Bording, gældende fra 2027-01-01): Forbrugspris 459,00 kr./MWh ekskl. moms / 573,75 kr./MWh inkl. moms (0,57375 kr./kWh inkl. moms). Arealafgift 25,00 kr./m²/år og fast målerabonnement 875,00 kr./år inkl. moms. Samme dynamiske motivationstarif (+3,75 kr./°C/MWh inkl. moms, kun tillæg, maks. +10 %). Engesvang-zonen 2027: 663,75 kr./MWh = 0,66375 kr./kWh inkl. moms."
      }
    ]
  },
  {
    "id": "struer-energi",
    "name": "Struer Energi",
    "city": "Struer",
    "portalUrl": "https://struerenergi.dk/selvbetjening/",
    "status": "confirmed",
    "confirmed": true,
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
        "bonusTemp": 33.0,
        "penaltyTemp": 35.0,
        "neutralCurve": [
          [
            60,
            34
          ],
          [
            68,
            31
          ]
        ],
        "fixedFeeDkkPerYear": 975.0,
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
    "status": "confirmed",
    "confirmed": true,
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
        "priceDkkPerM3": 4.0,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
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
        "motivationPctPerK": 1.0,
        "bonusTemp": 30.0,
        "penaltyTemp": 40.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 875.0,
        "fixedFeeDkkPerM2Year": 23.75,
        "sourceNote": "Priser på fjernvarme 2026 (Frederikshavn Varme A/S, inkl. moms): Variabel pris 873,75 kr./MWh (699,00 ekskl.) pr. 1. nov. 2026 = 0,87375 kr./kWh (798,75 kr./MWh i jan–okt 2026). BBR arealbidrag 23,75 kr./m²/år (19,00 ekskl.), standard målerabonnement Qn 1,5–2,0 875,00 kr./år (700,00 ekskl.). Motivationstarif: ca. 1 % af den variable pris."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.9625,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": 30.0,
        "penaltyTemp": 40.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 875.0,
        "fixedFeeDkkPerM2Year": 23.75,
        "sourceNote": "Udmeldt varmepris 2027 (Frederikshavn Varme A/S, gældende fra 2027-01-01, inkl. moms): Variabel pris 962,50 kr./MWh (0,9625 kr./kWh), BBR arealbidrag 23,75 kr./m²/år og standard målerabonnement Qn 1,5–2,0 875,00 kr./år. Motivationstarif videreføres (ca. 1 % pr. °C under 30 °C / over 40 °C)."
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
        "motivationDkkPerKwhPerK": 0.00375,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": 20.4,
        "sourceNote": "Takster 2026 (Vestforsyning Varme A/S): Variabelt varmeforbrug 0,539 kr./kWh ekskl. moms / 0,67375 kr./kWh inkl. moms (vist som 0,674 kr./kWh). Fast abonnement: 16,32 ekskl. / 20,40 kr./m²/år inkl. moms af BBR bolig-/erhvervsareal (måler indgår i m²-abonnementet). Motivationstarif: ±0,003 kr./kWh/K ekskl. moms / ±0,00375 kr./kWh/K inkl. moms mod fremløbsafhængig forventet returtemperatur (+4 K neu"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.70125,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": 0.00375,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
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
        "motivationPctPerK": 1.0,
        "bonusTemp": 35.0,
        "penaltyTemp": 40.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 2838.75,
        "fixedFeeDkkPerM2Year": 51.25,
        "sourceNote": "Takstblad 2026 (Bornholms Varme, inkl. moms): Variabel afgift 697,50 kr./MWh + garantiprovision 30,00 kr./MWh = 727,50 kr./MWh (0,7275 kr./kWh; Pedersker: 1.231,25 kr./MWh). Rumafgift: 51,25 kr./m²/år (Pedersker: 31,25 kr./m²). Fast afgift: 2.838,75 kr./år. Afkølingsafregning: ±1 % pr. °C ift. forventet/acceptabel returtemperatur."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.7421,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": 35.0,
        "penaltyTemp": 40.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 2897.0,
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
        "bonusTemp": 45.0,
        "penaltyTemp": 45.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 337.5,
        "fixedFeeDkkPerM2Year": 45.625,
        "sourceNote": "Takster 2026 (Kalundborg Varmeforsyning): Variabel energipris 645,00 kr./MWh ekskl. moms / 806,25 kr./MWh inkl. moms (0,80625 kr./kWh). Belastningsbidrag: 0,50 ekskl. / 0,625 kr./m³ inkl. moms. Fast arealpris: 36,50 ekskl. / 45,625 kr./m²/år inkl. moms. Målerleje: 270,00 ekskl. / 337,50 kr./år inkl. moms (<= 1.000 m²). Motivationsfaktor: ±3,00 kr./MWh/°C ekskl. moms / ±0,00375 kr./kWh/°C inkl. mom"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.75225,
        "priceDkkPerM3": 0.63,
        "motivationDkkPerKwhPerK": 0.00375,
        "bonusTemp": 45.0,
        "penaltyTemp": 45.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 337.5,
        "fixedFeeDkkPerM2Year": 37.49,
        "sourceNote": "Kalundborg Varmeforsyning, takster pr. 01.01.2027, inkl. moms: variabel pris 601,80 ekskl. / 752,25 kr./MWh (0,75225 kr./kWh), arealbidrag 30,00 ekskl. / 37,49 kr./m²/år (første 1.000 m²), målerleje 270,00 ekskl. / 337,50 kr./år indtil 1.000 m², belastningsbidrag 0,50 ekskl. / 0,63 kr. pr. cirkuleret m³, motivationsfaktor 3,00 ekskl. / 3,75 kr./MWh/°C ved årsgennemsnits-returtemperatur 45 °C. Kild"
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
        "motivationPctPerK": 1.0,
        "bonusTemp": 35.0,
        "penaltyTemp": 40.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 328.93,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Fjernvarmetakster 2026 (månedsdifferentieret MWh-pris fra 716,05 kr./MWh i juli til 1.014,26 kr./MWh i jan inkl. moms; simpelt årssnit 672,38 kr./MWh ekskl. moms / 840,48 kr./MWh = 0,84048 kr./kWh inkl. moms). Faste takster (kW-baseret, ikke m²): kW-takst 1.975,68 ekskl. / 2.469,60 kr./kW/år inkl. moms og målertakst 263,14 ekskl. / 328,93 kr./år inkl. moms. Afkølingstakst: ±1 %/°C under 35 °C / ov"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.79863,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": 35.0,
        "penaltyTemp": 40.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 260.8,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Fjernvarmetakster 2027 (månedsdifferentieret MWh-pris fra 638,83 kr./MWh i aug til 988,28 kr./MWh i jan inkl. moms; simpelt årssnit 638,90 kr./MWh ekskl. moms / 798,63 kr./MWh = 0,79863 kr./kWh inkl. moms). Faste takster: kW-takst 2.017,20 ekskl. / 2.521,50 kr./kW/år inkl. moms og målertakst 208,64 ekskl. / 260,80 kr./år inkl. moms. Afkølingstakst: ±1 %/°C under 35 °C / over 40 °C."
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
    "login": {
      "clientId": "1DA5CFAF-F67F-4DA1-A1A6-513A7768F994",
      "redirectUri": "https://minforsyning-2.kmd.dk/login",
      "postLogoutUri": "https://minforsyning-2.kmd.dk/login",
      "loginType": "mf",
      "utilityCode": "0179001"
    },
    "tariffs": [
      {
        "validFrom": "2026-08-15",
        "validTo": "2027-01-31",
        "priceDkkPerKwh": 0.855,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1050.0,
        "fixedFeeDkkPerM2Year": 19.0,
        "sourceNote": "Varmepris pr. 2026-08-15 (Silkeborg Varme A/S, inkl. moms): Variabel forbrugspris 855,00 kr./MWh (0,855 kr./kWh). Fast effektbidrag: 19,00 kr./m²/år inkl. moms. Målerabonnement: 1.050,00 kr./år inkl. moms."
      },
      {
        "validFrom": "2027-02-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 1.04,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1100.0,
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
        "motivationPctPerK": 1.0,
        "bonusTemp": null,
        "penaltyTemp": 30.0,
        "neutralCurve": null,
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
    "status": "confirmed",
    "confirmed": true,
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
        "neutralCurve": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": 35.3,
        "sourceNote": "Priser og gebyrer 2026 (Lolland Varme A/S, inkl. moms): Variabel energipris 445,00 kr./MWh (0,445 kr./kWh). Mængdepris (cirkuleret vand): 2,8125 kr./m³ inkl. moms. Fast arealbidrag: 35,30 kr./m²/år inkl. moms."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.485,
        "priceDkkPerM3": 2.8125,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": 35.3,
        "sourceNote": "Nakskov/Søllested, pr. 01.01.2027, inkl. moms: forbrugsbidrag 388,00 ekskl. / 485,00 kr./MWh (0,485 kr./kWh), transportbidrag pr. m³ 2,2500 ekskl. / 2,8125 inkl., fast afgift under 16.000 m² 28,24 ekskl. / 35,30 kr./m²/år. Kilde: lollandforsyning.dk/priser-og-gebyrer"
      }
    ]
  },
  {
    "id": "halsnaes-forsyning",
    "name": "Halsnæs Forsyning",
    "city": "Frederiksværk / Halsnæs",
    "portalUrl": "https://hnf.dk/selvbetjening/",
    "status": "confirmed",
    "confirmed": true,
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
        "motivationPctPerK": 0.4,
        "bonusTemp": null,
        "penaltyTemp": 40.0,
        "neutralCurve": [
          [
            57.0,
            49.0
          ],
          [
            59.0,
            46.0
          ],
          [
            63.0,
            41.0
          ],
          [
            64.0,
            40.0
          ],
          [
            65.0,
            40.0
          ],
          [
            68.0,
            37.0
          ],
          [
            70.0,
            36.0
          ],
          [
            75.0,
            32.0
          ],
          [
            79.0,
            30.0
          ],
          [
            80.0,
            30.0
          ]
        ],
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
    "status": "confirmed",
    "confirmed": true,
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
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 864.0,
        "fixedFeeDkkPerM2Year": 22.0,
        "sourceNote": "Prisliste 2026 (Kerteminde Fjernvarme A/S, inkl. moms): Energipris 642,00 kr./MWh (0,642 kr./kWh). Vandmængdeafgift: 5,34 kr./m³ inkl. moms. Fast arealbidrag: 22,00 kr./m²/år og abonnement: 864,00 kr./år inkl. moms."
      }
    ]
  },
  {
    "id": "nyborg-forsyning",
    "name": "Nyborg Forsyning & Service",
    "city": "Nyborg",
    "portalUrl": "https://minforsyning-2.kmd.dk/?plant=120&utility=0&plus=True",
    "status": "confirmed",
    "confirmed": true,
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
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 750.0,
        "fixedFeeDkkPerM2Year": 16.0,
        "sourceNote": "Varmepriser 2026 (NFS Varme A/S / Nyborg Forsyning & Service, inkl. moms): Forbrugspris 750,00 kr./MWh (0,75 kr./kWh). Fast afgift (0–5.000 m²): 16,00 kr./m²/år og abonnement: 750,00 kr./år inkl. moms. Ingen særskilt afkølingstarif i takstblad 2026 (leveringsbestemmelser angiver generelt retur ≤ 40 °C / afkøling ≥ 30 °C)."
      }
    ]
  },
  {
    "id": "fors-roskilde",
    "name": "Fors A/S (Roskilde)",
    "city": "Roskilde / Holbæk",
    "portalUrl": "https://www.fors.dk/login/",
    "status": "confirmed",
    "confirmed": true,
    "login": {
      "clientId": "640E33BC-0DA6-4507-9659-85759E83613D",
      "redirectUri": "https://fors.dk/login/min-side/",
      "postLogoutUri": "https://fors.dk/login/",
      "loginType": "plugin",
      "utilityCode": "0626000"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.70409,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": 40.0,
        "penaltyTemp": 40.0,
        "neutralCurve": [
          [
            55.0,
            47.5
          ],
          [
            70.0,
            40.0
          ],
          [
            85.0,
            36.25
          ]
        ],
        "fixedFeeDkkPerYear": 625.0,
        "fixedFeeDkkPerM2Year": 38.45,
        "sourceNote": "Priser på fjernvarme i Roskilde 2026 (Fors Varme Roskilde A/S, inkl. moms): Variabel varmepris 704,09 kr./MWh inkl. moms / 563,27 ekskl. (0,70409 kr./kWh). Fast arealpris (0–500 m² BBR): 38,45 kr./m²/år inkl. moms / 30,76 ekskl. Målerabonnement: 625,00 kr./år inkl. moms / 500,00 ekskl. Dynamisk afkølingstakst uden midterzone (fors.dk/fjernvarme/faa-hjaelp-til-din-fjernvarme/afkoeling-og-returtempe"
      }
    ]
  },
  {
    "id": "glostrup-forsyning",
    "name": "Glostrup Forsyning",
    "city": "Glostrup",
    "portalUrl": "https://glostrupforsyning.dk/selvbetjening/min-forsyning",
    "status": "confirmed",
    "confirmed": true,
    "login": {
      "clientId": "1DA5CFAF-F67F-4DA1-A1A6-513A7768F994",
      "redirectUri": "https://minforsyning-2.kmd.dk/login",
      "postLogoutUri": "https://minforsyning-2.kmd.dk/login",
      "loginType": "mf",
      "utilityCode": "0364005"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.4338,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1053.5,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Prisliste 2026 (Glostrup Forsyning / Glostrup Varme A/S, inkl. moms): Forbrugsbidrag 120,50 kr./GJ inkl. moms (svarende til 433,80 kr./MWh = 0,4338 kr./kWh inkl. moms). Administrationsbidrag (BASIS og PLUS): 1.053,50 kr./år inkl. moms. Fast bidrag (kW-baseret, ikke m²): 930,25 kr./kW/år (1–1.500 kW) + evt. PLUS-abonnement 375,00 kr./mdr. og 10 % supplerende abonnementsbidrag af det faste bidrag (k"
      }
    ]
  },
  {
    "id": "ringsted-forsyning",
    "name": "Ringsted Forsyning",
    "city": "Ringsted",
    "portalUrl": "https://ringstedforsyning.dk/min-forsyning",
    "status": "confirmed",
    "confirmed": true,
    "login": {
      "clientId": "1DA5CFAF-F67F-4DA1-A1A6-513A7768F994",
      "redirectUri": "https://minforsyning-2.kmd.dk/login",
      "postLogoutUri": "https://minforsyning-2.kmd.dk/login",
      "loginType": "mf",
      "utilityCode": "0612000"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.57,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 658.83,
        "fixedFeeDkkPerM2Year": 23.75,
        "sourceNote": "Takstblad 2026 (Ringsted Fjernvarme A/S / Ringsted Forsyning, pr. 01.01.2026, inkl. moms): Variabel takst 456,00 ekskl. / 570,00 kr./MWh inkl. moms (0,57 kr./kWh). Fast arealbidrag efter BBR: 19,00 ekskl. / 23,75 kr./m²/år inkl. moms. Årligt bidrag måler: 527,06 ekskl. / 658,83 kr./år inkl. moms (evt. Aftale om Unittilslutning 2.375,00 kr./år eller Områdetillæg Benløse 2.500,00 kr./år kan lægges t"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.61875,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 658.83,
        "fixedFeeDkkPerM2Year": 25.0,
        "sourceNote": "Takstblad 2027 (Ringsted Fjernvarme A/S / Ringsted Forsyning, pr. 01.01.2027, inkl. moms): Variabel takst 495,00 ekskl. / 618,75 kr./MWh inkl. moms (0,61875 kr./kWh). Fast arealbidrag efter BBR: 20,00 ekskl. / 25,00 kr./m²/år inkl. moms. Årligt bidrag måler: 527,06 ekskl. / 658,83 kr./år inkl. moms (evt. Aftale om Unittilslutning 2.375,00 kr./år eller Områdetillæg Benløse 2.500,00 kr./år kan lægge"
      }
    ]
  },
  {
    "id": "fjernvarme-horsens",
    "name": "Fjernvarme Horsens",
    "city": "Horsens",
    "portalUrl": "https://eforsyning.dk/horsens/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "8B563AC8-706E-45C6-A23C-A6CABCAE3E41"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.685,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "motivationMaxPct": 35.0,
        "bonusTemp": 37.0,
        "penaltyTemp": 37.0,
        "neutralCurve": [
          [
            50.0,
            40.0
          ],
          [
            51.0,
            40.0
          ],
          [
            52.0,
            39.0
          ],
          [
            53.0,
            39.0
          ],
          [
            54.0,
            39.0
          ],
          [
            55.0,
            38.0
          ],
          [
            56.0,
            38.0
          ],
          [
            57.0,
            38.0
          ],
          [
            58.0,
            38.0
          ],
          [
            59.0,
            37.0
          ],
          [
            60.0,
            37.0
          ],
          [
            61.0,
            37.0
          ],
          [
            62.0,
            36.0
          ],
          [
            63.0,
            36.0
          ],
          [
            64.0,
            36.0
          ],
          [
            65.0,
            36.0
          ],
          [
            66.0,
            35.0
          ],
          [
            67.0,
            35.0
          ],
          [
            68.0,
            35.0
          ],
          [
            69.0,
            34.0
          ],
          [
            70.0,
            34.0
          ],
          [
            71.0,
            34.0
          ],
          [
            72.0,
            34.0
          ],
          [
            73.0,
            33.0
          ],
          [
            74.0,
            33.0
          ],
          [
            75.0,
            33.0
          ]
        ],
        "fixedFeeDkkPerYear": 825.0,
        "fixedFeeDkkPerM2Year": 30.625,
        "sourceNote": "Takstblad 2026 (Fjernvarme Horsens): Variabelt forbrugsbidrag 548,00 kr./MWh ekskl. moms / 685,00 kr./MWh inkl. moms (0,685 kr./kWh). Fast effektbidrag (<= 400 m² BBR): 24,50 ekskl. / 30,625 kr./m²/år inkl. moms. Abonnementsbidrag: 660,00 ekskl. / 825,00 kr./år inkl. moms. Motivationstarif: ±1 %/°C (maks. ±35 %) ift. fremløbsafhængig forventet returtemperatur (33–40 °C ved 75–50 °C fremløb; bruger"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.705,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "motivationMaxPct": 35.0,
        "bonusTemp": 37.0,
        "penaltyTemp": 37.0,
        "neutralCurve": [
          [
            50,
            40
          ],
          [
            51,
            40
          ],
          [
            52,
            39
          ],
          [
            54,
            39
          ],
          [
            55,
            38
          ],
          [
            58,
            38
          ],
          [
            59,
            37
          ],
          [
            61,
            37
          ],
          [
            62,
            36
          ],
          [
            65,
            36
          ],
          [
            66,
            35
          ],
          [
            68,
            35
          ],
          [
            69,
            34
          ],
          [
            72,
            34
          ],
          [
            73,
            33
          ],
          [
            75,
            33
          ]
        ],
        "fixedFeeDkkPerYear": 837.5,
        "fixedFeeDkkPerM2Year": 31.5,
        "sourceNote": "Takstblad 2027 (Fjernvarme Horsens), pr. 01.01.2027, inkl. moms: forbrugsbidrag 564,00 ekskl. / 705,00 kr./MWh (0,705 kr./kWh), effektbidrag 25,20 ekskl. / 31,50 kr./m²/år (<= 400 m² BBR), abonnementsbidrag 670,00 ekskl. / 837,50 kr./år, motivationstarif 1 %/°C (maks. ±35 %) ift. fremløbsafhængig forventet returtemperatur. Kilde: fjernvarmehorsens.dk/priser-oekonomi/takstblad"
      }
    ]
  },
  {
    "id": "lolland-forsyning-ost",
    "name": "Lolland Forsyning (øst)",
    "city": "Bandholm / Nørreballe / Østofte / Stokkemarke",
    "portalUrl": "https://lollandforsyning.dk/kunde/varme/",
    "status": "confirmed",
    "confirmed": true,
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
        "priceDkkPerKwh": 0.64,
        "priceDkkPerM3": 1.99,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": 51.55,
        "sourceNote": "Område øst (Bandholm, Nørreballe, Østofte og Stokkemarke), pr. 01.01.2026, inkl. moms: forbrugsbidrag 512,00 ekskl. / 640,00 kr./MWh (0,64 kr./kWh), transportbidrag pr. m³ 1,59 ekskl. / 1,99 kr./m³, fast afgift 41,24 ekskl. / 51,55 kr./m²/år. Kilde: lollandforsyning.dk/kunde/varme/priser-og-gebyrer/priser-og-gebyrer-2026/"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.655,
        "priceDkkPerM3": 2.8125,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": 51.55,
        "sourceNote": "Område øst, pr. 01.01.2027, inkl. moms: forbrugsbidrag 524,00 ekskl. / 655,00 kr./MWh (0,655 kr./kWh), transportbidrag pr. m³ 2,25 kr. ekskl. moms (2,8125 inkl.), fast afgift 51,55 kr./m²/år. Kilde: lollandforsyning.dk/priser-og-gebyrer"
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
        "bonusTemp": null,
        "penaltyTemp": 50.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": 26.25,
        "sourceNote": "Priser for varme 2026 (Frederiksberg Fjernvarme, inkl. moms): Variabel takst 624,26 kr./MWh (0,62426 kr./kWh). Fast arealbidrag: 26,25 kr./m²/år inkl. moms. Afkølingstillæg (kun straf): +5,31 kr./MWh/°C inkl. moms (+0,00531 kr./kWh/°C) ved returtemperatur over 50 °C."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.61716,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": 0.00531,
        "bonusTemp": null,
        "penaltyTemp": 50.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": 27.5,
        "sourceNote": "Fjernvarme 2027 pr. 2027-01-01 (Frederiksberg Forsyning, inkl. moms): Vægtet årspris 617,16 kr./MWh (0,61716 kr./kWh). Fast afgift pr. m² etageareal: 27,50 kr./m²/år inkl. moms. Dårlig afkøling pr. °C pr. MWh over 50 °C: 5,31 kr./MWh/°C (0,00531 kr./kWh/°C)."
      }
    ]
  }
];

function byId(id) {
  return UTILITIES.find((u) => u.id === id) || null;
}

module.exports = { UTILITIES, byId };
