import type { ReactNode } from 'react';
import Thumb from './Thumb';
import { num } from '../i18n';

/* ---------- shared bits ---------- */

function Info({ text }: { text: string }) {
  return (
    <span className="hero-info" title={text} aria-label={text} role="img">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 11v5.5M12 8.2v.2" />
      </svg>
    </span>
  );
}

function Tile({ tone, children }: { tone: string; children: ReactNode }) {
  return <span className={`hero-tile ${tone}`}>{children}</span>;
}

function Delta({ value, up, note }: { value: string; up: boolean; note: string }) {
  return (
    <p className="hero-delta">
      <span className={`delta-chip ${up ? 'up' : 'down'}`}>
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          {up ? <path d="M6 15l6-6 6 6" /> : <path d="M6 9l6 6 6-6" />}
        </svg>
        {value}
      </span>
      <span className="hero-note">{note}</span>
    </p>
  );
}

/* ---------- 1. gauge ---------- */

export function GaugeCard({
  title,
  info,
  sub,
  percent,
  caption,
  pace,
  footer,
  tone = 'tone-peach',
}: {
  title: string;
  info: string;
  sub: string;
  percent: number;
  caption: string;
  pace: { text: string; good: boolean };
  footer: string;
  tone?: string;
}) {
  const p = Math.max(0, Math.min(100, percent));
  const r = 62;
  const circumference = Math.PI * r * 1.5;
  const dash = (circumference * p) / 100;

  return (
    <article className={`hero-card ${tone}`}>
      <header className="hero-head">
        <h3>{title}</h3>
        <Info text={info} />
      </header>
      <p className="hero-sub">{sub}</p>

      <div className="hero-gauge">
        <svg viewBox="0 0 160 120" className="gauge-svg chart-svg" aria-hidden="true">
          <defs>
            <linearGradient id="gauge-grad" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--hero-a)" />
              <stop offset="100%" stopColor="var(--hero-b)" />
            </linearGradient>
          </defs>
          <circle
            cx="80"
            cy="80"
            r={r}
            fill="none"
            stroke="var(--hero-track)"
            strokeWidth="13"
            strokeLinecap="round"
            strokeDasharray={`${circumference} ${circumference}`}
            transform="rotate(135 80 80)"
          />
          <circle
            cx="80"
            cy="80"
            r={r}
            fill="none"
            stroke="url(#gauge-grad)"
            strokeWidth="13"
            strokeLinecap="round"
            strokeDasharray={`${dash} ${circumference}`}
            transform="rotate(135 80 80)"
            className="gauge-fill"
          />
        </svg>
        <div className="gauge-center">
          <strong>{`${num(Math.round(p))}%`}</strong>
          <span>{caption}</span>
        </div>
      </div>

      <p className={`hero-pace ${pace.good ? 'good' : 'bad'}`}>
        <span className="pace-dot" />
        {pace.text}
      </p>
      <p className="hero-foot">{footer}</p>
    </article>
  );
}

/* ---------- 2. gradient spark ---------- */

export function SparkCard({
  title,
  info,
  icon,
  value,
  delta,
  values,
  tone = 'tone-sage',
}: {
  title: string;
  info: string;
  icon: ReactNode;
  value: string;
  delta: { value: string; up: boolean; note: string };
  values: number[];
  tone?: string;
}) {
  const w = 220;
  const h = 96;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => ({
    x: (i / Math.max(1, values.length - 1)) * w,
    y: h - 6 - ((v - min) / span) * (h - 18),
  }));
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i += 1) {
    const p0 = pts[i - 1];
    const p1 = pts[i];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y} ${cx} ${p1.y} ${p1.x} ${p1.y}`;
  }
  const gid = `hero-area-${title.replace(/\W/g, '')}`;

  return (
    <article className={`hero-card ${tone} hero-card-spark`}>
      <header className="hero-head">
        <Tile tone={tone}>{icon}</Tile>
        <h3>{title}</h3>
        <Info text={info} />
      </header>
      <strong className="hero-big">{value}</strong>
      <Delta value={delta.value} up={delta.up} note={delta.note} />
      <div className="hero-spark">
        <svg viewBox={`0 0 ${w} ${h}`} className="chart-svg" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--hero-a)" stopOpacity="0.5" />
              <stop offset="100%" stopColor="var(--hero-a)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={`${d} L ${w} ${h} L 0 ${h} Z`} fill={`url(#${gid})`} />
          <path d={d} fill="none" stroke="var(--hero-b)" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </div>
    </article>
  );
}

