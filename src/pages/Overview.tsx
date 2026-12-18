import { useMemo, useState } from 'react';
import { Card, Segmented, useToast } from '../components/ui';
import { BarsCard, GaugeCard, HeroIcons, SegmentedCard, SparkCard } from '../components/HeroCards';
import StoryHero from '../components/StoryHero';
import { Donut, LineChart } from '../components/charts';
import { activity, customers, daily, orders, plansBreakdown, traffic } from '../data/mock';
import type { Route } from '../App';
import { useStore } from '../store';
import { money, moneyCompact } from '../lib/money';

const RANGES = [
  { value: '7', label: '7d' },
  { value: '30', label: '30d' },
  { value: '90', label: '90d' },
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
          ? new Date(d.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })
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
    label: new Date(d.date).toLocaleDateString('en-US', { weekday: 'short' }),
    value: d.revenue,
    display: moneyCompact(d.revenue),
  }));
  const pct = (a: number, b: number) => `${(b === 0 ? 0 : ((a - b) / b) * 100).toFixed(1)}%`;

  const prevWindow = daily.slice(-2 * Number(range), -Number(range));
  const prevRevenue = prevWindow.reduce((a, d) => a + d.revenue, 0);
  const deltaPct = prevRevenue ? ((revenue - prevRevenue) / prevRevenue) * 100 : 0;
  const avgDay = revenue / window.length;
  const bestDay = window.reduce((a, d) => (d.revenue > a.revenue ? d : a), window[0]);
  const bestLabel = new Date(bestDay.date).toLocaleDateString('en-US', { weekday: 'long' });
  const paidOrders = orders.filter((o) => o.status === 'paid');
  const avgOrder = paidOrders.length
    ? paidOrders.reduce((a, o) => a + o.amount, 0) / paidOrders.length
    : 0;
  const dayLabel = new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' });
  const story = {
    eyebrow: `${dayLabel} · last ${range} days`,
    caption: `Revenue net of refunds, day by day, for the last ${range} days.`,
    figure: revenue,
    deltaValue: `${deltaPct >= 0 ? '+' : ''}${deltaPct.toFixed(1)}%`,
    deltaUp: deltaPct >= 0,
    deltaNote: `on the previous ${range} days`,
    points: window.map((d) => ({ date: d.date, value: d.revenue })),
    facts: [
      { label: 'Paid orders', value: Math.round(revenue / (avgOrder || 1)).toLocaleString('en-US') },
      { label: 'Average order', value: money(avgOrder) },
      { label: 'Best day', value: `${bestLabel} · ${money(bestDay.revenue)}` },
      { label: 'Against target', value: `${Math.round((revenue / target) * 100)}%` },
    ],
    sentence: `Sales averaged ${money(avgDay)} a day and closed ${Math.abs(deltaPct).toFixed(1)}% ${
      deltaPct >= 0 ? 'ahead of' : 'behind'
    } the previous ${range} days; ${bestLabel} did the most at ${money(bestDay.revenue)}.`,
  };



  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Overview</h1>
          <p className="page-sub">
            Updated {new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} · the range picker on the right drives every card below
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Segmented options={RANGES.map((r) => ({ value: r.value, label: r.label }))} value={range} onChange={setRange} />
          <button
            className="btn primary"
            onClick={() => {
              toast('Report queued — you will get it by email in a minute.');
            }}
          >
            Export report
          </button>
        </div>
      </div>

      <StoryHero {...story} />

      <div className="hero-grid">
        <GaugeCard
          title="Revenue target"
          info={`Target is set at 118% of the last ${range} days, so the arc shows how close the period is to it.`}
          sub={`${money(target)} to collect by the end of the period`}
          percent={(revenue / target) * 100}
          caption={`${money(revenue)} of ${money(target)}`}
          pace={{
            text: `${money(Math.abs(revenue - pace))} ${revenue >= pace ? 'ahead of' : 'behind'} pace`,
            good: revenue >= pace,
          }}
          footer={`Needs ${money(perDay)} a day for the last ${daysLeft} days.`}
          tone="tone-peach"
        />

        <SparkCard
          title="Today so far"
          info="Revenue booked since midnight, compared with the same point yesterday."
          icon={HeroIcons.bolt}
          value={money(today)}
          delta={{ value: `${pct(today, yesterday)}`, up: today >= yesterday, note: 'on yesterday' }}
          values={window.map((d) => d.revenue)}
          tone="tone-sage"
        />

        <BarsCard
          title="This week"
          info="Revenue per day for the last seven days. The tallest day is highlighted."
          icon={HeroIcons.calendar}
          value={money(week)}
          delta={{ value: `${pct(week, weekPrev)}`, up: week >= weekPrev, note: 'on last week' }}
          bars={bars}
          tone="tone-butter"
        />

        <SegmentedCard
          title="Awaiting payment"
          info="Orders that are pending. The bar splits them by age, the initials are the customers involved."
          icon={HeroIcons.invoice}
          value={money(pendingTotal)}
          qualifier={`${pending.length} orders · oldest ${oldest} days late`}
          segments={[3, 2, 1]}
          people={pending.slice(0, 5).map((o) => {
            const c = customers.find((x) => x.id === o.customerId);
            return { label: c?.name ?? o.customer, image: c?.image };
          })}
          link={can('invoices.view') ? 'Open invoices' : undefined}
          onOpen={can('invoices.view') ? () => onNavigate('invoices') : undefined}
          tone="tone-sky"
        />
      </div>

      <div className="grid-2">
        <Card
          title="Revenue"
          subtitle={`Last ${range} days · net of refunds`}
          action={
            <button className="btn" onClick={() => onNavigate('analytics')}>
              Details
            </button>
          }
        >
          <div className="h-60" key={range}>
            <LineChart
              series={[{ name: 'Revenue', color: 'var(--chart-2)', values: window.map((d) => d.revenue) }]}
              labels={labels}
              height={240}
            />
          </div>
        </Card>

        <Card title="Where customers come from" subtitle="Share of sessions">
          <div className="grid place-items-center pt-1.5 pb-0.5">
            <Donut
              slices={traffic}
              centerValue="41%"
              centerLabel="organic"
              size={190}
              thickness={24}
            />
          </div>
          <div className="legend">
            {traffic.map((t) => (
              <span key={t.label}>
                <i style={{ background: t.color }} />
                {t.label} · {t.value}%
              </span>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid-2-even">
        <Card title="Recent activity" subtitle="Everything that moved today">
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
                  <strong>{a.who}</strong> {a.what}
                </span>
                <span className="activity-when">{a.when}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Plan mix" subtitle="860 paying · 1,380 free">
          <div className="grid place-items-center py-1">
            <Donut
              slices={plansBreakdown}
              centerValue="2,240"
              centerLabel="accounts"
              size={180}
              thickness={22}
            />
          </div>
          <div className="legend">
            {plansBreakdown.map((p) => (
              <span key={p.label}>
                <i style={{ background: p.color }} />
                {p.label} · {p.value}
              </span>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
