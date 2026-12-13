"""Set ulang password akun bila password lama lupa atau salah ketik saat daftar.

Password dibaca dari terminal (getpass), tidak pernah lewat argumen atau log.
Salt baru dibuat, jadi hash lama diganti total. Hash memakai fungsi yang sama
dengan app/security.py agar tidak ada dua implementasi.

Contoh (dari root repo):
    uv run --python 3.12 --no-project --with-requirements backend/requirements.txt \
        --with psycopg2-binary python tools/reset_password.py --username diki
"""

import argparse
import getpass
import os
import sys

import psycopg2

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "backend"))

from app.security import hash_password  # noqa: E402

MIN_LENGTH = 8


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--username", required=True)
    parser.add_argument(
        "--database-url",
        default=os.getenv(
            "DATABASE_URL",
            "postgresql://postgres:admin123@127.0.0.1:5434/aegis_vault",
        ),
    )
    args = parser.parse_args()

    password = getpass.getpass("Password baru: ")
    if len(password) < MIN_LENGTH:
        print(f"Password minimal {MIN_LENGTH} karakter.")
        return 1
    if password != getpass.getpass("Ulangi password baru: "):
        print("Konfirmasi tidak sama, tidak ada yang diubah.")
        return 1

    password_hash, salt = hash_password(password)

    with psycopg2.connect(args.database_url) as conn:
        with conn.cursor() as cur:
            cur.execute(
                "update users set password_hash = %s, password_salt = %s "
                "where username = %s",
                (password_hash, salt, args.username),
            )
            if cur.rowcount == 0:
                cur.execute("select username from users order by username")
                daftar = ", ".join(r[0] for r in cur.fetchall()) or "(belum ada akun)"
                print(f"Akun '{args.username}' tidak ada. Terdaftar: {daftar}")
                return 1
        conn.commit()

    print(f"Password '{args.username}' sudah diganti.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
