-- ==============================================================================
-- AEGISVAULT - DATABASE & SCHEMA INITIALIZATION SCRIPT (POSTGRESQL)
-- Matakuliah: Pengantar Keamanan Siber (Classical Substitution Cipher)
-- ==============================================================================

-- 1. Buat Database (jalankan sekali di database bawaan 'postgres'):
--    CREATE DATABASE aegis_vault;
--
-- 2. Seluruh DDL di bawah ini dijalankan SETELAH terkoneksi ke database
--    'aegis_vault'. Bila dijalankan lewat psql:
--    psql -U postgres -d aegis_vault -f init_db.sql
-- ==============================================================================

-- 3. Tabel 'users' - pemilik brankas masing-masing.
--    Password TIDAK disimpan mentah: hanya PBKDF2-HMAC-SHA256 + salt acak per user.
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(32) NOT NULL UNIQUE,
    password_hash VARCHAR(128) NOT NULL,
    password_salt VARCHAR(64) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);

-- 4. Tabel 'vault_notes' (Zero-Knowledge Architecture + kepemilikan per user)
--    Prinsip Keamanan Siber:
--    - Plaintext TIDAK PERNAH disimpan di database.
--    - Hanya Ciphertext yang disimpan.
--    - Key/Passkey TIDAK disimpan di database (disimpan di kepala pengguna/pengirim).
--    - owner_id memisahkan brankas antar user.
CREATE TABLE IF NOT EXISTS vault_notes (
    id SERIAL PRIMARY KEY,
    owner_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    ciphertext TEXT NOT NULL,
    cipher_algorithm VARCHAR(50) NOT NULL,  -- 'caesar', 'vigenere', 'playfair', 'hill'
    hill_matrix_size INT DEFAULT 2,          -- Opsional: Khusus Hill Cipher (2x2 atau 3x3)
    key_hash VARCHAR(64),                    -- SHA-256 fingerprint kunci rahasia
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Buat Index untuk pencarian cepat berdasarkan pemilik, algoritma dan waktu
CREATE INDEX IF NOT EXISTS idx_vault_notes_owner ON vault_notes(owner_id);
CREATE INDEX IF NOT EXISTS idx_vault_notes_algorithm ON vault_notes(cipher_algorithm);
CREATE INDEX IF NOT EXISTS idx_vault_notes_created_at ON vault_notes(created_at DESC);

-- ==============================================================================
-- CATATAN MIGRASI
-- Skema lama tidak punya tabel 'users' dan kolom 'owner_id'.
-- Untuk database demo lama, reset dulu (data demo tidak berharga):
--     DROP TABLE IF EXISTS vault_notes CASCADE;
--     DROP TABLE IF EXISTS users CASCADE;
-- lalu jalankan ulang script ini. Atau hapus backend/vault.db bila memakai SQLite.
-- ==============================================================================
