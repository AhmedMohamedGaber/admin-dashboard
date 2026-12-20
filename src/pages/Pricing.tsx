import { Fragment, useState } from 'react';
import { useStore } from '../store';
import { PLANS, COMPARISON, type PlanId } from '../data/plans';
import { money, num, t, tp } from '../i18n';


const FAQ = [
  {
    q: 'What happens when I change plan?',
    a: 'The plan on this account changes immediately and Billing recalculates the next invoice from the new seat price. Nothing here takes a payment.',
  },
  {
    q: 'How does the annual discount work?',
    a: 'Annual billing charges twelve months up front with twenty percent off the monthly total. The savings figure on each card is computed from the seat price, not typed in.',
  },
  {
    q: 'Can I move back to a smaller plan?',
    a: 'Yes. Moving down is allowed at any time; the difference is credited on the following invoice rather than refunded.',
  },
];

export default function Pricing() {
  const { billing, setBilling, orders } = useStore();
  const [cycle, setCycle] = useState<'monthly' | 'annual'>(billing.cycle);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const price = (seat: number) => (cycle === 'annual' ? Math.round(seat * 12 * 0.8) : seat);

  const choose = (id: PlanId) => {
    setBilling({ plan: id, cycle });
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('Pricing and plans')}</h1>
          <p className="page-sub">
            {tp('Three plans, one price list shared with Billing · {n} orders on this account today', { n: num(orders.length) })}
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-full bg-surface-2 p-1">
          {(['monthly', 'annual'] as const).map((c) => (
            <button
              key={c}
              onClick={() => setCycle(c)}
              aria-pressed={cycle === c}
              className={`border-0 rounded-full px-3 py-1 text-[12px] font-semibold ${cycle === c ? 'bg-surface text-ink shadow-soft' : 'bg-transparent text-muted'}`}
            >
              {c === 'monthly' ? t('Monthly') : t('Annual −20%')}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        {PLANS.map((p) => {
          const isCurrent = billing.plan === p.id;
          const recommended = p.id === 'growth';
          return (
            <div
              key={p.id}
              className={`flex flex-col rounded-[18px] border bg-surface p-3 ${recommended ? 'border-accent' : 'border-line'}`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <div className="text-[15px] font-bold text-ink">{t(p.name)}</div>
                {isCurrent ? (
                  <span className="rounded-full bg-ink px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide text-[var(--surface)]">{t('Current')}</span>
                ) : recommended ? (
                  <span className="rounded-full bg-accent px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide text-white">{t('Recommended')}</span>
                ) : null}
              </div>
              <div className="mt-0.5 text-[11.5px] text-muted">{t(p.blurb)}</div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-[24px] font-bold text-ink">{money(price(p.seat))}</span>
                <span className="text-[11.5px] text-muted">{cycle === 'annual' ? t('per seat / year') : t('per seat / month')}</span>
              </div>
              {cycle === 'annual' && (
                <div className="text-[11.5px] font-semibold text-[#3f9d6b]">{tp('saves {amount} a seat', { amount: money(p.seat * 12 - price(p.seat)) })}</div>
              )}
              <ul className="mt-2 mb-3 grid gap-1 p-0">
                {p.perks.map((perk) => (
                  <li key={perk} className="list-none text-[12.5px] text-ink">
                    {t(perk)}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => choose(p.id)}
                disabled={isCurrent}
                className={`mt-auto w-full rounded-full px-3 py-1.5 text-[12px] font-semibold ${
                  isCurrent ? 'cursor-default border border-line bg-surface-2 text-muted' : 'btn-ink'
                }`}
              >
                {isCurrent ? t('On this plan') : tp('Switch to {plan}', { plan: t(p.name) })}
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-3 overflow-hidden rounded-[18px] border border-line bg-surface">
        <div className="flex items-center justify-between px-3 py-2">
          <div className="text-[13px] font-semibold text-ink">{t('What each plan includes')}</div>
          <div className="text-[11.5px] text-muted">{tp('{n} seats on this account', { n: num(billing.seats) })}</div>
        </div>
        <table className="w-full border-collapse text-[12.5px]">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-wide text-muted">
              <th className="border-t border-line px-3 py-1.5 font-semibold">{t('Feature')}</th>
              {PLANS.map((p) => (
                <th key={p.id} className={`border-t border-line px-3 py-1.5 font-semibold ${billing.plan === p.id ? 'text-accent' : ''}`}>
                  {t(p.name)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COMPARISON.map((group) => (
              <Fragment key={group.group}>
                <tr className="bg-surface-2">
                  <td colSpan={4} className="px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-muted">
                    {t(group.group)}
                  </td>
                </tr>
                {group.rows.map((row) => (
                  <tr key={row.label} className="border-t border-line">
                    <td className="px-3 py-1.5 text-ink">{t(row.label)}</td>
                    {row.values.map((v, i) => (
                      <td key={i} className={`px-3 py-1.5 ${v === '—' ? 'text-muted' : 'text-ink'}`}>
                        {t(v)}
                      </td>
                    ))}
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 grid gap-2">
        {FAQ.map((f, i) => (
          <div key={f.q} className="rounded-[14px] border border-line bg-surface">
            <button
              onClick={() => setOpenFaq(openFaq === i ? null : i)}
              aria-expanded={openFaq === i}
              className="flex w-full items-center justify-between gap-2 border-0 bg-transparent px-3 py-2 text-left"
            >
              <span className="text-[12.5px] font-semibold text-ink">{t(f.q)}</span>
              <span className="text-[13px] font-bold text-muted">{openFaq === i ? '−' : '+'}</span>
            </button>
            {openFaq === i && <p className="m-0 px-3 pb-2 text-[12px] text-muted">{t(f.a)}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
