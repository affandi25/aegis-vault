import os
# pyrefly: ignore[missing-import]
from dotenv import load_dotenv
# pyrefly: ignore[missing-import]
from sqlalchemy import create_engine
# pyrefly: ignore[missing-import]
from sqlalchemy.orm import declarative_base, sessionmaker

# Muat backend/.env lebih dulu supaya DATABASE_URL dan JWT_SECRET terbaca.
load_dotenv()

POSTGRES_URL = os.getenv(
    "DATABASE_URL", 
    "postgresql+psycopg2://postgres:admin123@localhost:5432/aegis_vault"
)

try:
    engine = create_engine(POSTGRES_URL)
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
