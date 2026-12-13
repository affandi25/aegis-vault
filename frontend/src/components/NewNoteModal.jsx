import React, { useEffect, useRef, useState } from 'react';
import { X, Shield, Key, RefreshCw } from 'lucide-react';
import { api } from '../services/api';

const LEVEL_CHOICES = [
  { id: 'LEVEL_1', seal: 'L1', name: 'Restricted', algo: 'Caesar Cipher' },
  { id: 'LEVEL_2', seal: 'L2', name: 'Confidential', algo: 'Vigenère Cipher' },
  { id: 'LEVEL_3', seal: 'L3', name: 'Secret', algo: 'Playfair 5x5' },
  { id: 'LEVEL_4', seal: 'L4', name: 'Top Secret', algo: 'Hill Matrix' },
];

export default function NewNoteModal({ onClose, onSave }) {
  const dialogRef = useRef(null);

  // State form
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [securityLevel, setSecurityLevel] = useState('LEVEL_1');
  const [isPinned, setIsPinned] = useState(false);
  const [keyHint, setKeyHint] = useState('');

  // State input kunci dinamis per level
  const [caesarShift, setCaesarShift] = useState(3);
  const [vigenereKey, setVigenereKey] = useState('CYBER');
  const [playfairKey, setPlayfairKey] = useState('MONARCHY');

  // Hill Cipher: matriks 2x2 & 3x3
  const [hillDimension, setHillDimension] = useState(2);
  const [hillMatrix2x2, setHillMatrix2x2] = useState([
    [3, 3],
    [2, 5]
  ]);
  const [hillMatrix3x3, setHillMatrix3x3] = useState([
    [6, 24, 1],
    [13, 16, 10],
    [20, 17, 15]
  ]);

  useEffect(() => {
    const el = dialogRef.current;
    if (el && !el.open) el.showModal();
  }, []);

  // Klik di luar panel menutup dialog; Esc ditangani native oleh <dialog>.
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  // Tombol bantu generate acak matriks Hill 2x2 yang valid
  const generateValidHill2x2 = async () => {
    try {
      const res = await api.getRandomHillKey(2);
      if (res && res.matrix) {
        setHillMatrix2x2(res.matrix);
        return;
      }
    } catch (err) {
      console.warn('Fallback preset lokal:', err);
    }
    const validPresets = [
      [[3, 3], [2, 5]], // det = 9
      [[5, 8], [3, 7]], // det = 11
      [[7, 2], [5, 3]], // det = 11
      [[9, 4], [5, 7]], // det = 17
      [[2, 3], [1, 4]]  // det = 5
    ];
    const pick = validPresets[Math.floor(Math.random() * validPresets.length)];
    setHillMatrix2x2(pick);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      alert('Judul dan isi catatan wajib diisi!');
      return;
    }

    let currentKeyData = null;
    let algorithmName = 'Caesar Cipher';
    let cipherType = 'CAESAR';
    let algoParam = 'caesar';
    let rawKey = caesarShift;

    if (securityLevel === 'LEVEL_1') {
      currentKeyData = { shift: parseInt(caesarShift, 10) || 3 };
      algorithmName = 'Caesar Cipher';
      cipherType = 'CAESAR';
      algoParam = 'caesar';
      rawKey = parseInt(caesarShift, 10) || 3;
    } else if (securityLevel === 'LEVEL_2') {
      currentKeyData = { keyword: vigenereKey.trim().toUpperCase() || 'KEY' };
      algorithmName = 'Vigenère Cipher';
      cipherType = 'VIGENERE';
      algoParam = 'vigenere';
      rawKey = vigenereKey.trim().toUpperCase() || 'KEY';
    } else if (securityLevel === 'LEVEL_3') {
      currentKeyData = { keyword: playfairKey.trim().toUpperCase() || 'CIPHER' };
      algorithmName = 'Playfair Cipher';
      cipherType = 'PLAYFAIR';
      algoParam = 'playfair';
      rawKey = playfairKey.trim().toUpperCase() || 'CIPHER';
    } else if (securityLevel === 'LEVEL_4') {
      currentKeyData = {
        dimension: hillDimension,
        matrix: hillDimension === 2 ? hillMatrix2x2 : hillMatrix3x3
      };
      algorithmName = `Hill Cipher (${hillDimension}x${hillDimension})`;
      cipherType = 'HILL';
      algoParam = 'hill';
      rawKey = hillDimension === 2 ? hillMatrix2x2 : hillMatrix3x3;
    }

    try {
      // 1. Minta backend Python enkripsi teks murni
      const encResult = await api.encrypt({
        algorithm: algoParam,
        plaintext: content.trim(),
        key: rawKey,
        hill_matrix_size: hillDimension
      });

      // 2. Simpan catatan ke database PostgreSQL (Kirim raw_key agar backend otomatis membuat SHA-256 key_hash yang 100% identik)
      const savedDbNote = await api.createNote({
        title: title.trim(),
        ciphertext: encResult.ciphertext,
        cipher_algorithm: algoParam,
        hill_matrix_size: hillDimension,
        raw_key: rawKey
      });

      onSave({
        id: savedDbNote.id,
        title: savedDbNote.title,
        ciphertext: savedDbNote.ciphertext,
        plaintext_demo: content.trim(),
        security_level: securityLevel,
        cipher_type: cipherType,
        cipher_algorithm: algoParam,
        algorithm_name: algorithmName,
        key_data: currentKeyData,
        key_hint: keyHint.trim() || 'Tanpa petunjuk',
        is_pinned: isPinned,
        created_at: new Date(savedDbNote.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
      });

      onClose();
    } catch (err) {
      alert(`Gagal memproses catatan: ${err.message}`);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      onClose={onClose}
      onClick={handleBackdropClick}
      aria-labelledby="new-note-title"
    >
      <div className="modal-panel modal-panel--md">
        <div className="modal-head">
          <div className="modal-head-wrap">
            <div className="modal-mark">
              <Shield size={15} />
            </div>
            <div>
              <h3 id="new-note-title" className="modal-title">Buat catatan rahasia</h3>
              <p className="modal-sub">Pilih tingkat keamanan untuk mengamankan catatan.</p>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Tutup dialog">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          <div className="field-group">
            <label className="label" htmlFor="note-title">Judul catatan</label>
            <input
              id="note-title"
              className="field"
              type="text"
              placeholder="Contoh: Kredensial server database"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
              required
            />
          </div>

          <div className="field-group">
            <label className="label">Tingkat keamanan dan algoritma</label>
            <div className="level-grid">
              {LEVEL_CHOICES.map((level) => (
                <button
                  key={level.id}
                  type="button"
                  aria-pressed={securityLevel === level.id}
                  onClick={() => setSecurityLevel(level.id)}
                  className="level-option"
                >
                  <span className="seal">{level.seal}</span>
                  <p className="level-name">{level.name}</p>
                  <p className="level-algo">{level.algo}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="block">
            <div className="block-title">
              <Key size={13} />
              <span>Parameter kunci enkripsi</span>
            </div>

            {securityLevel === 'LEVEL_1' && (
              <div className="field-group">
                <div className="row-between">
                  <span className="label">Pergeseran karakter (shift k)</span>
                  <span className="seal">+{caesarShift}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="25"
                  value={caesarShift}
                  onChange={(e) => setCaesarShift(parseInt(e.target.value, 10))}
                  className="range"
                  aria-label="Pergeseran Caesar"
                  style={{
                    background: `linear-gradient(to right, var(--accent) ${((caesarShift - 1) / 24) * 100}%, var(--surface-3) ${((caesarShift - 1) / 24) * 100}%)`
                  }}
                />
                <div className="row-between hint">
                  <span>k = 1</span>
                  <span>k = 13 (ROT13)</span>
                  <span>k = 25</span>
                </div>
              </div>
            )}

            {securityLevel === 'LEVEL_2' && (
              <div className="field-group">
                <label className="label" htmlFor="vigenere-key">Kata sandi rahasia (keyphrase)</label>
                <input
                  id="vigenere-key"
                  className="field field--mono"
                  type="text"
                  placeholder="CYBER, KRAKEN, AEGIS..."
                  value={vigenereKey}
                  onChange={(e) => setVigenereKey(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))}
                />
                <p className="hint">Hanya huruf A-Z. Kunci diulang sepanjang teks catatan.</p>
              </div>
            )}

            {securityLevel === 'LEVEL_3' && (
              <div className="field-group">
                <label className="label" htmlFor="playfair-key">Kunci matriks 5x5 (keyword)</label>
                <input
                  id="playfair-key"
                  className="field field--mono"
                  type="text"
                  placeholder="MONARCHY, SECRET..."
                  value={playfairKey}
                  onChange={(e) => setPlayfairKey(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))}
                />
                <p className="hint">Huruf J dilebur ke I secara otomatis dalam matriks 5x5.</p>
              </div>
            )}

            {securityLevel === 'LEVEL_4' && (
              <div className="field-group">
                <div className="row-between">
                  <span className="label">Dimensi matriks kunci</span>
                  <div className="segmented">
                    <button
                      type="button"
                      aria-pressed={hillDimension === 2}
                      onClick={() => setHillDimension(2)}
                    >
                      2x2
                    </button>
                    <button
                      type="button"
                      aria-pressed={hillDimension === 3}
                      onClick={() => setHillDimension(3)}
                    >
                      3x3
                    </button>
                  </div>
                </div>

                {hillDimension === 2 ? (
                  <div className="row-between">
                    <div className="matrix matrix--2">
                      {hillMatrix2x2.map((row, rIdx) =>
                        row.map((val, cIdx) => (
                          <input
                            key={`${rIdx}-${cIdx}`}
                            type="number"
                            aria-label={`Matriks baris ${rIdx + 1} kolom ${cIdx + 1}`}
                            value={val}
                            onChange={(e) => {
                              const next = [...hillMatrix2x2.map(inner => [...inner])];
                              next[rIdx][cIdx] = parseInt(e.target.value, 10) || 0;
                              setHillMatrix2x2(next);
                            }}
                            className="field field--num"
                          />
                        ))
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={generateValidHill2x2}
                      className="btn btn-ghost"
                    >
                      <RefreshCw size={13} />
                      <span>Kunci acak</span>
                    </button>
                  </div>
                ) : (
                  <div className="matrix matrix--3">
                    {hillMatrix3x3.map((row, rIdx) =>
                      row.map((val, cIdx) => (
                        <input
                          key={`${rIdx}-${cIdx}`}
                          type="number"
                          aria-label={`Matriks baris ${rIdx + 1} kolom ${cIdx + 1}`}
                          value={val}
                          onChange={(e) => {
                            const next = [...hillMatrix3x3.map(inner => [...inner])];
                            next[rIdx][cIdx] = parseInt(e.target.value, 10) || 0;
                            setHillMatrix3x3(next);
                          }}
                          className="field field--num"
                        />
                      ))
                    )}
                  </div>
                )}
                <p className="hint">
                  Matriks harus memiliki determinan ganjil dan bukan kelipatan 13
                  (invers modulo 26 valid).
                </p>
              </div>
            )}

            <div className="field-group">
              <label className="label" htmlFor="key-hint">Petunjuk kunci (opsional)</label>
              <input
                id="key-hint"
                className="field"
                type="text"
                placeholder="Contoh: tanggal lahir kaisar, nama tim siber..."
                value={keyHint}
                onChange={(e) => setKeyHint(e.target.value)}
              />
            </div>
          </div>

          <div className="field-group">
            <label className="label" htmlFor="note-content">Isi catatan asli (plaintext)</label>
            <textarea
              id="note-content"
              className="textarea"
              rows="4"
              placeholder="Tuliskan pesan rahasia di sini. Teks ini akan dienkripsi menjadi ciphertext di backend."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />
          </div>

          <div className="check-row">
            <input
              type="checkbox"
              id="pinNote"
              checked={isPinned}
              onChange={(e) => setIsPinned(e.target.checked)}
            />
            <label htmlFor="pinNote">Sematkan catatan di baris atas</label>
          </div>

          <div className="modal-foot">
            <button type="button" className="btn btn-quiet" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn btn-primary">
              Simpan catatan
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
