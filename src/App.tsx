import { useEffect, useMemo, useState } from 'react';
import { ToastHost } from './components/ui';
import Overview from './pages/Overview';
import Analytics from './pages/Analytics';
import Customers from './pages/Customers';
import Settings from './pages/Settings';
import { customers } from './data/mock';

export type Route = 'overview' | 'analytics' | 'customers' | 'settings';

const NAV: { id: Route; label: string; icon: JSX.Element }[] = [
  {
    id: 'overview',
    label: 'Overview',
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7.5" height="7.5" rx="2" />
        <rect x="13.5" y="3" width="7.5" height="7.5" rx="2" />
        <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" />
        <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" />
      </svg>
    ),
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 20V9M9.5 20V4M16 20v-7M22 20H2" />
      </svg>
    ),
  },
  {
    id: 'customers',
    label: 'Customers',
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="9" cy="8" r="3.4" />
        <path d="M3 20a6 6 0 0 1 12 0" />
        <path d="M16.5 5.5a3 3 0 0 1 0 5.6M18 20a5.5 5.5 0 0 0-2-4.3" />
      </svg>
    ),
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 7 19.4a1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 2.6 14H2.5a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 7a1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 2.6V2.5a2 2 0 1 1 4 0v.1A1.7 1.7 0 0 0 17 4.6a1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21.4 10h.1a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.9 1z" />
      </svg>
    ),
  },
];

function readRoute(): Route {
  const h = window.location.hash.replace('#/', '') as Route;
  return NAV.some((n) => n.id === h) ? h : 'overview';
}

export default function App() {
  const [route, setRoute] = useState<Route>(readRoute);
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    (localStorage.getItem('lufo-theme') as 'light' | 'dark') ?? 'light',
  );
  const [navOpen, setNavOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('lufo-theme', theme);
  }, [theme]);

  useEffect(() => {
    const onHash = () => setRoute(readRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = (r: Route) => {
    setRoute(r);
    window.location.hash = `#/${r}`;
    setNavOpen(false);
  };

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return customers
      .filter((c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.id.toLowerCase().includes(q))
      .slice(0, 5);
  }, [query]);

  return (
    <ToastHost>
      <div className="shell">
        <div className={`nav-scrim ${navOpen ? 'open' : ''}`} onClick={() => setNavOpen(false)} />
        <aside className={`sidebar ${navOpen ? 'open' : ''}`}>
          <div className="brand">
            <div className="brand-mark">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
                <path d="M8 16V8l9 2.5V16" />
                <circle cx="6" cy="16" r="2" />
                <circle cx="15" cy="16" r="2" />
              </svg>
            </div>
            <div>
              <div className="brand-name">Lufo</div>
              <div className="brand-sub">Admin console</div>
            </div>
          </div>

          <div className="nav-label">WORKSPACE</div>
          <nav className="nav">
            {NAV.map((n) => (
              <button
                key={n.id}
                className={`nav-item ${route === n.id ? 'active' : ''}`}
                onClick={() => go(n.id)}
                aria-current={route === n.id ? 'page' : undefined}
              >
                {n.icon}
                {n.label}
                {n.id === 'customers' && <span className="nav-badge">96</span>}
              </button>
            ))}
          </nav>

          <div className="sidebar-foot">
            <h4>Trial ends in 6 days</h4>
            <p>Unlock cohort exports and unlimited seats on Studio.</p>
            <button className="btn primary" style={{ width: '100%' }} onClick={() => go('settings')}>
              Manage plan
            </button>
          </div>
        </aside>

        <div className="main">
          <header className="topbar">
            <button className="icon-btn menu-btn" onClick={() => setNavOpen(true)} aria-label="Open navigation">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>

            <div className="search" style={{ position: 'relative' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <circle cx="11" cy="11" r="6.5" />
                <path d="m16 16 4 4" />
              </svg>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search customers, orders, emails…"
                aria-label="Search customers"
              />
              {matches.length > 0 && (
                <div className="search-pop">
                  {matches.map((m) => (
                    <button key={m.id} onClick={() => { setQuery(''); go('customers'); }}>
                      <strong>{m.name}</strong>
                      <span>{m.email}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="topbar-actions">
              <button
                className="icon-btn"
                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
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
              </button>
              <button className="icon-btn" aria-label="Notifications">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                  <path d="M18 8a6 6 0 1 0-12 0c0 6-2 7-2 7h16s-2-1-2-7" />
                  <path d="M10.5 19a1.8 1.8 0 0 0 3 0" />
                </svg>
              </button>
              <div className="avatar" title="Noor Haddad">NH</div>
            </div>
          </header>

          <main>
            {route === 'overview' && <Overview onNavigate={go} />}
            {route === 'analytics' && <Analytics />}
            {route === 'customers' && <Customers />}
            {route === 'settings' && <Settings />}
          </main>
        </div>
      </div>
    </ToastHost>
  );
}
