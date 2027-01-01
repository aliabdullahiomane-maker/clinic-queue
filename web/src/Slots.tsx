import { useEffect, useState } from 'react';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

type Slot = { _id: string; startsAt: string; capacity: number; bookedCount: number };

export default function Slots({ token }: { token: string }) {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const headers = { Authorization: `Bearer ${token}` };

  async function load() {
    try {
      const query = new URLSearchParams({ page: String(page) });
      if (date) query.set('date', date);
      const res = await fetch(`${API}/slots?${query}`, { headers });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setSlots(data.items);
      setPages(data.pages);
    } catch {
      setMessage('Could not load slots');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [page, date]);

  async function book(id: string) {
    setMessage('');
    try {
      const res = await fetch(`${API}/bookings/slot/${id}`, { method: 'POST', headers });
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
      <input type="date" value={date}
        onChange={(e) => { setDate(e.target.value); setPage(1); }} />
      {message && <p role="status">{message}</p>}
      {slots.length === 0 && <p>No slots found.</p>}
      {slots.map((s) => (
        <p key={s._id}>
          {new Date(s.startsAt).toLocaleString()} ({s.capacity - s.bookedCount} left){' '}
          <button onClick={() => book(s._id)} disabled={s.bookedCount >= s.capacity}>
            Book
          </button>
        </p>
      ))}
      <button onClick={() => setPage(page - 1)} disabled={page <= 1}>Previous</button>
      {' '}Page {page} of {pages}{' '}
      <button onClick={() => setPage(page + 1)} disabled={page >= pages}>Next</button>
    </main>
  );
}