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

import math
import random


def mod_inverse(a: int, m: int = 26) -> int:
    # Cari invers perkalian modulo m: angka x sehingga (a * x) % m == 1
    # Contoh: mod_inverse(9, 26) = 3 karena (9 * 3) = 27 = 1 (mod 26)
    a = a % m
    try:
        return pow(a, -1, m)  # Fungsi bawaan Python untuk invers modulo
    except (ValueError, TypeError):
        raise ValueError(f"Determinan {a} tidak memiliki invers modulo {m} (karena gcd({a}, {m}) != 1). Kunci matriks tidak valid!")


def matrix_det_2x2(matrix: list[list[int]]) -> int:
    # Rumus determinan 2x2: (a * d) - (b * c)
    return (matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0])


def matrix_det_3x3(matrix: list[list[int]]) -> int:
    # Rumus determinan 3x3 (ekspansi kofaktor baris pertama)
    m = matrix
    return (
        m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1])
        - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])
        + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
    )


def validate_and_invert_key(key: list[list[int]]) -> tuple[list[list[int]], int]:
    # Pastikan matriks berbentuk persegi 2x2 atau 3x3
    n = len(key)
    if n not in (2, 3) or any(len(row) != n for row in key):
        raise ValueError("Kunci Hill harus berupa matriks persegi 2x2 atau 3x3.")

    # Normalisasi semua elemen matriks ke rentang 0..25 (mod 26)
    clean_key = [[int(cell) % 26 for cell in row] for row in key]

    if n == 2:
        # 1. Hitung determinan mod 26 dan inversnya (otomatis gagal jika gcd(det,26) != 1)
        det = matrix_det_2x2(clean_key)
        det_mod = det % 26
        inv_det = mod_inverse(det_mod, 26)

        # 2. Matriks Adjugate 2x2: tukar diagonal utama (a <-> d), beri minus pada b & c
        adj = [
            [clean_key[1][1], -clean_key[0][1]],
            [-clean_key[1][0], clean_key[0][0]]
        ]
        # 3. Matriks Invers K^-1 = (adj * inv_det) mod 26
        inv_matrix = [
            [(adj[r][c] * inv_det) % 26 for c in range(2)]
            for r in range(2)
        ]
    else:  # n == 3
        # 1. Hitung determinan 3x3 mod 26 dan invers determinannya
        det = matrix_det_3x3(clean_key)
        det_mod = det % 26
        inv_det = mod_inverse(det_mod, 26)

        m = clean_key
        # 2. Hitung matriks kofaktor 3x3 (minor 2x2 dengan tanda papan catur + - +)
        cofactors = [
            [
                (m[1][1] * m[2][2] - m[1][2] * m[2][1]),
                -(m[1][0] * m[2][2] - m[1][2] * m[2][0]),
                (m[1][0] * m[2][1] - m[1][1] * m[2][0])
            ],
            [
                -(m[0][1] * m[2][2] - m[0][2] * m[2][1]),
                (m[0][0] * m[2][2] - m[0][2] * m[2][0]),
                -(m[0][0] * m[2][1] - m[0][1] * m[2][0])
            ],
            [
                (m[0][1] * m[1][2] - m[0][2] * m[1][1]),
                -(m[0][0] * m[1][2] - m[0][2] * m[1][0]),
                (m[0][0] * m[1][1] - m[0][1] * m[1][0])
            ]
        ]
        # 3. Transpose kofaktor untuk mendapatkan Adjugate (tukar baris <-> kolom)
        adj = [[cofactors[c][r] for c in range(3)] for r in range(3)]
        # 4. Matriks Invers K^-1 = (adj * inv_det) mod 26
        inv_matrix = [
            [(adj[r][c] * inv_det) % 26 for c in range(3)]
            for r in range(3)
        ]

    return inv_matrix, det_mod


