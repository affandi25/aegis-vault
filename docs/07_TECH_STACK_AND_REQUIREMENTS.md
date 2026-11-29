# AegisVault: Master Tech Stack & Prerequisites
**Project**: AegisVault (Classified Document & Secret Vault Workspace)  
**Author**: Fandi & Antigravity  

---

## 1. Ringkasan Tech Stack Penuh

| Lapisan Sistem | Teknologi / Library | Versi Terpasang | Peran & Tanggung Jawab |
| :--- | :--- | :--- | :--- |
| **Frontend UI** | **React (Vite)** | React 19 / Vite 6 | Framework antarmuka komponen web responsif dan cepat |
| **UI Styling** | **Tailwind CSS v4** | 4.x | Styling **Dark Glassmorphism** (backdrop-blur, border tipis, ambient glow) |
| **Icons** | **Lucide React** | Latest | Kumpulan ikon (perisai, gembok, dokumen, kunci, panah) |
| **HTTP Client** | **Axios / Fetch API** | Latest | Komunikasi data asinkron antara UI Frontend dan Backend API |
| **Backend Framework** | **Python (FastAPI)** | Python 3.14 / FastAPI | REST API Server berkecepatan tinggi, routing, & otomatis Swagger UI (`/docs`) |
| **Web Server (ASGI)**| **Uvicorn** | Latest | Server ASGI ringan untuk menjalankan aplikasi FastAPI |
| **Database** | **PostgreSQL** | 15+ / Supabase | Database relasional enterprise tangguh untuk menyimpan rekaman dokumen |
| **Database Driver** | **psycopg2-binary / asyncpg** | Latest | Driver konektor PostgreSQL performa tinggi untuk Python |
| **ORM / Data Access** | **SQLAlchemy** | 2.x | Pemetaan objek data catatan ke tabel database PostgreSQL secara aman |
| **Validasi Skema** | **Pydantic** | 2.x | Validasi ketat tipe data request & response JSON (mencegah payload rusak) |
| **Crypto Engine** | **Pure Python 3** | Python 3.14 | Modul matematis 4 cipher: Caesar, Vigenère, Playfair, Hill |
| **Testing** | **pytest** | Latest | Unit testing otomatis untuk memverifikasi akurasi matematis cipher |

---

## 2. Rincian Logika Kriptografi (Crypto Engine Modules)

Seluruh logika kriptografi ditulis dalam Python murni yang terisolasi dan modular:

1. **`caesar.py` (Level 1 - Restricted)**:
   - Enkripsi/dekripsi pergeseran alfabet modulo 26: $C = (P + k) \pmod{26}$.
   - Kunci: Integer $1 \le k \le 25$.
   - Aturan Teks: Spasi dan tanda baca dipertahankan posisinya (Opsi A).

2. **`vigenere.py` (Level 2 - Confidential)**:
   - Enkripsi/dekripsi polialfabetik: $C_i = (P_i + K_{i \pmod m}) \pmod{26}$.
   - Kunci: String kata sandi alfabetik.
   - Aturan Teks: Mengulang kunci hanya pada karakter alfabet, spasi tetap utuh.

3. **`playfair.py` (Level 3 - Secret)**:
   - Pembentukan matriks kunci $5 \times 5$ (peleburan huruf `J` ke `I`).
   - Pemecahan pasangan 2 huruf (digraf), penyisipan huruf dummy `X` jika kembar, dan padding ganjil `X`/`Z`.
   - Aturan pergeseran: Baris sama (kanan/kiri), Kolom sama (bawah/atas), Persegi panjang (tukar kolom).

4. **`hill.py` (Level 4 - Top Secret)**:
   - Aljabar linier perkalian matriks vektor modulo 26: $C = K \cdot P \pmod{26}$.
   - Dinamis: Mendukung matriks ukuran **$2 \times 2$** dan **$3 \times 3$**.
   - Validasi Determinan: $\gcd(d, 26) = 1$ dan pencarian invers determinan ($d^{-1} \pmod{26}$).
   - Generator: Fungsi bantu pembuat matriks kunci acak yang dijamin valid.

---

## 3. Prasyarat Sistem & Dependensi yang Dibutuhkan

### A. Environment Komputer Pengembang (Sudah Terverifikasi Ada di Laptop Fandi):
- **Python**: `v3.14.7` (Terpasang)
- **Node.js**: `v24.20.0` (Terpasang)
- **npm**: `v11.19.0` (Terpasang)

### B. Dependensi Python (`backend/requirements.txt`):
```text
fastapi>=0.115.0
uvicorn[standard]>=0.30.0
pydantic>=2.8.0
sqlalchemy>=2.0.0
psycopg2-binary>=2.9.9
pytest>=8.0.0
numpy>=2.0.0
python-dotenv>=1.0.0
```

### C. Dependensi Node.js (`frontend/package.json`):
```text
react
react-dom
lucide-react
clsx
tailwind-merge
tailwindcss
@tailwindcss/vite
```
