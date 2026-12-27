export const LOW_STOCK_LIMIT = 10;

export function buildNotifications(products, orders, readIds) {
  const stockAlerts = products
    .filter(p => Number(p.stock) <= LOW_STOCK_LIMIT)
    .map(p => ({
      // The stock number is part of the id, so a new level counts as unread again
      id: `stock-${p.id}-${p.stock}`,
      title: Number(p.stock) === 0 ? 'Out of stock' : 'Low stock',
      desc: `${p.name} has ${p.stock} units left.`,
      time: 'Current',
      type: 'Inventory',
    }));

  const orderAlerts = orders
    .filter(o => o.status === 'Pending')
    .map(o => ({
      id: `order-${o.id}`,
      title: 'Order waiting',
      desc: `${o.id} from ${o.customerName} is pending.`,
      time: o.date,
      type: 'Orders',
    }));

  return [...orderAlerts, ...stockAlerts].map(n => ({ ...n, unread: !readIds.includes(n.id) }));
}
