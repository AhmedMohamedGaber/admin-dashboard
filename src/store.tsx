import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

/* ------------------------------------------------------------------ types */

export type OrderStatus = 'paid' | 'pending' | 'refunded';

export type Order = {
  id: string;
  customer: string;
  email: string;
  plan: 'Starter' | 'Growth' | 'Business';
  amount: number;
  status: OrderStatus;
  date: string;
};

export type Notif = {
  id: string;
  title: string;
  body: string;
  /** ISO timestamp; the UI renders it as a relative time that keeps ticking. */
  at: string;
  read: boolean;
};

export type Session = { name: string; email: string };

export type BoardCard = {
  id: string;
  title: string;
  tag: 'design' | 'build' | 'copy' | 'research' | 'bug';
  assignee: string;
  due?: string;
};

export type BoardColumn = { id: string; title: string; cards: BoardCard[] };

const seedBoard: BoardColumn[] = [
  {
    id: 'backlog',
    title: 'Backlog',
    cards: [
      { id: 'K-101', title: 'Split settings into four sub-pages', tag: 'build', assignee: 'Noor Haddad', due: '2026-12-22' },
      { id: 'K-102', title: 'Draft the billing empty state', tag: 'copy', assignee: 'Lena Bauer' },
      { id: 'K-103', title: 'Interview five churned accounts', tag: 'research', assignee: 'Milo Rossi', due: '2026-12-28' },
    ],
  },
  {
    id: 'design',
    title: 'Design',
    cards: [
      { id: 'K-201', title: 'Calendar week view, compact density', tag: 'design', assignee: 'Yara Ali' },
      { id: 'K-202', title: 'Kanban card anatomy', tag: 'design', assignee: 'Yara Ali', due: '2026-12-19' },
    ],
  },
  {
    id: 'build',
    title: 'In build',
    cards: [
      { id: 'K-301', title: 'Drag and drop persistence', tag: 'build', assignee: 'Noor Haddad', due: '2026-12-18' },
      { id: 'K-302', title: 'Invoice print layout', tag: 'build', assignee: 'Owen Blake' },
      { id: 'K-303', title: 'Fix avatar stack overflow', tag: 'bug', assignee: 'Marta Silva' },
    ],
  },
  {
    id: 'review',
    title: 'In review',
    cards: [
      { id: 'K-401', title: 'Tailwind token mapping', tag: 'build', assignee: 'Deniz Aydin', due: '2026-12-17' },
      { id: 'K-402', title: 'README routes table', tag: 'copy', assignee: 'Clara Moreau' },
    ],
  },
  {
    id: 'shipped',
    title: 'Shipped',
    cards: [
      { id: 'K-501', title: 'Inbox tray for notifications', tag: 'design', assignee: 'Yara Ali' },
      { id: 'K-502', title: 'Sign-in mark and favicon', tag: 'design', assignee: 'Noor Haddad' },
    ],
  },
];

export type Store = {
  status: 'loading' | 'ready' | 'error';
  retry: () => void;

  orders: Order[];
  addOrder: (o: Omit<Order, 'id'>) => void;
  updateOrder: (id: string, patch: Partial<Omit<Order, 'id'>>) => void;
  deleteOrder: (id: string) => void;

  notifs: Notif[];
  unread: number;
  markRead: (id: string) => void;
  markAllRead: () => void;

  board: BoardColumn[];
  moveCard: (cardId: string, toColumn: string, index: number) => void;
  addCard: (column: string, title: string) => void;

  session: Session | null;
  signIn: (email: string, password: string) => string | null;
  signOut: () => void;
};

/* ------------------------------------------------------------------ seed */