def generate_random_hill_key(size: int = 2) -> list[list[int]]:
    # Mengacak matriks 2x2 atau 3x3 sampai ketemu yang determinannya valid (gcd(det, 26) == 1)
    if size not in (2, 3):
        size = 2

    while True:
        candidate = [[random.randint(1, 25) for _ in range(size)] for _ in range(size)]
        det = matrix_det_2x2(candidate) if size == 2 else matrix_det_3x3(candidate)
        det_mod = det % 26
        if math.gcd(det_mod, 26) == 1:
            return candidate


def hill_encrypt(plaintext: str, key: list[list[int]]) -> dict:
    # Validasi kunci dulu (memastikan matriks bisa diinvers saat dekripsi nanti)
    _, det_mod = validate_and_invert_key(key)
    n = len(key)  # Ukuran blok: 2 (untuk 2x2) atau 3 (untuk 3x3)

    # Ekstrak hanya huruf alfabet, sambil menyimpan posisi asli & huruf besar/kecilnya
    letters = []
    positions = []
    cases = []

    for idx, ch in enumerate(plaintext):
        if ch.isalpha():
            letters.append(ch.upper())
            positions.append(idx)
            cases.append(ch.isupper())

    # Padding dengan 'X' jika jumlah huruf tidak habis dibagi ukuran blok n
    pad_count = (n - (len(letters) % n)) % n
    for _ in range(pad_count):
        letters.append('X')
        cases.append(True)

    # Enkripsi per blok n huruf: C = (K * P) mod 26
    enc_letters = []
    for i in range(0, len(letters), n):
        # Ubah blok huruf menjadi vektor angka 0..25 (A=0 .. Z=25)
        block = [ord(letters[i + j]) - ord('A') for j in range(n)]
        for r in range(n):
            # Perkalian baris ke-r matriks K dengan vektor blok P, lalu mod 26
            val = sum(key[r][c] * block[c] for c in range(n)) % 26
            enc_letters.append(chr(val + ord('A')))  # Ubah angka balik ke huruf

    # Pasang kembali huruf hasil enkripsi ke posisi semula (spasi & tanda baca tetap utuh)
    result = list(plaintext)
    for pos, orig_case, enc_ch in zip(positions, cases[:len(positions)], enc_letters[:len(positions)]):
        result[pos] = enc_ch if orig_case else enc_ch.lower()

    # Jika tadi ada padding 'X', tempelkan hasil enkripsi padding di akhir teks
    if pad_count > 0:
        result.extend(enc_letters[len(positions):])

    return {
        "ciphertext": "".join(result),
        "determinant": det_mod,
        "key": key
    }


def hill_decrypt(ciphertext: str, key: list[list[int]]) -> dict:
    # Hitung matriks invers K^-1 mod 26 dari kunci yang dimasukkan user
    inv_key, det_mod = validate_and_invert_key(key)
    n = len(key)

    # Ekstrak huruf alfabet, posisi, dan kapitalisasi seperti saat enkripsi
    letters = []
    positions = []
    cases = []

    for idx, ch in enumerate(ciphertext):
        if ch.isalpha():
            letters.append(ch.upper())
            positions.append(idx)
            cases.append(ch.isupper())

    # Jika panjang huruf ciphertext tidak kelipatan n, pad sementara dengan 'X'
    pad_count = (n - (len(letters) % n)) % n
    for _ in range(pad_count):
        letters.append('X')
        cases.append(True)

    # Dekripsi per blok n huruf: P = (K^-1 * C) mod 26
    dec_letters = []
    for i in range(0, len(letters), n):
        block = [ord(letters[i + j]) - ord('A') for j in range(n)]
        for r in range(n):
            # Perkalian baris ke-r matriks INVERS (inv_key) dengan vektor ciphertext, mod 26
            val = sum(inv_key[r][c] * block[c] for c in range(n)) % 26
            dec_letters.append(chr(val + ord('A')))

    # Susun ulang teks asli dengan mempertahankan spasi, tanda baca, & huruf besar/kecil
    result = list(ciphertext)
    for pos, orig_case, dec_ch in zip(positions, cases[:len(positions)], dec_letters[:len(positions)]):
        result[pos] = dec_ch if orig_case else dec_ch.lower()

    return {
        "plaintext": "".join(result),
        "determinant": det_mod,
        "inverse_key": inv_key
    }
