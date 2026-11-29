# 04. REST API & Database Schema Specification
**Backend Framework**: Python FastAPI  
**Database**: PostgreSQL via SQLAlchemy (Connection URL: `postgresql://user:password@localhost:5432/aegis_vault`)

---

## 1. Skema Database (PostgreSQL Model)

Tabel: `vault_notes`
```sql
CREATE TABLE vault_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(), -- UUID PostgreSQL native
    title VARCHAR(255) NOT NULL,                   -- Judul dokumen
    category VARCHAR(100) DEFAULT 'General',
    security_level VARCHAR(20) NOT NULL,            -- 'LEVEL_1', 'LEVEL_2', 'LEVEL_3', 'LEVEL_4'
    cipher_type VARCHAR(20) NOT NULL,               -- 'CAESAR', 'VIGENERE', 'PLAYFAIR', 'HILL'
    ciphertext TEXT NOT NULL,                       -- Konten terenkripsi murni
    key_hint VARCHAR(255),                          -- Petunjuk kunci opsional (TIDAK ADA KUNCI ASLI)
    is_pinned BOOLEAN DEFAULT FALSE,                -- Tampil di baris atas (Sticky Card)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

---

## 2. Definisi Endpoint REST API

### A. Document Management Endpoints (`/api/notes`)
- `GET /api/notes`: Mengambil daftar seluruh catatan (bisa difilter `?security_level=LEVEL_1` atau `?search=...`).
- `GET /api/notes/{id}`: Mengambil detail satu catatan (isi berupa ciphertext).
- `POST /api/notes`: Menyimpan catatan baru (menerima judul, ciphertext, security_level, cipher_type, key_hint, is_pinned).
- `PUT /api/notes/{id}`: Memperbarui judul/ciphertext catatan yang sudah didekripsi.
- `DELETE /api/notes/{id}`: Menghapus catatan dari brankas.

### B. Cryptographic Engine Endpoints (`/api/crypto`)
- `POST /api/crypto/encrypt`:
  - Request: `{ "cipher_type": "PLAYFAIR", "plaintext": "RAHASIA", "key": "MONARCHY" }`
  - Response: `{ "ciphertext": "...", "steps": { ... } }`
- `POST /api/crypto/decrypt`:
  - Request: `{ "cipher_type": "HILL", "ciphertext": "POH", "key": [[3, 3], [2, 5]] }`
  - Response: `{ "plaintext": "ACT", "success": true }`
- `POST /api/crypto/validate-key`:
  - Request: `{ "cipher_type": "HILL", "key": [[2, 4], [1, 2]] }`
  - Response: `{ "valid": false, "determinant": 0, "message": "Determinan tidak memiliki invers modulo 26" }`
