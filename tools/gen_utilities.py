#!/usr/bin/env python3
"""Regenerate lib/utilities.js from DKAnord/fjernvarme-dk-ha's utilities.json.

The utility list, the login parameters and the tariffs in lib/utilities.js come
from the Home Assistant integration DKAnord/fjernvarme-dk-ha (MIT). That
repository publishes new tariffs and new confirmed utilities continuously, so
this script merges its catalogue into our file instead of editing numbers by
hand.

What it keeps from our own file: every login object (client id, redirect uri,
utility code) and every neutralCurve that upstream does not publish.

The tariff periods follow the rules in README.md: validFrom and validTo are both
included, a period ends the day before the next one starts, the last period ends
31 December of its own tariff year, and nothing overlaps.

Usage:
    python tools/gen_utilities.py --upstream <path/to/utilities.json>

The upstream file is not committed: clone DKAnord/fjernvarme-dk-ha and point
--upstream at custom_components/kmd_easy_energy/utilities.json.
"""

import argparse
import datetime as dt
import io
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
TARGET = os.path.join(ROOT, "lib", "utilities.js")
LOCAL = os.path.join(HERE, "local_tariffs.json")

# Min Forsyning 2 uses one shared OIDC client for every utility, selected by
# the utility code (plant + utility, 4 + 3 digits).
MF2 = {
    "clientId": "1DA5CFAF-F67F-4DA1-A1A6-513A7768F994",
    "redirectUri": "https://minforsyning-2.kmd.dk/login",
    "postLogoutUri": "https://minforsyning-2.kmd.dk/login",
    "loginType": "mf",
}

# Utilities that were not in our list when it was first built. Upstream carries
# their login type and utility code; the plugin client and redirect come from
# the utility's own plugin bundle (documented in upstream's utilities.json).
LOGIN_OVERRIDES = {
    "silkeborg-forsyning": dict(MF2, utilityCode="0179001"),
    "glostrup-forsyning": dict(MF2, utilityCode="0364005"),
    "ringsted-forsyning": dict(MF2, utilityCode="0612000"),
    "fors-roskilde": {
        "clientId": "640E33BC-0DA6-4507-9659-85759E83613D",
        "redirectUri": "https://fors.dk/login/min-side/",
        "postLogoutUri": "https://fors.dk/login/",
        "loginType": "plugin",
        "utilityCode": "0626000",
    },
}

# Utilities outside the KMD backends that we still show in the picker because
# they were in the original list. They stay unsupported until their backend
# exists (upstream: webtools).
OTHER_BACKENDS = {"frederiksberg-forsyning"}

# E|Forsyning utilities to include: None = every E|Forsyning utility in upstream's
# list. Upstream marks each one as confirmed or pending_test (not seen live yet);
# the picker shows the unconfirmed ones as "not tested yet".
EFORSYNING = None

HEADER = """'use strict';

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
"""


def read_ours():
    text = io.open(TARGET, encoding="utf-8").read()
    body = text.split("const UTILITIES = ", 1)[1].rsplit(";\n\nfunction byId", 1)[0]
    return {u["id"]: u for u in json.loads(body)}


def old_curve(row, start):
    """A neutralCurve we keep because upstream does not publish it, for the same period only."""
    if not row:
        return None
    for t in (row.get("tariffs") or []):
        if t.get("validFrom") == start and t.get("neutralCurve"):
            return t["neutralCurve"]
    return None


def periods(tariffs):
    """(validFrom, validTo, tariff), oldest first, with both ends included."""
    dated = sorted(
        ((t.get("effective_from") or f"{t.get('year')}-01-01", t) for t in tariffs if t.get("year")),
        key=lambda pair: pair[0],
    )
    out = []
    for i, (start, t) in enumerate(dated):
        # A period runs until the day before the next one starts; the last one
        # ends with its own tariff year. A gap between two tariffs is filled by
        # the earlier price, because the utility has not changed it yet.
        if i + 1 < len(dated):
            end = (dt.date.fromisoformat(dated[i + 1][0]) - dt.timedelta(days=1)).isoformat()
        else:
            end = f"{t['year']}-12-31"
        # A tariff the utility published with an end date, e.g. a heating year
        # that ends on 31 May. Without it the period would run to the year end.
        explicit = t.get("effective_to")
        if explicit:
            if explicit < start:
                raise SystemExit(f"effective_to {explicit} ends before effective_from {start}")
            end = explicit
        out.append((start, end, t))
    return out


