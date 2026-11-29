# Pembagian Tugas Arsitektur Sistem: Frontend vs Backend
**Proyek**: AegisVault (Classified Document Hub)  
**Tujuan Dokumen**: Menegaskan batas tanggung jawab (Separation of Concerns) agar tidak terjadi kebingungan fungsi.

---

## 1. Masalah yang Terjadi Sebelumnya (Kenapa Terlihat Tumpang Tindih?)
Di Tahap 2 dan 3, kita membuat fungsi enkripsi/dekripsi sementara di JavaScript (frontend) semata-mata agar Fandi bisa langsung melihat pratinjau visual sebelum backend siap. 

Hal ini menimbulkan kebingungan: *"Kenapa frontend bisa enkripsi sendiri, lalu backend gunanya untuk apa?"*

---

## 2. KESEPAKATAN TUGAS MURNI (Arsitektur Tegas & Bersih)

Mulai detik ini, seluruh duplikasi di frontend **DIHAPUS**. Pembagian tugas menjadi murni:

### A. TUGAS BACKEND (Python FastAPI + PostgreSQL) $\rightarrow$ "Otak Kriptografi & Penyimpanan"
Backend adalah **satu-satunya tempat** di mana logika dan data sebenarnya berada:
1. **Engine Kriptografi Tunggal (Single Source of Truth)**:
   * Seluruh rumus matematika 4 cipher (`caesar.py`, `vigenere.py`, `playfair.py`, `hill.py`) **HANYA DIEKSEKUSI DI PYTHON BACKEND**.
   * Frontend TIDAK BOLEH lagi mengenkripsi atau mendekripsi sendiri. Frontend harus meminta izin ke backend (`POST /api/crypto/encrypt` dan `POST /api/crypto/decrypt`).
2. **Penyimpanan Database Nyata (PostgreSQL)**:
   * Menyimpan data catatan ke tabel database PostgreSQL `vault_notes`.
   * Aturan Keamanan (*Zero-Knowledge*): Backend hanya menyimpan *ciphertext* hasil enkripsi. Kunci rahasia TIDAK PERNAH disimpan di database.
3. **Penyedia Layanan API (REST Endpoints)**:
   * Menyediakan API CRUD (Tambah, Ambil, Hapus catatan).

---

### B. TUGAS FRONTEND (React + Tailwind CSS) $\rightarrow$ "Tampilan Visual & Interaksi Kaca"
Frontend murni bertindak sebagai **antarmuka visual**:
1. **Tampilan Visual Menawan**:
   * Menampilkan tema **Glassmorphism 3D** mengambang.
   * **Warna Kartu Tegas Sesuai Level (Bukan Kaca Polos!)**:
     * 🟢 **Level 1 (Caesar)**: Kartu berwarna **Hijau Emerald Gradient**
     * 🔵 **Level 2 (Vigenère)**: Kartu berwarna **Biru Sky Cyan Gradient**
     * 🟣 **Level 3 (Playfair)**: Kartu berwarna **Ungu Violet Gradient**
     * 🔴 **Level 4 (Hill)**: Kartu berwarna **Merah Rose Crimson Gradient**
     *(Semua kartu hasil enkripsi memiliki warna cerah khas levelnya, bukan abu-abu kaca polos!)*
2. **Penangkap Input Pengguna**:
   * Menampilkan form input catatan dan input kunci dinamis (slider Caesar, kata kunci Vigenère/Playfair, matriks Hill).
3. **Penghubung ke Backend (API Consumer)**:
   * Saat user klik "Simpan" $\rightarrow$ Kirim teks & kunci ke Python Backend $\rightarrow$ Terima ciphertext $\rightarrow$ Tampilkan kartu baru.
   * Saat user klik "Buka" $\rightarrow$ Kirim ciphertext & kunci user ke Python Backend $\rightarrow$ Jika benar, tampilkan teks aslinya!

---

## 3. Diagram Alur Kerja yang Bersih

```
[ FRONTEND REACT ]                                  [ BACKEND PYTHON FASTAPI ]
       │                                                         │
       │ 1. User ketik teks & kunci                              │
       │    Klik "Simpan"                                        │
       │ ────────────────── POST /api/crypto/encrypt ──────────> │
       │                                                         │ 2. Hitung rumus di Python
       │                                                         │    (caesar/vigenere/playfair/hill)
       │                                                         │    Hasilkan CIPHERTEXT murni
       │                                                         │
       │                                                         │ 3. Simpan ke PostgreSQL
       │                                                         │    INSERT INTO vault_notes
       │ <───────────────── Response Berhasil ────────────────── │
       │                                                         │
       │ 4. Tampilkan Kartu Berwarna Cerah                       │
       │    (Hijau/Biru/Ungu/Merah sesuai Level)                 │
       │                                                         │
       │ 5. User klik "Buka" & masukkan kunci                    │
       │ ────────────────── POST /api/crypto/decrypt ──────────> │
       │                                                         │ 6. Hitung balik rumus di Python
       │ <───────────────── Kirim Hasil Plaintext ────────────── │
       │                                                         │
       │ 7. Buka gembok & tampilkan teks asli                    │
```
