import { useCallback, useEffect, useRef } from 'react';
import { fetchRows, saveRows, supabase } from '../data/backend';

const snapshot = (list) => new Map(list.map((item) => [item.id, JSON.stringify(item)]));

// Loads the admin's data and saves only the rows the admin changes.
export function useCloudSync({ isAdmin, seedProducts, products, setProducts, orders, setOrders, messages, setMessages }) {
  const saved = useRef({ products: null, orders: null, messages: null });
  const queue = useRef(Promise.resolve());

  const run = useCallback((task) => {
    queue.current = queue.current.then(task).catch((error) => window.alert(`Could not sync: ${error.message}`));
  }, []);

  const load = useCallback(() => run(async () => {
    let [p, o] = await Promise.all([fetchRows('products'), fetchRows('orders')]);
    if (p.length === 0) {
      await saveRows('products', seedProducts, []);
      p = seedProducts;
    }
    // Kept separate, so the dashboard still works before messages.sql has been run.
    const m = await fetchRows('messages').catch(() => null);
    saved.current = { products: snapshot(p), orders: snapshot(o), messages: m && snapshot(m) };
    setMessages(m ?? []);
    setProducts(p);
    setOrders(o);
  }), [run, seedProducts, setProducts, setOrders, setMessages]);

  useEffect(() => {
    if (!supabase || !isAdmin) return undefined;
    load();
    const timer = setInterval(load, 30000);
    window.addEventListener('focus', load);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', load);
      saved.current = { products: null, orders: null, messages: null };
    };
  }, [isAdmin, load]);

  const push = useCallback((table, list) => {
    const before = saved.current[table];
    if (!supabase || !before) return;
    const after = snapshot(list);
    const changed = list.filter((item) => before.get(item.id) !== after.get(item.id));
    const removed = [...before.keys()].filter((id) => !after.has(id));
    saved.current[table] = after;
    if (changed.length || removed.length) run(() => saveRows(table, changed, removed));
  }, [run]);

  useEffect(() => push('products', products), [products, push]);
  useEffect(() => push('orders', orders), [orders, push]);
  useEffect(() => push('messages', messages), [messages, push]);
}
