"""
================================================================================
PLAYFAIR CIPHER (Level 3: Secret)
================================================================================
Cara kerja singkat:
1. Buat tabel matriks 5x5 (25 huruf A-Z, huruf 'J' dilebur ke 'I') dari kata kunci.
2. Pecah teks menjadi pasangan 2 huruf (digraf). Jika ada huruf kembar dalam satu
   pasangan (misal LL), sisipkan 'X'. Jika jumlah huruf ganjil, tambah 'X' di akhir.
3. Enkripsi tiap pasangan pakai 3 aturan:
   - Sama baris       -> geser 1 ke KANAN  ((kol + 1) % 5)
   - Sama kolom       -> geser 1 ke BAWAH  ((bar + 1) % 5)
   - Persegi panjang  -> tukar kolomnya di baris masing-masing
4. Dekripsi adalah kebalikannya: sama baris geser KIRI, sama kolom geser ATAS,
   persegi panjang tetap tukar kolom.
================================================================================
"""


def generate_playfair_matrix(key: str) -> list[list[str]]:
    """Membangun tabel matriks kunci Playfair ukuran 5x5 (25 huruf tanpa J) dari kata kunci."""
    # Ambil hanya huruf alfabet dari kunci, kapitalkan, lalu ubah 'J' -> 'I'
    cleaned_key = "".join([c.upper() for c in key if c.isalpha()]).replace('J', 'I')
    used = set()          # Menyimpan huruf yang sudah masuk agar tidak duplikat
    matrix_chars = []     # Daftar 25 huruf berurutan sebelum dipotong jadi 5x5

    # Langkah 1: Masukkan semua huruf unik dari kata kunci terlebih dahulu
    for char in cleaned_key:                    # Telusuri tiap huruf kunci bersih
        if char not in used:                    # Hanya ambil jika huruf belum pernah masuk matriks
            used.add(char)                      # Tandai huruf sudah terpakai
            matrix_chars.append(char)           # Masukkan ke urutan tabel 5x5

    # Langkah 2: Lengkapi sisa kotak dengan huruf A-Z (tanpa J) yang belum dipakai
    alphabet = "ABCDEFGHIKLMNOPQRSTUVWXYZ"      # 25 huruf standar Playfair tanpa J
    for char in alphabet:                       # Telusuri alfabet satu per satu
        if char not in used:                    # Jika huruf belum ada di dalam kata kunci
            used.add(char)                      # Tandai sudah dipakai
            matrix_chars.append(char)           # Tambahkan di belakang huruf-huruf kunci

    # Langkah 3: Potong 25 huruf menjadi 5 baris x 5 kolom
    return [matrix_chars[i * 5:(i + 1) * 5] for i in range(5)]  # Pecah per 5 elemen menjadi list 2D


def _get_char_pos(matrix: list[list[str]], char: str) -> tuple[int, int]:
    """Mencari koordinat posisi (baris, kolom) sebuah huruf di dalam matriks Playfair 5x5."""
    # Cari posisi (baris, kolom) dari sebuah huruf di dalam matriks 5x5
    target = 'I' if char == 'J' else char       # Leburkan J menjadi I agar cocok dengan isi matriks
    for r in range(5):                          # Loop baris 0..4
        for c in range(5):                      # Loop kolom 0..4
            if matrix[r][c] == target:          # Jika sel matriks cocok dengan huruf target
                return r, c                     # Kembalikan koordinat (baris, kolom)
    raise ValueError(f"Karakter {char} tidak ditemukan dalam matriks Playfair.")  # Error jika bukan A-Z


def prepare_playfair_digraphs(text: str) -> list[tuple[str, str]]:
    """Memecah teks menjadi pasangan 2 huruf (digraf) serta menyisipkan 'X'/'Z' jika kembar atau ganjil."""
    # Bersihkan teks: ambil huruf saja, ubah kapital, dan lebur J -> I
    raw_letters = [c.upper().replace('J', 'I') for c in text if c.isalpha()]
    digraphs = []                               # Tampungan pasangan digraf (c1, c2)
    i = 0                                       # Indeks pembacaan huruf mulai dari posisi 0
    n = len(raw_letters)                        # Total huruf bersih yang akan dipecah

    # Pecah teks menjadi pasangan 2 huruf (c1, c2)
    while i < n:                                # Ulangi selama masih ada huruf tersisa
        c1 = raw_letters[i]                     # Ambil huruf pertama pada pasangan saat ini
        if i + 1 == n:
            # Kasus 1: Sisa 1 huruf terakhir (panjang ganjil) -> tambah padding 'X' (atau 'Z' jika c1='X')
            c2 = 'X' if c1 != 'X' else 'Z'      # Pilih 'X' agar tidak kembar dengan c1, atau 'Z' jika c1='X'
            digraphs.append((c1, c2))           # Simpan pasangan terakhir
            i += 1                              # Maju 1 langkah (loop selesai)
        elif c1 == raw_letters[i + 1]:
            # Kasus 2: Dua huruf berdampingan kembar (misal LL) -> sisipkan 'X' di tengah
            # i hanya maju 1 agar huruf kedua tetap diproses pada pasangan berikutnya
            c2 = 'X' if c1 != 'X' else 'Z'      # Sisipkan huruf pemisah 'X' (atau 'Z' jika kembar XX)
            digraphs.append((c1, c2))           # Simpan pasangan dengan sisipan
            i += 1                              # Hanya maju 1 agar huruf kedua diproses ulang sebagai c1 baru
        else:
            # Kasus 3: Dua huruf berbeda -> langsung pasangkan, lalu lompat 2 huruf
            c2 = raw_letters[i + 1]             # Ambil huruf berikutnya sebagai pasangan c2
            digraphs.append((c1, c2))           # Simpan pasangan digraf utuh
            i += 2                              # Lompat 2 huruf ke pasangan selanjutnya

    return digraphs                             # Kembalikan daftar lengkap pasangan digraf


