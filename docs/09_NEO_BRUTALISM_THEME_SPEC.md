# 09. Neo-Brutalism Dual-Theme Design & Implementation Guide
**Proyek**: AegisVault (Classified Substitution Cryptography Workspace)  
**Author**: Fandi & Antigravity  
**Status**: Blueprint Siap Review (Belum Dieksekusi ke Kode)

---

## 1. Tujuan & Prinsip Utama

Menambahkan fitur **Theme Switcher** di **Header Top Bar** yang memungkinkan pengguna beralih secara instan antara dua dunia visual yang kontras namun sama-sama terstruktur:

1. **Dark Glassmorphism (Default)**: Tampilan *NoteWise 3D Dark Obsidian Glass* yang sudah ada saat ini.
2. **Neo-Brutalism Multi-Warna**: Tampilan *bold, raw, high-contrast* berpalet inti **Putih (`#FFFFFF`)**, **Hitam (`#111827`)**, dan **Hijau Lime (`#C7F000`)**, dengan kartu dokumen Level 1–4 tetap memiliki warna solid datar (*flat solid*) per level agar identifikasi algoritma kriptografi tetap cepat.

### 🛑 Aturan Mutlak: ZERO UI REGRESSION
* Seluruh aturan tampilan Neo-Brutalism **WAJIB** diisolasi di bawah satu class root: **`body.theme-brutalism`**.
* Preferensi tema disimpan di `localStorage` dengan key `aegis_theme` (`'dark'` | `'brutalism'`).
* Saat mode berada di **`dark`**, tampilan Dark Glassmorphism (6 ambient glow orbs, `blur(52px)`, specular bevel, curled sticky notes) **TIDAK BOLEH BERUBAH 1 PIXEL PUN**.

---

## 2. Arsitektur Design Tokens (3-Layer)

### A. Primitive Tokens (Palet Warna Inti)
| Token | Hex | Peran |
|---|---|---|
| `--nb-white` | `#FFFFFF` | Permukaan panel utama (Sidebar, Header, Tray, Modal, Input) |
| `--nb-paper` | `#F8FAFC` | Kanvas latar belakang area kerja (*workspace*) |
| `--nb-ink` | `#111827` | Teks utama, seluruh garis border tebal, dan *hard offset shadow* |
| `--nb-lime` | `#C7F000` | Warna aksen elektrik utama (CTA, menu aktif, highlight fokus) |
| `--nb-muted` | `#4B5563` | Teks sekunder (sublabel, metadata waktu, placeholder) |

### B. Level Card Flat Solid Tokens (Opsi B — Multi-Warna Datar)
Semua kartu level menggunakan warna solid datar (**0% gradasi, 0% blur**) dengan teks **`#111827`** (rasio kontras > 9:1, lulus WCAG AAA):

| Level | Algoritma | Warna Dasar Kartu | Badge / Label |
|---|---|---|---|
| **Level 1** | Caesar Cipher | `#C7F000` *(Electric Lime)* | Latar `#111827`, Teks `#C7F000` |
| **Level 2** | Vigenère Cipher | `#7DD3FC` *(Flat Sky Cyan)* | Latar `#111827`, Teks `#FFFFFF` |
| **Level 3** | Playfair Cipher | `#D8B4FE` *(Flat Pop Violet)* | Latar `#111827`, Teks `#FFFFFF` |
| **Level 4** | Hill Cipher | `#FDA4AF` *(Flat Pop Rose)* | Latar `#111827`, Teks `#FFFFFF` |

### C. Geometri, Bayangan, & Gerak (Brutalist Physics)
* **Blur & Glow**: `backdrop-filter: none !important;` dan semua 6 *ambient glow orbs* disembunyikan (`display: none`).
* **Ketebalan Border**:
  * Struktur besar (Sidebar, Header, Tray, Modal): `3px solid #111827`
  * Komponen interaktif (Kartu, Tombol, Input): `2px solid #111827`
* **Hard Offset Shadow** (tanpa blur radius `0px`):
  * Tombol & Input: `3px 3px 0px #111827`
  * Kartu Dokumen Biasa: `4px 4px 0px #111827`
  * Kartu Sematan (*Pinned*) & Tray: `6px 6px 0px #111827`
  * Modal Dialog: `8px 8px 0px #111827`
* **Sudut (*Border Radius*)**: Tegas & mekanikal (`6px`–`8px` untuk kartu/tombol, `0px` untuk pemisah panel Sidebar/Header).
* **Tactile Press Interaction**:
  * Saat tombol/kartu di-hover: naik sedikit (`translate(-2px, -2px)`) dan shadow bertambah `2px`.
  * Saat diklik (`:active`): turun masuk ke bayangan (`translate(2px, 2px)`, `box-shadow: 1px 1px 0px #111827`), memberikan sensasi tombol mekanis fisik.

---

## 3. Pemetaan Perubahan Per Komponen

### 1. Tombol Ganti Tema (Lokasi: Header Top Bar)
Diletakkan di sebelah kiri tombol `+ Catatan Baru` pada `App.jsx`:
* **Di Mode Dark Glassmorphism**:
  * Tombol kapsul kaca gelap (`bg-white/8 border border-white/15 text-slate-200 hover:bg-white/15`) dengan ikon kontras + teks singkat **`Neo-Brutal`**.
* **Di Mode Neo-Brutalism**:
  * Tombol kotak putih `#FFFFFF` ber-border `2px solid #111827`, shadow `3px 3px 0px #111827`, hover berubah menjadi `#C7F000`, teks **`Dark Glass`**.

