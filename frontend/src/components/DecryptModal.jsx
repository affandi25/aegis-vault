import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Lock,
  Unlock,
  Key,
  Binary,
  FileText,
  HelpCircle,
  AlertTriangle,
  Trash2
} from 'lucide-react';
import { api } from '../services/api';

export default function DecryptModal({ note, onClose, onDelete }) {
  const dialogRef = useRef(null);
  const levelNumber = note.security_level.split('_')[1];

  // State kunci yang diinput user untuk membuka
  const [shiftInput, setShiftInput] = useState(note.security_level === 'LEVEL_1' ? 3 : 0);
  const [keywordInput, setKeywordInput] = useState('');
  const [matrixInput, setMatrixInput] = useState([
    [3, 3],
    [2, 5]
  ]);

  // Status buka & mode X-Ray
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [decryptedText, setDecryptedText] = useState('');
  const [isXRayMode, setIsXRayMode] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const el = dialogRef.current;
    if (el && !el.open) el.showModal();
  }, []);

  // Klik di luar panel menutup dialog; Esc ditangani native oleh <dialog>.
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) handleClose();
  };

  const handleAttemptUnlock = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    let algo = note.cipher_algorithm || (note.cipher_type ? note.cipher_type.toLowerCase() : 'caesar');
    let rawKey = shiftInput;

    if (algo === 'caesar') {
      rawKey = parseInt(shiftInput, 10);
    } else if (algo === 'vigenere' || algo === 'playfair') {
      if (!keywordInput.trim()) {
        setErrorMessage('Masukkan kata sandi kunci!');
        return;
      }
      rawKey = keywordInput.trim().toUpperCase();
    } else if (algo === 'hill') {
      rawKey = matrixInput;
    }

    try {
      // Minta backend Python mendekripsi ciphertext menggunakan passkey yang diinput
      const res = await api.decrypt({
        algorithm: algo,
        ciphertext: note.ciphertext,
        key: rawKey,
        note_id: note.id
      });

      setDecryptedText(res.plaintext);
      setIsUnlocked(true);
      setIsXRayMode(false);
    } catch (err) {
      setErrorMessage(err.message || 'Kunci passkey salah! Akses ditolak.');
    }
  };

  const handleClose = () => {
    setIsUnlocked(false);
    setDecryptedText('');
    setIsXRayMode(false);
    setErrorMessage('');
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      onClose={handleClose}
      onClick={handleBackdropClick}
      aria-labelledby="decrypt-title"
    >
      <div className="modal-panel modal-panel--sm">
        <div className="modal-head">
          <div className="modal-head-wrap">
            <div className={`modal-mark${isUnlocked ? '' : ' modal-mark--accent'}`}>
              {isUnlocked ? <Unlock size={15} /> : <Lock size={15} />}
            </div>
            <div>
              <div className="note-head">
                <span className="seal" aria-label={`Level ${levelNumber}`}>L{levelNumber}</span>
                <span className="note-algo">{note.algorithm_name}</span>
              </div>
              <h3 id="decrypt-title" className="modal-title" style={{ marginTop: 4 }}>
                {note.title}
              </h3>
            </div>
          </div>

          <button className="icon-btn" onClick={handleClose} aria-label="Tutup dialog">
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          {!isUnlocked ? (
            <form onSubmit={handleAttemptUnlock} className="field-group">
              <div className="block">
                <div className="row-between">
                  <span className="block-title">
                    <Lock size={13} />
                    Ciphertext
                  </span>
                  <span className="hint">Terkunci</span>
                </div>
                <div className="readout readout--cipher">{note.ciphertext}</div>
                {note.key_hint && (
                  <p className="hint" style={{ display: 'flex', gap: 6, alignItems: 'flex-start' }}>
                    <HelpCircle size={13} style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>Petunjuk kunci: <strong>{note.key_hint}</strong></span>
                  </p>
                )}
              </div>

              <div className="block">
                <div className="block-title">
                  <Key size={13} />
                  <span>Masukkan kunci untuk membuka dokumen</span>
                </div>

                {note.cipher_type === 'CAESAR' && (
                  <div className="field-group">
                    <div className="row-between">
                      <span className="label">Pergeseran kunci (shift)</span>
                      <span className="seal">+{shiftInput}</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="25"
                      value={shiftInput}
                      onChange={(e) => setShiftInput(parseInt(e.target.value, 10))}
                      className="range"
                      aria-label="Pergeseran Caesar"
                      style={{
                        background: `linear-gradient(to right, var(--accent) ${((shiftInput - 1) / 24) * 100}%, var(--surface-3) ${((shiftInput - 1) / 24) * 100}%)`
                      }}
                    />
                  </div>
                )}

                {(note.cipher_type === 'VIGENERE' || note.cipher_type === 'PLAYFAIR') && (
                  <div className="field-group">
                    <label className="label" htmlFor="decrypt-key">Kata sandi kunci</label>
                    <input
                      id="decrypt-key"
                      className="field field--mono"
                      type="text"
                      placeholder={`Ketik kata sandi ${note.algorithm_name}...`}
                      value={keywordInput}
                      onChange={(e) => setKeywordInput(e.target.value.toUpperCase())}
                      autoFocus
                    />
                  </div>
                )}

                {note.cipher_type === 'HILL' && (
                  <div className="field-group">
                    <p className="hint">Masukkan 4 angka matriks kunci (2 x 2).</p>
                    <div className="matrix matrix--2">
                      {matrixInput.map((row, rIdx) =>
                        row.map((val, cIdx) => (
                          <input
                            key={`${rIdx}-${cIdx}`}
                            type="number"
                            aria-label={`Matriks baris ${rIdx + 1} kolom ${cIdx + 1}`}
                            value={val}
                            onChange={(e) => {
                              const next = [...matrixInput.map(inner => [...inner])];
                              next[rIdx][cIdx] = parseInt(e.target.value, 10) || 0;
                              setMatrixInput(next);
                            }}
                            className="field field--num"
                          />
                        ))
                      )}
                    </div>
                  </div>
                )}

                {errorMessage && (
                  <div className="alert" role="alert">
                    <AlertTriangle size={14} />
                    <span>{errorMessage}</span>
                  </div>
                )}
              </div>

              <button type="submit" className="btn btn-primary btn-block">
                Buka catatan
              </button>
            </form>
          ) : (
            <div className="field-group">
              <div className="row-between">
                <span className="label">Mode tampilan</span>
                <div className="segmented">
                  <button
                    type="button"
                    aria-pressed={!isXRayMode}
                    onClick={() => setIsXRayMode(false)}
                  >
                    <FileText size={12} />
                    Plaintext
                  </button>
                  <button
                    type="button"
                    aria-pressed={isXRayMode}
                    onClick={() => setIsXRayMode(true)}
                  >
                    <Binary size={12} />
                    X-Ray
                  </button>
                </div>
              </div>

              <div className="block">
                <div className="row-between">
                  <span className="block-title">
                    {isXRayMode ? 'Ciphertext' : 'Hasil dekripsi'}
                  </span>
                  <span className="hint">{isXRayMode ? 'Raw' : 'Terverifikasi'}</span>
                </div>
                <div className={`readout${isXRayMode ? ' readout--cipher' : ''}`}>
                  {isXRayMode ? note.ciphertext : decryptedText}
                </div>
              </div>

              <div className="modal-foot" style={{ justifyContent: 'space-between' }}>
                <button
                  type="button"
                  className="btn btn-quiet"
                  onClick={() => setIsUnlocked(false)}
                >
                  <Lock size={13} />
                  <span>Kunci kembali</span>
                </button>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => onDelete(note.id)}
                  >
                    <Trash2 size={13} />
                    <span>Hapus</span>
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={handleClose}>
                    Selesai
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
