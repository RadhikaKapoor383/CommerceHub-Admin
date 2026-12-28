const DAY = 86400000;
const round = (n) => Math.round(n * 100) / 100;
const toTime = (day) => Date.parse(`${day}T00:00:00Z`);
const label = (time) => new Date(time).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

// Ranges end on the newest order, because the sample data does not move with the calendar.
export function ordersInRange(orders, days) {
  const end = orders.length ? Math.max(...orders.map((o) => toTime(o.date))) : toTime(new Date().toISOString().slice(0, 10));
  const start = end - (days - 1) * DAY;
  const list = orders.filter((o) => toTime(o.date) >= start);
  return { list, start, end, rangeLabel: `${label(start)} to ${label(end)}` };
}

export const paidOrders = (orders) => orders.filter((o) => o.status !== 'Cancelled');
export const revenueOf = (orders) => round(paidOrders(orders).reduce((sum, o) => sum + o.total, 0));

// Daily points up to 30 days, weekly points beyond that.
export function timeline(orders, days) {
  const { list, start, end } = ordersInRange(orders, days);
  const step = days > 30 ? 7 : 1;
  const points = [];
  for (let from = start; from <= end; from += step * DAY) {
    const inBucket = list.filter((o) => toTime(o.date) >= from && toTime(o.date) < from + step * DAY);
    points.push({ label: label(from), revenue: revenueOf(inBucket), orders: inBucket.length });
  }
  return points;
}

export function productSales(orders) {
  const totals = {};
  paidOrders(orders).forEach((o) => o.items.forEach((item) => {
    const row = totals[item.name] ?? (totals[item.name] = { name: item.name, units: 0, sales: 0 });
    row.units += item.quantity;
    row.sales = round(row.sales + item.quantity * item.price);
  }));
  return Object.values(totals).sort((a, b) => b.sales - a.sales);
}

const newBuyers = (customers, orders) => [...new Map(orders
  .filter((o) => !customers.some((c) => c.email === o.email))
  .map((o) => [o.email, { id: `CUST-${o.id}`, name: o.customerName, email: o.email, phone: 'Not given', location: o.address ?? 'Not given', status: 'Active', avatar: '/favicon.svg' }])).values()];

export const withOrderStats = (customers, orders) => [...customers, ...newBuyers(customers, orders)].map((customer) => {
  const own = orders.filter((o) => o.email === customer.email);
  return {
    ...customer,
    totalOrders: own.length,
    totalSpend: revenueOf(own),
    orderHistory: own.map((o) => ({ orderId: o.id, date: o.date, total: o.total, status: o.status })),
  };
});
