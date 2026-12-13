import React, { useState } from 'react';
import { Shield, Loader2, AlertTriangle, Check } from 'lucide-react';
import { api } from '../services/api';

export default function AuthModal({ onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [adminToken, setAdminToken] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [notice, setNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isRegister = mode === 'register';
  const isReset = mode === 'reset';
  const needsConfirm = isRegister || isReset;
  const passwordLabel = isReset ? 'Password Baru' : 'Password';

  const subtitle = isReset
    ? 'Khusus operator. Membutuhkan token reset dari server.'
    : isRegister
      ? 'Buat brankas pribadimu. Setiap akun terisolasi penuh.'
      : 'Masuk untuk membuka brankas dokumen rahasiamu.';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setNotice('');
    if (needsConfirm && password !== confirmPassword) {
      setErrorMessage('Konfirmasi password tidak sama.');
      return;
    }
    setIsSubmitting(true);
    try {
      if (isReset) {
        await api.adminResetPassword({
          username: username.trim(),
          newPassword: password,
          adminToken: adminToken.trim()
        });
        setMode('login');
        setAdminToken('');
        setPassword('');
        setConfirmPassword('');
        setNotice('Password sudah diganti. Silakan masuk dengan password baru.');
        return;
      }
      const data = isRegister
        ? await api.register(username.trim(), password)
        : await api.login(username.trim(), password);
      onAuthenticated({ username: data.username });
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const switchMode = (next) => {
    setMode(next);
    setErrorMessage('');
    setNotice('');
    setConfirmPassword('');
    setAdminToken('');
  };

  return (
    <div className="nb-app-shell relative w-screen h-screen flex items-center justify-center p-4 overflow-hidden bg-[#070a13] text-slate-100 antialiased">
      {/* NoteWise Ambient Glow Orbs (Hilang otomatis saat Neo-Brutalism) */}
      <div className="nb-orb pointer-events-none absolute -top-24 -left-24 w-[520px] h-[520px] bg-cyan-400/30 rounded-full blur-[120px] -z-10" />
      <div className="nb-orb pointer-events-none absolute -bottom-24 right-0 w-[560px] h-[560px] bg-purple-500/28 rounded-full blur-[135px] -z-10" />
      <div className="nb-orb pointer-events-none absolute top-1/3 right-1/4 w-[420px] h-[420px] bg-emerald-400/22 rounded-full blur-[125px] -z-10" />

      {/* Kartu Login / Register Glassmorphism 3D */}
      <div className="glass-modal-dark nb-modal w-full max-w-md rounded-3xl p-7 space-y-6 relative overflow-hidden z-10">
        <div className="nb-specular pointer-events-none absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/50 to-transparent" />

        {/* Brand Header */}
        <div className="flex flex-col items-center text-center gap-3">
          <div className="nb-brand-icon flex items-center justify-center w-12 h-12 rounded-2xl bg-white/10 border border-white/20 text-cyan-300 shadow-lg shadow-cyan-500/20 backdrop-blur-xl">
            <Shield className="w-6 h-6 drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white">AegisVault</h1>
            <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="auth-username" className="text-xs font-semibold text-slate-300 block">
              Username
            </label>
            <input
              id="auth-username"
              type="text"
              required
              minLength={3}
              maxLength={32}
              autoComplete="username"
              placeholder="username kamu"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-slate-900/60 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/30"
            />
            {isRegister && (
              <p className="text-[10px] text-slate-400">
                3–32 karakter: huruf, angka, titik, garis bawah, atau strip.
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="auth-password" className="text-xs font-semibold text-slate-300 block">
              {passwordLabel}
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={needsConfirm ? 8 : 1}
              maxLength={128}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              placeholder={
                isReset ? 'minimal 8 karakter' : isRegister ? 'minimal 8 karakter' : 'password kamu'
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-slate-900/60 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/30"
            />
          </div>

          {needsConfirm && (
            <div className="space-y-1.5">
              <label htmlFor="auth-password-confirm" className="text-xs font-semibold text-slate-300 block">
                Ulangi Password
              </label>
              <input
                id="auth-password-confirm"
                type="password"
                required
                minLength={8}
                maxLength={128}
                autoComplete="new-password"
                placeholder="ketik ulang password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-slate-900/60 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/30"
              />
            </div>
          )}

          {isReset && (
            <div className="space-y-1.5">
              <label htmlFor="auth-admin-token" className="text-xs font-semibold text-slate-300 block">
                Token Admin
              </label>
              <input
                id="auth-admin-token"
                type="password"
                required
                autoComplete="off"
                placeholder="token dari ADMIN_RESET_TOKEN"
                value={adminToken}
                onChange={(e) => setAdminToken(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-slate-900/60 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/30"
              />
              <p className="text-[10px] text-slate-400">
                Token ini dipegang operator server, bukan password akun.
              </p>
            </div>
          )}

          {notice && (
            <div className="nb-auth-notice flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs" role="status">
              <Check className="w-4 h-4 flex-shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          {errorMessage && (
            <div className="nb-auth-error flex items-center gap-2 px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-300 text-xs" role="alert">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="nb-primary-btn w-full py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 text-slate-950 shadow-lg shadow-cyan-500/25 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memproses...</span>
              </>
            ) : (
              <span>
                {isReset ? 'Ganti Password' : isRegister ? 'Daftar & Buka Brankas' : 'Masuk ke Brankas'}
              </span>
            )}
          </button>
        </form>

        <div className="nb-modal-footer pt-4 border-t border-white/10 flex flex-col items-center gap-2 text-xs">
          {isReset ? (
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="text-slate-300 hover:text-cyan-300 transition-colors cursor-pointer"
            >
              Kembali ke halaman masuk
            </button>
          ) : (
            <button
              type="button"
              onClick={() => switchMode(isRegister ? 'login' : 'register')}
              className="text-slate-300 hover:text-cyan-300 transition-colors cursor-pointer"
            >
              {isRegister
                ? 'Sudah punya akun? Masuk di sini'
                : 'Belum punya akun? Daftar di sini'}
            </button>
          )}
          {mode === 'login' && (
            <button
              type="button"
              onClick={() => switchMode('reset')}
              className="text-[11px] text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer"
            >
              Lupa password?
            </button>
          )}
        </div>

        <p className="text-[10px] text-slate-400 text-center leading-relaxed">
          Passkey per catatan dipisah dari password akun. Server hanya menyimpan ciphertext & hash passkey.
        </p>
      </div>
    </div>
  );
}
