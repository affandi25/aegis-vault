# 🛡️ AegisVault — Classified Substitution Cryptography Workspace
**Mata Kuliah**: Pengantar Keamanan Siber (Semester 5)  
**Author**: Fandi  
**Arsitektur**: NoteWise 3D Dark Glassmorphism (React 19 + Tailwind v4) + FastAPI (Python 3.14) + PostgreSQL 17  

---

## 🌟 Ringkasan Proyek

**AegisVault** adalah aplikasi brankas catatan rahasia (*secret document vault*) dengan antarmuka futuristik **NoteWise 3D Dark Glassmorphism**. Aplikasi ini mengimplementasikan **4 Algoritma Kriptografi Substitusi Klasik**:

1. 🟢 **Level 1 (Restricted) — Caesar Cipher**: Pergeseran alfabet mod 26 dengan slider visual real-time line tracking.
2. 🔵 **Level 2 (Confidential) — Vigenère Cipher**: Enkripsi polialfabatik periodik berbasis kata sandi huruf.
3. 🟣 **Level 3 (Secret) — Playfair Cipher**: Matriks kunci 5x5, pemisahan digraf dengan substitusi pasangan huruf, peleburan huruf `J -> I`.
4. 🔴 **Level 4 (Top Secret) — Hill Cipher**: Kriptografi matriks aljabar linier mod 26 (dimensi 2x2 & 3x3), invers matriks modulo 26, dan generator matriks acak yang dijamin valid $\gcd(\det, 26) = 1$.

---

## 🔒 Prinsip Arsitektur Keamanan Siber (Zero-Knowledge)

* **Autentikasi & Kepemilikan Brankas**: Setiap catatan dimiliki satu akun. Login memakai **JWT** (masa aktif 8 jam); password disimpan sebagai **PBKDF2-HMAC-SHA256 + salt acak**, bukan teks mentah. Catatan milik user lain dijawab `404` agar keberadaannya tidak bocor.
* **Separation of Concerns**: Frontend murni menangani estetika antarmuka (UI/UX). **Nol baris kode kriptografi di frontend**.
* **Zero-Knowledge Storage**: PostgreSQL **HANYA menyimpan Ciphertext**. Plaintext dan kunci pengguna **TIDAK PERNAH** disimpan di database.
* **True Key Verification (SHA-256)**: Sistem memverifikasi kecocokan kunci secara kriptografis menggunakan *one-way hash*. Jika kunci salah, akses didekripsi ditolak keras (`403 Forbidden`).
* **Dua Lapis Kunci**: Password akun menentukan **siapa yang melihat daftar catatan**; passkey per-catatan menentukan **siapa yang bisa membuka isinya**. Keduanya terpisah.
* **Futuristic X-Ray Switch**: Memperlihatkan perbandingan langsung antara *Plaintext Asli* vs *Ciphertext Mentah* yang tersimpan di PostgreSQL.

---

## 🚀 Panduan Menjalankan Aplikasi

### Cara 1: Menjalankan Lokal (Development)

#### 1. Persiapan Backend
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env      # lalu isi JWT_SECRET dengan nilai acak
python -m uvicorn app.main:app --reload --port 8000
```
* API Server: `http://127.0.0.1:8000`
* Swagger UI Docs: `http://127.0.0.1:8000/docs`

Variabel lingkungan yang dipakai (lihat `backend/.env.example`):
| Variabel | Default | Keterangan |
|---|---|---|
| `DATABASE_URL` | PostgreSQL lokal | Kosongkan untuk fallback ke SQLite |
| `JWT_SECRET` | nilai demo | **Wajib diganti** sebelum demo/deploy |
| `JWT_EXPIRE_HOURS` | `8` | Umur token login |
| `ALLOW_SIGNUP` | `1` | Set `0` untuk menutup pendaftaran saat demo |
| `ADMIN_RESET_TOKEN` | kosong | Token operator untuk reset password user. Kosong berarti fitur nonaktif |
| `CORS_ALLOW_ORIGINS` | `http://localhost:5173,...` | Origin frontend yang diizinkan |

