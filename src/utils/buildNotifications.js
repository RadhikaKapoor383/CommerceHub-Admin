export const LOW_STOCK_LIMIT = 10;

export function buildNotifications(products, orders, readIds, messages = []) {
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

  const messageAlerts = messages
    .filter(m => m.unread)
    .map(m => ({
      id: `message-${m.id}`,
      title: 'New message',
      desc: `${m.sender}: ${m.thread.at(-1).text.slice(0, 60)}`,
      time: m.thread.at(-1).time,
      type: 'Messages',
    }));

  return [...messageAlerts, ...orderAlerts, ...stockAlerts].map(n => ({ ...n, unread: !readIds.includes(n.id) }));
}
