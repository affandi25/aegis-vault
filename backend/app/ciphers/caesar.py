"""
================================================================================
CAESAR CIPHER (Level 1: Restricted)
================================================================================
Cara kerja singkat:
1. Kunci berupa bilangan bulat shift (1..25) selain 0 dan kelipatan 26.
2. Enkripsi: geser posisi setiap huruf ke kanan sejauh k dalam alfabet mod 26:
   C = (P + k) mod 26
3. Dekripsi: geser balik ke kiri dengan pergeseran invers inv_k = (26 - k) mod 26:
   P = (C + inv_k) mod 26
4. Karakter selain huruf (spasi, angka, tanda baca) dipertahankan apa adanya.
================================================================================
"""


def validate_caesar_key(shift: int) -> int:
    """Memvalidasi dan menormalkan kunci geser Caesar agar bernilai 1..25 (bukan 0/kelipatan 26)."""
    if not isinstance(shift, int):                                          # Cek apakah input shift bertipe integer
        try:
            shift = int(shift)                                               # Coba konversi ke integer (misal dari string/JSON)
        except (ValueError, TypeError):
            raise ValueError("Kunci pergeseran Caesar harus berupa bilangan bulat.")  # Tolak jika gagal jadi bilangan bulat
    shift = shift % 26                                                       # Perkecil nilai geser ke rentang 0..25 (modulo 26 huruf)
    if shift == 0:                                                           # Jika hasil mod 26 adalah 0 (teks tidak bergeser sama sekali)
        raise ValueError("Kunci pergeseran Caesar tidak boleh bernilai 0 atau kelipatan 26.")  # Tolak kunci lemah/identitas
    return shift                                                             # Kembalikan kunci pergeseran yang sudah valid


def caesar_encrypt(plaintext: str, shift: int) -> dict:
    """Mengenkripsi teks asli (plaintext) menjadi ciphertext dengan menggeser huruf sejauh kunci shift."""
    k = validate_caesar_key(shift)                                           # Validasi kunci shift agar bernilai 1..25
    result = []                                                              # Tampungan daftar karakter hasil enkripsi
    for char in plaintext:                                                   # Iterasi satu per satu karakter pada plaintext
        if 'A' <= char <= 'Z':                                               # Jika karakter adalah huruf kapital A-Z
            result.append(chr((ord(char) - ord('A') + k) % 26 + ord('A')))   # Ubah ke 0..25, geser +k mod 26, balik ke ASCII kapital
        elif 'a' <= char <= 'z':                                             # Jika karakter adalah huruf kecil a-z
            result.append(chr((ord(char) - ord('a') + k) % 26 + ord('a')))   # Ubah ke 0..25, geser +k mod 26, balik ke ASCII kecil
        else:
            result.append(char)                                              # Selain huruf (spasi/angka/simbol), biarkan tidak berubah
    ciphertext = "".join(result)                                             # Gabungkan semua karakter menjadi string ciphertext
    return {                                                                 # Kembalikan hasil enkripsi dan nilai geser
        "ciphertext": ciphertext,
        "shift": k
    }


def caesar_decrypt(ciphertext: str, shift: int) -> dict:
    """Mendekripsi ciphertext kembali menjadi plaintext menggunakan pergeseran balik (26 - k) mod 26."""
    k = validate_caesar_key(shift)                                           # Validasi kunci shift yang sama seperti saat enkripsi
    # Dekripsi adalah enkripsi dengan pergeseran (26 - k) mod 26
    inv_k = (26 - k) % 26                                                    # Hitung pergeseran balik (invers aditif mod 26)
    result = []                                                              # Tampungan daftar karakter hasil dekripsi
    for char in ciphertext:                                                  # Iterasi satu per satu karakter pada ciphertext
        if 'A' <= char <= 'Z':                                               # Jika huruf kapital A-Z
            result.append(chr((ord(char) - ord('A') + inv_k) % 26 + ord('A')))  # Geser sebesar inv_k mod 26 untuk kembali ke huruf awal
        elif 'a' <= char <= 'z':                                             # Jika huruf kecil a-z
            result.append(chr((ord(char) - ord('a') + inv_k) % 26 + ord('a')))  # Geser sebesar inv_k mod 26 untuk huruf kecil
        else:
            result.append(char)                                              # Selain huruf (spasi/angka/simbol), tetap dipertahankan
    plaintext = "".join(result)                                              # Gabungkan karakter menjadi plaintext asli
    return {                                                                 # Kembalikan plaintext hasil dekripsi dan nilai shift
        "plaintext": plaintext,
        "shift": k
    }