const seedOrders: Order[] = [
  { id: 'ORD-2041', customer: 'Clara Moreau', email: 'clara.moreau@gmail.com', plan: 'Growth', amount: 24, status: 'paid', date: '2026-12-11' },
  { id: 'ORD-2040', customer: 'Yusuf Karim', email: 'yusuf.karim@outlook.com', plan: 'Starter', amount: 9, status: 'paid', date: '2026-12-11' },
  { id: 'ORD-2039', customer: 'Marta Silva', email: 'marta.silva@proton.me', plan: 'Business', amount: 79, status: 'pending', date: '2026-12-10' },
  { id: 'ORD-2038', customer: 'Deniz Aydin', email: 'deniz.aydin@gmail.com', plan: 'Growth', amount: 24, status: 'paid', date: '2026-12-10' },
  { id: 'ORD-2037', customer: 'Owen Blake', email: 'owen.blake@hey.com', plan: 'Starter', amount: 9, status: 'refunded', date: '2026-12-09' },
  { id: 'ORD-2036', customer: 'Amara Nwosu', email: 'amara.nwosu@gmail.com', plan: 'Growth', amount: 24, status: 'paid', date: '2026-12-09' },
  { id: 'ORD-2035', customer: 'Lars Berg', email: 'lars.berg@icloud.com', plan: 'Business', amount: 79, status: 'paid', date: '2026-12-08' },
  { id: 'ORD-2034', customer: 'Sofia Rossi', email: 'sofia.rossi@gmail.com', plan: 'Starter', amount: 9, status: 'pending', date: '2026-12-08' },
  { id: 'ORD-2033', customer: 'Hana Sato', email: 'hana.sato@outlook.jp', plan: 'Growth', amount: 24, status: 'paid', date: '2026-12-07' },
  { id: 'ORD-2032', customer: 'Tomas Vega', email: 'tomas.vega@gmail.com', plan: 'Starter', amount: 9, status: 'paid', date: '2026-12-06' },
  { id: 'ORD-2031', customer: 'Ines Costa', email: 'ines.costa@proton.me', plan: 'Growth', amount: 24, status: 'refunded', date: '2026-12-05' },
  { id: 'ORD-2030', customer: 'Ravi Menon', email: 'ravi.menon@gmail.com', plan: 'Business', amount: 79, status: 'paid', date: '2026-12-04' },
];

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();

const seedNotifs: Notif[] = [
  { id: 'n1', title: 'Payout completed', body: '$4,180 landed in the GaberX account.', at: ago(12), read: false },
  { id: 'n2', title: 'New Label signup', body: 'Ravi Menon upgraded to Label.', at: ago(64), read: false },
  { id: 'n3', title: 'Card expiring', body: 'Clara Moreau’s card ends in 4 days.', at: ago(190), read: false },
  { id: 'n4', title: 'Cohort export ready', body: 'November retention cohort is downloadable.', at: ago(1500), read: true },
  { id: 'n5', title: 'Two failed payments', body: 'Retry queue has 2 accounts waiting.', at: ago(2900), read: true },
];

const KEY = { orders: 'gaberx-orders-v1', notifs: 'gaberx-notifs-v1', session: 'gaberx-session-v1', board: 'gaberx-board-v1' };

function read<T>(key: string, fallback: T): T {
  const raw = localStorage.getItem(key);
  if (!raw) return fallback;
  const parsed = JSON.parse(raw) as T; // throws on corrupt payload -> error state
  if (parsed === null || parsed === undefined) return fallback;
  return parsed;
}

function nameFromEmail(email: string): string {
  if (email.toLowerCase() === 'noor@gaberx.app') return 'Noor Haddad';
  const local = email.split('@')[0].replace(/[._-]+/g, ' ').trim();
  return local
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(' ') || 'GaberX admin';
}

/* ------------------------------------------------------------------ context */

const Ctx = createContext<Store | null>(null);

