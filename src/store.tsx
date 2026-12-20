
const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();

/* Seeded copy is tagged with the English keys that produced it. A language switch then
 * re-renders only those records, from their keys, and leaves everything the user wrote
 * exactly as they left it. */
type SeedCopy = { subject?: string; preview?: string; body?: string | string[]; title?: string; role?: string; messages?: string[] };
export type Seeded<T> = T & { seed?: SeedCopy };

function relabel<T extends { seed?: SeedCopy }>(rows: T[]): T[] {
  return rows.map((row) => {
    const s = row.seed;
    if (!s) return row;
    const out: Record<string, unknown> = { ...row };
    if (s.subject !== undefined) out.subject = t(s.subject);
    if (s.preview !== undefined) out.preview = t(s.preview);
    if (typeof s.body === 'string') out.body = t(s.body);
    if (Array.isArray(s.body)) out.body = s.body.map((line) => t(line));
    if (s.title !== undefined) out.title = t(s.title);
    if (s.role !== undefined) out.role = t(s.role);
    if (s.messages) {
      const list = out.messages as { text: string }[];
      out.messages = list.map((m, i) => (s.messages && s.messages[i] !== undefined ? { ...m, text: t(s.messages[i]) } : m));
    }
    return out as T;
  });
}

const seedMailRaw: Mail[] = [
  {
    id: 'M-01', from: 'Clara Moreau', email: 'clara.moreau@gmail.com',
    subject: 'Invoice INV-2041 arrived', day: '2026-12-16', time: '09:12', unread: true, starred: true, folder: 'inbox',
    preview: 'The invoice for the Growth plan landed this morning.',
    body: [
      'Hi team,',
      'The invoice for December just came through and it matches the number in the dashboard to the cent. Nothing to fix on our side.',
      'One question: can the receipt show the VAT number? Our finance team asks for it every quarter.',
      'Clara',
    ],
  },
  {
    id: 'M-02', from: 'Yusuf Karim', email: 'yusuf.karim@outlook.com',
    subject: 'Upgrade question before Friday', day: '2026-12-16', time: '08:40', unread: true, starred: false, folder: 'inbox',
    preview: 'We are four seats over the Starter limit.',
    body: [
      'Hello,',
      'We are four seats over the Starter limit and I would rather move now than after the renewal. What does Growth cost for eleven seats?',
      'Yusuf',
    ],
  },
  {
    id: 'M-03', from: 'Marta Silva', email: 'marta.silva@proton.me',
    subject: 'Refund processed, thank you', day: '2026-12-15', time: '17:22', unread: false, starred: false, folder: 'inbox',
    preview: 'The refund showed up on our statement today.',
    body: ['Thanks for turning that around so quickly.', 'Marta'],
  },
  {
    id: 'M-04', from: 'Owen Blake', email: 'owen.blake@hey.com',
    subject: 'Export is missing two columns', day: '2026-12-15', time: '11:05', unread: false, starred: true, folder: 'inbox',
    preview: 'The CSV drops plan and country.',
    body: [
      'When I export the customer table the CSV is missing the plan and country columns, even though both are visible on screen.',
      'Reproduce: filter to Growth, export, open in Numbers.',
      'Owen',
    ],
  },
  {
    id: 'M-05', from: 'Amara Nwosu', email: 'amara.nwosu@gmail.com',
    subject: 'Renewal call notes', day: '2026-12-14', time: '16:48', unread: false, starred: false, folder: 'inbox',
    preview: 'Short version: they stay, they want SSO.',
    body: ['They stay for another year and asked about SSO on the Business plan.', 'I said we would come back with a date.', 'Amara'],
  },
  {
    id: 'M-06', from: 'Lars Berg', email: 'lars.berg@icloud.com',
    subject: 'Delivery address change', day: '2026-12-14', time: '09:30', unread: false, starred: false, folder: 'archive',
    preview: 'Please send the next order to the office.',
    body: ['Please send the next one to the office address, not the old flat.', 'Lars'],
  },
  {
    id: 'M-07', from: 'Hana Sato', email: 'hana.sato@outlook.jp',
    subject: 'Thanks for the quick fix', day: '2026-12-13', time: '13:15', unread: false, starred: false, folder: 'sent',
    preview: 'You shipped the avatar fix the same day.',
    body: ['You shipped the avatar fix the same day we reported it. Appreciated.', 'Hana'],
  },
];
const seedChatRaw: ChatThread[] = [
  {
    id: 'T-01', name: 'Clara Moreau', role: 'Finance, Northwind', online: true, unread: 2,
    messages: [
      { id: 'C-01', from: 'them', text: 'Hi team, the December invoice landed and it matches the dashboard to the cent.', time: '09:12' },
      { id: 'C-02', from: 'me', text: 'Good to hear. Anything you need from our side?', time: '09:18' },
      { id: 'C-03', from: 'them', text: 'One thing: can the receipt show our VAT number? Finance asks every quarter.', time: '09:19' },
      { id: 'C-04', from: 'them', text: 'No rush, next invoice is fine.', time: '09:20' },
    ],
  },
  {
    id: 'T-02', name: 'Yusuf Karim', role: 'Starter plan', online: false, unread: 1,
    messages: [
      { id: 'C-11', from: 'them', text: 'We are four seats over the Starter limit. What does the upgrade cost for the year?', time: '08:40' },
      { id: 'C-12', from: 'me', text: 'Growth is 24 a seat monthly, or 240 a seat for the year. I can send the comparison.', time: '08:47' },
      { id: 'C-13', from: 'them', text: 'Send it over when you can.', time: '08:49' },
    ],
  },
  {
    id: 'T-03', name: 'Marta Silva', role: 'Business plan', online: true, unread: 0,
    messages: [
      { id: 'C-21', from: 'them', text: 'The refund showed up on our statement today, thank you.', time: '17:22' },
      { id: 'C-22', from: 'me', text: 'Glad it cleared. I left the order open for a week in case anything else comes up.', time: '17:30' },
    ],
  },
  {
    id: 'T-04', name: 'Noor Haddad', role: 'Support lead', online: true, unread: 0,
    messages: [
      { id: 'C-31', from: 'me', text: 'Can you take the export ticket? It needs two more columns.', time: '11:02' },
      { id: 'C-32', from: 'them', text: 'On it. Country and plan, then I will re-run the CSV.', time: '11:05' },
    ],
  },
];
const seedNotifsRaw: Notif[] = [
  { id: 'n1', title: 'Payout completed', body: '$4,180 landed in the GaberX account.', at: ago(12), read: false, kind: 'payment' },
  { id: 'n2', title: 'New Label signup', body: 'Ravi Menon upgraded to Label.', at: ago(64), read: false, kind: 'account' },
  { id: 'n3', title: 'Card expiring', body: 'Clara Moreau’s card ends in 4 days.', at: ago(190), read: false, kind: 'alert' },
  { id: 'n4', title: 'Cohort export ready', body: 'November retention cohort is downloadable.', at: ago(1500), read: true, kind: 'report' },
  { id: 'n5', title: 'Two failed payments', body: 'Retry queue has 2 accounts waiting.', at: ago(2900), read: true, kind: 'alert' },
  { id: 'n6', title: 'Weekly summary sent', body: 'Revenue up 12% against last week.', at: ago(4300), read: true, kind: 'report' },
];
const seedMail: Seeded<Mail>[] = seedMailRaw.map((m) => ({
  ...m,
  subject: t(m.subject),
  preview: t(m.preview),
  body: m.body.map((line) => t(line)),
  seed: { subject: m.subject, preview: m.preview, body: m.body },
}));

