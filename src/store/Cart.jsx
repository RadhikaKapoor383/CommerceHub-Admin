import { useState } from 'react';

const FIELDS = [['name', 'Full name', 'text'], ['email', 'Email', 'email'], ['address', 'Delivery address', 'text']];

export default function Cart({ lines, setQuantity, onPlace }) {
  const [customer, setCustomer] = useState({ name: '', email: '', address: '' });
  const [placed, setPlaced] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const total = lines.reduce((sum, l) => sum + l.product.price * l.quantity, 0);

  if (placed) {
    return (
      <div className="shop-panel">
        <h1>Order placed</h1>
        <p>Your order number is <strong>{placed.id}</strong>. Keep it to track your order.</p>
        <a href="#shop/track">Track order</a>
      </div>
    );
  }
  if (lines.length === 0) return <p>Your cart is empty. <a href="#shop">Browse products</a></p>;

  const submit = async (e) => {
    e.preventDefault();
    if (busy || !Object.values(customer).every((v) => v.trim())) return;
    setBusy(true);
    setError('');
    try {
      setPlaced(await onPlace(customer));
    } catch (failure) {
      setError(failure.message);
    }
    setBusy(false);
  };

  return (
    <div className="shop-detail">
      <div className="shop-panel">
        <h1>Your cart</h1>
        {lines.map(({ product, quantity }) => (
          <div key={product.id} className="shop-line">
            <span>{product.name}<br />${Number(product.price).toFixed(2)}</span>
            <span>
              <button type="button" aria-label={`Remove one ${product.name}`} onClick={() => setQuantity(product.id, quantity - 1)}>-</button>
              <b>{quantity}</b>
              <button type="button" aria-label={`Add one ${product.name}`} disabled={quantity >= product.stock} onClick={() => setQuantity(product.id, quantity + 1)}>+</button>
            </span>
          </div>
        ))}
        <p className="h5 mt-3">Total: ${total.toFixed(2)}</p>
      </div>
      <form className="shop-panel" onSubmit={submit}>
        <h2>Delivery details</h2>
        {FIELDS.map(([key, label, type]) => (
          <label key={key}>{label}
            <input type={type} required className="form-control form-control-custom" value={customer[key]} onChange={(e) => setCustomer({ ...customer, [key]: e.target.value })} />
          </label>
        ))}
        <p>Payment: cash on delivery. This is a demo, so use made-up details.</p>
        {error && <p role="alert" className="text-danger">{error}</p>}
        <button type="submit" className="shop-btn" disabled={busy}>Place order</button>
      </form>
    </div>
  );
}
