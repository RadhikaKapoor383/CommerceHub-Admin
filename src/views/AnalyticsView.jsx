import { useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ordersInRange, paidOrders, productSales, revenueOf, timeline } from '../utils/analytics';

const RANGES = [7, 30, 90];
const money = (value) => `$${value.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
const tooltipStyle = { background: 'var(--bg-sidebar)', border: '1px solid var(--border-color)', borderRadius: 12 };

function ChartCard({ title, note, children }) {
  return (
    <div className="glass-card p-4 h-100">
      <h5 className="fw-bold mb-1">{title}</h5>
      <span className="text-secondary-color d-block mb-3 small">{note}</span>
      <div style={{ width: '100%', height: 260 }}>
        <ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer>
      </div>
    </div>
  );
}

export default function AnalyticsView({ orders }) {
  const [days, setDays] = useState(30);
  const { list, rangeLabel } = ordersInRange(orders, days);
  const points = timeline(orders, days);
  const revenue = revenueOf(list);
  const paid = paidOrders(list).length;
  const note = days > 30 ? 'Per week' : 'Per day';
  const top = productSales(list).slice(0, 5).map((p) => ({ ...p, short: p.name.split(' ').slice(0, 2).join(' ') }));

  const stats = [
    ['Revenue', money(revenue)],
    ['Orders', list.length],
    ['Average order', money(paid ? revenue / paid : 0)],
    ['Cancelled', list.length - paid],
  ];

  return (
    <div className="fade-in-up">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Analytics Reports</h2>
          <p className="text-secondary-color mb-0 small">{rangeLabel}, ending on the latest order.</p>
        </div>
        <div className="btn-group" role="group" aria-label="Date range">
          {RANGES.map((range) => (
            <button key={range} type="button" className={`btn btn-sm ${days === range ? 'btn-secondary' : 'btn-outline-secondary'}`} aria-pressed={days === range} onClick={() => setDays(range)}>
              {range} days
            </button>
          ))}
        </div>
      </div>

      <div className="row g-4 mb-4">
        {stats.map(([title, value]) => (
          <div key={title} className="col-6 col-xl-3">
            <div className="glass-card p-3 h-100">
              <span className="text-secondary-color d-block small mb-1">{title}</span>
              <h4 className="fw-bold mb-0 font-monospace">{value}</h4>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4 mb-4">
        <div className="col-12 col-lg-6">
          <ChartCard title="Revenue" note={note}>
            <AreaChart data={points}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="label" stroke="var(--text-muted)" fontSize={11} />
              <YAxis stroke="var(--text-muted)" fontSize={11} tickFormatter={(v) => `$${v}`} />
              <Tooltip formatter={money} contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="revenue" name="Revenue" stroke="var(--accent-primary)" fill="var(--accent-primary)" fillOpacity={0.2} />
            </AreaChart>
          </ChartCard>
        </div>
        <div className="col-12 col-lg-6">
          <ChartCard title="Orders" note={note}>
            <BarChart data={points}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="label" stroke="var(--text-muted)" fontSize={11} />
              <YAxis stroke="var(--text-muted)" fontSize={11} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="orders" name="Orders" fill="var(--accent-secondary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartCard>
        </div>
        <div className="col-12">
          <ChartCard title="Top products" note="Revenue in this range">
            <BarChart data={top} layout="vertical" margin={{ left: 30 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis type="number" stroke="var(--text-muted)" fontSize={11} tickFormatter={(v) => `$${v}`} />
              <YAxis type="category" dataKey="short" stroke="var(--text-muted)" fontSize={11} width={100} />
              <Tooltip formatter={money} contentStyle={tooltipStyle} />
              <Bar dataKey="sales" name="Revenue" fill="var(--accent-primary)" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ChartCard>
        </div>
      </div>
    </div>
  );
}
