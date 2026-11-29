def validate_caesar_key(shift: int) -> int:
    if not isinstance(shift, int):
        try:
            shift = int(shift)
        except (ValueError, TypeError):
            raise ValueError("Kunci pergeseran Caesar harus berupa bilangan bulat.")
    shift = shift % 26
    if shift == 0:
        raise ValueError("Kunci pergeseran Caesar tidak boleh bernilai 0 atau kelipatan 26.")
    return shift


def caesar_encrypt(plaintext: str, shift: int) -> dict:
    k = validate_caesar_key(shift)
    result = []
    for char in plaintext:
        if 'A' <= char <= 'Z':
            result.append(chr((ord(char) - ord('A') + k) % 26 + ord('A')))
        elif 'a' <= char <= 'z':
            result.append(chr((ord(char) - ord('a') + k) % 26 + ord('a')))
        else:
            result.append(char)
    ciphertext = "".join(result)
    return {
        "ciphertext": ciphertext,
        "shift": k
    }


def caesar_decrypt(ciphertext: str, shift: int) -> dict:
    k = validate_caesar_key(shift)
    # Dekripsi adalah enkripsi dengan pergeseran (26 - k) mod 26
    inv_k = (26 - k) % 26
    result = []
    for char in ciphertext:
        if 'A' <= char <= 'Z':
            result.append(chr((ord(char) - ord('A') + inv_k) % 26 + ord('A')))
        elif 'a' <= char <= 'z':
            result.append(chr((ord(char) - ord('a') + inv_k) % 26 + ord('a')))
        else:
            result.append(char)
    plaintext = "".join(result)
    return {
        "plaintext": plaintext,
        "shift": k
    }
