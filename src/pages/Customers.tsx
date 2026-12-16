import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, Chip, Drawer, EmptyState, useToast } from '../components/ui';
import { EASE } from '../components/motion';
import { customers, orders, type Customer } from '../data/mock';

type SortKey = 'name' | 'plan' | 'mrr' | 'joined' | 'listens';

const PAGE_SIZE = 8;

export default function Customers() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | 'active' | 'trialing' | 'past_due' | 'churned'>('all');
  const [sort, setSort] = useState<{ key: SortKey; dir: 'asc' | 'desc' }>({ key: 'joined', dir: 'desc' });
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Customer | null>(null);
  const toast = useToast();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = customers.filter((c) => {
      const matchesQ =
        !q || c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.id.toLowerCase().includes(q);
      const matchesS = status === 'all' || c.status === status;
      return matchesQ && matchesS;
    });

    const dir = sort.dir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => {
      switch (sort.key) {
        case 'name':
          return a.name.localeCompare(b.name) * dir;
        case 'plan':
          return a.plan.localeCompare(b.plan) * dir;
        case 'mrr':
          return (a.mrr - b.mrr) * dir;
        case 'listens':
          return (a.listens - b.listens) * dir;
        case 'joined':
        default:
          return a.joined.localeCompare(b.joined) * dir;
      }
    });
  }, [query, status, sort]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const toggleSort = (key: SortKey) =>
    setSort((s) => ({ key, dir: s.key === key && s.dir === 'desc' ? 'asc' : 'desc' }));

  const arrow = (key: SortKey) => (sort.key === key ? (sort.dir === 'desc' ? '↓' : '↑') : '');

  const copy = (text: string, label: string) => {
    navigator.clipboard
      ?.writeText(text)
      .then(() => toast(`${label} copied.`))
      .catch(() => toast('Copy did not work in this browser.'));
  };

  const customerOrders = useMemo(
    () => (selected ? orders.filter((o) => o.customerId === selected.id) : []),
    [selected],
  );

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Customers</h1>
          <p className="page-sub">{filtered.length} of {customers.length} accounts</p>
        </div>
        <button className="btn primary" onClick={() => toast('Invite link copied to your clipboard.')}>
          Invite customer
        </button>
      </div>

      <Card>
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
              placeholder="Search name, email or ID"
              aria-label="Search customers"
            />
          </div>

          <div className="segmented">
            {(['all', 'active', 'trialing', 'past_due', 'churned'] as const).map((s) => (
              <button
                key={s}
                className={status === s ? 'on' : ''}
                onClick={() => {
                  setStatus(s);
                  setPage(1);
                }}
              >
                {s === 'all' ? 'All' : s.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 && (
          <EmptyState
            title="No customers match that search"
            body="Try a different name, email or ID, or switch the status filter back to All."
            action={
              <button
                className="btn"
                onClick={() => {
                  setQuery('');
                  setStatus('all');
                  setPage(1);
                }}
              >
                Clear search and filters
              </button>
            }
          />
        )}

        <div className="table-wrap" style={{ display: filtered.length === 0 ? 'none' : undefined }}>
          <table>
            <thead>
              <tr>
                <th className="sortable" aria-sort={sort.key === 'name' ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                  <button type="button" onClick={() => toggleSort('name')}>Customer {arrow('name')}</button>
                </th>
                <th className="sortable hide-sm" aria-sort={sort.key === 'plan' ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                  <button type="button" onClick={() => toggleSort('plan')}>Plan {arrow('plan')}</button>
                </th>
                <th>Status</th>
                <th className="sortable num" aria-sort={sort.key === 'mrr' ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                  <button type="button" onClick={() => toggleSort('mrr')}>MRR {arrow('mrr')}</button>
                </th>
                <th className="sortable num hide-sm" aria-sort={sort.key === 'listens' ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                  <button type="button" onClick={() => toggleSort('listens')}>Listens {arrow('listens')}</button>
                </th>
                <th className="sortable hide-sm" aria-sort={sort.key === 'joined' ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                  <button type="button" onClick={() => toggleSort('joined')}>Joined {arrow('joined')}</button>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c, i) => (
                <motion.tr
                  key={c.id}
                  tabIndex={0}
                  onClick={() => setSelected(c)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelected(c);
                    }
                  }}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: i * 0.03, ease: EASE }}
                >
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className="mini-avatar">{c.name.split(' ').map((p) => p[0]).join('')}</span>
                      <span>
                        <strong style={{ display: 'block' }}>{c.name}</strong>
                        <span className="muted trunc" style={{ fontSize: 11.5 }} title={c.email}>{c.email}</span>
                      </span>
                    </div>
                  </td>
                  <td className="hide-sm">{c.plan}</td>
                  <td>
                    <Chip tone={c.status}>{c.status.replace('_', ' ')}</Chip>
                  </td>
                  <td className="num">${c.mrr}</td>
                  <td className="num hide-sm">{c.listens.toLocaleString('en-US')}</td>
                  <td className="muted hide-sm">
                    {new Date(c.joined).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                </motion.tr>
              ))}

            </tbody>
          </table>
        </div>

        <div className="pagination">
          <span>
            Showing {(current - 1) * PAGE_SIZE + 1}–{Math.min(current * PAGE_SIZE, filtered.length)} of {filtered.length}
          </span>
          <div className="pager">
            <button onClick={() => setPage(current - 1)} disabled={current === 1} aria-label="Previous page">
              ‹
            </button>
            {Array.from({ length: Math.min(6, pages) }, (_, i) => i + 1).map((p) => (
              <button key={p} className={p === current ? 'on' : ''} onClick={() => setPage(p)}>
                {p}
              </button>
            ))}
            <button onClick={() => setPage(current + 1)} disabled={current === pages} aria-label="Next page">
              ›
            </button>
          </div>
        </div>
      </Card>

      <Drawer open={!!selected} title={selected?.name ?? 'Customer'} onClose={() => setSelected(null)}>
        {selected && (
          <>
            <div className="kv">
              <span>ID</span>
              <button className="copy-id" onClick={() => copy(selected.id, 'Customer ID')} title="Click to copy the customer ID">
                <strong>{selected.id}</strong>
              </button>
            </div>
            <div className="kv">
              <span>Email</span>
              <strong>{selected.email}</strong>
            </div>
            <div className="kv">
              <span>Plan</span>
              <strong>{selected.plan}</strong>
            </div>
            <div className="kv">
              <span>Status</span>
              <Chip tone={selected.status}>{selected.status.replace('_', ' ')}</Chip>
            </div>
            <div className="kv">
              <span>Country</span>
              <strong>{selected.country}</strong>
            </div>
            <div className="kv">
              <span>MRR</span>
              <strong>${selected.mrr}</strong>
            </div>
            <div className="kv">
              <span>Listens</span>
              <strong>{selected.listens.toLocaleString('en-US')}</strong>
            </div>

            <h4 style={{ margin: '10px 0 0', fontSize: 14 }}>Recent orders</h4>
            {customerOrders.length === 0 && <p className="muted" style={{ fontSize: 13 }}>No orders yet.</p>}
            {customerOrders.slice(0, 4).map((o) => (
              <div className="kv" key={o.id}>
                <span>{o.id} · {o.item}</span>
                <strong>${o.amount.toFixed(2)}</strong>
              </div>
            ))}

            <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
              <button className="btn primary" style={{ flex: 1 }} onClick={() => toast(`Message sent to ${selected.name.split(' ')[0]}.`)}>
                Message
              </button>
              <button className="btn" style={{ flex: 1 }} onClick={() => toast('Plan change request created.')}>
                Change plan
              </button>
            </div>
          </>
        )}
      </Drawer>
    </div>
  );
}
