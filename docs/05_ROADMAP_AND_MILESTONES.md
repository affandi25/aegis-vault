# 05. Roadmap & Implementation Milestones (5 Tahap Ringan)
**Proyek**: AegisVault (Classified Document Hub)  
**Alur Kerja**: Frontend UI First -> Backend Python & PostgreSQL -> Integrasi Penuh

---

## 🎨 TAHAP 1: Frontend - Layout 3D Glassmorphism & Empty State Brankas
- [x] 1. Inisialisasi React (Vite) di `frontend/`, Tailwind CSS v4, dan Lucide Icons.
- [x] 2. Konfigurasi tema **3D Cyber-Glassmorphism** (refraksi tebal `blur(48px)`, border 3D berkilau, ambient glow).
- [x] 3. Komponen Sidebar Kaca (filter level L1 s/d L4) & Top Bar (pencarian + tombol Catatan Baru).
- [x] 4. **Ketentuan Kartu & Empty State**:
  - Brankas dalam kondisi **murni kosong** di awal (*Empty State* folder minimalis).
  - Kartu dokumen baru HANYA muncul ketika pengguna telah menyimpan catatan.
  - Bentuk dan warna kartu dokumen: Mengadopsi gradasi warna cerah mencolok sesuai tingkat level (bukan kaca polos abu-abu):
    - 🟢 **Level 1 (Caesar)**: Emerald Green Gradient
    - 🔵 **Level 2 (Vigenère)**: Sky Cyan Gradient
    - 🟣 **Level 3 (Playfair)**: Violet Purple Gradient
    - 🔴 **Level 4 (Hill)**: Rose Crimson Gradient
- 🛑 **GATE KONFIRMASI TAHAP 1**: Fandi memeriksa tampilan visual di browser (`http://localhost:5173`).

---

## 📝 TAHAP 2: Frontend - Form Catatan Baru & Modal Dekripsi (Gembok Kunci & X-Ray)
- [x] 1. Modal Kaca "Catatan Baru" dengan pemilih 4 level interaktif.
- [x] 2. Input kunci dinamis otomatis beradaptasi (slider Caesar dengan garis hijau dinamis, kata sandi Vigenère/Playfair, grid matriks Hill).
- [x] 3. Modal Dekripsi Sejati:
  - Dokumen terkunci rapat, meminta user memasukkan kunci rahasia.
  - Saklar futuristik **X-Ray Switch** (`[ Plaintext Asli ] <──> [ X-Ray Ciphertext ]`).
  - Tombol hapus dokumen.
- 🛑 **GATE KONFIRMASI TAHAP 2**: Fandi mencoba seluruh interaksi form dan modal di browser.

---

## 🧠 TAHAP 3: Backend - 4 Modul Kriptografi Python Murni & Unit Test
- [x] 1. Setup direktori `backend/` dan `requirements.txt`.
- [x] 2. Implementasi 4 modul algoritma murni Python di `backend/app/ciphers/`:
  - `caesar.py`: Enkripsi & dekripsi mod 26 (spasi/tanda baca utuh).
  - `vigenere.py`: Enkripsi & dekripsi kata kunci periodik.
  - `playfair.py`: Matriks 5x5, pemisahan digraf dengan X, aturan J->I.
  - `hill.py`: Perkalian matriks mod 26 (2x2 & 3x3), invers matriks mod 26, generator kunci valid acak.
- [x] 3. Pengujian otomatis unit test (`pytest`) menguji contoh kasus dari slide materi kuliah (100% lulus).
- 🛑 **GATE KONFIRMASI TAHAP 3**: Tunjukkan hasil lulus unit test kepada Fandi.

---

## 🗄️ TAHAP 4: Backend - Database PostgreSQL & REST API FastAPI
- [x] 1. Koneksi ke database PostgreSQL `aegis_vault` di port 5432 (dengan auto-fallback ke SQLite).
- [x] 2. Model ORM tabel `vault_notes` (Zero-Knowledge: HANYA menyimpan ciphertext).
- [x] 3. Router REST API:
  - `POST /api/crypto/encrypt` & `POST /api/crypto/decrypt`
  - `GET /api/crypto/random-hill-key`
  - CRUD `POST /api/notes`, `GET /api/notes`, `DELETE /api/notes/{id}`
- [x] 4. Verifikasi endpoint di Swagger UI (`http://127.0.0.1:8000/docs`).
- 🛑 **GATE KONFIRMASI TAHAP 4**: Tunjukkan endpoint API aktif kepada Fandi.

---

## 🔗 TAHAP 5: Integrasi Penuh & Docker-Ready (Demo Presentasi)
**PRINSIP UTAMA TAHAP 5**:
* 🛑 **ZERO UI REGRESSION**: Tampilan visual NoteWise 3D Glassmorphism (6 ambient glow orbs, glass header, glass-card-tray Opsi A, curled corners) dipertahankan 100% utuh tanpa perubahan CSS/JSX sedikitpun.

- [x] 1. API Service Client di `frontend/src/services/api.js`.
- [x] 2. Integrasi logika data murni ke handler React (`App.jsx`, `NewNoteModal.jsx`, `DecryptModal.jsx`) tanpa menyentuh struktur visual.
- [x] 3. Pengujian alur utuh live bersama Fandi (Catatan baru -> Enkripsi Python -> PostgreSQL -> Dekripsi -> X-Ray).
- [x] 4. Pembuatan berkas `docker-compose.yml` (multi-container ready).
- [x] 5. Dokumentasi panduan presentasi dosen di `README.md`.
- 🏁 **SELESAI**: Proyek siap dipresentasikan.
