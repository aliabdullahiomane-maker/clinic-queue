import { useState, type FormEvent } from 'react';
import Slots from './Slots';
import MyBookings from './MyBookings';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export default function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState('slots');

  async function login(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(String(data.message));
      setToken(data.token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  if (token) {
    return (
      <>
        <nav>
          <button onClick={() => setPage('slots')}>Slots</button>{' '}
          <button onClick={() => setPage('mine')}>My bookings</button>
        </nav>
        {page === 'slots' ? <Slots token={token} /> : <MyBookings token={token} />}
      </>
    );
  }

  return (
    <form onSubmit={login}>
      <h1>Clinic Queue</h1>
      <p>
        <input type="email" placeholder="Email" value={email}
          onChange={(e) => setEmail(e.target.value)} required />
      </p>
      <p>
        <input type="password" placeholder="Password" value={password}
          onChange={(e) => setPassword(e.target.value)} required />
      </p>
      <button disabled={loading}>{loading ? 'Logging in...' : 'Log in'}</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}