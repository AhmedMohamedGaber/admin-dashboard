/** Local, typed mock dataset. No network calls anywhere in the app. */

export type Plan = 'Free' | 'Plus' | 'Studio';
export type Status = 'active' | 'trialing' | 'past_due' | 'churned';
export type OrderStatus = 'paid' | 'pending' | 'refunded' | 'failed';
export type Channel = 'organic' | 'referral' | 'social' | 'email' | 'paid';

export type Customer = {
  id: string;
  name: string;
  email: string;
  plan: Plan;
  status: Status;
  country: string;
  joined: string; // ISO date
  mrr: number;
  listens: number;
};

export type Order = {
  id: string;
  customerId: string;
  customer: string;
  item: string;
  amount: number;
  status: OrderStatus;
  channel: Channel;
  date: string;
};

export type DayPoint = { date: string; revenue: number; sessions: number };
export type ActivityItem = {
  id: string;
  who: string;
  what: string;
  when: string;
  kind: 'signup' | 'upgrade' | 'refund' | 'playlist' | 'payout';
};

const first = [
  'Noor', 'Amara', 'Kofi', 'Lena', 'Milo', 'Yara', 'Theo', 'Ines', 'Ravi', 'Sofia',
  'Omar', 'Nia', 'Elio', 'Maya', 'Jonas', 'Aisha', 'Piet', 'Hana', 'Tomas', 'Zara',
  'Idris', 'Clara', 'Felix', 'Nadia', 'Samir', 'Iris', 'Bruno', 'Leila', 'Marco', 'Ava',
];
const last = [
  'Haddad', 'Mensah', 'Okafor', 'Bauer', 'Rossi', 'Nakamura', 'Silva', 'Novak', 'Fischer',
  'Duarte', 'Khan', 'Ali', 'Costa', 'Weber', 'Lindqvist', 'Moreau', 'Petrov', 'Yilmaz',
];
const countries = ['Saudi Arabia', 'Egypt', 'Germany', 'Portugal', 'Japan', 'Brazil', 'Sweden', 'UAE', 'Kenya', 'Spain'];
const plans: Plan[] = ['Free', 'Plus', 'Studio'];
const statuses: Status[] = ['active', 'active', 'active', 'trialing', 'past_due', 'churned'];

/** Deterministic pseudo-random so the dataset is stable across builds. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

const rnd = seeded(42);

export const customers: Customer[] = Array.from({ length: 96 }, (_, i) => {
  const fn = first[i % first.length];
  const ln = last[(i * 7) % last.length];
  const plan = plans[Math.floor(rnd() * plans.length)];
  const status = statuses[Math.floor(rnd() * statuses.length)];
  const day = 1 + Math.floor(rnd() * 27);
  const month = 1 + Math.floor(rnd() * 9);
  return {
    id: `CUS-${(1042 + i).toString()}`,
    name: `${fn} ${ln}`,
    email: `${fn.toLowerCase()}.${ln.toLowerCase()}@${['hey.com', 'mail.co', 'proton.me', 'gmail.com'][i % 4]}`,
    plan,
    status,
    country: countries[i % countries.length],
    joined: `2026-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    mrr: plan === 'Free' ? 0 : plan === 'Plus' ? 9 : 29,
    listens: 120 + Math.floor(rnd() * 4200),
  };
});

const items = [
  'Milk Foam Clouds', 'Night Dunes', 'Glasshouse', 'Golden Hour Club', 'Low Tide Tapes',
  'Lantern Town', 'Slow Sunday', 'Red Moon Freestyle', 'White Noise Summer', 'Soft Green Rooms',
];
const channels: Channel[] = ['organic', 'referral', 'social', 'email', 'paid'];
const orderStatuses: OrderStatus[] = ['paid', 'paid', 'paid', 'pending', 'refunded', 'failed'];

export const orders: Order[] = Array.from({ length: 140 }, (_, i) => {
  const c = customers[(i * 5) % customers.length];
  const day = 1 + Math.floor(rnd() * 27);
  const month = 1 + Math.floor(rnd() * 10);
  return {
    id: `ORD-${(7301 + i).toString()}`,
    customerId: c.id,
    customer: c.name,
    item: items[i % items.length],
    amount: [4.99, 9.0, 12.5, 29.0, 2.99][i % 5],
    status: orderStatuses[Math.floor(rnd() * orderStatuses.length)],
    channel: channels[i % channels.length],
    date: `2026-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
  };
});

/** 120 days of revenue + sessions, ending 30 Nov 2026. */
export const daily: DayPoint[] = Array.from({ length: 120 }, (_, i) => {
  const d = new Date(Date.UTC(2026, 7, 4));
  d.setUTCDate(d.getUTCDate() + i);
  const wave = Math.sin(i / 6) * 220 + Math.sin(i / 17) * 340;
  const trend = i * 11;
  return {
    date: d.toISOString().slice(0, 10),
    revenue: Math.round(2100 + trend + wave + rnd() * 180),
    sessions: Math.round(1400 + i * 6 + wave * 0.7 + rnd() * 120),
  };
});

