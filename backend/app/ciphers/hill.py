"""
================================================================================
HILL CIPHER (Level 4: Top Secret — Matriks 2x2 & 3x3 mod 26)
================================================================================
Cara kerja singkat:
1. Ubah huruf menjadi angka A=0, B=1, ..., Z=25.
2. Enkripsi: C = (K * P) mod 26 (perkalian matriks kunci K dengan blok huruf P).
3. Syarat kunci valid: determinan K harus koprima dengan 26 -> gcd(det, 26) == 1
   (artinya determinan ganjil dan bukan kelipatan 13), agar punya invers mod 26.
4. Dekripsi: P = (K^-1 * C) mod 26, di mana K^-1 = (det^-1 * adj(K)) mod 26.
================================================================================
"""

import math                                     # Modul matematika untuk fungsi gcd (faktor persekutuan terbesar)
import random                                   # Modul random untuk mengacak elemen matriks kunci Hill yang valid


def mod_inverse(a: int, m: int = 26) -> int:
    """Mencari invers perkalian modulo m (nilai x agar (a * x) % m == 1) untuk membalikkan determinan matriks."""
    # Cari invers perkalian modulo m: angka x sehingga (a * x) % m == 1
    # Contoh: mod_inverse(9, 26) = 3 karena (9 * 3) = 27 = 1 (mod 26)
    a = a % m                                   # Perkecil nilai a ke rentang 0..(m-1)
    try:
        return pow(a, -1, m)                    # Fungsi bawaan Python untuk menghitung invers modulo a^-1 mod m
    except (ValueError, TypeError):
        raise ValueError(f"Determinan {a} tidak memiliki invers modulo {m} (karena gcd({a}, {m}) != 1). Kunci matriks tidak valid!")  # Error jika gcd(a, m) != 1


def matrix_det_2x2(matrix: list[list[int]]) -> int:
    """Menghitung nilai determinan matriks persegi ukuran 2x2."""
    # Rumus determinan 2x2: (a * d) - (b * c)
    return (matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0])  # Hitung selisih hasil kali diagonal utama & sekunder


def matrix_det_3x3(matrix: list[list[int]]) -> int:
    """Menghitung nilai determinan matriks persegi ukuran 3x3 menggunakan ekspansi kofaktor."""
    # Rumus determinan 3x3 (ekspansi kofaktor baris pertama)
    m = matrix                                  # Alias singkat agar rumus determinan lebih mudah dibaca
    return (
        m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1])    # Elemen (0,0) * minor 2x2 kanan-bawah
        - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])  # Dikurangi elemen (0,1) * minor kolom kiri-kanan
        + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])  # Ditambah elemen (0,2) * minor 2x2 kiri-bawah
    )


