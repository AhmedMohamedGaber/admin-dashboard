import { useMemo, useState } from 'react';
import { Card, Segmented, useToast } from '../components/ui';
import { BarsCard, GaugeCard, HeroIcons, SegmentedCard, SparkCard } from '../components/HeroCards';
import StoryHero from '../components/StoryHero';
import { Donut, LineChart } from '../components/charts';
import { activity, customers, daily, orders, plansBreakdown, traffic } from '../data/mock';
import type { Route } from '../App';
import { useStore } from '../store';
import { fmtDayMonth, fmtTime12, fmtWeekdayDayMonth, fmtWeekdayLong, fmtWeekdayShort, getLang, money, moneyCompact, num, t, tp } from '../i18n';

const RANGES = [
  { value: '7', label: t('7d') },
  { value: '30', label: t('30d') },
  { value: '90', label: t('90d') },
] as const;


export default function Overview({ onNavigate }: { onNavigate: (r: Route) => void }) {
  const [range, setRange] = useState<'7' | '30' | '90'>('30');
  const toast = useToast();
  const { can } = useStore();

  const window = useMemo(() => daily.slice(-Number(range)), [range]);

  const labels = useMemo(
    () =>
      window.map((d, i) =>
        i % Math.max(1, Math.floor(window.length / 6)) === 0
          ? fmtDayMonth(new Date(d.date))
          : '',
      ),
    [window],
  );

  const revenue = window.reduce((a, d) => a + d.revenue, 0);

  const last7 = daily.slice(-7);
  const prev7 = daily.slice(-14, -7);
  const today = last7[last7.length - 1]?.revenue ?? 0;
  const yesterday = last7[last7.length - 2]?.revenue ?? today;
  const week = last7.reduce((a, d) => a + d.revenue, 0);
  const weekPrev = prev7.reduce((a, d) => a + d.revenue, 0);
  const target = Math.round((revenue * 1.18) / 500) * 500;
  const pace = Math.round(target * (window.length / (window.length + 4)));
  const daysLeft = 4;
  const perDay = Math.max(0, Math.round((target - revenue) / daysLeft));
  const pending = orders.filter((o) => o.status === 'pending');
  const pendingTotal = pending.reduce((a, o) => a + o.amount, 0);
  const oldest = pending.reduce((a, o) => {
    const days = Math.round((Date.now() - new Date(o.date).getTime()) / 86400000);
    return Math.max(a, days);
  }, 0);
  const bars = last7.map((d) => ({
    label: fmtWeekdayShort(new Date(d.date)),
    value: d.revenue,
    display: moneyCompact(d.revenue),
  }));
  const pct = (a: number, b: number) =>
    `${num(b === 0 ? 0 : ((a - b) / b) * 100, { maximumFractionDigits: 1 })}%`;

  const prevWindow = daily.slice(-2 * Number(range), -Number(range));
  const prevRevenue = prevWindow.reduce((a, d) => a + d.revenue, 0);
  const deltaPct = prevRevenue ? ((revenue - prevRevenue) / prevRevenue) * 100 : 0;
  const avgDay = revenue / window.length;
  const bestDay = window.reduce((a, d) => (d.revenue > a.revenue ? d : a), window[0]);
  const bestLabel = fmtWeekdayLong(new Date(bestDay.date));
  const paidOrders = orders.filter((o) => o.status === 'paid');
  const avgOrder = paidOrders.length
    ? paidOrders.reduce((a, o) => a + o.amount, 0) / paidOrders.length
    : 0;
  const dayLabel = fmtWeekdayDayMonth(new Date());
  const story = {
    eyebrow: tp('{day} · last {range} days', { day: dayLabel, range: num(Number(range)) }),
    caption: tp('Revenue net of refunds, day by day, for the last {range} days.', { range: num(Number(range)) }),
    figure: revenue,
    deltaValue: `${deltaPct >= 0 ? (getLang() === 'ar' ? '' : '+') : '−'}${num(Math.abs(deltaPct), { maximumFractionDigits: 1 })}%`,
    deltaUp: deltaPct >= 0,
    deltaNote: tp('on the previous {range} days', { range: num(Number(range)) }),
    points: window.map((d) => ({ date: d.date, value: d.revenue })),
    facts: [
      { label: t('Paid orders'), value: num(Math.round(revenue / (avgOrder || 1))) },
      { label: t('Average order'), value: money(avgOrder) },
      { label: t('Best day'), value: `${bestLabel} · ${money(bestDay.revenue)}` },
      { label: t('Against target'), value: `${num(Math.round((revenue / target) * 100))}%` },
    ],
    sentence: tp('Sales averaged {avg} a day and closed {pct}% {dir} the previous {range} days; {day} did the most at {best}.', {
      avg: money(avgDay),
      pct: num(Math.abs(deltaPct), { maximumFractionDigits: 1 }),
      dir: deltaPct >= 0 ? t('ahead of') : t('behind'),
      range: num(Number(range)),
      day: bestLabel,
      best: money(bestDay.revenue),
    }),
  };



  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('Overview')}</h1>
          <p className="page-sub">
            {tp('Updated {time} · the range picker on the right drives every card below', { time: fmtTime12(new Date()) })}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Segmented options={RANGES.map((r) => ({ value: r.value, label: r.label }))} value={range} onChange={setRange} />
          <button
            className="btn primary"
            onClick={() => {
              toast(t('Report queued — you will get it by email in a minute.'));
            }}
          >{t('Export report')}</button>
        </div>
      </div>

      <StoryHero {...story} />

      <div className="hero-grid">
        <GaugeCard
          title={t('Revenue target')}
          info={tp('Target is set at 118% of the last {range} days, so the arc shows how close the period is to it.', {
            range: num(Number(range)),
          })}
          sub={tp('{amount} to collect by the end of the period', { amount: money(target) })}
          percent={(revenue / target) * 100}
          caption={tp('{a} of {b}', { a: money(revenue), b: money(target) })}
          pace={{
            text: tp('{amount} {dir} pace', {
              amount: money(Math.abs(revenue - pace)),
              dir: revenue >= pace ? t('ahead of') : t('behind'),
            }),
            good: revenue >= pace,
          }}
          footer={tp('Needs {amount} a day for the last {days} days.', { amount: money(perDay), days: num(daysLeft) })}
          tone="tone-peach"
        />

        <SparkCard
          title={t('Today so far')}
          info={t('Revenue booked since midnight, compared with the same point yesterday.')}
          icon={HeroIcons.bolt}
          value={money(today)}
          delta={{ value: `${pct(today, yesterday)}`, up: today >= yesterday, note: t('on yesterday') }}
          values={window.map((d) => d.revenue)}
          tone="tone-sage"
        />

        <BarsCard
          title={t('This week')}
          info={t('Revenue per day for the last seven days. The tallest day is highlighted.')}
          icon={HeroIcons.calendar}
          value={money(week)}
          delta={{ value: `${pct(week, weekPrev)}`, up: week >= weekPrev, note: t('on last week') }}
          bars={bars}
          tone="tone-butter"
        />

        <SegmentedCard
          title={t('Awaiting payment')}
          info={t('Orders that are pending. The bar splits them by age, the initials are the customers involved.')}
          icon={HeroIcons.invoice}
          value={money(pendingTotal)}
          qualifier={tp('{count} orders · oldest {days} days late', { count: num(pending.length), days: num(oldest) })}
          segments={[3, 2, 1]}
          people={pending.slice(0, 5).map((o) => {
            const c = customers.find((x) => x.id === o.customerId);
            return { label: c?.name ?? o.customer, image: c?.image };
          })}
          link={can('invoices.view') ? t('Open invoices') : undefined}
          onOpen={can('invoices.view') ? () => onNavigate('invoices') : undefined}
          tone="tone-sky"
        />
      </div>

      <div className="grid-2">
        <Card
          title={t('Revenue')}
          subtitle={tp('Last {range} days · net of refunds', { range: num(Number(range)) })}
          action={
            <button className="btn" onClick={() => onNavigate('analytics')}>{t('Details')}</button>
          }
        >
          <div className="h-60" key={range}>
            <LineChart
              series={[{ name: t('Revenue'), color: 'var(--chart-2)', values: window.map((d) => d.revenue) }]}
              labels={labels}
              height={240}
            />
          </div>
        </Card>

        <Card title={t('Where customers come from')} subtitle={t('Share of sessions')}>
          <div className="grid place-items-center pt-1.5 pb-0.5">
            <Donut
              slices={traffic}
              centerValue="41%"
              centerLabel={t('organic')}
              size={190}
              thickness={24}
            />
          </div>
          <div className="legend">
            {traffic.map((slice) => (
              <span key={slice.label}>
                <i style={{ background: slice.color }} />
                {t(slice.label)} · {num(slice.value)}%
              </span>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid-2-even">
        <Card title={t('Recent activity')} subtitle={t('Everything that moved today')}>
          <div className="activity">
            {activity.map((a) => (
              <div className="activity-row" key={a.id}>
                <span
                  className="dot"
                  style={{
                    background:
                      a.kind === 'upgrade'
                        ? 'var(--chart-1)'
                        : a.kind === 'refund'
                          ? 'var(--chart-2)'
                          : a.kind === 'payout'
                            ? 'var(--chart-5)'
                            : 'var(--chart-3)',
                  }}
                />
                <span>
                  <strong>{a.who}</strong> {t(a.what)}
                </span>
                <span className="activity-when">{t(a.when)}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title={t('Plan mix')} subtitle={t('860 paying · 1,380 free')}>
          <div className="grid place-items-center py-1">
            <Donut
              slices={plansBreakdown}
              centerValue="2,240"
              centerLabel={t('accounts')}
              size={180}
              thickness={22}
            />
          </div>
          <div className="legend">
            {plansBreakdown.map((p) => (
              <span key={p.label}>
                <i style={{ background: p.color }} />
                {t(p.label)} · {p.value}
              </span>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
