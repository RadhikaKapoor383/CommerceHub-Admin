import './landing.css';

const POINTS = [
  ['Organised', 'Products, orders and customers in one place.'],
  ['Clear', 'Charts that show how the store is doing.'],
  ['Comfortable', 'Light and dark themes for long sessions.'],
];
const AREAS = [
  ['Products', 'Add, edit and remove items in your catalogue.'],
  ['Orders', 'Follow each order and update its status.'],
  ['Inventory', 'See stock levels and spot what is running low.'],
  ['Analytics', 'Review sales and customer growth charts.'],
];
const STEPS = [
  ['Sign in', 'Use your admin account.'],
  ['Add products', 'Build your catalogue with prices and stock.'],
  ['Manage orders', 'Move orders through their stages.'],
  ['Review results', 'Check the charts and plan restocking.'],
];
const SCREENS = [
  ['Dashboard', 'Sales at a glance', [40, 65, 50, 80, 70, 95]],
  ['Inventory', 'Stock by product', [90, 35, 70, 20, 60, 45]],
  ['Customers', 'Growth over time', [20, 30, 42, 55, 72, 90]],
];

const Bars = ({ values }) => (
  <div className="cl-bars" aria-hidden="true">
    {values.map((v, i) => <i key={i} style={{ height: `${v}%` }} />)}
  </div>
);

const Wave = ({ fill, bg }) => (
  <svg className="cl-wave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true" style={{ fill, background: bg }}>
    <path d="M0 30 C240 70 480 0 760 24 C1040 48 1220 56 1440 14 V60 H0Z" />
  </svg>
);

export default function LandingView({ onStart }) {
  return (
    <div className="cl">
      <header className="cl-hero">
        <nav className="cl-wrap cl-nav">
          <strong>CommerceHub</strong>
          <a href="#about">About</a>
          <a href="#manage">Features</a>
          <a href="#process">Process</a>
          <button className="cl-btn" onClick={onStart}>Admin sign in</button>
        </nav>
        <div className="cl-wrap cl-hero-grid">
          <div>
            <h1>Run your store <em>with calm.</em></h1>
            <p>An admin dashboard for your products, orders, stock and customers.</p>
            <a className="cl-btn d-inline-block text-decoration-none" href="#shop">Visit the shop</a>{' '}
            <button className="cl-btn cl-light" onClick={onStart}>Admin sign in</button>
          </div>
          <div className="cl-blob">
            <div className="cl-preview">
              <span>Weekly sales (sample)</span>
              <Bars values={[35, 55, 45, 70, 60, 85, 100]} />
            </div>
          </div>
        </div>
        <Wave fill="var(--cl-paper)" />
      </header>

      <section id="about" className="cl-wrap cl-about">
        <div>
          <h2>Built for daily work. <em>Made to stay simple.</em></h2>
          <p>A customer shop and a store admin panel, built with React and Supabase.</p>
        </div>
        <ul>
          {POINTS.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}
        </ul>
      </section>

      <Wave fill="var(--cl-sand)" />
      <section id="manage" className="cl-band cl-sand">
        <div className="cl-wrap">
          <h2>What you can manage</h2>
          <div className="cl-four">
            {AREAS.map(([t, d]) => <article key={t}><h3>{t}</h3><p>{d}</p></article>)}
          </div>
        </div>
      </section>

      <Wave fill="var(--cl-olive)" bg="var(--cl-sand)" />
      <section id="process" className="cl-band cl-olive">
        <div className="cl-wrap">
          <h2>A simple flow for your day</h2>
          <ol className="cl-four">
            {STEPS.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}
          </ol>
        </div>
      </section>

      <section className="cl-wrap cl-band">
        <h2>Inside the dashboard</h2>
        <div className="cl-cards">
          {SCREENS.map(([t, d, values]) => (
            <article key={t}>
              <Bars values={values} />
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>
      </section>

      <Wave fill="var(--cl-clay)" />
      <section className="cl-band cl-clay">
        <h2>Take a look around</h2>
        <p>Browse the shop and place a test order.</p>
        <a className="cl-btn cl-light d-inline-block text-decoration-none" href="#shop">Visit the shop</a>
      </section>

      <footer className="cl-olive cl-footer">
        <p>CommerceHub, built by Radhika Kapoor. <a href="https://github.com/RadhikaKapoor383/CommerceHub-Admin">View on GitHub</a></p>
      </footer>
    </div>
  );
}
