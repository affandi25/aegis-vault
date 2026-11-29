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
|  │  • /api/notes   : CRUD Dokumen (Create, Read List, Get Detail, Update, Delete) │  |
|  │  • /api/crypto  : Enkripsi, Dekripsi, Validasi Kunci Determinan Modulo 26       │  |
|  └──────────────────────────┬───────────────────────────────┬──────────────────────┘  |
|                             │                               │                         |
|                             ▼                               ▼                         |
|  ┌──────────────────────────────────────────────┐ ┌────────────────────────────────┐  |
|  │ CORE CRYPTOGRAPHIC ENGINE                    │ │ DATA ACCESS LAYER (ORM)        │  |
|  │  • Level 1: Caesar Cipher Module             │ │  • SQLAlchemy Models           │  |
|  │  • Level 2: Vigenère Cipher Module           │ │  • Pydantic Validation Schemas │  |
|  │  • Level 3: Playfair Cipher Module           │ └────────────────┬───────────────┘  |
|  │  • Level 4: Hill Cipher Module (Matrix 2x2)  │                  │                  |
|  └──────────────────────────────────────────────┘                  │                  |
+--------------------------------------------------------------------┼------------------+
                                                                     │
                                                                     ▼
+---------------------------------------------------------------------------------------+
|                                  STORAGE TIER                                         |
|                             (PostgreSQL: aegis_vault)                                 |
|                                                                                       |
|  ┌─────────────────────────────────────────────────────────────────────────────────┐  |
|  │ TABEL: vault_notes                                                              │  |
|  │  • id (UUID Primary Key: gen_random_uuid())                                     │  |
|  │  • title (Judul Dokumen)                                                        │  |
|  │  • category (Kategori: Intel, Server, Finansial, Personal)                       │  |
|  │  • security_level ('LEVEL_1' | 'LEVEL_2' | 'LEVEL_3' | 'LEVEL_4')               │  |
|  │  • cipher_type ('CAESAR' | 'VIGENERE' | 'PLAYFAIR' | 'HILL')                     │  |
|  │  • ciphertext (ISI CATATAN MURNI TERENKRIPSI)                                   │  |
|  │  • key_hint (Petunjuk kunci opsional)                                           │  |
|  │  • is_pinned (Status tampil di sticky baris atas)                               │  |
|  │  • created_at & updated_at (TIMESTAMPTZ)                                        │  |
|  │                                                                                 │  |
|  │  ⚠️ PERHATIAN ARSITEKTUR ZERO-KNOWLEDGE:                                        │  |
|  │  Kunci asli (shift, keyword, matrix) TIDAK PERNAH disimpan di database!         │  |
|  └─────────────────────────────────────────────────────────────────────────────────┘  |
+---------------------------------------------------------------------------------------+
```

---

## 2. Sequence Diagram: Alur Data Enkripsi (Menyimpan Catatan)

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

## 3. Sequence Diagram: Alur Dekripsi & X-Ray Mode (Membuka Catatan)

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
