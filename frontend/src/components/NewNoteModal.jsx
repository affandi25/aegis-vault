import React, { useState } from 'react';
import { 
  X, 
  Shield, 
  Key, 
  Check, 
  RefreshCw 
} from 'lucide-react';
import { api } from '../services/api';

export default function NewNoteModal({ isOpen, onClose, onSave }) {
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

  if (!isOpen) return null;

  return (
    <div className="nb-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="glass-modal-dark nb-modal w-full max-w-2xl rounded-3xl flex flex-col max-h-[90vh] overflow-hidden">
        
        {/* Header Modal */}
        <div className="nb-modal-header px-6 py-4 border-b border-white/10 flex items-center justify-between bg-slate-900/30">
          <div className="flex items-center gap-2.5">
            <div className="nb-modal-icon w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-400/20 text-cyan-400 flex items-center justify-center">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">Buat Catatan Rahasia Baru</h3>
              <p className="text-[11px] text-slate-400">Pilih tingkat keamanan untuk mengamankan catatan</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="nb-modal-close w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white flex items-center justify-center text-xs transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          
          {/* Input Judul */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Judul Catatan</label>
            <input 
              type="text"
              placeholder="Contoh: Kredensial Server Database, Rencana Taktis..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-slate-900/60 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/30"
              required
            />
          </div>

          {/* Pemilihan 4 Tingkat Keamanan (Interactive Cards) */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span>Tingkat Keamanan & Algoritma</span>
              <span className="text-[10px] text-slate-400 font-normal">Pilih satu level</span>
            </label>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              
              {/* Level 1: Caesar */}
              <button
                type="button"
                data-selected={securityLevel === 'LEVEL_1' ? 'true' : 'false'}
                data-level="LEVEL_1"
                onClick={() => setSecurityLevel('LEVEL_1')}
                className={`nb-level-btn p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  securityLevel === 'LEVEL_1'
                    ? 'bg-emerald-500/15 border-emerald-400/60 shadow-lg shadow-emerald-500/10'
                    : 'bg-slate-900/40 border-white/5 hover:border-white/15 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold text-emerald-400">LEVEL 1</span>
                  {securityLevel === 'LEVEL_1' && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                </div>
                <p className="text-xs font-semibold text-white">Restricted</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Caesar Cipher</p>
              </button>

              {/* Level 2: Vigenere */}
              <button
                type="button"
                data-selected={securityLevel === 'LEVEL_2' ? 'true' : 'false'}
                data-level="LEVEL_2"
                onClick={() => setSecurityLevel('LEVEL_2')}
                className={`nb-level-btn p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  securityLevel === 'LEVEL_2'
                    ? 'bg-sky-500/15 border-sky-400/60 shadow-lg shadow-sky-500/10'
                    : 'bg-slate-900/40 border-white/5 hover:border-white/15 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold text-sky-400">LEVEL 2</span>
                  {securityLevel === 'LEVEL_2' && <Check className="w-3.5 h-3.5 text-sky-400" />}
                </div>
                <p className="text-xs font-semibold text-white">Confidential</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Vigenère Cipher</p>
              </button>

              {/* Level 3: Playfair */}
              <button
                type="button"
                data-selected={securityLevel === 'LEVEL_3' ? 'true' : 'false'}
                data-level="LEVEL_3"
                onClick={() => setSecurityLevel('LEVEL_3')}
                className={`nb-level-btn p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  securityLevel === 'LEVEL_3'
                    ? 'bg-purple-500/15 border-purple-400/60 shadow-lg shadow-purple-500/10'
                    : 'bg-slate-900/40 border-white/5 hover:border-white/15 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold text-purple-400">LEVEL 3</span>
                  {securityLevel === 'LEVEL_3' && <Check className="w-3.5 h-3.5 text-purple-400" />}
                </div>
                <p className="text-xs font-semibold text-white">Secret</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Playfair 5x5</p>
              </button>

              {/* Level 4: Hill */}
              <button
                type="button"
                data-selected={securityLevel === 'LEVEL_4' ? 'true' : 'false'}
                data-level="LEVEL_4"
                onClick={() => setSecurityLevel('LEVEL_4')}
                className={`nb-level-btn p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  securityLevel === 'LEVEL_4'
                    ? 'bg-rose-500/15 border-rose-400/60 shadow-lg shadow-rose-500/10'
                    : 'bg-slate-900/40 border-white/5 hover:border-white/15 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold text-rose-400">LEVEL 4</span>
                  {securityLevel === 'LEVEL_4' && <Check className="w-3.5 h-3.5 text-rose-400" />}
                </div>
                <p className="text-xs font-semibold text-white">Top Secret</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Hill Matrix</p>
              </button>

            </div>
          </div>

          {/* Pengaturan Kunci Dinamis Berdasarkan Level yang Dipilih */}
          <div className="nb-key-panel p-4 rounded-2xl bg-slate-900/50 border border-white/10 space-y-3">
            <div className="flex items-center gap-2 text-slate-300">
              <Key className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-xs font-semibold">Parameter Kunci Enkripsi</span>
            </div>

            {/* Input Level 1: Caesar Slider */}
            {securityLevel === 'LEVEL_1' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300">Pergeseran Karakter (Shift k)</span>
                  <span className="nb-shift-badge font-mono font-bold text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/30">
                    +{caesarShift} Karakter
                  </span>
                </div>
                <input 
                  type="range"
                  min="1"
                  max="25"
                  value={caesarShift}
                  onChange={(e) => setCaesarShift(parseInt(e.target.value, 10))}
                  className="slider-emerald w-full h-2 rounded-lg appearance-none cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, #10b981 ${((caesarShift - 1) / 24) * 100}%, #1e293b ${((caesarShift - 1) / 24) * 100}%)`
                  }}
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>k = 1</span>
                  <span>k = 13 (ROT13)</span>
                  <span>k = 25</span>
                </div>
              </div>
            )}

            {/* Input Level 2: Vigenere Keyword */}
            {securityLevel === 'LEVEL_2' && (
              <div className="space-y-1.5">
                <label className="text-xs text-slate-300">Kata Sandi Rahasia (Keyphrase)</label>
                <input 
                  type="text"
                  placeholder="Misal: CYBER, KRAKEN, AEGIS..."
                  value={vigenereKey}
                  onChange={(e) => setVigenereKey(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))}
                  className="w-full px-3 py-2 rounded-xl text-xs bg-slate-950/70 border border-white/10 text-sky-400 font-mono tracking-widest uppercase focus:outline-none focus:border-cyan-400"
                />
                <p className="text-[10px] text-slate-500">
                  Hanya huruf A-Z. Kunci ini akan diulang sepanjang teks catatan.
                </p>
              </div>
            )}

            {/* Input Level 3: Playfair Keyword */}
            {securityLevel === 'LEVEL_3' && (
              <div className="space-y-1.5">
                <label className="text-xs text-slate-300">Kunci Matriks 5x5 (Keyword)</label>
                <input 
                  type="text"
                  placeholder="Misal: MONARCHY, SECRET..."
                  value={playfairKey}
                  onChange={(e) => setPlayfairKey(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))}
                  className="w-full px-3 py-2 rounded-xl text-xs bg-slate-950/70 border border-white/10 text-purple-400 font-mono tracking-widest uppercase focus:outline-none focus:border-cyan-400"
                />
                <p className="text-[10px] text-slate-500">
                  Huruf J akan dilebur ke I secara otomatis dalam matriks 5x5.
                </p>
              </div>
            )}

            {/* Input Level 4: Hill Matrix */}
            {securityLevel === 'LEVEL_4' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-300">Dimensi Matriks Kunci</span>
                  <div className="flex items-center gap-1 bg-slate-950/60 p-0.5 rounded-lg text-xs border border-white/5">
                    <button
                      type="button"
                      onClick={() => setHillDimension(2)}
                      className={`px-2 py-0.5 rounded cursor-pointer ${hillDimension === 2 ? 'bg-rose-500 text-white font-bold' : 'text-slate-400'}`}
                    >
                      2x2
                    </button>
                    <button
                      type="button"
                      onClick={() => setHillDimension(3)}
                      className={`px-2 py-0.5 rounded cursor-pointer ${hillDimension === 3 ? 'bg-rose-500 text-white font-bold' : 'text-slate-400'}`}
                    >
                      3x3
                    </button>
                  </div>
                </div>

                {/* Grid Input 2x2 */}
                {hillDimension === 2 ? (
                  <div className="flex items-center gap-4">
                    <div className="grid grid-cols-2 gap-2 w-36">
                      {hillMatrix2x2.map((row, rIdx) => 
                        row.map((val, cIdx) => (
                          <input 
                            key={`${rIdx}-${cIdx}`}
                            type="number"
                            value={val}
                            onChange={(e) => {
                              const next = [...hillMatrix2x2.map(inner => [...inner])];
                             next[rIdx][cIdx] = e.target.value === '' ? '' : parseInt(e.target.value, 10);
                              setHillMatrix2x2(next);
                            }}
                            className="w-full text-center py-1.5 rounded-lg text-xs font-mono bg-slate-950/80 border border-white/15 text-rose-300 focus:outline-none focus:border-rose-400"
                          />
                        ))
                      )}
                    </div>
                    
                    <button 
                      type="button"
                      onClick={generateValidHill2x2}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-medium bg-rose-500/15 border border-rose-500/30 text-rose-300 hover:bg-rose-500/25 transition-all cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Kunci Acak Valid</span>
                    </button>
                  </div>
                ) : (
                  /* Grid Input 3x3 */
                  <div className="grid grid-cols-3 gap-2 w-48">
                    {hillMatrix3x3.map((row, rIdx) => 
                      row.map((val, cIdx) => (
                        <input 
                          key={`${rIdx}-${cIdx}`}
                          type="number"
                          value={val}
                          onChange={(e) => {
                            const next = [...hillMatrix3x3.map(inner => [...inner])];
                            next[rIdx][cIdx] = e.target.value === '' ? '' : parseInt(e.target.value, 10);
                            setHillMatrix3x3(next);
                          }}
                          className="w-full text-center py-1 rounded-lg text-xs font-mono bg-slate-950/80 border border-white/15 text-rose-300 focus:outline-none focus:border-rose-400"
                        />
                      ))
                    )}
                  </div>
                )}
                <p className="text-[10px] text-slate-500">
                  Matriks harus memiliki determinan ganjil dan bukan kelipatan 13 (invers modulo 26 valid).
                </p>
              </div>
            )}

            {/* Petunjuk Kunci (Key Hint) */}
            <div className="pt-2 border-t border-white/10">
              <label className="text-[11px] text-slate-400 mb-1 block">Petunjuk Kunci (Opsional)</label>
              <input 
                type="text"
                placeholder="Contoh: Tanggal lahir kaisar, nama tim siber..."
                value={keyHint}
                onChange={(e) => setKeyHint(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg text-xs bg-slate-950/50 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400/50"
              />
            </div>
          </div>

          {/* Isi Catatan Asli */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Isi Catatan Asli (Plaintext)</label>
            <textarea 
              rows="4"
              placeholder="Tuliskan pesan rahasia di sini... Teks ini akan dienkripsi menjadi ciphertext di Backend Python."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-slate-900/60 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/30 resize-none font-sans"
              required
            />
          </div>

          {/* Checkbox Sematkan */}
          <div className="flex items-center gap-2 pt-1">
            <input 
              type="checkbox"
              id="pinNote"
              checked={isPinned}
              onChange={(e) => setIsPinned(e.target.checked)}
              className="w-4 h-4 rounded accent-cyan-400 cursor-pointer"
            />
            <label htmlFor="pinNote" className="text-xs text-slate-300 cursor-pointer select-none">
              Sematkan catatan ini di baris atas (Sticky Note)
            </label>
          </div>

          {/* Submit Action */}
          <div className="nb-modal-footer pt-3 border-t border-white/10 flex items-center justify-end gap-3">
            <button 
              type="button"
              onClick={onClose}
              className="nb-modal-cancel px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button 
              type="submit"
              className="nb-primary-btn px-5 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 text-slate-950 shadow-lg shadow-cyan-500/25 active:scale-95 transition-all cursor-pointer font-sans"
            >
              Simpan ke Brankas
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
