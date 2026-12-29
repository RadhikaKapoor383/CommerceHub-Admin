import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

// null means no backend is configured, and the app runs as a browser-only demo.
export const supabase = url && key ? createClient(url, key) : null;

const unwrap = async (request) => {
  const { data, error } = await request;
  if (error) throw new Error(error.message);
  return data;
};

export const fetchRows = async (table) =>
  (await unwrap(supabase.from(table).select('data').order('id', { ascending: false }))).map((row) => row.data);

export async function saveRows(table, changed, removed) {
  if (changed.length) {
    const rows = changed.map((item) => ({ id: item.id, data: item, ...(table !== 'products' && { email: item.email }) }));
    await unwrap(supabase.from(table).upsert(rows));
  }
  if (removed.length) await unwrap(supabase.from(table).delete().in('id', removed));
}

export async function isAdminSession() {
  const { data } = await supabase.auth.getSession();
  return Boolean(data.session) && (await unwrap(supabase.rpc('is_admin')));
}

export async function signInAdmin(email, password) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return false;
  if (await isAdminSession()) return true;
  await supabase.auth.signOut();
  return false;
}

export const placeOrderRemote = (customer, lines) => unwrap(supabase.rpc('place_order', {
  customer_name: customer.name,
  customer_email: customer.email,
  address: customer.address,
  cart: lines.map((l) => ({ id: l.product.id, quantity: l.quantity })),
}));

export const trackOrderRemote = (id, email) => unwrap(supabase.rpc('track_order', { order_id: id, order_email: email }));

export const sendMessageRemote = ({ name, email, body }) =>
  unwrap(supabase.rpc('send_message', { customer_name: name, customer_email: email, body }));

export const readMessageRemote = (id, email) => unwrap(supabase.rpc('read_message', { message_id: id, message_email: email }));
