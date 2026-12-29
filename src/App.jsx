import { useState, useEffect } from 'react';
import { supabase, fetchRows, isAdminSession, placeOrderRemote, signInAdmin, trackOrderRemote, sendMessageRemote, readMessageRemote } from './data/backend';
import { useCloudSync } from './utils/useCloudSync';
import { ArrowLeft } from 'lucide-react';
import Store from './store/Store';
import { createOrder, freshenSeed } from './utils/orders';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';

// Views
import DashboardView from './views/DashboardView';
import ProductsView from './views/ProductsView';
import OrdersView from './views/OrdersView';
import CustomersView from './views/CustomersView';
import InventoryView from './views/InventoryView';
import AnalyticsView from './views/AnalyticsView';
import SettingsView from './views/SettingsView';
import LoginView from './views/LoginView';
import LandingView from './views/LandingView';
import ProfileView from './views/ProfileView';
import NotificationsView from './views/NotificationsView';
import MessagesView from './views/MessagesView';
import SupportView from './views/SupportView';

// Mock Data
import { 
  initialProducts, 
  initialOrders, 
  initialCustomers
} from './data/mockData';
import { sampleOrders } from './data/sampleOrders';
import { withOrderStats } from './utils/analytics';
import { initialMessages } from './data/adminCenterData';
import { buildActivities } from './utils/buildActivities';
import { buildNotifications } from './utils/buildNotifications';

const ADMIN_ACCOUNT = {
  name: 'Radhika Kapoor',
  initials: 'RK',
  role: 'Store Owner',
  email: 'radhika@admin.com',
  password: 'admin123'
};

const PRODUCTS_STORAGE_KEY = 'CommerceHub-admin-products';
const ORDERS_STORAGE_KEY = 'CommerceHub-admin-orders';
const MESSAGES_STORAGE_KEY = 'CommerceHub-admin-messages';
const SETTINGS_STORAGE_KEY = 'CommerceHub-admin-settings';
const DEFAULT_SETTINGS = { storeName: 'CommerceHub', alerts: { Orders: true, Inventory: true, Messages: true } };
const loadSettings = () => {
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY)) };
  } catch {
    return DEFAULT_SETTINGS;
  }
};
const READ_STORAGE_KEY = 'CommerceHub-admin-read-notifications';

