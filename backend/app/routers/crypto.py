# pyrefly: ignore[missing-import]
import hashlib
# pyrefly: ignore[missing-import]
from fastapi import APIRouter, Depends, HTTPException, status
# pyrefly: ignore[missing-import]
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import VaultNote
from app.schemas import (
    EncryptRequest, EncryptResponse,
    DecryptRequest, DecryptResponse,
    RandomHillKeyResponse
)
from app.ciphers.caesar import caesar_encrypt, caesar_decrypt
from app.ciphers.vigenere import vigenere_encrypt, vigenere_decrypt
from app.ciphers.playfair import playfair_encrypt, playfair_decrypt
from app.ciphers.hill import hill_encrypt, hill_decrypt, generate_random_hill_key

router = APIRouter(prefix="/api/crypto", tags=["Cryptography Engine"])

def compute_key_hash(algo: str, key) -> str:
    """Menghitung SHA-256 fingerprint dari kombinasi algoritma dan kunci."""
    normalized_key = str(key).strip().upper() if isinstance(key, str) else str(key)
    raw = f"{algo.lower()}:{normalized_key}"
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()

@router.post("/encrypt", response_model=EncryptResponse)
def encrypt_text(payload: EncryptRequest):
    algo = payload.algorithm.lower()
    text = payload.plaintext
    key = payload.key

    try:
        if algo == "caesar":
            return EncryptResponse(ciphertext=caesar_encrypt(text, int(key))["ciphertext"], algorithm=algo)
        elif algo == "vigenere":
            return EncryptResponse(ciphertext=vigenere_encrypt(text, str(key))["ciphertext"], algorithm=algo)
        elif algo == "playfair":
            return EncryptResponse(ciphertext=playfair_encrypt(text, str(key))["ciphertext"], algorithm=algo)
        elif algo == "hill":
            if not isinstance(key, list):
                raise ValueError("Kunci Hill harus berupa list matriks angka")
            return EncryptResponse(ciphertext=hill_encrypt(text, key)["ciphertext"], algorithm=algo, matrix_size=len(key))
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Algoritma '{algo}' tidak didukung")
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

@router.post("/decrypt", response_model=DecryptResponse)
def decrypt_text(payload: DecryptRequest, db: Session = Depends(get_db)):
    algo = payload.algorithm.lower()
    ct = payload.ciphertext
    key = payload.key

    # Validasi Ketat: Jika ada note_id, verifikasi key_hash ke database
    if payload.note_id:
        note = db.query(VaultNote).filter(VaultNote.id == payload.note_id).first()
        if note and note.key_hash:
            computed_hash = compute_key_hash(algo, key)
            if computed_hash != note.key_hash:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Kunci passkey salah! Akses ditolak."
                )

    try:
        if algo == "caesar":
            return DecryptResponse(plaintext=caesar_decrypt(ct, int(key))["plaintext"], algorithm=algo)
        elif algo == "vigenere":
            return DecryptResponse(plaintext=vigenere_decrypt(ct, str(key))["plaintext"], algorithm=algo)
        elif algo == "playfair":
            return DecryptResponse(plaintext=playfair_decrypt(ct, str(key))["plaintext"], algorithm=algo)
        elif algo == "hill":
            if not isinstance(key, list):
                raise ValueError("Kunci Hill harus berupa list matriks angka")
            return DecryptResponse(plaintext=hill_decrypt(ct, key)["plaintext"], algorithm=algo)
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Algoritma '{algo}' tidak didukung")
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

@router.get("/random-hill-key", response_model=RandomHillKeyResponse)
def get_random_hill_key(size: int = 2):
    if size not in (2, 3):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Ukuran matriks Hill harus 2 atau 3")
    return RandomHillKeyResponse(size=size, matrix=generate_random_hill_key(size))
