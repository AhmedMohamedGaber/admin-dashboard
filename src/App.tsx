import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { AppProvider, useStore } from './store';
import { roleKey } from './lib/access';
import { PageSkeleton, ToastHost } from './components/ui';
import CommandPalette from './components/CommandPalette';
import Breadcrumbs from './components/Breadcrumbs';
import AuthScreen, { type AuthMode } from './pages/auth/AuthScreen';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';
import Activity from './pages/Activity';
import NotFound from './pages/NotFound';
import { I18nProvider, num, tp, useI18n } from './i18n';
import { NotificationsPanel, ProfileMenu } from './components/panels';
import { EASE } from './components/motion';
import Overview from './pages/Overview';
import Analytics from './pages/Analytics';
import Calendar from './pages/Calendar';
import Kanban from './pages/Kanban';
import Inbox from './pages/Inbox';
import Chat from './pages/Chat';
import Files from './pages/Files';
import Billing from './pages/Billing';
import Reports from './pages/Reports';
import Roles from './pages/Roles';
import Pricing from './pages/Pricing';
import Customers from './pages/Customers';
import CustomerDetail from './pages/CustomerDetail';
import OrderDetail from './pages/OrderDetail';
import RouteGuard from './components/RouteGuard';
import { canOpen, visibleNav } from './lib/access';
import Invoices from './pages/Invoices';
import Products from './pages/Products';
import Team from './pages/Team';
import UiKit from './pages/UiKit';
import { ServerError, Maintenance, ComingSoon } from './pages/SystemPages';
import mark from './assets/gaberx-mark.svg';
import Orders from './pages/Orders';
import Settings from './pages/Settings';
import { customers } from './data/mock';

export type Route =
  | 'overview'
  | 'analytics'
  | 'calendar'
  | 'kanban'
  | 'inbox'
  | 'chat'
  | 'files'
  | 'billing'
  | 'reports'
  | 'roles'
  | 'pricing'
  | 'customers'
  | 'customer'
  | 'orders'
  | 'invoices'
  | 'products'
  | 'team'
  | 'uikit'
  | 'error'
  | 'maintenance'
  | 'coming-soon'
  | 'order'
  | 'settings'
  | 'notifications'
  | 'activity'
  | 'profile'
  | 'notfound';

const SECONDARY: { id: Route; label: string }[] = [
  { id: 'notifications', label: 'Notifications' },
  { id: 'activity', label: 'Activity' },
  { id: 'profile', label: 'Profile' },
  { id: 'uikit', label: 'UI kit' },
];

const SYSTEM_ROUTES: Route[] = ['error', 'maintenance', 'coming-soon'];
const SYSTEM_LABELS: Partial<Record<Route, string>> = { error: '500 error', maintenance: 'Maintenance', 'coming-soon': 'Coming soon' };

const AUTH_MODES: AuthMode[] = ['signin', 'signup', 'forgot', 'reset', 'verify'];

