'use strict';

/**
 * KMD-baserede danske fjernvarmeværker med forudberegnede login-parametre.
 *
 * Listen er genereret fra DKAnord/fjernvarme-dk-ha (MIT) utilities.json
 * (opdateret 2026-11-27) og login-parametrene er fundet med lib/discovery.js mod
 * værkernes egne portaler. `login: null` betyder at discovery ikke kunne
 * finde parametre; appen prøver igen ved login og ellers manuel plant/utility.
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
    }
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
    }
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
    }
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
    }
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
    }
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
    }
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
    }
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
    }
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
    }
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
    }
  },
  {
    "id": "frederiksberg-forsyning",
    "name": "Frederiksberg Forsyning",
    "city": "Frederiksberg",
    "portalUrl": "https://www.frb-forsyning.dk/selvbetjening/",
    "status": "pending_test",
    "confirmed": false,
    "login": null
  },
  {
    "id": "silkeborg-forsyning",
    "name": "Silkeborg Forsyning",
    "city": "Silkeborg",
    "portalUrl": "https://www.silkeborgforsyning.dk/selvbetjening/",
    "status": "confirmed",
    "confirmed": true,
    "login": null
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
    }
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
    }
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
    }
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
    }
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
    }
  }
];

function byId(id) {
  return UTILITIES.find((u) => u.id === id) || null;
}

module.exports = { UTILITIES, byId };
