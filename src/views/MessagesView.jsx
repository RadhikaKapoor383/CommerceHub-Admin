import { useState } from 'react';
import { CheckCircle2, Mail, Send } from 'lucide-react';

const STATUS_BADGE = { Open: 'warning', Waiting: 'info', Resolved: 'success' };

// Prefer an order number written in the chat, otherwise the customer's first listed order.
const findOrder = (message, orders) => {
  const mentioned = message.thread.map((t) => t.text).join(' ').match(/ORD-\d+/i)?.[0].toUpperCase();
  return orders.find((o) => o.id === mentioned) ?? orders.find((o) => (message.email ? o.email === message.email : o.customerName === message.sender));
};

const QUICK_REPLIES = [
  'Thanks for reaching out. I am checking this now.',
  'Your order is on its way.',
  'Could you please share more details?',
];

const Avatar = ({ message }) => (
  <img src={message.avatar} alt="" className="rounded-circle" style={{ width: '42px', height: '42px', objectFit: 'cover', flexShrink: 0 }} />
);

export default function MessagesView({ messages, orders, selectedId, onOpen, onReply, onResolve }) {
  const [drafts, setDrafts] = useState({});
  const [query, setQuery] = useState('');
  const shown = messages.filter((m) =>
    [m.sender, ...m.thread.map((t) => t.text)].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const selected = messages.find((m) => m.id === selectedId);
  const order = selected && findOrder(selected, orders);
  const draft = drafts[selectedId] ?? '';

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!draft.trim()) return;
    onReply(selected.id, draft.trim());
    setDrafts({ ...drafts, [selected.id]: '' });
  };

  return (
    <div className="fade-in-up">
      <div className="mb-4">
        <h2 className="fw-bold mb-1">Messages</h2>
        <p className="text-secondary-color mb-0" style={{ fontSize: '0.9rem' }}>
          Messages from the shop's Contact page. Customers read your replies there.
        </p>
      </div>

      <div className="row g-4">
        <div className="col-12 col-xl-4">
          <div className="glass-card p-3 h-100 d-flex flex-column gap-3">
            <input type="search" className="form-control form-control-custom" placeholder="Search messages" aria-label="Search messages" value={query} onChange={(e) => setQuery(e.target.value)} />
            {shown.length === 0 && <p className="text-muted small text-center mb-0">No messages match.</p>}
            {shown.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`message-row message-row-button ${selectedId === m.id ? 'selected' : ''}`}
                onClick={() => onOpen(m.id)}
                aria-pressed={selectedId === m.id}
              >
                <Avatar message={m} />
                <span className="flex-grow-1" style={{ minWidth: 0 }}>
                  <span className={`d-block text-primary-color small ${m.unread ? 'fw-bold' : ''}`}>
                    {m.sender}{m.unread && ' (new)'}
                  </span>
                  <span className="d-block text-secondary-color small text-truncate mb-1">{m.thread[m.thread.length - 1].text}</span>
                  <span className={`badge-premium badge-premium-${STATUS_BADGE[m.status]}`}>{m.status}</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="col-12 col-xl-8">
          <div className="glass-card p-4 h-100">
            {selected ? (
              <>
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
                  <h5 className="fw-bold mb-0">{selected.sender}</h5>
                  {selected.status !== 'Resolved' && (
                    <button type="button" className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-2" onClick={() => onResolve(selected.id)}>
                      <CheckCircle2 size={14} /> Mark resolved
                    </button>
                  )}
                </div>

                {order && (
                  <div className="border rounded-3 p-3 mb-3 small">
                    <div className="d-flex flex-wrap justify-content-between gap-2 fw-bold">
                      <span>{order.id}</span>
                      <span>{order.status}, ${order.total.toFixed(2)}</span>
                    </div>
                    <span className="text-secondary-color">
                      {order.items.map((item) => `${item.quantity} × ${item.name}`).join(', ')}
                    </span>
                  </div>
                )}

                <div className="d-flex flex-column gap-3 mb-3">
                  {selected.thread.map((entry, i) => (
                    <div key={i} className={`chat-bubble ${entry.from === 'admin' ? 'chat-bubble-admin' : ''}`}>
                      <p className="mb-1">{entry.text}</p>
                      <small className="opacity-75">{entry.time}</small>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSubmit}>
                  <div className="d-flex flex-wrap gap-2 mb-2">
                    {QUICK_REPLIES.map((reply) => (
                      <button key={reply} type="button" className="btn btn-outline-secondary btn-sm rounded-pill" onClick={() => setDrafts({ ...drafts, [selected.id]: reply })}>
                        {reply}
                      </button>
                    ))}
                  </div>
                  <textarea
                    className="form-control form-control-custom mb-3"
                    rows="3"
                    aria-label={`Reply to ${selected.sender}`}
                    placeholder={`Write your reply to ${selected.sender}`}
                    value={draft}
                    onChange={(e) => setDrafts({ ...drafts, [selected.id]: e.target.value })}
                  />
                  <button type="submit" className="btn btn-primary d-inline-flex align-items-center gap-2" disabled={!draft.trim()} style={{ background: 'var(--grad-primary)', border: 'none' }}>
                    <Send size={16} /> Send reply
                  </button>
                </form>
              </>
            ) : (
              <div className="h-100 d-flex flex-column align-items-center justify-content-center text-center py-5">
                <Mail size={32} className="text-muted mb-3" />
                <p className="text-secondary-color mb-0">Choose a message to read and reply.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
