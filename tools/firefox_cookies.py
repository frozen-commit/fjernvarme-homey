"""Extract KMD cookies from a Firefox profile (cookies.sqlite, plaintext values).

Firefox keeps the cookie DB locked while running, so with a running browser the
DB must be taken from a VSS shadow copy (see tools/vss-new.ps1) or from a copy
made with the browser closed.

Usage:
    python firefox_cookies.py --out cookies.json [--db <path to cookies.sqlite>] [--domains kmd.dk]
"""

from __future__ import annotations

import argparse
import datetime
import glob
import json
import os
import shutil
import sqlite3
import sys
import tempfile

PROFILE_GLOB = os.path.join(os.environ.get("APPDATA", ""), "Mozilla", "Firefox", "Profiles", "*", "cookies.sqlite")


def pick_db(explicit: str | None) -> str:
    if explicit:
        return explicit
    candidates = glob.glob(PROFILE_GLOB)
    if not candidates:
        raise FileNotFoundError("Fandt ingen Firefox-profil med cookies.sqlite")
    return max(candidates, key=os.path.getmtime)


def snapshot(db_path: str) -> str:
    tmp_db = os.path.join(tempfile.mkdtemp(prefix="ffcookies-"), "cookies.sqlite")
    try:
        shutil.copy2(db_path, tmp_db)
    except OSError:
        with open(db_path, "rb") as src, open(tmp_db, "wb") as dst:
            shutil.copyfileobj(src, dst)
    for ext in ("-wal", "-shm"):
        src = db_path + ext
        if os.path.exists(src):
            try:
                with open(src, "rb") as s, open(tmp_db + ext, "wb") as d:
                    shutil.copyfileobj(s, d)
            except OSError:
                pass
    return tmp_db


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--db")
    ap.add_argument("--domains", default="kmd.dk")
    args = ap.parse_args()

    db_path = pick_db(args.db)
    tmp_db = snapshot(db_path)
    try:
        con = sqlite3.connect(tmp_db)
        rows = con.execute("SELECT host, name, value, path, expiry, isSecure, isHttpOnly FROM moz_cookies").fetchall()
        con.close()
    finally:
        shutil.rmtree(os.path.dirname(tmp_db), ignore_errors=True)

    wanted = [d.strip().lower() for d in args.domains.split(",") if d.strip()]
    out: dict[str, dict[str, str]] = {}
    meta: dict[str, dict[str, dict]] = {}
    for host, name, value, path, expiry, secure, http_only in rows:
        h = (host or "").lower()
        if not any(h == d or h.endswith("." + d) or h.endswith(d) for d in wanted):
            continue
        if not value:
            continue
        out.setdefault(h, {})[name] = value
        meta.setdefault(h, {})[name] = {
            "path": path,
            "expires": expiry * 1000 if expiry else None,
            "secure": bool(secure),
            "httpOnly": bool(http_only),
        }

    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    with open(args.out, "w", encoding="utf-8") as fh:
        json.dump(out, fh)
    try:
        os.chmod(args.out, 0o600)
    except OSError:
        pass

    for host, names in sorted(out.items()):
        print(f"{host}: {len(names)} cookies")
        for name, m in sorted(meta[host].items()):
            exp = m["expires"]
            if not exp:
                exp_txt = "session"
            else:
                try:
                    exp_txt = datetime.datetime.fromtimestamp(exp / 1000).strftime("%Y-%m-%d %H:%M")
                except (OSError, OverflowError, ValueError):
                    exp_txt = str(exp)
            print(f"   {name:45} len={len(out[host][name]):5} expires={exp_txt}")
    if not out:
        print("Ingen KMD-cookies fundet i Firefox-profilen.")
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
