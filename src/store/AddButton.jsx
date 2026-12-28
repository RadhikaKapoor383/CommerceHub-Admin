import { useEffect, useState } from 'react';

export default function AddButton({ product, cart, onAdd }) {
  const [added, setAdded] = useState(false);
  useEffect(() => {
    if (!added) return undefined;
    const timer = setTimeout(() => setAdded(false), 1500);
    return () => clearTimeout(timer);
  }, [added]);
  const soldOut = product.stock === 0;
  const atLimit = (cart[product.id] || 0) >= product.stock;
  let label = 'Add to cart';
  if (atLimit) label = 'All stock in cart';
  if (soldOut) label = 'Sold out';
  if (added) label = '✓ Added to cart';
  return (
    <button type="button" className="shop-btn" disabled={soldOut || atLimit} onClick={() => { onAdd(product); setAdded(true); }}>
      {label}
    </button>
  );
}
