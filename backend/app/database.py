import os
from pathlib import Path
# pyrefly: ignore[missing-import]
from dotenv import load_dotenv
# pyrefly: ignore[missing-import]
from sqlalchemy import create_engine
# pyrefly: ignore[missing-import]
from sqlalchemy.orm import declarative_base, sessionmaker

# Muat backend/.env lebih dulu, lalu fallback ke .env root projek (untuk Neon CLI / Docker).
load_dotenv()
load_dotenv(Path(__file__).resolve().parents[2] / ".env")


def _normalize_postgres_url(url: str) -> str:
    if url.startswith("postgres://"):
        return url.replace("postgres://", "postgresql+psycopg2://", 1)
    if url.startswith("postgresql://"):
        return url.replace("postgresql://", "postgresql+psycopg2://", 1)
    return url


POSTGRES_URL = _normalize_postgres_url(
    os.getenv(
        "DATABASE_URL",
        "postgresql+psycopg2://postgres:admin123@localhost:5432/aegis_vault",
    )
)

try:
    engine = create_engine(POSTGRES_URL, pool_pre_ping=True, pool_recycle=300)
    with engine.connect():
        pass
    print("[DB] Terkoneksi ke PostgreSQL: aegis_vault")
except Exception as e:
    print(f"[DB WARN] PostgreSQL offline ({e}), beralih ke SQLite.")
    engine = create_engine("sqlite:///./vault.db", connect_args={"check_same_thread": False})

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
