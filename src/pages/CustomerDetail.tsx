import { useMemo, useState } from 'react';
import { Card, Chip, Stat, useToast } from '../components/ui';
import { customers, orders } from '../data/mock';
import { fmtDay, money, num, t, tp } from '../i18n';

const TABS = ['Overview', 'Orders', 'Billing', t('Notes')] as const;
type Tab = (typeof TABS)[number];

const fmtDate = (iso: string) =>
  fmtDay(new Date(iso));

export default function CustomerDetail({ id, onOpenOrder }: { id: string; onOpenOrder: (id: string) => void }) {
  const customer = customers.find((c) => c.id === id);
  const [tab, setTab] = useState<Tab>('Overview');
  const toast = useToast();
  const [notes, setNotes] = useState<{ id: string; text: string; at: string }[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(`gaberx-notes-${id}`) ?? '[]');
    } catch {
      return [];
    }
  });
  const [draft, setDraft] = useState('');

  const theirOrders = useMemo(() => orders.filter((o) => o.customerId === id), [id]);
  const paid = theirOrders.filter((o) => o.status === 'paid');
  const lifetime = paid.reduce((s, o) => s + o.amount, 0);

  if (!customer) {
    return (
      <div className="page">
        <div className="page-head">
          <div>
            <h1 className="page-title">{t('Customer not found')}</h1>
            <p className="page-sub">No account matches {id}.</p>
          </div>
          <a className="btn" href="#/customers">{t('Back to customers')}</a>
        </div>
      </div>
    );
  }

  const initials = customer.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2);

  const copy = () => {
    navigator.clipboard
      ?.writeText(customer.id)
      .then(() => toast(t('Customer ID copied.')))
      .catch(() => toast(t('Copy did not work in this browser.')));
  };

  const saveNote = () => {
    const text = draft.trim();
    if (!text) return;
    const next = [{ id: String(Date.now()), text, at: new Date().toISOString() }, ...notes];
    setNotes(next);
    localStorage.setItem(`gaberx-notes-${id}`, JSON.stringify(next));
    setDraft('');
    toast(t('Note saved.'));
  };

  const removeNote = (noteId: string) => {
    const next = notes.filter((n) => n.id !== noteId);
    setNotes(next);
    localStorage.setItem(`gaberx-notes-${id}`, JSON.stringify(next));
  };

  return (
    <div className="page">
      <div className="detail-head">
        {customer.image ? (
          <img className="avatar xl avatar-img" src={customer.image} alt="" width={56} height={56} />
        ) : (
          <div className="avatar xl" aria-hidden="true">{initials}</div>
        )}
        <div className="detail-id">
          <div className="detail-title-row">
            <h1 className="page-title">{customer.name}</h1>
            <Chip tone={customer.status}>{t(customer.status)}</Chip>
          </div>
          <p className="page-sub">
            {customer.email} · {customer.country}
          </p>
          <button className="id-chip" onClick={copy} title={t('Copy customer ID')}>
            {customer.id}
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <rect x="9" y="9" width="11" height="11" rx="2.5" />
              <path d="M15 5.5A2.5 2.5 0 0 0 12.5 3h-7A2.5 2.5 0 0 0 3 5.5v7A2.5 2.5 0 0 0 5.5 15" />
            </svg>
          </button>
        </div>
        <div className="detail-actions">
          <a className="btn" href="#/customers">{t('Back')}</a>
          <button className="btn" onClick={() => toast(tp('Draft email to {email} opened.', { email: customer.email }))}>{t('Email')}</button>
          <button className="btn primary" onClick={() => toast(t('Plan change request sent for approval.'))}>{t('Change plan')}</button>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat tone-sage"><Stat label={t('Monthly revenue')} value={money(customer.mrr)} /></div>
        <div className="stat tone-peach"><Stat label={t('Lifetime paid')} value={money(lifetime)} /></div>
        <div className="stat tone-butter"><Stat label={t('Orders')} value={theirOrders.length} /></div>
        <div className="stat tone-sky"><Stat label={t('Purchases')} value={num(customer.purchases)} /></div>
      </div>

      <div className="segmented tabs" role="tablist" aria-label={t('Customer sections')}>
        {TABS.map((tb) => (
          <button key={tb} role="tab" aria-selected={tab === tb} className={tab === tb ? 'on' : ''} onClick={() => setTab(tb)}>
            {tb}
          </button>
        ))}
      </div>

      {tab === 'Overview' && (
        <div className="two-col">
          <Card title={t('Account')}>
            <dl className="deflist">
              <div><dt>{t('Plan')}</dt><dd>{customer.plan}</dd></div>
              <div><dt>{t('Status')}</dt><dd>{customer.status.replace('_', ' ')}</dd></div>
              <div><dt>{t('Country')}</dt><dd>{customer.country}</dd></div>
              <div><dt>{t('Joined')}</dt><dd>{fmtDate(customer.joined)}</dd></div>
              <div><dt>{t('Email')}</dt><dd>{customer.email}</dd></div>
              <div><dt>{t('Customer ID')}</dt><dd>{customer.id}</dd></div>
            </dl>
          </Card>
          <Card title={t('Recent orders')}>
            {theirOrders.length === 0 ? (
              <p className="muted-note">{t('No orders yet.')}</p>
            ) : (
              <ul className="mini-list">
                {theirOrders.slice(0, 4).map((o) => (
                  <li key={o.id}>
                    <button className="mini-row" onClick={() => onOpenOrder(o.id)}>
                      <span>
                        <strong>{o.item}</strong>
                        <small>{o.id} · {fmtDate(o.date)}</small>
                      </span>
                      <span className="mini-amount">{money(o.amount)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}

      {tab === 'Orders' && (
        <Card>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t('Order')}</th>
                  <th>{t('Item')}</th>
                  <th>{t('Date')}</th>
                  <th>{t('Status')}</th>
                  <th className="num">{t('Amount')}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {theirOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="mono">{o.id}</td>
                    <td>{o.item}</td>
                    <td>{fmtDate(o.date)}</td>
                    <td><Chip tone={o.status}>{t(o.status)}</Chip></td>
                    <td className="num">{money(o.amount)}</td>
                    <td className="num">
                      <button className="btn small" onClick={() => onOpenOrder(o.id)}>{t('View')}</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === 'Billing' && (
        <div className="two-col">
          <Card title={t('Current plan')}>
            <dl className="deflist">
              <div><dt>{t('Plan')}</dt><dd>{customer.plan}</dd></div>
              <div><dt>{t('Billing')}</dt><dd>{t('Monthly')}</dd></div>
              <div><dt>{t('Next charge')}</dt><dd>{money(customer.mrr)}</dd></div>
              <div><dt>{t('Payment method')}</dt><dd>{t('Card ending 4242')}</dd></div>
            </dl>
          </Card>
          <Card title={t('Invoices')}>
            {paid.length === 0 ? (
              <p className="muted-note">{t('No paid invoices yet.')}</p>
            ) : (
              <ul className="mini-list">
                {paid.slice(0, 5).map((o) => (
                  <li key={o.id}>
                    <button className="mini-row" onClick={() => onOpenOrder(o.id)}>
                      <span>
                        <strong>Invoice {o.id}</strong>
                        <small>{fmtDate(o.date)}</small>
                      </span>
                      <span className="mini-amount">{money(o.amount)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}

      {tab === t('Notes') && (
        <Card title={t('Internal notes')}>
          <div className="note-form">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={t('Add a note only your team can see')}
              rows={3}
            />
            <button className="btn primary" onClick={saveNote} disabled={!draft.trim()}>{t('Save note')}</button>
          </div>
          {notes.length === 0 ? (
            <p className="muted-note">{t('No notes yet.')}</p>
          ) : (
            <ul className="note-list">
              {notes.map((n) => (
                <li key={n.id}>
                  <p>{n.text}</p>
                  <div className="note-meta">
                    <span>{fmtDate(n.at)}</span>
                    <button className="link-btn" onClick={() => removeNote(n.id)}>{t('Delete')}</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </div>
  );
}
