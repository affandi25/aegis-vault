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
-- 6. SEED DATA DEMO (Idempotent — aman dijalankan ulang, tidak menimpa data lain)
-- Akun demo: username = demo | password = DemoAegis123
-- Catatan: database tetap Zero-Knowledge (hanya menyimpan ciphertext & SHA-256 hash).
-- ==============================================================================
INSERT INTO users (username, password_hash, password_salt)
VALUES (
    'demo',
    'de5ac2a78cbfceacb6530e8ae6a9833faf3801001c9742cc2eb1338a6a8adbd2',
    '6ad95f8b93f20f53a7cd2b7eff67103a'
)
ON CONFLICT (username) DO NOTHING;

INSERT INTO vault_notes (owner_id, title, ciphertext, cipher_algorithm, hill_matrix_size, key_hash)
SELECT u.id, v.title, v.ciphertext, v.cipher_algorithm, v.hill_matrix_size, v.key_hash
FROM users u
CROSS JOIN (
    VALUES
        (
            'Level 1: Uji Coba Caesar',
            'Fdwdwdq xml fred Fdhvdu: nhdpdqdq vlehu glpxodl gdul vdqgl vhghukdqd.',
            'caesar',
            2,
            'b082950d93c65a9bb283f6033493ebf138d7c38bb599b4904fc755705d777c9f'
        ),
        (
            'Level 2: Laporan Vigenere',
            'Nyqsicl seycqje Mkefrvtc: hyecibr bcrb wrpbj olpaj crpe lyrv bbr lpgl.',
            'vigenere',
            2,
            '6498f36d08a9f6379a4eb340b558d75966bad7f1e3e684e6550e866b1f78712b'
        ),
        (
            'Level 3: Sandi Playfair 5x5',
            'LF DZ LC XM AM OB BX SB',
            'playfair',
            2,
            '3e75ddd81cccbc5d9e4a1ea1d51c9cd0dce8cec080a9fe51284da57df47bea99'
        ),
        (
            'Level 4: Matriks Hill 2x2',
            'Ckwpx Xvjcmyq!',
            'hill',
            2,
            '0948b9c23ece41b25e7662a41287abe7413b8de6e24d4f52b835e044654e1c9b'
        )
) AS v(title, ciphertext, cipher_algorithm, hill_matrix_size, key_hash)
WHERE u.username = 'demo'
  AND NOT EXISTS (
      SELECT 1 FROM vault_notes vn WHERE vn.owner_id = u.id
  );

-- ==============================================================================
-- CATATAN MIGRASI
-- Skema lama tidak punya tabel 'users' dan kolom 'owner_id'.
-- Untuk database demo lama, reset dulu (data demo tidak berharga):
--     DROP TABLE IF EXISTS vault_notes CASCADE;
--     DROP TABLE IF EXISTS users CASCADE;
-- lalu jalankan ulang script ini. Atau hapus backend/vault.db bila memakai SQLite.
-- ==============================================================================
