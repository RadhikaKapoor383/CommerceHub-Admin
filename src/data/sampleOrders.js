// Older sample orders, so the 7, 30 and 90 day reports have something to show.
const CUSTOMERS = [
  ['Eleanor Vance', 'eleanor.v@example.com'], ['Marcus Sterling', 'm.sterling@example.com'],
  ['Chloe Zhao', 'chloe.zhao@example.com'], ['Julian Vance', 'julian.v@example.com'],
  ['Aaliyah Jackson', 'aaliyah.j@example.com'], ['Devon Ross', 'devon.ross@example.com'],
];
const ITEMS = [
  ['AeroGlide Running Shoes', 129.99], ['Nomad Leather Backpack', 189.5],
  ['Quantum Sound Over-Ear ANC Headphones', 249.99], ['Apex Chronograph Smartwatch', 349],
  ['Nordic Minimalist Wool Sweater', 85], ['HydroFlask Dual-Wall Insulated Bottle', 38],
];
const PAYMENTS = ['Credit Card (Visa)', 'PayPal', 'Apple Pay', 'Credit Card (MC)'];
const NEWEST = Date.UTC(2026, 5, 14);

export const sampleOrders = Array.from({ length: 30 }, (_, i) => {
  const date = new Date(NEWEST - i * 3 * 86400000).toISOString().slice(0, 10);
  const [customerName, email] = CUSTOMERS[(i * 5) % CUSTOMERS.length];
  const [name, price] = ITEMS[(i * 7 + 2) % ITEMS.length];
  const quantity = (i % 3) + 1;
  const status = i % 11 === 7 ? 'Cancelled' : 'Delivered';
  return {
    id: `ORD-${9815 - i}`,
    customerName,
    email,
    date,
    status,
    total: Math.round(price * quantity * 100) / 100,
    paymentMethod: PAYMENTS[i % PAYMENTS.length],
    items: [{ name, quantity, price }],
    statusHistory: [
      { status: 'Pending', date: `${date} 10:00 AM` },
      { status, date: `${date} 04:00 PM` },
    ],
  };
});
