import { useState } from 'react';
import { Card, Chip, useToast } from '../components/ui';
import DataTable, { type Column } from '../components/DataTable';
import Thumb from '../components/Thumb';
import { customers, type Customer } from '../data/mock';

const STATUSES = ['all', 'active', 'trialing', 'past_due', 'churned'] as const;
type StatusFilter = (typeof STATUSES)[number];

export default function Customers({ onOpenCustomer }: { onOpenCustomer?: (path: string) => void } = {}) {
  const [status, setStatus] = useState<StatusFilter>('all');
  const toast = useToast();
  const inviteLink = 'https://gaberx.app/invite/gaberx';

  const copyToClipboard = (text: string, done: string) => {
    const fail = `Clipboard is blocked here. Copy this link yourself: ${text}`;
    if (!navigator.clipboard?.writeText) { toast(fail); return; }
    navigator.clipboard.writeText(text).then(() => toast(done)).catch(() => toast(fail));
  };


  const rows = status === 'all' ? customers : customers.filter((c) => c.status === status);

  const columns: Column<Customer>[] = [
    {
      key: 'name',
      header: 'Customer',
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
    { key: 'plan', header: 'Plan', value: (c) => c.plan, mobileHide: true },
    {
      key: 'status',
      header: 'Status',
      value: (c) => c.status,
      render: (c) => <Chip tone={c.status}>{c.status.replace('_', ' ')}</Chip>,
    },
    { key: 'mrr', header: 'MRR', value: (c) => c.mrr, align: 'end', render: (c) => `$${c.mrr}` },
    { key: 'purchases', header: 'Purchases', value: (c) => c.purchases, align: 'end', mobileHide: true, render: (c) => c.purchases.toLocaleString('en-US') },
    {
      key: 'joined',
      header: 'Joined',
      value: (c) => c.joined,
      mobileHide: true,
      render: (c) => new Date(c.joined).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    },
  ];

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Customers</h1>
          <p className="page-sub">{rows.length} of {customers.length} accounts</p>
        </div>
        <button className="btn primary" onClick={() => copyToClipboard(inviteLink, 'Invite link copied to your clipboard.')}>
          Invite customer
        </button>
      </div>

      <Card>
        <DataTable
          rows={rows}
          columns={columns}
          rowId={(c) => c.id}
          searchFields={(c) => `${c.name} ${c.email} ${c.id} ${c.plan} ${c.country}`}
          searchPlaceholder="Search name, email, plan or ID"
          pageSize={8}
          csvName="gaberx-customers.csv"
          onRowClick={(c) => onOpenCustomer?.(`customer/${c.id}`)}
          emptyTitle="No customers match that search"
          emptyBody="Try a different name, email or ID, or switch the status filter back to All."
          toolbar={
            <div className="segmented">
              {STATUSES.map((s) => (
                <button key={s} className={status === s ? 'on' : ''} onClick={() => setStatus(s)}>
                  {s === 'all' ? 'All' : s.replace('_', ' ')}
                </button>
              ))}
            </div>
          }
          bulkActions={(ids, clear) => (
            <>
              <button className="btn small" onClick={() => { toast(`${ids.length} customers tagged for follow-up.`); clear(); }}>
                Tag for follow-up
              </button>
              <button className="btn small" onClick={clear}>Clear</button>
            </>
          )}
        />
      </Card>
    </div>
  );
}