const seedChat: Seeded<ChatThread>[] = seedChatRaw.map((th) => ({
  ...th,
  role: t(th.role),
  messages: th.messages.map((m) => ({ ...m, text: t(m.text) })),
  seed: { role: th.role, messages: th.messages.map((m) => m.text) },
}));

const seedNotifs: Seeded<Notif>[] = seedNotifsRaw.map((n) => ({
  ...n,
  title: t(n.title),
  body: t(n.body),
  seed: { title: n.title, body: n.body },
}));

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { team as seedTeam, type Role as TeamRole, type TeamUser } from './data/mock';
export type { TeamRole };

/* ------------------------------------------------------------------ types */

export type OrderStatus = 'paid' | 'pending' | 'refunded';

export type ProductStatus = 'active' | 'draft' | 'archived';

export type Product = {
  id: string;
  name: string;
  image?: string;
  category: string;
  price: number;
  stock: number;
  status: ProductStatus;
};

export type Order = {
  id: string;
  customer: string;
  email: string;
  /* The catalogue id of what was sold. A renamed product follows through to every
   * order and invoice that references it, because the name is read from the catalogue. */
  productId: string;
  plan: 'Starter' | 'Growth' | 'Business';
  amount: number;
  status: OrderStatus;
  date: string;
};

export type NotifKind = 'payment' | 'account' | 'report' | 'alert';

export type Notif = {
  id: string;
  title: string;
  body: string;
  /** ISO timestamp; the UI renders it as a relative time that keeps ticking. */
  at: string;
  read: boolean;
  kind: NotifKind;
};

export type NotifPrefs = { email: boolean; push: boolean; digest: boolean };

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

