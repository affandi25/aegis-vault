import React, { useState, useEffect, useMemo } from 'react';
import { Search, Plus, FolderPlus, LogOut, Loader2, Sun, Moon, AlertTriangle, RefreshCw } from 'lucide-react';
import Sidebar from './components/Sidebar';
import PinnedStickyCard from './components/PinnedStickyCard';
import DocumentGridCard from './components/DocumentGridCard';
import NewNoteModal from './components/NewNoteModal';
import DecryptModal from './components/DecryptModal';
import AuthModal from './components/AuthModal';
import { SECURITY_LEVELS } from './data/securityLevels';
import { api, setUnauthorizedHandler, tokenStore } from './services/api';
import { initialTheme, saveTheme } from './services/theme';

export default function App() {
  const [user, setUser] = useState(null);
  const [isBooting, setIsBooting] = useState(true);
  const [notes, setNotes] = useState([]);
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [theme, setTheme] = useState(initialTheme);
  const [loadError, setLoadError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [selectedNote, setSelectedNote] = useState(null);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    saveTheme(next);
  };

  // Sesi kedaluwarsa (401): kosongkan layar dan kembali ke form login.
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

  // Ambil data catatan milik user yang sedang login
  useEffect(() => {
    if (!user) return;

    async function loadVaultNotes() {
      setLoadError(null);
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
        setLoadError(
          err instanceof TypeError
            ? 'Server tidak merespons. Periksa koneksi lalu coba lagi.'
            : err.message
        );
      }
    }
    loadVaultNotes();
  }, [user, reloadKey]);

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

  const activeLevel = SECURITY_LEVELS.find((lvl) => lvl.id === activeFilter);
  const pageTitle = activeFilter === 'ALL' ? 'Semua catatan' : activeLevel?.label;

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

  const handleLogout = () => {
    tokenStore.clear();
    setUser(null);
    setNotes([]);
    setSelectedNote(null);
    setIsNewModalOpen(false);
    setSearchQuery('');
    setActiveFilter('ALL');
  };

  if (isBooting) {
    return (
      <div className="boot">
        <Loader2 className="spin" size={18} />
        <span>Membuka brankas...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthModal
        onAuthenticated={setUser}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    );
  }

  return (
    <div className="app">
      <Sidebar
        activeFilter={activeFilter}
        onSelectFilter={setActiveFilter}
        totalNotes={notes.length}
        countsPerLevel={countsPerLevel}
      />

      <main className="workspace">
        <header className="topbar">
          <div>
            <h2 className="page-title">{pageTitle}</h2>
            <p className="page-sub">Catatan terenkripsi, hanya kamu yang bisa membuka.</p>
          </div>

          <div className="topbar-tools">
            <div className="search">
              <Search aria-hidden="true" />
              <input
                type="text"
                aria-label="Cari catatan"
                placeholder="Cari catatan..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <button className="btn btn-primary" onClick={() => setIsNewModalOpen(true)}>
              <Plus size={15} />
              <span>Catatan baru</span>
            </button>

            <button
              className="icon-btn"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Mode terang' : 'Mode gelap'}
              aria-label={theme === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            <div className="user-chip">
              <span className="user-name" title={user.username}>
                {user.username}
              </span>
              <button
                className="icon-btn"
                onClick={handleLogout}
                title="Keluar dari brankas"
                aria-label="Keluar dari brankas"
              >
                <LogOut size={15} />
              </button>
            </div>
          </div>
        </header>

        <div className="content">
          <div className="content-inner">
            {loadError ? (
              <div className="empty">
                <div className="empty-mark">
                  <AlertTriangle size={20} />
                </div>
                <div>
                  <h3 className="empty-title">Gagal memuat catatan</h3>
                  <p className="empty-text">{loadError}</p>
                </div>
                <button className="btn btn-ghost" onClick={() => setReloadKey((k) => k + 1)}>
                  <RefreshCw size={15} />
                  <span>Coba lagi</span>
                </button>
              </div>
            ) : filteredNotes.length === 0 ? (
              <div className="empty">
                <div className="empty-mark">
                  <FolderPlus size={20} />
                </div>
                <div>
                  <h3 className="empty-title">
                    {activeFilter === 'ALL' ? 'Brankas masih kosong' : `Brankas ${activeLevel?.label} kosong`}
                  </h3>
                  <p className="empty-text">
                    {activeFilter === 'ALL'
                      ? 'Belum ada dokumen yang tersimpan. Buat catatan rahasia pertamamu.'
                      : 'Belum ada dokumen yang dienkripsi dengan algoritma ini. Tambahkan catatan baru.'}
                  </p>
                </div>
                <button className="btn btn-ghost" onClick={() => setIsNewModalOpen(true)}>
                  <Plus size={15} />
                  <span>Buat catatan</span>
                </button>
              </div>
            ) : (
              <>
                {pinnedNotes.length > 0 && (
                  <section>
                    <div className="section-head">
                      <h3 className="section-title">Disematkan</h3>
                      <span className="section-meta">{pinnedNotes.length} catatan</span>
                    </div>
                    <div className="note-grid">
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

                {regularNotes.length > 0 && (
                  <section>
                    <div className="section-head">
                      <h3 className="section-title">Daftar catatan</h3>
                      <span className="section-meta">{regularNotes.length} dokumen</span>
                    </div>
                    <div className="note-grid">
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
              </>
            )}
          </div>
        </div>

        {isNewModalOpen && (
          <NewNoteModal
            onClose={() => setIsNewModalOpen(false)}
            onSave={handleSaveNewNote}
          />
        )}

        {selectedNote && (
          <DecryptModal
            note={selectedNote}
            onClose={() => setSelectedNote(null)}
            onDelete={handleDeleteNote}
          />
        )}
      </main>
    </div>
  );
}
