# 04. REST API & Database Schema Specification
**Backend Framework**: Python FastAPI  
**Database**: PostgreSQL via SQLAlchemy (Connection URL: `postgresql://user:password@localhost:5432/aegis_vault`)

---

## 1. Skema Database (PostgreSQL Model)

Tabel: `users` — pemilik brankas
```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(32) NOT NULL UNIQUE,      -- 3-32 karakter, unik
    password_hash VARCHAR(128) NOT NULL,       -- PBKDF2-HMAC-SHA256 hex (260.000 iterasi)
    password_salt VARCHAR(64) NOT NULL,        -- salt acak per user
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);
```

Tabel: `vault_notes` — ciphertext milik satu user
```sql
CREATE TABLE vault_notes (
    id SERIAL PRIMARY KEY,
    owner_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    ciphertext TEXT NOT NULL,                  -- Konten terenkripsi murni
    cipher_algorithm VARCHAR(50) NOT NULL,     -- 'caesar', 'vigenere', 'playfair', 'hill'
    hill_matrix_size INT DEFAULT 2,            -- Khusus Hill Cipher (2x2 atau 3x3)
    key_hash VARCHAR(64),                      -- SHA-256 fingerprint kunci (bukan kunci asli)
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);
```

---

## 2. Definisi Endpoint REST API

### A. Authentication Endpoints (`/api/auth`)
- `POST /api/auth/register`: Membuat akun baru. Request `{ "username": "...", "password": "..." }` (password minimal 8 karakter). Response `{ "access_token": "...", "token_type": "bearer", "username": "..." }`. Mengembalikan `409` bila username sudah dipakai.
- `POST /api/auth/login`: Verifikasi kredensial dan menerbitkan JWT. Response sama dengan register. Mengembalikan `401` bila username/password salah.
- `GET /api/auth/me`: Mengembalikan `{ "id": ..., "username": "..." }` untuk token yang valid.
- `POST /api/auth/admin-reset-password`: Reset password user mana pun, hanya untuk operator. Header `X-Admin-Token` harus sama dengan env `ADMIN_RESET_TOKEN`. Request `{ "username": "...", "new_password": "..." }`. Balasan `{ "status": "ok", "username": "..." }`; `403` bila token kosong atau salah, `404` bila akun tidak ada. Env kosong berarti fitur nonaktif.

Token dikirim pada header `Authorization: Bearer <access_token>`, berlaku 8 jam (`JWT_EXPIRE_HOURS`).

### B. Document Management Endpoints (`/api/notes`) — WAJIB LOGIN
- `GET /api/notes`: Mengambil daftar catatan **milik user yang login** (bisa difilter `?algorithm=caesar` atau `?search=...`).
- `GET /api/notes/{id}`: Mengambil detail satu catatan. Catatan milik user lain dijawab `404` (bukan `403`) agar keberadaannya tidak bocor.
- `POST /api/notes`: Menyimpan catatan baru (judul, ciphertext, cipher_algorithm, hill_matrix_size, key_hash/raw_key). `owner_id` diisi otomatis dari token.
- `DELETE /api/notes/{id}`: Menghapus catatan milik sendiri.

### C. Cryptographic Engine Endpoints (`/api/crypto`) — WAJIB LOGIN
- `POST /api/crypto/encrypt`:
  - Request: `{ "algorithm": "playfair", "plaintext": "RAHASIA", "key": "MONARCHY" }`
  - Response: `{ "ciphertext": "...", "algorithm": "playfair" }`
- `POST /api/crypto/decrypt`:
  - Request: `{ "algorithm": "hill", "ciphertext": "POH", "key": [[3, 3], [2, 5]], "note_id": 12 }`
  - Response: `{ "plaintext": "ACT", "algorithm": "hill" }`
  - Bila `note_id` diisi, catatan harus milik user yang login (`404` bila bukan miliknya) dan `key_hash` catatan harus cocok dengan kunci (`403` bila salah).
- `GET /api/crypto/random-hill-key?size=2`: Menghasilkan matriks Hill acak yang invertibel modulo 26 (`size` 2 atau 3).