def sides(t, unit):
    """The rate for the bonus and for the fee. Upstream gives a side its own rate only
    when it differs from the shared one, so the shared rate fills the gap."""
    shared = t.get(f"motivation_{unit}")
    own = [t.get(f"motivation_{side}_{unit}") for side in ("bonus", "penalty")]
    return [shared if rate is None else rate for rate in own]


def incentive(t):
    """The incentive fields of a tariff. One rate for bonus and fee keeps the original
    fields; only a tariff with two different ones gets a field for each side."""
    out = {"motivationDkkPerKwhPerK": t.get("motivation_dkk_per_kwh_per_k")}
    bonus, fee = sides(t, "dkk_per_kwh_per_k")
    if bonus != fee:
        out["motivationDkkPerKwhPerK"] = None
        out["motivationBonusDkkPerKwhPerK"] = bonus or 0
        out["motivationPenaltyDkkPerKwhPerK"] = fee or 0
        return out
    bonus, fee = sides(t, "pct_per_k")
    shared_max = t.get("motivation_max_pct")
    max_bonus = t.get("motivation_bonus_max_pct", shared_max)
    max_fee = t.get("motivation_penalty_max_pct", shared_max)
    if bonus != fee or max_bonus != max_fee:
        out["motivationBonusPctPerK"] = bonus or 0
        out["motivationPenaltyPctPerK"] = fee or 0
        # null = the tariff states no maximum for that side
        out["motivationBonusMaxPct"] = max_bonus
        out["motivationPenaltyMaxPct"] = max_fee
    elif bonus:
        out["motivationPctPerK"] = bonus
        if max_bonus:
            out["motivationMaxPct"] = max_bonus
    return out


def tariff_block(valid_from, valid_to, t, curve):
    bonus = t.get("bonus_temp")
    return {
        "validFrom": valid_from,
        "validTo": valid_to,
        "priceDkkPerKwh": t.get("price_dkk_per_kwh"),
        "priceDkkPerM3": t.get("price_dkk_per_m3"),
        **incentive(t),
        "bonusTemp": bonus if bonus else None,  # 0 and null both mean: no bonus
        "penaltyTemp": t.get("penalty_temp"),
        "neutralCurve": t.get("expected_return_by_forward_temp") or curve or None,
        # The band is a cooling (flow minus return), so the curve decides, not the
        # expected return temperature that E|Forsyning sends.
        **({"ignoreMeasuredExpected": True} if t.get("ignore_measured_expected") else {}),
        "fixedFeeDkkPerYear": t.get("fixed_fee_dkk_per_year"),
        "fixedFeeDkkPerM2Year": t.get("fixed_fee_dkk_per_m2_year"),
        "sourceNote": (t.get("source_note") or "")[:400] or None,
    }


