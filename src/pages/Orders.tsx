import { deniedReason } from '../lib/access';
import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import Thumb from '../components/Thumb';
import BestSellers from '../components/BestSellers';
import { Card, Chip, EmptyState, ErrorState, Modal, Skeleton, useToast } from '../components/ui';
import { EASE, FadeUp } from '../components/motion';
import { useStore, type Order, type OrderStatus } from '../store';
import { fmtDay, money, num, t, tp } from '../i18n';


const PAGE_SIZE = 8;
const PLANS: Order['plan'][] = ['Starter', 'Growth', 'Business'];
const STATUSES: OrderStatus[] = ['paid', 'pending', 'refunded'];

const PRICE: Record<Order['plan'], number> = { Starter: 9, Growth: 24, Business: 79 };

type Draft = { customer: string; email: string; productId: string; plan: Order['plan']; amount: number; status: OrderStatus; date: string };

const emptyDraft: Draft = { customer: '', email: '', productId: 'PRD-2103', plan: 'Growth', amount: 24, status: 'paid', date: new Date().toISOString().slice(0, 10) };

export default function Orders({ onOpenOrder }: { onOpenOrder?: (path: string) => void } = {}) {
  const { orders, products, addOrder, updateOrder, deleteOrder, status, retry, can, role } = useStore();
  const canEdit = can('orders.edit');
  const canDelete = can('orders.delete');
  const toast = useToast();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | OrderStatus>('all');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Order | null>(null);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [formError, setFormError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Order | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      const hit =
        !q ||
        o.customer.toLowerCase().includes(q) ||
        o.email.toLowerCase().includes(q) ||
        o.id.toLowerCase().includes(q);
      return hit && (filter === 'all' || o.status === filter);
    });
  }, [orders, query, filter]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  /* Ranked from the same orders the table lists, so the tiles can never disagree with
   * the totals under the heading. Photos come from the catalogue where a name matches. */
  const bestSellers = useMemo(() => {
    const map = new Map<string, number>();
    orders.forEach((o) => map.set(o.productId, (map.get(o.productId) ?? 0) + o.amount));
    return [...map.entries()]
      .map(([productId, value]) => {
        const p = products.find((x) => x.id === productId);
        return { id: productId, name: p?.name ?? t('Removed product'), value: Math.round(value * 100) / 100, image: p?.image };
      })
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [orders, products]);
  const bestTotal = Math.round(bestSellers.reduce((a, s) => a + s.value, 0) * 100) / 100;
  const revenue = filtered.filter((o) => o.status === 'paid').reduce((a, o) => a + o.amount, 0);

  const copy = (text: string, label: string) => {
    navigator.clipboard
      ?.writeText(text)
      .then(() => toast(tp('{label} copied.', { label })))
      .catch(() => toast(t('Copy did not work in this browser.')));
  };

  const openCreate = () => {
    setDraft(emptyDraft);
    setFormError(null);
    setCreating(true);
  };

  const openEdit = (o: Order) => {
    setDraft({ customer: o.customer, email: o.email, productId: o.productId, plan: o.plan, amount: o.amount, status: o.status, date: o.date });
    setFormError(null);
    setEditing(o);
  };

  const validate = (d: Draft) => {
    if (!d.customer.trim()) return t('Customer name is required.');
    if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(d.email.trim())) return t('Enter a valid email address.');
    if (!(d.amount > 0)) return t('Amount must be greater than zero.');
    return null;
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate(draft);
    setFormError(err);
    if (err) return;
    if (editing) {
      updateOrder(editing.id, { ...draft, customer: draft.customer.trim(), email: draft.email.trim() });
      toast(tp('Order {id} updated.', { id: editing.id }));
      setEditing(null);
    } else {
      addOrder({ ...draft, customer: draft.customer.trim(), email: draft.email.trim() });
      toast(t('Order created.'));
      setCreating(false);
      setPage(1);
    }
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    deleteOrder(pendingDelete.id);
    toast(tp('Order {id} deleted.', { id: pendingDelete.id }));
    setPendingDelete(null);
  };

  const form = (
    <form onSubmit={save} noValidate className="order-form">
      <label className="field">
        <span>{t('Customer')}</span>
        <input value={draft.customer} onChange={(e) => setDraft({ ...draft, customer: e.target.value })} placeholder={t('Clara Moreau')} />
      </label>
      <label className="field">
        <span>{t('Email')}</span>
        <input value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} placeholder={t('clara@example.com')} />
      </label>
      <label className="field">
        <span>{t('Product')}</span>
        <select value={draft.productId} onChange={(e) => setDraft({ ...draft, productId: e.target.value })}>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </label>
      <div className="field-row">
        <label className="field">
          <span>{t('Plan')}</span>
          <select
            value={draft.plan}
            onChange={(e) => {
              const plan = e.target.value as Order['plan'];
              setDraft({ ...draft, plan, amount: PRICE[plan] });
            }}
          >
            {PLANS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>{t('Amount (USD)')}</span>
          <input
            type="number"
            min={1}
            value={draft.amount}
            onChange={(e) => setDraft({ ...draft, amount: Number(e.target.value) })}
          />
        </label>
      </div>
      <div className="field-row">
        <label className="field">
          <span>{t('Status')}</span>
          <select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as OrderStatus })}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>{t('Date')}</span>
          <input type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
        </label>
      </div>
      {formError && <p className="field-error">{formError}</p>}
      <button type="submit" className="btn primary" style={{ width: '100%', marginTop: 6 }}>
        {editing ? t('Save changes') : t('Create order')}
      </button>
    </form>
  );

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('Orders')}</h1>
          <p className="page-sub">
            {tp('{n} orders · {amount} collected', {
              n: num(filtered.length),
              amount: money(revenue),
            })}
          </p>
        </div>
        <button
          className="btn primary"
          onClick={openCreate}
          disabled={!canEdit}
          title={canEdit ? undefined : deniedReason(role, 'orders.edit', 'create or edit orders')}
        >{t('New order')}</button>
      </div>

      <BestSellers
        title={t('Best sellers')}
        finding={t('Five products carry most of the order revenue in this view.')}
        total={bestTotal}
        totalLabel={t('from five products')}
        items={bestSellers}
        tone="tone-sage"
      />

      <Card lift={false}>
        <div className="table-toolbar">
          <div className="search" style={{ maxWidth: 320 }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <circle cx="11" cy="11" r="6.5" />
              <path d="m16 16 4 4" />
            </svg>
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={t('Search order, customer or email')}
              aria-label={t('Search orders')}
            />
          </div>
          <div className="segmented">
            {(['all', ...STATUSES] as const).map((s) => (
              <button
                key={s}
                className={filter === s ? 'on' : ''}
                onClick={() => {
                  setFilter(s);
                  setPage(1);
                }}
              >
                {s === 'all' ? t('All') : t(s)}
              </button>
            ))}
          </div>
        </div>

        {status === 'loading' && <Skeleton rows={6} />}

        {status === 'error' && (
          <ErrorState message={t('Saved orders could not be read from this browser. You can reset them to the sample set.')} onRetry={retry} />
        )}

        {status === 'ready' && filtered.length === 0 && (
          <EmptyState
            title={orders.length === 0 ? t('No orders yet') : t('No orders match that filter')}
            body={
              orders.length === 0
                ? t('Create the first order and it will show up here and in the overview numbers.')
                : t('Try a different search term or switch the status filter back to All.')
            }
            action={
              <button className="btn primary" onClick={openCreate}>{t('New order')}</button>
            }
          />
        )}

        {status === 'ready' && filtered.length > 0 && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t('Order')}</th>
                  <th>{t('Customer')}</th>
                  <th className="hide-sm">{t('Plan')}</th>
                  <th className="num">{t('Amount')}</th>
                  <th>{t('Status')}</th>
                  <th className="hide-sm">{t('Date')}</th>
                  <th aria-label={t('Actions')} />
                </tr>
              </thead>
              <tbody>
                {rows.map((o, i) => (
                  <motion.tr
                    key={o.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28, delay: i * 0.03, ease: EASE }}
                  >
                    <td>
                      <button className="copy-id" onClick={() => copy(o.id, 'Order ID')} title={t('Click to copy the order ID')}>
                        <strong>{o.id}</strong>
                      </button>
                    </td>
                    <td>
                      <div className="cell-with-thumb">
                        <Thumb label={o.customer} size={34} radius={999} />
                        <div className="cell-stack">
                          <strong>{o.customer}</strong>
                          <span className="muted trunc" title={o.email}>{o.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="hide-sm">{t(o.plan)}</td>
                    <td className="num">{money(o.amount)}</td>
                    <td>
                      <Chip tone={o.status}>{t(o.status)}</Chip>
                    </td>
                    <td className="muted hide-sm">{fmtDay(new Date(o.date))}</td>
                    <td>
                      <div className="row-actions">
                        <button className="link-btn" onClick={() => onOpenOrder?.(`order/${o.id}`)}>{t('View')}</button>
                        <button
                          className="link-btn"
                          onClick={() => openEdit(o)}
                          disabled={!canEdit}
                          title={canEdit ? undefined : deniedReason(role, 'orders.edit', 'edit orders')}
                        >{t('Edit')}</button>
                        <button
                          className="link-btn danger"
                          onClick={() => setPendingDelete(o)}
                          disabled={!canDelete}
                          title={canDelete ? undefined : deniedReason(role, 'orders.delete', 'delete orders')}
                        >{t('Delete')}</button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {status === 'ready' && filtered.length > PAGE_SIZE && (
          <div className="pager">
            <button className="btn" onClick={() => setPage(Math.max(1, current - 1))} disabled={current === 1}>{t('Previous')}</button>
            <div className="pager-nums">
              {Array.from({ length: pages }).map((_, i) => (
                <button key={i} className={`pager-num ${current === i + 1 ? 'on' : ''}`} onClick={() => setPage(i + 1)}>
                  {i + 1}
                </button>
              ))}
            </div>
            <button className="btn" onClick={() => setPage(Math.min(pages, current + 1))} disabled={current === pages}>{t('Next')}</button>
          </div>
        )}
      </Card>

      <Modal
        open={creating || !!editing}
        title={editing ? tp('Edit {name}', { name: editing.id }) : t('New order')}
        onClose={() => {
          setCreating(false);
          setEditing(null);
        }}
      >
        {form}
      </Modal>

      <Modal
        open={!!pendingDelete}
        title={t('Delete this order?')}
        onClose={() => setPendingDelete(null)}
        footer={
          <div className="confirm-actions">
            <button className="btn" onClick={() => setPendingDelete(null)}>{t('Cancel')}</button>
            <button className="btn danger" onClick={confirmDelete}>{t('Delete order')}</button>
          </div>
        }
      >
        <p className="muted" style={{ margin: 0 }}>
          {pendingDelete ? tp('{id} for {customer} will be removed. This cannot be undone.', { id: pendingDelete.id, customer: pendingDelete.customer }) : ''}
        </p>
      </Modal>

      <FadeUp delay={0.1}>
        <p className="muted small-note">{t('Orders are stored in this browser, so your edits survive a reload.')}</p>
      </FadeUp>
    </div>
  );
}
