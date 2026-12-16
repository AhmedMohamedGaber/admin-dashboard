import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, Stat, Segmented, useToast } from '../components/ui';
import { CountUp, EASE } from '../components/motion';
import { Donut, LineChart, Sparkline } from '../components/charts';
import { activity, daily, plansBreakdown, traffic } from '../data/mock';
import type { Route } from '../App';

const RANGES = [
  { value: '7', label: '7d' },
  { value: '30', label: '30d' },
  { value: '90', label: '90d' },
] as const;

const money = (n: number) =>
  n >= 1000 ? `$${(n / 1000).toFixed(1)}k` : `$${n.toFixed(0)}`;

export default function Overview({ onNavigate }: { onNavigate: (r: Route) => void }) {
  const [range, setRange] = useState<'7' | '30' | '90'>('30');
  const toast = useToast();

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
  const sessions = window.reduce((a, d) => a + d.sessions, 0);
  const conversion = 4.6;

  const kpis = [
    {
      label: 'Revenue',
      tone: 'tone-sage',
      value: <CountUp value={revenue} format={money} />,
      delta: { value: '12.4% vs prev', up: true },
      spark: <Sparkline values={window.map((d) => d.revenue)} color="#5f7f63" />,
    },
    {
      label: 'Sessions',
      tone: 'tone-peach',
      value: <CountUp value={sessions} format={(n) => Math.round(n).toLocaleString('en-US')} />,
      delta: { value: '8.1% vs prev', up: true },
      spark: <Sparkline values={window.map((d) => d.sessions)} color="#c2593a" />,
    },
    {
      label: 'Conversion',
      tone: 'tone-butter',
      value: <CountUp value={conversion} format={(n) => `${n.toFixed(1)}%`} />,
      delta: { value: '0.6% vs prev', up: false },
      spark: <Sparkline values={window.map((d, i) => 3.2 + (d.sessions % 90) / 40 + i * 0.004)} color="#b98a2c" />,
    },
    {
      label: 'Active listeners',
      tone: 'tone-sky',
      value: <CountUp value={2240} />,
      delta: { value: '4.9% vs prev', up: true },
      spark: <Sparkline values={window.map((d, i) => 1900 + (d.revenue % 300) + i * 2)} color="#5a7396" />,
    },
  ];

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Overview</h1>
          <p className="page-sub">Thursday 17 November · 21 saved songs · 4 playlists</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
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

      <div className="stat-grid">
        {kpis.map((k, i) => (
          <motion.div
            className={`stat ${k.tone}`}
            key={k.label}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14 + i * 0.07, ease: EASE }}
            whileHover={{ y: -4 }}
          >
            <Stat label={k.label} value={k.value} delta={k.delta} spark={k.spark} />
          </motion.div>
        ))}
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
          <div style={{ height: 240 }} key={range}>
            <LineChart
              series={[{ name: 'Revenue', color: 'var(--chart-2)', values: window.map((d) => d.revenue) }]}
              labels={labels}
              height={240}
            />
          </div>
        </Card>

        <Card title="Where listeners come from" subtitle="Share of sessions">
          <div style={{ display: 'grid', placeItems: 'center', padding: '6px 0 2px' }}>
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
          <div style={{ display: 'grid', placeItems: 'center', padding: '4px 0' }}>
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
