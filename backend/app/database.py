import os
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# URL Database PostgreSQL (default lokal port 5432)
POSTGRES_URL = os.getenv(
    "DATABASE_URL", 
    "postgresql+psycopg2://postgres:admin123@localhost:5432/aegis_vault"
)

# Engine & Session Maker
try:
    engine = create_engine(POSTGRES_URL)
    # Tes koneksi ringan
    with engine.connect() as conn:
        pass
    print("[DB] Berhasil terkoneksi ke PostgreSQL: aegis_vault")
except Exception as e:
    print(f"[DB WARN] Gagal terkoneksi ke PostgreSQL ({e}). Menggunakan SQLite fallback.")
    SQLITE_URL = "sqlite:///./vault.db"
    engine = create_engine(SQLITE_URL, connect_args={"check_same_thread": False})

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class untuk semua Model ORM
Base = declarative_base()

def get_db():
    """
    Dependency FastAPI untuk menyediakan session database per-request,
    dan otomatis menutupnya setelah request selesai.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
