import { useState, useEffect } from 'react';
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
  initialCustomers, 
  analyticsTimeline,
  productPerformance,
  customerGrowth
} from './data/mockData';
import { initialMessages } from './data/adminCenterData';
import { buildActivities } from './data/buildActivities';
import { buildNotifications } from './data/buildNotifications';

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
    return localStorage.getItem('CommerceHub-admin-auth') === 'true';
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('CommerceHub-admin-theme') || 'light');
  const [showLogin, setShowLogin] = useState(false);

  // Global Mock States to enable cross-panel CRUD interactions!
  const [products, setProducts] = useState(loadStoredProducts);
  const [orders, setOrders] = useState(() => loadList(ORDERS_STORAGE_KEY, initialOrders));
  const [readIds, setReadIds] = useState(() => loadList(READ_STORAGE_KEY, []));
  const [messages, setMessages] = useState(() => loadList(MESSAGES_STORAGE_KEY, initialMessages));
  const [openMessageId, setOpenMessageId] = useState(null);
  const [customers] = useState(initialCustomers);

  // Sync theme changes with DOM documentElement attributes
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-bs-theme', theme);
    localStorage.setItem('CommerceHub-admin-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(readIds));
  }, [readIds]);

  useEffect(() => {
    localStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(messages));
  }, [messages]);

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

  // Recalculated from current data on every render, so it is never out of date
  const activities = buildActivities(orders);
  const notifications = buildNotifications(products, orders, readIds);
  const unreadCount = notifications.filter(n => n.unread).length;
  const markAllRead = () => setReadIds(notifications.map(n => n.id));

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handleLogin = ({ email, password }) => {
    const isAdmin =
      email.trim().toLowerCase() === ADMIN_ACCOUNT.email &&
      password === ADMIN_ACCOUNT.password;

    if (!isAdmin) {
      return false;
    }

    localStorage.setItem('CommerceHub-admin-auth', 'true');
    setIsAuthenticated(true);
    setActiveTab('dashboard');
    return true;
  };

  const handleLogout = () => {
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
            customers={customers}
            activities={activities}
            analyticsData={analyticsTimeline}
            setActiveTab={setActiveTab}
            adminName={ADMIN_ACCOUNT.name}
          />
        );
      case 'products':
        return (
          <ProductsView 
            products={products}
            setProducts={setProducts}
          />
        );
      case 'orders':
        return (
          <OrdersView 
            orders={orders}
            setOrders={setOrders}
          />
        );
      case 'customers':
        return (
          <CustomersView 
            customers={customers}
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
          <AnalyticsView 
            analyticsData={analyticsTimeline}
            productPerformance={productPerformance}
            customerGrowth={customerGrowth}
          />
        );
      case 'settings':
        return <SettingsView adminName={ADMIN_ACCOUNT.name} adminEmail={ADMIN_ACCOUNT.email} adminRole={ADMIN_ACCOUNT.role} />;
      case 'profile':
        return (
          <ProfileView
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
            customers={customers}
            activities={activities}
            analyticsData={analyticsTimeline}
            setActiveTab={setActiveTab}
            adminName={ADMIN_ACCOUNT.name}
          />
        );
    }
  };

  if (!isAuthenticated) {
    if (!showLogin) {
      return <LandingView onStart={() => setShowLogin(true)} />;
    }
    return (
      <>
      <button type="button" className="btn btn-link cl-back" onClick={() => setShowLogin(false)}>Back to home</button>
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
        setActiveTab={setActiveTab}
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
          setActiveTab={setActiveTab}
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
