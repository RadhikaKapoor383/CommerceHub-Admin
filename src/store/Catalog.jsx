import { useState } from 'react';
import AddButton from './AddButton';

export default function Catalog({ products, cart, onAdd }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const categories = ['All', ...new Set(products.map((p) => p.category))];
  const shown = products.filter((p) =>
    (category === 'All' || p.category === category) && p.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <>
      <h1>Everyday things, well made</h1>
      <div className="shop-filters">
        <input type="search" className="form-control form-control-custom" placeholder="Search products" aria-label="Search products" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select className="form-select form-control-custom" aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      {shown.length === 0 && <p>No products match. Try another search or category.</p>}
      <div className="shop-grid">
        {shown.map((p) => (
          <article key={p.id} className="shop-card">
            <a href={`#shop/product/${p.id}`}>
              <img src={p.image} alt="" />
              <h2>{p.name}</h2>
            </a>
            <p>${Number(p.price).toFixed(2)}</p>
            <AddButton product={p} cart={cart} onAdd={onAdd} />
          </article>
        ))}
      </div>
    </>
  );
}