export function useStore(): Store {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useStore must be used inside AppProvider');
  return ctx;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [orders, setOrders] = useState<Order[]>(seedOrders);
  const [notifs, setNotifs] = useState<Notif[]>(seedNotifs);
  const [session, setSession] = useState<Session | null>(null);
  const [board, setBoard] = useState<BoardColumn[]>(seedBoard);
  const [attempt, setAttempt] = useState(0);

  // Simulated first load so skeletons and the error path are real, not decorative.
  useEffect(() => {
    setStatus('loading');
    const t = setTimeout(() => {
      try {
        setOrders(read(KEY.orders, seedOrders));
        setBoard(read(KEY.board, seedBoard));
        setNotifs(read(KEY.notifs, seedNotifs));
        setSession(read<Session | null>(KEY.session, null));
        setStatus('ready');
      } catch {
        setStatus('error');
      }
    }, 420);
    return () => clearTimeout(t);
  }, [attempt]);

  useEffect(() => {
    if (status === 'ready') localStorage.setItem(KEY.orders, JSON.stringify(orders));
  }, [orders, status]);

  useEffect(() => {
    if (status === 'ready') localStorage.setItem(KEY.notifs, JSON.stringify(notifs));
  }, [notifs, status]);

  useEffect(() => {
    if (status === 'ready') localStorage.setItem(KEY.board, JSON.stringify(board));
  }, [board, status]);

  useEffect(() => {
    if (status !== 'ready') return;
    if (session) localStorage.setItem(KEY.session, JSON.stringify(session));
    else localStorage.removeItem(KEY.session);
  }, [session, status]);

  const retry = useCallback(() => {
    localStorage.removeItem(KEY.orders);
    localStorage.removeItem(KEY.notifs);
    setAttempt((a) => a + 1);
  }, []);

  const addOrder = useCallback((o: Omit<Order, 'id'>) => {
    setOrders((list) => {
      const nextNum = 2042 + list.filter((x) => x.id.startsWith('ORD-2')).length;
      return [{ ...o, id: `ORD-${nextNum}` }, ...list];
    });
  }, []);

  const updateOrder = useCallback((id: string, patch: Partial<Omit<Order, 'id'>>) => {
    setOrders((list) => list.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  }, []);

  const deleteOrder = useCallback((id: string) => {
    setOrders((list) => list.filter((o) => o.id !== id));
  }, []);

  const markRead = useCallback((id: string) => {
    setNotifs((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllRead = useCallback(() => {
    setNotifs((list) => list.map((n) => ({ ...n, read: true })));
  }, []);

  const signIn = useCallback((email: string, password: string) => {
    const trimmed = email.trim();
    if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(trimmed)) return 'Enter a valid email address.';
    if (password.length < 4) return 'Password needs at least 4 characters.';
    setSession({ name: nameFromEmail(trimmed), email: trimmed });
    return null;
  }, []);

  const signOut = useCallback(() => setSession(null), []);

  const unread = notifs.filter((n) => !n.read).length;

  const moveCard = useCallback((cardId: string, toColumn: string, index: number) => {
    setBoard((prev) => {
      const from = prev.find((c) => c.cards.some((k) => k.id === cardId));
      const card = from?.cards.find((k) => k.id === cardId);
      if (!from || !card) return prev;
      const next = prev.map((c) => ({ ...c, cards: c.cards.filter((k) => k.id !== cardId) }));
      const target = next.find((c) => c.id === toColumn);
      if (!target) return prev;
      const at = Math.max(0, Math.min(index, target.cards.length));
      target.cards = [...target.cards.slice(0, at), card, ...target.cards.slice(at)];
      return [...next];
    });
  }, []);

  const addCard = useCallback((column: string, title: string) => {
    setBoard((prev) =>
      prev.map((c) =>
        c.id === column
          ? {
              ...c,
              cards: [
                ...c.cards,
                { id: `K-${Math.floor(Math.random() * 900 + 600)}`, title, tag: 'build', assignee: 'Noor Haddad' },
              ],
            }
          : c,
      ),
    );
  }, []);

  const value = useMemo<Store>(
    () => ({
      status,
      retry,
      orders,
      addOrder,
      updateOrder,
      deleteOrder,
      notifs,
      unread,
      markRead,
      markAllRead,
      board,
      moveCard,
      addCard,
      session,
      signIn,
      signOut,
    }),
    [status, retry, orders, addOrder, updateOrder, deleteOrder, notifs, unread, markRead, markAllRead, board, moveCard, addCard, session, signIn, signOut],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