const ICONS: Record<string, JSX.Element> = {
  notifications: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 12h-6l-2 3h-4l-2-3H2" />
      <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </svg>
  ),
  calendar: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="16" rx="2.5" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  ),
  kanban: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="5" height="16" rx="1.6" />
      <rect x="10" y="4" width="5" height="11" rx="1.6" />
      <rect x="17" y="4" width="4" height="7" rx="1.6" />
    </svg>
  ),
  more: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="5" cy="12" r="1.4" />
      <circle cx="12" cy="12" r="1.4" />
      <circle cx="19" cy="12" r="1.4" />
    </svg>
  ),
  pricing: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.6 13.4 12 22l-9-9 8.6-8.6L21 3z" />
      <circle cx="16.5" cy="7.5" r="1.2" />
    </svg>
  ),
  roles: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z" />
      <path d="M9.5 12l1.8 1.8 3.4-3.6" />
    </svg>
  ),
  reports: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3v18h18" />
      <path d="M7 15l4-5 3 3 5-7" />
    </svg>
  ),
  billing: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M2 10h20" />
    </svg>
  ),
  files: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    </svg>
  ),
  chat: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  ),
  inbox: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 12h-6l-2 3h-4l-2-3H2" />
      <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </svg>
  ),
  activity: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
      <path d="M3 12h4l2.5 6 4-13 2.5 7h5" />
    </svg>
  ),
  invoices: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 3.5h9l4 4V20a.5.5 0 0 1-.5.5h-12A.5.5 0 0 1 6 20z" />
      <path d="M14.5 3.5V8H19M9 12h6M9 15.5h6" />
    </svg>
  ),
  products: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8.5 12 4l9 4.5v7L12 20l-9-4.5z" />
      <path d="M3 8.5 12 13l9-4.5M12 13v7" />
    </svg>
  ),
  team: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 19a6 6 0 0 1 12 0" />
      <path d="M16 5.5a3 3 0 0 1 0 5.6M17.5 19a5.5 5.5 0 0 0-2-4.3" />
    </svg>
  ),
  uikit: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
      <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
    </svg>
  ),
  profile: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
      <circle cx="12" cy="8" r="3.4" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </svg>
  ),
  notfound: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5h.01M14.5 9.5h.01M9 15s1.2-1.5 3-1.5 3 1.5 3 1.5" />
    </svg>
  ),
  overview: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7.5" height="7.5" rx="2" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="2" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" />
    </svg>
  ),
  analytics: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 20V9M9.5 20V4M16 20v-7M22 20H2" />
    </svg>
  ),
  customers: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="8" r="3.4" />
      <path d="M3 20a6 6 0 0 1 12 0" />
      <path d="M16.5 5.5a3 3 0 0 1 0 5.6M18 20a5.5 5.5 0 0 0-2-4.3" />
    </svg>
  ),
  orders: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" />
      <path d="M9 8h6M9 12h6" />
    </svg>
  ),
  settings: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 7 19.4a1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 2.6 14H2.5a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 7a1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 2.6V2.5a2 2 0 1 1 4 0v.1A1.7 1.7 0 0 0 17 4.6a1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21.4 10h.1a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.9 1z" />
    </svg>
  ),
};

const NAV: { id: Route; label: string; short?: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'kanban', label: 'Board' },
  { id: 'inbox', label: 'Inbox' },
  { id: 'chat', label: 'Chat' },
  { id: 'files', label: 'Files' },
  { id: 'billing', label: 'Billing' },
  { id: 'reports', label: 'Reports' },
  { id: 'roles', label: 'Permissions', short: 'Permissions' },
  { id: 'pricing', label: 'Pricing and plans', short: 'Pricing' },
  { id: 'customers', label: 'Customers' },
  { id: 'orders', label: 'Orders' },
  { id: 'invoices', label: 'Invoices' },
  { id: 'products', label: 'Products' },
  { id: 'team', label: 'Users and roles', short: 'Users' },
  { id: 'settings', label: 'Settings' },
];

/* Five phone slots. Everything else lives in the sidebar drawer, which is the
 * same navigation the desktop uses, so a new page appears there by itself.
 * A detail route keeps its parent tab lit rather than lighting More. */
const PHONE_SLOTS: { id: string; label: string; route: Route; matches: Route[] }[] = [
  { id: 'overview', label: 'Overview', route: 'overview', matches: ['overview'] },
  { id: 'orders', label: 'Orders', route: 'orders', matches: ['orders', 'order'] },
  { id: 'customers', label: 'Customers', route: 'customers', matches: ['customers', 'customer'] },
  { id: 'reports', label: 'Reports', route: 'reports', matches: ['reports'] },
  {
    id: 'more',
    label: 'More',
    route: 'overview',
    matches: [
      'analytics',
      'calendar',
      'kanban',
      'inbox',
      'chat',
      'files',
      'billing',
      'roles',
      'pricing',
      'invoices',
      'products',
      'team',
      'settings',
      'notifications',
      'activity',
      'profile',
      'uikit',
      'error',
      'maintenance',
      'coming-soon',
      'notfound',
    ],
  },
];

function parseHash(): { route: Route; param: string | null } {
  const h = window.location.hash.replace('#/', '');
  const [head, ...rest] = h.split('/');
  const param = rest.join('/') || null;
  if (head === 'customer' && param) return { route: 'customer', param };
  if (head === 'order' && param) return { route: 'order', param };
  if (head === 'settings') return { route: 'settings', param: param ?? 'account' };
  /* The auth screens live on their own hashes and are rendered instead of the shell,
   * so a sign-in that happens while one of them is in the address bar belongs on the
   * first real page, not on the 404. */
  if ((AUTH_MODES as string[]).includes(head)) return { route: 'overview', param: null };
  const known = [...NAV.map((n) => n.id), ...SECONDARY.map((n) => n.id), ...SYSTEM_ROUTES].some((id) => id === head);
  return { route: known ? (head as Route) : head ? 'notfound' : 'overview', param: null };
}

