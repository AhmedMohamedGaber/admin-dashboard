import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { EASE } from '../components/motion';
import { BarsCard, GaugeCard, HeroIcons, SegmentedCard, SparkCard } from '../components/HeroCards';
import { Card, Segmented, useToast } from '../components/ui';
import { Bars, LineChart } from '../components/charts';
import { cohorts, customers, daily, funnel, traffic } from '../data/mock';
import { fmtDayMonth, fmtWeekdayShort, money, num, t, tp } from '../i18n';

const RANGES = [
  { value: '7', label: t('Last 7 days') },
  { value: '30', label: t('Last 30 days') },
  { value: '90', label: t('Last 90 days') },
] as const;

export default function Analytics() {
  const [range, setRange] = useState<'7' | '30' | '90'>('30');
  const [metric, setMetric] = useState<'revenue' | 'sessions'>('revenue');
  const toast = useToast();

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

  const bars = useMemo(() => {
    // Split the range into four buckets so the bar chart responds to the filter.
    const size = Math.ceil(window.length / 4);
    return [0, 1, 2, 3].map((b) => {
      const slice = window.slice(b * size, (b + 1) * size);
      const total = slice.reduce((a, d) => a + (metric === 'revenue' ? d.revenue : d.sessions), 0);
      const start = slice[0]?.date;
      return {
        label: start
          ? fmtDayMonth(new Date(start))
          : `W${b + 1}`,
        value: total,
        color: b % 2 === 0 ? 'var(--accent)' : 'var(--chart-1)',
      };
    });
  }, [window, metric]);

  const total = window.reduce((a, d) => a + (metric === 'revenue' ? d.revenue : d.sessions), 0);
  const best = window.reduce((a, d) => ((metric === 'revenue' ? d.revenue : d.sessions) > (metric === 'revenue' ? a.revenue : a.sessions) ? d : a), window[0]);
  const lastDay = window[window.length - 1];
  const prevDay = window[window.length - 2] ?? lastDay;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('Analytics')}</h1>
          <p className="page-sub">{t('Traffic, conversion and retention for the selected range')}</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Segmented options={RANGES.map((r) => ({ value: r.value, label: r.label }))} value={range} onChange={setRange} />
          <Segmented
            options={[
              { value: 'revenue', label: t('Revenue') },
              { value: 'sessions', label: t('Sessions') },
            ]}
            value={metric}
            onChange={setMetric}
          />
        </div>
      </div>

      <div className="hero-grid">
        <GaugeCard
          title={t('Conversion goal')}
          info={t('Sessions that ended in a paid order, against the 5% goal for the range.')}
          sub={
            metric === 'revenue'
              ? tp('{n}k revenue in the last {range} days', {
                  n: num(Math.round(total / 1000), { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
                  range: num(Number(range)),
                })
              : tp('{n} sessions in the last {range} days', { n: num(Math.round(total)), range: num(Number(range)) })
          }
          percent={(4.6 / 5) * 100}
          caption={t('4.6% of 5.0%')}
          pace={{ text: t('0.4 points behind goal'), good: false }}
          footer={t('Two more checkouts a day closes the gap.')}
          tone="tone-butter"
        />
        <SparkCard
          title={metric === 'revenue' ? t('Revenue today') : t('Sessions today')}
          info={t('The latest day in the selected range, compared with the day before.')}
          icon={HeroIcons.bolt}
          value={metric === 'revenue' ? money(lastDay.revenue) : num(lastDay.sessions)}
          delta={{
            value: `${(((metric === 'revenue' ? lastDay.revenue : lastDay.sessions) / (metric === 'revenue' ? prevDay.revenue : prevDay.sessions) - 1) * 100).toFixed(1)}%`,
            up: (metric === 'revenue' ? lastDay.revenue : lastDay.sessions) >= (metric === 'revenue' ? prevDay.revenue : prevDay.sessions),
            note: t('on the day before'),
          }}
          values={window.map((d) => (metric === 'revenue' ? d.revenue : d.sessions))}
          tone="tone-sage"
        />
        <BarsCard
          title={t('Best day')}
          info={t('The strongest day in the range, with the week around it.')}
          icon={HeroIcons.chart}
          value={fmtDayMonth(new Date(best.date))}
          delta={{
            value: `${Math.round(((metric === 'revenue' ? best.revenue : best.sessions) / (total / window.length) - 1) * 100)}%`,
            up: true,
            note: t('above the daily average'),
          }}
          bars={window.slice(-7).map((d) => ({
            label: fmtWeekdayShort(new Date(d.date)),
            value: metric === 'revenue' ? d.revenue : d.sessions,
            display: metric === 'revenue' ? money(d.revenue) : num(d.sessions),
          }))}
          tone="tone-peach"
        />
        <SegmentedCard
          title={t('Retention')}
          info={t('Listeners who came back this month, split by how recently they joined.')}
          icon={HeroIcons.users}
          value="820"
          qualifier={t('returning customers · 68% of the base')}
          segments={[5, 3, 2]}
          people={customers.slice(0, 5).map((c) => ({ label: c.name, image: c.image }))}
          link={t('See the cohorts')}
          onOpen={() => document.getElementById('cohorts')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
          tone="tone-sky"
        />
      </div>

      <div className="grid-2">
        <Card
          title={metric === 'revenue' ? t('Revenue over time') : t('Sessions over time')}
          subtitle={tp('{amount} total · best day {date}', {
            amount: metric === 'revenue' ? money(total) : num(total),
            date: fmtDayMonth(new Date(best.date)),
          })}
        >
          <div style={{ height: 250 }} key={`${range}-${metric}`}>
            <LineChart
              series={[
                {
                  name: t(metric),
                  color: metric === 'revenue' ? 'var(--chart-2)' : 'var(--chart-1)',
                  values: window.map((d) => (metric === 'revenue' ? d.revenue : d.sessions)),
                },
              ]}
              labels={labels}
              height={250}
            />
          </div>
        </Card>

        <Card title={t('By period')} subtitle={tp('{n} per quarter of the range', { n: metric === 'revenue' ? t('Revenue') : t('Sessions') })}>
          <Bars key={`${range}-${metric}`} data={bars} height={250} />
        </Card>
      </div>

      <div className="grid-2">
        <Card
          title={t('Funnel')}
          subtitle={tp('{range}-day window · pricing page to paid', { range: num(Number(range)) })}
          action={
            <button
              className="btn"
              onClick={() => toast(t('Funnel exported as CSV.'))}
            >{t('Export CSV')}</button>
          }
        >
          <div className="funnel">
            {funnel.map((f, i) => {
              const pct = (f.value / funnel[0].value) * 100;
              return (
                <div className="funnel-row" key={f.label}>
                  <div className="funnel-label">
                    <span>{f.label}</span>
                    <strong>{num(f.value)}</strong>
                  </div>
                  <div className="funnel-track">
                    <motion.div
                      className="funnel-bar"
                      style={{ background: ['var(--chart-1)', '#9db097', 'var(--chart-3)', 'var(--chart-2)', 'var(--chart-2)'][i] }}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.75, delay: 0.12 + i * 0.07, ease: EASE }}
                    />
                  </div>
                  <span className="funnel-pct">{pct.toFixed(1)}%</span>
                </div>
              );
            })}
          </div>
        </Card>

        <Card title={t('Channel mix')} subtitle={t('Share of sessions in range')}>
          <div className="legend" style={{ marginTop: 0, flexDirection: 'column', gap: 14 }}>
            {traffic.map((slice, i) => (
              <div key={slice.label} style={{ width: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                  <span>{t(slice.label)}</span>
                  <strong>{slice.value}%</strong>
                </div>
                <div className="funnel-track" style={{ height: 8 }}>
                  <motion.div
                    className="funnel-bar"
                    style={{ background: slice.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${slice.value}%` }}
                    transition={{ duration: 0.7, delay: 0.1 + i * 0.06, ease: EASE }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div id="cohorts" />
      <Card title={t('Retention cohorts')} subtitle={t('Percent of each cohort still active, by month since signup')}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t('Cohort')}</th>
                <th>{t('Size')}</th>
                {['M0', 'M1', 'M2', 'M3', 'M4', 'M5'].map((m) => (
                  <th key={m}>{m}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cohorts.map((c, ri) => (
                <motion.tr
                  key={c.cohort}
                  style={{ cursor: 'default' }}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.06 + ri * 0.04, ease: EASE }}
                >
                  <td>
                    <strong>{c.cohort}</strong>
                  </td>
                  <td className="muted">{num(c.size)}</td>
                  {c.retention.map((v, i) => (
                    <td key={i}>
                      {v ? (
                        <span
                          className="cohort-cell"
                          style={{
                            background: `color-mix(in srgb, var(--accent) ${Math.max(6, v * 0.5)}%, transparent)`,
                          }}
                        >
                          {v}%
                        </span>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                  ))}
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
