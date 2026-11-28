"""Add price/cost/motivation economy block (tariff-driven) and new capabilities."""

import io
import json

# ---------------------------------------------------------------- sync.js
p = "lib/sync.js"
s = io.open(p, encoding="utf-8").read()

anchor = "  const recent = daily"
economy = '''  // --- Economy from the utility's 2026 tariff --------------------------------
  const { byId } = require('./lib/utilities');
  const util = byId(config.utilityId);
  const tariff = (util && util.tariff) || null;
  const pricePerKwh = Number(config.priceDkkPerKwh) > 0
    ? Number(config.priceDkkPerKwh)
    : tariff && tariff.priceDkkPerKwh != null
      ? Number(tariff.priceDkkPerKwh)
      : null;

  // Neutral return-temperature band from the tariff; a missing band means the
  // utility does not publish a cooling incentive.
  let expectedReturnTemp = null;
  if (tariff && tariff.bonusTemp != null && tariff.penaltyTemp != null) {
    const center = (Number(tariff.bonusTemp) + Number(tariff.penaltyTemp)) / 2;
    if (Number.isFinite(center) && center > 0) expectedReturnTemp = Math.round(center * 10) / 10;
  }
  temps.expectedReturnTemp = expectedReturnTemp;

  const round = (v, d) => (v == null || !Number.isFinite(v) ? null : Math.round(v * 10 ** d) / 10 ** d);
  const motivationPerK = tariff && tariff.motivationDkkPerKwhPerK ? Number(tariff.motivationDkkPerKwhPerK) : 0;
  const motivation =
    expectedReturnTemp != null && temps.returnTemp != null && motivationPerK
      ? round((expectedReturnTemp - temps.returnTemp) * motivationPerK, 4)
      : null;

  const economy = {
    tariffYear: tariff ? tariff.year : null,
    priceDkkPerKwh: pricePerKwh,
    motivationDkkPerKwh: motivation,
    costDay: pricePerKwh != null && kwhLastDay != null ? round(kwhLastDay * pricePerKwh, 2) : null,
    costMonth: pricePerKwh != null ? round(kwhMonth * pricePerKwh, 2) : null,
    costYear: pricePerKwh != null ? round(kwhYearBest * pricePerKwh, 2) : null,
  };

'''
assert anchor in s
s = s.replace(anchor, economy + anchor, 1)
s = s.replace("    balance: balance &&", "    economy,\n    balance: balance &&", 1)
io.open(p, "w", encoding="utf-8").write(s)

# ------------------------------------------------------------ app.json
m = json.load(io.open("app.json", encoding="utf-8"))
if "fjernvarme_price" not in m["capabilities"]:
    m["capabilities"].update({
        "fjernvarme_price": {
            "type": "number",
            "title": "Heat price (DKK/kWh)",
            "units": "DKK",
            "decimals": 4,
            "min": 0,
            "getable": True,
            "setable": False,
            "uiComponent": "sensor",
            "insights": False,
        },
        "fjernvarme_cost_day": {
            "type": "number",
            "title": "Cost latest day",
            "units": "DKK",
            "decimals": 2,
            "min": 0,
            "getable": True,
            "setable": False,
            "uiComponent": "sensor",
            "insights": True,
            "chartType": "line",
        },
        "fjernvarme_cost_month": {
            "type": "number",
            "title": "Cost month to date",
            "units": "DKK",
            "decimals": 2,
            "min": 0,
            "getable": True,
            "setable": False,
            "uiComponent": "sensor",
            "insights": True,
            "chartType": "line",
        },
        "fjernvarme_motivation": {
            "type": "number",
            "title": "Cooling bonus/penalty (DKK/kWh)",
            "units": "DKK",
            "decimals": 4,
            "getable": True,
            "setable": False,
            "uiComponent": "sensor",
            "insights": False,
        },
    })
drv = next(d for d in m["drivers"] if d["id"] == "fjernvarme")
for cap in ("fjernvarme_price", "fjernvarme_cost_day", "fjernvarme_cost_month", "fjernvarme_motivation"):
    if cap not in drv["capabilities"]:
        drv["capabilities"].append(cap)
m["version"] = "0.4.0"
json.dump(m, io.open("app.json", "w", encoding="utf-8"), indent=2, ensure_ascii=False)

pkg = json.load(io.open("package.json", encoding="utf-8"))
pkg["version"] = "0.4.0"
json.dump(pkg, io.open("package.json", "w", encoding="utf-8"), indent=2, ensure_ascii=False)

# ------------------------------------------------------------ device.js
p = "drivers/fjernvarme/device.js"
s = io.open(p, encoding="utf-8").read()
old = "    await set('fjernvarme_balance',"
new = """    const econ = snapshot.economy || {};
    await set('fjernvarme_price', round(econ.priceDkkPerKwh, 4));
    await set('fjernvarme_cost_day', round(econ.costDay, 2));
    await set('fjernvarme_cost_month', round(econ.costMonth, 2));
    await set('fjernvarme_motivation', econ.motivationDkkPerKwh == null ? null : econ.motivationDkkPerKwh);
    await set('fjernvarme_balance',"""
assert old in s
s = s.replace(old, new, 1)
io.open(p, "w", encoding="utf-8").write(s)

print("sync.js, app.json, device.js opdateret (v0.4.0)")
print("driver capabilities:", len(drv["capabilities"]))
