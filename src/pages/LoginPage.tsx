import { useState } from 'react';
import { apiFetch } from '../api/client';

type Props = { onLogin: (token: string) => void };

export default function LoginPage({ onLogin }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch('/api/token/', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      onLogin(data.access);
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

return (
  <div
    style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#111',
      color: '#f5f5f5',
    }}
  >
    <div
      style={{
        width: '100%',
        maxWidth: 400,
        padding: '2rem',
        borderRadius: 8,
        backgroundColor: '#222',
        boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
      }}
    >
      <h1 style={{ marginBottom: '1.5rem' }}>Login</h1>
      {error && (
        <div style={{ color: '#ff6b6b', marginBottom: '1rem', fontSize: 14 }}>
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <label style={{ fontSize: 14 }}>Email</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            style={{
              padding: '0.5rem 0.75rem',
              borderRadius: 4,
              border: '1px solid #444',
              background: '#111',
              color: '#f5f5f5',
            }}
          />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <label style={{ fontSize: 14 }}>Password</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            style={{
              padding: '0.5rem 0.75rem',
              borderRadius: 4,
              border: '1px solid #444',
              background: '#111',
              color: '#f5f5f5',
            }}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          style={{
            marginTop: '0.5rem',
            padding: '0.6rem 0.75rem',
            borderRadius: 4,
            border: 'none',
            background: '#fff',
            color: '#000',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          {loading ? 'Logging in…' : 'Login'}
        </button>
      </form>
    </div>
  </div>
  );
}