function readAuthMode(): AuthMode {
  const h = window.location.hash.replace('#/', '');
  return (AUTH_MODES as string[]).includes(h) ? (h as AuthMode) : 'signin';
}

function Shell() {
  const { status, session, unread, role, roles, setRole } = useStore();
  const { t, lang, setLang } = useI18n();
  const [{ route, param }, setLoc] = useState(parseHash);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (localStorage.getItem('gaberx-theme') as 'light' | 'dark') ?? 'light');
  const [collapsed, setCollapsed] = useState<boolean>(() => localStorage.getItem('gaberx-sidebar') === 'collapsed');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [wipe, setWipe] = useState<'out' | 'in' | null>(null);
  const [pendingTheme, setPendingTheme] = useState<'light' | 'dark' | null>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('gaberx-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('gaberx-sidebar', collapsed ? 'collapsed' : 'expanded');
  }, [collapsed]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const onHash = () => setLoc(parseHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    setNavOpen(false);
    setSearchOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
    window.scrollTo({ top: 0 });
  }, [route, param]);

  const toggleTheme = () => {
    if (wipe) return;
    setPendingTheme(theme === 'light' ? 'dark' : 'light');
    setWipe('out');
  };

  const go = (r: Route) => {
    setLoc({ route: r, param: null });
    window.location.hash = `#/${r}`;
  };

  const open = (path: string) => {
    window.location.hash = `#/${path}`;
  };

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return customers
      .filter((c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.id.toLowerCase().includes(q))
      .slice(0, 5);
  }, [query]);

  if (status === 'loading') return <PageSkeleton />;
  if (!session) {
    return (
      <AuthScreen initialMode={readAuthMode()} />
    );
  }

  const initials = session.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <motion.div
      className={`shell ${collapsed ? 'collapsed' : ''}`}
      initial={{ opacity: 0, scale: 0.975 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.85, ease: EASE }}
    >
      <div className={`nav-scrim ${navOpen ? 'open' : ''}`} onClick={() => setNavOpen(false)} />
      <aside className={`sidebar ${navOpen ? 'open' : ''}`}>
        <div className="brand">
          <img className="brand-mark brand-mark-img" src={mark} alt={t('GaberX')} width={38} height={38} />
          <div className="brand-text">
            <div className="brand-name">{t('GaberX')}</div>
            <div className="brand-sub">{t('Admin console')}</div>
          </div>
          <button
            className="collapse-btn"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? t('Expand sidebar') : t('Collapse sidebar')}
            title={collapsed ? t('Expand sidebar') : t('Collapse sidebar')}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              {collapsed ? <path d="M9 6l6 6-6 6" /> : <path d="M15 6l-6 6 6 6" />}
            </svg>
          </button>
        </div>

        <button className="sidebar-close" onClick={() => setNavOpen(false)} aria-label={t('Close navigation')}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>

        <div className="nav-label">{t('Workspace')}</div>
        <nav className="nav">
          {visibleNav(roles, role, NAV).map((n) => (
            <button
              key={n.id}
              className={`nav-item ${route === n.id ? 'active' : ''}`}
              onClick={() => go(n.id)}
              title={collapsed ? t(n.label) : undefined}
              aria-current={route === n.id ? 'page' : undefined}
            >
              {route === n.id && (
                <motion.span className="nav-pill" layoutId="nav-pill" transition={{ type: 'spring', stiffness: 420, damping: 38 }} />
              )}
              <span className="nav-icon">{ICONS[n.id]}</span>
              <span className="nav-text">{t(n.label)}</span>
              {n.id === 'customers' && <span className="nav-badge">96</span>}
            </button>
          ))}
        </nav>

        <div className="nav-label">{t('Account')}</div>
        <nav className="nav">
          {SECONDARY.map((n) => (
            <button
              key={n.id}
              className={`nav-item ${route === n.id ? 'active' : ''}`}
              onClick={() => go(n.id)}
              title={collapsed ? t(n.label) : undefined}
              aria-current={route === n.id ? 'page' : undefined}
            >
              {route === n.id && (
                <motion.span className="nav-pill" layoutId="nav-pill-2" transition={{ type: 'spring', stiffness: 420, damping: 38 }} />
              )}
              <span className="nav-icon">{ICONS[n.id]}</span>
              <span className="nav-text">{t(n.label)}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-foot">
          <h4>{t('Support the developer')}</h4>
          <p>{t('A star helps other people find this work.')}</p>
          <p className="sidebar-name">{t('Ahmed Mohamed')}</p>
          <a
            className="btn primary"
            style={{ width: '100%' }}
            href="https://github.com/AhmedMohamedGaber/admin-dashboard"
            target="_blank"
            rel="noreferrer"
          >{t('Star the repo')}</a>
          <a className="sidebar-link" href="https://gaberx.netlify.app/" target="_blank" rel="noreferrer">{t('Portfolio')}<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 17 17 7M9 7h8v8" />
            </svg>
          </a>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setNavOpen(true)} aria-label={t('Open navigation')}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>

          <button className="icon-btn search-toggle" onClick={() => setSearchOpen((v) => !v)} aria-label={t('Search')}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <circle cx="11" cy="11" r="6.5" />
              <path d="m16 16 4 4" />
            </svg>
          </button>

          <div className={`search ${searchOpen ? 'mobile-open' : ''}`}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <circle cx="11" cy="11" r="6.5" />
              <path d="m16 16 4 4" />
            </svg>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('Search customers, orders, emails…')}
              aria-label={t('Search customers')}
            />
            <button className="search-kbd" onClick={() => setPaletteOpen(true)} aria-label={t('Open the command palette')}>
              <kbd>⌘</kbd>
              <kbd>K</kbd>
            </button>
            {matches.length > 0 && (
              <div className="search-pop">
                {matches.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => {
                      setQuery('');
                      go('customers');
                    }}
                  >
                    <strong>{m.name}</strong>
                    <span>{m.email}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="topbar-actions">
            <label
              className="role-switch"
              title={t('This demo signs you in as one role at a time. Switch it to see what that role can reach.')}
            >
              <span className="role-switch-dot" aria-hidden="true" />
              <span className="role-switch-label">{t('Signed in as')}</span>
              <span className="role-switch-field">
                <select value={role} onChange={(e) => setRole(e.target.value)} aria-label={t('Signed in as')}>
                  {roles.map((r) => (
                    <option key={r.id} value={r.name}>
                      {t(roleKey(r.name))}
                    </option>
                  ))}
                </select>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </span>
            </label>

            <button
              className="icon-btn lang-switch"
              onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
              aria-label={t('Switch language')}
              title={t('Switch language')}
            >
              <span className="lang-switch-text">{lang === 'ar' ? 'EN' : 'ع'}</span>
            </button>

            <motion.button
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? t('Switch to dark mode') : t('Switch to light mode')}
              whileTap={{ scale: 0.9, rotate: -18 }}
              transition={{ type: 'spring', stiffness: 420, damping: 20 }}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  initial={{ opacity: 0, rotate: -40, scale: 0.7 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 40, scale: 0.7 }}
                  transition={{ duration: 0.22 }}
                  style={{ display: 'inline-flex' }}
                >
                  {theme === 'light' ? (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                      <path d="M20 14.5A8 8 0 0 1 9.5 4 8.2 8.2 0 1 0 20 14.5z" />
                    </svg>
                  ) : (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                      <circle cx="12" cy="12" r="4" />
                      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
                    </svg>
                  )}
                </motion.span>
              </AnimatePresence>
            </motion.button>

            <div className="pop-anchor">
              <button
                className="icon-btn"
                aria-label={unread ? tp('Notifications, {n} unread', { n: num(unread) }) : t('Notifications')}
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 12h-6l-2 3h-4l-2-3H2" />
                  <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
                </svg>
                <AnimatePresence>
                  {unread > 0 && (
                    <motion.span
                      className="badge"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      transition={{ type: 'spring', stiffness: 520, damping: 18 }}
                    >
                      {unread}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
              <NotificationsPanel open={notifOpen} onClose={() => setNotifOpen(false)} />
            </div>

            <div className="pop-anchor">
              <button
                className="avatar"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                aria-label={t('Open profile menu')}
              >
                {initials}
              </button>
              <ProfileMenu
                open={profileOpen}
                onClose={() => setProfileOpen(false)}
              />
            </div>
          </div>
        </header>

        <main>
          <Breadcrumbs
            trail={
              route === 'customer'
                ? [
                    { label: t('Home'), route: 'overview' as Route },
                    { label: t('Customers'), route: 'customers' as Route },
                    { label: param ?? '' },
                  ]
                : route === 'order'
                  ? [
                      { label: t('Home'), route: 'overview' as Route },
                      { label: t('Orders'), route: 'orders' as Route },
                      { label: param ?? '' },
                    ]
                  : route === 'settings'
                    ? [
                        { label: t('Home'), route: 'overview' as Route },
                        { label: t('Settings'), route: 'settings' as Route },
                        { label: t((param ?? 'account').replace(/^./, (c) => c.toUpperCase())) },
                      ]
                  : [
                      { label: t('Home'), route: 'overview' as Route },
                      { label: route === 'notfound' ? '404' : t([...NAV, ...SECONDARY].find((n) => n.id === route)?.label ?? SYSTEM_LABELS[route] ?? route) },
                    ]
            }
            onNavigate={go}
          />
          <AnimatePresence mode="wait">
            <motion.div
              key={route + (param ?? '')}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.26, ease: EASE }}
            >
              <RouteGuard route={route} onNavigate={go}>
                {route === 'overview' && <Overview onNavigate={go} />}
                {route === 'analytics' && <Analytics />}
                {route === 'customers' && <Customers onOpenCustomer={open} />}
                {route === 'orders' && <Orders onOpenOrder={open} />}
                {route === 'invoices' && <Invoices onOpenOrder={open} />}
                {route === 'products' && <Products />}
                {route === 'team' && <Team />}
                {route === 'uikit' && <UiKit />}
                {route === 'error' && <ServerError />}
                {route === 'maintenance' && <Maintenance />}
                {route === 'coming-soon' && <ComingSoon />}
                {route === 'customer' && <CustomerDetail id={param ?? ''} onOpenOrder={open} />}
                {route === 'order' && <OrderDetail id={param ?? ''} />}
                {route === 'calendar' && <Calendar onNavigate={go} />}
                {route === 'kanban' && <Kanban />}
                {route === 'inbox' && <Inbox />}
                {route === 'chat' && <Chat />}
                {route === 'files' && <Files />}
                {route === 'billing' && <Billing />}
                {route === 'reports' && <Reports />}
                {route === 'roles' && <Roles />}
                {route === 'pricing' && <Pricing />}
                {route === 'settings' && <Settings section={param ?? 'account'} />}
                {route === 'notifications' && <Notifications />}
                {route === 'activity' && <Activity />}
                {route === 'profile' && <Profile />}
                {route === 'notfound' && <NotFound onNavigate={go} />}
              </RouteGuard>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <nav className={`bottom-nav ${navOpen ? 'is-open' : ''}`} aria-label={t('Primary')}>
        {PHONE_SLOTS.filter((slot) => slot.id === 'more' || canOpen(roles, role, slot.route)).map((slot) => {
          const active = slot.matches.includes(route);
          return (
            <button
              key={slot.id}
              className={`bottom-item ${active ? 'active' : ''}`}
              onClick={() => (slot.id === 'more' ? setNavOpen(true) : go(slot.route))}
              aria-current={active ? 'page' : undefined}
              aria-expanded={slot.id === 'more' ? navOpen : undefined}
              aria-label={slot.id === 'more' ? t('More pages') : undefined}
            >
              <span className="bottom-icon">{ICONS[slot.id]}</span>
              <span className="bottom-label">{t(slot.label)}</span>
            </button>
          );
        })}
      </nav>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={go}
        onToggleTheme={toggleTheme}
      />

      <AnimatePresence>
        {wipe && (
          <motion.div
            className="theme-wipe"
            style={{ background: pendingTheme === 'dark' ? '#17120f' : '#f7e8d7' }}
            initial={{ clipPath: 'circle(0% at 92% 4%)', opacity: 1 }}
            animate={
              wipe === 'out'
                ? { clipPath: 'circle(150% at 92% 4%)', opacity: 1 }
                : { clipPath: 'circle(150% at 92% 4%)', opacity: 0 }
            }
            transition={wipe === 'out' ? { duration: 0.6, ease: [0.4, 0, 0.2, 1] } : { duration: 0.42, ease: 'easeOut' }}
            onAnimationComplete={() => {
              if (wipe === 'out') {
                setTheme(pendingTheme ?? 'light');
                setWipe('in');
              } else {
                setWipe(null);
                setPendingTheme(null);
              }
            }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function App() {
  return (
    <I18nProvider>
    <AppProvider>
      <ToastHost>
        <Shell />
      </ToastHost>
    </AppProvider>
    </I18nProvider>
  );
}
