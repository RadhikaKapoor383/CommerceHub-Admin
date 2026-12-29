import { useEffect, useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import Catalog from './Catalog';
import ProductPage from './ProductPage';
import Cart from './Cart';
import TrackOrder from './TrackOrder';
import Contact from './Contact';
import './store.css';

const CART_KEY = 'CommerceHub-shop-cart';

const loadCart = () => {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || {};
  } catch {
    return {};
  }
};

export default function Store({ path, products, onTrack, onSend, onRead, onPlaceOrder }) {
  const [cart, setCart] = useState(loadCart);
  useEffect(() => localStorage.setItem(CART_KEY, JSON.stringify(cart)), [cart]);

  // The message at the bottom of the screen after an item is added.
  const [notice, setNotice] = useState(null);
  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(null), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  const onSale = products.filter((p) => p.status !== 'Draft');
  // Quantities never go above the stock that is left.
  const lines = Object.entries(cart)
    .map(([id, qty]) => ({ product: onSale.find((p) => p.id === id), qty }))
    .filter((l) => l.product && l.product.stock > 0)
    .map((l) => ({ product: l.product, quantity: Math.min(l.qty, l.product.stock) }));
  const count = lines.reduce((sum, l) => sum + l.quantity, 0);

  const setQuantity = (id, quantity) => setCart((prev) => {
    const next = { ...prev, [id]: quantity };
    if (quantity < 1) delete next[id];
    return next;
  });
  const addToCart = (product) => {
    setQuantity(product.id, Math.min((cart[product.id] || 0) + 1, product.stock));
    setNotice({ name: product.name, key: Date.now() });
  };

  const [, page, id] = path.split('/');
  let view = <Catalog products={onSale} cart={cart} onAdd={addToCart} />;
  if (page === 'product') view = <ProductPage product={onSale.find((p) => p.id === id)} cart={cart} onAdd={addToCart} />;
  if (page === 'cart') {
    view = <Cart lines={lines} setQuantity={setQuantity} onPlace={async (customer) => {
      const order = await onPlaceOrder(customer, lines);
      setCart({});
      return order;
    }} />;
  }
  if (page === 'contact') view = <Contact onSend={onSend} onRead={onRead} />;
  if (page === 'track') view = <TrackOrder onTrack={onTrack} />;

  return (
    <div className="shop">
      <nav className="shop-nav">
        <a className="shop-brand" href="#shop">CommerceHub Shop</a>
        <a href="#shop/track">Track order</a>
        <a href="#shop/contact">Contact</a>
        <a href="#shop/cart" className="d-inline-flex align-items-center gap-1">
          <ShoppingBag size={18} /> Cart ({count})
        </a>
      </nav>
      <main className="shop-main">{view}</main>
      <div role="status" aria-live="polite">
        {notice && page !== 'cart' && (
          <div key={notice.key} className="shop-toast">
            <span>{notice.name} added to your cart</span>
            <a href="#shop/cart">View cart</a>
          </div>
        )}
      </div>
      <footer className="shop-footer">Demo shop. No real payments. <a href="#">Store admin</a></footer>
    </div>
  );
}
