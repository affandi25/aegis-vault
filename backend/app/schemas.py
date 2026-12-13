from datetime import datetime
from typing import List, Optional, Union
# pyrefly: ignore[missing-import]
from pydantic import BaseModel, Field


class UserRegister(BaseModel):
    username: str = Field(..., min_length=3, max_length=32, pattern=r"^[A-Za-z0-9_.-]+$")
    password: str = Field(..., min_length=8, max_length=128)


class UserLogin(BaseModel):
    username: str = Field(..., min_length=1, max_length=32)
    password: str = Field(..., min_length=1, max_length=128)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    username: str


class AdminPasswordReset(BaseModel):
    username: str = Field(..., min_length=3, max_length=32)
    new_password: str = Field(..., min_length=8, max_length=128)


class UserResponse(BaseModel):
    id: int
    username: str

    class Config:
        from_attributes = True


class EncryptRequest(BaseModel):
    algorithm: str
    plaintext: str = Field(..., min_length=1)
    key: Union[int, str, List[List[int]]]
    hill_matrix_size: Optional[int] = 2


class EncryptResponse(BaseModel):
    ciphertext: str
    algorithm: str
    matrix_size: Optional[int] = None


class DecryptRequest(BaseModel):
    algorithm: str
    ciphertext: str = Field(..., min_length=1)
    key: Union[int, str, List[List[int]]]
    note_id: Optional[int] = None  # ID catatan untuk verifikasi hash di database


class DecryptResponse(BaseModel):
    plaintext: str
    algorithm: str


class RandomHillKeyResponse(BaseModel):
    size: int
    matrix: List[List[int]]


class NoteCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    ciphertext: str = Field(..., min_length=1)
    cipher_algorithm: str
    hill_matrix_size: Optional[int] = 2
    key_hash: Optional[str] = None  # SHA-256 hash kunci untuk validasi gembok
    raw_key: Optional[Union[int, str, List[List[int]]]] = None  # Kunci mentah untuk otomatis di-hash oleh backend jika key_hash belum ada


class NoteResponse(BaseModel):
    id: int
    title: str
    ciphertext: str
    cipher_algorithm: str
    hill_matrix_size: Optional[int] = 2
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
