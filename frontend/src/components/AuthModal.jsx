import React, { useState } from 'react';
import { Shield, Loader2, AlertTriangle, Sun, Moon } from 'lucide-react';
import { api } from '../services/api';

export default function AuthModal({ onAuthenticated, theme, onToggleTheme }) {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isRegister = mode === 'register';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    if (isRegister && password !== confirmPassword) {
      setErrorMessage('Konfirmasi password tidak sama.');
      return;
    }
    setIsSubmitting(true);
    try {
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

  const switchMode = () => {
    setMode(isRegister ? 'login' : 'register');
    setErrorMessage('');
    setConfirmPassword('');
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
            <p className="auth-sub">
              {isRegister
                ? 'Buat brankas pribadimu. Setiap akun terpisah.'
                : 'Masuk untuk membuka brankas dokumenmu.'}
            </p>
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
              Password
            </label>
            <input
              id="auth-password"
              className="field"
              type="password"
              required
              minLength={isRegister ? 8 : 1}
              maxLength={128}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              placeholder={isRegister ? 'minimal 8 karakter' : 'password kamu'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {isRegister && (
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
              <span>{isRegister ? 'Daftar dan buka brankas' : 'Masuk'}</span>
            )}
          </button>
        </form>

        <div className="auth-divider">
          <button type="button" onClick={switchMode} className="text-link">
            {isRegister
              ? 'Sudah punya akun? Masuk di sini'
              : 'Belum punya akun? Daftar di sini'}
          </button>
        </div>

        <p className="form-note">
          Passkey per catatan tetap dipisah dari password akun. Server hanya
          menyimpan ciphertext dan hash passkey.
        </p>
      </div>
    </div>
  );
}
