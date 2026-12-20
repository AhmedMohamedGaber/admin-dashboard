/** Local, typed mock dataset. No network calls anywhere in the app. */

import { productPhotos } from '../assets/productPhotos';
import { portraitList } from '../assets/portraits';
import { t } from '../i18n';

export type Plan = 'Free' | 'Plus' | 'Pro';
export type Status = 'active' | 'trialing' | 'past_due' | 'churned';
export type OrderStatus = 'paid' | 'pending' | 'refunded' | 'failed';
export type Channel = 'organic' | 'referral' | 'social' | 'email' | 'paid';

export type Customer = {
  id: string;
  /** portrait url; the table falls back to initials when empty */
  image?: string;
  name: string;
  email: string;
  plan: Plan;
  status: Status;
  country: string;
  joined: string; // ISO date
  mrr: number;
  purchases: number;
};

export type Order = {
  id: string;
  customerId: string;
  customer: string;
  item: string;
  /** product photo for the row thumbnail */
  image?: string;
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
  kind: 'signup' | 'upgrade' | 'refund' | 'segment' | 'payout';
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
const plans: Plan[] = ['Free', 'Plus', 'Pro'];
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
    image: portraitList[i % portraitList.length],
    name: `${fn} ${ln}`,
    email: `${fn.toLowerCase()}.${ln.toLowerCase()}@${['hey.com', 'mail.co', 'proton.me', 'gmail.com'][i % 4]}`,
    plan,
    status,
    country: countries[i % countries.length],
    joined: `2026-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    mrr: plan === 'Free' ? 0 : plan === 'Plus' ? 9 : 29,
    purchases: 120 + Math.floor(rnd() * 4200),
  };
});

/* ---------- products ---------- */

export type ProductStatus = 'active' | 'draft' | 'archived';
export type Product = {
  id: string;
  /** product photo url; tiles fall back to the name when empty */
  image?: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  status: ProductStatus;
};

const catalogue: {
  name: string;
  photo: keyof typeof productPhotos;
  category: string;
  price: number;
  stock: number;
  status: ProductStatus;
}[] = [
  { name: 'Aurora Headphones', photo: 'headphones', category: 'Audio', price: 189, stock: 42, status: 'active' },
  { name: 'Terra Runner Sneakers', photo: 'sneakers', category: 'Footwear', price: 129, stock: 18, status: 'active' },
  { name: 'Lumen Compact Camera', photo: 'camera', category: 'Photo', price: 549, stock: 6, status: 'active' },
  { name: 'Meridian Watch', photo: 'watch', category: 'Wearables', price: 249, stock: 0, status: 'active' },
  { name: 'Ridge Daypack', photo: 'backpack', category: 'Bags', price: 119, stock: 64, status: 'active' },
  { name: 'Arc Desk Lamp', photo: 'desk-lamp', category: 'Home', price: 79, stock: 120, status: 'active' },
  { name: 'Stoneware Mug', photo: 'mug', category: 'Home', price: 24, stock: 260, status: 'active' },
  { name: 'Fern Planter', photo: 'plant', category: 'Home', price: 34, stock: 4, status: 'draft' },
  { name: 'Slate Lounge Chair', photo: 'chair', category: 'Furniture', price: 389, stock: 12, status: 'active' },
  { name: 'Tactile Keyboard', photo: 'keyboard', category: 'Desk', price: 149, stock: 38, status: 'active' },
  { name: 'Beacon Speaker', photo: 'speaker', category: 'Audio', price: 199, stock: 0, status: 'archived' },
  { name: 'Field Jacket', photo: 'jacket', category: 'Apparel', price: 229, stock: 26, status: 'active' },
];

export const products: Product[] = catalogue.map((p, i) => ({
  id: `PRD-${2101 + i}`,
  name: p.name,
  image: productPhotos[p.photo],
  category: p.category,
  price: p.price,
  stock: p.stock,
  status: p.status,
}));

const channels: Channel[] = ['organic', 'referral', 'social', 'email', 'paid'];
const orderStatuses: OrderStatus[] = ['paid', 'paid', 'paid', 'pending', 'refunded', 'failed'];

export const orders: Order[] = Array.from({ length: 140 }, (_, i) => {
  const c = customers[(i * 5) % customers.length];
  const product = products[i % products.length];
  const placed = new Date();
  placed.setDate(placed.getDate() - Math.floor(rnd() * 40) - 1);
  return {
    id: `ORD-${(7301 + i).toString()}`,
    customerId: c.id,
    customer: c.name,
    item: product.name,
    image: product.image,
    amount: product.price,
    status: orderStatuses[Math.floor(rnd() * orderStatuses.length)],
    channel: channels[i % channels.length],
    date: placed.toISOString().slice(0, 10),
  };
});

/** 120 days of revenue + sessions, ending today so the demo never reads stale. */
const anchor = new Date();
anchor.setHours(12, 0, 0, 0);

export const daily: DayPoint[] = Array.from({ length: 120 }, (_, i) => {
  const d = new Date(anchor);
  d.setDate(d.getDate() - (119 - i));
  const wave = Math.sin(i / 6) * 220 + Math.sin(i / 17) * 340;
  const trend = i * 11;
  return {
    date: d.toISOString().slice(0, 10),
    revenue: Math.round(2100 + trend + wave + rnd() * 180),
    sessions: Math.round(1400 + i * 6 + wave * 0.7 + rnd() * 120),
  };
});

export const traffic: { label: string; value: number; color: string }[] = [
  { label: t('Organic'), value: 41, color: 'var(--chart-1)' },
  { label: t('Referral'), value: 23, color: 'var(--chart-2)' },
  { label: t('Social'), value: 18, color: 'var(--chart-3)' },
  { label: t('Email'), value: 12, color: 'var(--chart-4)' },
  { label: 'Paid', value: 6, color: 'var(--chart-5)' },
];

export const funnel = [
  { label: t('Visited pricing'), value: 18420 },
  { label: t('Started trial'), value: 6120 },
  { label: t('Added a payment method'), value: 2840 },
  { label: t('Converted to Plus'), value: 1490 },
  { label: t('Upgraded to Pro'), value: 412 },
];

export const activity: ActivityItem[] = [
  { id: 'a1', who: 'Noor Haddad', what: t('upgraded to Pro'), when: t('2m ago'), kind: 'upgrade' },
  { id: 'a2', who: 'Kofi Mensah', what: t('created the segment "Late Shift"'), when: t('18m ago'), kind: 'segment' },
  { id: 'a3', who: 'Lena Bauer', what: t('started a Plus trial'), when: t('41m ago'), kind: 'signup' },
  { id: 'a4', who: 'Milo Rossi', what: t('requested a refund on ORD-7355'), when: t('1h ago'), kind: 'refund' },
  { id: 'a5', who: 'Yara Ali', what: t('signed up from a referral'), when: t('2h ago'), kind: 'signup' },
  { id: 'a6', who: 'Payout', what: t('November payout settled — $18,402'), when: t('5h ago'), kind: 'payout' },
];

/** Cohort retention, percent still active by month since signup. */
export const cohorts = [
  { cohort: t('Jun 2026'), size: 1240, retention: [100, 72, 61, 55, 51, 48] },
  { cohort: t('Jul 2026'), size: 1580, retention: [100, 75, 64, 58, 53, 0] },
  { cohort: t('Aug 2026'), size: 1710, retention: [100, 78, 67, 60, 0, 0] },
  { cohort: t('Sep 2026'), size: 1930, retention: [100, 74, 63, 0, 0, 0] },
  { cohort: t('Oct 2026'), size: 2110, retention: [100, 80, 0, 0, 0, 0] },
  { cohort: t('Nov 2026'), size: 2240, retention: [100, 0, 0, 0, 0, 0] },
];

export const plansBreakdown = [
  { label: t('Plus'), value: 612, color: 'var(--chart-1)' },
  { label: t('Pro'), value: 248, color: 'var(--chart-2)' },
  { label: t('Free'), value: 1380, color: 'var(--chart-6)' },
];

/* ---------- team ---------- */

export type Role = 'Owner' | 'Admin' | 'Editor' | 'Viewer';
export type UserStatus = 'active' | 'invited' | 'suspended';
export type TeamUser = {
  id: string;
  /** portrait url; falls back to initials */
  image?: string;
  name: string;
  email: string;
  role: Role;
  status: UserStatus;
  lastActive: string;
};

const teamRoles: { name: string; role: Role; status: UserStatus; lastActive: string }[] = [
  { name: 'Noor Haddad', role: 'Owner', status: 'active', lastActive: '2026-12-16' },
  { name: 'Kofi Mensah', role: 'Admin', status: 'active', lastActive: '2026-12-16' },
  { name: 'Milo Rossi', role: 'Admin', status: 'active', lastActive: '2026-12-15' },
  { name: 'Theo Novak', role: 'Editor', status: 'active', lastActive: '2026-12-15' },
  { name: 'Omar Khan', role: 'Editor', status: 'active', lastActive: '2026-12-12' },
  { name: 'Ravi Silva', role: 'Viewer', status: 'invited', lastActive: '2026-12-09' },
];

export const team: TeamUser[] = teamRoles.map((u, i) => ({
  id: `USR-${(401 + i).toString()}`,
  image: portraitList[i % portraitList.length],
  name: u.name,
  email: `${u.name.toLowerCase().replace(' ', '.')}@gaberx.app`,
  role: u.role,
  status: u.status,
  lastActive: u.lastActive,
}));

/* Calendar: the seeded agenda that sits behind the calendar page. Built from
 * the current month so the page always looks current, and deterministic for a
 * given month. The page merges these with the orders in the store. */
export type CalendarSeedEvent = {
  id: string;
  day: string;
  time: string;
  label: string;
  kind: 'team' | 'review' | 'launch' | 'call';
};

const CALENDAR_TITLES: { label: string; kind: CalendarSeedEvent['kind']; time: string }[] = [
  { label: t('Weekly standup'), kind: 'team', time: '09:30' },
  { label: t('Growth review'), kind: 'review', time: '10:00' },
  { label: t('Design critique'), kind: 'review', time: '11:30' },
  { label: t('Support handover'), kind: 'call', time: '13:00' },
  { label: t('Pricing experiment kickoff'), kind: 'launch', time: '14:30' },
  { label: t('Customer call · Northwind'), kind: 'call', time: '15:00' },
  { label: t('Invoice run'), kind: 'review', time: '16:00' },
  { label: t('Retention deep dive'), kind: 'review', time: '16:30' },
  { label: t('Product sync'), kind: 'team', time: '09:00' },
  { label: t('Onboarding session'), kind: 'call', time: '11:00' },
  { label: t('Release 2.4'), kind: 'launch', time: '12:00' },
  { label: t('Board prep'), kind: 'review', time: '17:00' },
];

export const calendarSeed: CalendarSeedEvent[] = (() => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const out: CalendarSeedEvent[] = [];
  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(year, month, day);
    const weekday = date.getDay();
    if (weekday === 0) continue;
    const count = weekday === 6 ? 1 : day % 3 === 0 ? 3 : 2;
    for (let i = 0; i < count; i += 1) {
      const t = CALENDAR_TITLES[(day * 3 + i * 5) % CALENDAR_TITLES.length];
      out.push({
        id: `CAL-${month}-${day}-${i}`,
        day: `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        time: t.time,
        label: t.label,
        kind: t.kind,
      });
    }
  }
  return out;
})();
