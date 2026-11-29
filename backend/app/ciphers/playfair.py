def generate_playfair_matrix(key: str) -> list[list[str]]:
    cleaned_key = "".join([c.upper() for c in key if c.isalpha()]).replace('J', 'I')
    used = set()
    matrix_chars = []

    for char in cleaned_key:
        if char not in used:
            used.add(char)
            matrix_chars.append(char)

    alphabet = "ABCDEFGHIKLMNOPQRSTUVWXYZ"  # 25 huruf tanpa J
    for char in alphabet:
        if char not in used:
            used.add(char)
            matrix_chars.append(char)

    # Susun matriks 5x5
    return [matrix_chars[i * 5:(i + 1) * 5] for i in range(5)]


def _get_char_pos(matrix: list[list[str]], char: str) -> tuple[int, int]:
    target = 'I' if char == 'J' else char
    for r in range(5):
        for c in range(5):
            if matrix[r][c] == target:
                return r, c
    raise ValueError(f"Karakter {char} tidak ditemukan dalam matriks Playfair.")


def prepare_playfair_digraphs(text: str) -> list[tuple[str, str]]:
    raw_letters = [c.upper().replace('J', 'I') for c in text if c.isalpha()]
    digraphs = []
    i = 0
    n = len(raw_letters)

    while i < n:
        c1 = raw_letters[i]
        if i + 1 == n:
            c2 = 'X' if c1 != 'X' else 'Z'
            digraphs.append((c1, c2))
            i += 1
        elif c1 == raw_letters[i + 1]:
            c2 = 'X' if c1 != 'X' else 'Z'
            digraphs.append((c1, c2))
            i += 1
        else:
            c2 = raw_letters[i + 1]
            digraphs.append((c1, c2))
            i += 2

    return digraphs


def playfair_encrypt(plaintext: str, key: str) -> dict:
    if not key or not any(c.isalpha() for c in key):
        raise ValueError("Kunci Playfair harus memiliki minimal 1 karakter alfabet.")

    matrix = generate_playfair_matrix(key)
    digraphs = prepare_playfair_digraphs(plaintext)
    encrypted_pairs = []

    for c1, c2 in digraphs:
        r1, col1 = _get_char_pos(matrix, c1)
        r2, col2 = _get_char_pos(matrix, c2)

        if r1 == r2:
            # Baris sama: geser ke kanan
            enc1 = matrix[r1][(col1 + 1) % 5]
            enc2 = matrix[r2][(col2 + 1) % 5]
        elif col1 == col2:
            # Kolom sama: geser ke bawah
            enc1 = matrix[(r1 + 1) % 5][col1]
            enc2 = matrix[(r2 + 1) % 5][col2]
        else:
            # Persegi panjang: tukar kolom
            enc1 = matrix[r1][col2]
            enc2 = matrix[r2][col1]

        encrypted_pairs.append(enc1 + enc2)

    ciphertext = " ".join(encrypted_pairs)
    return {
        "ciphertext": ciphertext,
        "matrix": matrix,
        "digraphs": ["".join(p) for p in digraphs]
    }


def playfair_decrypt(ciphertext: str, key: str) -> dict:
    if not key or not any(c.isalpha() for c in key):
        raise ValueError("Kunci Playfair harus memiliki minimal 1 karakter alfabet.")

    matrix = generate_playfair_matrix(key)
    raw_letters = [c.upper().replace('J', 'I') for c in ciphertext if c.isalpha()]
    
    if len(raw_letters) % 2 != 0:
        raw_letters.append('X')

    decrypted_pairs = []
    for i in range(0, len(raw_letters), 2):
        c1 = raw_letters[i]
        c2 = raw_letters[i + 1]
        r1, col1 = _get_char_pos(matrix, c1)
        r2, col2 = _get_char_pos(matrix, c2)

        if r1 == r2:
            # Baris sama: geser ke kiri
            dec1 = matrix[r1][(col1 - 1 + 5) % 5]
            dec2 = matrix[r2][(col2 - 1 + 5) % 5]
        elif col1 == col2:
            # Kolom sama: geser ke atas
            dec1 = matrix[(r1 - 1 + 5) % 5][col1]
            dec2 = matrix[(r2 - 1 + 5) % 5][col2]
        else:
            # Persegi panjang: tukar kolom
            dec1 = matrix[r1][col2]
            dec2 = matrix[r2][col1]

        decrypted_pairs.append(dec1 + dec2)

    plaintext = "".join(decrypted_pairs)
    return {
        "plaintext": plaintext,
        "matrix": matrix
    }
