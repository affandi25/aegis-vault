-- ==============================================================================
-- AEGISVAULT - DATABASE & SCHEMA INITIALIZATION SCRIPT (POSTGRESQL)
-- Matakuliah: Pengantar Keamanan Siber (Classical Substitution Cipher)
-- ==============================================================================

-- 1. Buat Database (Jalankan query ini di database bawaan 'postgres')
CREATE DATABASE aegis_vault;

-- ==============================================================================
-- 2. Pindah ke database 'aegis_vault' sebelum menjalankan script di bawah ini!
--    (Di pgAdmin: pilih database 'aegis_vault' lalu buka Query Tool di database tsb)
-- ==============================================================================

-- 3. Buat Tabel 'vault_notes' (Zero-Knowledge Architecture)
--    Prinsip Keamanan Siber:
--    - Plaintext TIDAK PERNAH disimpan di database.
--    - Hanya Ciphertext yang disimpan.
--    - Key/Passkey TIDAK disimpan di database (disimpan di kepala pengguna/pengirim).
CREATE TABLE IF NOT EXISTS vault_notes (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    ciphertext TEXT NOT NULL,
    cipher_algorithm VARCHAR(50) NOT NULL,  -- 'caesar', 'vigenere', 'playfair', 'hill'
    hill_matrix_size INT DEFAULT 2,          -- Opsional: Khusus Hill Cipher (2x2 atau 3x3)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Buat Index untuk pencarian cepat berdasarkan algoritma dan waktu
CREATE INDEX IF NOT EXISTS idx_vault_notes_algorithm ON vault_notes(cipher_algorithm);
CREATE INDEX IF NOT EXISTS idx_vault_notes_created_at ON vault_notes(created_at DESC);

-- ==============================================================================
-- 5. Data Uji Awal (Seed Data) - Opsional untuk mengetes isi database
-- ==============================================================================
INSERT INTO vault_notes (title, ciphertext, cipher_algorithm, created_at)
VALUES 
    (
        'Laporan Operasi Siber Alpha', 
        'KHOOR ZRUOG', 
        'caesar', 
        CURRENT_TIMESTAMP
    ),
    (
        'Protokol Rahasia Pentagon', 
        'RIJVS UYVJN', 
        'vigenere', 
        CURRENT_TIMESTAMP
    );
