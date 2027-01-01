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
        "motivationDkkPerKwhPerK": 0.0075,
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
        "motivationDkkPerKwhPerK": 0.0075,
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
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.67125,
        "priceDkkPerM3": 4.0,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 828.75,
        "fixedFeeDkkPerM2Year": 27.13,
        "sourceNote": "Official PDF 'SK Varme Prisblad 2027' (linked as 'Priser for varme 2027' on envafors.dk/slagelse/selvbetjening/priser). Covers SK Varme A/S, Slagelse/Korsør. Prices unchanged vs 2026. Kilde: https://www.envafors.dk/ref.aspx?id=5187"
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
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.7583,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationBonusPctPerK": 0,
        "motivationPenaltyPctPerK": 1.0,
        "motivationBonusMaxPct": null,
        "motivationPenaltyMaxPct": null,
        "bonusTemp": null,
        "penaltyTemp": 30,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 918.75,
        "fixedFeeDkkPerM2Year": 18.35,
        "sourceNote": "Utility's own 'Takster Varme 2027' page (page dated 2026-12-22). Prices identical to 2026. Kilde: https://bronderslevforsyning.dk/kundeservice/takster-priser/takster-varme-2027"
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
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.75,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationBonusPctPerK": 0,
        "motivationPenaltyPctPerK": 0.4,
        "motivationBonusMaxPct": null,
        "motivationPenaltyMaxPct": null,
        "bonusTemp": null,
        "penaltyTemp": 30,
        "neutralCurve": [
          [
            57,
            49
          ],
          [
            58,
            47
          ],
          [
            59,
            46
          ],
          [
            60,
            45
          ],
          [
            61,
            44
          ],
          [
            62,
            43
          ],
          [
            63,
            41
          ],
          [
            64,
            40
          ],
          [
            65,
            40
          ],
          [
            66,
            39
          ],
          [
            67,
            38
          ],
          [
            68,
            37
          ],
          [
            69,
            36
          ],
          [
            70,
            36
          ],
          [
            71,
            35
          ],
          [
            72,
            34
          ],
          [
            73,
            34
          ],
          [
            74,
            33
          ],
          [
            75,
            32
          ],
          [
            76,
            32
          ],
          [
            77,
            31
          ],
          [
            78,
            31
          ],
          [
            79,
            30
          ],
          [
            80,
            30
          ]
        ],
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": 35.08,
        "sourceNote": "Halsnæs Forsyning operates two heating companies with different tariffs. The group-1 2026 figures (0,83 kr/kWh, 34,62 kr/m²) match Halsnæs Varme A/S (Frederiksværk), so the Halsnæs Varme A/S 2027 PDF is used. Hundested Varme ApS 2027 (different: 1.025,00 kr/MWh, 41,14 kr/m²) is NOT used. Kilde: https://hnf.dk/files/media/document/VARME_Halsn%C3%A6s_2027.pdf"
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
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.595,
        "priceDkkPerM3": 5.48,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 887.0,
        "fixedFeeDkkPerM2Year": 22.5,
        "sourceNote": "Table on the utility's own 'Priser for fjernvarme' page has 2026 and 2027 columns, all amounts 'inkl. moms'. Price falls from 0,642 to 0,595 kr/kWh. Kilde: https://www.kertemindeforsyning.dk/varme/priser-for-fjernvarme"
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
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.75,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 750.0,
        "fixedFeeDkkPerM2Year": 16.0,
        "sourceNote": "Nyborg Forsyning's own 'Nye priser 2027' page: prices apply 01.01-31.12.2027. No motivation/afkøling tariff listed. Kilde: https://www.nfs.as/nyheder/nye-priser-2027/"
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
        "motivationBonusDkkPerKwhPerK": 0.00264,
        "motivationPenaltyDkkPerKwhPerK": 0.00529,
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
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.73371,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationBonusDkkPerKwhPerK": 0.00288,
        "motivationPenaltyDkkPerKwhPerK": 0.00576,
        "bonusTemp": 40,
        "penaltyTemp": 40,
        "neutralCurve": [
          [
            55,
            47.5
          ],
          [
            70,
            40
          ],
          [
            85,
            36.25
          ]
        ],
        "fixedFeeDkkPerYear": 625.0,
        "fixedFeeDkkPerM2Year": 39.99,
        "sourceNote": "Fors Varme Roskilde A/S on fors.dk (2027/2026 columns). Fors also has Holbæk/Jyderup etc. tariffs (different prices) - the Roskilde tariff is used because the 2026 group-1 figures (704,09 kr/MWh, 625 kr/år, 38,45 kr/m²) match Roskilde. Confirmed by fors.dk news 'Prisoverblik for 2027' (23/12/2026): 704,09 -> 733,71 kr./MWh and 38,45 -> 39,99 kr./m². Kilde: https://www.fors.dk/priser/priser-paa-fje"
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
        "motivationDkkPerKwhPerK": 0.004,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1053.5,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Prisliste 2026 (Glostrup Forsyning / Glostrup Varme A/S, inkl. moms): Forbrugsbidrag 120,50 kr./GJ inkl. moms (svarende til 433,80 kr./MWh = 0,4338 kr./kWh inkl. moms). Administrationsbidrag (BASIS og PLUS): 1.053,50 kr./år inkl. moms. Fast bidrag (kW-baseret, ikke m²): 930,25 kr./kW/år (1–1.500 kW) + evt. PLUS-abonnement 375,00 kr./mdr. og 10 % supplerende abonnementsbidrag af det faste bidrag (k"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.4761,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": 0.004,
        "bonusTemp": 26,
        "penaltyTemp": 32,
        "neutralCurve": [
          [
            30,
            1
          ],
          [
            130,
            101
          ]
        ],
        "fixedFeeDkkPerYear": 1053.5,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Official 'Prisliste 2027' PDF, gældende 1. januar - 31. december 2027, all prices incl. moms. kwh price derived from the GJ price (allowed conversion, stated in quote/note). Kilde: https://glostrupforsyning.dk/files/media/document/Glostrup%20Forsyning%20%20-%20Prisliste%202027.pdf"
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
    "id": "forsyning-helsingor-kmd",
    "name": "Forsyning Helsingør (Mit FH)",
    "city": "Helsingør",
    "portalUrl": "https://www.fh.dk/selvbetjening/mit-fh",
    "status": "pending_test",
    "confirmed": false,
    "login": null,
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.56739,
        "priceDkkPerM3": 4.39,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1203.75,
        "fixedFeeDkkPerM2Year": 27.88,
        "sourceNote": "Takster 2026 (Forsyning Helsingør Varme A/S): Variabelt varmebidrag 453,91 kr./MWh ekskl. moms / 567,39 kr./MWh inkl. moms (0,56739 kr./kWh). Variabelt transportbidrag: 3,51 ekskl. / 4,39 kr./m³ inkl. moms (fremløbskorrigeret afkølingsafregning). Fast arealbidrag (BBR): 22,30 ekskl. / 27,88 kr./m²/år inkl. moms. Målerabonnement (lille måler inkl. vekslerleje): 963,00 ekskl. / 1.203,75 kr./år inkl."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.57874,
        "priceDkkPerM3": 4.48,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1227.5,
        "fixedFeeDkkPerM2Year": 28.43,
        "sourceNote": "Takster 2027 (Forsyning Helsingør Varme A/S): Variabelt varmebidrag 462,99 kr./MWh ekskl. moms / 578,74 kr./MWh inkl. moms (0,57874 kr./kWh). Variabelt transportbidrag: 3,58 ekskl. / 4,48 kr./m³ inkl. moms (fremløbskorrigeret afkølingsafregning). Fast arealbidrag (BBR): 22,75 ekskl. / 28,43 kr./m²/år inkl. moms. Målerabonnement (lille måler inkl. vekslerleje): 982,00 ekskl. / 1.227,50 kr./år inkl."
      }
    ]
  },
  {
    "id": "soroe-fjernvarme",
    "name": "Sorø Fjernvarme",
    "city": "Sorø",
    "portalUrl": "https://eforsyning.dk/soroe/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "CE44A147-CE18-483B-81AF-29A188E33067"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.981,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": 35.0,
        "penaltyTemp": 45.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": 35.96,
        "sourceNote": "Variabelt bidrag 0,981 kr./kWh inkl. moms (0,784 ekskl.). Returtemperatur: 1 % pr. grad under 35 °C / over 45 °C (årligt gennemsnit, kun variabelt bidrag; kilde: affaldplus.dk/soroe-fjernvarme/returtemperatur)."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.94875,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": 35.0,
        "penaltyTemp": 45.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": 46.82,
        "sourceNote": "Prisoversigt 2027 (Sorø Fjernvarme / AffaldPlus, gældende fra 2027-01-01): Variabelt bidrag 948,75 kr./MWh inkl. moms (0,94875 kr./kWh). Fast arealbidrag: 46,82 kr./m²/år inkl. moms. Returtemperatur: ±1 % pr. °C under 35 °C / over 45 °C."
      }
    ]
  },
  {
    "id": "hjorring-varmeforsyning",
    "name": "Hjørring Varmeforsyning",
    "city": "Hjørring",
    "portalUrl": "https://eforsyning.dk/hjvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "B30A6948-2461-4827-B8EB-5D93169CCB8B"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.50625,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.5,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Priser 2026 (Hjørring Varmeforsyning): Forbrug 405,00 kr./MWh ekskl. moms / 506,25 kr./MWh inkl. moms (0,50625 kr./kWh). Fast effektbidrag (ikke m²): 223,40 ekskl. / 279,25 kr./Mcal/h/år inkl. moms. Afkølingsbidrag (kun straf på årsafkøling ΔT): +1,5 % pr. manglende grad under 25 °C afkøling."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.5275,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.5,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Priser 2027 (Hjørring Varmeforsyning): Forbrug 422,00 kr./MWh ekskl. moms / 527,50 kr./MWh inkl. moms (0,5275 kr./kWh). Fast effektbidrag: 232,83 ekskl. / 291,04 kr./Mcal/h/år inkl. moms. Afkølingsbidrag (årsafkøling ΔT): +1,5 % pr. manglende grad under 25 °C afkøling."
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
    "id": "vestforbraending",
    "name": "Vestforbrænding",
    "city": "Glostrup / Storkøbenhavn",
    "portalUrl": "https://eforsyning.dk/vestfor/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "C3FFBD4F-139B-4F4B-A243-478C7B1DCE5A"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.52619,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Priser 2026 (Vestforbrænding): Variabel varmepris inkl. affaldsvarmeafgift 420,95 kr./MWh ekskl. moms / 526,19 kr./MWh inkl. moms (0,52619 kr./kWh). Fast varmepris (3-års prognose, 0–799 MWh): 263,36 ekskl. / 329,20 kr./MWh inkl. moms (intet m²- eller målerbidrag). Ingen særskilt afkølingstarif."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.56828,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Official price table on vestfor.dk ('Priser og gebyrer') with period selector '1. januar 2027 - 31. december 2027', area 'Vestforbrænding, ekskl. Deltakvarteret'. Prices shown 'Kr. inkl. moms'. 2026 value in the same table is 526,19 kr./MWh, matching t2026. Second area 'Deltakvarteret, Vinge' has a different tariff (fast 485,21 kr./month, variabel 629,38 kr./MWh) and is not used. Fast varmepris 20"
      }
    ]
  },
  {
    "id": "egedal-fjernvarme",
    "name": "Egedal Fjernvarme A/S",
    "city": "Ølstykke / Stenløse",
    "portalUrl": "https://www.egedalfjernvarme.dk/eforsyning/",
    "status": "pending_test",
    "confirmed": false,
    "login": null,
    "eforsyning": {
      "supplierId": "8E4CF8E1-14BC-4F27-B006-7DAFD898AABB"
    },
    "tariffs": [
      {
        "validFrom": "2026-08-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.54625,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": 0.01025,
        "bonusTemp": null,
        "penaltyTemp": 37.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 625.0,
        "fixedFeeDkkPerM2Year": 26.25,
        "sourceNote": "Takstblad 2026 pr. 1. august (jan–jul 2026: 480,00 kr./MWh = 0,48 kr./kWh inkl. moms): Variabel varmepris 437,00 kr./MWh ekskl. moms / 546,25 kr./MWh inkl. moms (0,54625 kr./kWh). Fast arealafgift: 21,00 ekskl. / 26,25 kr./m²/år inkl. moms. Fast varmepris: 140,00 ekskl. / 175,00 kr./MWh inkl. moms. Måler-/administrationsbidrag: 500,00 ekskl. / 625,00 kr./år inkl. moms. Incitamentspris (kun tillæg)"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.54625,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": 0.01025,
        "bonusTemp": null,
        "penaltyTemp": 37.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 625.0,
        "fixedFeeDkkPerM2Year": 33.125,
        "sourceNote": "Takstblad 2027 (gældende fra 2027-01-01): Variabel varmepris uændret 437,00 ekskl. / 546,25 kr./MWh inkl. moms (0,54625 kr./kWh). Fast arealafgift: 26,50 ekskl. / 33,125 kr./m²/år inkl. moms. Fast varmepris: 145,50 ekskl. / 181,88 kr./MWh inkl. moms. Målerbidrag: 500,00 ekskl. / 625,00 kr./år inkl. moms. Incitamentspris (kun tillæg): +0,01025 kr./kWh/°C inkl. moms over 37 °C retur. Kunder på A-mod"
      }
    ]
  },
  {
    "id": "fredericia-fjernvarme",
    "name": "Fredericia Fjernvarme",
    "city": "Fredericia",
    "portalUrl": "https://eforsyning.dk/fredericiafjernvarme/",
    "status": "pending_test",
    "confirmed": false,
    "login": null,
    "eforsyning": {
      "supplierId": "11E1D178-7D80-46F6-AFDF-8D2B4646ED20"
    },
    "tariffs": [
      {
        "validFrom": "2026-07-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.4185,
        "priceDkkPerM3": 3.0,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 650.0,
        "fixedFeeDkkPerM2Year": 34.5,
        "sourceNote": "Takster 2026 2. halvår (pr. 2026-07-01; 1. halvår var 112,00 kr./GJ = 0,4032 kr./kWh inkl. moms): Målt energimængde 93,00 kr./GJ ekskl. moms / 116,25 kr./GJ inkl. moms (0,4185 kr./kWh). Målt vandmængde: 2,40 ekskl. / 3,00 kr./m³ inkl. moms. Fast effektbidrag: 27,60 ekskl. / 34,50 kr./m²/år inkl. moms. Abonnementsbidrag (måler): 520,00 ekskl. / 650,00 kr./år inkl. moms. Afkøling afregnes via vandmæ"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.4473,
        "priceDkkPerM3": 3.0,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 675.0,
        "fixedFeeDkkPerM2Year": 38.0,
        "sourceNote": "Tarifblad 2027 (gældende fra 2027-01-01): Målt energimængde 99,40 kr./GJ ekskl. moms / 124,25 kr./GJ inkl. moms (0,4473 kr./kWh). Målt vandmængde: 2,40 ekskl. / 3,00 kr./m³ inkl. moms. Fast effektbidrag: 30,40 ekskl. / 38,00 kr./m²/år inkl. moms. Abonnementsbidrag (måler): 540,00 ekskl. / 675,00 kr./år inkl. moms."
      }
    ]
  },
  {
    "id": "vejle-fjernvarme",
    "name": "Vejle Fjernvarme",
    "city": "Vejle",
    "portalUrl": "https://www.vejlefjernvarme.dk/eforsyning/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "FDB50FD7-7260-4F99-B1FE-BC67AA85197E"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.61875,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "motivationMaxPct": 25.0,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 625.0,
        "fixedFeeDkkPerM2Year": 23.75,
        "sourceNote": "Takster pr. 1. januar 2026 (Vejle Fjernvarme): Variabelt forbrugsbidrag 495,00 kr./MWh ekskl. moms / 618,75 kr./MWh inkl. moms (0,61875 kr./kWh). Fast effektbidrag (BBR): 19,00 ekskl. / 23,75 kr./m²/år inkl. moms. Målerleje: 500,00 ekskl. / 625,00 kr./år inkl. moms. Motivationstarif: ±1 %/°C (maks. ±25 %) ift. fremløbsafhængigt returtemperaturkrav (skala 36–44 °C; bruger automatisk Forv_Retur fra "
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.65,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "motivationMaxPct": 25.0,
        "bonusTemp": 37,
        "penaltyTemp": 37,
        "neutralCurve": [
          [
            80,
            36
          ],
          [
            72,
            37
          ],
          [
            68,
            38
          ],
          [
            65,
            39
          ],
          [
            61,
            40
          ],
          [
            58,
            41
          ],
          [
            55,
            42
          ],
          [
            53,
            43
          ],
          [
            50,
            44
          ]
        ],
        "ignoreMeasuredExpected": true,
        "fixedFeeDkkPerYear": 625.0,
        "fixedFeeDkkPerM2Year": 26.25,
        "sourceNote": "Takstblad 2027 linked from vejlefjernvarme.dk/oekonomi/takster. Forbrugsbidrag 650,00 kr./MWh incl. moms (520,00 ekskl.); same figures in the 'Varsling om prisændringer 2027' letter (618,75 -> 650,00 kr./MWh, abonnement unchanged 625 kr., effektbidrag 23,75 -> 26,25 kr./m²). expected_return_by_forward_temp uses the upper end of each stated forward-temperature interval. Kilde: https://vejlefjernvar"
      }
    ]
  },
  {
    "id": "sonderborg-varme",
    "name": "Sønderborg Varme",
    "city": "Sønderborg",
    "portalUrl": "https://www.sonderborg-varme.dk/eforsyning/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "0DA4BF5F-2857-44FA-9CA3-F90A3C04B01F"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.58,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationBonusPctPerK": 1.0,
        "motivationPenaltyPctPerK": 0.5,
        "motivationBonusMaxPct": null,
        "motivationPenaltyMaxPct": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 687.5,
        "fixedFeeDkkPerM2Year": 27.5,
        "sourceNote": "Takstblad 2026 (Sønderborg Varme): Variabelt bidrag 464,00 kr./MWh ekskl. moms / 580,00 kr./MWh inkl. moms (0,58 kr./kWh). Fast bidrag (BBR): 22,00 ekskl. / 27,50 kr./m²/år inkl. moms. Abonnementsbidrag (måler med el til fjernaflæsning): 550,00 ekskl. / 687,50 kr./år inkl. moms. Motivationstarif (asymmetrisk, fremløbsafhængig med 5 °C neutralzone): -1,0 %/°C bonus under nedre grænse og +0,5 %/°C t"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.6615,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationBonusPctPerK": 1.0,
        "motivationPenaltyPctPerK": 0.5,
        "motivationBonusMaxPct": null,
        "motivationPenaltyMaxPct": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 687.5,
        "fixedFeeDkkPerM2Year": 27.5,
        "sourceNote": "Offentliggjorte 2027-takster (gældende fra 2027-01-01): Variabelt bidrag 529,20 kr./MWh ekskl. moms / 661,50 kr./MWh inkl. moms (0,6615 kr./kWh). Fast bidrag uændret 27,50 kr./m²/år og målerabonnement 687,50 kr./år inkl. moms. Motivationstarif uændret (-1,0 %/°C bonus / +0,5 %/°C tillæg)."
      }
    ]
  },
  {
    "id": "sonfor-varme",
    "name": "SONFOR Varme",
    "city": "Sønderborg",
    "portalUrl": "https://eforsyning.dk/sonfor/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "EA025A06-81B4-4FAA-83CE-320CE1346BAB"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.845,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1250.0,
        "fixedFeeDkkPerM2Year": 55.0,
        "sourceNote": "Takstblad 2026 (SONFOR Varme A/S, Nordals): Variabelt bidrag 676,00 kr./MWh ekskl. moms / 845,00 kr./MWh inkl. moms (0,845 kr./kWh). Fast bidrag efter BBR-areal (0–150 m²): 44,00 ekskl. / 55,00 kr./m²/år inkl. moms (151–10.000 m²: 27,50 kr./m²/år inkl. moms). Abonnementsbidrag måler: 1.000,00 ekskl. / 1.250,00 kr./år inkl. moms. Ingen særskilt motivationstarif."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.8875,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1250.0,
        "fixedFeeDkkPerM2Year": 56.38,
        "sourceNote": "Takstblad 2027 (SONFOR Varme A/S, gældende fra 2027-01-01): Variabelt bidrag 710,00 kr./MWh ekskl. moms / 887,50 kr./MWh inkl. moms (0,8875 kr./kWh). Fast bidrag efter BBR-areal (0–150 m²): 45,10 ekskl. / 56,38 kr./m²/år inkl. moms (151–10.000 m²: 28,19 kr./m²/år inkl. moms). Abonnementsbidrag måler uændret: 1.000,00 ekskl. / 1.250,00 kr./år inkl. moms. Ingen særskilt motivationstarif."
      }
    ]
  },
  {
    "id": "koge-fjernvarme",
    "name": "Køge Fjernvarme",
    "city": "Køge",
    "portalUrl": "https://eforsyning.dk/koege/",
    "status": "pending_test",
    "confirmed": false,
    "login": null,
    "eforsyning": {
      "supplierId": "95347942-AB09-485C-B5A4-8872AAA6F79A"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.87417,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1816.64,
        "fixedFeeDkkPerM2Year": 37.83,
        "sourceNote": "Prisblad 2026 (Køge Fjernvarme, almindelig omkostningsbestemt prisaftale): Varmepris 699,34 kr./MWh ekskl. moms / 874,17 kr./MWh inkl. moms (0,87417 kr./kWh). Effektbidrag (1–500 m² BBR): 30,27 ekskl. / 37,83 kr./m²/år inkl. moms. Målerbidrag (1–500 m²): 1.453,31 ekskl. / 1.816,64 kr./år inkl. moms. Ingen særskilt afkølings-/motivationstarif."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.95841,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1942.16,
        "fixedFeeDkkPerM2Year": 40.45,
        "sourceNote": "Prisblad 2027 (Køge Fjernvarme, almindelig omkostningsbestemt prisaftale pr. 2027-01-01): Varmepris 766,73 kr./MWh ekskl. moms / 958,41 kr./MWh inkl. moms (0,95841 kr./kWh). Effektbidrag (1–500 m² BBR): 32,36 ekskl. / 40,45 kr./m²/år inkl. moms. Målerbidrag (1–500 m²): 1.553,73 ekskl. / 1.942,16 kr./år inkl. moms. Ingen særskilt afkølings-/motivationstarif."
      }
    ]
  },
  {
    "id": "avedore-fjernvarme",
    "name": "Avedøre Fjernvarme",
    "city": "Hvidovre",
    "portalUrl": "https://eforsyning.dk/avedore/",
    "status": "pending_test",
    "confirmed": false,
    "login": null,
    "eforsyning": {
      "supplierId": "A16B623F-9AE8-4152-949B-03B19A96F644"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.47078,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 750.0,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Takstblad 2026 (Avedøre Fjernvarme): Variabel afgift 376,62 kr./MWh ekskl. moms / 470,78 kr./MWh inkl. moms (0,47078 kr./kWh). Fastafgift (pr. MWh normalårsforbrug, ikke m²): 482,22 ekskl. / 602,78 kr./MWh inkl. moms. Abonnement/målerbidrag (0–42 MWh/år): 600,00 ekskl. / 750,00 kr./år inkl. moms. Ingen særskilt afkølingstarif."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.50273,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 600.0,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "'Takstblad for Avedøre Fjernvarme a.m.b.a. Gældende fra 1. januar 2027'. Variabelt bidrag 502,73 kr./MWh incl. moms (402,18 ekskl.). Confirmed by varslingsbrev 2027 (3,55% increase from 1 Jan 2027; fast bidrag 608,99 kr./MWh, variabelt 502,73 kr./MWh). t2026's 0,47078 matches the 2026 variable bidrag of 470,78 kr./MWh. No returtemperatur/motivation tariff in the takstblad. Kilde: https://www.hvido"
      }
    ]
  },
  {
    "id": "middelfart-fjernvarme",
    "name": "Middelfart Fjernvarme",
    "city": "Middelfart",
    "portalUrl": "https://eforsyning.dk/middelfartfjernvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "EDB2E44E-9586-45DE-B6C3-80E4FE36C9F7"
    },
    "tariffs": [
      {
        "validFrom": "2026-07-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.705,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "motivationMaxPct": 20.0,
        "bonusTemp": 37.0,
        "penaltyTemp": 37.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 500.0,
        "fixedFeeDkkPerM2Year": 20.0,
        "sourceNote": "Takstblad pr. 1. juli 2026 (inkl. moms): 0,705 kr./kWh (0,564 ekskl.), grundbidrag 20,00 kr./m²/år i Middelfart/Nr. Aaby/Ejby etableret før 1/1-2022 (30,00 kr./m² i øvrige/nyere områder kan overstyres i ⚙️), abonnementsbidrag 500,00 kr./måler/år. Motivationstarif: ±1 % pr. °C ift. forventet returtemperatur (maks. ±20 %)."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.7625,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "motivationMaxPct": 20.0,
        "bonusTemp": 38,
        "penaltyTemp": 38,
        "neutralCurve": [
          [
            75,
            33
          ],
          [
            74,
            33
          ],
          [
            73,
            33
          ],
          [
            72,
            34
          ],
          [
            71,
            34
          ],
          [
            70,
            34
          ],
          [
            69,
            34
          ],
          [
            68,
            35
          ],
          [
            67,
            35
          ],
          [
            66,
            35
          ],
          [
            65,
            36
          ],
          [
            64,
            36
          ],
          [
            63,
            36
          ],
          [
            62,
            36
          ],
          [
            61,
            37
          ],
          [
            60,
            37
          ],
          [
            59,
            37
          ],
          [
            58,
            38
          ],
          [
            57,
            38
          ],
          [
            56,
            38
          ],
          [
            55,
            38
          ],
          [
            54,
            39
          ],
          [
            53,
            39
          ],
          [
            52,
            39
          ],
          [
            51,
            40
          ],
          [
            50,
            40
          ]
        ],
        "ignoreMeasuredExpected": true,
        "fixedFeeDkkPerYear": 575.0,
        "fixedFeeDkkPerM2Year": 22.0,
        "sourceNote": "'TAKSTBLAD – Gældende pr. 1. januar 2027'. Energiforbrug 0,7625 kr./kWh incl. moms (0,61 ekskl.). Varsling (nyhed 25/11-2026) confirms ~8,8% increase: abonnement +75 kr./måler/year (500->575), grundbidrag +2,00 kr./m² in all areas (20->22 / 30->32), energy +0,0575 kr./kWh. 2026 values: 0,705 kr./kWh, abonnement 500, grundbidrag 20,00 (før 2022-tier). Website /priser/varmepris still links the 2026 "
      }
    ]
  },
  {
    "id": "hadsund-fjernvarme",
    "name": "Hadsund Fjernvarme",
    "city": "Hadsund",
    "portalUrl": "https://eforsyning.dk/hadsundfjernvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "49C73776-76BE-4382-BA5C-2B4E7384CC34"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.62938,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 2.0,
        "bonusTemp": 30.0,
        "penaltyTemp": 40.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 4250.0,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Takstblad 2026 (inkl. moms): Variabelt bidrag 629,38 kr./MWh (626,68 + 2,70 NOx-afgift; 503,50 ekskl.) = 0,62938 kr./kWh. Faste grundbidrag: målerleje 750 kr. + abonnementsbidrag 3.500 kr. = 4.250 kr./år (effektbidrag over 100 m² følger trappemodel 22/17 kr./m² og kan indtastes manuelt). Motivationstarif: -2 %/°C under 30 °C og +2 %/°C over 40 °C (ved fremløb >= 60 °C)."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.69,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 2.0,
        "bonusTemp": 30.0,
        "penaltyTemp": 40.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Udmeldt varmepris 2027 (Hadsund Fjernvarme, gældende fra 2027-01-01): Variabelt bidrag 690,00 kr./MWh inkl. moms (0,69 kr./kWh). Motivationstarif: -2 % pr. °C under 30 °C og +2 % pr. °C over 40 °C (ved fremløb >= 60 °C)."
      }
    ]
  },
  {
    "id": "hedensted-fjernvarme",
    "name": "Hedensted Fjernvarme",
    "city": "Hedensted",
    "portalUrl": "https://eforsyning.dk/hedenstedfjernvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "4F2200AF-8833-4237-81D9-E5CEF34582A2"
    },
    "tariffs": [
      {
        "validFrom": "2026-11-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.93125,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 2.0,
        "bonusTemp": 40.0,
        "penaltyTemp": 40.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 787.5,
        "fixedFeeDkkPerM2Year": 33.75,
        "sourceNote": "Prisliste 2026 (https://hedensted-fjernvarme.dk/p/Hedensted%20Fjernvarme/Priser/Prisliste-2026.pdf): Forbrugsbidrag 931,25 kr./MWh inkl. moms (745,00 ekskl.) pr. 1. nov. 2026 (0,93125 kr./kWh; 850,00 kr./MWh = 0,85 kr./kWh inkl. moms i jan–okt 2026). Fast bidrag 33,75 kr./m²/år inkl. moms pr. 1. nov. 2026 (32,50 kr./m²/år jan–okt 2026) samt årligt målerbidrag 787,50 kr./år inkl. moms. Motivationst"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.93125,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 2.0,
        "bonusTemp": 40.0,
        "penaltyTemp": 40.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 787.5,
        "fixedFeeDkkPerM2Year": 33.75,
        "sourceNote": "Videreført fra 1. nov. 2026-takst: 931,25 kr./MWh inkl. moms = 0,93125 kr./kWh, fast bidrag 33,75 kr./m²/år inkl. moms (samt årligt målerbidrag 787,50 kr./år inkl. moms) og 2 %/°C motivationstarif."
      }
    ]
  },
  {
    "id": "dronninglund-fjernvarme",
    "name": "Dronninglund Fjernvarme",
    "city": "Dronninglund",
    "portalUrl": "https://eforsyning.dk/dronninglundfjernvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "66D241DC-AE10-49F5-A176-81CC8C58BEF7"
    },
    "tariffs": [
      {
        "validFrom": "2026-02-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.81875,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": 30.0,
        "penaltyTemp": 40.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 750.0,
        "fixedFeeDkkPerM2Year": 25.0,
        "sourceNote": "Tarifblad 01.02.2026–31.12.2026 (https://dronninglundfjernvarme.dk/p/Dronninglund%20Fjernvarmev%C3%A6rk/Filer/Priser/Tarifblad-01.02.2026-31.12.2026.pdf): Energiforbrug 818,75 kr./MWh inkl. moms (655,00 ekskl.) = 0,81875 kr./kWh. Fast arealbidrag 25,00 kr./m²/år inkl. moms (20,00 ekskl.) efter BBR samt årlig målerleje 750,00 kr./år inkl. moms (600,00 ekskl.). Afkølingstarif: -1 %/°C ved årsgennems"
      }
    ]
  },
  {
    "id": "kongerslev-fjernvarme",
    "name": "Kongerslev Fjernvarme",
    "city": "Kongerslev",
    "portalUrl": "https://eforsyning.dk/kongerslev/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "4A530E73-227F-4ACB-9D9B-A84905470921"
    },
    "tariffs": [
      {
        "validFrom": "2026-09-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.6875,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 3.0,
        "bonusTemp": 30.0,
        "penaltyTemp": 37.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 500.0,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Takstblad 2026–2027 (01.07.2026–30.06.2027, https://kongerslevfjernvarme.dk/p/Kongerslev%20Fjernvarme/Takstblad-2026-2027.pdf): Variabel varmepris pr. 1. sep. 2026 er 0,550 kr./kWh ekskl. moms / 0,6875 kr./kWh inkl. moms (1. jul.–31. aug. 2026: 0,530 ekskl. / 0,6625 kr./kWh inkl. moms). Trindelt fast BBR-arealbidrag (ikke flad m²-sats): 0–100 m² = 27,00 ekskl. / 33,75 kr./m²/år inkl. moms; over 10"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.6875,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 3.0,
        "bonusTemp": 30.0,
        "penaltyTemp": 37.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 500.0,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Videreført fra Takstblad 2026–2027 (gældende t.o.m. 30.06.2027): 0,550 kr./kWh ekskl. moms / 0,6875 kr./kWh inkl. moms samt ±3,00 %/°C incitamentstarif (< 30 °C / > 37 °C ved > 65 °C fremløb; bruger automatisk Forv_Retur fra E|Forsyning hvis oplyst)."
      }
    ]
  },
  {
    "id": "grenaa-varmevaerk",
    "name": "Grenaa Varmeværk",
    "city": "Grenaa",
    "portalUrl": "https://eforsyning.dk/grenaa-varmevaerk/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "BE112409-C45D-4E63-BFF6-1C4E8F9ED990"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.39,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": 32.0,
        "penaltyTemp": 35.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 975.0,
        "fixedFeeDkkPerM2Year": 28.25,
        "sourceNote": "Takstblad 2026 (Grenaa Varmeværk A.m.b.A., fastsat 10. dec. 2025): Forbrugsbidrag 312,00 kr./MWh ekskl. moms / 390,00 kr./MWh inkl. moms (0,39 kr./kWh). Effektbidrag 22,60 ekskl. / 28,25 kr./m²/år inkl. moms iflg. BBR (50 % rabat for nyopførte BR18-lavenergihuse). Abonnementsbidrag (1,5 m³-måler): 780,00 ekskl. / 975,00 kr./år inkl. moms (2,5 m³-måler: 1.300,00 kr./år inkl. moms). Motivationstarif"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.4085,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": 37,
        "penaltyTemp": 40,
        "neutralCurve": [
          [
            50.5,
            38.5
          ],
          [
            52.5,
            37.5
          ],
          [
            54.5,
            36.5
          ],
          [
            56.5,
            35.5
          ],
          [
            58.5,
            34.5
          ],
          [
            60.5,
            33.5
          ],
          [
            62.5,
            32.5
          ],
          [
            65.0,
            32.0
          ],
          [
            68.0,
            30.5
          ],
          [
            71.0,
            29.5
          ],
          [
            74.0,
            28.5
          ]
        ],
        "ignoreMeasuredExpected": true,
        "fixedFeeDkkPerYear": 975.0,
        "fixedFeeDkkPerM2Year": 28.25,
        "sourceNote": "'Takstblad 2027 – gældende pr. 01.01.2027'. Variabelt bidrag (målt energimængde) 408,50 kr./MWh incl. moms = 0,40850 kr./kWh. Also on grenaa-varmevaerk.dk/nyheder/priser-2027: 'Variabelt bidrag (pr. MWh) 326,80 kr. / 408,50 kr.', 'Effektbidrag (pr. m²) 22,60 kr. / 28,25 kr.', 'Abonnementsbidrag (1,5 m³ måler) 780,00 kr. / 975,00 kr.', standardhus 9.980,15 kr./år incl. moms in 2027. expected_return"
      }
    ]
  },
  {
    "id": "vinderup-varmevaerk",
    "name": "Vinderup Varmeværk",
    "city": "Vinderup",
    "portalUrl": "https://eforsyning.dk/vinderupvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "C0584E30-4F38-4774-B32E-7F6E6AFCCA35"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.5,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": 0.00625,
        "bonusTemp": 30.0,
        "penaltyTemp": 35.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 750.0,
        "fixedFeeDkkPerM2Year": 22.38,
        "sourceNote": "Takstblad 2026 (Vinderup Varmeværk A.m.b.a., 01.01.2026–31.12.2026): Forbrugsafgift 400,00 kr./MWh ekskl. / 500,00 kr./MWh inkl. moms (0,50 kr./kWh). Fast afgift indenfor byskiltet (Vinderup/Sevel, 0–200 m²): 17,90 ekskl. / 22,38 kr./m²/år inkl. moms (>200 m²: 19,31 kr./m²/år; udenfor byskiltet 0–200 m²: 30,63 kr./m²/år, >200 m²: 26,48 kr./m²/år). Måler- og administrationsgebyr: 600,00 ekskl. / 75"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.575,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": 0.00625,
        "bonusTemp": 30.0,
        "penaltyTemp": 35.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 750.0,
        "fixedFeeDkkPerM2Year": 22.38,
        "sourceNote": "Nyheder december 2026 (Vinderup Varmeværk A.m.b.a.): Variabel forbrugsafgift hæves for 2027 fra 500 til 575 kr./MWh inkl. moms (0,575 kr./kWh). Standardhus (125 m², 13,4 MWh) stiger præcis 1.005 kr. til 11.252 kr./år inkl. moms, hvilket bekræfter uændrede faste bidrag (22,38 kr./m²/år indenfor byskiltet 0–200 m² og 750,00 kr./år måler- og administrationsgebyr) samt motivationstarif (±0,00625 kr./k"
      }
    ]
  },
  {
    "id": "marstal-fjernvarme",
    "name": "Marstal Fjernvarme",
    "city": "Marstal",
    "portalUrl": "https://www.solarmarstal.dk/eforsyning/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "6BC25F8C-370A-40AB-9971-603C31AEDCA8"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.88,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "motivationMaxPct": 10.0,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 500.0,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Prisblad 2026 (Marstal Fjernvarme A.m.b.A., gældende fra 01.01.2026, inkl. moms): Variabel varmepris 0,88 kr./kWh (880,00 kr./MWh). Målerleje 500,00 kr./år. Trindelt fast BBR-arealafgift (ikke flad m²-sats): 0–40 m² = 98,50 kr./m², 40–80 m² = 15,00 kr./m², 80–160 m² = 8,00 kr./m², over 160 m² = 5,00 kr./m² (eksempel 170 m² inkl. målerleje: 5.730,00 kr./år; indtast evt. dit samlede faste bidrag und"
      }
    ]
  },
  {
    "id": "spjald-fjernvarme",
    "name": "Spjald Fjernvarme- og Vandværk",
    "city": "Spjald",
    "portalUrl": "https://eforsyning.dk/spjaldvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "B9B79876-4611-4549-933D-93A321AE1AEC"
    },
    "tariffs": [
      {
        "validFrom": "2026-07-01",
        "validTo": "2026-11-30",
        "priceDkkPerKwh": 0.9125,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1875.0,
        "fixedFeeDkkPerM2Year": 37.5,
        "sourceNote": "Takstblad pr. 01.07.2026 (Spjald Fjernvarmeværk / Vildbjerg Tekniske Værker, 01.07.2026–30.11.2026, inkl. moms): Forbrugsbidrag 912,50 kr./MWh (730,00 ekskl.) = 0,9125 kr./kWh. Effektbidrag 37,50 kr./m²/år (op til 500 m² BBR; 25,00 kr./m² over 500 m² erhverv) og abonnementsafgift 1.875,00 kr./måler/år. Ingen særskilt afkølingstarif."
      },
      {
        "validFrom": "2026-12-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 1.0,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1875.0,
        "fixedFeeDkkPerM2Year": 37.5,
        "sourceNote": "Takstblad pr. 01.12.2026 (Spjald Fjernvarmeværk / Vildbjerg Tekniske Værker, 01.12.2026–30.06.2027, inkl. moms): Forbrugsbidrag 1.000,00 kr./MWh (800,00 ekskl.) = 1,00 kr./kWh. Effektbidrag 37,50 kr./m²/år (op til 500 m² BBR; 25,00 kr./m² over 500 m² erhverv) og abonnementsafgift 1.875,00 kr./måler/år. Ingen særskilt afkølingstarif."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 1.0,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1875.0,
        "fixedFeeDkkPerM2Year": 37.5,
        "sourceNote": "Videreført fra Takstblad pr. 01.12.2026 (gældende t.o.m. 30.06.2027, inkl. moms): Forbrugsbidrag 1.000,00 kr./MWh = 1,00 kr./kWh, effektbidrag 37,50 kr./m²/år og abonnementsafgift 1.875,00 kr./måler/år."
      }
    ]
  },
  {
    "id": "odder-forsyning",
    "name": "Odder Forsyningsselskab I/S",
    "city": "Odder",
    "portalUrl": "https://eforsyning.dk/odderforsyningsselskab-varme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "ACD7B9D3-E7FA-41DF-A4C1-3E459AD74660"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.8625,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 3.0,
        "bonusTemp": null,
        "penaltyTemp": 35.0,
        "neutralCurve": [
          [
            40.0,
            45.0
          ],
          [
            60.0,
            35.0
          ]
        ],
        "fixedFeeDkkPerYear": 1250.0,
        "fixedFeeDkkPerM2Year": 22.5,
        "sourceNote": "Prisblad gældende pr. 1. januar 2026 (Odder Varmeværk / Odder Forsyningsselskab I/S, inkl. moms): Forbrugsbidrag 862,50 kr./MWh (690,00 ekskl.) = 0,8625 kr./kWh for Odder, Gylling, Ørting, Falling, Hundslund og Oldrup (Saksild og Rørt: 925,00 kr./MWh = 0,925 kr./kWh, kan overstyres i ⚙️). Faste bidrag: effektbidrag 22,50 kr./m²/år (18,00 ekskl.) og abonnementsbidrag 1.250,00 kr./år (1.000,00 ekskl"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.9225,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 3.0,
        "bonusTemp": null,
        "penaltyTemp": 35.0,
        "neutralCurve": [
          [
            40.0,
            45.0
          ],
          [
            60.0,
            35.0
          ]
        ],
        "fixedFeeDkkPerYear": 1250.0,
        "fixedFeeDkkPerM2Year": 22.5,
        "sourceNote": "Varslede varmepriser pr. 1. januar 2027 (Odder Varmeværk, inkl. moms): Forbrugsbidrag 922,50 kr./MWh = 0,9225 kr./kWh ensartet i hele forsyningsområdet (inkl. Saksild og Rørt). Uændrede faste bidrag (22,50 kr./m²/år + 1.250,00 kr./år) og motivationsbidrag (+3 %/°C over 35 °C ved >= 60 °C fremløb, +0,5 °C pr. °C under 60 °C)."
      }
    ]
  },
  {
    "id": "hammel-fjernvarme",
    "name": "Hammel Fjernvarme a.m.b.a.",
    "city": "Hammel",
    "portalUrl": "https://eforsyning.dk/hammelfjernvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "F97D7E2D-EB87-4122-A01F-44244527317A"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.59375,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": 0.00889,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1375.0,
        "fixedFeeDkkPerM2Year": 28.75,
        "sourceNote": "Fjernvarmetakster 01.01.2026–31.12.2026 (Hammel Fjernvarme AMBA, inkl. moms): Forbrugsbidrag 475,00 kr./MWh ekskl. / 593,75 kr./MWh inkl. moms (0,59375 kr./kWh). Kapacitetsbidrag privat bolig 23,00 ekskl. / 28,75 kr./m²/år inkl. moms (erhvervsareal 13,00 ekskl. / 16,25 kr./m²/år inkl. moms). Årligt abonnementsbidrag 1.100,00 ekskl. / 1.375,00 kr./år inkl. moms. Betaling ved dårlig afkøling (kun st"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.625,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationBonusDkkPerKwhPerK": 0,
        "motivationPenaltyDkkPerKwhPerK": 0.00936,
        "bonusTemp": null,
        "penaltyTemp": 25,
        "neutralCurve": [
          [
            30,
            5
          ],
          [
            130,
            105
          ]
        ],
        "ignoreMeasuredExpected": true,
        "fixedFeeDkkPerYear": 1375.0,
        "fixedFeeDkkPerM2Year": 28.75,
        "sourceNote": "Takstblad 'FJERNVARMETAKSTER for perioden 01.01.2027 – 31.12.2027' (Prisliste-2027.pdf, linked as 'Takstblad fjernvarme pr. 1/1-2027' on hammelfjernvarme.dk/oekonomi/priser-fjernvarme). All rates incl. moms. No m³ charge. Kilde: https://hammelfjernvarme.dk/p/Hammel%20Fjernvarme/Priser/Prisliste-2027.pdf"
      }
    ]
  },
  {
    "id": "haslev-fjernvarme",
    "name": "Haslev Fjernvarme A.m.b.a.",
    "city": "Haslev",
    "portalUrl": "https://eforsyning.dk/haslev-fjernvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "7FDC9D76-21E2-40C8-BD62-F932DB4812E6"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.8613,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1237.5,
        "fixedFeeDkkPerM2Year": 33.64,
        "sourceNote": "Tarifblad 2026 ver. 6 (Haslev Fjernvarme A.m.b.a., inkl. moms, gældende til 31.12.2026): Varmeforbrugspris 689,04 ekskl. / 861,30 kr./MWh inkl. moms (0,8613 kr./kWh). M²-bidrag 26,91 ekskl. / 33,64 kr./m²/år inkl. moms (bolig, erhverv + ½ kælder) og abonnementsbidrag 990,00 ekskl. / 1.237,50 kr./år inkl. moms pr. tilsluttet måler. Generelt leveringskrav på min. 30 °C årsafkøling; motivationstarif "
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.8613,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": 38.0,
        "penaltyTemp": 42.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1237.5,
        "fixedFeeDkkPerM2Year": 33.64,
        "sourceNote": "Motivationstarif pr. 1. januar 2027 (Haslev Fjernvarme A.m.b.a.): Fradrag på 1 %/°C ved årsgennemsnitlig returtemperatur under 38 °C, neutralzone 38–42 °C og tillæg på 1 %/°C over 42 °C (afregnes første gang på årsopgørelsen for 2027). Indtil officielt Tarifblad 2027 foreligger, videreføres 2026-grundtaksten (0,8613 kr./kWh, 33,64 kr./m²/år, 1.237,50 kr./år inkl. moms — samme grundlag som værkets "
      }
    ]
  },
  {
    "id": "lemvig-varmevaerk",
    "name": "Lemvig Varmeværk a.m.b.a.",
    "city": "Lemvig",
    "portalUrl": "https://eforsyning.dk/lemvig/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "AC3C048A-78F6-4EEC-8B0E-34C8724F8EC9"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.45,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.5,
        "motivationMaxPct": 25.0,
        "bonusTemp": null,
        "penaltyTemp": 35.0,
        "neutralCurve": [
          [
            60.0,
            40.0
          ],
          [
            61.0,
            39.0
          ],
          [
            62.0,
            38.0
          ],
          [
            63.0,
            37.0
          ],
          [
            64.0,
            37.0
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
            34.0
          ],
          [
            68.0,
            33.0
          ],
          [
            69.0,
            33.0
          ],
          [
            70.0,
            32.0
          ],
          [
            71.0,
            31.0
          ],
          [
            72.0,
            30.0
          ]
        ],
        "fixedFeeDkkPerYear": 2000.0,
        "fixedFeeDkkPerM2Year": 30.0,
        "sourceNote": "Takstblad 2026 (Lemvig Varmeværk a.m.b.a., 01.01.2026–31.12.2026, inkl. moms): Variabelt bidrag 360,00 ekskl. / 450,00 kr./MWh inkl. moms (0,450 kr./kWh). Fast bidrag (0–3.000 m² BBR): 24,00 ekskl. / 30,00 kr./m²/år inkl. moms. Administrations- og målerbidrag: 1.600,00 ekskl. / 2.000,00 kr./år inkl. moms pr. måler. Incitamentstarif (kun tillæg uden bonus): +1,5 %/°C (maks. +25 %) ved returtemperat"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.4,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationBonusPctPerK": 0,
        "motivationPenaltyPctPerK": 1.5,
        "motivationBonusMaxPct": null,
        "motivationPenaltyMaxPct": 25.0,
        "bonusTemp": null,
        "penaltyTemp": 30,
        "neutralCurve": [
          [
            60,
            40
          ],
          [
            61,
            39
          ],
          [
            62,
            38
          ],
          [
            63,
            37
          ],
          [
            64,
            37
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
            67,
            34
          ],
          [
            68,
            33
          ],
          [
            69,
            33
          ],
          [
            70,
            32
          ],
          [
            71,
            31
          ],
          [
            72,
            30
          ]
        ],
        "ignoreMeasuredExpected": true,
        "fixedFeeDkkPerYear": 2000.0,
        "fixedFeeDkkPerM2Year": 27.5,
        "sourceNote": "Own-site notice: board decided to lower prices for both 2026 and 2027; the table is stated as incl. moms ('Prisnedsættelsen gælder både 2026 og 2027'). The 2027 takstblad itself is not yet posted: lemvig-varmevaerk.dk/oekonomi still links 'Tariffer for 01.01.2026 til 31.12.2026'. Incitamentstarif curve taken from Takstblad-2026.pdf (2026 table differs slightly from the older 2023 table on the webs"
      }
    ]
  },
  {
    "id": "hornslet-fjernvarme",
    "name": "Hornslet Fjernvarme A.m.b.a.",
    "city": "Hornslet",
    "portalUrl": "https://eforsyning.dk/hornslet-fjernvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "CB473D79-8603-415A-9B45-2342F9765E36"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.94,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 887.5,
        "fixedFeeDkkPerM2Year": 4.7,
        "sourceNote": "Prisblad 01.01.2026–31.12.2026 (Hornslet Fjernvarme A.m.b.a., inkl. moms): Forbrugsafgift 0,75 ekskl. / 0,94 kr./kWh inkl. moms. Fast bidrag ifølge BBR: 3,76 ekskl. / 4,70 kr./m²/år inkl. moms. Målerleje: 710,00 ekskl. / 887,50 kr./år inkl. moms (forsyningsafgift for almene boliger på 1.820,00 kr./år inkl. moms kan evt. tillægges manuelt). Ingen økonomisk afkølingstarif i 2026 (varslet indført fra"
      }
    ]
  },
  {
    "id": "holme-lundshoj-fjernvarme",
    "name": "Holme Lundshøj Fjernvarme amba",
    "city": "Højbjerg",
    "portalUrl": "https://eforsyning.dk/hl-fjernvarme-lundshoej/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "A9427320-591C-4FA4-9D05-30D223C17CB5"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.91375,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": 0.0067,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 200.0,
        "fixedFeeDkkPerM2Year": 20.0,
        "sourceNote": "Prisblad 2026 (Holme-Lundshøj Fjernvarme AMBA, gældende pr. 01.01.2026, inkl. moms): Forbrugspris 731,00 ekskl. / 913,75 kr./MWh inkl. moms (0,91375 kr./kWh). Årligt effektbidrag 16,00 ekskl. / 20,00 kr./m²/år inkl. moms. Årligt abonnementsbidrag (1,5–2,5 m³ alm. bolig og lejlighed) 160,00 ekskl. / 200,00 kr./år inkl. moms (mindre erhverv 2,5–10 m³: 2.500,00 kr./år; større erhverv 10–60 m³: 3.250,"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.96625,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": 0.0067,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 200.0,
        "fixedFeeDkkPerM2Year": 20.0,
        "sourceNote": "Varsling fjernvarmepriser 2027 (Holme-Lundshøj Fjernvarme AMBA, gældende pr. 01.01.2027, inkl. moms): Forbrugsbidrag stiger fra 913,75 til 966,25 kr./MWh inkl. moms (773,00 ekskl. / 0,96625 kr./kWh inkl. moms). Effektbidrag (20,00 kr./m²/år) og abonnementsbidrag (200,00 kr./år for alm. bolig/lejlighed) er uændrede. Afkølingstillæg (årsafkøling ΔT under 30 °C): 6,70 kr./°C/MWh inkl. moms."
      }
    ]
  },
  {
    "id": "losning-fjernvarme",
    "name": "Løsning Fjernvarme a.m.b.a.",
    "city": "Løsning",
    "portalUrl": "https://eforsyning.dk/losningfjernvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "7EA4895A-8C70-47BC-AB7D-CF432EBC8A9B"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.8125,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 2.0,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 562.5,
        "fixedFeeDkkPerM2Year": 33.75,
        "sourceNote": "Takstblad 2026 (Løsning Fjernvarme a.m.b.a., godkendt 16.12.2025, gældende pr. 01.01.2026, inkl. moms): Forbrugsbidrag 650,00 ekskl. / 812,50 kr./MWh inkl. moms (0,8125 kr./kWh; erhverv 550,00 ekskl. / 687,50 kr./MWh inkl. moms). Årligt m²-bidrag (Løsning By): 27,00 ekskl. / 33,75 kr./m²/år inkl. moms (i projektområderne Øster Snede/Kragelund og Lindved +18,00 kr. ekskl. moms = 45,00 ekskl. / 56,2"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.83125,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 562.5,
        "fixedFeeDkkPerM2Year": 35.0,
        "sourceNote": "Figures in the 30.11.2026 notice are ekskl. moms (the 2026 comparison values 650 kr./MWh and 27 kr./m² are the ex-VAT 2026 rates in Takstblad 2026), so they are multiplied by 1,25 here: 665 kr./MWh → 0,83125 kr./kWh inkl. moms; 28 kr./m² → 35,00 kr./m². The 2027 takstblad is not published yet: losningfjernvarme.dk/priser/takstblad still links only Takstblad 2026, and the site says 'Årsopgørelser f"
      }
    ]
  },
  {
    "id": "hadsten-varmevaerk",
    "name": "Hadsten Varmeværk a.m.b.a.",
    "city": "Hadsten",
    "portalUrl": "https://eforsyning.dk/hadstenvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "E75C66C7-CAEB-40E3-A0C3-AA7D5FF9940F"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.7375,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": 0.00378,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1250.0,
        "fixedFeeDkkPerM2Year": 25.0,
        "sourceNote": "Takstblad 2026 (Hadsten Varmeværk a.m.b.a., gældende fra 01.01.2026, inkl. moms): Forbrugsbidrag 590,00 ekskl. / 737,50 kr./MWh inkl. moms (0,7375 kr./kWh). M²-bidrag 20,00 ekskl. / 25,00 kr./m²/år inkl. moms og abonnementbidrag 1.000,00 ekskl. / 1.250,00 kr./år inkl. moms (ved byggeri efter BR20 betales 50 % af abonnementbidrag og m²-bidrag; grønt omstillingsbidrag i Hadbjerg +8,00 ekskl. / 10,00"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.82625,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1250.0,
        "fixedFeeDkkPerM2Year": 25.0,
        "sourceNote": "Varsling af prisstigning i 2027 (Hadsten Varmeværk a.m.b.a., gældende pr. 01.01.2027, inkl. moms): Forbrugsbidraget stiger fra 737,50 til 826,25 kr./MWh inkl. moms (661,00 ekskl. / 0,82625 kr./kWh inkl. moms). Faste bidrag (25,00 kr./m²/år og 1.250,00 kr./år inkl. moms) er uændrede (bekræftet af værkets officielle 2027-eksempler: 13,4 MWh × 88,75 kr. = 1.189,25 kr. og 7,8 MWh × 88,75 kr. = 692,25 "
      }
    ]
  },
  {
    "id": "auning-varmevaerk",
    "name": "Auning Varmeværk a.m.b.a.",
    "city": "Auning",
    "portalUrl": "https://eforsyning.dk/auningvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "1E4C4A1C-8846-44E6-8563-9513710E9E3D"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.6,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 2000.0,
        "fixedFeeDkkPerM2Year": 28.75,
        "sourceNote": "Takstblad pr. 1. januar 2026 (Auning Varmeværk a.m.b.a., inkl. moms): Forbrug 480,00 ekskl. / 600,00 kr./MWh inkl. moms (0,48 ekskl. / 0,60 kr./kWh inkl. moms). Boligareal efter BBR: 23,00 ekskl. / 28,75 kr./m²/år inkl. moms (erhvervsareal <18 °C: 16,00 ekskl. / 20,00 kr./m²/år inkl. moms). Faste årlige bidrag pr. måler: målerbidrag 600,00 ekskl. / 750,00 kr./år inkl. moms + grundtakst 1.000,00 ek"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.6,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 2000.0,
        "fixedFeeDkkPerM2Year": 28.75,
        "sourceNote": "'Takstblad 2027 vedtaget' på bestyrelsesmøde 25.11.2026; priserne er uændrede fra 2026. Motivationstabellen er hentet fra nyheden 'Auning Varmeværk varsler Tarifændring' (21.09.2026); opsummeringen af OCR-teksten viste '2/8' ved fremløb 71 °C, indsat som 28 °C (naboværdier 28 og 28). Takstbladet nævner kun kurven og indfasningen, ikke en eksplicit sats - 1 % pr. °C er udledt af de tre eksempler. K"
      }
    ]
  },
  {
    "id": "helsinge-fjernvarme",
    "name": "Helsinge Fjernvarme a.m.b.a.",
    "city": "Helsinge",
    "portalUrl": "https://eforsyning.dk/helsingefjernvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "478043AB-B215-4E8D-B300-F2934C6E64CC"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.875,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 625.0,
        "fixedFeeDkkPerM2Year": 26.25,
        "sourceNote": "Takstblad gældende fra 01-01-2026 (Helsinge Fjernvarme A.m.b.a., vedtaget 10-12-2025, inkl. moms): Forbrugsbidrag 875,00 kr./MWh (0,875 kr./kWh). Effektbidrag efter BBR-areal: bolig- og erhvervsarealer 26,25 kr./m²/år, kælderarealer (inkl. opvarmede garager, udhuse og udestuer) 13,13 kr./m²/år. Målerbidrag: 625,00 kr./år. Afkølingsordning på gennemsnitlig årsafkøling (ΔT): rabat på 1 % af MWh-pris"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.73,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 625.0,
        "fixedFeeDkkPerM2Year": 26.25,
        "sourceNote": "Takstblad gældende fra 1. januar 2027, fil 'Takstblad 2027_GODKENDT 081226' (godkendt 08.12.2026, linket fra helsingefjernvarme.dk/oekonomi/priser). Prisen pr. kWh er 730,00 kr./MWh inkl. moms. Den ekstra 1,5 %-tillægssats under 15 °C har ingen eget felt; den ligger oven i de 1 % under 25 °C. Kilde: https://www.helsingefjernvarme.dk/p/Helsinge%20Fjernvarme/Takstblade/Takstblad-2027GODKENDT-081226."
      }
    ]
  },
  {
    "id": "praestoe-fjernvarme",
    "name": "Præstø Fjernvarme a.m.b.a.",
    "city": "Præstø",
    "portalUrl": "https://eforsyning.dk/praestoe-fjernvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "C874E090-2769-4C2B-A2A8-418ECCEE57CB"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.74625,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": 33.0,
        "penaltyTemp": 37.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1500.0,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Takstblad 2026 (Præstø Fjernvarme a.m.b.a., gældende 01-01-2026 til 31-12-2026): Forbrugsafgift 597,00 kr./MWh ekskl. moms / 746,25 kr./MWh inkl. moms (0,74625 kr./kWh). Faste afgifter: rumafgift (rumfangsbaseret, ikke m²) 12,00 ekskl. / 15,00 kr./m³ tilsluttet rum/år inkl. moms og målerleje 1.200,00 ekskl. / 1.500,00 kr./år inkl. moms. Motivation/kompensation for afkøling på årlig gennemsnitlig r"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 1.04475,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": 33,
        "penaltyTemp": 37,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1576.0,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Takstblad 2027, 'Periode: 1. januar – 31. december 2027', linket fra praestoe-fjernvarme.dk/oekonomi/priser. Forbrugsafgift 1.044,75 kr./MWh inkl. moms (835,80 ekskl.). Varslet stigning ~40 % svarer til 22.325,65 kr./år for standardhuset mod 16.000 kr. i 2026. Rumafgiften er pr. m³ rumfang, ikke pr. m² BBR, og kan derfor ikke lægges i fixed_fee_dkk_per_m2_year. Kilde: https://praestoe-fjernvarme.d"
      }
    ]
  },
  {
    "id": "vraa-varmevaerk",
    "name": "Vrå Varmeværk a.m.b.a.",
    "city": "Vrå",
    "portalUrl": "https://eforsyning.dk/vraa-varmevaerk/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "84B22C9D-D752-48EF-B675-C6BCF6942D46"
    },
    "tariffs": [
      {
        "validFrom": "2026-09-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.68125,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.5,
        "bonusTemp": 27.0,
        "penaltyTemp": 35.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 2062.5,
        "fixedFeeDkkPerM2Year": 28.75,
        "sourceNote": "Prisblad 2026 V3 (Vrå Varmeværk A.m.b.a., gældende 01-09-2026 til 31-12-2026): Forbrugsafgift 545,00 kr./MWh ekskl. moms / 681,25 kr./MWh inkl. moms (0,68125 kr./kWh). Arealbidrag: 23,00 ekskl. / 28,75 kr./m²/år inkl. moms (private maks. 180 m², øvrige maks. 10.000 m²). Abonnementsbidrag: 1.650,00 ekskl. / 2.062,50 kr./år inkl. moms. Motivationstarif: ±1,5 %/°C af det variable forbrugsbidrag ved a"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.76875,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.5,
        "bonusTemp": 32,
        "penaltyTemp": 40,
        "neutralCurve": [
          [
            63,
            31.0
          ],
          [
            62,
            31.44
          ],
          [
            61,
            31.88
          ],
          [
            60,
            32.32
          ],
          [
            59,
            32.760000000000005
          ],
          [
            58,
            33.2
          ],
          [
            57,
            33.64
          ],
          [
            56,
            34.08
          ],
          [
            55,
            34.519999999999996
          ],
          [
            54,
            34.96
          ],
          [
            53,
            35.4
          ],
          [
            52,
            35.84
          ],
          [
            51,
            36.28
          ],
          [
            50,
            36.72
          ]
        ],
        "ignoreMeasuredExpected": true,
        "fixedFeeDkkPerYear": 2062.5,
        "fixedFeeDkkPerM2Year": 28.75,
        "sourceNote": "Prisblad 2027 (VV-Prisblad_010127.pdf) ligger på vraa-varmevaerk.dk/oekonomi/priser-vraa-varmevaerk. Pressemeddelelse bekræfter: 'Prisen pr. MWh stiger fra 545 kr. til 615 kr.' fra 1. januar 2027 (ekskl. moms; 615 x 1,25 = 768,75 inkl.). Aconto ændres fra 4 til 6 rater i 2027. Kilde: https://vraa-varmevaerk.dk/p/Vr%C3%A5%20Varmev%C3%A6rk/Filer/Priser/VV-Prisblad_010127.pdf"
      }
    ]
  },
  {
    "id": "varmega",
    "name": "Varmega a.m.b.a.",
    "city": "Vejen",
    "portalUrl": "https://eforsyning.dk/varmega/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "70972368-A45E-4D20-B24F-06FD41B22863"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.675,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.5,
        "bonusTemp": 30.9,
        "penaltyTemp": 38.4,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 625.0,
        "fixedFeeDkkPerM2Year": 15.0,
        "sourceNote": "Takstblad 2026 (Varmega a.m.b.a., Vejen, gældende fra 01-01-2026): Forbrugsbidrag 540,00 kr./MWh ekskl. moms / 675,00 kr./MWh inkl. moms (0,675 kr./kWh; returvarme 337,50 kr./MWh; midlertidigt Skodborgtillæg +200,00 kr./MWh inkl. moms i 30 år for nye kunder i Skodborg = 0,875 kr./kWh). Effektbidrag privat (BBR): 12,00 ekskl. / 15,00 kr./m²/år inkl. moms. Abonnementsbidrag (måleromkostninger): 500,"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.675,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.5,
        "bonusTemp": 30,
        "penaltyTemp": 37.5,
        "neutralCurve": [
          [
            50,
            39.35
          ],
          [
            51,
            39.05
          ],
          [
            52,
            38.65
          ],
          [
            53,
            38.35
          ],
          [
            54,
            37.95
          ],
          [
            55,
            37.65
          ],
          [
            56,
            37.25
          ],
          [
            57,
            36.95
          ],
          [
            58,
            36.65
          ],
          [
            59,
            36.35
          ],
          [
            60,
            36.05
          ],
          [
            61,
            35.75
          ],
          [
            62,
            35.45
          ],
          [
            63,
            35.25
          ],
          [
            64,
            34.85
          ],
          [
            65,
            34.65
          ],
          [
            66,
            34.45
          ],
          [
            67,
            34.15
          ],
          [
            68,
            33.95
          ],
          [
            69,
            33.65
          ],
          [
            70,
            33.45
          ],
          [
            71,
            33.15
          ],
          [
            72,
            32.95
          ],
          [
            73,
            32.75
          ],
          [
            74,
            32.55
          ],
          [
            75,
            32.25
          ],
          [
            76,
            32.05
          ],
          [
            77,
            31.85
          ],
          [
            78,
            31.65
          ],
          [
            79,
            31.45
          ],
          [
            80,
            31.25
          ],
          [
            81,
            31.05
          ]
        ],
        "ignoreMeasuredExpected": true,
        "fixedFeeDkkPerYear": 625.0,
        "fixedFeeDkkPerM2Year": 15.0,
        "sourceNote": "Takstblad 2027 (kategori 736-742 Vejen). Øvrige elementer: 'Forbrugsbidrag - Returvarme pr. MWh 270,00 337,50'; midlertidigt Skodborg-tillæg 200,00 kr./MWh inkl. moms i 30 år fra tilslutningsdato for nye kunder i Skodborg (ikke i vores model). Måleromkostninger er uændret 625 kr./år og effektbidrag uændret 15 kr./m2 i forhold til 2026. Kilde: https://varmega.dk/p/Varmega/Filer/Takstblad/Takstblad-"
      }
    ]
  },
  {
    "id": "vildbjerg-varme",
    "name": "Vildbjerg Varme A/S",
    "city": "Vildbjerg",
    "portalUrl": "https://eforsyning.dk/vtvvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "A931B607-13BB-4306-AEB2-619B7DCEC992"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-03-31",
        "priceDkkPerKwh": 0.1925,
        "priceDkkPerM3": 3.75,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1875.0,
        "fixedFeeDkkPerM2Year": 15.0,
        "sourceNote": "Takstblad pr. 1. januar 2026 (Vildbjerg Varme A/S, jan–mar 2026): Forbrugsbidrag 154,00 kr./MWh ekskl. moms / 192,50 kr./MWh inkl. moms (0,1925 kr./kWh) samt 3,00 ekskl. / 3,75 kr./m³ inkl. moms (afkøling afregnes via vandmængden). Faste bidrag: effektbidrag bolig/erhverv (BBR) 12,00 ekskl. / 15,00 kr./m²/år inkl. moms og abonnementsbidrag 1.500,00 ekskl. / 1.875,00 kr./måler/år inkl. moms (ekstra"
      },
      {
        "validFrom": "2026-04-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.27125,
        "priceDkkPerM3": 3.75,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1875.0,
        "fixedFeeDkkPerM2Year": 15.0,
        "sourceNote": "Takstblad pr. 1. april 2026 (Vildbjerg Varme A/S, apr–dec 2026): Forbrugsbidrag 217,00 kr./MWh ekskl. moms / 271,25 kr./MWh inkl. moms (0,27125 kr./kWh) samt 3,00 ekskl. / 3,75 kr./m³ inkl. moms (afkøling afregnes via vandmængden). Faste bidrag: effektbidrag bolig/erhverv (BBR) 12,00 ekskl. / 15,00 kr./m²/år inkl. moms og abonnementsbidrag 1.500,00 ekskl. / 1.875,00 kr./måler/år inkl. moms (ekstra"
      }
    ]
  },
  {
    "id": "mosede-fjernvarmevaerk",
    "name": "Mosede Fjernvarmeværk a.m.b.a.",
    "city": "Greve",
    "portalUrl": "https://eforsyning.dk/mosede/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "CA63442F-C524-4FA0-A8FC-BDBC688D0E2D"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 1.02838,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 2093.74,
        "fixedFeeDkkPerM2Year": 6.83,
        "sourceNote": "Tarifblad 2026 (Mosede Fjernvarmeværk a.m.b.a., gældende fra 01-01-2026, inkl. 25 % moms): Variabelt bidrag 419,70 kr./MWh (335,76 ekskl.) + bidrag for 3-års gennemsnit 608,68 kr./MWh (486,94 ekskl.) = 1.028,38 kr./MWh (1,02838 kr./kWh; ren variabel sats 0,4197 kr./kWh kan vælges under ⚙️). Fast bidrag: 6,83 kr./m²/år (5,46 ekskl.) og enhedsbidrag ved parcelhuse ≤250 m²: 2.093,74 kr./år (1.674,99 "
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.3825,
        "priceDkkPerM3": 6.85,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 600.0,
        "fixedFeeDkkPerM2Year": 70.02,
        "sourceNote": "Prisoversigten er Greve Fjernvarmes egen (godkendt af bestyrelsen 22-09-2026, ikrafttrædelse 01-01-2027, anmeldt til Forsyningstilsynet). Greve Fjernvarmes Mosede-FAQ siger: 'Fra den 1. januar 2027 gælder Greve Fjernvarmes priser og vilkår for forbrugerne i Mosede.' fixed_fee_dkk_per_m2_year = 35,39 + 34,63 = 70,02 (summen er min beregning af to satser fra to officielle kilder, ikke et enkelt tal "
      }
    ]
  },
  {
    "id": "lokken-varmevaerk",
    "name": "Løkken Varmeværk A.m.b.a.",
    "city": "Løkken",
    "portalUrl": "https://eforsyning.dk/lokken/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "54EA9177-8AAB-4D90-8E08-66694AD324E4"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.44375,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": 37.0,
        "penaltyTemp": 37.0,
        "neutralCurve": [
          [
            55.0,
            41.0
          ],
          [
            56.0,
            41.0
          ],
          [
            57.0,
            40.0
          ],
          [
            58.0,
            40.0
          ],
          [
            59.0,
            39.0
          ],
          [
            60.0,
            39.0
          ],
          [
            61.0,
            39.0
          ],
          [
            62.0,
            38.0
          ],
          [
            63.0,
            38.0
          ],
          [
            64.0,
            37.0
          ],
          [
            65.0,
            37.0
          ],
          [
            66.0,
            37.0
          ],
          [
            67.0,
            36.0
          ],
          [
            68.0,
            36.0
          ],
          [
            69.0,
            36.0
          ],
          [
            70.0,
            35.0
          ],
          [
            71.0,
            35.0
          ],
          [
            72.0,
            35.0
          ],
          [
            73.0,
            34.0
          ],
          [
            74.0,
            34.0
          ],
          [
            75.0,
            34.0
          ]
        ],
        "fixedFeeDkkPerYear": 2343.75,
        "fixedFeeDkkPerM2Year": 23.65,
        "sourceNote": "Prisblad 2026 & Motivationstarif 2026 (https://www.loekkenvarmevaerk.dk/motivationstarif, Løkken Varmeværk A.m.b.a., inkl. moms): Forbrug 355,00 ekskl. / 443,75 kr./MWh inkl. moms (0,44375 kr./kWh). Fastbidrag 18,92 ekskl. / 23,65 kr./m²/år (min. 80 m²). Abonnement 1.600,00 ekskl. / 2.000,00 kr./år + målerleje 275,00 ekskl. / 343,75 kr./år = 2.343,75 kr./år. Motivationstarif: ±1 %/°C af MWh-prisen"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.44375,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": 37,
        "penaltyTemp": 37,
        "neutralCurve": [
          [
            55,
            41
          ],
          [
            56,
            41
          ],
          [
            57,
            40
          ],
          [
            58,
            40
          ],
          [
            59,
            39
          ],
          [
            60,
            39
          ],
          [
            61,
            39
          ],
          [
            62,
            38
          ],
          [
            63,
            38
          ],
          [
            64,
            37
          ],
          [
            65,
            37
          ],
          [
            66,
            37
          ],
          [
            67,
            36
          ],
          [
            68,
            36
          ],
          [
            69,
            36
          ],
          [
            70,
            35
          ],
          [
            71,
            35
          ],
          [
            72,
            35
          ],
          [
            73,
            34
          ],
          [
            74,
            34
          ],
          [
            75,
            34
          ]
        ],
        "ignoreMeasuredExpected": true,
        "fixedFeeDkkPerYear": 2343.75,
        "fixedFeeDkkPerM2Year": 24.56,
        "sourceNote": "Prisblad 2027 (samme tabel viser 2026 og 2027; 2027-kolonnerne anvendt). Forbrug 355,00 kr./MWh ekskl. = 443,75 inkl. (uændret fra 2026). Motivationstarif-tabel og satser fra https://www.loekkenvarmevaerk.dk/motivationstarif ('Motivationstarif 2027'). Regnskabsår = kalenderår. Kilde: https://www.loekkenvarmevaerk.dk/prisblad"
      }
    ]
  },
  {
    "id": "trustrup-lyngby-varmevaerk",
    "name": "Trustrup-Lyngby Varmeværk A.m.b.a.",
    "city": "Trustrup",
    "portalUrl": "https://eforsyning.dk/tlv-varme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "6D41BB37-CDD5-45ED-8E49-E81C97804BE0"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.57125,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationBonusPctPerK": 1.0,
        "motivationPenaltyPctPerK": 2.0,
        "motivationBonusMaxPct": 25.0,
        "motivationPenaltyMaxPct": 25.0,
        "bonusTemp": 30.0,
        "penaltyTemp": 35.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1000.0,
        "fixedFeeDkkPerM2Year": 30.0,
        "sourceNote": "Tarifblad 2026 (Trustrup-Lyngby Varmeværk A.m.b.a., gældende 01-01-2026 til 31-12-2026, inkl. moms): Forbrug Zone 1: 457,00 ekskl. / 571,25 kr./MWh inkl. moms (0,57125 kr./kWh; Zone 2: 639,00 ekskl. / 798,75 kr./MWh = 0,79875 kr./kWh). Fast afgift alm. bolig 0–250 m²: 24,00 ekskl. / 30,00 kr./m²/år inkl. moms. Målerbidrag: 800,00 ekskl. / 1.000,00 kr./år inkl. moms. Motivationstarif: neutralzone 3"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.61,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationBonusPctPerK": 1.0,
        "motivationPenaltyPctPerK": 2.0,
        "motivationBonusMaxPct": 25.0,
        "motivationPenaltyMaxPct": 25.0,
        "bonusTemp": 30.0,
        "penaltyTemp": 35.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1050.0,
        "fixedFeeDkkPerM2Year": 31.25,
        "sourceNote": "Tarifblad 2027 (Trustrup-Lyngby Varmeværk A.m.b.a., gældende fra 01-01-2027, inkl. moms): Forbrug Zone 1: 488,00 ekskl. / 610,00 kr./MWh inkl. moms (0,61 kr./kWh; Zone 2: 670,00 ekskl. / 837,50 kr./MWh = 0,8375 kr./kWh). Fast afgift alm. bolig 0–250 m²: 25,00 ekskl. / 31,25 kr./m²/år inkl. moms. Abonnementsbidrag: 840,00 ekskl. / 1.050,00 kr./år inkl. moms. Motivationstarif: neutralzone 30–35 °C v"
      }
    ]
  },
  {
    "id": "svogerslev-fjernvarme",
    "name": "Svogerslev Fjernvarme A.m.b.a",
    "city": "Svogerslev / Roskilde",
    "portalUrl": "https://eforsyning.dk/svogerslevfjernvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "AF8EC598-4CCC-426D-BC1E-6471908DCDB2"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.75,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 4812.5,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Priser 2026 (Svogerslev Fjernvarme A.m.b.a., uændret fra 01-01-2025, inkl. moms): Forbrug 600,00 kr./MWh ekskl. / 750,00 kr./MWh inkl. moms (0,750 kr./kWh). Andelshaverbidrag (Takst 4, standard): 3.850,00 ekskl. / 4.812,50 kr./år inkl. moms (+ Takst 6 1.218,75 kr./år pr. ekstra måler). Ikke-andelshavere (forbrugere) betaler Takst 5 effektbidrag 22,60 ekskl. / 28,25 kr./m²/år inkl. moms + Takst 6 a"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.78125,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 5125.0,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Priser 2027 (Svogerslev Fjernvarme A.m.b.a., gældende pr. 01-01-2027, inkl. moms): Forbrug 625,00 kr./MWh ekskl. / 781,25 kr./MWh inkl. moms (0,78125 kr./kWh). Andelshaverbidrag (Takst 4, standard): 4.100,00 ekskl. / 5.125,00 kr./år inkl. moms (+ Takst 6 1.243,75 kr./år pr. ekstra måler). Ikke-andelshavere (forbrugere) betaler Takst 5 effektbidrag 24,50 ekskl. / 30,63 kr./m²/år inkl. moms + Takst "
      }
    ]
  },
  {
    "id": "hinnerup-fjernvarme",
    "name": "Hinnerup Fjernvarme",
    "city": "Hinnerup",
    "portalUrl": "https://eforsyning.dk/hinnerupfjernvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "10340F7C-C2B6-4009-BFFD-135C92EDC28A"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.52875,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 2.0,
        "bonusTemp": 30.0,
        "penaltyTemp": 37.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 343.75,
        "fixedFeeDkkPerM2Year": 26.25,
        "sourceNote": "Tarifblad 2026 (Hinnerup Fjernvarme A.m.b.a., gældende 01-01-2026 til 31-12-2026, inkl. 25 % moms): Variabelt bidrag 423,00 ekskl. / 528,75 kr./MWh inkl. moms (0,52875 kr./kWh). Fast bidrag BBR-boligareal: 21,00 ekskl. / 26,25 kr./m²/år inkl. moms (erhverv 23,75 kr./m²/år). Målerleje pr. år: 1,5 m³-måler (standard bolig) 275,00 ekskl. / 343,75 kr./år inkl. moms; 2,5–5,0 m³-måler 575,00 ekskl. / 71"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.55,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1000.0,
        "fixedFeeDkkPerM2Year": 26.25,
        "sourceNote": "Officiel side 'Takstblad 2027' (hinnerupfjernvarme.dk/tarifblad-2027) med PDF-link. Standardhus 125 m2/13,4 MWh: 13,4 MWh x 550,00 + 125 m2 x 26,25 + abonnement 1.000,00 = 11.651,25 kr./år ifølge https://hinnerupfjernvarme.dk/priser-2027. Samme side omtaler 'de varslede prisændringer fra 1. januar 2027' (bestyrelsesvedtaget tarifblad). Kilde: https://hinnerupfjernvarme.dk/tarifblad-2027"
      }
    ]
  },
  {
    "id": "logten-skodstrup-fjernvarmevaerk",
    "name": "Løgten-Skødstrup Fjernvarmeværk A.m.b.a",
    "city": "Løgten / Skødstrup",
    "portalUrl": "https://eforsyning.dk/loegtenvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "159C8291-DC56-4400-B1C5-55E766DB05D6"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.7875,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 893.75,
        "fixedFeeDkkPerM2Year": 15.0,
        "sourceNote": "Takstblad 2026 (Løgten-Skødstrup Fjernvarmeværk A.m.b.a., gældende fra 01-01-2026, inkl. 25 % moms): Forbrugsbidrag 630,00 ekskl. / 787,50 kr./MWh inkl. moms (0,7875 kr./kWh). Effektbidrag efter BBR-areal: 12,00 ekskl. / 15,00 kr./m²/år inkl. moms. Årligt abonnement pr. måler (1½–3 m³, standard): 715,00 ekskl. / 893,75 kr./år inkl. moms (3½–6 m³: 2.200 kr.; 6½–20 m³: 2.750 kr.; 20½–60 m³: 3.437,50"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.815,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 937.5,
        "fixedFeeDkkPerM2Year": 21.25,
        "sourceNote": "Takstblad 2027 (Løgten-Skødstrup Fjernvarme A.m.b.a., gældende fra 01-01-2027, inkl. 25 % moms): Forbrugsbidrag 652,00 ekskl. / 815,00 kr./MWh inkl. moms (0,815 kr./kWh). Effektbidrag efter BBR-areal: 17,00 ekskl. / 21,25 kr./m²/år inkl. moms. Årligt abonnement pr. måler (1½–3 m³, standard): 750,00 ekskl. / 937,50 kr./år inkl. moms (3½–6 m³: 2.500 kr.; 6½–20 m³: 3.750 kr.; 20½–60 m³: 5.000 kr.). M"
      }
    ]
  },
  {
    "id": "ans-kraftvarmevaerk",
    "name": "Ans Kraftvarmeværk",
    "city": "Ans By",
    "portalUrl": "https://eforsyning.dk/ans/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "8449FD1D-7122-4922-A78C-2D6FB9E39226"
    },
    "tariffs": [
      {
        "validFrom": "2026-06-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 1.1935,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationBonusPctPerK": 1.0,
        "motivationPenaltyPctPerK": 2.0,
        "motivationBonusMaxPct": 25.0,
        "motivationPenaltyMaxPct": 25.0,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Priser for varmeåret 2026/27 (Ans Kraftvarmeværk AMBA, 01.06.2026–31.05.2027, inkl. moms): Forbrugsafgift 955,00 ekskl. / 1.193,50 kr./MWh inkl. moms (1,1935 kr./kWh). Fast arealbidrag efter BBR-trappe (ikke lineær m²-sats): 0–100 m² 37,50 kr./m² (30,00 ekskl.), 100–150 m² 18,88 kr./m² (15,10 ekskl.), >150 m² 12,00 kr./m² (9,60 ekskl.) — f.eks. 4.221,88 kr./år inkl. moms for 125 m² standardhus (in"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-05-31",
        "priceDkkPerKwh": 1.1935,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Ans Kraftvarmeværk afregner pr. varmeår (1. juni - 31. maj). Nyeste offentliggjorte pris er for varmeåret 2026/27: 1.193,50 kr./MWh inkl. moms (955,00 ekskl.) gælder til og med 31. maj 2027 (samme sats som 2026-baselinen, der løber fra 2026-06-01). Priser for varmeåret 2027/28 (1. juni 2027 - 31. maj 2028) er ikke offentliggjort pr. 01-01-2027. Kilde: https://www.ansfjernvarme.dk/Priser.aspx"
      }
    ]
  },
  {
    "id": "ghh-fjernvarme",
    "name": "Genner, Hellevad og Hovslund Forenede Kraftvarmeværker a.m.b.a.",
    "city": "Hellevad / Rødekro",
    "portalUrl": "https://eforsyning.dk/ghh/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "BFBF459F-C861-4535-91F2-32C0F3875928"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.545,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": null,
        "penaltyTemp": 40.0,
        "neutralCurve": [
          [
            50.0,
            44.0
          ],
          [
            51.0,
            43.0
          ],
          [
            52.0,
            43.0
          ],
          [
            53.0,
            43.0
          ],
          [
            54.0,
            42.0
          ],
          [
            55.0,
            42.0
          ],
          [
            56.0,
            41.0
          ],
          [
            57.0,
            41.0
          ],
          [
            58.0,
            41.0
          ],
          [
            59.0,
            40.0
          ],
          [
            60.0,
            40.0
          ],
          [
            61.0,
            40.0
          ],
          [
            62.0,
            39.0
          ],
          [
            63.0,
            39.0
          ],
          [
            64.0,
            39.0
          ],
          [
            65.0,
            39.0
          ],
          [
            66.0,
            38.0
          ],
          [
            67.0,
            38.0
          ],
          [
            68.0,
            38.0
          ],
          [
            69.0,
            37.0
          ],
          [
            70.0,
            37.0
          ],
          [
            71.0,
            37.0
          ],
          [
            72.0,
            37.0
          ],
          [
            73.0,
            36.0
          ],
          [
            74.0,
            36.0
          ]
        ],
        "fixedFeeDkkPerYear": 2000.0,
        "fixedFeeDkkPerM2Year": 35.0,
        "sourceNote": "Takstblad 2026/27 (GHH Fjernvarme / Genner, Hellevad og Hovslund Forenede Kraftvarmeværker a.m.b.a., gældende fra 01.07.2026 og uændret fra 01.01.2026, inkl. moms): Varmepris efter forbrug 436,00 ekskl. / 545,00 kr./MWh inkl. moms (0,545 kr./kWh). Effektbidrag pr. m² efter BBR: 28,00 ekskl. / 35,00 kr./m²/år inkl. moms (lavenergihuse: 1/3 af normal takst). Abonnement: 1.600,00 ekskl. / 2.000,00 kr"
      }
    ]
  },
  {
    "id": "stoholm-fjernvarme",
    "name": "Stoholm Fjernvarme A.m.b.A.",
    "city": "Stoholm",
    "portalUrl": "https://eforsyning.dk/stoholmfjernvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "841D27E7-73E6-4C14-8EB6-D7CC3B79733B"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.65625,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": 0.005,
        "bonusTemp": 33.0,
        "penaltyTemp": 33.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1875.0,
        "fixedFeeDkkPerM2Year": 18.75,
        "sourceNote": "Takstblad 2026 (Stoholm Fjernvarmeværk a.m.b.a., 01.01–31.12.2026, inkl. moms): Energipris 525,00 ekskl. / 656,25 kr./MWh inkl. moms (0,65625 kr./kWh). Fastafgift pr. m²: 15,00 ekskl. / 18,75 kr./m²/år inkl. moms. Abonnement pr. måler: 1.500,00 ekskl. / 1.875,00 kr./år inkl. moms. Motivationstarif (årsgennemsnit ift. 33 °C mål-returtemperatur): -5,00 kr./MWh/°C (-4,00 ekskl.) under 33 °C og +5,00 "
      }
    ]
  },
  {
    "id": "skorping-varmevaerk",
    "name": "Skørping Varmeværk a.m.b.a.",
    "city": "Skørping",
    "portalUrl": "https://eforsyning.dk/skoerpingvarmevaerk/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "D6A03A64-647E-4544-9C1E-1EAE601CDF33"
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
        "fixedFeeDkkPerYear": 950.0,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Takstblad 2026 (Skørping Varmeværk A.M.B.A., 01.01–31.12.2026, inkl. moms): Forbrugsbidrag (acontopris) 750,00 kr./MWh (0,75 kr./kWh). Trindelt fast BBR-arealbidrag (ikke flad m²-sats — indtast samlet fast bidrag i ⚙️ hvis ønsket): 0–100 m² = 30,00 kr./m²/år, 100–400 m² = 25,00 kr./m²/år, 400–4.000 m² = 20,00 kr./m²/år, over 4.000 m² = 15,00 kr./m²/år. Abonnementsbidrag: 950,00 kr./år for måler 1,"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.75,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 950.0,
        "fixedFeeDkkPerM2Year": 30.0,
        "sourceNote": "Takstblad 2027 vedtaget 19.11.2026, anmeldt til Forsyningstilsynet 29.12.2026, gældende 01.01.2027. Nyhed 17.12.2026: 'Varmeprisen er uændret i 2027' - både variabel pris og faste bidrag uændret i forhold til 2026. Fast bidrag er nyt i forhold til t2026 (som ikke havde fm2). Kilde: https://skoerpingvarmevaerk.dk/p/Sk%C3%B8rping%20Varmev%C3%A6rk/Filer/Priser/27---Takstblad---L%C3%B8bende-betalinger"
      }
    ]
  },
  {
    "id": "skaarup-fjernvarme",
    "name": "Skårup Fjernvarme",
    "city": "Skårup",
    "portalUrl": "https://eforsyning.dk/skaarup-fjernvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "96009363-4B95-4D6A-BEB9-AF3B8C6E1C60"
    },
    "tariffs": [
      {
        "validFrom": "2026-04-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.9525,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 937.5,
        "fixedFeeDkkPerM2Year": 37.5,
        "sourceNote": "Takstblad 01.04.2026–31.03.2027 (Skårup Fjernvarme, inkl. 25 % moms): Forbrugsbidrag 762,00 ekskl. / 952,50 kr./MWh inkl. moms (0,9525 kr./kWh). Fastbidrag pr. m² (BBR): 30,00 ekskl. / 37,50 kr./m²/år inkl. moms. Abonnementsbidrag: 750,00 ekskl. / 937,50 kr./år inkl. moms. Manglende afkøling: +1 % pr. grad under 25 °C afkøling (ΔT) af årets varmeudgift (kun afgift, ingen bonus)."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-03-31",
        "priceDkkPerKwh": 0.9525,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationBonusPctPerK": 0,
        "motivationPenaltyPctPerK": 1.0,
        "motivationBonusMaxPct": null,
        "motivationPenaltyMaxPct": null,
        "bonusTemp": null,
        "penaltyTemp": 25,
        "neutralCurve": [
          [
            30,
            5
          ],
          [
            130,
            105
          ]
        ],
        "ignoreMeasuredExpected": true,
        "fixedFeeDkkPerYear": 937.5,
        "fixedFeeDkkPerM2Year": 37.5,
        "sourceNote": "This is the tariff in force on 1 January 2027: the current takstblad runs 01-04-2026 to 31-03-2027 (same figures as t2026, which starts 2026-04-01). No takstblad for 2027-04-01 onwards has been published yet on skaarup-fjernvarme.dk (news list has nothing newer than 2025), so only Q1 2027 is covered by an official document. Price 0.9525 kr./kWh, fixed 937.5 kr./år, 37.5 kr./m². Kilde: https://skaa"
      }
    ]
  },
  {
    "id": "thorsoe-fjernvarmevaerk",
    "name": "Thorsø Fjernvarmeværk a.m.b.a.",
    "city": "Thorsø",
    "portalUrl": "https://eforsyning.dk/thorsoefjernvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "3BD6914D-1D03-4AEF-B2F9-45EA1281A394"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.36865,
        "priceDkkPerM3": 2.5,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 3882.5,
        "fixedFeeDkkPerM2Year": 11.75,
        "sourceNote": "Tarifblad 2026 (Thorsø Fjernvarmeværk a.m.b.a., 01.01–31.12.2026, inkl. 25 % moms): Forbrug ifølge måler 294,92 ekskl. / 368,65 kr./MWh inkl. moms (0,36865 kr./kWh). Vandforbrug ifølge måler: 2,00 ekskl. / 2,50 kr./m³ inkl. moms (afkøling afregnes via vandmængden). Effektbidrag (BBR): 9,40 ekskl. / 11,75 kr./m²/år inkl. moms. Abonnementsbidrag: 3.106,00 ekskl. / 3.882,50 kr./år inkl. moms."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.3695,
        "priceDkkPerM3": 2.5,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 3861.25,
        "fixedFeeDkkPerM2Year": 11.88,
        "sourceNote": "TARIFBLAD 2027 (columns: Excl. moms / Incl. moms; incl. moms values used). Vandforbrug 2,50 kr./m3 inkl. moms matches t2026 m3. Standardhus 125 m² / 13,4 MWh: 11.591 kr./år inkl. moms. No motivation/afkøling tariff in this tarifblad. Afregningsåret løber 1. januar til 31. december. Kilde: https://thorsoefjernvarme.dk/p/Thors%C3%B8%20Fjernvarmev%C3%A6rk/Takster/Tarifblad-2027.pdf"
      }
    ]
  },
  {
    "id": "give-fjernvarme",
    "name": "Give Fjernvarme A.m.b.a.",
    "city": "Give",
    "portalUrl": "https://eforsyning.dk/give-fjernvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "001BC1AC-200B-4811-B449-A5F9D47F7030"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-07-31",
        "priceDkkPerKwh": 0.73,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 2.0,
        "bonusTemp": 30.0,
        "penaltyTemp": 37.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1250.0,
        "fixedFeeDkkPerM2Year": 48.75,
        "sourceNote": "Takstblad 2026 (Give Fjernvarme AmbA, 01.01–31.07.2026, inkl. 25 % moms): Forbrugsbidrag 584,00 ekskl. / 730,00 kr./MWh inkl. moms (0,73 kr./kWh). Effektbidrag (BBR): 39,00 ekskl. / 48,75 kr./m²/år inkl. moms (Farre By +25,00 kr./m²/år). Målerabonnement (1,5 m³ parcelhus): 1.000,00 ekskl. / 1.250,00 kr./år inkl. moms. Returtemperatur: ±2 %/°C under 30 °C / over 37 °C ved fremløb ≥ 65 °C (+0,5 °C p"
      },
      {
        "validFrom": "2026-08-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.8875,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 2.0,
        "bonusTemp": 30.0,
        "penaltyTemp": 37.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1743.75,
        "fixedFeeDkkPerM2Year": 53.75,
        "sourceNote": "Takstblad 2026 (Give Fjernvarme AmbA, gældende fra 01.08.2026, inkl. 25 % moms): Forbrugsbidrag 710,00 ekskl. / 887,50 kr./MWh inkl. moms (0,8875 kr./kWh). Effektbidrag (BBR): 43,00 ekskl. / 53,75 kr./m²/år inkl. moms (Farre By +25,00 kr./m²/år). Målerabonnement (1,5 m³ parcelhus): 1.395,00 ekskl. / 1.743,75 kr./år inkl. moms. Returtemperatur: ±2 %/°C under 30 °C / over 37 °C ved fremløb ≥ 65 °C ("
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.8875,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 2.0,
        "bonusTemp": 30.0,
        "penaltyTemp": 37.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1743.75,
        "fixedFeeDkkPerM2Year": 53.75,
        "sourceNote": "Takstblad 2027 (Give Fjernvarme AmbA, 01.01–31.12.2027, inkl. 25 % moms): Uændrede takster fra 01.08.2026 — forbrugsbidrag 710,00 ekskl. / 887,50 kr./MWh inkl. moms (0,8875 kr./kWh), effektbidrag 53,75 kr./m²/år inkl. moms og målerabonnement (1,5 m³ parcelhus) 1.743,75 kr./år inkl. moms. Returtemperatur: ±2 %/°C under 30 °C / over 37 °C ved fremløb ≥ 65 °C (+0,5 °C pr. 1 °C under 65 °C)."
      }
    ]
  },
  {
    "id": "billund-varmevaerk",
    "name": "Billund Varmeværk a.m.b.a.",
    "city": "Billund",
    "portalUrl": "https://eforsyning.dk/billundvarmevaerk/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "0943A6CF-D4F5-47C2-9A1F-32B6BAA3CAD7"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.525,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 2.0,
        "bonusTemp": 36.0,
        "penaltyTemp": 38.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 500.0,
        "fixedFeeDkkPerM2Year": 20.0,
        "sourceNote": "Prisregulering 2026/2027 (Billund Varmeværk a.m.b.a., 2026, inkl. 25 % moms): Varmepris 525,00 kr./MWh (0,525 kr./kWh). Effektbidrag (BBR boligareal): 20,00 kr./m²/år. Årligt målerbidrag (forbruger stiller el): 500,00 kr./år. Motivationstarif: -2 %/°C under forventet retur og +2 %/°C over +2 °C neutralzone (forventet 36,0 °C ved fremløb ≥ 65 °C → 36–38 °C neutralzone; 39,3–36,3 °C ved 55–64 °C fre"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.525,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 2.0,
        "bonusTemp": 36.0,
        "penaltyTemp": 38.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 500.0,
        "fixedFeeDkkPerM2Year": 27.5,
        "sourceNote": "Takstblad 2027 (Billund Varmeværk a.m.b.a., 01.01–31.12.2027, inkl. 25 % moms): Varmepris 420,00 ekskl. / 525,00 kr./MWh inkl. moms (0,525 kr./kWh). Effektbidrag (BBR boligareal): 22,00 ekskl. / 27,50 kr./m²/år inkl. moms. Årligt målerbidrag (forbruger stiller el): 400,00 ekskl. / 500,00 kr./år inkl. moms. Motivationstarif: -2 %/°C under forventet retur og +2 %/°C over +2 °C neutralzone (36–38 °C "
      }
    ]
  },
  {
    "id": "bramming-fjernvarme",
    "name": "Bramming Fjernvarme a.m.b.a.",
    "city": "Bramming",
    "portalUrl": "https://eforsyning.dk/brammingfjernvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "742EE886-1D9B-4446-B0B4-580783EF68C6"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.6625,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": 30.0,
        "penaltyTemp": 30.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": 32.625,
        "sourceNote": "Prisregulering 2026/2027 (Bramming Fjernvarme a.m.b.a., 2026, inkl. 25 % moms): Forbrugsbidrag 662,50 kr./MWh (0,6625 kr./kWh). Fastbidrag iflg. BBR boligareal: 26,10 ekskl. / 32,625 kr./m²/år inkl. moms (vist som 32,63 kr./m²/år); intet særskilt målerabonnement. Motivationsbidrag: ±1 %/°C ift. 30 °C returtemperatur (tillæg over 30 °C, fradrag under 30 °C)."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.6875,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": 30.0,
        "penaltyTemp": 30.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": 32.625,
        "sourceNote": "Takstblad 2027 (Bramming Fjernvarme a.m.b.a., gældende fra 2027-01-01, inkl. 25 % moms): Forbrugsbidrag 0,55 kr./kWh ekskl. moms / 687,50 kr./MWh (0,6875 kr./kWh, afrundet 0,688 i takstbladet) inkl. moms. Fastbidrag iflg. BBR boligareal: 26,10 ekskl. / 32,625 kr./m²/år inkl. moms (vist som 32,63 kr./m²/år); intet særskilt målerabonnement. Motivationsbidrag (pkt. 18): ±1 %/°C ift. 30 °C returtemper"
      }
    ]
  },
  {
    "id": "aalestrup-norager-energi",
    "name": "Aalestrup-Nørager Energi a.m.b.a.",
    "city": "Aalestrup / Nørager",
    "portalUrl": "https://eforsyning.dk/an-energi-varme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "5AE1507E-D219-49F4-95FB-C87338FC67A0"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.4775,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "motivationMaxPct": 15.0,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": [
          [
            55.0,
            39.0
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
            37.0
          ],
          [
            59.0,
            37.0
          ],
          [
            60.0,
            36.0
          ],
          [
            61.0,
            36.0
          ],
          [
            62.0,
            35.0
          ],
          [
            63.0,
            35.0
          ],
          [
            64.0,
            34.0
          ],
          [
            65.0,
            34.0
          ],
          [
            66.0,
            33.0
          ],
          [
            67.0,
            33.0
          ],
          [
            68.0,
            32.0
          ],
          [
            69.0,
            32.0
          ],
          [
            70.0,
            31.0
          ],
          [
            71.0,
            31.0
          ],
          [
            72.0,
            30.0
          ],
          [
            73.0,
            30.0
          ],
          [
            74.0,
            29.0
          ],
          [
            75.0,
            29.0
          ],
          [
            76.0,
            28.0
          ],
          [
            77.0,
            28.0
          ],
          [
            78.0,
            27.0
          ],
          [
            79.0,
            27.0
          ],
          [
            80.0,
            26.0
          ],
          [
            81.0,
            26.0
          ],
          [
            82.0,
            25.0
          ]
        ],
        "fixedFeeDkkPerYear": 725.0,
        "fixedFeeDkkPerM2Year": 20.63,
        "sourceNote": "Takstblad 2026 (Aalestrup-Nørager Energi a.m.b.a. / AN Energi, inkl. moms): Forbrugsbidrag 382,00 kr./MWh ekskl. / 477,50 kr./MWh inkl. moms (0,4775 kr./kWh; Rørbæk 432,00 ekskl. / 540,00 kr./MWh inkl. moms = 0,54 kr./kWh). Effektbidrag (0–1.800 m² BBR): 16,50 ekskl. / 20,63 kr./m²/år inkl. moms. Abonnementsbidrag: 580,00 ekskl. / 725,00 kr./år inkl. moms pr. varmemåler. Afkølingsbidrag: ±1 %/°C a"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.49625,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "motivationMaxPct": 15.0,
        "bonusTemp": 30,
        "penaltyTemp": 30,
        "neutralCurve": [
          [
            55,
            39
          ],
          [
            56,
            38
          ],
          [
            57,
            38
          ],
          [
            58,
            37
          ],
          [
            59,
            37
          ],
          [
            60,
            36
          ],
          [
            61,
            36
          ],
          [
            62,
            35
          ],
          [
            63,
            35
          ],
          [
            64,
            34
          ],
          [
            65,
            34
          ],
          [
            66,
            33
          ],
          [
            67,
            33
          ],
          [
            68,
            32
          ],
          [
            69,
            32
          ],
          [
            70,
            31
          ],
          [
            71,
            31
          ],
          [
            72,
            30
          ],
          [
            73,
            30
          ],
          [
            74,
            29
          ],
          [
            75,
            29
          ],
          [
            76,
            28
          ],
          [
            77,
            28
          ],
          [
            78,
            27
          ],
          [
            79,
            27
          ],
          [
            80,
            26
          ],
          [
            81,
            26
          ],
          [
            82,
            25
          ]
        ],
        "ignoreMeasuredExpected": true,
        "fixedFeeDkkPerYear": 725.0,
        "fixedFeeDkkPerM2Year": 20.63,
        "sourceNote": "Fjernvarmepriser 2027 (incl. moms values used). Nyhed 16.12.2026: 'vi hæver varmeprisen med 18,75 kr. inkl. moms pr. MWh' - consistent with 2026 price 477,50 + 18,75 = 496,25 kr./MWh. Skemaet for forventet returtemperatur pr. fremløbstemperatur er hentet fra an-energi.dk/varme/afkoeling (vejledende tabel). Kilde: https://an-energi.dk/p/AN%20Energi/Varme/Filer/Priser/Takstblad-2027-AN-Energi.pdf"
      }
    ]
  },
  {
    "id": "solrod-fjernvarme",
    "name": "Solrød Fjernvarme",
    "city": "Solrød Strand",
    "portalUrl": "https://eforsyning.dk/sfv-amba/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "BCB17A4F-2D5E-45F6-A1F3-86B6EE25A024"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.78641,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": 0.00835,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 229.98,
        "fixedFeeDkkPerM2Year": 41.7125,
        "sourceNote": "Takstblad 2026 (Solrød Fjernvarme): Variabelt bidrag 629,13 kr./MWh ekskl. moms / 786,41 kr./MWh inkl. moms (0,78641 kr./kWh). Fast bidrag: 14,20 ekskl. / 17,75 kr./m³/år inkl. moms × 2,35 m loftshøjde = 33,37 ekskl. / 41,7125 kr./m²/år inkl. moms. Målerbidrag (< 30 kW): 229,98 kr./år inkl. moms. Afkølingstarif (kun straf på årsafkøling ΔT): +8,35 kr./MWh/°C inkl. moms ved årsafkøling under 20 °C."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.83625,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationBonusDkkPerKwhPerK": 0,
        "motivationPenaltyDkkPerKwhPerK": 0.00835,
        "bonusTemp": null,
        "penaltyTemp": 20,
        "neutralCurve": [
          [
            30,
            10
          ],
          [
            130,
            110
          ]
        ],
        "ignoreMeasuredExpected": true,
        "fixedFeeDkkPerYear": 625.0,
        "fixedFeeDkkPerM2Year": 41.7125,
        "sourceNote": "Takstblad 2027, 'Gældende fra 1. januar 2027, Vedtaget af bestyrelsen den 3. december 2026'. Variable price 669 kr./MWh ekskl. = 836,25 kr./MWh inkl. (= 0,83625 kr./kWh). Gl. Havdrup har egen tariff: 794 kr./MWh + gennemsnit af sidste 3 års forbrug 628 kr./MWh + fastafgift 2.273 kr./år pr. måler (alle inkl. moms). Storforbrugere (>500 m2): fastbidrag 15,00/12,50/10,00 kr./m2 ekskl. moms. motivatio"
      }
    ]
  },
  {
    "id": "thisted-varmeforsyning",
    "name": "Thisted Varmeforsyning",
    "city": "Thisted",
    "portalUrl": "https://eforsyning.dk/thisted-varmeforsyning/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "3D6C9D52-1BB8-4718-A7A1-CE27B9D137BA"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.65625,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": null,
        "penaltyTemp": 40.0,
        "neutralCurve": [
          [
            55.0,
            41.0
          ],
          [
            56.0,
            41.0
          ],
          [
            57.0,
            40.0
          ],
          [
            58.0,
            40.0
          ],
          [
            59.0,
            39.0
          ],
          [
            60.0,
            39.0
          ],
          [
            61.0,
            39.0
          ],
          [
            62.0,
            38.0
          ],
          [
            63.0,
            38.0
          ],
          [
            64.0,
            37.0
          ],
          [
            65.0,
            37.0
          ],
          [
            66.0,
            37.0
          ],
          [
            67.0,
            36.0
          ],
          [
            68.0,
            36.0
          ],
          [
            69.0,
            36.0
          ],
          [
            70.0,
            35.0
          ],
          [
            71.0,
            35.0
          ],
          [
            72.0,
            35.0
          ],
          [
            73.0,
            34.0
          ],
          [
            74.0,
            34.0
          ],
          [
            75.0,
            34.0
          ],
          [
            76.0,
            34.0
          ],
          [
            77.0,
            34.0
          ],
          [
            78.0,
            34.0
          ],
          [
            79.0,
            34.0
          ],
          [
            80.0,
            33.0
          ]
        ],
        "fixedFeeDkkPerYear": 750.0,
        "fixedFeeDkkPerM2Year": 20.0,
        "sourceNote": "Takstblad 2026 & Motivationsbidrag (Thisted Varmeforsyning, tariffer-2026.pdf / Motivationsbidrag.pdf): Forbrugsbidrag 525,00 kr./MWh ekskl. moms / 656,25 kr./MWh inkl. moms (0,65625 kr./kWh). Fast effektbidrag: 16,00 ekskl. / 20,00 kr./m²/år inkl. moms. Abonnementsbidrag pr. måler: 600,00 ekskl. / 750,00 kr./år inkl. moms. Motivationsbidrag (kun tillæg uden bonus): +1 %/°C ved årsgennemsnitlig re"
      }
    ]
  },
  {
    "id": "assens-fjernvarme",
    "name": "Assens Fjernvarme",
    "city": "Assens",
    "portalUrl": "https://eforsyning.dk/assensfjernvarme/",
    "status": "pending_test",
    "confirmed": false,
    "login": null,
    "eforsyning": {
      "supplierId": "73FD4EF9-7684-4BBC-9E0E-877D73D6DA7D"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.64906,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 675.29,
        "fixedFeeDkkPerM2Year": 24.6,
        "sourceNote": "Takstblad 2026 (Assens Fjernvarme): Forbrugsbidrag 519,25 kr./MWh ekskl. moms / 649,06 kr./MWh inkl. moms (0,64906 kr./kWh). Fast effektbidrag (BBR): 19,68 ekskl. / 24,60 kr./m²/år inkl. moms (særskilt områdetillæg 29,00 kr./m²/år i Aarup og landsbyer). Målerabonnement: 540,23 ekskl. / 675,29 kr./år inkl. moms. Ingen afkølings- eller motivationstarif."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.6777,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 709.05,
        "fixedFeeDkkPerM2Year": 25.65,
        "sourceNote": "Takstblad 2027 (gældende fra 1. januar 2027) confirms 2026-news figures: forbrugsbidrag 677,70 kr./MWh inkl. moms (542,16 ekskl.), abonnementsbidrag 709,05 kr./år, effektbidrag 25,65 kr./BBR-m²/år. No motivation/return-temperature tariff in the 2027 takstblad. Kilde: https://assensfjernvarme.dk/p/Assens%20Fjernvarme/Takstblad-2027-01-01.pdf"
      }
    ]
  },
  {
    "id": "ringkobing-fjernvarme",
    "name": "Ringkøbing Fjernvarme",
    "city": "Ringkøbing",
    "portalUrl": "https://eforsyning.dk/rfv/",
    "status": "pending_test",
    "confirmed": false,
    "login": null,
    "eforsyning": {
      "supplierId": "0EF3EA2A-DA10-416F-AF1C-B36FD44393C9"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.5625,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.5,
        "motivationMaxPct": 25.0,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 375.0,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Takstblad pr. 1. januar 2026 (Ringkøbing Fjernvarme): Variabelt forbrugsbidrag 450,00 kr./MWh ekskl. moms / 562,50 kr./MWh inkl. moms (0,5625 kr./kWh). Fast bidrag (rumfangsbaseret, ikke m²): 9,50 ekskl. / 11,88 kr./m³/år inkl. moms. Målerbidrag: 300,00 ekskl. / 375,00 kr./år inkl. moms. Motivationstarif: ±1,5 %/°C (maks. ±25 %) ift. fremløbsafhængigt neutralområde (fx 33,3–41,3 °C ved 64 °C freml"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.5625,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.5,
        "motivationMaxPct": 25.0,
        "bonusTemp": 30,
        "penaltyTemp": 38,
        "neutralCurve": [
          [
            64,
            31.0
          ],
          [
            63,
            31.0
          ],
          [
            62,
            31.4
          ],
          [
            61,
            31.9
          ],
          [
            60,
            32.3
          ],
          [
            59,
            32.8
          ],
          [
            58,
            33.2
          ],
          [
            57,
            33.7
          ],
          [
            56,
            34.1
          ],
          [
            55,
            34.6
          ],
          [
            54,
            35.0
          ],
          [
            53,
            35.4
          ],
          [
            52,
            35.9
          ],
          [
            51,
            36.3
          ],
          [
            50,
            36.8
          ],
          [
            49,
            37.0
          ],
          [
            48,
            37.3
          ],
          [
            47,
            37.3
          ]
        ],
        "ignoreMeasuredExpected": true,
        "fixedFeeDkkPerYear": 375.0,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Prisliste gældende pr. 1. januar 2027 (linked as 'Takstblad pr. 1. januar 2027' on rfv.dk/priser). Forbrug 562,50 kr./MWh inkl. moms. All figures incl. VAT as printed in the document. Kilde: https://rfv.dk/p/Ringk%C3%B8bing%20Fjernvarmev%C3%A6rk/Priser/Takstblad---g%C3%A6ldende-pr.-1.-januar-2027.pdf"
      }
    ]
  },
  {
    "id": "hvide-sande-fjernvarme",
    "name": "Hvide Sande Fjernvarme",
    "city": "Hvide Sande",
    "portalUrl": "https://eforsyning.dk/hsfv/",
    "status": "pending_test",
    "confirmed": false,
    "login": null,
    "eforsyning": {
      "supplierId": "EBEABBB7-DF01-4370-84E8-AEF8538BF1CE"
    },
    "tariffs": [
      {
        "validFrom": "2026-04-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.0125,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationBonusPctPerK": 3.0,
        "motivationPenaltyPctPerK": 12.0,
        "motivationBonusMaxPct": null,
        "motivationPenaltyMaxPct": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 375.0,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Takstblad pr. 1. april 2026 (ekstraordinær prisnedsættelse; jan–mar 2026 var 56,25 kr./MWh = 0,05625 kr./kWh og 16,00 kr./m²/år over 70 m²): Variabel forbrugspris 10,00 kr./MWh ekskl. moms / 12,50 kr./MWh inkl. moms (0,0125 kr./kWh). Fast arealafgift nedsat til 0,00 kr./m²/år. Abonnement: 300,00 ekskl. / 375,00 kr./år inkl. moms. Motivationstarif (asymmetrisk, fremløbsafhængig): -3 %/°C bonus unde"
      }
    ]
  },
  {
    "id": "kibaek-varmevaerk",
    "name": "Kibæk Varmeværk",
    "city": "Kibæk",
    "portalUrl": "https://eforsyning.dk/kibaek/",
    "status": "pending_test",
    "confirmed": false,
    "login": null,
    "eforsyning": {
      "supplierId": "BE52FAA0-ED91-444A-BE77-678316B1C07E"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.36875,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": null,
        "penaltyTemp": 33.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 937.5,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Takstblad 2026 (Kibæk Varmeværk): Forbrug 295,00 kr./MWh ekskl. moms / 368,75 kr./MWh inkl. moms (0,36875 kr./kWh). Fast afgift (rumfangsbaseret, ikke m²): 13,50 ekskl. / 16,875 kr./m³/år inkl. moms. Grundafgift (måler): 750,00 ekskl. / 937,50 kr./år inkl. moms. Afkøling (kun tillæg): +1 %/°C ved årsgennemsnitlig returtemperatur over 33 °C."
      }
    ]
  },
  {
    "id": "kjellerup-fjernvarme",
    "name": "Kjellerup Fjernvarme",
    "city": "Kjellerup",
    "portalUrl": "https://eforsyning.dk/kjellerupfjernvarme-varme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "07026EBC-5635-4A70-B381-34BB896ACEDD"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.67625,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Priser 2026 (Kjellerup Fjernvarme): Variabel varmepris 541,00 kr./MWh ekskl. moms / 676,25 kr./MWh inkl. moms (0,67625 kr./kWh). Samlede faste bidrag for standardhus udgør ca. 4.380 kr./år inkl. moms."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.71006,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Varslet prisregulering pr. 2027-01-01 (+5 % på variabel varmepris): 568,05 kr./MWh ekskl. moms / 710,06 kr./MWh inkl. moms (0,71006 kr./kWh). Faste bidrag uændrede."
      }
    ]
  },
  {
    "id": "ansager-varmevaerk",
    "name": "Ansager Varmeværk",
    "city": "Ansager",
    "portalUrl": "https://eforsyning.dk/ansager/",
    "status": "pending_test",
    "confirmed": false,
    "login": null,
    "eforsyning": {
      "supplierId": "BCDA74EB-F931-4CC5-A047-41F4F179F2F7"
    },
    "tariffs": [
      {
        "validFrom": "2026-06-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.375,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 2.0,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 375.0,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Priser pr. 1. juni 2026 (Ansager Varmeværk): Variabel afgift 300,00 kr./MWh ekskl. moms / 375,00 kr./MWh inkl. moms (0,375 kr./kWh). Fast afgift (rumfangsbaseret, ikke m²): 20,00 ekskl. / 25,00 kr./m³/år inkl. moms (<= 300 m³). Målerleje: 300,00 ekskl. / 375,00 kr./år inkl. moms. Afkølingstillæg (kun straf, ΔT): +2 %/°C (+7,50 kr./MWh/K inkl. moms; opfølgning under 25 °C årsafkøling)."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-05-31",
        "priceDkkPerKwh": 0.375,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 375.0,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Ansager's tariff year runs 1 June - 31 May; the published 'Takstblad for året 2026/27' is effective 01/06/2026 ('vedtaget af bestyrelsen og gældende fra 01/06/2026') and thus covers 1 January - 31 May 2027. No separate 2027 calendar-year or 2027/28 tariff is published yet. Prices are printed in both ekskl. and inkl. moms; inkl. mom values used. Kilde: https://ansager-fjernvarme.dk/priser.php"
      }
    ]
  },
  {
    "id": "dianalund-fjernvarme",
    "name": "Dianalund Fjernvarme",
    "city": "Dianalund",
    "portalUrl": "https://eforsyning.dk/dianalund/",
    "status": "pending_test",
    "confirmed": false,
    "login": null,
    "eforsyning": {
      "supplierId": "9ADC414A-BE32-424C-83D7-46103894E1DC"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.85414,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": 35.0,
        "penaltyTemp": 45.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Priser 2026 (AffaldPlus / Dianalund Fjernvarme): Variabel varmebetaling 683,32 kr./MWh ekskl. moms / 854,14 kr./MWh inkl. moms (0,85414 kr./kWh). Fast arealbidrag 0,00 kr./m²/år i 2026 (indføres i 2027). Afkølings-/motivationstarif: ±1 %/°C under 35 °C / over 45 °C (neutralzone 35–45 °C)."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.81332,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": 35.0,
        "penaltyTemp": 45.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": 19.81,
        "sourceNote": "Priser 2027 (AffaldPlus / Dianalund Fjernvarme): Variabelt bidrag 650,66 kr./MWh ekskl. moms / 813,32 kr./MWh inkl. moms (0,81332 kr./kWh). Fast bidrag: 15,85 ekskl. / 19,81 kr./m²/år inkl. moms. Afkølings-/motivationstarif uændret: ±1 %/°C under 35 °C / over 45 °C."
      }
    ]
  },
  {
    "id": "nykobing-sj",
    "name": "Nykøbing Sjælland Varmeværk",
    "city": "Odsherred",
    "portalUrl": "https://eforsyning.dk/nsfv/",
    "status": "pending_test",
    "confirmed": false,
    "login": null,
    "eforsyning": {
      "supplierId": "17086977-7E29-4199-917D-1A76641671BC"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2027-02-28",
        "priceDkkPerKwh": 0.56,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1031.25,
        "fixedFeeDkkPerM2Year": 40.0,
        "sourceNote": "NSFV Takstblad 2026: Forbrug 448,00 kr./MWh ekskl. moms / 560,00 kr./MWh inkl. moms (0,56 kr./kWh). Fast effektbidrag (bolig): 32,00 ekskl. / 40,00 kr./m²/år inkl. moms. Målerbidrag: 825,00 ekskl. / 1.031,25 kr./år inkl. moms. Ingen motivationstarif i 2026."
      },
      {
        "validFrom": "2027-03-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.94,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1031.25,
        "fixedFeeDkkPerM2Year": 40.0,
        "sourceNote": "Varslet prisændring pr. 2027-03-01 (jan–feb 2027 uændret 0,56 kr./kWh): Variabel tarif 752,00 kr./MWh ekskl. moms / 940,00 kr./MWh inkl. moms (0,94 kr./kWh). Faste bidrag uændrede: 40,00 kr./m²/år og 1.031,25 kr./år målerbidrag inkl. moms. Ingen motivationstarif."
      }
    ]
  },
  {
    "id": "viborg-varme",
    "name": "Viborg Varme",
    "city": "Viborg",
    "portalUrl": "https://eforsyning.dk/viborg/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "074B5C36-0756-4BFF-A6F3-E694532776BA"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.79,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "motivationMaxPct": 25.0,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 665.0,
        "fixedFeeDkkPerM2Year": 29.75,
        "sourceNote": "Takstblad 2026 (Viborg Varme a.m.b.a., inkl. moms): Variabel forbrugspris 790,00 kr./MWh (0,79 kr./kWh). Fast bidrag: 29,75 kr./m²/år og abonnement: 665,00 kr./år inkl. moms. Motivationstarif: ±1,0 %/°C (maks. ±25 %; bruger automatisk Forv_Retur fra E|Forsyning)."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.809,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "motivationMaxPct": 25.0,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 665.0,
        "fixedFeeDkkPerM2Year": 27.88,
        "sourceNote": "Takstblad 2027 (Viborg Varme a.m.b.a., inkl. moms): Variabel forbrugspris 809,00 kr./MWh (0,809 kr./kWh). Fast bidrag: 27,88 kr./m²/år og abonnement: 665,00 kr./år inkl. moms. Motivationstarif uændret ±1,0 %/°C (maks. ±25 %)."
      }
    ]
  },
  {
    "id": "naestved-fjernvarme",
    "name": "Næstved Fjernvarme",
    "city": "Næstved",
    "portalUrl": "https://eforsyning.dk/naestvedfjernvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "EB786180-789E-47E4-B19B-3281E87109F5"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.69938,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": 30.0,
        "penaltyTemp": 45.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 543.75,
        "fixedFeeDkkPerM2Year": 27.25,
        "sourceNote": "Tarifblad 2026 (Næstved Fjernvarme, inkl. moms): Variabel forbrugsafgift 699,38 kr./MWh (0,69938 kr./kWh). Fast afgift: 27,25 kr./m²/år og abonnement: 543,75 kr./år inkl. moms. Returtemperatur: ±1,0 %/°C under 30 °C / over 45 °C."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.78713,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": 30.0,
        "penaltyTemp": 45.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 543.75,
        "fixedFeeDkkPerM2Year": 27.25,
        "sourceNote": "Tarifblad 2027 (Næstved Fjernvarme, gældende fra 2027-01-01, inkl. moms): Variabel forbrugsafgift 787,13 kr./MWh (0,78713 kr./kWh). Faste bidrag uændret 27,25 kr./m²/år og 543,75 kr./år; motivationstarif ±1,0 %/°C (30 / 45 °C)."
      }
    ]
  },
  {
    "id": "svendborg-fjernvarme",
    "name": "Svendborg Fjernvarme",
    "city": "Svendborg",
    "portalUrl": "https://eforsyning.dk/svendborgfjernvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "2DA3A257-1F7E-437D-9826-10AF986F40DD"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.735,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 257.5,
        "fixedFeeDkkPerM2Year": 22.51,
        "sourceNote": "Takstblad revideret 2026 (Svendborg Fjernvarme, inkl. moms): Variabelt bidrag 735,00 kr./MWh (0,735 kr./kWh). Fast bidrag: 22,51 kr./m²/år og abonnement: 257,50 kr./år inkl. moms. Motivationstarif: ±1,0 %/°C (bruger Forv_Retur)."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.868,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 2.0,
        "motivationMaxPct": 20.0,
        "bonusTemp": 30.0,
        "penaltyTemp": 40.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 303.75,
        "fixedFeeDkkPerM2Year": 26.55,
        "sourceNote": "Takstblad 2027 (Svendborg Fjernvarme a.m.b.a., gældende fra 2027-01-01, inkl. 25 % moms): Varmepris 0,694 ekskl. / 0,868 kr./kWh inkl. moms. Fast afgift (BBR): 21,24 ekskl. / 26,55 kr./m²/år inkl. moms. Målerleje: 243,00 ekskl. / 303,75 kr./år inkl. moms. Returtarif: ±2 %/°C (maks. ±20 %) ift. fremløbsafhængig tabel (f.eks. 65–69 °C: bonus < 30 °C, tillæg > 40 °C; 60–64 °C: bonus < 32 °C, tillæg >"
      }
    ]
  },
  {
    "id": "gentofte-fjernvarme",
    "name": "Gentofte Fjernvarme",
    "city": "Gentofte",
    "portalUrl": "https://eforsyning.dk/gentofte/",
    "status": "pending_test",
    "confirmed": false,
    "login": null,
    "eforsyning": {
      "supplierId": "BDBF8661-B8A4-47FD-97BC-239893E46DCF"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.33436,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": 0.005,
        "bonusTemp": 42.0,
        "penaltyTemp": 42.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1143.01,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Takstblad 2026 (Gentofte Fjernvarme, inkl. moms): Variabel pris 334,36 kr./MWh (0,33436 kr./kWh). Fast måler-/effektafgift varierer efter effekt; abonnement: 1.143,01 kr./år inkl. moms. Afkølingstarif: ±5,00 kr./MWh/°C (±0,005 kr./kWh/°C) ift. 42 °C."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.40001,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": 0.005,
        "bonusTemp": 41,
        "penaltyTemp": 41,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1175.0,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Takstblad 2027 vedtaget af Gentofte Kommunalbestyrelse 30-11-2026, gældende fra 1. januar 2027. Variable rate 400,01 kr./MWh incl. VAT (was 334,36 in 2026). Return-temperature threshold lowered from 42 °C (2026) to 41 °C from 01-01-2027; incentive rate 5,00 kr./MWh per °C both as fee and refund. Kilde: https://gentoftefjernvarme.dk/wp-content/uploads/2026/12/Gentofte-takstblad-pr.-1.-januar-2027.p"
      }
    ]
  },
  {
    "id": "gladsaxe-fjernvarme",
    "name": "Gladsaxe Fjernvarme",
    "city": "Gladsaxe",
    "portalUrl": "https://eforsyning.dk/gladsaxe/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "8CBCABDB-C971-4548-8D26-F35881640DE8"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.37745,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": 0.00403,
        "bonusTemp": 42.0,
        "penaltyTemp": 42.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 857.26,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Takstblad 2026 (Gladsaxe Fjernvarme, inkl. moms): Variabel pris 377,45 kr./MWh (0,37745 kr./kWh). Abonnement: 857,26 kr./år inkl. moms. Afkølingstarif: ±4,03 kr./MWh/°C (±0,00403 kr./kWh/°C) ift. 42 °C."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.40029,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": 0.00403,
        "bonusTemp": 41,
        "penaltyTemp": 41,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 880.0,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Takstblad for Gladsaxe Fjernvarme 2027, \"Gældende fra 1. januar 2027\" (PDF, 5 sider, linket fra gladsaxefjernvarme.dk/aftale). Alle priser inkl. moms. 2027-taksten giver ca. 8,79 % lavere samlet pris for et standardhus end 2026 (nyhed 1.12.2026). Fast bidrag og incitamentstakst er beskrevet i fixed_fee_note / motivation_note. Kilde: https://gladsaxefjernvarme.dk/wp-content/uploads/2026/12/Gladsaxe"
      }
    ]
  },
  {
    "id": "norfors-fjernvarme",
    "name": "Norfors Fjernvarme",
    "city": "Hørsholm / Nordsjælland",
    "portalUrl": "https://eforsyning.dk/norfors/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "44D82A4B-7C43-4838-A046-CDA86D8ED1CB"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.93758,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 3.0,
        "bonusTemp": null,
        "penaltyTemp": 45.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1269.35,
        "fixedFeeDkkPerM2Year": 52.66,
        "sourceNote": "Takstblad 2026 (Norfors Fjernvarme, inkl. moms): Variabel forbrugsafgift 937,58 kr./MWh (0,93758 kr./kWh). Fast arealbidrag: 52,66 kr./m²/år og abonnement: 1.269,35 kr./år inkl. moms. Motivationstarif (kun tillæg): +3,0 %/°C over 45 °C."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.99384,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 3.0,
        "bonusTemp": null,
        "penaltyTemp": 45.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1345.51,
        "fixedFeeDkkPerM2Year": 55.81,
        "sourceNote": "Takstblad 2027 (Norfors Fjernvarme, gældende fra 2027-01-01, inkl. moms): Variabel forbrugsafgift 993,84 kr./MWh (0,99384 kr./kWh). Fast arealbidrag: 55,81 kr./m²/år og abonnement: 1.345,51 kr./år inkl. moms. Motivationstarif: +3,0 %/°C over 45 °C."
      }
    ]
  },
  {
    "id": "greve-fjernvarme",
    "name": "Greve Fjernvarme",
    "city": "Greve",
    "portalUrl": "https://eforsyning.dk/grevefjernvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "B82285E4-1E8B-4F66-BA8C-4444E2329C22"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.3375,
        "priceDkkPerM3": 6.48,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 375.0,
        "fixedFeeDkkPerM2Year": 35.39,
        "sourceNote": "Prisoversigt 2026 (Greve Fjernvarme, inkl. moms): Energibidrag 337,50 kr./MWh (0,3375 kr./kWh). Mængdebidrag (cirkuleret vand): 6,48 kr./m³. Fast arealbidrag: 35,39 kr./m²/år og abonnement: 375,00 kr./år inkl. moms."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.3825,
        "priceDkkPerM3": 6.85,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 600.0,
        "fixedFeeDkkPerM2Year": 35.39,
        "sourceNote": "Prisoversigt 2027 (Greve Fjernvarme, gældende fra 2027-01-01, inkl. moms): Energibidrag 382,50 kr./MWh (0,3825 kr./kWh). Mængdebidrag: 6,85 kr./m³. Fast arealbidrag: 35,39 kr./m²/år og abonnement: 600,00 kr./år inkl. moms."
      }
    ]
  },
  {
    "id": "rodovre-fjernvarme",
    "name": "Rødovre Fjernvarme",
    "city": "Rødovre",
    "portalUrl": "https://eforsyning.dk/rodovrefjernvarme/",
    "status": "pending_test",
    "confirmed": false,
    "login": null,
    "eforsyning": {
      "supplierId": "6B37F777-00FD-4862-97FF-00BB90434C46"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.78,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": 0.00325,
        "bonusTemp": 45.0,
        "penaltyTemp": 45.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": null,
        "fixedFeeDkkPerM2Year": 38.75,
        "sourceNote": "Takster 2026 (Rødovre Kommunale Fjernvarme, inkl. moms): Variabel takst 780,00 kr./MWh (0,78 kr./kWh). Fast arealbidrag: 38,75 kr./m²/år inkl. moms. Returtemperaturtillæg/-fradrag: ±3,25 kr./MWh/°C (±0,00325 kr./kWh/°C) ift. 45 °C."
      }
    ]
  },
  {
    "id": "brondby-fjernvarme",
    "name": "Brøndby Fjernvarme",
    "city": "Brøndby",
    "portalUrl": "https://eforsyning.dk/brondbyfjernvarme/",
    "status": "pending_test",
    "confirmed": false,
    "login": null,
    "eforsyning": {
      "supplierId": "6BE0A902-3990-47D5-BDFD-4EBBC7838836"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.488,
        "priceDkkPerM3": 4.5,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 393.75,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Prisliste 2026 (Brøndby Fjernvarme, inkl. moms): Energipris 488,00 kr./MWh (0,488 kr./kWh). Vandmængdebidrag: 4,50 kr./m³ og målerabonnement: 393,75 kr./år inkl. moms."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.488,
        "priceDkkPerM3": 4.5,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 393.75,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "\"Takstblad 2027\" for Brøndby (PDF, linket fra brondbyfjernvarme.dk/oekonomi/broendby-fjernvarme/priser-broendby). Dokumentet trykker ikke selv en ikrafttrædelsesdato ud over titlen 'Takstblad 2027', derfor valid_from 1.1.2027 antaget. Kernepriserne er uændrede fra Takstblad 2026 (488,00 kr./MWh, 4,50 kr./m³, målerafgift 393,75 kr./år); kun serviceabonnement er ændret (1.620,00 -> 1.667,50 kr./år)."
      }
    ]
  },
  {
    "id": "taarnby-forsyning",
    "name": "Tårnby Forsyning",
    "city": "Tårnby / Amager",
    "portalUrl": "https://eforsyning.dk/taarnby/",
    "status": "pending_test",
    "confirmed": false,
    "login": null,
    "eforsyning": {
      "supplierId": "6753FE78-EF19-4531-8C50-62175A7EAC9E"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.47813,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": 0.00495,
        "bonusTemp": 40.0,
        "penaltyTemp": 46.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 987.99,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Takstblad 2026 (Tårnby Forsyning Varme A/S, inkl. moms): Variabel afgift 478,13 kr./MWh (0,47813 kr./kWh). Målerabonnement: 987,99 kr./år inkl. moms. Returtemperaturtarif: ±4,95 kr./MWh/°C (±0,00495 kr./kWh/°C) under 40 °C / over 46 °C."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.47812,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 998.16,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Varmepriser for 2027 godkendt af Tårnby Forsynings bestyrelse 25.11.2026, gældende fra 1.1.2027 (nyhedsside). Tallene er bekræftet i den officielle 'Takstblad for Varme 2027' (scannet PDF, 2 sider): https://taarnbyforsyning.dk/files/media/document/Takstblad%20for%20Varme%202027.pdf - kolonnen 2027 viser Variabelt bidrag 106,25 kr./GJ ekskl. / 132,81 kr./GJ inkl. moms, Effektbidrag 114,67/143,34 - "
      }
    ]
  },
  {
    "id": "skive-fjernvarme",
    "name": "Skive Fjernvarme",
    "city": "Skive",
    "portalUrl": "https://eforsyning.dk/skivefjernvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "4FB83773-7F5D-41A3-B267-2963FC4A75FE"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.785,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationBonusPctPerK": 2.0,
        "motivationPenaltyPctPerK": 1.0,
        "motivationBonusMaxPct": null,
        "motivationPenaltyMaxPct": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 625.0,
        "fixedFeeDkkPerM2Year": 27.5,
        "sourceNote": "Tarif 2026 (Skive Fjernvarme, inkl. moms): Variabel forbrugsafgift 785,00 kr./MWh (0,785 kr./kWh). Fast arealbidrag: 27,50 kr./m²/år og abonnement: 625,00 kr./år inkl. moms. Motivationstarif: -2 %/°C bonus / +1 %/°C tillæg over +5 °C (bruger Forv_Retur)."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.84,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationBonusPctPerK": 2.0,
        "motivationPenaltyPctPerK": 1.0,
        "motivationBonusMaxPct": null,
        "motivationPenaltyMaxPct": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 625.0,
        "fixedFeeDkkPerM2Year": 27.5,
        "sourceNote": "Officiel prisregulering 2027 (Skive Fjernvarme, 30. nov. 2026, inkl. moms): Variabel varmepris stiger +55 kr./MWh til 840,00 kr./MWh (0,84 kr./kWh) pr. 2027-01-01; uændret fast arealbidrag 27,50 kr./m²/år og standard målerleje 625,00 kr./år (standardhus 125 m² / 13,4 MWh = 15.319 kr./år inkl. moms). Motivationstarif skærpes med 1 °C pr. 2027-01-01 (bruger Forv_Retur fra E|Forsyning; -2 %/°C fradra"
      }
    ]
  },
  {
    "id": "haderslev-fjernvarme",
    "name": "Haderslev Fjernvarme",
    "city": "Haderslev",
    "portalUrl": "https://eforsyning.dk/haderslev-fjernvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "C3FF9A98-84EC-42F7-A7B0-44B1B24F8ACF"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.66575,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": 30.0,
        "penaltyTemp": 35.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 992.5,
        "fixedFeeDkkPerM2Year": 16.5,
        "sourceNote": "Tarifblad 2026 (Haderslev Fjernvarme, inkl. moms): Variabel forbrugsafgift 665,75 kr./MWh (0,66575 kr./kWh). Fast bidrag: 16,50 kr./m²/år og abonnement: 992,50 kr./år inkl. moms. Motivationstarif: ±1,0 %/°C under 30 °C / over 35 °C."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.68,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": 30.0,
        "penaltyTemp": 35.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 992.5,
        "fixedFeeDkkPerM2Year": 16.5,
        "sourceNote": "Tarifblad 2027 (Haderslev Fjernvarme, gældende fra 2027-01-01, inkl. moms): Variabel forbrugsafgift 680,00 kr./MWh (0,68 kr./kWh). Faste bidrag uændret 16,50 kr./m²/år og 992,50 kr./år; motivationstarif ±1,0 %/°C (30 / 35 °C)."
      }
    ]
  },
  {
    "id": "aabenraa-fjernvarme",
    "name": "Aabenraa Fjernvarme",
    "city": "Aabenraa",
    "portalUrl": "https://eforsyning.dk/aabenraa-fjernvarme/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "36793E9C-71E7-4DD5-B386-654FEEEEDB21"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.511,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": null,
        "penaltyTemp": 40.0,
        "neutralCurve": [
          [
            50.0,
            44.0
          ],
          [
            51.0,
            43.0
          ],
          [
            52.0,
            43.0
          ],
          [
            53.0,
            43.0
          ],
          [
            54.0,
            42.0
          ],
          [
            55.0,
            42.0
          ],
          [
            56.0,
            41.0
          ],
          [
            57.0,
            41.0
          ],
          [
            58.0,
            41.0
          ],
          [
            59.0,
            40.0
          ],
          [
            60.0,
            40.0
          ],
          [
            61.0,
            40.0
          ],
          [
            62.0,
            39.0
          ],
          [
            63.0,
            39.0
          ],
          [
            64.0,
            39.0
          ],
          [
            65.0,
            39.0
          ],
          [
            66.0,
            38.0
          ],
          [
            67.0,
            38.0
          ],
          [
            68.0,
            38.0
          ],
          [
            69.0,
            37.0
          ],
          [
            70.0,
            37.0
          ],
          [
            71.0,
            37.0
          ],
          [
            72.0,
            37.0
          ],
          [
            73.0,
            36.0
          ],
          [
            74.0,
            36.0
          ],
          [
            75.0,
            36.0
          ]
        ],
        "fixedFeeDkkPerYear": 750.0,
        "fixedFeeDkkPerM2Year": 12.5,
        "sourceNote": "Takstblad 2026 (Aabenraa Fjernvarme A.m.b.a., inkl. moms): Variabel energipris 511,00 kr./MWh (0,511 kr./kWh). Fast arealbidrag: 12,50 kr./m²/år og målerabonnement: 750,00 kr./år inkl. moms. Afkølingstarif: +1 %/°C tillæg (kun tillæg, ingen bonus) når årsgennemsnitlig returtemperatur overstiger fremløbsafhængig grænse (50–75 °C → 44–36 °C)."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.511,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": null,
        "penaltyTemp": 40.0,
        "neutralCurve": [
          [
            50.0,
            44.0
          ],
          [
            51.0,
            43.0
          ],
          [
            52.0,
            43.0
          ],
          [
            53.0,
            43.0
          ],
          [
            54.0,
            42.0
          ],
          [
            55.0,
            42.0
          ],
          [
            56.0,
            41.0
          ],
          [
            57.0,
            41.0
          ],
          [
            58.0,
            41.0
          ],
          [
            59.0,
            40.0
          ],
          [
            60.0,
            40.0
          ],
          [
            61.0,
            40.0
          ],
          [
            62.0,
            39.0
          ],
          [
            63.0,
            39.0
          ],
          [
            64.0,
            39.0
          ],
          [
            65.0,
            39.0
          ],
          [
            66.0,
            38.0
          ],
          [
            67.0,
            38.0
          ],
          [
            68.0,
            38.0
          ],
          [
            69.0,
            37.0
          ],
          [
            70.0,
            37.0
          ],
          [
            71.0,
            37.0
          ],
          [
            72.0,
            37.0
          ],
          [
            73.0,
            36.0
          ],
          [
            74.0,
            36.0
          ],
          [
            75.0,
            36.0
          ]
        ],
        "fixedFeeDkkPerYear": 750.0,
        "fixedFeeDkkPerM2Year": 12.5,
        "sourceNote": "Fjernvarmepriser 2027 (Aabenraa Fjernvarme A.m.b.a., inkl. moms): Uændret 511,00 kr./MWh (0,511 kr./kWh), fast arealbidrag 12,50 kr./m²/år, målerabonnement 750,00 kr./år og afkølingstarif +1 %/°C (kun tillæg, ingen bonus) over fremløbsafhængig grænse (50–75 °C → 44–36 °C)."
      }
    ]
  },
  {
    "id": "skanderborg-horning-fjernvarme",
    "name": "Skanderborg-Hørning Fjernvarme",
    "city": "Skanderborg / Hørning",
    "portalUrl": "https://eforsyning.dk/skanderborghorning/",
    "status": "confirmed",
    "confirmed": true,
    "login": null,
    "eforsyning": {
      "supplierId": "FB91926E-E079-470A-B4AA-CD7A42A233D8"
    },
    "tariffs": [
      {
        "validFrom": "2026-10-09",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.5825,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": 30.0,
        "penaltyTemp": 37.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1000.0,
        "fixedFeeDkkPerM2Year": 15.0,
        "sourceNote": "Takstblad pr. 2026-10-09 (Skanderborg-Hørning Fjernvarme, inkl. moms): Variabel forbrugsafgift 582,50 kr./MWh (0,5825 kr./kWh). Fast bidrag: 15,00 kr./m²/år og standard 1,5 m³-målerabonnement 1.000,00 kr./år inkl. moms. Motivationstarif: ±1,0 %/°C under 30 °C / over 37 °C."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.597,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.0,
        "bonusTemp": 30.0,
        "penaltyTemp": 36.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 1000.0,
        "fixedFeeDkkPerM2Year": 15.63,
        "sourceNote": "Takstblad pr. 2027-01-01 (Skanderborg-Hørning Fjernvarme, inkl. moms): Variabel forbrugsafgift 597,00 kr./MWh (0,597 kr./kWh). Fast bidrag: 15,63 kr./m²/år og abonnement: 1.000,00 kr./år inkl. moms. Motivationstarif: ±1,0 %/°C (30 / 36 °C)."
      }
    ]
  },
  {
    "id": "vordingborg-fjernvarme",
    "name": "Vordingborg Fjernvarme",
    "city": "Vordingborg",
    "portalUrl": "https://eforsyning.dk/vordingborgvarme/",
    "status": "pending_test",
    "confirmed": false,
    "login": null,
    "eforsyning": {
      "supplierId": "95203D08-26BD-4E75-AA8C-9FD87B3D1B02"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.96,
        "priceDkkPerM3": 2.0,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 2200.0,
        "fixedFeeDkkPerM2Year": 15.0,
        "sourceNote": "Varmepriser 2026 (Vordingborg Varme A/S, inkl. moms): Energipris 960,00 kr./MWh (0,96 kr./kWh). Mængdebidrag: 2,00 kr./m³. Fast arealbidrag: 15,00 kr./m²/år og målerabonnement: 2.200,00 kr./år inkl. moms."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.98625,
        "priceDkkPerM3": 2.0,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 2258.75,
        "fixedFeeDkkPerM2Year": 15.63,
        "sourceNote": "Officiel prisliste \"2027 - Fjernvarmepriser\" (linket fra vordingborgforsyning.dk/takster-og-tilbagebetaling/takster-og-priser/takster-2027). 2027: 789,00 kr./MWh ekskl. = 986,25 kr./MWh inkl. moms (2026: 768,00/960,00). Rumbidrag 15,63 kr./m² (2026: 15,00), abonnement 2.258,75 kr./år (2026: 2.200,00), gennemstrømning 2,00 kr./m³ (uændret). Prislisten indeholder ingen afkølings-/motivationstarif og"
      }
    ]
  },
  {
    "id": "hobro-varmevaerk",
    "name": "Hobro Varmeværk",
    "city": "Hobro",
    "portalUrl": "https://eforsyning.dk/hobrovarme/",
    "status": "pending_test",
    "confirmed": false,
    "login": null,
    "eforsyning": {
      "supplierId": "2A5E4ADD-D579-4B7C-85E2-116B459D70C0"
    },
    "tariffs": [
      {
        "validFrom": "2026-09-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.79144,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationPctPerK": 1.5,
        "bonusTemp": null,
        "penaltyTemp": 40.0,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 500.0,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Tarifblad pr. 2026-09-01 (Hobro Varmeværk, gammelt område, inkl. moms): Variabel forbrugsafgift 791,44 kr./MWh (0,79144 kr./kWh). Fast bidrag afhænger af BBR-interval; abonnement: 500,00 kr./år inkl. moms. Motivationstarif (kun tillæg): +1,5 %/°C ved returtemperatur over 40 °C."
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-01-31",
        "priceDkkPerKwh": 0.79143,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 500.0,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Hobro Varmeværk har offentliggjort to tarifblade for 'Gammelt område' (det oprindelige Hobro-byområde, rummeterbaseret fast bidrag): forbrugsbidrag 791,43 kr./MWh (0,79143 kr./kWh) for 1/1-31/12 2027 og 870,57 kr./MWh (0,87057 kr./kWh) fra 1/2-31/12 2027 - en stigning på 10,0 % pr. 1. februar 2027. Begge PDF'er ligger på hobrovarme.dk/oekonomi/priser; nyhed 30.11.2026 'Nye tariffer pr. 1/1-2027'. "
      },
      {
        "validFrom": "2027-02-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.87057,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "bonusTemp": null,
        "penaltyTemp": null,
        "neutralCurve": null,
        "fixedFeeDkkPerYear": 500.0,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Hobro Varmeværk har offentliggjort to tarifblade for 'Gammelt område' (det oprindelige Hobro-byområde, rummeterbaseret fast bidrag): forbrugsbidrag 791,43 kr./MWh (0,79143 kr./kWh) for 1/1-31/12 2027 og 870,57 kr./MWh (0,87057 kr./kWh) fra 1/2-31/12 2027 - en stigning på 10,0 % pr. 1. februar 2027. Begge PDF'er ligger på hobrovarme.dk/oekonomi/priser; nyhed 30.11.2026 'Nye tariffer pr. 1/1-2027'. "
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
    "id": "fd-hvidovre",
    "name": "FD Hvidovre",
    "city": "Hvidovre",
    "portalUrl": "https://eforsyning.dk/fdhvidovre/",
    "status": "pending_test",
    "confirmed": false,
    "login": null,
    "eforsyning": {
      "supplierId": "8EF73196-0845-4860-8A1F-25BC34DD5BF2"
    },
    "tariffs": [
      {
        "validFrom": "2026-01-01",
        "validTo": "2026-12-31",
        "priceDkkPerKwh": 0.47787,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationBonusPctPerK": 0.5,
        "motivationPenaltyPctPerK": 1.0,
        "motivationBonusMaxPct": 10.0,
        "motivationPenaltyMaxPct": 10.0,
        "bonusTemp": 35.0,
        "penaltyTemp": 45.0,
        "neutralCurve": [
          [
            30,
            0
          ],
          [
            130,
            100
          ]
        ],
        "ignoreMeasuredExpected": true,
        "fixedFeeDkkPerYear": 750.0,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Takstblad 2026 (FD Hvidovre), inkl. moms: variabel afgift 0,47787 kr./kWh, målerafgift 750 kr./år (0-42 MWh). Fast bidrag 566,91 kr. pr. MWh normalårsforbrug er ikke i modellen. Motivation: afkøling 25-35 °C neutral, 1/2 % gevinst pr. °C over, 1 % afgift pr. °C under, hver højst 10 %. Kilde: takstblad-2026_FDH.pdf (hvidovrefjernvarme.dk)"
      },
      {
        "validFrom": "2027-01-01",
        "validTo": "2027-12-31",
        "priceDkkPerKwh": 0.53502,
        "priceDkkPerM3": null,
        "motivationDkkPerKwhPerK": null,
        "motivationBonusPctPerK": 0.5,
        "motivationPenaltyPctPerK": 1.0,
        "motivationBonusMaxPct": null,
        "motivationPenaltyMaxPct": null,
        "bonusTemp": 35.0,
        "penaltyTemp": 45.0,
        "neutralCurve": [
          [
            30,
            0
          ],
          [
            130,
            100
          ]
        ],
        "ignoreMeasuredExpected": true,
        "fixedFeeDkkPerYear": 750.0,
        "fixedFeeDkkPerM2Year": null,
        "sourceNote": "Takstblad 2027 (FD Hvidovre), inkl. moms: variabel afgift 0,53502 kr./kWh, målerafgift 750 kr./år (0-42 MWh). Fast bidrag 509,74 kr. pr. MWh normalårsforbrug er ikke i modellen. Motivation: afkøling 25-35 °C neutral, 1/2 % gevinst pr. °C over, 1 % afgift pr. °C under, intet loft nævnt; værket skal bekræfte det. Kilde: Takstblad-FD-Hvidovre-2027-.pdf (hvidovrefjernvarme.dk)"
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
