import React, { useState } from 'react';
import { Shield, Loader2, AlertTriangle, Check, Sun, Moon } from 'lucide-react';
import { api } from '../services/api';

export default function AuthModal({ onAuthenticated, theme, onToggleTheme }) {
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
  const passwordLabel = isReset ? 'Password baru' : 'Password';

  const subtitle = isReset
    ? 'Khusus operator. Butuh token reset dari server.'
    : isRegister
      ? 'Buat brankas pribadimu. Setiap akun terpisah.'
      : 'Masuk untuk membuka brankas dokumenmu.';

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
    <div className="auth-screen">
      <button
        className="icon-btn auth-theme"
        onClick={onToggleTheme}
        title={theme === 'dark' ? 'Mode terang' : 'Mode gelap'}
        aria-label={theme === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
      >
        {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
      </button>

      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-mark">
            <Shield size={19} />
          </div>
          <div>
            <h1 className="auth-title">AegisVault</h1>
            <p className="auth-sub">{subtitle}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="field-group">
          <div className="field-group">
            <label htmlFor="auth-username" className="label">
              Username
            </label>
            <input
              id="auth-username"
              className="field"
              type="text"
              required
              minLength={3}
              maxLength={32}
              autoComplete="username"
              placeholder="username kamu"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            {isRegister && (
              <p className="hint">
                3-32 karakter: huruf, angka, titik, garis bawah, atau strip.
              </p>
            )}
          </div>

          <div className="field-group">
            <label htmlFor="auth-password" className="label">
              {passwordLabel}
            </label>
            <input
              id="auth-password"
              className="field"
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
            />
          </div>

          {needsConfirm && (
            <div className="field-group">
              <label htmlFor="auth-password-confirm" className="label">
                Ulangi password
              </label>
              <input
                id="auth-password-confirm"
                className="field"
                type="password"
                required
                minLength={8}
                maxLength={128}
                autoComplete="new-password"
                placeholder="ketik ulang password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          )}

          {isReset && (
            <div className="field-group">
              <label htmlFor="auth-admin-token" className="label">
                Token admin
              </label>
              <input
                id="auth-admin-token"
                className="field"
                type="password"
                required
                autoComplete="off"
                placeholder="token dari ADMIN_RESET_TOKEN"
                value={adminToken}
                onChange={(e) => setAdminToken(e.target.value)}
              />
              <p className="hint">
                Token ini dipegang operator, bukan password akun.
              </p>
            </div>
          )}

          {notice && (
            <div className="alert ok" role="status">
              <Check size={14} />
              <span>{notice}</span>
            </div>
          )}

          {errorMessage && (
            <div className="alert" role="alert">
              <AlertTriangle size={14} />
              <span>{errorMessage}</span>
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-block" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="spin" size={15} />
                <span>Memproses...</span>
              </>
            ) : (
              <span>
                {isReset ? 'Ganti password' : isRegister ? 'Daftar dan buka brankas' : 'Masuk'}
              </span>
            )}
          </button>
        </form>

        <div className="auth-divider">
          {isReset ? (
            <button type="button" onClick={() => switchMode('login')} className="text-link">
              Kembali ke halaman masuk
            </button>
          ) : (
            <button
              type="button"
              onClick={() => switchMode(isRegister ? 'login' : 'register')}
              className="text-link"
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
              className="text-link auth-forgot"
            >
              Lupa password?
            </button>
          )}
        </div>

        <p className="form-note">
          Passkey per catatan tetap dipisah dari password akun. Server hanya
          menyimpan ciphertext dan hash passkey.
        </p>
      </div>
    </div>
  );
}
