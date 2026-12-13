import os

# pyrefly: ignore[missing-import]
from fastapi import APIRouter, Depends, HTTPException, status
# pyrefly: ignore[missing-import]
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.schemas import (
    AdminPasswordReset,
    TokenResponse,
    UserLogin,
    UserRegister,
    UserResponse,
)
from app.security import (
    create_access_token,
    get_current_user,
    hash_password,
    require_admin_token,
    verify_password,
)

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


def _signup_allowed() -> bool:
    return os.getenv("ALLOW_SIGNUP", "1").strip().lower() not in {"0", "false", "no"}


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(payload: UserRegister, db: Session = Depends(get_db)):
    if not _signup_allowed():
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Pendaftaran akun baru sedang ditutup",
        )

    if db.query(User).filter(User.username == payload.username).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Username sudah dipakai",
        )

    password_hash, salt = hash_password(payload.password)
    user = User(username=payload.username, password_hash=password_hash, password_salt=salt)
    db.add(user)
    db.commit()
    db.refresh(user)

    return TokenResponse(
        access_token=create_access_token(user.id), username=user.username
    )


@router.post("/login", response_model=TokenResponse)
def login(payload: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == payload.username).first()
    # Pesan sama untuk username tidak ada dan password salah, agar tidak
    # membocorkan username mana yang terdaftar.
    if user is None or not verify_password(
        payload.password, user.password_hash, user.password_salt
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Username atau password salah",
        )

    return TokenResponse(
        access_token=create_access_token(user.id), username=user.username
    )


@router.get("/me", response_model=UserResponse)
def read_me(current_user: User = Depends(get_current_user)):
    return current_user


@router.post(
    "/admin-reset-password",
    dependencies=[Depends(require_admin_token)],
)
def admin_reset_password(payload: AdminPasswordReset, db: Session = Depends(get_db)):
    """Reset password milik user mana pun. Hanya untuk operator dengan token env."""
    user = db.query(User).filter(User.username == payload.username).first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Akun tidak ditemukan"
        )

    user.password_hash, user.password_salt = hash_password(payload.new_password)
    db.commit()
    return {"status": "ok", "username": user.username}