### 2. Header Top Bar (`App.jsx`)
* Latar: `#FFFFFF`, border bawah `3px solid #111827`, garis specular blur disembunyikan.
* Judul halaman: Teks `#111827` bold tegas, subjudul `#4B5563`.
* Input Pencarian: Latar `#FFFFFF`, border `2px solid #111827`, teks `#111827`, focus shadow `3px 3px 0px #C7F000`.
* Tombol `+ Catatan Baru`: Latar **`#C7F000`**, teks **`#111827` font-bold**, border `2px solid #111827`, shadow `3px 3px 0px #111827`.

### 3. Sidebar (`Sidebar.jsx`)
* Latar: `#FFFFFF`, border kanan `3px solid #111827`.
* Brand Logo Box: Kotak latar **`#C7F000`**, ikon tameng **`#111827`**, border `2px solid #111827`, shadow `3px 3px 0px #111827`.
* Item Filter Tingkat Keamanan:
  * **Normal**: Latar transparan/putih, teks `#111827`, hover latar `#F1F5F9` + border `2px solid #111827`.
  * **Aktif**: Latar **`#C7F000`**, teks `#111827` font-bold, border `2px solid #111827`, shadow `3px 3px 0px #111827`.
* Footer `Total Tersimpan`: Lencana angka berlatar `#111827`, teks `#C7F000` monospace bold.

### 4. Area Kerja & Wadah Daftar Catatan (`App.jsx`)
* Workspace (`glass-workspace-dark`): Latar `#F8FAFC` dengan pola *dot-grid* halus (`radial-gradient(#11182722 1px, transparent 1px)` ukuran `20px 20px`) agar terasa seperti kertas teknis kriptografi.
* Wadah Daftar Catatan (`glass-card-tray`): Latar `#FFFFFF`, border `3px solid #111827`, shadow `6px 6px 0px #111827`.
* Empty State: Ikon folder berlatar `#C7F000`, border `2px solid #111827`, shadow `4px 4px 0px #111827`.

### 5. Kartu Dokumen & Kartu Sematan (`DocumentGridCard.jsx` & `PinnedStickyCard.jsx`)
* **Lipatan Sudut (`.curled-sticky`)**: Di Neo-Brutalism, pseudo-element lipatan kaca transparan (`::before` & `::after`) dimatikan agar sudut kartu bersih, tajam, dan tegas dengan *hard shadow*.
* **Kartu Biasa (`DocumentGridCard`)**: Warna flat solid sesuai Level 1–4, teks `#111827`, kotak preview ciphertext berlatar `#FFFFFF` dengan border `1.5px solid #111827`.
* **Kartu Sematan (`PinnedStickyCard`)**: Sama-sama memakai warna flat solid sesuai level, namun dibedakan tegas dengan **border `3px solid #111827`**, **shadow `6px 6px 0px #111827`**, dan badge **`PINNED`** solid `#111827` bertuliskan `#C7F000`.

### 6. Modal Dialog (`NewNoteModal.jsx` & `DecryptModal.jsx`)
* Backdrop luar: `bg-[#111827]/70` (tanpa blur berat atau blur minimal).
* Kotak Modal (`glass-modal-dark`): Latar `#FFFFFF`, border `3px solid #111827`, shadow `8px 8px 0px #111827`.
* Seluruh Input, Textarea, & Matriks Hill: Latar `#FFFFFF`, border `2px solid #111827`, teks `#111827` monospace.
* Slider Caesar: Track `#111827` dengan fill aktif `#C7F000` dan thumb kotak/bulat `#C7F000` ber-border `2px solid #111827`.
* **X-Ray Switch**: Tab aktif memakai `#C7F000` (Plaintext) atau `#111827` teks `#C7F000` (X-Ray Ciphertext) dengan border `2px solid #111827`.

---

## 4. Rencana Implementasi Aman (2 File Utama + Semantic Hooks)

Agar kode tetap ramping (*ponytail ultra*) dan mudah di-revert jika diperlukan:

1. **`frontend/src/App.jsx`**:
   * Menambahkan state `theme` (`'dark'` | `'brutalism'`) yang tersinkron ke `document.body.classList` dan `localStorage`.
   * Menambahkan **1 tombol toggle tema** di Header Top Bar (di sebelah kolom pencarian & tombol `Catatan Baru`).
   * Memberi class penanda ringan (`ambient-orb`, `nb-btn-primary`, `nb-search-input`, `nb-theme-toggle`) tanpa mengubah class Dark Mode yang sudah ada.
2. **`frontend/src/index.css`**:
   * Menambahkan blok CSS terisolasi `/* === NEO-BRUTALISM THEME === */` yang hanya aktif saat `body.theme-brutalism` terpasang.
3. **`frontend/src/components/`** (`DocumentGridCard.jsx`, `PinnedStickyCard.jsx`, `Sidebar.jsx`, `NewNoteModal.jsx`, `DecryptModal.jsx`):
   * Hanya menambahkan class penanda semantik (`data-level={note.security_level}`, `nb-card`, `nb-pinned`, `nb-modal`) agar CSS Neo-Brutalism dapat menargetkan setiap elemen dengan presisi tinggi **tanpa merusak 1 pun class Tailwind Dark Mode**.

---

## 5. Checklist Verifikasi (Sebelum Commit)

- [ ] Mode default (`dark`) 100% identik dengan tampilan NoteWise Dark Glassmorphism sebelumnya.
- [ ] Klik tombol di Header Top Bar langsung mengubah seluruh antarmuka ke Neo-Brutalism (Putih, `#111827`, `#C7F000`, + kartu flat solid L1–L4).
- [ ] Refresh browser mempertahankan tema terakhir yang dipilih (`localStorage`).
- [ ] Modal **Catatan Baru** (semua 4 cipher) dan **Modal Dekripsi + X-Ray Switch** terbaca jelas dengan kontras tinggi di kedua mode.
- [ ] `npm --prefix frontend run build` lulus tanpa error.
