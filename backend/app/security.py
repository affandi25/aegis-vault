"""Primitif keamanan akun: hash password lokal + token JWT stateless."""

import hashlib
import hmac
import os
from datetime import datetime, timedelta, timezone
from typing import Optional

# pyrefly: ignore[missing-import]
import jwt
# pyrefly: ignore[missing-import]
from fastapi import Depends, HTTPException, status
# pyrefly: ignore[missing-import]
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
# pyrefly: ignore[missing-import]
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User

JWT_ALGORITHM = "HS256"
JWT_EXPIRE_HOURS = int(os.getenv("JWT_EXPIRE_HOURS", "8"))
# Peringatan: nilai default hanya untuk demo lokal, wajib diisi lewat env saat deploy.
JWT_SECRET = os.getenv("JWT_SECRET", "aegisvault-demo-secret-ganti-di-produksi")

# PBKDF2-HMAC-SHA256, iterasi sesuai rekomendasi OWASP 2023.
PBKDF2_ITERATIONS = 260_000
SALT_BYTES = 16

_bearer = HTTPBearer(auto_error=False)


def hash_password(password: str) -> tuple[str, str]:
    """Kembalikan (password_hash hex, salt hex). Salt acak per user."""
    salt = os.urandom(SALT_BYTES)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, PBKDF2_ITERATIONS)
    return digest.hex(), salt.hex()


def verify_password(password: str, password_hash: str, salt: str) -> bool:
    digest = hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), bytes.fromhex(salt), PBKDF2_ITERATIONS
    )
    return hmac.compare_digest(digest.hex(), password_hash)


def compute_key_hash(algo: str, key) -> str:
    """SHA-256 fingerprint dari kombinasi algoritma dan kunci."""
    normalized_key = str(key).strip().upper() if isinstance(key, str) else str(key)
    raw = f"{algo.lower()}:{normalized_key}"
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()


def create_access_token(user_id: int) -> str:
    payload = {
        "sub": str(user_id),
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRE_HOURS),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def _unauthorized() -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Sesi tidak valid, silakan login ulang",
        headers={"WWW-Authenticate": "Bearer"},
    )


def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(_bearer),
    db: Session = Depends(get_db),
) -> User:
    if credentials is None:
        raise _unauthorized()
    try:
        payload = jwt.decode(
            credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM]
        )
        user_id = int(payload["sub"])
    except (jwt.PyJWTError, KeyError, ValueError):
        raise _unauthorized()

    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise _unauthorized()
    return user
