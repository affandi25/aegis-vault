# 🛡️ AegisVault — Classified Substitution Cryptography Workspace

**Mata Kuliah**: Pengantar Keamanan Siber (Semester 5)  
**Author**: Fandi  
**Stack**: React 19 + Tailwind CSS v4 (3D Dark Glassmorphism) • FastAPI (Python 3.14) • PostgreSQL (Neon Cloud / Docker PostgreSQL 17)

---

## 🌟 Ringkasan Proyek

**AegisVault** adalah aplikasi brankas catatan rahasia (*secret document vault*) berbasis web dengan antarmuka **NoteWise 3D Dark Glassmorphism**. Seluruh proses kriptografi diproses murni di backend Python dengan **4 Algoritma Substitusi Klasik**:

1. 🟢 **Level 1 (Restricted) — Caesar Cipher**: Pergeseran alfabet modulo 26 (`(P + k) mod 26`) dengan slider kunci interaktif.
2. 🔵 **Level 2 (Confidential) — Vigenère Cipher**: Enkripsi polialfabetik berbasis kata kunci huruf berulang.
3. 🟣 **Level 3 (Secret) — Playfair Cipher**: Matriks kunci 5×5 (peleburan `J -> I`), pemecahan digraf pasangan 2 huruf, dan 3 aturan geser baris/kolom/persegi panjang.
4. 🔴 **Level 4 (Top Secret) — Hill Cipher**: Kriptografi aljabar linier matriks 2×2 dan 3×3 modulo 26 dengan validasi determinan $\gcd(\det(K), 26) = 1$ dan generator matriks acak valid.

---

## 🔒 Prinsip Keamanan Siber (Zero-Knowledge)

* **Autentikasi & Isolasi Akun**: Setiap catatan terikat pada `owner_id`. Login memakai token **JWT (`HS256`)** berlaku 8 jam; password di-hash dengan **PBKDF2-HMAC-SHA256 (260.000 iterasi + salt acak 16 byte)**. Permintaan ke catatan milik akun lain dijawab `404 Not Found`.
* **Separation of Concerns**: Frontend murni menangani tampilan UI/UX (`React 19`). **Nol logika kriptografi di browser**.
* **Zero-Knowledge Storage**: Database hanya menyimpan `ciphertext` dan sidik jari passkey (`key_hash` SHA-256). Plaintext dan kunci catatan tidak pernah disimpan di tabel database.
* **True Key Verification**: Membuka catatan mencocokkan hash passkey terlebih dahulu (`403 Forbidden` bila salah).
* **X-Ray Switch**: Perbandingan langsung antara hasil dekripsi (*Plaintext*) dan data sandi (*Ciphertext*) di database.

---

## 🚀 Panduan Menjalankan Proyek (Docker — Rekomendasi)

### Prasyarat
* **Docker Desktop** sudah terpasang dan dalam keadaan menyala (*Running*).
* **Git** untuk clone repository.

### 1. Clone Repository
```bash
git clone https://github.com/affandi25/aegis-vault.git
cd aegis-vault
```

### 2. Konfigurasi `.env` (Pilih Salah Satu)
* **Opsi A — Otomatis (Database Docker Lokal):**  
  Jika langsung menjalankan `start.bat` di Windows, file `.env` akan **otomatis dibuat** dari `.env.example` lengkap dengan `JWT_SECRET` acak dan memakai database PostgreSQL lokal bawaan Docker (`aegis_db`).
* **Opsi B — Terhubung ke Database Cloud Bersama (Neon PostgreSQL):**  
  Salin `.env.example` menjadi `.env`, isi `JWT_SECRET` acak, lalu tempelkan `DATABASE_URL` Neon dari tim pada baris `DATABASE_URL=`:
  ```bash
  cp .env.example .env
  ```

### 3. Nyalakan Aplikasi
* **Windows (1 Klik)**: klik ganda file **`start.bat`** di folder root proyek.
* **Terminal (Windows / macOS / Linux)**:
  ```bash
  docker compose up -d --build
  ```

Setelah container selesai berjalan, buka browser:
* **Aplikasi Web**: `http://localhost:5173`
* **API Docs (Swagger UI)**: `http://127.0.0.1:8000/docs`

> 💡 **Baru pertama kali menjalankan?** Anda bisa langsung masuk memakai **Akun Demo** di bawah (otomatis terisi dari `backend/init_db.sql`), atau klik **"Belum punya akun? Daftar di sini"** untuk membuat akun baru (username 3–32 karakter, password minimal 8 karakter).

### 4. Mematikan Server Docker
```bash
docker compose down
```
*(Data database lokal tetap aman tersimpan selama tidak menambahkan flag `-v`.)*