const loadList = (key, fallback) => {
  try {
    const parsed = JSON.parse(localStorage.getItem(key));
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

const loadStoredProducts = () => {
  try {
    const storedProducts = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (!storedProducts) {
      return initialProducts;
    }

    const parsedProducts = JSON.parse(storedProducts);
    return Array.isArray(parsedProducts) ? parsedProducts : initialProducts;
  } catch {
    return initialProducts;
  }
};

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return !supabase && localStorage.getItem('CommerceHub-admin-auth') === 'true';
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('CommerceHub-admin-theme') || 'light');
  const [showLogin, setShowLogin] = useState(false);

  // Global Mock States to enable cross-panel CRUD interactions!
  const [products, setProducts] = useState(() => (supabase ? [] : loadStoredProducts()));
  const [orders, setOrders] = useState(() => {
    if (supabase) return [];
    // Visitors with saved orders also get any sample orders they do not have yet.
    const seed = [...initialOrders, ...sampleOrders];
    const saved = loadList(ORDERS_STORAGE_KEY, seed);
    return freshenSeed([...saved, ...seed.filter(o => !saved.some(s => s.id === o.id))], seed);
  });
  const [search, setSearch] = useState({ tab: '', term: '', key: 0 });
  const [readIds, setReadIds] = useState(() => loadList(READ_STORAGE_KEY, []));
  const [messages, setMessages] = useState(() => (supabase ? [] : loadList(MESSAGES_STORAGE_KEY, initialMessages)));
  const [settings, setSettings] = useState(loadSettings);
  const [openMessageId, setOpenMessageId] = useState(null);
  const [customers] = useState(supabase ? [] : initialCustomers);

  // Sync theme changes with DOM documentElement attributes
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-bs-theme', theme);
    localStorage.setItem('CommerceHub-admin-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (!supabase) localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    if (!supabase) localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(readIds));
  }, [readIds]);

  useEffect(() => {
    if (!supabase) localStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  // A cancelled order puts its items back on the shelf.
  const restock = (items) => setProducts(prev => prev.map(p => {
    const quantity = items.filter(i => i.name === p.name).reduce((sum, i) => sum + i.quantity, 0);
    if (!quantity) return p;
    return { ...p, stock: Number(p.stock) + quantity, status: p.status === 'Out of Stock' ? 'Active' : p.status };
  }));

  const updateMessage = (id, changes) =>
    setMessages(prev => prev.map(m => m.id === id ? { ...m, ...changes(m) } : m));

  const openMessage = (id) => {
    setOpenMessageId(id);
    updateMessage(id, () => ({ unread: false }));
    setActiveTab('messages');
  };

  const sendReply = (id, text) =>
    updateMessage(id, m => ({
      status: 'Waiting',
      thread: [...m.thread, { from: 'admin', text, time: new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) }],
    }));

  const customersWithStats = withOrderStats(customers, orders);
  const searchFor = (tab) => (search.tab === tab ? search.term : '');
  // Menu navigation starts with an empty search box.
  const goTo = (tab) => {
    setSearch(prev => ({ ...prev, tab: '', term: '' }));
    setActiveTab(tab);
  };
  const handleSearch = (tab, term) => {
    setSearch(prev => ({ tab, term, key: prev.key + 1 }));
    setActiveTab(tab);
  };

  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const onHash = () => setHash(window.location.hash);
    // Picks up orders and stock changed in another tab, such as the shop.
    const onStorage = (e) => {
      if (!supabase && e.key === MESSAGES_STORAGE_KEY) setMessages(loadList(MESSAGES_STORAGE_KEY, []));
      if (!supabase && e.key === ORDERS_STORAGE_KEY) setOrders(loadList(ORDERS_STORAGE_KEY, []));
      if (!supabase && e.key === PRODUCTS_STORAGE_KEY) setProducts(loadList(PRODUCTS_STORAGE_KEY, []));
    };
    window.addEventListener('hashchange', onHash);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  useCloudSync({ isAdmin: isAuthenticated, seedProducts: initialProducts, products, setProducts, orders, setOrders, messages, setMessages });

  const inShop = hash.startsWith('#shop');
  useEffect(() => {
    if (supabase) isAdminSession().then(setIsAuthenticated).catch(() => {});
  }, []);
  useEffect(() => {
    if (supabase && inShop && !isAuthenticated) fetchRows('products').then(setProducts).catch(() => {});
  }, [inShop, isAuthenticated, hash]);

  const trackOrder = async (id, email) =>
    supabase ? trackOrderRemote(id, email) : orders.find(o => o.id === id && o.email.toLowerCase() === email);

  const sendMessage = async (form) => {
    if (supabase) return sendMessageRemote(form);
    const id = `MSG-${Date.now()}`;
    const time = new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
    setMessages(prev => [{
      id, sender: form.name.trim(), email: form.email.trim().toLowerCase(), avatar: '/favicon.svg',
      status: 'Open', unread: true, thread: [{ from: 'customer', text: form.body.trim(), time }],
    }, ...prev]);
    return id;
  };
  const readMessage = async (id, email) =>
    supabase ? readMessageRemote(id, email) : messages.find(m => m.id === id && m.email === email);

  const placeOrder = async (customer, lines) => {
    if (supabase) {
      const placed = await placeOrderRemote(customer, lines);
      setProducts(await fetchRows('products'));
      return placed;
    }
    const order = createOrder(orders, customer, lines);
    setOrders(prev => [order, ...prev]);
    setProducts(prev => prev.map(p => {
      const line = lines.find(l => l.product.id === p.id);
      if (!line) return p;
      const stock = p.stock - line.quantity;
      return { ...p, stock, status: stock === 0 ? 'Out of Stock' : p.status };
    }));
    return order;
  };

  // Recalculated from current data on every render, so it is never out of date
  const activities = buildActivities(orders);
  const notifications = buildNotifications(products, orders, readIds, messages)
    .filter(n => settings.alerts[n.type]);
  const unreadCount = notifications.filter(n => n.unread).length;
  const markAllRead = () => setReadIds(notifications.map(n => n.id));

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handleLogin = async ({ email, password }) => {
    const isAdmin =
      email.trim().toLowerCase() === ADMIN_ACCOUNT.email &&
      password === ADMIN_ACCOUNT.password;

    if (supabase) {
      if (!(await signInAdmin(email.trim(), password))) return false;
      setIsAuthenticated(true);
      setActiveTab('dashboard');
      return true;
    }

    if (!isAdmin) {
      return false;
    }

    localStorage.setItem('CommerceHub-admin-auth', 'true');
    setIsAuthenticated(true);
    setActiveTab('dashboard');
    return true;
  };

  const handleLogout = () => {
    if (supabase) {
      supabase.auth.signOut();
      setOrders([]);
    }
    localStorage.removeItem('CommerceHub-admin-auth');
    setIsAuthenticated(false);
    setShowLogin(false);
    setIsMobileOpen(false);
    setActiveTab('dashboard');
  };

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardView 
            products={products}
            orders={orders}
            customers={customersWithStats}
            activities={activities}
            setActiveTab={goTo}
            adminName={ADMIN_ACCOUNT.name}
          />
        );
      case 'products':
        return (
          <ProductsView
            key={search.key}
            initialSearch={searchFor('products')}
            products={products}
            setProducts={setProducts}
          />
        );
      case 'orders':
        return (
          <OrdersView
            key={search.key}
            initialSearch={searchFor('orders')}
            orders={orders}
            setOrders={setOrders}
            onCancel={restock}
          />
        );
      case 'customers':
        return (
          <CustomersView
            key={search.key}
            initialSearch={searchFor('customers')}
            customers={customersWithStats}
          />
        );
      case 'inventory':
        return (
          <InventoryView 
            products={products}
            setProducts={setProducts}
          />
        );
      case 'analytics':
        return (
          <AnalyticsView orders={orders} />
        );
      case 'settings':
        return <SettingsView settings={settings} onSave={setSettings} />;
      case 'profile':
        return (
          <ProfileView
            storeName={settings.storeName}
            adminName={ADMIN_ACCOUNT.name}
            adminEmail={ADMIN_ACCOUNT.email}
            adminRole={ADMIN_ACCOUNT.role}
            adminInitials={ADMIN_ACCOUNT.initials}
          />
        );
      case 'notifications':
        return <NotificationsView notifications={notifications} onMarkAllRead={markAllRead} />;
      case 'messages':
        return <MessagesView
            messages={messages}
            orders={orders}
            selectedId={openMessageId}
            onOpen={openMessage}
            onReply={sendReply}
            onResolve={(id) => updateMessage(id, () => ({ status: 'Resolved' }))}
          />;
      case 'support':
        return <SupportView />;
      default:
        return (
          <DashboardView 
            products={products}
            orders={orders}
            customers={customersWithStats}
            activities={activities}
            setActiveTab={goTo}
            adminName={ADMIN_ACCOUNT.name}
          />
        );
    }
  };

  if (hash.startsWith('#shop')) {
    return <Store path={hash.slice(1)} products={products} onTrack={trackOrder} onSend={sendMessage} onRead={readMessage} onPlaceOrder={placeOrder} />;
  }

  if (!isAuthenticated) {
    if (!showLogin) {
      return <LandingView onStart={() => setShowLogin(true)} />;
    }
    return (
      <>
      <button type="button" className="back-home" onClick={() => setShowLogin(false)}><ArrowLeft size={16} /> Back to home</button>
      <LoginView
        theme={theme}
        toggleTheme={toggleTheme}
        onLogin={handleLogin}
        adminName={ADMIN_ACCOUNT.name}
        adminInitials={ADMIN_ACCOUNT.initials}
      />
      </>
    );
  }

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={goTo}
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
        onLogout={handleLogout}
      />

      {/* Main Panel Content Area */}
      <div className={`main-content ${isCollapsed ? 'expanded' : ''}`}>
        
        {/* Top Navbar */}
        <Navbar 
          products={products}
          orders={orders}
          customers={customersWithStats}
          onSearch={handleSearch}
          messages={messages}
          onOpenMessage={openMessage}
          theme={theme}
          toggleTheme={toggleTheme}
          isMobileOpen={isMobileOpen}
          setIsMobileOpen={setIsMobileOpen}
          onLogout={handleLogout}
          notifications={notifications}
          notificationCount={unreadCount}
          adminName={ADMIN_ACCOUNT.name}
          adminInitials={ADMIN_ACCOUNT.initials}
          adminRole={ADMIN_ACCOUNT.role}
          setActiveTab={goTo}
        />

        {/* Content Body */}
        <main className="content-body">
          {renderActiveView()}
        </main>
      </div>

      {/* Backdrop for mobile drawer toggle */}
      {isMobileOpen && (
        <div 
          className="modal-backdrop fade show d-lg-none" 
          onClick={() => setIsMobileOpen(false)}
          style={{ zIndex: 998 }}
        ></div>
      )}
    </div>
  );
}
