import { useMemo, useState } from 'react';
import { Card, Chip, Stat } from '../components/ui';
import DataTable, { type Column } from '../components/DataTable';
import { useStore } from '../store';

type Invoice = {
  id: string;
  orderId: string;
  customer: string;
  amount: number;
  status: string;
  issued: string;
};

const STATUSES = ['all', 'paid', 'pending', 'refunded'] as const;
type StatusFilter = (typeof STATUSES)[number];

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

export default function Invoices({ onOpenOrder }: { onOpenOrder?: (path: string) => void } = {}) {
  const { orders } = useStore();
  const [status, setStatus] = useState<StatusFilter>('all');

  /* Invoices bill from the same order book the Orders page lists, so the two pages
   * can never number the same business differently. */
  const invoices: Invoice[] = useMemo(
    () =>
      orders.map((o) => ({
        id: o.id.replace('ORD', 'INV'),
        orderId: o.id,
        customer: o.customer,
        amount: Math.round(o.amount * 1.05 * 100) / 100,
        status: o.status,
        issued: o.date,
      })),
    [orders],
  );

  const rows = status === 'all' ? invoices : invoices.filter((i) => i.status === status);

  const totals = useMemo(() => {
    const sum = (s: string) => invoices.filter((i) => i.status === s).reduce((t, i) => t + i.amount, 0);
    return { paid: sum('paid'), open: sum('pending'), refunded: sum('refunded') };
  }, [invoices]);

  const columns: Column<Invoice>[] = [
    { key: 'id', header: 'Invoice', value: (i) => i.id, render: (i) => <span className="mono">{i.id}</span> },
    { key: 'customer', header: 'Customer', value: (i) => i.customer },
    { key: 'issued', header: 'Issued', value: (i) => i.issued, mobileHide: true, render: (i) => fmtDate(i.issued) },
    {
      key: 'status',
      header: 'Status',
      value: (i) => i.status,
      render: (i) => <Chip tone={i.status}>{i.status}</Chip>,
    },
    { key: 'order', header: 'Order', value: (i) => i.orderId, mobileHide: true, render: (i) => <span className="mono">{i.orderId}</span> },
    { key: 'amount', header: 'Amount', value: (i) => i.amount, align: 'end', render: (i) => `$${i.amount.toFixed(2)}` },
  ];

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Invoices</h1>
          <p className="page-sub">{rows.length} of {invoices.length} invoices</p>
        </div>
        <button className="btn primary" onClick={() => onOpenOrder?.(`order/${rows[0]?.orderId ?? invoices[0]?.orderId ?? 'ORD-2041'}`)}>
          Open latest order
        </button>
      </div>

      <div className="stat-grid three">
        <div className="stat tone-sage"><Stat label="Collected" value={`$${totals.paid.toFixed(2)}`} /></div>
        <div className="stat tone-butter"><Stat label="Awaiting payment" value={`$${totals.open.toFixed(2)}`} /></div>
        <div className="stat tone-sky"><Stat label="Refunded" value={`$${totals.refunded.toFixed(2)}`} /></div>
      </div>

      <Card>
        <DataTable
          rows={rows}
          columns={columns}
          rowId={(i) => i.id}
          searchFields={(i) => `${i.id} ${i.orderId} ${i.customer} ${i.status}`}
          searchPlaceholder="Search invoice, order or customer"
          pageSize={10}
          csvName="gaberx-invoices.csv"
          onRowClick={(i) => onOpenOrder?.(`order/${i.orderId}`)}
          emptyTitle="No invoices match that filter"
          emptyBody="Switch the status filter back to All, or clear the search."
          toolbar={
            <div className="segmented">
              {STATUSES.map((s) => (
                <button key={s} className={status === s ? 'on' : ''} onClick={() => setStatus(s)}>
                  {s === 'all' ? 'All' : s}
                </button>
              ))}
            </div>
          }
        />
      </Card>
    </div>
  );
}
