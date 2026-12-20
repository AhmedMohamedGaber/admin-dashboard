import { useMemo, useState } from 'react';
import { useStore } from '../store';
import { count, fmtDay, fmtDayMonth, money, moneyCompact, num, t, tp } from '../i18n';

// The seeded orders cover eight days, so the ranges are built to that span:
// a filter that cannot change the numbers is a lie on a demo page.
const ORDER_NOUN = { en: ['order', 'orders'], ar: ['طلب', 'طلبان', 'طلبات', 'طلباً'] } as const;
const PAID_NOUN = { en: ['paid order', 'paid orders'], ar: ['طلب مدفوع', 'طلبان مدفوعان', 'طلبات مدفوعة', 'طلباً مدفوعاً'] } as const;

const RANGES = [
  { id: '3', label: t('Last 3 days'), days: 3 },
  { id: '6', label: t('Last 6 days'), days: 6 },
  { id: 'all', label: t('All orders'), days: 0 },
] as const;

const day = (iso: string) => new Date(`${iso}T00:00:00`).getTime();
const DAY_MS = 86_400_000;

export default function Reports() {
  const { orders } = useStore();
  const [range, setRange] = useState<(typeof RANGES)[number]['id']>('all');

  const asOf = useMemo(
    () => orders.reduce((latest, o) => (o.date > latest ? o.date : latest), orders[0]?.date ?? '2026-01-01'),
    [orders],
  );

  const days = RANGES.find((r) => r.id === range)!.days;

  const inRange = useMemo(() => {
    if (!days) return orders;
    const from = day(asOf) - (days - 1) * DAY_MS;
    return orders.filter((o) => day(o.date) >= from && day(o.date) <= day(asOf));
  }, [orders, days, asOf]);

  const paid = inRange.filter((o) => o.status === 'paid');
  const refunded = inRange.filter((o) => o.status === 'refunded');
  const revenue = paid.reduce((n, o) => n + o.amount, 0);
  const refundedValue = refunded.reduce((n, o) => n + o.amount, 0);
  const aov = paid.length ? revenue / paid.length : 0;

  // Revenue by day, computed from the orders themselves. The seeded data covers
  // eight days, so bucketing by month would draw a single bar.
  const months = useMemo(() => {
    const buckets = new Map<string, number>();
    for (const o of paid) {
      const key = o.date;
      buckets.set(key, (buckets.get(key) ?? 0) + o.amount);
    }
    return [...buckets.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [paid]);
  const labelStep = Math.max(1, Math.ceil(months.length / 9));

  const peak = Math.max(1, ...months.map(([, v]) => v));

  const byPlan = useMemo(() => {
    const map = new Map<string, { count: number; revenue: number }>();
    for (const o of paid) {
      const cur = map.get(o.plan) ?? { count: 0, revenue: 0 };
      map.set(o.plan, { count: cur.count + 1, revenue: cur.revenue + o.amount });
    }
    return [...map.entries()].sort((a, b) => b[1].revenue - a[1].revenue);
  }, [paid]);

  const exportCsv = () => {
    const header = 'id,customer,plan,amount,status,date';
    const rows = inRange.map((o) => [o.id, o.customer, o.plan, o.amount, o.status, o.date].join(','));
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gaberx-report-${range}d.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('Reports')}</h1>
          <p className="page-sub">
            {tp(t('{n} orders to {date} · every number here is computed from the seeded orders, not typed in'), {
              n: num(inRange.length),
              date: fmtDay(new Date(asOf)),
            })}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-full bg-surface-2 p-1">
            {RANGES.map((r) => (
              <button
                key={r.id}
                onClick={() => setRange(r.id)}
                aria-pressed={range === r.id}
                className={`border-0 rounded-full px-3 py-1 text-[12px] font-semibold ${range === r.id ? 'bg-surface text-ink shadow-soft' : 'bg-transparent text-muted'}`}
              >
                {r.label}
              </button>
            ))}
          </div>
          <button onClick={exportCsv} className="btn-ink rounded-full px-3 py-1.5 text-[12px] font-semibold">{t('Export CSV')}</button>
        </div>
      </div>

      <div className="mb-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: t('Revenue'), value: money(revenue), note: count(paid.length, PAID_NOUN) },
          { label: t('Average order'), value: money(aov), note: t('paid orders only') },
          { label: t('Refunded'), value: money(refundedValue), note: tp(t('{n} refunds'), { n: num(refunded.length) }) },
          { label: t('Orders'), value: String(inRange.length), note: tp(t('{n} pending'), { n: num(inRange.length - paid.length - refunded.length) }) },
        ].map((c) => (
          <div key={c.label} className="rounded-[16px] border border-line bg-surface p-3">
            <div className="text-[11.5px] font-semibold uppercase tracking-wide text-muted">{c.label}</div>
            <div className="text-[20px] font-bold text-ink">{c.value}</div>
            <div className="text-[11.5px] text-muted">{c.note}</div>
          </div>
        ))}
      </div>

      <div className="grid items-start gap-3 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 rounded-[18px] border border-line bg-surface p-3">
          <div className="mb-2 flex items-baseline justify-between gap-2">
            <div className="text-[13px] font-semibold text-ink">{t('Revenue by day')}</div>
            <div className="text-[11.5px] text-muted">{tp(t('paid orders, {n} days'), { n: num(months.length) })}</div>
          </div>
          <div className="flex items-baseline justify-between gap-2 text-[10.5px] text-muted">
            <span>{tp('peak {v}', { v: moneyCompact(peak) })}</span>
            <span>{t('hover a bar for its day')}</span>
          </div>
          <div className="report-bars flex h-[190px] items-end gap-2">
            {months.map(([key, value], i) => (
              <div key={key} className="flex min-w-0 flex-1 flex-col items-center gap-1">
                <div
                  className="w-full rounded-t-[6px] bg-accent"
                  style={{ height: `${Math.max(4, (value / peak) * 140)}px` }}
                  role="img"
                  title={`${fmtDayMonth(new Date(key))}: ${money(value)}`}
                  aria-label={`${fmtDayMonth(new Date(key))}: ${money(value)}`}
                />
                <div className="text-[10.5px] text-muted">{i % labelStep === 0 ? num(new Date(key).getDate()) : ''}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="min-w-0 rounded-[18px] border border-line bg-surface p-3">
          <div className="mb-2 text-[13px] font-semibold text-ink">{t('Revenue by plan')}</div>
          <div className="grid gap-2">
            {byPlan.map(([plan, v]) => {
              const share = revenue ? Math.round((v.revenue / revenue) * 100) : 0;
              return (
                <div key={plan}>
                  <div className="flex items-baseline justify-between gap-2 text-[12px]">
                    <span className="font-semibold text-ink">{plan}</span>
                    <span className="text-muted">
                      {money(v.revenue)} · {share}%
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-2">
                    <div className="h-full rounded-full bg-accent" style={{ width: `${share}%` }} />
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted">{count(v.count, ORDER_NOUN)}</div>
                </div>
              );
            })}
            {byPlan.length === 0 && <p className="m-0 text-[12px] text-muted">{t('No paid orders in this range.')}</p>}
          </div>
        </div>
      </div>

      <div className="mt-3 overflow-hidden rounded-[18px] border border-line bg-surface">
        <div className="flex items-center justify-between px-3 py-2">
          <div className="text-[13px] font-semibold text-ink">{t('Orders in range')}</div>
          <div className="text-[11.5px] text-muted">{t('newest first')}</div>
        </div>
        <div className="table-wrap max-h-[280px] overflow-y-auto">
          <table className="w-full border-collapse text-[12.5px]">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wide text-muted">
                <th className="border-t border-line px-3 py-1.5 font-semibold">{t('Order')}</th>
                <th className="border-t border-line px-3 py-1.5 font-semibold">{t('Customer')}</th>
                <th className="border-t border-line px-3 py-1.5 font-semibold">{t('Plan')}</th>
                <th className="border-t border-line px-3 py-1.5 font-semibold">{t('Amount')}</th>
                <th className="border-t border-line px-3 py-1.5 font-semibold">{t('Status')}</th>
                <th className="border-t border-line px-3 py-1.5 font-semibold">{t('Date')}</th>
              </tr>
            </thead>
            <tbody>
              {[...inRange]
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((o) => (
                  <tr key={o.id} className="border-t border-line">
                    <td className="px-3 py-1.5 font-semibold text-ink">{o.id}</td>
                    <td className="px-3 py-1.5 text-muted">{o.customer}</td>
                    <td className="px-3 py-1.5 text-ink">{o.plan}</td>
                    <td className="px-3 py-1.5 text-ink">{money(o.amount)}</td>
                    <td className="px-3 py-1.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          o.status === 'paid'
                            ? 'bg-[#e4f1e8] text-[#2f7a53]'
                            : o.status === 'pending'
                              ? 'bg-surface-2 text-ink'
                              : 'bg-surface-2 text-muted'
                        }`}
                      >
                        {t(o.status)}
                      </span>
                    </td>
                    <td className="px-3 py-1.5 text-muted">{fmtDay(new Date(o.date))}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
