import { useState } from 'react';
import { Check, Save } from 'lucide-react';

const ALERTS = [
  ['Orders', 'Pending orders', 'Alert me while an order is waiting.'],
  ['Inventory', 'Low stock', 'Alert me when a product has 10 units or fewer.'],
  ['Messages', 'Customer messages', 'Alert me about unread messages.'],
];

export default function SettingsView({ settings, onSave }) {
  const [form, setForm] = useState(settings);
  const [saved, setSaved] = useState(false);

  const change = (changes) => {
    setForm({ ...form, ...changes });
    setSaved(false);
  };

  return (
    <div className="fade-in-up">
      <h2 className="fw-bold mb-1">Store Settings</h2>
      <p className="text-secondary-color small mb-4">Saved in this browser.</p>

      <form className="glass-card p-4 d-flex flex-column gap-3" onSubmit={(e) => { e.preventDefault(); onSave(form); setSaved(true); }}>
        <label className="small fw-semibold">Store name
          <input required className="form-control form-control-custom mt-1" value={form.storeName} onChange={(e) => change({ storeName: e.target.value })} />
        </label>

        {ALERTS.map(([key, title, help]) => (
          <label key={key} className="form-check form-switch d-flex justify-content-between align-items-center gap-3 ps-0 border-top pt-3">
            <span>
              <span className="d-block small fw-semibold">{title}</span>
              <span className="d-block small text-muted">{help}</span>
            </span>
            <input type="checkbox" className="form-check-input ms-0 flex-shrink-0" checked={form.alerts[key]} onChange={(e) => change({ alerts: { ...form.alerts, [key]: e.target.checked } })} />
          </label>
        ))}

        <div className="d-flex align-items-center gap-3 mt-2">
          <button type="submit" className="btn btn-primary d-inline-flex align-items-center gap-2" style={{ background: 'var(--grad-primary)', border: 'none' }}>
            <Save size={16} /> Save settings
          </button>
          {saved && <span role="status" className="text-success small d-inline-flex align-items-center gap-1"><Check size={16} /> Saved</span>}
        </div>
      </form>
    </div>
  );
}
