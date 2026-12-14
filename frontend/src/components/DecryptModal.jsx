import React, { useState } from 'react';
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

export default function DecryptModal({ note, isOpen, onClose, onDelete }) {
  // State kunci yang diinput user untuk membuka
  const [shiftInput, setShiftInput] = useState(note?.security_level === 'LEVEL_1' ? 3 : 0);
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
      rawKey = matrixInput.map(row => row.map(v => parseInt(v, 10) || 0));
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

  const badgeTheme = {
    LEVEL_1: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
    LEVEL_2: 'bg-sky-500/20 text-sky-300 border-sky-400/30',
    LEVEL_3: 'bg-purple-500/20 text-purple-300 border-purple-400/30',
    LEVEL_4: 'bg-rose-500/20 text-rose-300 border-rose-400/30',
  };

  if (!isOpen || !note) return null;

  return (
    <div className="nb-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="glass-modal-dark nb-modal w-full max-w-xl rounded-3xl flex flex-col max-h-[90vh] overflow-hidden">
        
        {/* Header Modal */}
        <div className="nb-modal-header px-6 py-4 border-b border-white/10 flex items-center justify-between bg-slate-900/30">
          <div className="flex items-center gap-3">
            <div data-unlocked={isUnlocked ? 'true' : 'false'} className={`nb-decrypt-lock w-8 h-8 rounded-xl flex items-center justify-center border ${isUnlocked ? 'bg-emerald-500/20 text-emerald-400 border-emerald-400/30' : 'bg-amber-500/15 text-amber-400 border-amber-400/30'}`}>
              {isUnlocked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span data-level={note.security_level} className={`nb-decrypt-badge text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${badgeTheme[note.security_level]}`}>
                  {note.security_level.replace('_', ' ')}
                </span>
                <span className="text-[11px] text-slate-400 font-mono">
                  {note.algorithm_name}
                </span>
              </div>
              <h3 className="text-sm font-bold text-white mt-0.5 tracking-tight">{note.title}</h3>
            </div>
          </div>

          <button 
            onClick={handleClose}
            className="nb-modal-close w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white flex items-center justify-center text-xs transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Modal */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          
          {/* KONDISI 1: JIKA MASIH TERKUNCI -> MINTA KUNCI */}
          {!isUnlocked ? (
            <form onSubmit={handleAttemptUnlock} className="space-y-5">
              
              {/* Box Ciphertext yang Terkunci */}
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-white/10 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="flex items-center gap-1.5 font-mono text-amber-400">
                    <Lock className="w-3.5 h-3.5" />
                    STATUS: TERSANDI (CIPHERTEXT)
                  </span>
                  <span className="font-mono text-slate-500">Terkunci Rapat</span>
                </div>
                <div className="p-3 rounded-xl bg-black/40 border border-white/5 font-mono text-xs text-slate-300 break-all tracking-wider select-all">
                  {note.ciphertext}
                </div>
              </div>

              {/* Petunjuk Kunci (Hint) */}
              {note.key_hint && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-cyan-950/30 border border-cyan-800/30 text-xs text-cyan-300">
                  <HelpCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>Petunjuk Kunci: <strong>{note.key_hint}</strong></span>
                </div>
              )}

              {/* Form Input Kunci Sesuai Level */}
              <div className="p-4 rounded-2xl bg-slate-900/40 border border-white/10 space-y-3">
                <label className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-cyan-400" />
                  Masukkan Kunci Rahasia untuk Membuka Dokumen
                </label>

                {/* Level 1: Caesar */}
                {note.cipher_type === 'CAESAR' && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-slate-300">
                      <span>Pergeseran Kunci (Shift): +{shiftInput}</span>
                      <span className="text-[11px] text-slate-500">1 - 25</span>
                    </div>
                    <input 
                      type="range"
                      min="1"
                      max="25"
                      value={shiftInput}
                      onChange={(e) => setShiftInput(parseInt(e.target.value, 10))}
                      className="slider-emerald w-full h-2 rounded-lg appearance-none cursor-pointer"
                      style={{
                        background: `linear-gradient(to right, #10b981 ${((shiftInput - 1) / 24) * 100}%, #1e293b ${((shiftInput - 1) / 24) * 100}%)`
                      }}
                    />
                  </div>
                )}

                {/* Level 2 & 3: Vigenere / Playfair */}
                {(note.cipher_type === 'VIGENERE' || note.cipher_type === 'PLAYFAIR') && (
                  <input 
                    type="text"
                    placeholder={`Ketik kata sandi ${note.algorithm_name}...`}
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value.toUpperCase())}
                    className="w-full px-3.5 py-2 rounded-xl text-xs bg-slate-950/60 border border-white/10 text-white font-mono uppercase tracking-wider focus:outline-none focus:border-cyan-400"
                    autoFocus
                  />
                )}

                {/* Level 4: Hill Matrix */}
                {note.cipher_type === 'HILL' && (
                  <div className="space-y-2">
                    <p className="text-[11px] text-slate-400">Masukkan 4 angka matriks kunci ($2 \times 2$):</p>
                    <div className="grid grid-cols-2 gap-2 w-32">
                      {matrixInput.map((row, rIdx) => 
                        row.map((val, cIdx) => (
                          <input 
                            key={`${rIdx}-${cIdx}`}
                            type="number"
                            value={val}
                            onChange={(e) => {
                              const next = [...matrixInput.map(inner => [...inner])];
                             next[rIdx][cIdx] = e.target.value === '' ? '' : parseInt(e.target.value, 10);
                              setMatrixInput(next);
                            }}
                            className="w-full text-center py-1.5 rounded-lg text-xs font-mono bg-slate-950/80 border border-white/15 text-rose-300 focus:outline-none focus:border-rose-400"
                          />
                        ))
                      )}
                    </div>
                  </div>
                )}

                {errorMessage && (
                  <p className="text-xs text-rose-400 flex items-center gap-1 mt-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    {errorMessage}
                  </p>
                )}
              </div>

              {/* Tombol Eksekusi Buka */}
              <button 
                type="submit"
                className="nb-primary-btn w-full py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 text-slate-950 shadow-lg shadow-cyan-500/25 active:scale-95 transition-all cursor-pointer font-sans"
              >
                Buka Brankas Catatan
              </button>
            </form>
          ) : (
            /* KONDISI 2: JIKA SUDAH TERBUKA -> TAMPILKAN TEKS & SAKLAR X-RAY */
            <div className="space-y-5">
              
              {/* Saklar Futuristik X-Ray Mode */}
              <div className="nb-xray-bar flex items-center justify-between p-2 rounded-xl bg-slate-900/60 border border-white/10">
                <span className="text-xs font-semibold text-slate-300 pl-2">Mode Tampilan:</span>
                <div className="nb-xray-group flex items-center gap-1 bg-black/40 p-1 rounded-lg border border-white/5 text-xs font-medium">
                  <button
                    type="button"
                    data-active={!isXRayMode ? 'true' : 'false'}
                    onClick={() => setIsXRayMode(false)}
                    className={`nb-xray-btn flex items-center gap-1.5 px-3 py-1 rounded-md transition-all cursor-pointer ${
                      !isXRayMode ? 'bg-cyan-500 text-slate-950 font-bold shadow-sm' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Plaintext Asli</span>
                  </button>
                  <button
                    type="button"
                    data-active={isXRayMode ? 'true' : 'false'}
                    onClick={() => setIsXRayMode(true)}
                    className={`nb-xray-btn nb-xray-btn-cipher flex items-center gap-1.5 px-3 py-1 rounded-md transition-all cursor-pointer ${
                      isXRayMode ? 'bg-rose-500 text-white font-bold shadow-sm' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Binary className="w-3.5 h-3.5" />
                    <span>X-Ray (Ciphertext)</span>
                  </button>
                </div>
              </div>

              {/* Tampilan Isi Catatan (Plaintext vs X-Ray) */}
              <div className="p-5 rounded-2xl bg-slate-950/70 border border-white/15 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className={`font-mono font-semibold ${isXRayMode ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {isXRayMode ? '● DATA MURNI TERENKRIPSI (CIPHERTEXT):' : '● TEKS HASIL DEKRIPSI DENGAN KUNCI:'}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {isXRayMode ? 'RAW CIPHER' : 'VERIFIED PLAIN'}
                  </span>
                </div>

                <div className={`p-4 rounded-xl border text-sm leading-relaxed whitespace-pre-wrap ${
                  isXRayMode 
                    ? 'font-mono text-rose-300 bg-rose-950/20 border-rose-500/20 tracking-wider' 
                    : 'font-sans text-slate-100 bg-emerald-950/15 border-emerald-500/20'
                }`}>
                  {isXRayMode ? note.ciphertext : decryptedText}
                </div>
              </div>

              {/* Actions & Kunci Lagi */}
              <div className="flex items-center justify-between pt-2">
                <button 
                  onClick={() => setIsUnlocked(false)}
                  className="nb-btn-relock flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300 transition-colors cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span >Kunci Kembali Dokumen</span>
                </button>

                <div className="flex items-center gap-2">
                  <button  
                    onClick={() => onDelete(note.id)}
                    className="nb-btn-delete flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer "
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span >Hapus Dokumen</span>
                  </button>
                  <button 
                    onClick={handleClose}
                    className="nb-modal-cancel px-4 py-1.5 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/15 text-white transition-colors cursor-pointer"
                  >
                    Selesai Membaca
                  </button>
                </div>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
}