export type Mail = {
  id: string;
  from: string;
  email: string;
  subject: string;
  preview: string;
  body: string[];
  day: string;
  time: string;
  unread: boolean;
  starred: boolean;
  folder: 'inbox' | 'sent' | 'archive';
  /** Set on mail this browser sent, so the Sent folder shows who it went to. */
  to?: string;
};

export type CalEventKind = 'payment' | 'delivery' | 'refund' | 'team' | 'review' | 'launch' | 'call';

export type CalEvent = {
  id: string;
  /** yyyy-mm-dd */
  day: string;
  time: string;
  label: string;
  kind: CalEventKind;
};



/** FNV-1a, 32-bit. A demo hash so this template never keeps a plain password in localStorage. */
export const hashPassword = (input: string) => {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
};

export const DEMO_PASSWORD = 'demo1234';

export type Settings = {
  name: string;
  email: string;
  workspace: string;
  timezone: string;
  currency: string;
  /* The demo credential, kept as a hash in this browser only. */
  credential: string;
  /* Null until someone actually changes it, so the open demo login keeps working. */
  passwordChangedAt: string | null;
  /* Set when the verify screen is completed, so the state survives a reload. */
  verified: boolean;
  revokedSessions: string[];
  connections: string[];
  /* The role this browser is signed in as. The demo switch lives in Settings. */
  role: string;
};

const seedSettings: Settings = {
  name: t('Noor Haddad'),
  email: 'noor@gaberx.app',
  workspace: 'GaberX',
  timezone: 'Asia/Riyadh',
  currency: 'USD',
  credential: hashPassword(DEMO_PASSWORD),
  passwordChangedAt: null,
  verified: false,
  revokedSessions: [],
  connections: ['stripe', 'slack'],
  role: 'Owner',
};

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
  markUnread: (id: string) => void;
  markAllRead: () => void;
  dismissNotif: (id: string) => void;
  notifPrefs: NotifPrefs;
  setNotifPref: (key: keyof NotifPrefs) => void;

  settings: Settings;
  saveSettings: (patch: Partial<Settings>) => void;

  products: Product[];
  addProduct: (p: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, patch: Partial<Omit<Product, 'id'>>) => void;
  deleteProduct: (id: string) => void;

  mail: Mail[];
  mailUnread: number;
  markMailRead: (id: string) => void;
  toggleStar: (id: string) => void;
  /** Returns the id of the mail it filed under Sent. */
  sendMail: (draft: { to: string; subject: string; body: string }) => string;

  events: CalEvent[];
  addEvent: (e: Omit<CalEvent, 'id'>) => void;

  team: TeamUser[];
  inviteMember: (m: { email: string; role: TeamRole }) => void;

  chat: ChatThread[];
  chatUnread: number;
  sendChat: (threadId: string, text: string) => void;
  markChatRead: (threadId: string) => void;

  files: FileItem[];
  addFolder: (name: string, parent: string | null) => void;
  deleteFile: (id: string) => void;

  billing: Billing;
  setBilling: (patch: Partial<Billing>) => void;

  roles: Role[];
  togglePerm: (roleId: string, perm: string) => void;
  addRole: (name: string) => void;

  /** The role this browser is signed in as. */
  role: string;
  setRole: (role: string) => void;
  /** Whether the signed-in role holds a permission. Pages use it to disable buttons;
   *  the store refuses the action itself either way. */
  can: (cap: string) => boolean;

  board: BoardColumn[];
  moveCard: (cardId: string, toColumn: string, index: number) => void;
  addCard: (column: string, title: string) => void;

  session: Session | null;
  signIn: (email: string, password: string, remember?: boolean) => string | null;
  signUp: (name: string, email: string, password: string) => string | null;
  completeSignUp: (name: string, email: string) => void;
  signOut: () => void;
  rememberMe: boolean;
};

/* ------------------------------------------------------------------ seed */