def playfair_encrypt(plaintext: str, key: str) -> dict:
    """Mengenkripsi plaintext per pasangan digraf menggunakan matriks 5x5 dan 3 aturan geser Playfair."""
    # Validasi: kunci minimal harus mengandung 1 huruf alfabet
    if not key or not any(c.isalpha() for c in key):
        raise ValueError("Kunci Playfair harus memiliki minimal 1 karakter alfabet.")  # Tolak kunci kosong/angka saja

    matrix = generate_playfair_matrix(key)      # Buat tabel kunci 5x5
    digraphs = prepare_playfair_digraphs(plaintext)  # Pecah plaintext jadi pasangan digraf
    encrypted_pairs = []                        # Tampungan pasangan huruf hasil enkripsi

    for c1, c2 in digraphs:                     # Proses setiap pasang huruf (c1, c2)
        # Ambil koordinat (baris, kolom) kedua huruf
        r1, col1 = _get_char_pos(matrix, c1)    # Cari posisi c1 pada matriks 5x5
        r2, col2 = _get_char_pos(matrix, c2)    # Cari posisi c2 pada matriks 5x5

        if r1 == r2:
            # Aturan 1 (Baris sama): geser 1 langkah ke KANAN (% 5 agar melingkar ke kolom 0)
            enc1 = matrix[r1][(col1 + 1) % 5]   # Huruf kanan dari c1
            enc2 = matrix[r2][(col2 + 1) % 5]   # Huruf kanan dari c2
        elif col1 == col2:
            # Aturan 2 (Kolom sama): geser 1 langkah ke BAWAH (% 5 agar melingkar ke baris 0)
            enc1 = matrix[(r1 + 1) % 5][col1]   # Huruf di bawah c1
            enc2 = matrix[(r2 + 1) % 5][col2]   # Huruf di bawah c2
        else:
            # Aturan 3 (Persegi panjang): tetap di baris sendiri, tapi TUKAR kolomnya
            enc1 = matrix[r1][col2]             # Baris c1, kolom c2
            enc2 = matrix[r2][col1]             # Baris c2, kolom c1

        encrypted_pairs.append(enc1 + enc2)     # Gabungkan 2 huruf hasil substitusi ke daftar

    # Gabungkan tiap pasangan ciphertext dipisahkan spasi (contoh: "GA TL MZ")
    ciphertext = " ".join(encrypted_pairs)      # Format digraf dipisah spasi agar mudah dibaca
    return {                                    # Kembalikan ciphertext, matriks 5x5, dan digraf asal
        "ciphertext": ciphertext,
        "matrix": matrix,
        "digraphs": ["".join(p) for p in digraphs]
    }


def playfair_decrypt(ciphertext: str, key: str) -> dict:
    """Mendekripsi ciphertext per pasangan digraf memakai arah geser balik pada matriks 5x5 yang sama."""
    # Validasi kunci sama seperti saat enkripsi
    if not key or not any(c.isalpha() for c in key):
        raise ValueError("Kunci Playfair harus memiliki minimal 1 karakter alfabet.")  # Tolak jika kunci tidak punya huruf

    matrix = generate_playfair_matrix(key)      # Bangun ulang matriks 5x5 yang sama
    raw_letters = [c.upper().replace('J', 'I') for c in ciphertext if c.isalpha()]  # Ambil huruf ciphertext saja

    # Pastikan jumlah huruf genap sebelum dipecah per 2 huruf
    if len(raw_letters) % 2 != 0:               # Jika input ciphertext ganjil (misal user kurang mengetik 1 huruf)
        raw_letters.append('X')                 # Genapkan sementara dengan 'X' agar tidak IndexError

    decrypted_pairs = []                        # Tampungan pasangan huruf hasil dekripsi
    # Loop melompat 2 huruf sekaligus (0, 2, 4, ...)
    for i in range(0, len(raw_letters), 2):
        c1 = raw_letters[i]                     # Huruf pertama pasangan ciphertext
        c2 = raw_letters[i + 1]                 # Huruf kedua pasangan ciphertext
        r1, col1 = _get_char_pos(matrix, c1)    # Cari koordinat c1 di matriks 5x5
        r2, col2 = _get_char_pos(matrix, c2)    # Cari koordinat c2 di matriks 5x5

        if r1 == r2:
            # Kebalikan Aturan 1 (Baris sama): geser 1 langkah ke KIRI (+ 5 agar tidak negatif)
            dec1 = matrix[r1][(col1 - 1 + 5) % 5]  # Huruf kiri dari c1
            dec2 = matrix[r2][(col2 - 1 + 5) % 5]  # Huruf kiri dari c2
        elif col1 == col2:
            # Kebalikan Aturan 2 (Kolom sama): geser 1 langkah ke ATAS (+ 5 agar tidak negatif)
            dec1 = matrix[(r1 - 1 + 5) % 5][col1]  # Huruf di atas c1
            dec2 = matrix[(r2 - 1 + 5) % 5][col2]  # Huruf di atas c2
        else:
            # Kebalikan Aturan 3 (Persegi panjang): tetap TUKAR kolomnya
            dec1 = matrix[r1][col2]             # Baris c1, kolom c2
            dec2 = matrix[r2][col1]             # Baris c2, kolom c1

        decrypted_pairs.append(dec1 + dec2)     # Simpan pasangan hasil dekripsi

    plaintext = "".join(decrypted_pairs)        # Gabungkan semua pasangan menjadi teks hasil dekripsi
    return {                                    # Kembalikan plaintext dan matriks kunci 5x5
        "plaintext": plaintext,
        "matrix": matrix
    }
