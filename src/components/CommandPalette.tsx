import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { customers } from '../data/mock';
import { useStore } from '../store';
import type { Route } from '../App';
import { canOpen } from '../lib/access';
import { DUR, EASE } from './motion';
import { money, t } from '../i18n';

type Item = { id: string; label: string; hint?: string; group: string; cap?: string; run: () => void };

export default function CommandPalette({
  open,
  onClose,
  onNavigate,
  onToggleTheme,
}: {
  open: boolean;
  onClose: () => void;
  onNavigate: (r: Route) => void;
  onToggleTheme: () => void;
}) {
  const { orders, signOut, role, roles } = useStore();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActive(0);
    const t = setTimeout(() => inputRef.current?.focus(), 40);
    return () => clearTimeout(t);
  }, [open]);

  const items = useMemo<Item[]>(() => {
    const reachable = (item: Item) => !item.cap || canOpen(roles, role, item.cap);
    const pages: Item[] = [
      { id: 'go-overview', label: t('Overview'), group: t('Go to'), run: () => onNavigate('overview') },
      { id: 'go-analytics', label: t('Analytics'), group: t('Go to'), run: () => onNavigate('analytics') },
      { id: 'go-customers', label: t('Customers'), group: t('Go to'), cap: 'customers', run: () => onNavigate('customers') },
      { id: 'go-orders', label: t('Orders'), group: t('Go to'), cap: 'orders', run: () => onNavigate('orders') },
      { id: 'go-settings', label: t('Settings'), group: t('Go to'), run: () => onNavigate('settings') },
    ];
    const actions: Item[] = [
      { id: 'do-theme', label: t('Toggle light and dark theme'), group: 'Actions', run: onToggleTheme },
      { id: 'do-order', label: t('Open orders to create one'), hint: t('New order'), group: 'Actions', cap: 'orders', run: () => onNavigate('orders') },
      { id: 'do-signout', label: t('Sign out'), group: 'Actions', run: signOut },
    ];
    const people: Item[] = customers.map((c) => ({
      id: c.id,
      label: c.name,
      hint: `${c.email} · ${t(c.plan)}`,
      group: 'Customers',
      cap: 'customers',
      run: () => onNavigate('customers'),
    }));
    const orderItems: Item[] = orders.map((o) => ({
      id: o.id,
      label: `${o.id} · ${o.customer}`,
      hint: `${t(o.plan)} · ${money(o.amount)} · ${t(o.status)}`,
      group: 'Orders',
      cap: 'orders',
      run: () => onNavigate('orders'),
    }));

    const pages_ = pages.filter(reachable);
    const actions_ = actions.filter(reachable);
    const people_ = people.filter(reachable);
    const orderItems_ = orderItems.filter(reachable);

    const needle = query.trim().toLowerCase();
    if (!needle) return [...pages_, ...actions_, ...people_.slice(0, 4), ...orderItems_.slice(0, 4)];
    return [...pages_, ...actions_, ...people_, ...orderItems_]
      .filter((i) => `${i.label} ${i.hint ?? ''} ${i.group}`.toLowerCase().includes(needle))
      .slice(0, 10);
  }, [query, orders, onNavigate, onToggleTheme, signOut, role, roles]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  const commit = (item: Item | undefined) => {
    if (!item) return;
    item.run();
    onClose();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === t('ArrowDown')) {
      e.preventDefault();
      setActive((a) => (items.length ? (a + 1) % items.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => (items.length ? (a - 1 + items.length) % items.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      commit(items[active]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  let lastGroup = '';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="cmdk-scrim"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: DUR.fast }}
        >
          <motion.div
            className="cmdk"
            role="dialog"
            aria-modal="true"
            aria-label={t('Command palette')}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: -10, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.99 }}
            transition={{ duration: DUR.base, ease: EASE }}
            onKeyDown={onKeyDown}
          >
            <div className="cmdk-input">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                <circle cx="11" cy="11" r="6.5" />
                <path d="m16 16 4 4" />
              </svg>
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('Jump to a page, find a customer or an order, run an action')}
                aria-label={t('Command palette search')}
                role="combobox"
                aria-expanded="true"
                aria-controls="cmdk-list"
                aria-activedescendant={items[active]?.id}
              />
              <kbd>{t('esc')}</kbd>
            </div>

            <div className="cmdk-list" id="cmdk-list" role="listbox">
              {items.length === 0 && <p className="cmdk-empty">{t('Nothing matches that.')}</p>}
              {items.map((item, i) => {
                const header = item.group !== lastGroup ? item.group : '';
                lastGroup = item.group;
                return (
                  <div key={item.id}>
                    {header && <div className="cmdk-group">{header}</div>}
                    <button
                      id={item.id}
                      role="option"
                      aria-selected={i === active}
                      className={`cmdk-item ${i === active ? 'on' : ''}`}
                      onMouseEnter={() => setActive(i)}
                      onClick={() => commit(item)}
                    >
                      <span className="cmdk-label">{item.label}</span>
                      {item.hint && <span className="cmdk-hint">{item.hint}</span>}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="cmdk-foot">
              <span>
                <kbd>↑</kbd>
                <kbd>↓</kbd> to move
              </span>
              <span>
                <kbd>↵</kbd> to select
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
