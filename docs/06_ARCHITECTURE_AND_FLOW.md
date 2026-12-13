# 06. System Architecture & Data Flow Diagram
**Project**: AegisVault (Classified Document Hub)  
**Security Model**: Zero-Knowledge Client-Backend Hybrid Architecture

---

## 1. High-Level Architecture Diagram

```
+---------------------------------------------------------------------------------------+
|                                    CLIENT TIER                                        |
|                          (React + Vite + Tailwind CSS)                                |
|                                                                                       |
|  ┌─────────────────────────────────────────────────────────────────────────────────┐  |
|  │                       Glassmorphism UI Command Center                           │  |
|  │  • Floating Glass Island Container                                              │  |
|  │  • Security Folders (Level 1 - 4 Navigation)                                    │  |
|  │  • Pinned Curled Sticky Notes & Colorful Level Cards (Emerald/Cyan/Violet/Rose) │  |
|  │  • Interactive Decrypt Modal (Passkey Input & Decryption Request)               │  |
|  │  • X-Ray Mode Switch (Toggle Decrypted Plaintext vs Raw Ciphertext)            │  |
|  │  • Clean Empty State (Kartu hanya muncul saat ada dokumen tersimpan)            │  |
|  └──────────────────────────────────────┬──────────────────────────────────────────┘  |
+-----------------------------------------┼---------------------------------------------+
                                          │
                                          │ HTTP REST API (JSON)
                                          │ Port 8000 (CORS Enabled)
                                          ▼
+---------------------------------------------------------------------------------------+
|                                   BACKEND TIER                                        |
|                              (Python 3.x + FastAPI)                                   |
|                                                                                       |
|  ┌─────────────────────────────────────────────────────────────────────────────────┐  |
|  │ REST API ROUTERS                                                                │  |
|  │  • /api/auth    : Registrasi, Login, Verifikasi Token (JWT)                     │  |
|  │  • /api/notes   : CRUD Dokumen per pemilik (wajib Bearer token)                 │  |
|  │  • /api/crypto  : Enkripsi, Dekripsi, Validasi Kunci Determinan Modulo 26       │  |
|  └──────────────────────────┬───────────────────────────────┬──────────────────────┘  |
|                             │                               │                         |
|                             ▼                               ▼                         |
|  ┌──────────────────────────────────────────────┐ ┌────────────────────────────────┐  |
|  │ SECURITY LAYER                               │ │ CORE CRYPTOGRAPHIC ENGINE      │  |
|  │  • PBKDF2-HMAC-SHA256 (260.000 iterasi)      │ │  • Level 1: Caesar Cipher      │  |
|  │  • JWT HS256, masa aktif 8 jam               │ │  • Level 2: Vigenère Cipher    │  |
|  │  • get_current_user() → owner scoping        │ │  • Level 3: Playfair Cipher    │  |
|  └──────────────────────────────────────────────┘ │  • Level 4: Hill Cipher 2x2/3x3│  |
|                                                   └────────────────┬───────────────┘  |
|  ┌──────────────────────────────────────────────┐                  │                  |
|  │ DATA ACCESS LAYER (ORM)                      │                  │                  |
|  │  • SQLAlchemy Models • Pydantic Validation   │                  │                  |
|  └──────────────────────────────────────────────┘                  │                  |
+--------------------------------------------------------------------┼------------------+
                                                                     │
                                                                     ▼
+---------------------------------------------------------------------------------------+
|                                  STORAGE TIER                                         |
|                             (PostgreSQL: aegis_vault)                                 |
|                                                                                       |
|  ┌─────────────────────────────────────────────────────────────────────────────────┐  |
|  │ TABEL: users                                                                    │  |
|  │  • id (SERIAL Primary Key)                                                      │  |
|  │  • username (unik, 3-32 karakter)                                               │  |
|  │  • password_hash + password_salt (PBKDF2, password mentah TIDAK disimpan)       │  |
|  │  • created_at (TIMESTAMPTZ)                                                     │  |
|  └─────────────────────────────────────────────────────────────────────────────────┘  |
|  ┌─────────────────────────────────────────────────────────────────────────────────┐  |
|  │ TABEL: vault_notes                                                              │  |
|  │  • id (SERIAL Primary Key)                                                      │  |
|  │  • owner_id (FK ke users.id, ON DELETE CASCADE)                                 │  |
|  │  • title (Judul Dokumen)                                                        │  |
|  │  • ciphertext (ISI CATATAN MURNI TERENKRIPSI)                                   │  |
|  │  • cipher_algorithm ('caesar'|'vigenere'|'playfair'|'hill')                      │  |
|  │  • hill_matrix_size (2 atau 3, khusus Hill)                                     │  |
|  │  • key_hash (SHA-256 fingerprint passkey, BUKAN kunci asli)                     │  |
|  │  • created_at & updated_at (TIMESTAMPTZ)                                        │  |
|  │                                                                                 │  |
|  │  ⚠️ PERHATIAN ARSITEKTUR ZERO-KNOWLEDGE:                                        │  |
|  │  Kunci asli (shift, keyword, matrix) TIDAK PERNAH disimpan di database!         │  |
|  └─────────────────────────────────────────────────────────────────────────────────┘  |
+---------------------------------------------------------------------------------------+
```

