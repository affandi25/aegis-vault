# pyrefly: ignore[missing-import]
from fastapi import FastAPI
# pyrefly: ignore[missing-import]
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routers import crypto, notes

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AegisVault API",
    description="Backend Service & Cryptographic Engine AegisVault",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(crypto.router)
app.include_router(notes.router)

@app.get("/", tags=["Root"])
def root_status():
    return {
        "system": "AegisVault API",
        "status": "ONLINE",
        "docs_url": "/docs"
    }