def validate_and_invert_key(key: list[list[int]]) -> tuple[list[list[int]], int]:
    """Memvalidasi syarat kunci Hill (gcd(det, 26) == 1) sekaligus menghitung matriks invers K^-1 mod 26."""
    # Pastikan matriks berbentuk persegi 2x2 atau 3x3
    n = len(key)                                # Ambil jumlah baris matriks (harus 2 atau 3)
    if n not in (2, 3) or any(len(row) != n for row in key):  # Cek semua baris punya jumlah kolom sama dengan n
        raise ValueError("Kunci Hill harus berupa matriks persegi 2x2 atau 3x3.")

    # Normalisasi semua elemen matriks ke rentang 0..25 (mod 26)
    clean_key = [[int(cell) % 26 for cell in row] for row in key]

    if n == 2:                                  # Cabang perhitungan invers untuk matriks 2x2
        # 1. Hitung determinan mod 26 dan inversnya (otomatis gagal jika gcd(det,26) != 1)
        det = matrix_det_2x2(clean_key)         # Hitung determinan mentah 2x2
        det_mod = det % 26                      # Ambil nilai determinan dalam modulo 26
        inv_det = mod_inverse(det_mod, 26)      # Cari invers determinan mod 26 (validasi kunci sekaligus)

        # 2. Matriks Adjugate 2x2: tukar diagonal utama (a <-> d), beri minus pada b & c
        adj = [
            [clean_key[1][1], -clean_key[0][1]],  # Baris 0 adjugate: [ d, -b ]
            [-clean_key[1][0], clean_key[0][0]]   # Baris 1 adjugate: [ -c, a ]
        ]
        # 3. Matriks Invers K^-1 = (adj * inv_det) mod 26
        inv_matrix = [
            [(adj[r][c] * inv_det) % 26 for c in range(2)]  # Kalikan tiap elemen adj dengan inv_det lalu mod 26
            for r in range(2)
        ]
    else:  # n == 3                             # Cabang perhitungan invers untuk matriks 3x3
        # 1. Hitung determinan 3x3 mod 26 dan invers determinannya
        det = matrix_det_3x3(clean_key)         # Hitung determinan mentah 3x3
        det_mod = det % 26                      # Modulo 26 dari determinan
        inv_det = mod_inverse(det_mod, 26)      # Cari invers determinan mod 26

        m = clean_key                           # Alias matriks kunci bersih
        # 2. Hitung matriks kofaktor 3x3 (minor 2x2 dengan tanda papan catur + - +)
        cofactors = [
            [
                (m[1][1] * m[2][2] - m[1][2] * m[2][1]),     # Kofaktor (0,0) bertanda +
                -(m[1][0] * m[2][2] - m[1][2] * m[2][0]),    # Kofaktor (0,1) bertanda -
                (m[1][0] * m[2][1] - m[1][1] * m[2][0])      # Kofaktor (0,2) bertanda +
            ],
            [
                -(m[0][1] * m[2][2] - m[0][2] * m[2][1]),    # Kofaktor (1,0) bertanda -
                (m[0][0] * m[2][2] - m[0][2] * m[2][0]),     # Kofaktor (1,1) bertanda +
                -(m[0][0] * m[2][1] - m[0][1] * m[2][0])     # Kofaktor (1,2) bertanda -
            ],
            [
                (m[0][1] * m[1][2] - m[0][2] * m[1][1]),     # Kofaktor (2,0) bertanda +
                -(m[0][0] * m[1][2] - m[0][2] * m[1][0]),    # Kofaktor (2,1) bertanda -
                (m[0][0] * m[1][1] - m[0][1] * m[1][0])      # Kofaktor (2,2) bertanda +
            ]
        ]
        # 3. Transpose kofaktor untuk mendapatkan Adjugate (tukar baris <-> kolom)
        adj = [[cofactors[c][r] for c in range(3)] for r in range(3)]
        # 4. Matriks Invers K^-1 = (adj * inv_det) mod 26
        inv_matrix = [
            [(adj[r][c] * inv_det) % 26 for c in range(3)]  # Kalikan tiap sel adjugate dengan inv_det mod 26
            for r in range(3)
        ]

    return inv_matrix, det_mod                  # Kembalikan matriks invers K^-1 dan nilai determinan mod 26


def generate_random_hill_key(size: int = 2) -> list[list[int]]:
    """Menghasilkan matriks kunci Hill acak (2x2 atau 3x3) yang dijamin valid dan bisa didekripsi."""
    # Mengacak matriks 2x2 atau 3x3 sampai ketemu yang determinannya valid (gcd(det, 26) == 1)
    if size not in (2, 3):                      # Jika ukuran bukan 2 atau 3
        size = 2                                # Pakai default matriks 2x2

    while True:                                 # Ulangi acak sampai ketemu matriks yang bisa diinvers mod 26
        candidate = [[random.randint(1, 25) for _ in range(size)] for _ in range(size)]  # Isi angka acak 1..25
        det = matrix_det_2x2(candidate) if size == 2 else matrix_det_3x3(candidate)      # Hitung determinannya
        det_mod = det % 26                      # Ambil sisa bagi 26
        if math.gcd(det_mod, 26) == 1:          # Valid jika determinan koprima dengan 26 (ganjil & != 13)
            return candidate                    # Kembalikan matriks acak yang terjamin valid


