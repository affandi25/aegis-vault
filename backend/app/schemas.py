from datetime import datetime
from typing import List, Optional, Union
from pydantic import BaseModel, Field

# ==============================================================================
# 1. Skema untuk Mesin Kriptografi (/api/crypto)
# ==============================================================================

class EncryptRequest(BaseModel):
    """
    Format data yang dikirim frontend untuk meminta enkripsi.
    Key bisa berupa int (Caesar shift), str (Vigenere/Playfair), atau list of lists (Hill matrix).
    """
    algorithm: str = Field(..., description="Jenis cipher: 'caesar', 'vigenere', 'playfair', 'hill'")
    plaintext: str = Field(..., min_length=1, description="Teks biasa yang ingin dienkripsi")
    key: Union[int, str, List[List[int]]] = Field(..., description="Kunci enkripsi dinamis")
    hill_matrix_size: Optional[int] = Field(2, description="Ukuran matriks Hill (2 atau 3)")

class EncryptResponse(BaseModel):
    """Format balasan hasil enkripsi ke frontend."""
    ciphertext: str
    algorithm: str
    matrix_size: Optional[int] = None

class DecryptRequest(BaseModel):
    """
    Format data yang dikirim frontend untuk membuka brankas (dekripsi).
    """
    algorithm: str = Field(..., description="Jenis cipher: 'caesar', 'vigenere', 'playfair', 'hill'")
    ciphertext: str = Field(..., min_length=1, description="Ciphertext rahasia yang ingin didekripsi")
    key: Union[int, str, List[List[int]]] = Field(..., description="Kunci rahasia / passkey yang dimasukkan pengguna")

class DecryptResponse(BaseModel):
    """Format balasan hasil dekripsi ke frontend."""
    plaintext: str
    algorithm: str

class RandomHillKeyResponse(BaseModel):
    """Balasan generator kunci matriks acak yang invertible mod 26."""
    size: int
    matrix: List[List[int]]

# ==============================================================================
# 2. Skema untuk Dokumen Catatan Brankas (/api/notes)
# ==============================================================================

class NoteCreate(BaseModel):
    """
    Format saat pengguna menyimpan catatan baru ke database.
    Perhatikan: Frontend mengirim ciphertext (bukan plaintext!).
    """
    title: str = Field(..., min_length=1, max_length=255, description="Judul catatan dokumen")
    ciphertext: str = Field(..., min_length=1, description="Ciphertext rahasia")
    cipher_algorithm: str = Field(..., description="Algoritma: caesar, vigenere, playfair, hill")
    hill_matrix_size: Optional[int] = Field(2, description="Ukuran matriks jika cipher hill")

class NoteResponse(BaseModel):
    """
    Format data catatan yang dikirim backend ke frontend untuk dirender jadi kartu 3D.
    Tidak ada plaintext di sini (Zero-Knowledge).
    """
    id: int
    title: str
    ciphertext: str
    cipher_algorithm: str
    hill_matrix_size: Optional[int] = 2
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
