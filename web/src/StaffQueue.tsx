import { useEffect, useState } from 'react';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

type Item = {
  _id: string;
  status: string;
  slot: { startsAt: string };
  patient: { email: string } | null;
};

export default function StaffQueue({ token }: { token: string }) {
  const [date, setDate] = useState(
    new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Nairobi' }),
  );
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const headers = { Authorization: `Bearer ${token}` };

  async function load() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API}/bookings/queue?date=${date}`, { headers });
      if (!res.ok) throw new Error();
      setItems(await res.json());
    } catch {
      setError('Could not load the queue');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [date]);

  async function mark(id: string, action: 'arrive' | 'seen') {
    try {
      const res = await fetch(`${API}/bookings/${id}/${action}`, {
        method: 'PATCH',
        headers,
      });
      if (!res.ok) throw new Error();
      await load();
    } catch {
      setError('Could not update');
    }
  }

  return (
    <main>
      <h1>Staff queue</h1>
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      {loading && <p>Loading...</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && items.length === 0 && <p>No patients on this day.</p>}
      {items.map((b) => (
        <p key={b._id}>
          {new Date(b.slot.startsAt).toLocaleTimeString()} {b.patient?.email} ({b.status}){' '}
          {b.status === 'booked' && <button onClick={() => mark(b._id, 'arrive')}>Arrived</button>}
          {b.status === 'arrived' && <button onClick={() => mark(b._id, 'seen')}>Seen</button>}
        </p>
      ))}
    </main>
  );
}