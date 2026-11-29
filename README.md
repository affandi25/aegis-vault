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

* **Separation of Concerns**: Frontend murni menangani estetika antarmuka (UI/UX). **Nol baris kode kriptografi di frontend**.
* **Zero-Knowledge Storage**: PostgreSQL **HANYA menyimpan Ciphertext**. Plaintext dan kunci pengguna **TIDAK PERNAH** disimpan di database.
* **True Key Verification (SHA-256)**: Sistem memverifikasi kecocokan kunci secara kriptografis menggunakan *one-way hash*. Jika kunci salah, akses didekripsi ditolak keras (`403 Forbidden`).
* **Futuristic X-Ray Switch**: Memperlihatkan perbandingan langsung antara *Plaintext Asli* vs *Ciphertext Mentah* yang tersimpan di PostgreSQL.

---

## 🚀 Panduan Menjalankan Aplikasi

### Cara 1: Menjalankan Lokal (Development)

#### 1. Persiapan Backend
```bash
cd backend
python -m uvicorn app.main:app --reload --port 8000
```
* API Server: `http://127.0.0.1:8000`
* Swagger UI Docs: `http://127.0.0.1:8000/docs`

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

## 🧪 Pengujian Unit Test (Pytest)
Untuk mendemonstrasikan ke dosen penguji bahwa 4 algoritma substitusi 100% akurat:
```bash
python -m pytest backend/tests/test_ciphers.py -v
```
*(Hasil: 14/14 unit test 100% LULUS)*

---

## 📁 Struktur Direktori
```text
projek subtitution chipher/
├── backend/
│   ├── app/
│   │   ├── ciphers/          # 4 Modul Matematika Cipher Python Murni
│   │   ├── routers/          # Endpoint REST API (crypto.py & notes.py)
│   │   ├── database.py       # Engine PostgreSQL + SQLite Fallback
│   │   ├── models.py         # SQLAlchemy ORM (vault_notes)
│   │   ├── schemas.py        # Validasi Pydantic
│   │   └── main.py           # Entrypoint FastAPI & CORS
│   ├── tests/                # Test Suite Pytest
│   └── init_db.sql           # Skrip Blueprint Database PostgreSQL
├── frontend/
│   ├── src/
│   │   ├── components/       # Komponen NoteWise 3D Glassmorphism
│   │   ├── services/         # API Client HTTP Fetch ke FastAPI
│   │   └── App.jsx           # Root Layout Workspace
│   └── package.json
├── docs/                     # Dokumentasi Spesifikasi & Milestone
└── docker-compose.yml        # Konfigurasi Multi-Container Docker
```
