import { createPortal } from 'react-dom';
import './invoice.css';

// Hidden on screen. Only this is visible on the printed page.
export default function Invoice({ order }) {
  return createPortal(
    <div className="invoice-print">
      <h1>CommerceHub</h1>
      <p>Invoice for order {order.id}<br />Date: {order.date}</p>
      <p>
        <strong>Bill to</strong><br />
        {order.customerName}<br />
        {order.email}
      </p>
      <table>
        <thead>
          <tr><th>Product</th><th>Qty</th><th>Price</th><th>Amount</th></tr>
        </thead>
        <tbody>
          {order.items.map((item, i) => (
            <tr key={i}>
              <td>{item.name}</td>
              <td>{item.quantity}</td>
              <td>${item.price.toFixed(2)}</td>
              <td>${(item.price * item.quantity).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>Total: ${order.total.toFixed(2)}</h2>
      <p>Payment method: {order.paymentMethod}<br />Order status: {order.status}</p>
      <small>Demo invoice with sample data.</small>
    </div>,
    document.body
  );
}
