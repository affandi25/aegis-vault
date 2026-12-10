"""Impor catatan dari backup SQLite lama (backend/vault.db) ke PostgreSQL baru.

Dipakai sekali saat migrasi. Catatan ditempelkan ke akun yang sudah terdaftar
supaya tetap muncul setelah login.

Contoh:
    uv run --python 3.12 --no-project --with psycopg2-binary python tools/import_legacy_notes.py --username fandi
"""

import argparse
import os
import sqlite3
import sys

import psycopg2
from psycopg2.extras import execute_values

SQLITE_QUERY = """
select title, ciphertext, cipher_algorithm, hill_matrix_size, key_hash,
       created_at, updated_at
from vault_notes
order by id
"""

INSERT_SQL = """
insert into vault_notes
    (owner_id, title, ciphertext, cipher_algorithm, hill_matrix_size, key_hash,
     created_at, updated_at)
values %s
"""


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--username", required=True, help="Pemilik catatan lama")
    parser.add_argument("--sqlite", default="backup-vault.db", help="File backup SQLite")
    parser.add_argument(
        "--database-url",
        default=os.getenv(
            "DATABASE_URL",
            "postgresql://postgres:admin123@127.0.0.1:5434/aegis_vault",
        ),
    )
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    if not os.path.exists(args.sqlite):
        print(f"File backup tidak ditemukan: {args.sqlite}")
        return 1

    with sqlite3.connect(args.sqlite) as src:
        rows = src.execute(SQLITE_QUERY).fetchall()

    if not rows:
        print("Backup kosong, tidak ada yang diimpor.")
        return 0

    with psycopg2.connect(args.database_url) as conn:
        with conn.cursor() as cur:
            cur.execute("select id from users where username = %s", (args.username,))
            found = cur.fetchone()
            if not found:
                cur.execute("select username from users order by id")
                daftar = [r[0] for r in cur.fetchall()] or ["(belum ada akun)"]
                print(f"Akun '{args.username}' tidak ada. Akun terdaftar: {', '.join(daftar)}")
                return 1
            owner_id = found[0]

            if args.dry_run:
                print(f"[dry-run] {len(rows)} catatan akan masuk ke owner_id={owner_id}")
                return 0

            values = [(owner_id, *row) for row in rows]
            execute_values(cur, INSERT_SQL, values)
        conn.commit()

    print(f"Impor selesai: {len(rows)} catatan masuk ke '{args.username}' (owner_id={owner_id}).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
