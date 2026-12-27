export default function AddButton({ product, cart, onAdd }) {
  const soldOut = product.stock === 0;
  const atLimit = (cart[product.id] || 0) >= product.stock;
  let label = 'Add to cart';
  if (atLimit) label = 'All stock in cart';
  if (soldOut) label = 'Sold out';
  return (
    <button type="button" className="shop-btn" disabled={soldOut || atLimit} onClick={() => onAdd(product)}>
      {label}
    </button>
  );
}
