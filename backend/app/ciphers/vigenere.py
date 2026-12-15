"""
================================================================================
VIGENÈRE CIPHER (Level 2: Confidential)
================================================================================
Cara kerja singkat:
1. Bersihkan kata kunci: ambil huruf alfabet saja dan ubah menjadi huruf kapital.
2. Enkripsi polialfabetik: setiap huruf plaintext digeser berdasarkan huruf kunci
   pada indeks yang sesuai (diulang siklik dengan key_idx % key_len):
   C_i = (P_i + K_i) mod 26
3. Spasi, angka, dan tanda baca tetap dipertahankan dan TIDAK menggeser indeks kunci.
4. Dekripsi: geser ke arah sebaliknya:
   P_i = (C_i - K_i + 26) mod 26
================================================================================
"""


def clean_vigenere_key(key: str) -> str:
    """Membersihkan kata kunci Vigenère agar hanya berisi huruf kapital A-Z yang valid."""
    if not key or not isinstance(key, str):                                  # Pastikan kunci tidak kosong dan bertipe string
        raise ValueError("Kunci Vigenère harus berupa teks string.")         # Tolak jika tipe kunci salah/kosong
    cleaned = "".join([c.upper() for c in key if c.isalpha()])               # Ambil huruf alfabet saja lalu ubah ke huruf kapital
    if not cleaned:                                                          # Jika setelah dibersihkan tidak ada huruf sama sekali
        raise ValueError("Kunci Vigenère harus memiliki minimal 1 karakter alfabet (A-Z).")  # Tolak kunci tanpa huruf
    return cleaned                                                           # Kembalikan kata kunci bersih (misal "CYBER")


def vigenere_encrypt(plaintext: str, key: str) -> dict:
    """Mengenkripsi plaintext secara polialfabetik dengan pergeseran mengikuti huruf kata kunci berulang."""
    valid_key = clean_vigenere_key(key)                                      # Bersihkan & validasi kata kunci menjadi kapital A-Z
    result = []                                                              # Tampungan karakter hasil enkripsi
    key_idx = 0                                                              # Penunjuk posisi huruf kunci saat ini (mulai dari 0)
    key_len = len(valid_key)                                                 # Panjang kata kunci untuk pengulangan siklik (modulo)

    for char in plaintext:                                                   # Iterasi tiap karakter pada plaintext
        if 'A' <= char <= 'Z':                                               # Jika huruf kapital A-Z
            shift = ord(valid_key[key_idx % key_len]) - ord('A')             # Hitung nilai geser (0..25) dari huruf kunci aktif
            result.append(chr((ord(char) - ord('A') + shift) % 26 + ord('A')))  # Enkripsi: (P + shift) mod 26, balik ke ASCII kapital
            key_idx += 1                                                     # Majukan indeks kunci hanya saat memproses huruf
        elif 'a' <= char <= 'z':                                             # Jika huruf kecil a-z
            shift = ord(valid_key[key_idx % key_len]) - ord('A')             # Ambil nilai geser dari huruf kunci yang sama
            result.append(chr((ord(char) - ord('a') + shift) % 26 + ord('a')))  # Enkripsi huruf kecil: (P + shift) mod 26
            key_idx += 1                                                     # Majukan indeks kunci ke posisi berikutnya
        else:
            result.append(char)                                              # Non-huruf (spasi/simbol) disalin tanpa memajukan key_idx

    return {                                                                 # Kembalikan ciphertext dan kunci yang sudah dinormalisasi
        "ciphertext": "".join(result),
        "key": valid_key
    }


def vigenere_decrypt(ciphertext: str, key: str) -> dict:
    """Mendekripsi ciphertext kembali menjadi plaintext dengan mengurangi pergeseran huruf kunci Vigenère."""
    valid_key = clean_vigenere_key(key)                                      # Bersihkan & validasi kata kunci agar sama dengan enkripsi
    result = []                                                              # Tampungan karakter hasil dekripsi
    key_idx = 0                                                              # Reset penunjuk posisi kunci mulai dari huruf pertama
    key_len = len(valid_key)                                                 # Panjang kata kunci untuk pengulangan modulo

    for char in ciphertext:                                                  # Iterasi tiap karakter pada ciphertext
        if 'A' <= char <= 'Z':                                               # Jika huruf kapital A-Z
            shift = ord(valid_key[key_idx % key_len]) - ord('A')             # Hitung nilai geser huruf kunci aktif (0..25)
            result.append(chr((ord(char) - ord('A') - shift + 26) % 26 + ord('A')))  # Dekripsi: (C - shift + 26) mod 26 agar tidak negatif
            key_idx += 1                                                     # Majukan indeks kunci ke huruf berikutnya
        elif 'a' <= char <= 'z':                                             # Jika huruf kecil a-z
            shift = ord(valid_key[key_idx % key_len]) - ord('A')             # Ambil nilai geser huruf kunci aktif
            result.append(chr((ord(char) - ord('a') - shift + 26) % 26 + ord('a')))  # Dekripsi huruf kecil: (C - shift + 26) mod 26
            key_idx += 1                                                     # Majukan indeks kunci ke posisi berikutnya
        else:
            result.append(char)                                              # Non-huruf disalin utuh tanpa mengubah urutan kunci

    return {                                                                 # Kembalikan plaintext asli dan kunci bersih
        "plaintext": "".join(result),
        "key": valid_key
    }
