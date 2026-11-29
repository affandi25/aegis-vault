import math
import random


def mod_inverse(a: int, m: int = 26) -> int:
    a = a % m
    try:
        return pow(a, -1, m)
    except (ValueError, TypeError):
        raise ValueError(f"Determinan {a} tidak memiliki invers modulo {m} (karena gcd({a}, {m}) != 1). Kunci matriks tidak valid!")


def matrix_det_2x2(matrix: list[list[int]]) -> int:
    return (matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0])


def matrix_det_3x3(matrix: list[list[int]]) -> int:
    m = matrix
    return (
        m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1])
        - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])
        + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
    )


def validate_and_invert_key(key: list[list[int]]) -> tuple[list[list[int]], int]:
    n = len(key)
    if n not in (2, 3) or any(len(row) != n for row in key):
        raise ValueError("Kunci Hill harus berupa matriks persegi 2x2 atau 3x3.")

    # Pastikan elemen bernilai integer mod 26
    clean_key = [[int(cell) % 26 for cell in row] for row in key]

    if n == 2:
        det = matrix_det_2x2(clean_key)
        det_mod = det % 26
        inv_det = mod_inverse(det_mod, 26)

        # Adjugate 2x2: [[d, -b], [-c, a]]
        adj = [
            [clean_key[1][1], -clean_key[0][1]],
            [-clean_key[1][0], clean_key[0][0]]
        ]
        inv_matrix = [
            [(adj[r][c] * inv_det) % 26 for c in range(2)]
            for r in range(2)
        ]
    else:  # n == 3
        det = matrix_det_3x3(clean_key)
        det_mod = det % 26
        inv_det = mod_inverse(det_mod, 26)

        m = clean_key
        # Adjugate adalah transpose dari matriks kofaktor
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
        # Transpose
        adj = [[cofactors[c][r] for c in range(3)] for r in range(3)]
        inv_matrix = [
            [(adj[r][c] * inv_det) % 26 for c in range(3)]
            for r in range(3)
        ]

    return inv_matrix, det_mod


def generate_random_hill_key(size: int = 2) -> list[list[int]]:
    if size not in (2, 3):
        size = 2

    while True:
        candidate = [[random.randint(1, 25) for _ in range(size)] for _ in range(size)]
        det = matrix_det_2x2(candidate) if size == 2 else matrix_det_3x3(candidate)
        det_mod = det % 26
        if math.gcd(det_mod, 26) == 1:
            return candidate


def hill_encrypt(plaintext: str, key: list[list[int]]) -> dict:
    _, det_mod = validate_and_invert_key(key)
    n = len(key)

    # Ekstrak karakter alfabet dan simpan posisinya
    letters = []
    positions = []
    cases = []

    for idx, ch in enumerate(plaintext):
        if ch.isalpha():
            letters.append(ch.upper())
            positions.append(idx)
            cases.append(ch.isupper())

    # Padding dengan 'X' jika tidak habis dibagi ukuran blok n
    pad_count = (n - (len(letters) % n)) % n
    for _ in range(pad_count):
        letters.append('X')
        cases.append(True)

    # Enkripsi per blok n
    enc_letters = []
    for i in range(0, len(letters), n):
        block = [ord(letters[i + j]) - ord('A') for j in range(n)]
        for r in range(n):
            val = sum(key[r][c] * block[c] for c in range(n)) % 26
            enc_letters.append(chr(val + ord('A')))

    # Rekonstruksi teks dengan mempertahankan spasi & tanda baca
    result = list(plaintext)
    for pos, orig_case, enc_ch in zip(positions, cases[:len(positions)], enc_letters[:len(positions)]):
        result[pos] = enc_ch if orig_case else enc_ch.lower()

    # Tambahkan sisa huruf padding di bagian akhir teks jika ada
    if pad_count > 0:
        result.extend(enc_letters[len(positions):])

    return {
        "ciphertext": "".join(result),
        "determinant": det_mod,
        "key": key
    }


def hill_decrypt(ciphertext: str, key: list[list[int]]) -> dict:
    inv_key, det_mod = validate_and_invert_key(key)
    n = len(key)

    letters = []
    positions = []
    cases = []

    for idx, ch in enumerate(ciphertext):
        if ch.isalpha():
            letters.append(ch.upper())
            positions.append(idx)
            cases.append(ch.isupper())

    # Jika ciphertext memiliki panjang huruf tidak kelipatan n, pad dengan X
    pad_count = (n - (len(letters) % n)) % n
    for _ in range(pad_count):
        letters.append('X')
        cases.append(True)

    # Dekripsi per blok n
    dec_letters = []
    for i in range(0, len(letters), n):
        block = [ord(letters[i + j]) - ord('A') for j in range(n)]
        for r in range(n):
            val = sum(inv_key[r][c] * block[c] for c in range(n)) % 26
            dec_letters.append(chr(val + ord('A')))

    # Rekonstruksi teks
    result = list(ciphertext)
    for pos, orig_case, dec_ch in zip(positions, cases[:len(positions)], dec_letters[:len(positions)]):
        result[pos] = dec_ch if orig_case else dec_ch.lower()

    return {
        "plaintext": "".join(result),
        "determinant": det_mod,
        "inverse_key": inv_key
    }
