import React, { useState, useEffect, useMemo } from 'react';
import { Search, Plus, FolderPlus, LogOut, Loader2 } from 'lucide-react';
import Sidebar from './components/Sidebar';
import PinnedStickyCard from './components/PinnedStickyCard';
import DocumentGridCard from './components/DocumentGridCard';
import NewNoteModal from './components/NewNoteModal';
import DecryptModal from './components/DecryptModal';
import AuthModal from './components/AuthModal';
import { SECURITY_LEVELS } from './data/securityLevels';
import { api, setUnauthorizedHandler, tokenStore } from './services/api';

export default function App() {
  const [user, setUser] = useState(null);
  const [isBooting, setIsBooting] = useState(true);
  const [notes, setNotes] = useState([]);
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [selectedNote, setSelectedNote] = useState(null);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);

  // Pastikan body selalu murni mode gelap
  useEffect(() => {
    document.body.classList.remove('theme-brutalism', 'light-theme');
  }, []);

  // Sesi kedaluwarsa (401): kosongkan layar dan kembali ke halaman login.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      setNotes([]);
      setSelectedNote(null);
      setIsNewModalOpen(false);
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  // Pulihkan sesi dari token di localStorage saat halaman dibuka ulang.
  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      if (!tokenStore.get()) {
        setIsBooting(false);
        return;
      }
      try {
        const me = await api.me();
        if (!cancelled) setUser({ username: me.username });
      } catch {
        tokenStore.clear();
      } finally {
        if (!cancelled) setIsBooting(false);
      }
    }

    restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogout = () => {
    tokenStore.clear();
    setUser(null);
    setNotes([]);
    setSelectedNote(null);
    setIsNewModalOpen(false);
  };

  // Ambil data catatan milik user yang sedang login
  useEffect(() => {
    if (!user) return;

    async function loadVaultNotes() {
      try {
        const data = await api.getNotes();
        const mapped = data.map((n) => {
          let secLevel = 'LEVEL_1';
          let algoName = 'Caesar Cipher';
          if (n.cipher_algorithm === 'vigenere') {
            secLevel = 'LEVEL_2';
            algoName = 'Vigenère Cipher';
          } else if (n.cipher_algorithm === 'playfair') {
            secLevel = 'LEVEL_3';
            algoName = 'Playfair Cipher';
          } else if (n.cipher_algorithm === 'hill') {
            secLevel = 'LEVEL_4';
            algoName = `Hill Cipher (${n.hill_matrix_size || 2}x${n.hill_matrix_size || 2})`;
          }

          return {
            id: n.id,
            title: n.title,
            ciphertext: n.ciphertext,
            security_level: secLevel,
            cipher_type: n.cipher_algorithm.toUpperCase(),
            cipher_algorithm: n.cipher_algorithm,
            algorithm_name: algoName,
            is_pinned: false,
            created_at: new Date(n.created_at).toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'short',
              year: 'numeric'
            })
          };
        });
        setNotes(mapped);
      } catch (err) {
        console.error('Koneksi ke backend belum siap atau offline:', err);
      }
    }
    loadVaultNotes();
  }, [user]);

  const filteredNotes = useMemo(() => {
    return notes.filter((note) => {
      const matchFilter = activeFilter === 'ALL' || note.security_level === activeFilter;
      const matchSearch = note.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          note.ciphertext?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchFilter && matchSearch;
    });
  }, [notes, activeFilter, searchQuery]);

  const pinnedNotes = useMemo(() => {
    return filteredNotes.filter((n) => n.is_pinned);
  }, [filteredNotes]);

  const regularNotes = useMemo(() => {
    return filteredNotes.filter((n) => !n.is_pinned);
  }, [filteredNotes]);

  const countsPerLevel = useMemo(() => {
    const counts = { ALL: notes.length };
    SECURITY_LEVELS.forEach(lvl => {
      if (lvl.id !== 'ALL') {
        counts[lvl.id] = notes.filter(n => n.security_level === lvl.id).length;
      }
    });
    return counts;
  }, [notes]);

  const handleSaveNewNote = (newNote) => {
    setNotes(prev => [newNote, ...prev]);
  };

  const handleDeleteNote = async (noteId) => {
    if (confirm('Yakin ingin menghapus dokumen rahasia ini dari brankas?')) {
      try {
        await api.deleteNote(noteId);
        setNotes(prev => prev.filter(n => n.id !== noteId));
        setSelectedNote(null);
      } catch (err) {
        alert(`Gagal menghapus dokumen: ${err.message}`);
      }
    }
  };

  if (isBooting) {
    return (
      <div className="nb-app-shell w-screen h-screen flex items-center justify-center bg-[#070a13] text-slate-300">
        <div className="flex items-center gap-2.5 text-xs font-mono">
          <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
          <span>Memeriksa sesi brankas...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthModal onAuthenticated={(u) => setUser(u)} />;
  }

  return (
    <div className="nb-app-shell relative w-screen h-screen flex overflow-hidden select-none bg-[#070a13] text-slate-100 antialiased">
      
      {/* NoteWise Ambient Glow Lights (Cahaya ambient aktif di balik sidebar, header & workspace pemicu refraksi kaca 3D tebal) */}
      <div className="nb-orb pointer-events-none absolute -top-20 -left-20 w-[550px] h-[550px] bg-cyan-400/32 rounded-full blur-[120px] -z-10" />
      <div className="nb-orb pointer-events-none absolute top-1/3 -left-10 w-[460px] h-[460px] bg-indigo-500/32 rounded-full blur-[125px] -z-10" />
      <div className="nb-orb pointer-events-none absolute -bottom-20 -left-10 w-[480px] h-[480px] bg-emerald-400/28 rounded-full blur-[120px] -z-10" />
      <div className="nb-orb pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-sky-400/26 rounded-full blur-[130px] -z-10" />
      <div className="nb-orb pointer-events-none absolute -top-24 right-1/4 w-[620px] h-[620px] bg-amber-400/22 rounded-full blur-[140px] -z-10" />
      <div className="nb-orb pointer-events-none absolute -bottom-24 right-10 w-[580px] h-[580px] bg-purple-500/26 rounded-full blur-[135px] -z-10" />

      {/* Kolom Kiri: Sidebar Kaca Gelap Transparan */}
      <Sidebar 
        activeFilter={activeFilter}
        onSelectFilter={setActiveFilter}
        totalNotes={notes.length}
        countsPerLevel={countsPerLevel}
      />

      {/* Kolom Kanan: Area Kerja Catatan (Latar Belakang Frosted Glass Khusus) */}
      <main className="glass-workspace-dark flex-1 flex flex-col h-screen overflow-hidden">
        
        {/* Header Atas Kaca Gelap Transparan NoteWise (Efek 3D Glass) */}
        <header className="glass-header-dark h-16 flex-shrink-0 px-8 flex items-center justify-between gap-4 relative overflow-hidden">
          {/* Specular Light Reflection at Top Edge */}
          <div className="nb-specular pointer-events-none absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/50 to-transparent" />
          <div className="nb-specular pointer-events-none absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />

          <div className="relative z-10">
            <h2 className="text-base font-bold text-white tracking-tight drop-shadow-sm">
              {activeFilter === 'ALL' ? 'Semua Catatan' : activeFilter.replace('_', ' ')}
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Brankas dokumen rahasia terenkripsi NoteWise
            </p>
          </div>

          {/* Kolom Pencarian, Tombol Ganti Tema & Tombol Tambah Catatan */}
          <div className="flex items-center gap-3 relative z-10">
            <div className="relative w-64 md:w-80">
              <Search className="nb-search-icon w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input 
                type="text"
                placeholder="Cari catatan rahasia..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="nb-search w-full pl-9 pr-3.5 py-2 rounded-2xl text-xs bg-white/8 border border-white/15 text-white placeholder-slate-400 focus:outline-none focus:bg-white/12 focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/30 backdrop-blur-xl transition-all font-medium shadow-xs"
              />
            </div>

            <button 
              onClick={() => setIsNewModalOpen(true)}
              className="nb-primary-btn flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold bg-gradient-to-r from-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 text-slate-950 shadow-lg shadow-cyan-500/20 active:scale-95 transition-all cursor-pointer font-sans border border-white/25"
            >
              <Plus className="w-4 h-4" />
              <span>Catatan Baru</span>
            </button>

            <div className="nb-user-chip flex items-center gap-2 pl-3 ml-1 border-l border-white/15">
              <span className="text-xs font-mono text-slate-300 max-w-[100px] truncate" title={user.username}>
                @{user.username}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                title="Keluar dari brankas"
                aria-label="Keluar dari brankas"
                className="nb-logout-btn flex items-center justify-center w-8 h-8 rounded-xl bg-white/8 hover:bg-rose-500/20 border border-white/15 hover:border-rose-400/40 text-slate-300 hover:text-rose-300 transition-all cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </header>

        {/* Area Konten Utama */}
        <div className="flex-1 overflow-y-auto p-8">
          
          {/* KONDISI EMPTY STATE: Jika tidak ada catatan di kategori/filter yang sedang aktif */}
          {filteredNotes.length === 0 ? (
            <div className="h-full flex items-center justify-center p-4">
              <div className="glass-card-tray max-w-lg w-full p-8 rounded-3xl flex flex-col items-center justify-center text-center space-y-4 relative overflow-hidden">
                <div className="nb-specular pointer-events-none absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/40 to-transparent" />
                <div className="nb-empty-icon w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-400/25 flex items-center justify-center text-cyan-400 shadow-xl shadow-cyan-500/15 backdrop-blur-md">
                  <FolderPlus className="w-8 h-8" />
                </div>
                <div className="max-w-sm space-y-1">
                  <h3 className="text-base font-bold text-white tracking-tight">
                    {activeFilter === 'ALL' ? 'Brankas Masih Kosong' : `Brankas ${activeFilter.replace('_', ' ')} Kosong`}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {activeFilter === 'ALL' 
                      ? 'Belum ada dokumen yang tersimpan. Klik tombol Catatan Baru di atas untuk membuat catatan rahasia pertamamu.'
                      : `Belum ada dokumen yang dienkripsi dengan algoritma ini. Klik tombol Catatan Baru untuk menambahkan catatan.`
                    }
                  </p>
                </div>
                <button 
                  onClick={() => setIsNewModalOpen(true)}
                  className="nb-empty-btn flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 hover:bg-cyan-500/25 transition-all cursor-pointer shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>Buat Catatan Sekarang</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Catatan Sematan (Curled Sticky Notes Khas NoteWise) */}
              {pinnedNotes.length > 0 && (
                <section className="space-y-3">
                  <p className="nb-section-label text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Catatan Sematan
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {pinnedNotes.map((note) => (
                      <PinnedStickyCard 
                        key={note.id}
                        note={note}
                        onSelect={(n) => setSelectedNote(n)}
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* Daftar Catatan dalam Wadah Kaca Berbingkai 3D (Glass Card Tray) */}
              {regularNotes.length > 0 && (
                <section className="glass-card-tray p-6 rounded-3xl relative overflow-hidden space-y-4">
                  {/* Specular Light Reflection at Top Edge */}
                  <div className="nb-specular pointer-events-none absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/40 to-transparent" />

                  <div className="flex items-center justify-between pb-1">
                    <div className="flex items-center gap-2.5">
                      <p className="text-xs font-bold text-white uppercase tracking-wider">
                        Daftar Catatan Dokumen
                      </p>
                      <span className="nb-tray-badge text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg bg-white/10 text-cyan-300 border border-white/15">
                        {regularNotes.length} Dokumen
                      </span>
                    </div>
                    <span className="nb-tray-status text-[11px] text-slate-400 font-mono">
                      Terenkripsi Zero-Knowledge
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {regularNotes.map((note) => (
                      <DocumentGridCard 
                        key={note.id}
                        note={note}
                        onSelect={(n) => setSelectedNote(n)}
                      />
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

        </div>

        {/* Modal Pembuatan Catatan Baru (Dark Glass Dialog) */}
        {isNewModalOpen && (
          <NewNoteModal 
            isOpen={isNewModalOpen}
            onClose={() => setIsNewModalOpen(false)}
            onSave={handleSaveNewNote}
          />
        )}

        {/* Modal Dekripsi Sejati (Dark Glass Dialog) */}
        {selectedNote && (
          <DecryptModal 
            isOpen={true}
            note={selectedNote}
            onClose={() => setSelectedNote(null)}
            onDelete={handleDeleteNote}
          />
        )}

      </main>
    </div>
  );
}