/* ---------- 3. mini bars ---------- */

export function BarsCard({
  title,
  info,
  icon,
  value,
  delta,
  bars,
  tone = 'tone-butter',
}: {
  title: string;
  info: string;
  icon: ReactNode;
  value: string;
  delta: { value: string; up: boolean; note: string };
  bars: { label: string; value: number; display: string }[];
  tone?: string;
}) {
  const max = Math.max(...bars.map((b) => b.value)) || 1;
  const peak = bars.reduce((a, b) => (b.value > a.value ? b : a), bars[0]);

  return (
    <article className={`hero-card ${tone} hero-card-bars`}>
      <header className="hero-head">
        <Tile tone={tone}>{icon}</Tile>
        <h3>{title}</h3>
        <Info text={info} />
      </header>
      <strong className="hero-big">{value}</strong>
      <Delta value={delta.value} up={delta.up} note={delta.note} />
      <div className="hero-bars">
        {bars.map((b) => (
          <div key={b.label} className={`hero-bar ${b.label === peak.label ? 'peak' : ''}`}>
            {b.label === peak.label && (
              <span className="bar-tip">
                {b.label}
                <b>{b.display}</b>
              </span>
            )}
            <span style={{ height: `${Math.max(8, (b.value / max) * 100)}%` }} />
            <em>{b.label[0]}</em>
          </div>
        ))}
      </div>
    </article>
  );
}

/* ---------- 4. segmented progress with people ---------- */

export function SegmentedCard({
  title,
  info,
  icon,
  value,
  qualifier,
  segments,
  people,
  link,
  onOpen,
  tone = 'tone-sky',
}: {
  title: string;
  info: string;
  icon: ReactNode;
  value: string;
  qualifier: string;
  segments: number[];
  people: { label: string; image?: string }[];
  link?: string;
  onOpen?: () => void;
  tone?: string;
}) {
  const total = segments.reduce((a, b) => a + b, 0) || 1;

  return (
    <article className={`hero-card ${tone}`}>
      <header className="hero-head">
        <h3>{title}</h3>
        <Info text={info} />
        <Tile tone={tone}>{icon}</Tile>
      </header>
      <strong className="hero-big">{value}</strong>
      <p className="hero-qualifier">{qualifier}</p>

      <div className="hero-segments">
        {segments.map((s, i) => (
          <span key={i} style={{ flex: s / total }} />
        ))}
      </div>

      <div className="hero-people">
        {people.slice(0, 4).map((p) => (
          <Thumb key={p.label} src={p.image} label={p.label} size={26} radius={999} className="hero-avatar" />
        ))}
        {people.length > 4 && <span className="hero-avatar more">+{people.length - 4}</span>}
      </div>

      {link && (
        <button className="hero-link" onClick={onOpen} type="button">
          {link}
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h13M13 6l6 6-6 6" />
          </svg>
        </button>
      )}
    </article>
  );
}

/* ---------- icons ---------- */

export const HeroIcons = {
  bolt: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 3 5 14h6l-1 7 8-11h-6z" />
    </svg>
  ),
  calendar: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
      <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
      <path d="M3.5 10h17M8 3.5v3M16 3.5v3" />
    </svg>
  ),
  users: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 19a6 6 0 0 1 12 0M16 5.5a3 3 0 0 1 0 5.6M17.5 19a5.5 5.5 0 0 0-2-4.3" />
    </svg>
  ),
  invoice: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 3.5h9l4 4V20a.5.5 0 0 1-.5.5h-12A.5.5 0 0 1 6 20z" />
      <path d="M14.5 3.5V8H19M9 12h6M9 15.5h4" />
    </svg>
  ),
  chart: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
      <path d="M4 19V9M10 19V5M16 19v-7M22 19H2" />
    </svg>
  ),
};
