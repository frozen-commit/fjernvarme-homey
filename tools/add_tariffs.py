"""Add per-utility 2026 tariffs to lib/utilities.js (without re-running discovery)."""

import io
import json

ha = json.load(io.open(
    r"C:\Users\administrator\work\fjernvarme-dk-ha\custom_components\kmd_easy_energy\utilities.json",
    encoding="utf-8"))
tariff_by_id = {}
for u in ha["utilities"]:
    if u.get("backend") != "kmd":
        continue
    tariffs = [t for t in (u.get("tariffs") or []) if isinstance(t, dict)]
    if not tariffs:
        continue
    latest = max(tariffs, key=lambda t: (t.get("year") or 0, t.get("effective_from") or ""))
    tariff_by_id[u["id"]] = {
        "year": latest.get("year"),
        "priceDkkPerKwh": latest.get("price_dkk_per_kwh"),
        "priceDkkPerM3": latest.get("price_dkk_per_m3"),
        "motivationDkkPerKwhPerK": latest.get("motivation_dkk_per_kwh_per_k"),
        "bonusTemp": latest.get("bonus_temp"),
        "penaltyTemp": latest.get("penalty_temp"),
        "fixedFeeDkkPerYear": latest.get("fixed_fee_dkk_per_year"),
        "fixedFeeDkkPerM2Year": latest.get("fixed_fee_dkk_per_m2_year"),
        "sourceNote": (latest.get("source_note") or "")[:400] or None,
    }

# read current rows from the module
rows = json.loads(
    io.open("lib/utilities.js", encoding="utf-8").read().split("const UTILITIES = ", 1)[1].rsplit(";\n\nfunction byId", 1)[0]
)

added = 0
for row in rows:
    tariff = tariff_by_id.get(row["id"])
    if tariff:
        row["tariff"] = tariff
        added += 1

header = """'use strict';

/**
 * KMD-baserede danske fjernvarmeværker med forudberegnede login-parametre og
 * 2026-takster.
 *
 * Kilder:
 *  - listen og taksterne: DKAnord/fjernvarme-dk-ha (MIT), utilities.json
 *  - login: discovery mod værkernes portaler
 *
 * `login: null` betyder at discovery ikke kunne finde parametre; appen proever
 * igen ved login. `tariff: null` betyder at værket ikke har en offentlig takst.
 */

const UTILITIES = %s;

function byId(id) {
  return UTILITIES.find((u) => u.id === id) || null;
}

module.exports = { UTILITIES, byId };
""" % json.dumps(rows, ensure_ascii=False, indent=2)

io.open("lib/utilities.js", "w", encoding="utf-8").write(header)
print(f"{len(rows)} værker, {added} med takst")
for r in rows:
    t = r.get("tariff") or {}
    print(f"  {r['name'][:30]:32} {t.get('year') or '-':6} {t.get('priceDkkPerKwh') or '-':>7} kr/kWh  band {t.get('bonusTemp')}-{t.get('penaltyTemp')}")