---

## 2. Sequence Diagram: Login & Otorisasi (Sesi Pengguna)

```
[ Pengguna ]          [ Frontend UI ]             [ Backend FastAPI ]         [ DB ]
     │                       │                             │                      │
     │ 1. Username+Password  │                             │                      │
     ├──────────────────────>│ 2. POST /api/auth/login     │                      │
     │                       ├────────────────────────────>│ 3. SELECT user       │
     │                       │                             ├─────────────────────>│
     │                       │                             │ 4. PBKDF2 verify     │
     │                       │ 5. { access_token (JWT) }   │    (bandingkan hash) │
     │                       │<────────────────────────────┤<─────────────────────┤
     │ 6. Token disimpan     │                             │                      │
     │    di localStorage    │                             │                      │
     │<──────────────────────┤                             │                      │
     │                       │                             │                      │
     │ 7. Buka brankas       │ 8. GET /api/notes           │                      │
     │                       │    Authorization: Bearer …  │                      │
     │                       ├────────────────────────────>│ 9. Decode JWT        │
     │                       │                             │ 10. WHERE owner_id = │
     │                       │                             │     current_user.id  │
     │                       │ 11. Hanya catatan miliknya  │<─────────────────────┤
     │                       │<────────────────────────────┤                      │
     │                       │                             │                      │
     │ 12. Token kedaluwarsa │ 13. Request apa pun → 401   │                      │
     │     / logout          │<────────────────────────────┤                      │
     │ 14. Kembali ke form   │     token dihapus,          │                      │
     │     login             │     user state dikosongkan  │                      │
     │<──────────────────────┤                             │                      │
```

Catatan: login mengatur **siapa yang boleh melihat daftar catatan**. Passkey per catatan
tetap menjadi lapisan kedua yang membuka **isi** catatan. Kedua lapisan ini terpisah
dan tidak saling menggantikan.

---

## 3. Sequence Diagram: Alur Data Enkripsi (Menyimpan Catatan)

```
[ Pengguna ]          [ Frontend UI ]             [ Backend FastAPI ]         [ SQLite DB ]
     │                       │                             │                        │
     │ 1. Tulis Judul & Teks │                             │                        │
     │    Pilih Level (1-4)  │                             │                        │
     │    Masukkan Kunci     │                             │                        │
     ├──────────────────────>│                             │                        │
     │                       │ 2. POST /api/crypto/encrypt │                        │
     │                       │    {text, cipher_type, key} │                        │
     │                       ├────────────────────────────>│                        │
     │                       │                             │ 3. Jalankan Algoritma  │
     │                       │                             │    (Caesar/Vigenere/   │
     │                       │                             │     Playfair/Hill)     │
     │                       │                             │    -> Hasilkan Cipher  │
     │                       │ 4. Response {ciphertext}    │                        │
     │                       │<────────────────────────────┤                        │
     │                       │                             │                        │
     │                       │ 5. POST /api/notes          │                        │
     │                       │    {title, ciphertext, lvl} │                        │
     │                       ├────────────────────────────>│                        │
     │                       │                             │ 6. INSERT INTO         │
     │                       │                             │    vault_notes         │
     │                       │                             ├───────────────────────>│
     │                       │                             │ 7. Berhasil Simpan     │
     │                       │ 8. Status 201 Created       │<───────────────────────┤
     │                       │<────────────────────────────┤                        │
     │ 9. UI Sukses & Update │                             │                        │
     │    Kartu Baru Muncul  │                             │                        │
     │<──────────────────────┤                             │                        │
```

---

## 4. Sequence Diagram: Alur Dekripsi & X-Ray Mode (Membuka Catatan)

```
[ Pengguna ]          [ Frontend UI ]             [ Backend FastAPI ]         [ SQLite DB ]
     │                       │                             │                        │
     │ 1. Klik Kartu Catatan │                             │                        │
     ├──────────────────────>│ 2. GET /api/notes/{id}      │                        │
     │                       ├────────────────────────────>│ 3. SELECT * FROM       │
     │                       │                             ├───────────────────────>│
     │                       │                             │ 4. Return Ciphertext   │
     │                       │ 5. Data Ciphertext Diterima │<───────────────────────┤
     │                       │<────────────────────────────┤                        │
     │ 6. Muncul Modal Kaca  │                             │                        │
     │    Minta Kunci        │                             │                        │
     │<──────────────────────┤                             │                        │
     │                       │                             │                        │
     │ 7. Masukkan Kunci     │                             │                        │
     ├──────────────────────>│ 8. POST /api/crypto/decrypt │                        │
     │                       │    {ciphertext, key, type}  │                        │
     │                       ├────────────────────────────>│ 9. Hitung Dekripsi     │
     │                       │ 10. Return {plaintext}      │<───────────────────────┤
     │                       │<────────────────────────────┤                        │
     │ 11. Dokumen Terbuka   │                             │                        │
     │     Rapi Terbaca      │                             │                        │
     │<──────────────────────┤                             │                        │
     │                       │                             │                        │
     │ 12. Geser X-Ray Switch│ (Beralih instan antara      │                        │
     │     ke [Ciphertext]   │  Plaintext vs Ciphertext    │                        │
     │<──────────────────────┤  tanpa panggil API ulang)   │                        │
```
