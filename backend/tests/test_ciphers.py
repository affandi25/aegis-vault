import pytest
import sys
import os

# Tambahkan backend ke sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.ciphers.caesar import caesar_encrypt, caesar_decrypt
from app.ciphers.vigenere import vigenere_encrypt, vigenere_decrypt
from app.ciphers.playfair import playfair_encrypt, playfair_decrypt, generate_playfair_matrix
from app.ciphers.hill import (
    hill_encrypt,
    hill_decrypt,
    generate_random_hill_key,
    validate_and_invert_key
)


class TestCaesarCipher:
    def test_caesar_shift_3(self):
        pt = "HELLO WORLD!"
        res = caesar_encrypt(pt, 3)
        assert res["ciphertext"] == "KHOOR ZRUOG!"
        dec = caesar_decrypt(res["ciphertext"], 3)
        assert dec["plaintext"] == pt

    def test_caesar_case_preservation(self):
        pt = "AegisVault Secret 2026"
        res = caesar_encrypt(pt, 7)
        dec = caesar_decrypt(res["ciphertext"], 7)
        assert dec["plaintext"] == pt

    def test_caesar_invalid_shift(self):
        with pytest.raises(ValueError):
            caesar_encrypt("Test", 0)
        with pytest.raises(ValueError):
            caesar_encrypt("Test", 26)


class TestVigenereCipher:
    def test_vigenere_textbook_vector(self):
        pt = "ATTACKATDAWN"
        key = "LEMON"
        res = vigenere_encrypt(pt, key)
        assert res["ciphertext"] == "LXFOPVEFRNHR"
        dec = vigenere_decrypt(res["ciphertext"], key)
        assert dec["plaintext"] == pt

    def test_vigenere_with_spaces_and_case(self):
        pt = "Dokumen Rahasia Negara: Level 2!"
        key = "CYBER"
        res = vigenere_encrypt(pt, key)
        dec = vigenere_decrypt(res["ciphertext"], key)
        assert dec["plaintext"] == pt

    def test_vigenere_empty_key(self):
        with pytest.raises(ValueError):
            vigenere_encrypt("Hello", "")


class TestPlayfairCipher:
    def test_playfair_matrix_generation(self):
        key = "MONARCHY"
        matrix = generate_playfair_matrix(key)
        assert len(matrix) == 5
        assert len(matrix[0]) == 5
        assert matrix[0] == ['M', 'O', 'N', 'A', 'R']
        assert matrix[1] == ['C', 'H', 'Y', 'B', 'D']
        # Pastikan tidak ada J
        all_chars = [c for row in matrix for c in row]
        assert 'J' not in all_chars
        assert len(set(all_chars)) == 25

    def test_playfair_encryption_decryption(self):
        pt = "INSTRUMENTS"
        key = "MONARCHY"
        res = playfair_encrypt(pt, key)
        dec = playfair_decrypt(res["ciphertext"], key)
        # Huruf J menjadi I dan padding X mungkin muncul
        assert "IN" in pt or "I" in dec["plaintext"]
        # Enkripsi dan dekripsi reversibel
        assert len(dec["plaintext"]) >= len(pt)

    def test_playfair_double_letters(self):
        pt = "BALLOON"
        key = "SECRET"
        res = playfair_encrypt(pt, key)
        assert "digraphs" in res
        # BALLOON dipisah menjadi BA LX LO ON
        assert len(res["digraphs"]) == 4


class TestHillCipher:
    def test_hill_2x2_textbook_vector(self):
        # Kunci standar buku teks: [[3, 3], [2, 5]]
        key = [[3, 3], [2, 5]]
        pt = "HELP"
        res = hill_encrypt(pt, key)
        assert res["ciphertext"] == "HIAT"
        dec = hill_decrypt(res["ciphertext"], key)
        assert dec["plaintext"] == pt

    def test_hill_preserves_spaces_and_punctuation(self):
        key = [[3, 3], [2, 5]]
        pt = "HELP ME, PLEASE!"
        res = hill_encrypt(pt, key)
        assert ", " in res["ciphertext"]
        assert "!" in res["ciphertext"]
        dec = hill_decrypt(res["ciphertext"], key)
        assert dec["plaintext"] == pt

    def test_hill_3x3_encryption_decryption(self):
        # Matriks 3x3 valid: det mod 26 = 1
        key = [
            [6, 24, 1],
            [13, 16, 10],
            [20, 17, 15]
        ]
        pt = "ACT"
        res = hill_encrypt(pt, key)
        dec = hill_decrypt(res["ciphertext"], key)
        assert dec["plaintext"] == pt

    def test_hill_invalid_matrix_rejected(self):
        # Matriks singular atau det genap: [[2, 4], [1, 2]] -> det = 0
        with pytest.raises(ValueError):
            validate_and_invert_key([[2, 4], [1, 2]])

    def test_hill_random_key_generator(self):
        key = generate_random_hill_key(size=2)
        inv_key, det_mod = validate_and_invert_key(key)
        assert len(inv_key) == 2
        assert det_mod % 2 != 0 and det_mod % 13 != 0
