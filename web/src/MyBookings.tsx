import { useEffect, useState } from 'react';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

type Booking = { _id: string; status: string; slot: { startsAt: string } | null };

export default function MyBookings({ token }: { token: string }) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const headers = { Authorization: `Bearer ${token}` };

  async function load() {
    try {
      const res = await fetch(`${API}/bookings/mine`, { headers });
      if (!res.ok) throw new Error();
      setBookings(await res.json());
    } catch {
      setError('Could not load your bookings');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function cancel(id: string) {
    setError('');
    try {
      const res = await fetch(`${API}/bookings/${id}/cancel`, {
        method: 'PATCH',
        headers,
      });
      if (!res.ok) throw new Error();
      await load();
    } catch {
      setError('Could not cancel');
    }
  }

  if (loading) return <p>Loading...</p>;

  return (
    <main>
      <h1>My bookings</h1>
      {error && <p role="alert">{error}</p>}
      {!error && bookings.length === 0 && <p>You have no bookings.</p>}
      {bookings.map((b) => (
        <p key={b._id}>
          {b.slot ? new Date(b.slot.startsAt).toLocaleString() : 'Removed slot'} ({b.status}){' '}
          {b.status === 'booked' && <button onClick={() => cancel(b._id)}>Cancel</button>}
        </p>
      ))}
    </main>
  );
}