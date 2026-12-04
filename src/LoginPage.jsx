import { useState } from 'react';
import { login } from './api';
import banner from './assets/aithon-banner.webp';
import './login.css';

export default function LoginPage({ onLogin, notice }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      onLogin(await login(email.trim(), password));
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-hero">
        <img src={banner} alt="Noukha x AiThon 26" />
      </div>

      <form className="login-card" onSubmit={handleSubmit}>
        <p className="login-eyebrow">AiThon 26</p>
        <h1 className="login-title">Admin Login</h1>
        <p className="login-subtitle">Sign in with your admin account</p>

        {notice && <div className="login-alert notice">{notice}</div>}

        <label className="login-field">
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            placeholder="you@noukha.in"
            required
          />
        </label>

        <label className="login-field">
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            placeholder="Your password"
            required
          />
        </label>

        {error && <div className="login-alert">{error}</div>}

        <button type="submit" className="login-button" disabled={loading}>
          {loading ? 'Signing in…' : 'Login'}
        </button>
      </form>
    </main>
  );
}
