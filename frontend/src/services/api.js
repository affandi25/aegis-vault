/**
 * AegisVault Frontend API Client
 * Mengirim permintaan HTTP ke backend FastAPI (http://127.0.0.1:8000)
 */

const API_BASE_URL = 'http://127.0.0.1:8000/api';

export const api = {
  // 1. Ambil semua catatan dari database
  async getNotes(algorithm = null, search = null) {
    const params = new URLSearchParams();
    if (algorithm && algorithm !== 'ALL') {
      params.append('algorithm', algorithm.toLowerCase());
    }
    if (search) {
      params.append('search', search);
    }
    const url = `${API_BASE_URL}/notes${params.toString() ? `?${params.toString()}` : ''}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Gagal mengambil data catatan dari server');
    return await res.json();
  },

  // 2. Simpan catatan baru (Zero-Knowledge: Mengirim ciphertext + hash/raw_key)
  async createNote({ title, ciphertext, cipher_algorithm, hill_matrix_size = 2, key_hash = null, raw_key = null }) {
    const res = await fetch(`${API_BASE_URL}/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        ciphertext,
        cipher_algorithm: cipher_algorithm.toLowerCase(),
        hill_matrix_size,
        key_hash,
        raw_key
      })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Gagal menyimpan catatan rahasia');
    }
    return await res.json();
  },

  // 3. Hapus catatan dari database
  async deleteNote(noteId) {
    const res = await fetch(`${API_BASE_URL}/notes/${noteId}`, {
      method: 'DELETE'
    });
    if (!res.ok) throw new Error('Gagal menghapus catatan dari server');
    return await res.json();
  },

  // 4. Minta backend melakukan enkripsi teks
  async encrypt({ algorithm, plaintext, key, hill_matrix_size = 2 }) {
    const res = await fetch(`${API_BASE_URL}/crypto/encrypt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        algorithm: algorithm.toLowerCase(),
        plaintext,
        key,
        hill_matrix_size
      })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Enkripsi gagal diproses');
    }
    return await res.json();
  },

  // 5. Minta backend melakukan dekripsi (buka brankas) dengan validasi kunci
  async decrypt({ algorithm, ciphertext, key, note_id = null }) {
    const res = await fetch(`${API_BASE_URL}/crypto/decrypt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        algorithm: algorithm.toLowerCase(),
        ciphertext,
        key,
        note_id
      })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Kunci passkey salah! Akses ditolak.');
    }
    return await res.json();
  },

  // 6. Ambil matriks kunci acak valid untuk Hill Cipher
  async getRandomHillKey(size = 2) {
    const res = await fetch(`${API_BASE_URL}/crypto/random-hill-key?size=${size}`);
    if (!res.ok) throw new Error('Gagal menghasilkan matriks Hill acak');
    return await res.json();
  }
};
