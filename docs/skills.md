# AegisVault: Skills & Engineering Directives
**Author & Lead**: Antigravity (Autonomous Principal Full-Stack & UI/UX Architect)  
**Partner**: Fandi  

Berkas ini mendokumentasikan keahlian (*skills*), metodologi, dan standar engineering yang diterapkan secara otomatis dalam perancangan dan pembangunan sistem **AegisVault**.

---

## 1. Domain Keamanan Siber & Kriptografi
- **Classical Cryptography Engineering**:
  - Implementasi matematis modulo 26 untuk monoalfabetik (Caesar), polialfabetik (Vigenère), digraf matriks 5x5 (Playfair), dan aljabar linier matriks invers modulo 26 (Hill).
  - Sanitasi teks terhadap kasus tepi (*edge cases*): spasi, karakter non-alfabetik, peleburan huruf `I/J`, huruf ganda berdampingan (*padding characters* `X/Z`).
- **`owasp-security-audit`**:
  - Validasi ketat pada input request API (Pydantic schema validation).
  - Menerapkan arsitektur *Zero-Knowledge Vault*: Kunci rahasia tidak pernah disimpan atau dicatat (*logged*) di server, mencegah risiko *data breach* pada penyimpanan.
  - Mitigasi SQL Injection melalui parameterized ORM (SQLAlchemy).

---

## 2. Desain Antarmuka & Pengalaman Pengguna (UI/UX)
- **`impeccable` & `design-taste-frontend`**:
  - Menghilangkan tampilan "AI slop" atau template kaku, menghadirkan estetika premium setara produk kelas dunia (Linear / Raycast).
  - Penerapan tema **Cyber-Glassmorphism**: Lapisan *floating glass window* dengan `backdrop-filter: blur(28px)`, border 1px reflektif `border-white/10`, dan ambient lighting.
  - *Tactile Paper Sticky Cards*: Sudut kartu bawah melipat (*curled corner*) dengan warna gradasi jewel tones sesuai tingkatan keamanan.
- **`ui-ux-pro-max` & `antislop-ui`**:
  - Hierarki visual terstruktur (Sidebar 260px, Main Workspace, Slide-over Inspector).
  - Tipografi seimbang: font antarmuka bersih (`Inter`) dipadukan dengan font teknis presisi tinggi (`JetBrains Mono` untuk ciphertext dan matriks).
- **`antislop-human` & `antislop-layoutmobile`**:
  - Kontras warna yang lolos standar keterbacaan (WCAG standards).
  - State interaksi yang jelas: *hover glow*, *focus rings*, *loading indicators*, dan *error feedback* saat kunci tidak valid.

---

## 3. Rekayasa Perangkat Lunak & Arsitektur Sistem
- **`clean-git-workflow` & Conventional Commits**:
  - Manajemen kode yang terstruktur, modular, dan bersih (`feat:`, `fix:`, `docs:`, `test:`).
- **`ponytail` (Level: Ultra) & `antislop-code`**:
  - Arsitektur modular tanpa bloatware atau pustaka berlebih:
    - Backend: Python murni untuk modul cipher, FastAPI untuk HTTP server berkecepatan tinggi.
    - Frontend: React + Tailwind CSS murni untuk performa render kilat.
  - Komentar kode yang bersih, profesional, berfokus pada logika matematis cipher tanpa komentar basa-basi AI.
- **`test-driven-development` & `verification-before-completion`**:
  - Setiap algoritma cipher diverifikasi dengan unit test otomatis (`pytest`) menggunakan contoh perhitungan valid dari slide kuliah sebelum dihubungkan ke UI.

---

## 4. Peran Tim (Project Management & Execution)
1. **Project Manager (PM)**: Menyusun roadmap terukur (Sprint 1 - 4), mitigasi risiko teknis, dan menjaga cakupan fitur agar selesai tepat waktu dan bernilai tinggi.
2. **System Analyst**: Merancang skema relasi database, alur sekuens data (Sequence Diagrams), kontrak REST API, dan validasi fungsional.
3. **UI/UX Designer**: Menjaga estetika *glassmorphism*, pemilihan palet warna, tipografi, dan kemudahan navigasi bagi pengguna.
