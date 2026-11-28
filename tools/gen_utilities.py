"""Regenerate lib/utilities.js from the HA integration's utilities.json (all KMD entries),
resolving login parameters with lib/discovery.js where possible."""

import json
import os
import subprocess
import sys

HA = r"C:\Users\administrator\work\fjernvarme-dk-ha\custom_components\kmd_easy_energy\utilities.json"
OUT = "lib/utilities.js"

raw = json.load(open(HA, encoding="utf-8"))
kmd = [u for u in raw["utilities"] if u.get("backend") == "kmd"]

node_script = """
const { discoverKmdConfig } = require('./lib/discovery');
(async () => {
  const input = JSON.parse(process.argv[1]);
  const out = [];
  for (const u of input) {
    let login = null;
    try {
      if (u.portalUrl) {
        const cfg = await discoverKmdConfig(u.portalUrl, {});
        login = {
          clientId: cfg.clientId,
          redirectUri: cfg.redirectUri,
          postLogoutUri: cfg.postLogoutUri || cfg.redirectUri,
          loginType: cfg.loginType,
          utilityCode: cfg.utilityCode || null,
        };
      }
    } catch (e) {
      login = null;
    }
    out.push({ id: u.id, name: u.name, city: u.city || '', portalUrl: u.portalUrl || '', status: u.status || '', confirmed: u.status === 'confirmed', login });
  }
  process.stdout.write(JSON.stringify(out));
})();
"""

payload = json.dumps([
    {"id": u["id"], "name": u["name"], "city": u.get("city") or "", "portalUrl": u.get("portal_url") or "",
     "status": u.get("status") or ""}
    for u in kmd
])

proc = subprocess.run(
    ["node", "-e", node_script, payload],
    capture_output=True, text=True, encoding="utf-8", cwd=os.getcwd(),
)
if proc.returncode != 0:
    print(proc.stderr[:2000])
    sys.exit(1)

rows = json.loads(proc.stdout)

header = """'use strict';

/**
 * KMD-baserede danske fjernvarmeværker med forudberegnede login-parametre.
 *
 * Listen er genereret fra DKAnord/fjernvarme-dk-ha (MIT) utilities.json
 * (opdateret %s) og login-parametrene er fundet med lib/discovery.js mod
 * værkernes egne portaler. `login: null` betyder at discovery ikke kunne
 * finde parametre; appen prøver igen ved login og ellers manuel plant/utility.
 */

const UTILITIES = %s;

function byId(id) {
  return UTILITIES.find((u) => u.id === id) || null;
}

module.exports = { UTILITIES, byId };
""" % (raw.get("last_updated", ""), json.dumps(rows, ensure_ascii=False, indent=2))

open(OUT, "w", encoding="utf-8").write(header)
print(f"{len(rows)} KMD-værker, {sum(1 for r in rows if r['login'])} med login")
for r in rows:
    code = (r["login"] or {}).get("utilityCode") or "-"
    kind = (r["login"] or {}).get("loginType") or "-"
    print(f"  {r['name'][:34]:36} {kind:7} {code:8} {r['status']}")
