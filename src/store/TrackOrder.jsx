import { useState } from 'react';

export default function TrackOrder({ onTrack }) {
  const [id, setId] = useState('');
  const [email, setEmail] = useState('');
  const [order, setOrder] = useState(null);
  const [message, setMessage] = useState('');

  return (
    <form className="shop-panel" onSubmit={async (e) => {
      e.preventDefault();
      setMessage('');
      try {
        const found = await onTrack(id.trim().toUpperCase(), email.trim().toLowerCase());
        setOrder(found || null);
        if (!found) setMessage('No order matches that number and email.');
      } catch {
        setMessage('Could not check the order. Try again.');
      }
    }}>
      <h1>Track your order</h1>
      <label>Order number
        <input required className="form-control form-control-custom" placeholder="ORD-9822" value={id} onChange={(e) => setId(e.target.value)} />
      </label>
      <label>Email
        <input required type="email" className="form-control form-control-custom" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <button type="submit" className="shop-btn">Check status</button>
      {message && <p className="mt-3">{message}</p>}
      {order && (
        <div className="mt-3">
          <p><strong>{order.id}: {order.status}</strong>, ${order.total.toFixed(2)}</p>
          <ul>{order.statusHistory.map((h, i) => <li key={i}>{h.status}, {h.date}</li>)}</ul>
        </div>
      )}
    </form>
  );
}
