const DAY = 86400000;
const addDays = (day, n) => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);

// Moves the sample orders up to today, so they stay alongside new shop orders in the reports.
export function freshenSeed(orders, seed) {
  const newest = seed.map((o) => o.date).sort().at(-1);
  const shift = Math.floor((Date.now() - Date.parse(`${newest}T00:00:00Z`)) / DAY);
  return orders.map((order) => {
    const original = seed.find((s) => s.id === order.id);
    if (!original || original.date !== order.date) return order;
    return {
      ...order,
      date: addDays(order.date, shift),
      statusHistory: order.statusHistory.map((h) => ({ ...h, date: addDays(h.date.slice(0, 10), shift) + h.date.slice(10) })),
    };
  });
}

export function createOrder(orders, customer, lines) {
  const now = new Date();
  const date = now.toISOString().slice(0, 10);
  const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  const number = Math.max(0, ...orders.map((o) => Number(o.id.replace('ORD-', '')))) + 1;
  return {
    id: `ORD-${number}`,
    customerName: customer.name.trim(),
    email: customer.email.trim().toLowerCase(),
    address: customer.address.trim(),
    date,
    status: 'Pending',
    total: Math.round(lines.reduce((sum, l) => sum + l.product.price * l.quantity, 0) * 100) / 100,
    paymentMethod: 'Cash on delivery',
    items: lines.map((l) => ({ name: l.product.name, quantity: l.quantity, price: Number(l.product.price) })),
    statusHistory: [{ status: 'Pending', date: `${date} ${time}` }],
  };
}
