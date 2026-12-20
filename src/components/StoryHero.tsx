import { useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { CountUp } from './motion';
import { fmtDayMonth, isRTL, money, t, tp } from '../i18n';

type Pt = { x: number; y: number };

function smooth(points: Pt[]): string {
  if (points.length < 2) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x} ${c1y} ${c2x} ${c2y} ${p2.x} ${p2.y}`;
  }
  return d;
}

const shortDate = (iso: string) => fmtDayMonth(new Date(iso));

export type StoryFact = { label: string; value: string };

/**
 * The opening card on Overview: one figure, the curve behind it, the numbers that
 * explain it and a sentence saying what happened. The chart draws once on load and
 * holds still under prefers-reduced-motion.
 */
export default function StoryHero({
  eyebrow,
  figure,
  deltaValue,
  deltaUp,
  deltaNote,
  caption,
  points,
  formatValue = money,
  facts,
  sentence,
}: {
  eyebrow: string;
  figure: number;
  deltaValue: string;
  deltaUp: boolean;
  deltaNote: string;
  caption: string;
  points: { date: string; value: number }[];
  formatValue?: (n: number) => string;
  facts: StoryFact[];
  sentence: string;
}) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);

  const W = 1000;
  const H = 240;
  const pad = { t: 30, r: 14, b: 14, l: 14 };
  const values = points.map((p) => p.value);
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  /* In Arabic the series runs right to left, so the newest point sits at the left edge.
   * The plot and the labels share this one function, so they can never disagree. */
  const x = (i: number) =>
    isRTL()
      ? W - pad.r - (i / Math.max(1, values.length - 1)) * (W - pad.l - pad.r)
      : pad.l + (i / Math.max(1, values.length - 1)) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - (v - min) / span) * (H - pad.t - pad.b);
  const pts = values.map((v, i) => ({ x: x(i), y: y(v) }));
  const line = smooth(pts);
  const area = `${line} L ${pts[pts.length - 1].x} ${H} L ${pts[0].x} ${H} Z`;
  const last = pts[pts.length - 1];
  const pct = (px: number) => `${(px / W) * 100}%`;
  const pctY = (py: number) => `${(py / H) * 100}%`;

  const ticks = [0, Math.round((points.length - 1) / 3), Math.round(((points.length - 1) * 2) / 3), points.length - 1];

  const track = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const raw = (e.clientX - rect.left) / rect.width;
    const ratio = isRTL() ? 1 - raw : raw;
    const i = Math.round(((ratio * W - pad.l) / (W - pad.l - pad.r)) * (values.length - 1));
    setHover(Math.min(values.length - 1, Math.max(0, i)));
  };

  return (
    <section className="story-card" aria-label={t('The day at a glance')}>
      <header className="story-head">
        <p className="story-eyebrow">{eyebrow}</p>
        <p className="story-caption">{caption}</p>
      </header>

      <div className="story-lead">
        <div>
          <h2 className="story-figure">
            <CountUp value={figure} format={(n) => money(n)} duration={0.9} />
          </h2>
          <p className="story-delta">
            <span className={`delta-chip ${deltaUp ? 'up' : 'down'}`}>
              {deltaUp ? '\u2197' : '\u2198'} {deltaValue}
            </span>
            <span className="hero-note">{deltaNote}</span>
          </p>
        </div>

        <ul className="story-facts">
          {facts.map((f) => (
            <li key={f.label}>
              <span>{f.label}</span>
              <strong>{f.value}</strong>
            </li>
          ))}
        </ul>
      </div>

      <div
        className="story-chart"
        onMouseMove={track}
        onMouseLeave={() => setHover(null)}
        role="img"
        aria-label={tp('{caption} The series runs from {from} to {to}.', { caption, from: shortDate(points[0].date), to: shortDate(points[points.length - 1].date) })}
      >
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
          <defs>
            <linearGradient id="story-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.34" />
              <stop offset="62%" stopColor="var(--accent)" stopOpacity="0.09" />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="story-stroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.5" />
              <stop offset="45%" stopColor="var(--accent)" />
              <stop offset="100%" stopColor="var(--accent)" />
            </linearGradient>
          </defs>

          <path d={area} fill="url(#story-area)" className="story-fill" />
          <path
            d={line}
            fill="none"
            stroke="url(#story-stroke)"
            strokeWidth="2.4"
            strokeLinecap="round"
            pathLength={1}
            className="story-line"
          />

          {hover !== null && (
            <line
              x1={pts[hover].x}
              x2={pts[hover].x}
              y1={pad.t - 10}
              y2={H}
              stroke="var(--ink)"
              strokeOpacity="0.16"
              strokeWidth="1"
            />
          )}
        </svg>

        <span className="story-dot" style={{ left: pct(last.x), top: pctY(last.y) }} data-reduce={reduce ? 'true' : undefined} />
        {hover !== null && (
          <>
            <span className="story-dot hover" style={{ left: pct(pts[hover].x), top: pctY(pts[hover].y) }} />
            <div className="lc-tip story-tip" style={{ left: pct(pts[hover].x) }}>
              <span className="lc-tip-date">{shortDate(points[hover].date)}</span>
              <span className="lc-tip-row">
                <i style={{ background: 'var(--accent)' }} />{t('Revenue')}<strong>{formatValue(values[hover])}</strong>
              </span>
            </div>
          </>
        )}

        <div className="story-ticks" aria-hidden="true">
          {ticks.map((i) => (
            <span key={i} style={{ left: pct(x(i)) }}>
              {shortDate(points[i].date)}
            </span>
          ))}
        </div>
      </div>

      <p className="story-say">{sentence}</p>
    </section>
  );
}
