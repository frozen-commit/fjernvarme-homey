"""Add missing tariffs from the HA list to lib/utilities.js (without re-running discovery).

All published years are read. A period that is already in lib/utilities.js is left
alone, because the history is priced with it.
"""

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
    tariff_by_id[u["id"]] = [
        {
            "validFrom": t.get("effective_from") or f"{t['year']}-01-01",
            "validTo": f"{t['year']}-12-31",
            "priceDkkPerKwh": t.get("price_dkk_per_kwh"),
            "priceDkkPerM3": t.get("price_dkk_per_m3"),
            "motivationDkkPerKwhPerK": t.get("motivation_dkk_per_kwh_per_k"),
            "bonusTemp": t.get("bonus_temp"),
            "penaltyTemp": t.get("penalty_temp"),
            "fixedFeeDkkPerYear": t.get("fixed_fee_dkk_per_year"),
            "fixedFeeDkkPerM2Year": t.get("fixed_fee_dkk_per_m2_year"),
            "sourceNote": (t.get("source_note") or "")[:400] or None,
        }
        for t in tariffs
        if t.get("year")
    ]

source = io.open("lib/utilities.js", encoding="utf-8").read()
head, rest = source.split("const UTILITIES = ", 1)
body, tail = rest.rsplit(";\n\nfunction byId", 1)
rows = json.loads(body)

added = 0
for row in rows:
    known = row.setdefault("tariffs", [])
    for tariff in tariff_by_id.get(row["id"], []):
        overlaps = [k for k in known if k["validFrom"] <= tariff["validTo"] and tariff["validFrom"] <= k["validTo"]]
        if not overlaps:
            known.append(tariff)
            added += 1
    known.sort(key=lambda t: t["validFrom"])

header = head + "const UTILITIES = " + json.dumps(rows, ensure_ascii=False, indent=2) + ";\n\nfunction byId" + tail

io.open("lib/utilities.js", "w", encoding="utf-8").write(header)
print(f"{len(rows)} værker, {added} nye takster")
for r in rows:
    periods = ", ".join(f"{t['validFrom']}..{t['validTo']} {t['priceDkkPerKwh']}" for t in r["tariffs"])
    print(f"  {r['name'][:30]:32} {periods or '-'}")
