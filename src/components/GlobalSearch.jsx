import { useState } from 'react';
import { Search } from 'lucide-react';

export default function GlobalSearch({ products, orders, customers, onPick }) {
  const [term, setTerm] = useState('');
  const q = term.trim().toLowerCase();
  const match = (...fields) => fields.some((f) => f.toLowerCase().includes(q));

  const results = q ? [
    ...orders.filter((o) => match(o.id, o.customerName)).slice(0, 4)
      .map((o) => ({ key: o.id, tab: 'orders', term: o.id, title: o.id, detail: `Order by ${o.customerName}` })),
    ...products.filter((p) => match(p.name, p.id)).slice(0, 4)
      .map((p) => ({ key: p.id, tab: 'products', term: p.name, title: p.name, detail: `Product, ${p.stock} in stock` })),
    ...customers.filter((c) => match(c.name, c.email)).slice(0, 4)
      .map((c) => ({ key: c.id, tab: 'customers', term: c.name, title: c.name, detail: 'Customer' })),
  ] : [];

  const pick = (result) => {
    setTerm('');
    onPick(result.tab, result.term);
  };

  return (
    <div className="position-relative global-search">
      <span className="position-absolute top-50 start-0 translate-middle-y ps-3 text-muted">
        <Search size={16} />
      </span>
      <input
        type="search"
        className="form-control form-control-custom ps-5"
        placeholder="Search the store"
        aria-label="Search orders, products and customers"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && results[0]) pick(results[0]);
          if (e.key === 'Escape') setTerm('');
        }}
      />
      {q && (
        <div className="dropdown-menu show w-100 mt-1 p-1 global-search-results">
          {results.length === 0 && <p className="text-muted small text-center py-2 mb-0">No matches.</p>}
          {results.map((r) => (
            <button key={r.key} type="button" className="dropdown-item text-wrap rounded" onClick={() => pick(r)}>
              <span className="d-block small fw-semibold text-primary-color">{r.title}</span>
              <span className="d-block small text-muted">{r.detail}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