const seedOrders: Order[] = [
  { id: 'ORD-2041', customer: 'Clara Moreau', email: 'clara.moreau@gmail.com', productId: 'PRD-2105', plan: 'Growth', amount: 24, status: 'paid', date: '2026-12-11' },
  { id: 'ORD-2040', customer: 'Yusuf Karim', email: 'yusuf.karim@outlook.com', productId: 'PRD-2102', plan: 'Starter', amount: 9, status: 'paid', date: '2026-12-11' },
  { id: 'ORD-2039', customer: 'Marta Silva', email: 'marta.silva@proton.me', productId: 'PRD-2103', plan: 'Business', amount: 79, status: 'pending', date: '2026-12-10' },
  { id: 'ORD-2038', customer: 'Deniz Aydin', email: 'deniz.aydin@gmail.com', productId: 'PRD-2104', plan: 'Growth', amount: 24, status: 'paid', date: '2026-12-10' },
  { id: 'ORD-2037', customer: 'Owen Blake', email: 'owen.blake@hey.com', productId: 'PRD-2101', plan: 'Starter', amount: 9, status: 'refunded', date: '2026-12-09' },
  { id: 'ORD-2036', customer: 'Amara Nwosu', email: 'amara.nwosu@gmail.com', productId: 'PRD-2106', plan: 'Growth', amount: 24, status: 'paid', date: '2026-12-09' },
  { id: 'ORD-2035', customer: 'Lars Berg', email: 'lars.berg@icloud.com', productId: 'PRD-2107', plan: 'Business', amount: 79, status: 'paid', date: '2026-12-08' },
  { id: 'ORD-2034', customer: 'Sofia Rossi', email: 'sofia.rossi@gmail.com', productId: 'PRD-2108', plan: 'Starter', amount: 9, status: 'pending', date: '2026-12-08' },
  { id: 'ORD-2033', customer: 'Hana Sato', email: 'hana.sato@outlook.jp', productId: 'PRD-2109', plan: 'Growth', amount: 24, status: 'paid', date: '2026-12-07' },
  { id: 'ORD-2032', customer: 'Tomas Vega', email: 'tomas.vega@gmail.com', productId: 'PRD-2110', plan: 'Starter', amount: 9, status: 'paid', date: '2026-12-06' },
  { id: 'ORD-2031', customer: 'Ines Costa', email: 'ines.costa@proton.me', productId: 'PRD-2111', plan: 'Growth', amount: 24, status: 'refunded', date: '2026-12-05' },
  { id: 'ORD-2030', customer: 'Ravi Menon', email: 'ravi.menon@gmail.com', productId: 'PRD-2112', plan: 'Business', amount: 79, status: 'paid', date: '2026-12-04' },
];

/* One order book for the whole dashboard: the twelve above, then a generated tail so
 * Orders, Invoices and the reports read the same 140 orders at a volume where the
 * pagination, the status filters and the totals are visibly doing work.
 * Generated from a fixed seed, so the set never changes between builds or reloads. */
const ORDER_FIRST = ['Noor', 'Amara', 'Kofi', 'Lena', 'Milo', 'Yara', 'Theo', 'Ines', 'Ravi', 'Sofia', 'Omar', 'Nia', 'Elio', 'Maya', 'Jonas', 'Aisha', 'Piet', 'Hana', 'Tomas', 'Zara', 'Idris', 'Clara', 'Felix', 'Nadia', 'Samir', 'Iris', 'Bruno', 'Leila', 'Marco', 'Ava'];
const ORDER_LAST = ['Haddad', 'Mensah', 'Okafor', 'Bauer', 'Rossi', 'Nakamura', 'Silva', 'Novak', 'Fischer', 'Duarte', 'Khan', 'Ali', 'Costa', 'Weber', 'Lindqvist', 'Moreau', 'Petrov', 'Yilmaz'];
const ORDER_DOMAINS = ['gmail.com', 'outlook.com', 'proton.me', 'hey.com'];

const orderRand = (() => {
  let s = 20261216;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
})();

const generatedOrders: Order[] = Array.from({ length: 128 }, (_, i) => {
  const planRoll = orderRand();
  const statusRoll = orderRand();
  const fn = ORDER_FIRST[i % ORDER_FIRST.length];
  const ln = ORDER_LAST[(i * 7) % ORDER_LAST.length];
  const plan: Order['plan'] = planRoll < 0.4 ? 'Starter' : planRoll < 0.78 ? 'Growth' : 'Business';
  const status: OrderStatus = statusRoll < 0.66 ? 'paid' : statusRoll < 0.86 ? 'pending' : 'refunded';
  const placed = new Date('2026-12-12T00:00:00Z');
  placed.setUTCDate(placed.getUTCDate() - (2 + i));
  return {
    id: `ORD-${2029 - i}`,
    customer: `${fn} ${ln}`,
    email: `${fn.toLowerCase()}.${ln.toLowerCase()}@${ORDER_DOMAINS[i % ORDER_DOMAINS.length]}`,
    productId: `PRD-${2101 + (i % 12)}`,
    plan,
    amount: plan === t('Starter') ? 9 : plan === t('Growth') ? 24 : 79,
    status,
    date: placed.toISOString().slice(0, 10),
  };
});

const seedOrderBook: Order[] = [...seedOrders, ...generatedOrders];

/* The catalogue, seeded from the product list that already ships with the template.
 * Products writes it, Orders and the invoices read it, and nothing holds a copy of a name. */
const seedProducts: Product[] = mockProducts.map((p) => ({
  id: p.id,
  name: p.name,
  image: p.image,
  category: p.category,
  price: p.price,
  stock: p.stock,
  status: p.status,
}));




