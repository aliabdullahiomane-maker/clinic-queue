import { useEffect, useState } from 'react';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

type Slot = { _id: string; startsAt: string; capacity: number; bookedCount: number };

export default function Slots({ token }: { token: string }) {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  async function load() {
    try {
      const res = await fetch(`${API}/slots`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      setSlots(await res.json());
    } catch {
      setMessage('Could not load slots');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function book(id: string) {
    setMessage('');
    try {
      const res = await fetch(`${API}/bookings/slot/${id}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setMessage(res.ok ? 'Booked!' : data.message);
      await load();
    } catch {
      setMessage('Could not book. Check your connection.');
    }
  }

  if (loading) return <p>Loading...</p>;

  return (
    <main>
      <h1>Available slots</h1>
      {message && <p role="status">{message}</p>}
      {slots.length === 0 && <p>No slots yet.</p>}
      {slots.map((s) => (
        <p key={s._id}>
          {new Date(s.startsAt).toLocaleString()} ({s.capacity - s.bookedCount} left){' '}
          <button onClick={() => book(s._id)} disabled={s.bookedCount >= s.capacity}>
            Book
          </button>
        </p>
      ))}
    </main>
  );
}