def check(rows):
    ids = [row["id"] for row in rows]
    for uid in ids:
        if ids.count(uid) > 1:
            raise SystemExit(f"{uid}: listed twice; remove it from extra_utilities when upstream has it")
    for row in rows:
        prev = None
        for t in row["tariffs"]:
            if not t["validFrom"] or not t["validTo"]:
                raise SystemExit(f'{row["id"]}: a tariff is missing validFrom or validTo')
            if t["validTo"] < t["validFrom"]:
                raise SystemExit(f'{row["id"]}: {t["validFrom"]}..{t["validTo"]} ends before it starts')
            if prev and t["validFrom"] <= prev["validTo"]:
                raise SystemExit(f'{row["id"]}: {prev["validFrom"]}..{prev["validTo"]} overlaps {t["validFrom"]}')
            if t["neutralCurve"] and (not isinstance(t["neutralCurve"], list) or len(t["neutralCurve"]) < 2):
                raise SystemExit(f'{row["id"]}: neutralCurve needs at least two points')
            prev = t


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--upstream", required=True, help="path to DKAnord utilities.json")
    args = ap.parse_args()

    ours = read_ours()
    upstream = json.load(io.open(args.upstream, encoding="utf-8"))
    local = json.load(io.open(LOCAL, encoding="utf-8")) if os.path.exists(LOCAL) else {}
    extra_tariffs = local.get("extra_tariffs") or {}
    rows, notes = [], []

    def add(uid, name, city, portal, status, login, tariffs, row_status=None, eforsyning=None):
        old = ours.get(uid)
        block = [tariff_block(a, b, t, old_curve(old, a)) for a, b, t in periods(tariffs)]
        rows.append({
            "id": uid,
            "name": name,
            "city": city,
            "portalUrl": portal,
            "status": row_status or ("confirmed" if (login or eforsyning) and status == "confirmed" else "pending_test"),
            "confirmed": bool((login or eforsyning) and status == "confirmed"),
            "login": login,
            **({"eforsyning": eforsyning} if eforsyning else {}),
            "tariffs": block,
        })

    for u in upstream["utilities"]:
        if u.get("backend") != "kmd":
            continue
        old = ours.get(u["id"], {})
        login = old.get("login") or LOGIN_OVERRIDES.get(u["id"])
        code = u.get("kmd_utility_code")
        if login and code and login.get("utilityCode") != code:
            notes.append(f'{u["id"]}: upstream utility code {code} differs from ours {login.get("utilityCode")}')
        if login is None:
            notes.append(f'{u["id"]}: no login parameters')
        tariffs = list(u.get("tariffs") or []) + list(extra_tariffs.get(u["id"]) or [])
        if extra_tariffs.get(u["id"]):
            notes.append(f'{u["id"]}: {len(extra_tariffs[u["id"]])} tariff(s) added from tools/local_tariffs.json')
        add(u["id"], u["name"], u["city"], u["portal_url"], u.get("status"), login, tariffs)

    for u in upstream["utilities"]:
        if u.get("backend") != "eforsyning":
            continue
        if EFORSYNING is not None and u["id"] not in EFORSYNING:
            continue
        extra = list(extra_tariffs.get(u["id"]) or [])
        if extra:
            notes.append(f'{u["id"]}: {len(extra)} tariff(s) added from tools/local_tariffs.json')
        add(u["id"], u["name"], u["city"], u["portal_url"], u.get("status"), None,
            list(u.get("tariffs") or []) + extra,
            eforsyning={"supplierId": u["eforsyning_supplier_id"]})

    for e in local.get("extra_utilities") or []:
        if e.get("eforsyning"):
            notes.append(f'{e["id"]}: added from tools/local_tariffs.json (E|Forsyning)')
            add(e["id"], e["name"], e["city"], e["portalUrl"], e.get("status", "pending_test"), None,
                e.get("tariffs") or [], eforsyning={"supplierId": e["eforsyning"]["supplierId"]})
            continue
        base = ours.get(e["loginFrom"]) or {}
        login = base.get("login") or LOGIN_OVERRIDES.get(e["loginFrom"])
        notes.append(f'{e["id"]}: added from tools/local_tariffs.json (login from {e["loginFrom"]})')
        add(e["id"], e["name"], e["city"], e["portalUrl"], "confirmed", login, e.get("tariffs") or [],
            row_status="confirmed")

    for uid in sorted(OTHER_BACKENDS):
        old = ours.get(uid)
        if not old:
            continue
        u = next((x for x in upstream["utilities"] if x["id"] == uid), None)
        tariffs = (u.get("tariffs") or []) if u else []
        add(uid, old.get("name"), old.get("city"), old.get("portalUrl"), "pending_test", None, tariffs,
            row_status="pending_test")

    check(rows)
    body = json.dumps(rows, ensure_ascii=False, indent=2)
    text = (
        f"{HEADER}\nconst UTILITIES = {body};\n\nfunction byId(id) {{\n"
        "  return UTILITIES.find((u) => u.id === id) || null;\n}\n\n"
        "module.exports = { UTILITIES, byId };\n"
    )
    io.open(TARGET, "w", encoding="utf-8", newline="\n").write(text)

    print(f"{len(rows)} utilities")
    for r in rows:
        first = r["tariffs"][0] if r["tariffs"] else {}
        print(f'  {r["id"]:24} {r["status"]:12} login={bool(r["login"])} '
              f'tariffs={len(r["tariffs"])} first={first.get("validFrom")}..{first.get("validTo")} '
              f'price={first.get("priceDkkPerKwh")}')
    for n in notes:
        print("  note:", n)


if __name__ == "__main__":
    main()
