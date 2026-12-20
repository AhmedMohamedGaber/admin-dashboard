/* One place for who may do what.
 *
 * The permission vocabulary is the one the Permissions page already edits, so a
 * change made there takes effect here without a second list to keep in sync.
 * Routes are checked by <RouteGuard>, actions by the store, and the buttons in
 * the pages only mirror what those two already refuse. */

import type { Role } from '../store';
import { t, tp } from '../i18n';
import { AR } from '../i18n-ar';

export const ROUTE_CAP: Record<string, string> = {
  orders: 'orders.view',
  order: 'orders.view',
  invoices: 'invoices.view',
  products: 'products.view',
  customers: 'customers.view',
  customer: 'customers.view',
  team: 'team.view',
  roles: 'team.view',
  /* Money and plans belong to the account holder: an admin runs the store, not the bill. */
  billing: 'settings.edit',
  pricing: 'settings.edit',
};

/* A role's name is displayed in the reader's language, and the seeded roles carry a
 * translated name while the signed-in role is stored as its English key. Match either
 * side, in either direction, or every permission check fails once the UI is Arabic. */
export function permsOf(roles: Role[], roleName: string): string[] {
  const wanted = new Set([roleName, t(roleName)]);
  return roles.find((r) => wanted.has(r.name) || wanted.has(t(r.name)))?.perms ?? [];
}

export function canOpen(roles: Role[], roleName: string, route: string): boolean {
  const cap = ROUTE_CAP[route];
  if (!cap) return true;
  return permsOf(roles, roleName).includes(cap);
}

/** The same check the guard makes, applied to a list, so navigation only offers
 *  what a role can actually open. Sidebar, phone tabs and the command palette all
 *  read from this one function. */
export function visibleNav<T extends { id: string }>(roles: Role[], roleName: string, items: T[]): T[] {
  return items.filter((item) => canOpen(roles, roleName, item.id));
}

export function routeLabel(route: string): string {
  const labels: Record<string, string> = {
    orders: 'Orders',
    order: 'Order detail',
    invoices: 'Invoices',
    products: 'Products',
    customers: 'Customers',
    customer: 'Customer',
    team: 'Users and roles',
    roles: 'Permissions',
    billing: 'Billing',
    pricing: 'Pricing and plans',
  };
  return t(labels[route] ?? route);
}

/** A stored role name may be an English key or an Arabic name written by an older seed.
 *  This maps either back to the key, so the seed can hold keys and every render can
 *  translate, while a value already stored in the browser still lands on the same role. */
const ROLE_REVERSE = new Map(Object.entries(AR).map(([en, ar]) => [ar, en]));
export const roleKey = (name: string): string => ROLE_REVERSE.get(name) ?? name;

/** One sentence a page can show when a role cannot use an action, so a disabled
 *  control always says why instead of doing nothing. */
export function deniedReason(role: string, cap: string, action: string): string {
  return tp(
    'Signed in as {role}, which cannot {action}. That needs the {cap} permission, and a role that has it can grant it on the Permissions page.',
    { role: t(role), action: t(action), cap: `\u2066${cap}\u2069` },
  );
}
