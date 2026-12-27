// Turns "2026-06-18 09:12 AM" into a sortable 24-hour string.
const sortKey = (date) => {
  const [day, time, half] = date.split(' ');
  const [h, ...rest] = time.split(':');
  const hour = (Number(h) % 12) + (half === 'PM' ? 12 : 0);
  return `${day} ${String(hour).padStart(2, '0')}:${rest.join(':')}`;
};

// The latest order events, taken from each order's status history.
export function buildActivities(orders, limit = 5) {
  return orders
    .flatMap((order) => order.statusHistory.map((entry, i) => ({
      id: `${order.id}-${i}`,
      type: 'order',
      color: entry.status === 'Cancelled' ? 'danger' : 'primary',
      title: entry.status === 'Pending'
        ? `Order ${order.id} placed by ${order.customerName}`
        : `Order ${order.id} marked ${entry.status}`,
      time: entry.date,
    })))
    .sort((a, b) => sortKey(b.time).localeCompare(sortKey(a.time)))
    .slice(0, limit);
}