export const traffic: { label: string; value: number; color: string }[] = [
  { label: 'Organic', value: 41, color: 'var(--chart-1)' },
  { label: 'Referral', value: 23, color: 'var(--chart-2)' },
  { label: 'Social', value: 18, color: 'var(--chart-3)' },
  { label: 'Email', value: 12, color: 'var(--chart-4)' },
  { label: 'Paid', value: 6, color: 'var(--chart-5)' },
];

export const funnel = [
  { label: 'Visited pricing', value: 18420 },
  { label: 'Started trial', value: 6120 },
  { label: 'Added a payment method', value: 2840 },
  { label: 'Converted to Plus', value: 1490 },
  { label: 'Upgraded to Studio', value: 412 },
];

export const activity: ActivityItem[] = [
  { id: 'a1', who: 'Noor Haddad', what: 'upgraded to Studio', when: '2m ago', kind: 'upgrade' },
  { id: 'a2', who: 'Kofi Mensah', what: 'created the playlist "Late Shift"', when: '18m ago', kind: 'playlist' },
  { id: 'a3', who: 'Lena Bauer', what: 'started a Plus trial', when: '41m ago', kind: 'signup' },
  { id: 'a4', who: 'Milo Rossi', what: 'requested a refund on ORD-7355', when: '1h ago', kind: 'refund' },
  { id: 'a5', who: 'Yara Ali', what: 'signed up from a referral', when: '2h ago', kind: 'signup' },
  { id: 'a6', who: 'Payout', what: 'November payout settled — $18,402', when: '5h ago', kind: 'payout' },
];

/** Cohort retention, percent still active by month since signup. */
export const cohorts = [
  { cohort: 'Jun 2026', size: 1240, retention: [100, 72, 61, 55, 51, 48] },
  { cohort: 'Jul 2026', size: 1580, retention: [100, 75, 64, 58, 53, 0] },
  { cohort: 'Aug 2026', size: 1710, retention: [100, 78, 67, 60, 0, 0] },
  { cohort: 'Sep 2026', size: 1930, retention: [100, 74, 63, 0, 0, 0] },
  { cohort: 'Oct 2026', size: 2110, retention: [100, 80, 0, 0, 0, 0] },
  { cohort: 'Nov 2026', size: 2240, retention: [100, 0, 0, 0, 0, 0] },
];

export const plansBreakdown = [
  { label: 'Plus', value: 612, color: 'var(--chart-1)' },
  { label: 'Studio', value: 248, color: 'var(--chart-2)' },
  { label: 'Free', value: 1380, color: 'var(--chart-6)' },
];

/* ---------- products ---------- */

export type ProductStatus = 'active' | 'draft' | 'archived';
export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  status: ProductStatus;
};

const productNames = [
  'Milk Foam Clouds', 'Night Dunes', 'Glasshouse', 'Golden Hour Club', 'Low Tide Tapes',
  'Lantern Town', 'Slow Sunday', 'Red Moon Freestyle', 'White Noise Summer', 'Soft Green Rooms',
  'Paper Planes', 'Harbour Lights', 'Velvet Morning', 'Salt & Static', 'Sunday Service',
  'Marble Skies', 'Open Water', 'Late Bloomer', 'Copper Line', 'Quiet Machines',
  'Blue Hour', 'Field Notes', 'Small Hours', 'Drift', 'Half Light', 'Long Way Home',
];
const categories = ['Albums', 'Singles', 'Merch', 'Bundles', 'Subscriptions'];
const productStatuses: ProductStatus[] = ['active', 'active', 'active', 'draft', 'archived'];

export const products: Product[] = productNames.map((name, i) => ({
  id: `PRD-${2101 + i}`,
  name,
  category: categories[i % categories.length],
  price: [4.99, 9.0, 12.5, 29.0, 2.99][i % 5],
  stock: [0, 4, 12, 48, 120, 260][i % 6],
  status: productStatuses[i % productStatuses.length],
}));

/* ---------- team ---------- */

export type Role = 'Owner' | 'Admin' | 'Editor' | 'Viewer';
export type UserStatus = 'active' | 'invited' | 'suspended';
export type TeamUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: UserStatus;
  lastActive: string;
};

const teamFirst = ['Noor', 'Amara', 'Kofi', 'Lena', 'Milo', 'Yara', 'Theo', 'Ines', 'Ravi', 'Sofia', 'Omar', 'Nia'];
const teamLast = ['Haddad', 'Mensah', 'Okafor', 'Bauer', 'Rossi', 'Nakamura', 'Silva', 'Novak', 'Fischer', 'Duarte', 'Khan', 'Ali'];
const roles: Role[] = ['Owner', 'Admin', 'Admin', 'Editor', 'Editor', 'Editor', 'Viewer', 'Viewer'];
const userStatuses: UserStatus[] = ['active', 'active', 'active', 'active', 'invited', 'suspended'];

export const team: TeamUser[] = teamFirst.map((fn, i) => ({
  id: `USR-${(401 + i).toString()}`,
  name: `${fn} ${teamLast[i]}`,
  email: `${fn.toLowerCase()}.${teamLast[i].toLowerCase()}@gaberx.app`,
  role: roles[i % roles.length],
  status: userStatuses[i % userStatuses.length],
  lastActive: `2026-12-${String(1 + (i % 15)).padStart(2, '0')}`,
}));
