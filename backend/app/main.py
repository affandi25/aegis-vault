import os

# pyrefly: ignore[missing-import]
from fastapi import FastAPI
# pyrefly: ignore[missing-import]
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routers import auth, crypto, notes

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AegisVault API",
    description="Backend Service & Cryptographic Engine AegisVault",
    version="1.0.0"
)

# Token dikirim lewat header Authorization, bukan cookie. Karena itu
# allow_credentials dimatikan dan origin dibatasi lewat env.
_allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ALLOW_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(crypto.router)
app.include_router(notes.router)


@app.get("/", tags=["Root"])
def root_status():
    return {
        "system": "AegisVault API",
        "status": "ONLINE",
        "docs_url": "/docs"
    }
