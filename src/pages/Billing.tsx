import { useMemo } from 'react';
import { useStore } from '../store';
import { PLANS } from '../data/plans';
import { count, fmtDay, money, num, t, tp } from '../i18n';

const INVOICE = { en: ['invoice', 'invoices'], ar: ['فاتورة', 'فاتورتين', 'فواتير', 'فاتورة'] } as const;

const INVOICES = [
  { id: 'INV-2041', day: '2026-12-01', amount: 432, status: 'paid' },
  { id: 'INV-2040', day: '2026-11-01', amount: 432, status: 'paid' },
  { id: 'INV-2039', day: '2026-10-01', amount: 384, status: 'paid' },
  { id: 'INV-2038', day: '2026-09-01', amount: 384, status: 'paid' },
  { id: 'INV-2037', day: '2026-08-01', amount: 336, status: 'refunded' },
  { id: 'INV-2036', day: '2026-07-01', amount: 336, status: 'paid' },
];


export default function Billing() {
  const { billing, setBilling } = useStore();
  const plan = PLANS.find((p) => p.id === billing.plan) ?? PLANS[1];

  const monthly = useMemo(() => plan.seat * billing.seats, [plan, billing.seats]);
  const charged = billing.cycle === 'annual' ? Math.round(monthly * 12 * 0.8) : monthly;
  const saved = billing.cycle === 'annual' ? monthly * 12 - charged : 0;

  const download = (inv: (typeof INVOICES)[number]) => {
    const lines = [
      tp('GaberX invoice {id}', { id: inv.id }),
      tp('Issued {date}', { date: inv.day }),
      tp('Plan {plan} · {seats} seats · {cycle}', {
        plan: t(plan.name),
        seats: num(billing.seats),
        cycle: t(billing.cycle === 'monthly' ? 'Monthly' : 'Annual'),
      }),
      tp('Amount {amount}', { amount: money(inv.amount) }),
      tp('Status {status}', { status: t(inv.status) }),
      '',
      t('This receipt is generated in the browser from the seeded data.'),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${inv.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('Billing')}</h1>
          <p className="page-sub">
            {tp('{plan} plan · {seats} seats · {cycle} · changes are saved in this browser', {
              plan: t(plan.name),
              seats: num(billing.seats),
              cycle: billing.cycle === 'annual' ? t('billed yearly') : t('billed monthly'),
            })}
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-full bg-surface-2 p-1">
          {(['monthly', 'annual'] as const).map((c) => (
            <button
              key={c}
              onClick={() => setBilling({ cycle: c })}
              aria-pressed={billing.cycle === c}
              className={`border-0 rounded-full px-3 py-1 text-[12px] font-semibold ${billing.cycle === c ? 'bg-surface text-ink shadow-soft' : 'bg-transparent text-muted'}`}
            >
              {c === 'monthly' ? t('Monthly') : t('Annual −20%')}
            </button>
          ))}
        </div>
      </div>

      <div className="grid items-start gap-3 lg:grid-cols-[1fr_300px]">
        <div className="min-w-0 grid gap-3">
          <div className="rounded-[18px] border border-line bg-surface p-3">
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <div className="text-[12px] font-semibold uppercase tracking-wide text-muted">{t('Current plan')}</div>
                <div className="text-[17px] font-bold text-ink">{t(plan.name)}</div>
                <div className="text-[12px] text-muted">{t(plan.blurb)}</div>
              </div>
              <div className="text-right">
                <div className="text-[22px] font-bold text-ink">{money(charged)}</div>
                <div className="text-[11.5px] text-muted">{billing.cycle === 'annual' ? t('per year') : t('per month')}</div>
                {saved > 0 && <div className="text-[11.5px] font-semibold text-[#3f9d6b]">{tp('saves {amount} a year', { amount: money(saved) })}</div>}
              </div>
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              {PLANS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setBilling({ plan: p.id })}
                  aria-pressed={billing.plan === p.id}
                  className={`rounded-[14px] border p-2.5 text-left transition ${
                    billing.plan === p.id ? 'border-accent bg-surface-2' : 'border-line bg-surface hover:border-accent-soft'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-1">
                    <span className="text-[13px] font-semibold text-ink">{t(p.name)}</span>
                    <span className="text-[12px] text-muted">{tp('{price} / seat', { price: money(p.seat) })}</span>
                  </div>
                  <ul className="mt-1.5 m-0 grid gap-0.5 p-0 text-[11.5px] text-muted">
                    {p.perks.map((perk) => (
                      <li key={perk} className="list-none">
                        {t(perk)}
                      </li>
                    ))}
                  </ul>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-[18px] border border-line bg-surface p-3">
            <div className="mb-2 flex items-baseline justify-between gap-2">
              <div className="text-[13px] font-semibold text-ink">{t('Seats')}</div>
              <div className="text-[12px] text-muted">
                {tp('{seats} of {max} seats · {amount} a month', { seats: num(billing.seats), max: num(25), amount: money(monthly) })}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setBilling({ seats: Math.max(1, billing.seats - 1) })}
                className="h-8 w-8 rounded-full border border-line bg-surface-2 text-[15px] font-bold text-ink"
                aria-label={t('Remove a seat')}
              >
                −
              </button>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2">
                <div className="h-full rounded-full bg-accent" style={{ width: `${Math.min(100, (billing.seats / 25) * 100)}%` }} />
              </div>
              <button
                onClick={() => setBilling({ seats: Math.min(25, billing.seats + 1) })}
                className="h-8 w-8 rounded-full border border-line bg-surface-2 text-[15px] font-bold text-ink"
                aria-label={t('Add a seat')}
              >
                +
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-[18px] border border-line bg-surface">
            <div className="flex items-center justify-between px-3 py-2">
              <div className="text-[13px] font-semibold text-ink">{t('Invoices')}</div>
              <div className="text-[11.5px] text-muted">{count(INVOICES.length, INVOICE)} {t('on file')}</div>
            </div>
            <table className="w-full border-collapse text-[12.5px]">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wide text-muted">
                  <th className="border-t border-line px-3 py-1.5 font-semibold">{t('Invoice')}</th>
                  <th className="border-t border-line px-3 py-1.5 font-semibold">{t('Date')}</th>
                  <th className="border-t border-line px-3 py-1.5 font-semibold">{t('Amount')}</th>
                  <th className="border-t border-line px-3 py-1.5 font-semibold">{t('Status')}</th>
                  <th className="border-t border-line px-3 py-1.5" />
                </tr>
              </thead>
              <tbody>
                {INVOICES.map((inv) => (
                  <tr key={inv.id} className="border-t border-line">
                    <td className="px-3 py-1.5 font-semibold text-ink">{inv.id}</td>
                    <td className="px-3 py-1.5 text-muted">{fmtDay(inv.day)}</td>
                    <td className="px-3 py-1.5 text-ink">{money(inv.amount)}</td>
                    <td className="px-3 py-1.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          inv.status === 'paid' ? 'bg-[#e4f1e8] text-[#2f7a53]' : 'bg-surface-2 text-muted'
                        }`}
                      >
                        {t(inv.status)}
                      </span>
                    </td>
                    <td className="px-3 py-1.5 text-right">
                      <button onClick={() => download(inv)} className="border-0 bg-transparent p-0 text-[11.5px] font-semibold text-accent">{t('Download')}</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="min-w-0 grid gap-3">
          <div className="rounded-[18px] border border-line bg-surface p-3">
            <div className="text-[12px] font-semibold uppercase tracking-wide text-muted">{t('Payment method')}</div>
            <div className="mt-1.5 flex items-center gap-2">
              <span className="grid h-8 w-11 place-items-center rounded-[6px] bg-surface-2 text-[10px] font-bold text-ink">{t('VISA')}</span>
              <div>
                <div className="text-[13px] font-semibold text-ink">•••• 4242</div>
                <div className="text-[11.5px] text-muted">{t('expires 08 / 28')}</div>
              </div>
            </div>
            <p className="mt-2 mb-0 text-[11.5px] text-muted">{t('A card on file belongs to the payment provider. This demo shows the stored method and never collects a card number.')}</p>
          </div>

          <div className="rounded-[18px] border border-line bg-surface p-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[13px] font-semibold text-ink">{t('Auto-pay')}</div>
                <div className="text-[11.5px] text-muted">{t('Charge the card on the invoice date')}</div>
              </div>
              <button
                onClick={() => setBilling({ autopay: !billing.autopay })}
                aria-pressed={billing.autopay}
                aria-label={t('Auto-pay')}
                className="relative h-6 w-11 shrink-0 rounded-full border-0 transition"
                style={{ background: billing.autopay ? 'var(--accent)' : 'var(--surface-2)' }}
              >
                <span
                  className="absolute top-0.5 h-5 w-5 rounded-full transition-all"
                  style={{ left: billing.autopay ? 22 : 2, background: 'var(--surface)' }}
                />
              </button>
            </div>
          </div>

          <div className="rounded-[18px] border border-line bg-surface p-3">
            <div className="text-[12px] font-semibold uppercase tracking-wide text-muted">{t('Next invoice')}</div>
            <div className="text-[17px] font-bold text-ink">{money(charged)}</div>
            <div className="text-[11.5px] text-muted">
              {billing.cycle === 'annual' ? t('renews 1 December 2027') : t('due 1 January 2027')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
