# Ringkasan Pembagian Peran Arsitektur Sistem
**Proyek**: AegisVault (Classified Document Hub)

Dokumen ini adalah acuan mutlak agar sistem tidak tumpang tindih dan terstruktur rapi.

---

## 1. Peran Murni Backend (Python 3.14 + FastAPI + PostgreSQL)
Backend adalah **satu-satunya pusat kebenaran data dan logika kriptografi**:
* **Letak**: Folder `backend/`
* **Port**: `http://127.0.0.1:8000`
* **Tanggung Jawab**:
  1. **Logika Matematis 4 Cipher**: Seluruh rumus enkripsi & dekripsi (Caesar, Vigenère, Playfair, Hill) **HANYA BERADA DI SINI** (`backend/app/ciphers/`).
  2. **Database PostgreSQL**: Menyimpan data catatan ke database `aegis_vault` di port 5432.
  3. **Zero-Knowledge Principle**: Database **HANYA MENYIMPAN CIPHERTEXT**. Kunci rahasia milik pengguna TIDAK PERNAH disimpan.
  4. **Autentikasi & Kepemilikan Data**:
      * `POST /api/auth/register`: Membuat akun baru (username + password). Password disimpan sebagai **PBKDF2-HMAC-SHA256 + salt acak**; password mentah tidak pernah disimpan.
      * `POST /api/auth/login`: Memverifikasi password dan mengembalikan **JWT** (masa aktif 8 jam).
      * `GET /api/auth/me`: Memeriksa token yang masih berlaku.
      * Setiap catatan punya `owner_id`. Semua endpoint `/api/notes` **wajib menyertakan header `Authorization: Bearer <token>`** dan hanya mengembalikan catatan milik user yang login.
  5. **Menyediakan REST API**:
     * `POST /api/crypto/encrypt`: Menerima teks & kunci -> Mengembalikan ciphertext.
     * `POST /api/crypto/decrypt`: Menerima ciphertext & kunci user -> Mengembalikan plaintext jika kunci benar.
     * `GET /api/crypto/random-hill-key`: Menghasilkan matriks kunci 2x2 yang valid.
     * `GET /api/notes`: Mengambil daftar catatan dari PostgreSQL.
     * `POST /api/notes`: Menyimpan catatan baru ke PostgreSQL.
     * `DELETE /api/notes/{id}`: Menghapus catatan dari PostgreSQL.

---

## 2. Peran Murni Frontend (React + Vite + Tailwind CSS)
Frontend adalah **antarmuka visual pengguna (UI/UX)** tanpa logika kriptografi mandiri:
* **Letak**: Folder `frontend/`
* **Port**: `http://localhost:5173`
* **Tanggung Jawab**:
  1. **Visual Fullscreen NoteWise Dark Glassmorphism**: Menampilkan antarmuka 1 layar penuh (edge-to-edge) bernuansa kaca gelap transparan (*dark obsidian glassmorphism*) dengan curled sticky notes berwarna cerah per level dan ambient glow, persis acuan desain NoteWise.
  2. **Kartu Berwarna Cerah Khas Tingkat Level**:
     * 🟢 **Level 1 (Caesar)**: Kartu berwarna **Emerald Green Gradient**
     * 🔵 **Level 2 (Vigenère)**: Kartu berwarna **Sky Cyan Gradient**
     * 🟣 **Level 3 (Playfair)**: Kartu berwarna **Violet Purple Gradient**
     * 🔴 **Level 4 (Hill)**: Kartu berwarna **Rose Crimson Gradient**
     *(Kartu TIDAK ABU-ABU POLOS, melainkan berwarna cerah sesuai levelnya!)*
  3. **Form Pembuat Catatan**: Menangkap input judul, isi, dan kunci dinamis (slider pergeseran, kata sandi, atau matriks).
  4. **Layar Login / Registrasi**: Modal kaca gelap yang meminta username + password. Token JWT disimpan di `localStorage` dan ditempel otomatis ke setiap permintaan API. Bila token kedaluwarsa (`401`), layar otomatis kembali ke form login.
  5. **Modal Dekripsi Sejati**: Dokumen terkunci rapat. User **wajib memasukkan kunci** untuk membuka. Frontend menembak API backend untuk meminta dekripsi.
  6. **Saklar X-Ray Switch**: Memperlihatkan perbedaan teks asli terdekripsi vs teks terenkripsi di PostgreSQL.
  7. **Wadah Kaca Berbingkai 3D (Glass Card Tray - Opsi A)**: Wadah lempeng kaca melayang (lebar penuh 100%, tinggi dinamis mengikuti baris kartu) yang membungkus daftar dokumen dengan bingkai kaca kristal dan status keamanan.
