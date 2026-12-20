import { useMemo, useState } from 'react';
import { Card, Chip, Stat } from '../components/ui';
import DataTable, { type Column } from '../components/DataTable';
import { useStore } from '../store';
import { fmtDay, money, num, t, tp } from '../i18n';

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
  fmtDay(new Date(iso));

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
    { key: 'id', header: t('Invoice'), value: (i) => i.id, render: (i) => <span className="mono">{i.id}</span> },
    { key: 'customer', header: t('Customer'), value: (i) => i.customer },
    { key: 'issued', header: t('Issued'), value: (i) => i.issued, mobileHide: true, render: (i) => fmtDate(i.issued) },
    {
      key: 'status',
      header: t('Status'),
      value: (i) => i.status,
      render: (i) => <Chip tone={i.status}>{t(i.status)}</Chip>,
    },
    { key: 'order', header: t('Order'), value: (i) => i.orderId, mobileHide: true, render: (i) => <span className="mono">{i.orderId}</span> },
    { key: 'amount', header: t('Amount'), value: (i) => i.amount, align: 'end', render: (i) => money(i.amount) },
  ];

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('Invoices')}</h1>
          <p className="page-sub">{tp('{shown} of {total} invoices', { shown: num(rows.length), total: num(invoices.length) })}</p>
        </div>
        <button className="btn primary" onClick={() => onOpenOrder?.(`order/${rows[0]?.orderId ?? invoices[0]?.orderId ?? 'ORD-2041'}`)}>{t('Open latest order')}</button>
      </div>

      <div className="stat-grid three">
        <div className="stat tone-sage"><Stat label={t('Collected')} value={money(totals.paid)} /></div>
        <div className="stat tone-butter"><Stat label={t('Awaiting payment')} value={money(totals.open)} /></div>
        <div className="stat tone-sky"><Stat label={t('Refunded')} value={money(totals.refunded)} /></div>
      </div>

      <Card>
        <DataTable
          rows={rows}
          columns={columns}
          rowId={(i) => i.id}
          searchFields={(i) => `${i.id} ${i.orderId} ${i.customer} ${i.status}`}
          searchPlaceholder={t('Search invoice, order or customer')}
          pageSize={10}
          csvName="gaberx-invoices.csv"
          onRowClick={(i) => onOpenOrder?.(`order/${i.orderId}`)}
          emptyTitle={t('No invoices match that filter')}
          emptyBody={t('Switch the status filter back to All, or clear the search.')}
          toolbar={
            <div className="segmented">
              {STATUSES.map((s) => (
                <button key={s} className={status === s ? 'on' : ''} onClick={() => setStatus(s)}>
                  {s === 'all' ? t('All') : t(s)}
                </button>
              ))}
            </div>
          }
        />
      </Card>
    </div>
  );
}