export type ChatMessage = { id: string; from: 'them' | 'me'; text: string; time: string };

export type ChatThread = {
  id: string;
  name: string;
  role: string;
  online: boolean;
  unread: number;
  messages: ChatMessage[];
};



export type FileKind = 'folder' | 'doc' | 'image' | 'sheet' | 'pdf' | 'zip';

export type FileItem = {
  id: string;
  name: string;
  kind: FileKind;
  size: number;
  modified: string;
  parent: string | null;
};

const seedFiles: FileItem[] = [
  { id: 'F-01', name: t('Design'), kind: 'folder', size: 0, modified: '2026-12-14', parent: null },
  { id: 'F-02', name: t('Invoices'), kind: 'folder', size: 0, modified: '2026-12-16', parent: null },
  { id: 'F-03', name: t('Exports'), kind: 'folder', size: 0, modified: '2026-12-15', parent: null },
  { id: 'F-04', name: t('brand-brief.md'), kind: 'doc', size: 18400, modified: '2026-12-12', parent: null },
  { id: 'F-05', name: t('dashboard-cover.png'), kind: 'image', size: 1840000, modified: '2026-12-13', parent: null },
  { id: 'F-06', name: t('q4-revenue.xlsx'), kind: 'sheet', size: 96200, modified: '2026-12-11', parent: null },
  { id: 'F-07', name: t('logo-mark.svg'), kind: 'image', size: 8100, modified: '2026-12-09', parent: 'F-01' },
  { id: 'F-08', name: t('type-scale.pdf'), kind: 'pdf', size: 412000, modified: '2026-12-10', parent: 'F-01' },
  { id: 'F-09', name: t('palette.png'), kind: 'image', size: 664000, modified: '2026-12-14', parent: 'F-01' },
  { id: 'F-10', name: 'INV-2041.pdf', kind: 'pdf', size: 128000, modified: '2026-12-16', parent: 'F-02' },
  { id: 'F-11', name: 'INV-2040.pdf', kind: 'pdf', size: 126400, modified: '2026-12-11', parent: 'F-02' },
  { id: 'F-12', name: t('customers-96.csv'), kind: 'sheet', size: 52400, modified: '2026-12-15', parent: 'F-03' },
  { id: 'F-13', name: t('orders-140.csv'), kind: 'sheet', size: 71800, modified: '2026-12-15', parent: 'F-03' },
  { id: 'F-14', name: t('archive-november.zip'), kind: 'zip', size: 5240000, modified: '2026-12-01', parent: 'F-03' },
];

export type { PlanId } from './data/plans';
import type { PlanId } from './data/plans';
import { products as mockProducts } from './data/mock';
import { t } from './i18n';

export type Billing = {
  plan: PlanId;
  cycle: 'monthly' | 'annual';
  seats: number;
  autopay: boolean;
};

const seedBilling: Billing = { plan: 'growth', cycle: 'monthly', seats: 18, autopay: true };

export type Role = {
  id: string;
  name: string;
  description: string;
  members: number;
  locked: boolean;
  perms: string[];
};

const seedRoles: Role[] = [
  {
    id: 'R-01', name: 'Owner', description: 'The account holder, every permission, cannot be edited', members: 1, locked: true,
    perms: ['orders.view', 'orders.edit', 'orders.delete', 'customers.view', 'customers.edit', 'products.view', 'products.edit', 'invoices.view', 'invoices.refund', 'team.view', 'team.edit', 'settings.view', 'settings.edit', 'workspace.write'],
  },
  {
    id: 'R-02', name: 'Admin', description: 'Runs the store day to day, everything except billing and roles', members: 2, locked: false,
    perms: ['orders.view', 'orders.edit', 'orders.delete', 'customers.view', 'customers.edit', 'products.view', 'products.edit', 'invoices.view', 'invoices.refund', 'team.view', 'workspace.write'],
  },
  {
    id: 'R-03', name: 'Editor', description: 'Catalogue and content, no money and no people', members: 4, locked: false,
    perms: ['products.view', 'products.edit', 'orders.view', 'workspace.write'],
  },
  {
    id: 'R-04', name: 'Support', description: 'Answers customers, reads orders, never deletes', members: 3, locked: false,
    perms: ['orders.view', 'customers.view', 'customers.edit', 'invoices.view'],
  },
  {
    id: 'R-05', name: 'Viewer', description: 'Read only, for finance and auditors', members: 2, locked: false,
    perms: ['orders.view', 'customers.view', 'products.view', 'invoices.view'],
  },
];

