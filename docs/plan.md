# AegisVault: Master Execution Plan (5 Tahap Ringan)
**Author**: Fandi & Antigravity  
**Prinsip Utama**:
1. **Frontend Murni UI**: Hanya mengurus tampilan 3D Glassmorphism, kartu berwarna cerah per level, form input, dan modal pembuka gembok. TIDAK ADA RUMUS KRIPTOGRAFI di Frontend.
2. **Backend Murni Otak Kriptografi & Data**: Satu-satunya tempat rumus 4 cipher Python dan penyimpanan PostgreSQL.
3. **Kondisi Awal Brankas**: Bersih murni kosong (*Empty State*). Kartu dokumen HANYA muncul setelah pengguna menyimpan catatan.
4. **Bentuk & Warna Kartu**: Mengadopsi gradasi warna cerah mencolok per level (Emerald, Sky, Violet, Rose) dengan efek sudut melipat (*curled sticky note*), BUKAN kaca polos abu-abu.
5. **Eksekusi Bertahap (Frontend First)**: Dikerjakan langkah demi langkah secara ringan, wajib konfirmasi di setiap akhir tahap.

---

## 🚀 5 Tahapan Eksekusi Ringan

### 🎨 TAHAP 1: Frontend - Layout 3D Glassmorphism & Empty State Brankas
- [x] **Langkah 1.1**: Setup proyek React (Vite) di `frontend/`, instalasi Tailwind CSS v4, dan Lucide Icons.
- [x] **Langkah 1.2**: Konfigurasi tema **Fullscreen NoteWise Dark Glassmorphism** (1 layar penuh edge-to-edge, dark obsidian glass, ambient glow tebal, Sidebar & Header kaca 3D blur-52px).
- [x] **Langkah 1.3**: Komponen Sidebar Kaca (filter level L1 s/d L4) & Top Bar Header Kaca 3D (pencarian + tombol Catatan Baru).
- [x] **Langkah 1.4**: **Tampilan Brankas Kosong (Empty State) & Wadah Kaca Berbingkai**:
  - Wadah lempeng kaca berbingkai 3D (`glass-card-tray`) Opsi A (lebar 100%, tinggi dinamis mengikuti baris kartu).
  - Seluruh kartu dokumen memiliki lekukan sudut melipat 3D (*curled corner*) khas NoteWise.
- 🛑 **GATE KONFIRMASI TAHAP 1**: Fandi memeriksa tampilan visual di browser (`http://localhost:5173`).

---

### 📝 TAHAP 2: Frontend - Form Catatan Baru & Modal Dekripsi (Gembok Kunci & X-Ray)
- [x] **Langkah 2.1**: Buat Modal Kaca "Catatan Baru" dengan pemilih 4 level interaktif.
- [x] **Langkah 2.2**: Input kunci dinamis otomatis beradaptasi (slider Caesar dengan garis hijau dinamis yang mengikuti tombol, kata sandi Vigenère/Playfair, grid matriks Hill).
- [x] **Langkah 2.3**: Buat Modal Dekripsi Sejati:
  - Dokumen terkunci rapat, meminta user memasukkan kunci rahasia untuk membuka.
  - Saklar futuristik **X-Ray Switch** (`[ Plaintext Asli ] <──> [ X-Ray Ciphertext ]`).
  - Tombol hapus dokumen.
- 🛑 **GATE KONFIRMASI TAHAP 2**: Fandi mencoba seluruh interaksi form dan modal di browser.

---

### 🧠 TAHAP 3: Backend - 4 Modul Kriptografi Python Murni & Unit Test
- [x] **Langkah 3.1**: Setup direktori `backend/` dan `requirements.txt`.
- [x] **Langkah 3.2**: Implementasi 4 modul algoritma murni Python di `backend/app/ciphers/`:
  - `caesar.py`: Enkripsi & dekripsi mod 26 (spasi/tanda baca utuh).
  - `vigenere.py`: Enkripsi & dekripsi kata kunci periodik.
  - `playfair.py`: Matriks 5x5, pemisahan digraf dengan X, aturan J->I.
  - `hill.py`: Perkalian matriks mod 26 (2x2 & 3x3), invers matriks mod 26, generator kunci valid acak.
- [x] **Langkah 3.3**: Pengujian otomatis unit test (`pytest`) menguji seluruh contoh di slide materi perkuliahan (100% lulus).
- 🛑 **GATE KONFIRMASI TAHAP 3**: Tunjukkan hasil lulus unit test kepada Fandi.

---

### 🗄️ TAHAP 4: Backend - Database PostgreSQL & REST API FastAPI
- [x] **Langkah 4.1**: Koneksi ke database PostgreSQL `aegis_vault` di port 5432 (dengan auto-fallback ke SQLite).
- [x] **Langkah 4.2**: Model ORM tabel `vault_notes` (Zero-Knowledge: HANYA menyimpan ciphertext).
- [x] **Langkah 4.3**: Router REST API:
  - `POST /api/crypto/encrypt` & `POST /api/crypto/decrypt`
  - `GET /api/crypto/random-hill-key`
  - CRUD `POST /api/notes`, `GET /api/notes`, `DELETE /api/notes/{id}`
- [x] **Langkah 4.4**: Verifikasi endpoint di Swagger UI (`http://127.0.0.1:8000/docs`).
- 🛑 **GATE KONFIRMASI TAHAP 4**: Tunjukkan endpoint API aktif kepada Fandi.

---

### 🔗 TAHAP 5: Integrasi Penuh & Docker-Ready (Demo Presentasi)
**PRINSIP UTAMA TAHAP 5**:
* 🛑 **ZERO UI REGRESSION (Dilarang Mengubah Tampilan Visual UI)**: 
  Seluruh elemen visual NoteWise 3D Glassmorphism (6 titik ambient glow orbs tebal, `glass-header-dark`, `glass-workspace-dark`, `glass-card-tray` Opsi A, curled sticky notes, dan specular light bevel) **DIJAMIN 100% UTUH DAN TIDAK BOLEH BERUBAH 1 PIXEL PUN**.
* Integrasi HANYA menyentuh fungsi logika JavaScript di dalam handler (`handleSaveNewNote`, `fetchNotes`, `handleAttemptUnlock`, `handleDelete`), TANPA menyentuh struktur JSX, class Tailwind, atau layout visual.

- [ ] **Langkah 5.1**: API Service Client di `frontend/src/services/api.js` (Menyediakan fungsi fetch ke backend).
- [ ] **Langkah 5.2**: Integrasi Logika Data Murni (Tanpa Sentuh JSX/CSS):
  - `App.jsx`: Mengambil catatan awal dari PostgreSQL saat mount (`useEffect`), menyimpan catatan ke state tanpa merubah struktur header atau ambient glow.
  - `NewNoteModal.jsx`: Tombol "Simpan" menembak `api.encrypt()` lalu `api.createNote()` sebelum menutup modal.
  - `DecryptModal.jsx`: Tombol "Buka Brankas" menembak `api.decrypt()`, tombol "Hapus" menembak `api.deleteNote()`.
- [ ] **Langkah 5.3**: Pengujian Alur Utuh Bersama Fandi di Browser:
  - Buat catatan -> Tersimpan di PostgreSQL -> Buka brankas dengan kunci -> Teks asli terbuka.
- [ ] **Langkah 5.4**: Pembuatan berkas `docker-compose.yml` (PostgreSQL + FastAPI + Vite).
- [ ] **Langkah 5.5**: Dokumentasi panduan presentasi dosen di `README.md`.
- 🏁 **SELESAI**: Proyek siap dipresentasikan dengan nilai maksimal.
