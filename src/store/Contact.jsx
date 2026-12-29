import { useState } from 'react';

const field = 'form-control form-control-custom';

export default function Contact({ onSend, onRead }) {
  const [form, setForm] = useState({ name: '', email: '', body: '' });
  const [lookup, setLookup] = useState({ id: '', email: '' });
  const [sentId, setSentId] = useState('');
  const [thread, setThread] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (event, task) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await task();
    } catch (failure) {
      setError(failure.message);
    }
    setBusy(false);
  };

  const input = (state, setState, key, label, type = 'text') => (
    <label>{label}
      <input required type={type} maxLength={100} className={field} value={state[key]} onChange={(e) => setState({ ...state, [key]: e.target.value })} />
    </label>
  );

  return (
    <div className="shop-detail">
      <form className="shop-panel" onSubmit={(e) => run(e, async () => {
        const id = await onSend(form);
        setSentId(id);
        setLookup({ id, email: form.email });
        setForm({ ...form, body: '' });
      })}>
        <h1>Contact us</h1>
        {input(form, setForm, 'name', 'Name')}
        {input(form, setForm, 'email', 'Email', 'email')}
        <label>Message
          <textarea required rows="4" maxLength={1000} className={field} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
        </label>
        <button type="submit" className="shop-btn" disabled={busy}>Send message</button>
        {sentId && <p role="status" className="mt-3">Sent. Save this reference to read the reply: <strong>{sentId}</strong></p>}
      </form>

      <form className="shop-panel" onSubmit={(e) => run(e, async () => {
        const found = await onRead(lookup.id.trim(), lookup.email.trim().toLowerCase());
        if (!found) throw new Error('No message matches that reference and email.');
        setThread(found.thread);
      })}>
        <h2>Read replies</h2>
        {input(lookup, setLookup, 'id', 'Reference')}
        {input(lookup, setLookup, 'email', 'Email', 'email')}
        <button type="submit" className="shop-btn" disabled={busy}>Show conversation</button>
        {thread?.map((entry, i) => (
          <p key={i} className="mt-3 mb-0"><strong>{entry.from === 'admin' ? 'Store' : 'You'}:</strong> {entry.text}<br /><small>{entry.time}</small></p>
        ))}
      </form>
      {error && <p role="alert" className="text-danger">{error}</p>}
    </div>
  );
}
