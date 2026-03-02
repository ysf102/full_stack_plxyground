import { FormEvent, useState } from 'react';
import { useAdmin } from '../AdminContext';

export function AdminLogin() {
  const { login } = useAdmin();
  const [email, setEmail] = useState('admin@plxyground.local');
  const [password, setPassword] = useState('Internet2026@');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
    } catch (err: any) {
      const code = err?.response?.data?.error;
      if (code === 'ACCOUNT_SUSPENDED') {
        setError('This admin account is suspended.');
      } else {
        setError('Invalid credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-root">
      <form className="login-card" onSubmit={onSubmit} aria-label="Admin login form">
        <h1>PLXYGROUND Admin</h1>
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="username"
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
        </label>
        {error && <div className="banner banner-error">{error}</div>}
        <button type="submit" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}

