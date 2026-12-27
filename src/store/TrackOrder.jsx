import { useState } from 'react';

export default function TrackOrder({ orders }) {
  const [id, setId] = useState('');
  const [email, setEmail] = useState('');
  const [asked, setAsked] = useState(null);
  const order = asked && orders.find((o) => o.id === asked.id && o.email.toLowerCase() === asked.email);

  return (
    <form className="shop-panel" onSubmit={(e) => {
      e.preventDefault();
      setAsked({ id: id.trim().toUpperCase(), email: email.trim().toLowerCase() });
    }}>
      <h1>Track your order</h1>
      <label>Order number
        <input required className="form-control form-control-custom" placeholder="ORD-9822" value={id} onChange={(e) => setId(e.target.value)} />
      </label>
      <label>Email
        <input required type="email" className="form-control form-control-custom" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <button type="submit" className="shop-btn">Check status</button>
      {asked && !order && <p className="mt-3">No order matches that number and email.</p>}
      {order && (
        <div className="mt-3">
          <p><strong>{order.id}: {order.status}</strong>, ${order.total.toFixed(2)}</p>
          <ul>{order.statusHistory.map((h, i) => <li key={i}>{h.status}, {h.date}</li>)}</ul>
        </div>
      )}
    </form>
  );
}