def hill_encrypt(plaintext: str, key: list[list[int]]) -> dict:
    """Mengenkripsi plaintext per blok n huruf melalui perkalian matriks C = (K * P) mod 26."""
    # Validasi kunci dulu (memastikan matriks bisa diinvers saat dekripsi nanti)
    _, det_mod = validate_and_invert_key(key)
    n = len(key)                                # Ukuran blok: 2 (untuk 2x2) atau 3 (untuk 3x3)

    # Ekstrak hanya huruf alfabet, sambil menyimpan posisi asli & huruf besar/kecilnya
    letters = []                                # Daftar huruf kapital A-Z yang akan dienkripsi
    positions = []                              # Indeks posisi huruf di dalam teks asli
    cases = []                                  # Penanda True jika huruf asli kapital, False jika kecil

    for idx, ch in enumerate(plaintext):        # Telusuri semua karakter pada plaintext
        if ch.isalpha():                        # Proses hanya karakter alfabet
            letters.append(ch.upper())          # Simpan huruf dalam bentuk kapital
            positions.append(idx)               # Catat indeks posisi aslinya (agar spasi tidak hilang)
            cases.append(ch.isupper())          # Catat apakah awalnya huruf besar atau kecil

    # Padding dengan 'X' jika jumlah huruf tidak habis dibagi ukuran blok n
    pad_count = (n - (len(letters) % n)) % n    # Hitung berapa huruf pengganjal agar panjang kelipatan n
    for _ in range(pad_count):                  # Tambahkan huruf 'X' sebanyak pad_count
        letters.append('X')                     # Tempel huruf padding 'X' di akhir
        cases.append(True)                      # Tandai padding sebagai huruf kapital

    # Enkripsi per blok n huruf: C = (K * P) mod 26
    enc_letters = []                            # Tampungan huruf hasil perkalian matriks
    for i in range(0, len(letters), n):         # Loop melompat n huruf setiap iterasi
        # Ubah blok huruf menjadi vektor angka 0..25 (A=0 .. Z=25)
        block = [ord(letters[i + j]) - ord('A') for j in range(n)]
        for r in range(n):                      # Hitung setiap baris r pada vektor hasil C
            # Perkalian baris ke-r matriks K dengan vektor blok P, lalu mod 26
            val = sum(key[r][c] * block[c] for c in range(n)) % 26
            enc_letters.append(chr(val + ord('A')))  # Ubah angka 0..25 kembali ke karakter A-Z

    # Pasang kembali huruf hasil enkripsi ke posisi semula (spasi & tanda baca tetap utuh)
    result = list(plaintext)                    # Salin karakter teks asli menjadi list yang bisa diubah
    for pos, orig_case, enc_ch in zip(positions, cases[:len(positions)], enc_letters[:len(positions)]):
        result[pos] = enc_ch if orig_case else enc_ch.lower()  # Kembalikan kapitalisasi sesuai huruf awal

    # Jika tadi ada padding 'X', tempelkan hasil enkripsi padding di akhir teks
    if pad_count > 0:
        result.extend(enc_letters[len(positions):])  # Tambahkan sisa huruf blok padding ke ujung belakang

    return {                                    # Kembalikan ciphertext, determinan, dan matriks kunci
        "ciphertext": "".join(result),
        "determinant": det_mod,
        "key": key
    }


def hill_decrypt(ciphertext: str, key: list[list[int]]) -> dict:
    """Mendekripsi ciphertext kembali ke plaintext memakai matriks invers P = (K^-1 * C) mod 26."""
    # Hitung matriks invers K^-1 mod 26 dari kunci yang dimasukkan user
    inv_key, det_mod = validate_and_invert_key(key)
    n = len(key)                                # Ukuran blok sesuai dimensi matriks (2 atau 3)

    # Ekstrak huruf alfabet, posisi, dan kapitalisasi seperti saat enkripsi
    letters = []                                # Daftar huruf ciphertext yang akan didekripsi
    positions = []                              # Posisi indeks tiap huruf pada string ciphertext
    cases = []                                  # Penanda huruf besar/kecil asli

    for idx, ch in enumerate(ciphertext):       # Telusuri tiap karakter ciphertext
        if ch.isalpha():                        # Ambil hanya karakter alfabet
            letters.append(ch.upper())          # Simpan sebagai huruf kapital
            positions.append(idx)               # Catat indeks posisi aslinya
            cases.append(ch.isupper())          # Simpan status huruf kapital/kecil

    # Jika panjang huruf ciphertext tidak kelipatan n, pad sementara dengan 'X'
    pad_count = (n - (len(letters) % n)) % n    # Hitung kekurangan huruf jika panjang blok tidak pas
    for _ in range(pad_count):                  # Genapkan agar perkalian blok tidak error
        letters.append('X')
        cases.append(True)

    # Dekripsi per blok n huruf: P = (K^-1 * C) mod 26
    dec_letters = []                            # Tampungan huruf hasil dekripsi matriks invers
    for i in range(0, len(letters), n):         # Loop melompat per blok n huruf
        block = [ord(letters[i + j]) - ord('A') for j in range(n)]  # Konversi blok ciphertext ke angka 0..25
        for r in range(n):                      # Hitung setiap baris r dari vektor plaintext P
            # Perkalian baris ke-r matriks INVERS (inv_key) dengan vektor ciphertext, mod 26
            val = sum(inv_key[r][c] * block[c] for c in range(n)) % 26
            dec_letters.append(chr(val + ord('A')))  # Ubah hasil angka 0..25 menjadi huruf A-Z

    # Susun ulang teks asli dengan mempertahankan spasi, tanda baca, & huruf besar/kecil
    result = list(ciphertext)                   # Salin kerangka teks (spasi & simbol tetap di tempatnya)
    for pos, orig_case, dec_ch in zip(positions, cases[:len(positions)], dec_letters[:len(positions)]):
        result[pos] = dec_ch if orig_case else dec_ch.lower()  # Kembalikan huruf besar/kecil sesuai aslinya

    return {                                    # Kembalikan plaintext, determinan, dan matriks inversnya
        "plaintext": "".join(result),
        "determinant": det_mod,
        "inverse_key": inv_key
    }