> ⚠️ **Database lama**: skema baru menambah tabel `users` dan kolom `vault_notes.owner_id`.
> `create_all()` tidak mengubah tabel yang sudah ada. Reset dulu salah satunya:
> `DROP TABLE IF EXISTS vault_notes CASCADE; DROP TABLE IF EXISTS users CASCADE;`
> atau hapus `backend/vault.db` bila memakai SQLite. Data demo akan hilang.

#### 2. Persiapan Frontend
Buka terminal baru di root proyek:
```bash
npm run dev
```
* Buka browser di: `http://localhost:5173`

---

### Cara 2: Menjalankan dengan Docker (1 Perintah Siap Pakai)
Pastikan Docker Desktop aktif di laptopmu:
```bash
docker compose up --build -d
```
Seluruh service (PostgreSQL + FastAPI + Nginx Frontend) akan otomatis terpasang dan langsung bisa diakses di `http://localhost:5173`.

---

## 🔑 Reset Password (Operator)

Tidak ada tombol "lupa password" di aplikasi, karena tanpa email atau pertanyaan keamanan tidak ada cara memverifikasi pemilik akun. Reset dilakukan operator lewat token di `.env` root:

```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"   # isi ke ADMIN_RESET_TOKEN
docker compose up -d backend
```

```bash
curl -X POST http://127.0.0.1:8000/api/auth/admin-reset-password \
  -H "Content-Type: application/json" \
  -H "X-Admin-Token: <ADMIN_RESET_TOKEN>" \
  -d '{"username":"diki","new_password":"passwordBaru123"}'
```

* Token kosong di `.env` berarti endpoint nonaktif dan selalu menjawab `403`.
* Token dibandingkan dengan `hmac.compare_digest`; salah token juga `403`.
* Akun tidak ditemukan dijawab `404`, password minimal 8 karakter (`422` bila kurang).
* Token JWT lama tetap berlaku sampai kedaluwarsa (8 jam); reset password tidak memaksa logout.
* Alternatif tanpa HTTP: `tools/reset_password.py` (butuh akses database langsung).

---

## 🧪 Pengujian Unit Test (Pytest)
Untuk mendemonstrasikan ke dosen penguji bahwa 4 algoritma substitusi 100% akurat
dan isolasi data antar akun berjalan:
```bash
cd backend
python -m pytest tests -v
```
* `tests/test_ciphers.py`: 15 test algoritma cipher.
* `tests/test_auth.py`: 15 test registrasi, login, kepemilikan catatan, pembatasan `/api/crypto`, dan reset password admin
  (user B tidak bisa membaca atau menghapus catatan user A).
*(Total: 30/30 unit test LULUS)*

---

## 📁 Struktur Direktori
```text
projek subtitution chipher/
├── backend/
│   ├── app/
│   │   ├── ciphers/          # 4 Modul Matematika Cipher Python Murni
│   │   ├── routers/          # Endpoint REST API (auth.py, crypto.py, notes.py)
│   │   ├── security.py       # PBKDF2 password hashing + JWT + get_current_user
│   │   ├── database.py       # Engine PostgreSQL + SQLite Fallback
│   │   ├── models.py         # SQLAlchemy ORM (users, vault_notes)
│   │   ├── schemas.py        # Validasi Pydantic
│   │   └── main.py           # Entrypoint FastAPI & CORS
│   ├── tests/                # Test Suite Pytest (cipher + auth)
│   ├── .env.example          # Contoh konfigurasi environment
│   └── init_db.sql           # Skrip Blueprint Database PostgreSQL
├── frontend/
│   ├── src/
│   │   ├── components/       # Komponen NoteWise 3D Glassmorphism
│   │   ├── services/         # API Client HTTP Fetch ke FastAPI
│   │   └── App.jsx           # Root Layout Workspace + Gate Login
│   └── package.json
├── docs/                     # Dokumentasi Spesifikasi & Milestone
└── docker-compose.yml        # Konfigurasi Multi-Container Docker
```
