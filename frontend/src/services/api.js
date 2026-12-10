/**
 * AegisVault Frontend API Client
 * Mengirim permintaan HTTP ke backend FastAPI (http://127.0.0.1:8000)
 */

const API_BASE_URL = 'http://127.0.0.1:8000/api';
const TOKEN_KEY = 'aegisvault_token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY)
};

// Dipasang oleh App agar sesi kedaluwarsa langsung mengembalikan user ke layar login.
let onUnauthorized = null;
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

function authHeaders(extra = {}) {
  const token = tokenStore.get();
  return token ? { ...extra, Authorization: `Bearer ${token}` } : extra;
}

function detailOf(body, fallback) {
  if (!body) return fallback;
  if (typeof body.detail === 'string') return body.detail;
  if (Array.isArray(body.detail) && body.detail[0]?.msg) return body.detail[0].msg;
  return fallback;
}

async function readJson(res, fallback, treat401AsExpiredSession = true) {
  if (res.status === 401 && treat401AsExpiredSession) {
    tokenStore.clear();
    if (onUnauthorized) onUnauthorized();
    throw new Error('Sesi berakhir, silakan login ulang');
  }
  let body = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }
  if (!res.ok) throw new Error(detailOf(body, fallback));
  return body;
}

export const api = {
  // 1. Ambil semua catatan milik user yang login
  async getNotes(algorithm = null, search = null) {
    const params = new URLSearchParams();
    if (algorithm && algorithm !== 'ALL') {
      params.append('algorithm', algorithm.toLowerCase());
    }
    if (search) {
      params.append('search', search);
    }
    const url = `${API_BASE_URL}/notes${params.toString() ? `?${params.toString()}` : ''}`;
    const res = await fetch(url, { headers: authHeaders() });
    return await readJson(res, 'Gagal mengambil data catatan dari server');
  },

  // 2. Simpan catatan baru (Zero-Knowledge: Mengirim ciphertext + hash/raw_key)
  async createNote({ title, ciphertext, cipher_algorithm, hill_matrix_size = 2, key_hash = null, raw_key = null }) {
    const res = await fetch(`${API_BASE_URL}/notes`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        title,
        ciphertext,
        cipher_algorithm: cipher_algorithm.toLowerCase(),
        hill_matrix_size,
        key_hash,
        raw_key
      })
    });
    return await readJson(res, 'Gagal menyimpan catatan rahasia');
  },

  // 3. Hapus catatan dari database
  async deleteNote(noteId) {
    const res = await fetch(`${API_BASE_URL}/notes/${noteId}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
    return await readJson(res, 'Gagal menghapus catatan dari server');
  },

  // 4. Minta backend melakukan enkripsi teks
  async encrypt({ algorithm, plaintext, key, hill_matrix_size = 2 }) {
    const res = await fetch(`${API_BASE_URL}/crypto/encrypt`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        algorithm: algorithm.toLowerCase(),
        plaintext,
        key,
        hill_matrix_size
      })
    });
    return await readJson(res, 'Enkripsi gagal diproses');
  },

  // 5. Minta backend melakukan dekripsi (buka brankas) dengan validasi kunci
  async decrypt({ algorithm, ciphertext, key, note_id = null }) {
    const res = await fetch(`${API_BASE_URL}/crypto/decrypt`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        algorithm: algorithm.toLowerCase(),
        ciphertext,
        key,
        note_id
      })
    });
    return await readJson(res, 'Kunci passkey salah! Akses ditolak.');
  },

  // 6. Ambil matriks kunci acak valid untuk Hill Cipher
  async getRandomHillKey(size = 2) {
    const res = await fetch(`${API_BASE_URL}/crypto/random-hill-key?size=${size}`, {
      headers: authHeaders()
    });
    return await readJson(res, 'Gagal menghasilkan matriks Hill acak');
  },

  // 7. Registrasi akun baru, token langsung disimpan
  async register(username, password) {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await readJson(res, 'Registrasi akun gagal', false);
    tokenStore.set(data.access_token);
    return data;
  },

  // 8. Login akun, token langsung disimpan
  async login(username, password) {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await readJson(res, 'Login gagal', false);
    tokenStore.set(data.access_token);
    return data;
  },

  // 9. Cek token tersimpan masih valid (dipakai saat halaman dibuka ulang)
  async me() {
    const res = await fetch(`${API_BASE_URL}/auth/me`, { headers: authHeaders() });
    return await readJson(res, 'Sesi tidak valid');
  },

  // 10. Reset password lewat hak operator (butuh ADMIN_RESET_TOKEN di server)
  async adminResetPassword({ username, newPassword, adminToken }) {
    const res = await fetch(`${API_BASE_URL}/auth/admin-reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Admin-Token': adminToken
      },
      body: JSON.stringify({ username, new_password: newPassword })
    });
    return await readJson(res, 'Reset password gagal', false);
  }
};
