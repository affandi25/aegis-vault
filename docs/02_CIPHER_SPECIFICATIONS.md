# 02. Classical Substitution Cipher Technical Specifications
**Standard**: Modulo 26 Alphabet (A-Z)  
**Implementation Language**: Python 3.x

---

## 1. Level 1: Caesar Cipher (Monoalphabetic Substitution)
- **Konsep**: Setiap karakter alfabet disubstitusi dengan karakter yang berada $k$ posisi di depannya.
- **Kunci ($k$)**: Bilangan bulat $1 \le k \le 25$.
- **Rumus Enkripsi**:
  $$C_i = (P_i + k) \pmod{26}$$
- **Rumus Dekripsi**:
  $$P_i = (C_i - k) \pmod{26}$$
- **Aturan Pemrosesan**: Huruf kapital dipertahankan; huruf kecil dikonversi ke kapital; karakter non-alfabet (angka/tanda baca) dapat dilewati atau dipertahankan tanpa enkripsi.

---

## 2. Level 2: Vigenère Cipher (Polyalphabetic Substitution)
- **Konsep**: Menggunakan kata kunci (*keyphrase*) yang diulang sepanjang teks plaintext. Setiap karakter teks digeser berdasarkan karakter kunci yang bersesuaian.
- **Kunci ($K$)**: String alfabetik (misal: `"CYBER"`).
- **Rumus Enkripsi**:
  $$C_i = (P_i + K_{i \pmod m}) \pmod{26}$$
- **Rumus Dekripsi**:
  $$P_i = (C_i - K_{i \pmod m} + 26) \pmod{26}$$
  *(di mana $m$ adalah panjang kata kunci $K$)*.

---

## 3. Level 3: Playfair Cipher (Bigram / Digraph Substitution)
- **Konsep**: Mengenkripsi pasangan dua huruf (*digraf*) menggunakan matriks kunci $5 \times 5$.
- **Pembentukan Matriks 5x5**:
  - Kata kunci dimasukkan terlebih dahulu tanpa huruf duplikat.
  - Sisa sel diisi alfabet A-Z yang belum terpakai secara berurutan.
  - Huruf `J` dilebur ke dalam huruf `I` (atau sebaliknya).
- **Aturan Preprocessing Plaintext**:
  - Konversi teks ke uppercase, ganti `J` dengan `I`.
  - Pisahkan menjadi pasangan 2 huruf (digraf).
  - Jika sepasang huruf bernilai sama (misal: `EE`), sisipkan huruf pengisi dummy (biasanya `X` $\rightarrow$ `EX EX`).
  - Jika panjang total ganjil, tambahkan `X` atau `Z` di akhir.
- **Aturan Enkripsi**:
  1. *Baris Sama*: Ambil huruf di sebelah kanannya (wrap around ke kiri).
  2. *Kolom Sama*: Ambil huruf di bawahnya (wrap around ke atas).
  3. *Membentuk Persegi Panjang*: Ambil huruf pada baris yang sama tetapi di kolom huruf pasangannya.
- **Aturan Dekripsi**:
  - Kebalikan dari enkripsi: Geser ke kiri untuk baris sama, geser ke atas untuk kolom sama, persegi panjang tetap sama.

---

## 4. Level 4: Hill Cipher (Polygraphic Linear Algebra Substitution)
- **Konsep**: Mengenkripsi blok huruf menggunakan perkalian vektor dengan matriks kunci berukuran $2 \times 2$ (atau $n \times n$) dalam aritmetika modulo 26.
- **Kunci ($K$)**: Matriks $2 \times 2$:
  $$K = \begin{pmatrix} k_{11} & k_{12} \\ k_{21} & k_{22} \end{pmatrix}$$
- **Validasi Kunci**:
  - Determinan $d = (k_{11} k_{22} - k_{12} k_{21}) \pmod{26}$.
  - Kunci **VALID** jika dan hanya jika $\gcd(d, 26) = 1$ (determinan coprime terhadap 26).
  - Determinan harus memiliki invers modulo 26 ($d^{-1} \pmod{26}$).
- **Enkripsi**:
  $$\begin{pmatrix} C_1 \\ C_2 \end{pmatrix} = \begin{pmatrix} k_{11} & k_{12} \\ k_{21} & k_{22} \end{pmatrix} \begin{pmatrix} P_1 \\ P_2 \end{pmatrix} \pmod{26}$$
- **Dekripsi**:
  - Hitung matriks invers $K^{-1} \pmod{26}$:
    $$K^{-1} = d^{-1} \cdot \text{adj}(K) \pmod{26} = d^{-1} \cdot \begin{pmatrix} k_{22} & -k_{12} \\ -k_{21} & k_{11} \end{pmatrix} \pmod{26}$$
  - Hitung plaintext:
    $$\begin{pmatrix} P_1 \\ P_2 \end{pmatrix} = K^{-1} \cdot \begin{pmatrix} C_1 \\ C_2 \end{pmatrix} \pmod{26}$$
