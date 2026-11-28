"""Fix leftover Danish/English labels for oere."""

import io

p = "settings/index.html"
s = io.open(p, encoding="utf-8").read()

# 1) motivation label must say oere per degree in both languages
pairs = [
    ("'price.motivation': 'Motivation (%/\u00b0C)'", "'price.motivation': 'Motivation (\u00f8re/\u00b0C)'"),
    ("'price.motivation': 'Incentive (%/\u00b0C)'", "'price.motivation': 'Incentive (oere/\u00b0C)'"),
]
for old, new in pairs:
    if old in s:
        s = s.replace(old, new, 1)
    else:
        print("advarsel, fandt ikke:", old)

# 2) unit word per language instead of a hardcoded oe-re
anchor = "          'price.rebate': 'rabat {value} \u00f8re',"
assert anchor in s
s = s.replace(anchor, "          'unit.oere': '\u00f8re',\n" + anchor, 1)

anchor = "          'price.rebate': 'discount {value} oere',"
assert anchor in s
s = s.replace(anchor, "          'unit.oere': 'oere',\n" + anchor, 1)

old = """            const eff = fmtNum(econ.effectivePriceDkkPerKwh * 100, 1) + ' \u00f8re/kWh';"""
new = """            const eff = fmtNum(econ.effectivePriceDkkPerKwh * 100, 1) + ' ' + t('unit.oere') + '/kWh';"""
assert old in s
s = s.replace(old, new, 1)

io.open(p, "w", encoding="utf-8").write(s)
print("settings: enhedsord og motivation-label rettet")
