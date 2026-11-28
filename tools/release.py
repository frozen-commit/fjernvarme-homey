"""Bump version, rebuild the distributable zip, and refresh docs."""

import io
import json
import os
import zipfile

import sys

VERSION = sys.argv[1] if len(sys.argv) > 1 else "0.3.0"

for path in ("app.json", "package.json"):
    with open(path, encoding="utf-8") as fh:
        data = json.load(fh)
    data["version"] = VERSION
    with open(path, "w", encoding="utf-8") as fh:
        json.dump(data, fh, indent=2, ensure_ascii=False)

note = """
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
"""

for doc in ("README-DRIFT.md", "INSTALL-AT-HOME.md"):
    if not os.path.exists(doc):
        continue
    text = io.open(doc, encoding="utf-8").read()
    if "Værksvælger" not in text:
        io.open(doc, "a", encoding="utf-8").write(note)

out = r"C:\Users\administrator\work\fjernvarme-homey.zip"
if os.path.exists(out):
    os.remove(out)
count = 0
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    for root, dirs, files in os.walk("."):
        dirs[:] = [d for d in dirs if d not in {".git", ".homeybuild", "node_modules"}]
        for name in files:
            if name.endswith(".tgz"):
                continue
            full = os.path.join(root, name)
            z.write(full, os.path.relpath(full, "."))
            count += 1

print(f"version {VERSION}, zip {count} filer, {os.path.getsize(out)} bytes")
