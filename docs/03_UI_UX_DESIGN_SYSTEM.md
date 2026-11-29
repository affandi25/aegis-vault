# 03. Fullscreen NoteWise Dark Glassmorphism Design System
**Gaya Desain**: Fullscreen 1-Layar Dark Obsidian Glassmorphism (Persis Referensi NoteWise) + 3D Frosted Glass Panels + Vibrant Curled Sticky Notes  
**Tata Letak**: Full Layar 100vw x 100vh (Edge-to-Edge) tanpa margin jendela mengambang di luar.

---

## 1. Prinsip Desain Visual (Acuan Resmi NoteWise)

1. **Kanvas Latar Belakang (Dark Obsidian & Ambient Glow)**:
   - Warna dasar hitam obsidian pekat (`bg-[#070a13]`).
   - Pendaran cahaya ambient aktif di balik panel kaca (`cyan`, `amber`, `purple`, `emerald`, `sky`) dengan blur tebal (`blur-[120px]` s/d `blur-[140px]`), memberikan efek kedalaman optik dan refraksi kaca 3D nyata.

2. **Sidebar Kaca 3D Transparan (`glass-sidebar-dark`)**:
   - Membentang setinggi layar penuh di sisi kiri (`h-screen`, `w-64`).
   - Formula kaca 3D diagonal 135° (`blur(52px)`, `saturate(240%)`, `brightness(108%)`).
   - Pantulan bevel kristal ganda di tepi dalam (`inset 0 1.5px 1.5px 0 rgba(255, 255, 255, 0.45)`) dan garis potong kaca berketebalan 1.5px (`border-r: 1.5px solid rgba(255, 255, 255, 0.18)`).
   - Item menu aktif menggunakan kapsul kaca bersinar (`bg-white/15 text-white border border-white/25 backdrop-blur-xl shadow-lg`).

3. **Header Kaca 3D Transparan (`glass-header-dark`)**:
   - Terpasang rapi di bagian atas area kerja (`h-16`, serasi dan seirama dengan sidebar).
   - Garis pantulan kilau specular di tepi atas (`from-transparent via-white/50 to-transparent`).
   - Kolom pencarian kapsul kaca semi-transparan (`bg-white/8 backdrop-blur-xl border border-white/15 text-white`).
   - Tombol aksen `+ Catatan Baru` bergradasi cerah kontras tinggi.

4. **Area Kerja Utama & Wadah Kaca Berbingkai 3D (`glass-card-tray`)**:
   - Seluruh area kanan menggunakan kanvas kaca gelap radial (`glass-workspace-dark`).
   - **Wadah Kaca Daftar Catatan (Opsi A - Dinamis)**:
     - Bagian "Daftar Catatan" dibungkus dalam wadah lempeng kaca melayang tersendiri (`glass-card-tray`).
     - Memiliki bingkai kaca putih berkilau (`border: 1.5px solid rgba(255, 255, 255, 0.18)`), efek blur kaca (`blur-32px`), pantulan cahaya di tepi atas, dan bayangan 3D melayang (`shadow-[0_24px_60px_-12px_rgba(0,0,0,0.75)]`).
     - **Ukuran Opsi A**: Lebar membentang penuh 100% selebar area kerja, dan tingginya otomatis memanjang mengikuti jumlah baris kartu (`auto-height`).
     - Terdapat header informasi di dalam wadah: judul wadah, lencana jumlah dokumen (`X Dokumen`), dan status keamanan.

5. **Kartu Sematan & Kartu Dokumen (Curled Sticky Notes)**:
   - Seluruh kartu dokumen memiliki efek **lekukan sudut melipat 3D (*curled corner*)** di pojok kanan bawah:
     - 🟢 **Level 1 (Caesar)**: Gradasi Hijau Emerald
     - 🔵 **Level 2 (Vigenère)**: Gradasi Biru Sky
     - 🟣 **Level 3 (Playfair)**: Gradasi Ungu Violet
     - 🔴 **Level 4 (Hill)**: Gradasi Merah Rose / Amber Crimson
   - Kartu daftar catatan bawah bertekstur *Tinted Frosted Glass* yang elegan dengan semburat warna halus dan kotak ciphertext lempeng kaca.

6. **Parameter Kunci Caesar (Garis Hijau Dinamis)**:
   - Slider pergeseran kunci Caesar ($k = 1$ s/d $k = 25$) memiliki **garis hijau dinamis (`#10b981`)** yang bergerak mengikuti posisi tombol geser melingkar berkilau secara real-time.

7. **Modal Dialog (Dark Glassmorphism) & Saklar X-Ray**:
   - Kotak dialog kaca tebal (`glass-modal-dark`, `bg-slate-950/85 backdrop-blur-44px border border-white/15`).
   - Gembok terkunci rahasia (user wajib input kunci untuk dekripsi).
   - Saklar futuristik **X-Ray Switch** (`[ Plaintext Asli ] <───> [ X-Ray Ciphertext ]`).
