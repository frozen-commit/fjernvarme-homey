"""Extract KMD cookies from a Chromium profile (Edge/Chrome) on Windows.

Values are decrypted with the browser's own DPAPI-protected AES key, so this
must run as the same Windows user that owns the browser profile.

Usage:
    python edge_cookies.py --browser edge --out cookies.json [--domains kmd.dk]

Prints only cookie NAMES and counts; values go to the output file only.
"""

from __future__ import annotations

import argparse
import base64
import ctypes
import json
import os
import shutil
import sqlite3
import sys
import tempfile
from ctypes import wintypes

from Crypto.Cipher import AES

PROFILE_ROOTS = {
    "edge": os.path.join(os.environ["LOCALAPPDATA"], "Microsoft", "Edge", "User Data"),
    "chrome": os.path.join(os.environ["LOCALAPPDATA"], "Google", "Chrome", "User Data"),
}


class DATA_BLOB(ctypes.Structure):
    _fields_ = [("cbData", wintypes.DWORD), ("pbData", ctypes.POINTER(ctypes.c_char))]


def dpapi_unprotect(data: bytes, entropy: bytes | None = None) -> bytes:
    blob_in = DATA_BLOB(len(data), ctypes.cast(ctypes.create_string_buffer(data), ctypes.POINTER(ctypes.c_char)))
    blob_entropy = None
    if entropy:
        blob_entropy = DATA_BLOB(
            len(entropy), ctypes.cast(ctypes.create_string_buffer(entropy), ctypes.POINTER(ctypes.c_char))
        )
    blob_out = DATA_BLOB()
    ok = ctypes.windll.crypt32.CryptUnprotectData(
        ctypes.byref(blob_in), None, ctypes.byref(blob_entropy) if blob_entropy else None,
        None, None, 0, ctypes.byref(blob_out),
    )
    if not ok:
        raise OSError(f"CryptUnprotectData failed: {ctypes.GetLastError()}")
    try:
        return ctypes.string_at(blob_out.pbData, blob_out.cbData)
    finally:
        ctypes.windll.kernel32.LocalFree(blob_out.pbData)


def master_key(profile_root: str) -> bytes | None:
    local_state = os.path.join(profile_root, "Local State")
    with open(local_state, "r", encoding="utf-8") as fh:
        state = json.load(fh)
    os_crypt = state.get("os_crypt") or {}
    enc = os_crypt.get("encrypted_key")
    if not enc:
        return None
    raw = base64.b64decode(enc)
    if raw[:5] == b"DPAPI":
        raw = raw[5:]
    return dpapi_unprotect(raw)


def decrypt_value(encrypted: bytes, key: bytes | None) -> str:
    if not encrypted:
        return ""
    prefix = encrypted[:3]
    if prefix in (b"v10", b"v11"):
        if key is None:
            raise RuntimeError("Cookie er krypteret, men browserens AES-nøgle kunne ikke læses")
        nonce = encrypted[3:15]
        payload = encrypted[15:]
        ciphertext, tag = payload[:-16], payload[-16:]
        cipher = AES.new(key, AES.MODE_GCM, nonce)
        return cipher.decrypt_and_verify(ciphertext, tag).decode("utf-8", "replace")
    # Unencrypted (legacy) cookie
    try:
        return encrypted.decode("utf-8")
    except UnicodeDecodeError:
        return ""


def find_cookie_db(profile_root: str, profile: str) -> str:
    for rel in (("Network", "Cookies"), ("Cookies",)):
        path = os.path.join(profile_root, profile, *rel)
        if os.path.exists(path):
            return path
    raise FileNotFoundError(f"Fandt ingen Cookies-database i {profile_root}\\{profile}")


def snapshot_db(db_path: str) -> str:
    """Copy the cookie DB to a temp file. Falls back to the SQLite backup API
    when the browser holds an exclusive lock on the file (Windows)."""
    tmpdir = tempfile.mkdtemp(prefix="cookies-")
    tmp_db = os.path.join(tmpdir, "Cookies")
    try:
        shutil.copy2(db_path, tmp_db)
        return tmp_db
    except (PermissionError, OSError):
        base_uri = "file:" + db_path.replace("\\", "/").replace("?", "%3f").replace("#", "%23")
        last_err = None
        for suffix in ("?mode=ro", "?immutable=1"):
            try:
                src = sqlite3.connect(base_uri + suffix, uri=True, timeout=10)
                dst = sqlite3.connect(tmp_db)
                try:
                    src.backup(dst)
                finally:
                    dst.close()
                    src.close()
                return tmp_db
            except sqlite3.OperationalError as err:
                last_err = err
                continue
        raise last_err if last_err else RuntimeError("kunne ikke læse cookie-databasen")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--browser", default="edge", choices=sorted(PROFILE_ROOTS))
    ap.add_argument("--profile", default="Default")
    ap.add_argument("--domains", default="kmd.dk")
    ap.add_argument("--out", required=True)
    ap.add_argument("--db", help="Path to a Cookies database (e.g. from a VSS shadow copy)")
    args = ap.parse_args()

    root = PROFILE_ROOTS[args.browser]
    db_path = args.db or find_cookie_db(root, args.profile)
    key = master_key(root)

    tmp_db = snapshot_db(db_path)
    try:
        con = sqlite3.connect(tmp_db)
        con.row_factory = sqlite3.Row
        rows = con.execute(
            "SELECT host_key, name, value, encrypted_value, path, expires_utc, is_secure, is_httponly "
            "FROM cookies"
        ).fetchall()
        con.close()
    finally:
        shutil.rmtree(os.path.dirname(tmp_db), ignore_errors=True)

    wanted = [d.strip().lower() for d in args.domains.split(",") if d.strip()]
    out: dict[str, dict[str, str]] = {}
    counts: dict[str, int] = {}
    for row in rows:
        host = (row["host_key"] or "").lower()
        if not any(host == d or host.endswith("." + d) or host.endswith(d) for d in wanted):
            continue
        value = row["value"] or ""
        if not value and row["encrypted_value"]:
            try:
                value = decrypt_value(row["encrypted_value"], key)
            except Exception as err:  # noqa: BLE001
                print(f"  ! kunne ikke dekryptere {row['name']} @ {host}: {err}")
                continue
        if not value:
            continue
        out.setdefault(host, {})[row["name"]] = value
        counts[host] = counts.get(host, 0) + 1

    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    with open(args.out, "w", encoding="utf-8") as fh:
        json.dump(out, fh)
    try:
        os.chmod(args.out, 0o600)
    except OSError:
        pass

    for host, names in sorted(out.items()):
        print(f"{host}: {len(names)} cookies -> {sorted(names)}")
    if not out:
        print("Ingen KMD-cookies fundet. Er du logget ind i browseren?")
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