---

## 🧪 Akun Demo & Kunci Contoh (Siap Uji Setelah Clone)

Saat Docker dijalankan pertama kali dengan database lokal bawaan (`aegis_db`), `backend/init_db.sql` otomatis mengisi 1 akun demo beserta 4 contoh catatan terenkripsi:

* **Username**: `demo`
* **Password**: `DemoAegis123`

| Catatan Demo | Algoritma | Kunci Passkey Pembuka |
|---|---|---|
| Level 1: Uji Coba Caesar | Caesar Cipher | `3` |
| Level 2: Laporan Vigenere | Vigenère Cipher | `CYBER` |
| Level 3: Sandi Playfair 5x5 | Playfair Cipher | `MONARCHY` |
| Level 4: Matriks Hill 2x2 | Hill Cipher (`2×2`) | `[[3, 3], [2, 5]]` |

---

## 🛠️ Mode Alternatif: Menjalankan Lokal Tanpa Docker (Cadangan)

Gunakan cara ini hanya jika perangkat tidak memiliki Docker Desktop (misalnya PC lab):

1. **Siapkan `.env`**: salin `.env.example` menjadi `.env` di root proyek, lalu isi `JWT_SECRET` (dan `DATABASE_URL` jika memakai PostgreSQL/Neon; jika kosong/offline otomatis memakai SQLite `vault.db`).
2. **Install dependensi**:
   ```bash
   pip install -r backend/requirements.txt
   npm install
   npm --prefix frontend install
   ```
3. **Jalankan Backend & Frontend bersamaan**:
   ```bash
   npm run dev
   ```

---

## ⚙️ Variabel Lingkungan (`.env`)

| Variabel | Default | Keterangan |
|---|---|---|
| `DATABASE_URL` | Kosong (Docker DB lokal) | Isi dengan URL PostgreSQL Neon jika ingin memakai database cloud |
| `JWT_SECRET` | Wajib diisi | Kunci rahasia token login (`python -c "import secrets; print(secrets.token_urlsafe(48))"`) |
| `JWT_EXPIRE_HOURS` | `8` | Masa berlaku token JWT (jam) |
| `ALLOW_SIGNUP` | `1` | Set `0` untuk menutup pendaftaran akun baru |
| `ADMIN_RESET_TOKEN` | Kosong (nonaktif) | Token operator untuk endpoint reset password admin |
| `CORS_ALLOW_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Origin frontend yang diizinkan mengakses backend |

---

## 🔑 Reset Password (Operator)

Aplikasi tidak menyediakan fitur *lupa password* mandiri demi kesederhanaan verifikasi tanpa email. Operator dapat mereset password user lewat token di `.env` (`ADMIN_RESET_TOKEN`) melalui endpoint `POST /api/auth/admin-reset-password` dengan header `X-Admin-Token`, atau lewat CLI `tools/reset_password.py`.

---

## 📁 Struktur Direktori

```text
aegis-vault/
├── backend/
│   ├── app/
│   │   ├── ciphers/           # 4 Algoritma Cipher Python murni + komentar edukasi
│   │   │   ├── caesar.py
│   │   │   ├── vigenere.py
│   │   │   ├── playfair.py
│   │   │   └── hill.py
│   │   ├── routers/           # Endpoint REST API (auth.py, crypto.py, notes.py)
│   │   ├── database.py        # Koneksi Neon / Docker PostgreSQL + SQLite fallback
│   │   ├── models.py          # Model SQLAlchemy (users, vault_notes)
│   │   ├── schemas.py         # Validasi input/output Pydantic
│   │   ├── security.py        # PBKDF2 hashing, JWT auth, SHA-256 key_hash
│   │   └── main.py            # Entrypoint FastAPI & CORS
│   ├── Dockerfile
│   ├── init_db.sql            # Skema DDL PostgreSQL
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/        # Modal Auth, Buat Catatan, Dekripsi, Card, Sidebar
│   │   ├── data/              # Definisi Level Keamanan 1–4
│   │   ├── services/api.js    # HTTP client ke FastAPI + JWT token store
│   │   └── App.jsx            # Workspace utama & manajemen sesi
│   ├── Dockerfile
│   └── package.json
├── tools/                     # Skrip utilitas operator (reset password, migrasi catatan)
├── docs/                      # Dokumentasi spesifikasi & arsitektur
├── .env.example               # Template konfigurasi environment
├── docker-compose.yml         # Orkestrasi db, backend, dan frontend
├── neon.ts                    # Konfigurasi branch Neon
└── start.bat                  # Launcher 1-klik Docker Compose (Windows)
```
