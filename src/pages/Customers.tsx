import { useState } from 'react';
import { Card, Chip, useToast } from '../components/ui';
import DataTable, { type Column } from '../components/DataTable';
import Thumb from '../components/Thumb';
import { customers, type Customer } from '../data/mock';
import { count, fmtDay, money, num, t, tp, type CountForms } from '../i18n';

const CUSTOMER_NOUN: CountForms = { en: ['customer', 'customers'], ar: ['عميل', 'عميلان', 'عملاء', 'عميلاً'] };

const STATUSES = ['all', 'active', 'trialing', 'past_due', 'churned'] as const;
type StatusFilter = (typeof STATUSES)[number];

export default function Customers({ onOpenCustomer }: { onOpenCustomer?: (path: string) => void } = {}) {
  const [status, setStatus] = useState<StatusFilter>('all');
  const toast = useToast();
  const inviteLink = 'https://gaberx.app/invite/gaberx';

  const copyToClipboard = (text: string, done: string) => {
    const fail = tp('Clipboard is blocked here. Copy this link yourself: {link}', { link: text });
    if (!navigator.clipboard?.writeText) { toast(fail); return; }
    navigator.clipboard.writeText(text).then(() => toast(done)).catch(() => toast(fail));
  };


  const rows = status === 'all' ? customers : customers.filter((c) => c.status === status);

  const columns: Column<Customer>[] = [
    {
      key: 'name',
      header: t('Customer'),
      value: (c) => c.name,
      render: (c) => (
        <span style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <Thumb src={c.image} label={c.name} size={34} radius={999} />
          <span className="cell-stack" style={{ minWidth: 0 }}>
            <strong>{c.name}</strong>
            <small className="muted trunc" title={c.email}>{c.email}</small>
          </span>
        </span>
      ),
    },
    { key: 'plan', header: t('Plan'), value: (c) => c.plan, mobileHide: true, render: (c) => t(c.plan) },
    {
      key: 'status',
      header: t('Status'),
      value: (c) => c.status,
      render: (c) => <Chip tone={c.status}>{t(c.status)}</Chip>,
    },
    { key: 'mrr', header: t('MRR'), value: (c) => c.mrr, align: 'end', render: (c) => money(c.mrr) },
    { key: 'purchases', header: t('Purchases'), value: (c) => c.purchases, align: 'end', mobileHide: true, render: (c) => num(c.purchases) },
    {
      key: 'joined',
      header: t('Joined'),
      value: (c) => c.joined,
      mobileHide: true,
      render: (c) => fmtDay(new Date(c.joined)),
    },
  ];

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('Customers')}</h1>
          <p className="page-sub">{tp('{shown} of {total} accounts', { shown: num(rows.length), total: num(customers.length) })}</p>
        </div>
        <button className="btn primary" onClick={() => copyToClipboard(inviteLink, t('Invite link copied to your clipboard.'))}>{t('Invite customer')}</button>
      </div>

      <Card>
        <DataTable
          rows={rows}
          columns={columns}
          rowId={(c) => c.id}
          searchFields={(c) => `${c.name} ${c.email} ${c.id} ${c.plan} ${c.country}`}
          searchPlaceholder={t('Search name, email, plan or ID')}
          pageSize={8}
          csvName="gaberx-customers.csv"
          onRowClick={(c) => onOpenCustomer?.(`customer/${c.id}`)}
          emptyTitle={t('No customers match that search')}
          emptyBody={t('Try a different name, email or ID, or switch the status filter back to All.')}
          toolbar={
            <div className="segmented">
              {STATUSES.map((s) => (
                <button key={s} className={status === s ? 'on' : ''} onClick={() => setStatus(s)}>
                  {s === 'all' ? t('All') : t(s).replace('_', ' ')}
                </button>
              ))}
            </div>
          }
          bulkActions={(ids, clear) => (
            <>
              <button className="btn small" onClick={() => { toast(tp('{n} customers tagged for follow-up.', { n: count(ids.length, CUSTOMER_NOUN) })); clear(); }}>{t('Tag for follow-up')}</button>
              <button className="btn small" onClick={clear}>{t('Clear')}</button>
            </>
          )}
        />
      </Card>
    </div>
  );
}