const KEY = { orders: 'gaberx-orders-v2', notifs: 'gaberx-notifs-v1', session: 'gaberx-session-v1', board: 'gaberx-board-v1', mail: 'gaberx-mail-v1', chat: 'gaberx-chat-v1', files: 'gaberx-files-v1', billing: 'gaberx-billing-v1', roles: 'gaberx-roles-v1', notifPrefs: 'gaberx-notif-prefs-v1', settings: 'gaberx-settings-v1', products: 'gaberx-products-v1', events: 'gaberx-events-v1', team: 'gaberx-team-v1' };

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
  const [orders, setOrders] = useState<Order[]>(seedOrderBook);
  const [notifs, setNotifs] = useState<Notif[]>(seedNotifs);
  const [session, setSession] = useState<Session | null>(null);
  const [rememberMe, setRememberMe] = useState(true);
  const [board, setBoard] = useState<BoardColumn[]>(seedBoard);
  const [mail, setMail] = useState<Mail[]>(seedMail);
  const [chat, setChat] = useState<ChatThread[]>(seedChat);
  const [files, setFiles] = useState<FileItem[]>(seedFiles);
  const [billing, setBillingState] = useState<Billing>(seedBilling);
  const [roles, setRoles] = useState<Role[]>(seedRoles);
  const [notifPrefs, setNotifPrefs] = useState<NotifPrefs>({ email: true, push: false, digest: true });
  const [products, setProducts] = useState<Product[]>(seedProducts);
  const [settings, setSettings] = useState<Settings>(seedSettings);
  const [events, setEvents] = useState<CalEvent[]>([]);
  const [team, setTeam] = useState<TeamUser[]>(seedTeam);
  const [attempt, setAttempt] = useState(0);

  // Simulated first load so skeletons and the error path are real, not decorative.
  useEffect(() => {
    setStatus('loading');
    const t = setTimeout(() => {
      try {
        setOrders(read(KEY.orders, seedOrderBook));
        setBoard(read(KEY.board, seedBoard));
        setMail(relabel(read(KEY.mail, seedMail)));
        setChat(relabel(read(KEY.chat, seedChat)));
        setFiles(read(KEY.files, seedFiles));
        setBillingState(read(KEY.billing, seedBilling));
        setRoles(read(KEY.roles, seedRoles));
        setNotifPrefs(read(KEY.notifPrefs, { email: true, push: false, digest: true }));
        setSettings(read(KEY.settings, seedSettings));
        setProducts(read(KEY.products, seedProducts));
        setEvents(read(KEY.events, [] as CalEvent[]));
        setTeam(read(KEY.team, seedTeam));
        setNotifs(relabel(read(KEY.notifs, seedNotifs)));
        const kept = localStorage.getItem(KEY.session) ?? sessionStorage.getItem(KEY.session);
        setSession(kept ? (JSON.parse(kept) as Session) : null);
        setRememberMe(localStorage.getItem(KEY.session) !== null);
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
    if (status === 'ready') localStorage.setItem(KEY.mail, JSON.stringify(mail));
  }, [mail, status]);

  useEffect(() => {
    if (status === 'ready') localStorage.setItem(KEY.events, JSON.stringify(events));
  }, [events, status]);

  useEffect(() => {
    if (status === 'ready') localStorage.setItem(KEY.team, JSON.stringify(team));
  }, [team, status]);

  useEffect(() => {
    if (status === 'ready') localStorage.setItem(KEY.chat, JSON.stringify(chat));
  }, [chat, status]);

  useEffect(() => {
    if (status === 'ready') localStorage.setItem(KEY.files, JSON.stringify(files));
  }, [files, status]);

  useEffect(() => {
    if (status === 'ready') localStorage.setItem(KEY.billing, JSON.stringify(billing));
  }, [billing, status]);

  useEffect(() => {
    if (status === 'ready') localStorage.setItem(KEY.roles, JSON.stringify(roles));
  }, [roles, status]);

  useEffect(() => {
    if (status === 'ready') localStorage.setItem(KEY.notifPrefs, JSON.stringify(notifPrefs));
  }, [notifPrefs, status]);

  useEffect(() => {
    if (status === 'ready') localStorage.setItem(KEY.settings, JSON.stringify(settings));
  }, [settings, status]);

  useEffect(() => {
    if (status === 'ready') localStorage.setItem(KEY.products, JSON.stringify(products));
  }, [products, status]);

  useEffect(() => {
    if (status !== 'ready') return;
    if (session) {
      /* "Keep me signed in" decides which storage holds the session, so the choice is real:
       * off means the session lives in sessionStorage and dies with the tab. */
      const keep = rememberMe ? localStorage : sessionStorage;
      const drop = rememberMe ? sessionStorage : localStorage;
      keep.setItem(KEY.session, JSON.stringify(session));
      drop.removeItem(KEY.session);
    } else {
      localStorage.removeItem(KEY.session);
      sessionStorage.removeItem(KEY.session);
    }
  }, [session, rememberMe, status]);

  const retry = useCallback(() => {
    localStorage.removeItem(KEY.orders);
    localStorage.removeItem(KEY.notifs);
    setAttempt((a) => a + 1);
  }, []);

  const addOrder = useCallback((o: Omit<Order, 'id'>) => {
    if (!can('orders.edit')) return;
    setOrders((list) => {
      const nextNum = 2042 + list.filter((x) => x.id.startsWith('ORD-2')).length;
      return [{ ...o, id: `ORD-${nextNum}` }, ...list];
    });
  }, []);

  const updateOrder = useCallback((id: string, patch: Partial<Omit<Order, 'id'>>) => {
    if (!can('orders.edit')) return;
    setOrders((list) => list.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  }, []);

  const deleteOrder = useCallback((id: string) => {
    if (!can('orders.delete')) return;
    setOrders((list) => list.filter((o) => o.id !== id));
  }, []);

  const markRead = useCallback((id: string) => {
    setNotifs((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markUnread = useCallback((id: string) => {
    setNotifs((prev) => prev.map((n) => (n.id === id ? { ...n, read: false } : n)));
  }, []);

  const dismissNotif = useCallback((id: string) => {
    setNotifs((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const setNotifPref = useCallback((key: keyof NotifPrefs) => {
    setNotifPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const markAllRead = useCallback(() => {
    setNotifs((list) => list.map((n) => ({ ...n, read: true })));
  }, []);

  const saveSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const addProduct = useCallback((p: Omit<Product, 'id'>) => {
    if (!can('products.edit')) return;
    setProducts((list) => {
      const next = 2101 + list.length + 1;
      return [{ ...p, id: `PRD-${next}` }, ...list];
    });
  }, []);

  const updateProduct = useCallback((id: string, patch: Partial<Omit<Product, 'id'>>) => {
    if (!can('products.edit')) return;
    setProducts((list) => list.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }, []);

  const deleteProduct = useCallback((id: string) => {
    if (!can('products.edit')) return;
    setProducts((list) => list.filter((p) => p.id !== id));
  }, []);

  const signIn = useCallback((email: string, password: string, remember = true) => {
    const trimmed = email.trim();
    if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(trimmed)) return 'Enter a valid email address.';
    if (password.length < 4) return t('Password needs at least 4 characters.');
    if (settings.passwordChangedAt && hashPassword(password) !== settings.credential) {
      return t('That is not the password set in this browser. Use the demo password link to get back in.');
    }
    setRememberMe(remember);
    setSession({ name: settings.verified ? settings.name : nameFromEmail(trimmed), email: trimmed });
    return null;
  }, [settings.credential, settings.passwordChangedAt, settings.name, settings.verified]);

  const signUp = useCallback((name: string, email: string, password: string) => {
    const trimmed = email.trim();
    if (name.trim().length < 2) return t('Tell us your name.');
    if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(trimmed)) return 'Enter a valid email address.';
    if (password.length < 8) return t('Password needs at least 8 characters.');
    saveSettings({
      name: name.trim(),
      email: trimmed,
      credential: hashPassword(password),
      passwordChangedAt: new Date().toISOString(),
      verified: false,
    });
    return null;
  }, [saveSettings]);

  const completeSignUp = useCallback((name: string, email: string) => {
    saveSettings({ verified: true, name: name.trim(), email: email.trim() });
    setRememberMe(true);
    setSession({ name: name.trim(), email: email.trim() });
  }, [saveSettings]);

  const signOut = useCallback(() => setSession(null), []);

  const unread = notifs.filter((n) => !n.read).length;

  const role = settings.role;
  const can = useCallback(
    (cap: string) => (roles.find((r) => r.name === role)?.perms ?? []).includes(cap),
    [roles, role],
  );
  const setRole = useCallback((next: string) => {
    setSettings((prev) => ({ ...prev, role: next }));
  }, []);

  const markMailRead = useCallback((id: string) => {
    setMail((prev) => prev.map((m) => (m.id === id ? { ...m, unread: false } : m)));
  }, []);

  const sendChat = useCallback((threadId: string, text: string) => {
    if (!can('workspace.write')) return;
    const clean = text.trim();
    if (!clean) return;
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setChat((prev) =>
      prev.map((th) =>
        th.id === threadId
          ? { ...th, messages: [...th.messages, { id: `CM-${now.getTime()}`, from: 'me' as const, text: clean, time }] }
          : th,
      ),
    );
  }, []);

  const togglePerm = useCallback((roleId: string, perm: string) => {
    if (!can('team.edit')) return;
    setRoles((prev) =>
      prev.map((r) => {
        if (r.id !== roleId || r.locked) return r;
        const has = r.perms.includes(perm);
        return { ...r, perms: has ? r.perms.filter((p) => p !== perm) : [...r.perms, perm] };
      }),
    );
  }, []);

  const addRole = useCallback((name: string) => {
    if (!can('team.edit')) return;
    const clean = name.trim();
    if (!clean) return;
    setRoles((prev) => [
      ...prev,
      { id: `R-${Date.now()}`, name: clean, description: t('New role, no permissions yet'), members: 0, locked: false, perms: [] },
    ]);
  }, []);

  const setBilling = useCallback((patch: Partial<Billing>) => {
    if (!can('settings.edit')) return;
    setBillingState((prev) => ({ ...prev, ...patch }));
  }, []);

  const addFolder = useCallback((name: string, parent: string | null) => {
    if (!can('workspace.write')) return;
    const clean = name.trim();
    if (!clean) return;
    setFiles((prev) => [
      ...prev,
      {
        id: `F-${Date.now()}`,
        name: clean,
        kind: 'folder' as const,
        size: 0,
        modified: new Date().toISOString().slice(0, 10),
        parent,
      },
    ]);
  }, []);

  const deleteFile = useCallback((id: string) => {
    if (!can('workspace.write')) return;
    setFiles((prev) => prev.filter((f) => f.id !== id && f.parent !== id));
  }, []);

  const markChatRead = useCallback((threadId: string) => {
    setChat((prev) => prev.map((th) => (th.id === threadId && th.unread ? { ...th, unread: 0 } : th)));
  }, []);

  const toggleStar = useCallback((id: string) => {
    setMail((prev) => prev.map((m) => (m.id === id ? { ...m, starred: !m.starred } : m)));
  }, []);

  const sendMail = useCallback((draft: { to: string; subject: string; body: string }) => {
    if (!can('workspace.write')) return '';
    const now = new Date();
    const day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const id = `M-${now.getTime()}`;
    const body = draft.body.trim();
    setMail((prev) => [
      {
        id,
        from: settings.name || 'You',
        email: settings.email || 'you@gaberx.app',
        to: draft.to.trim(),
        subject: draft.subject.trim() || t('(no subject)'),
        preview: body.slice(0, 90),
        body: body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean),
        day,
        time,
        unread: false,
        starred: false,
        folder: 'sent' as const,
      },
      ...prev,
    ]);
    return id;
  }, [settings.name, settings.email]);

  const addEvent = useCallback((e: Omit<CalEvent, 'id'>) => {
    if (!can('workspace.write')) return;
    setEvents((prev) => [...prev, { ...e, id: `EV-${Date.now()}` }]);
  }, []);

  const inviteMember = useCallback((m: { email: string; role: TeamRole }) => {
    if (!can('team.edit')) return;
    const email = m.email.trim().toLowerCase();
    setTeam((prev) => [
      ...prev,
      { id: `USR-${Date.now()}`, name: nameFromEmail(email), email, role: m.role, status: 'invited' as const, lastActive: '' },
    ]);
  }, []);

  const moveCard = useCallback((cardId: string, toColumn: string, index: number) => {
    if (!can('workspace.write')) return;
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
    if (!can('workspace.write')) return;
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
      markUnread,
      markAllRead,
      dismissNotif,
      notifPrefs,
      setNotifPref,
      settings,
      saveSettings,
      products,
      addProduct,
      updateProduct,
      deleteProduct,
      mail,
      mailUnread: mail.filter((m) => m.unread).length,
      markMailRead,
      toggleStar,
      sendMail,
      events,
      addEvent,
      team,
      inviteMember,
      chat,
      chatUnread: chat.reduce((n, th) => n + th.unread, 0),
      sendChat,
      markChatRead,
      files,
      addFolder,
      deleteFile,
      billing,
      setBilling,
      roles,
      togglePerm,
      addRole,
      role,
      setRole,
      can,
      board,
      moveCard,
      addCard,
      session,
      signIn,
      signUp,
      completeSignUp,
      signOut,
      rememberMe,
    }),
    [status, retry, orders, addOrder, updateOrder, deleteOrder, notifs, unread, markRead, markUnread, markAllRead, dismissNotif, notifPrefs, setNotifPref, settings, saveSettings, products, addProduct, updateProduct, deleteProduct, mail, markMailRead, toggleStar, sendMail, events, addEvent, team, inviteMember, chat, sendChat, markChatRead, files, addFolder, deleteFile, billing, setBilling, roles, togglePerm, addRole, role, setRole, can, board, moveCard, addCard, session, signIn, signUp, completeSignUp, signOut, rememberMe],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
