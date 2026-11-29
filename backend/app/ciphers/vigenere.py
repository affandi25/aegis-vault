def clean_vigenere_key(key: str) -> str:
    if not key or not isinstance(key, str):
        raise ValueError("Kunci Vigenère harus berupa teks string.")
    cleaned = "".join([c.upper() for c in key if c.isalpha()])
    if not cleaned:
        raise ValueError("Kunci Vigenère harus memiliki minimal 1 karakter alfabet (A-Z).")
    return cleaned


def vigenere_encrypt(plaintext: str, key: str) -> dict:
    valid_key = clean_vigenere_key(key)
    result = []
    key_idx = 0
    key_len = len(valid_key)

    for char in plaintext:
        if 'A' <= char <= 'Z':
            shift = ord(valid_key[key_idx % key_len]) - ord('A')
            result.append(chr((ord(char) - ord('A') + shift) % 26 + ord('A')))
            key_idx += 1
        elif 'a' <= char <= 'z':
            shift = ord(valid_key[key_idx % key_len]) - ord('A')
            result.append(chr((ord(char) - ord('a') + shift) % 26 + ord('a')))
            key_idx += 1
        else:
            result.append(char)

    return {
        "ciphertext": "".join(result),
        "key": valid_key
    }


def vigenere_decrypt(ciphertext: str, key: str) -> dict:
    valid_key = clean_vigenere_key(key)
    result = []
    key_idx = 0
    key_len = len(valid_key)

    for char in ciphertext:
        if 'A' <= char <= 'Z':
            shift = ord(valid_key[key_idx % key_len]) - ord('A')
            result.append(chr((ord(char) - ord('A') - shift + 26) % 26 + ord('A')))
            key_idx += 1
        elif 'a' <= char <= 'z':
            shift = ord(valid_key[key_idx % key_len]) - ord('A')
            result.append(chr((ord(char) - ord('a') - shift + 26) % 26 + ord('a')))
            key_idx += 1
        else:
            result.append(char)

    return {
        "plaintext": "".join(result),
        "key": valid_key
    }
