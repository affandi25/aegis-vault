from fastapi import APIRouter, HTTPException, status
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

@router.post("/encrypt", response_model=EncryptResponse)
def encrypt_text(payload: EncryptRequest):
    """
    Endpoint pemrosesan enkripsi untuk 4 algoritma substitusi klasik.
    """
    algo = payload.algorithm.lower()
    text = payload.plaintext
    key = payload.key

    try:
        if algo == "caesar":
            shift = int(key)
            result = caesar_encrypt(text, shift)
            return EncryptResponse(ciphertext=result["ciphertext"], algorithm=algo)

        elif algo == "vigenere":
            str_key = str(key)
            result = vigenere_encrypt(text, str_key)
            return EncryptResponse(ciphertext=result["ciphertext"], algorithm=algo)

        elif algo == "playfair":
            str_key = str(key)
            result = playfair_encrypt(text, str_key)
            return EncryptResponse(ciphertext=result["ciphertext"], algorithm=algo)

        elif algo == "hill":
            if not isinstance(key, list):
                raise ValueError("Kunci Hill Cipher harus berupa list matriks angka (contoh: [[7, 8], [11, 11]])")
            result = hill_encrypt(text, key)
            return EncryptResponse(ciphertext=result["ciphertext"], algorithm=algo, matrix_size=len(key))

        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Algoritma '{algo}' tidak didukung. Pilih caesar, vigenere, playfair, atau hill."
            )

    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Kesalahan internal cipher: {str(e)}")


@router.post("/decrypt", response_model=DecryptResponse)
def decrypt_text(payload: DecryptRequest):
    """
    Endpoint pemrosesan dekripsi saat pengguna membuka brankas dengan passkey.
    """
    algo = payload.algorithm.lower()
    ct = payload.ciphertext
    key = payload.key

    try:
        if algo == "caesar":
            shift = int(key)
            result = caesar_decrypt(ct, shift)
            return DecryptResponse(plaintext=result["plaintext"], algorithm=algo)

        elif algo == "vigenere":
            str_key = str(key)
            result = vigenere_decrypt(ct, str_key)
            return DecryptResponse(plaintext=result["plaintext"], algorithm=algo)

        elif algo == "playfair":
            str_key = str(key)
            result = playfair_decrypt(ct, str_key)
            return DecryptResponse(plaintext=result["plaintext"], algorithm=algo)

        elif algo == "hill":
            if not isinstance(key, list):
                raise ValueError("Kunci Hill Cipher harus berupa list matriks angka")
            result = hill_decrypt(ct, key)
            return DecryptResponse(plaintext=result["plaintext"], algorithm=algo)

        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Algoritma '{algo}' tidak didukung."
            )

    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Kesalahan internal cipher: {str(e)}")


@router.get("/random-hill-key", response_model=RandomHillKeyResponse)
def get_random_hill_key(size: int = 2):
    """
    Menghasilkan matriks kunci acak yang dijamin valid (invertible mod 26).
    """
    if size not in (2, 3):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Ukuran matriks Hill harus 2 atau 3.")
    
    matrix = generate_random_hill_key(size)
    return RandomHillKeyResponse(size=size, matrix=matrix)
