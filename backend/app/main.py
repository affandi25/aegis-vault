from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routers import crypto, notes

# Buat tabel otomatis jika belum ada (safety check)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AegisVault - Classical Substitution Cryptography API",
    description="Backend Service & Cryptographic Engine untuk Matakuliah Pengantar Keamanan Siber.",
    version="1.0.0"
)

# Konfigurasi CORS (Cross-Origin Resource Sharing)
# Mengizinkan frontend Vite (http://localhost:5173) mengakses API backend ini
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Memperbolehkan semua origin pada mode dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Hubungkan Router Endpoints
app.include_router(crypto.router)
app.include_router(notes.router)

@app.get("/", tags=["Root"])
def root_status():
    return {
        "system": "AegisVault Cryptographic API",
        "status": "ONLINE",
        "database": str(engine.url).split("@")[-1],  # Info host database tanpa membocorkan kredensial
        "docs_url": "/docs"
    }
