/** Hand-rolled SVG charts. No chart library, no images. */

import { useState } from 'react';
import { isRTL, num, tp } from '../i18n';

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

export function Sparkline({
  values,
  width = 120,
  height = 34,
  color = 'var(--accent)',
}: {
  values: number[];
  width?: number;
  height?: number;
  color?: string;
}) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => ({
    x: (i / (values.length - 1)) * width,
    y: height - 3 - ((v - min) / span) * (height - 6),
  }));
  const d = smooth(pts);
  const id = `sp-${values.length}-${Math.round(max)}`;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="spark chart-svg" preserveAspectRatio="none">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L ${width} ${height} L 0 ${height} Z`} fill={`url(#${id})`} />
      <path d={d} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function niceScale(min: number, max: number, count = 4) {
  const span = max - min || Math.abs(max) || 1;
  const rough = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(rough)));
  const norm = rough / mag;
  const step = (norm >= 7.5 ? 10 : norm >= 3.5 ? 5 : norm >= 1.5 ? 2 : 1) * mag;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Math.round(v * 1000) / 1000);
  return { ticks, lo, hi };
}

const axisLabel = (v: number) => {
  /* Arabic reads the thousands as a word, not a Latin "k": 4k is "4 آلاف" and 3.8k
   * is "3.8 آلاف". The numeral itself follows the locale through num(). */
  const arabic = isRTL();
  if (Math.abs(v) >= 1000) {
    const k = v / 1000;
    const figure = Number.isInteger(k) ? num(k) : num(k, { maximumFractionDigits: 1 });
    return arabic ? `${figure} آلاف` : `${figure}k`;
  }
  return num(v);
};

export function LineChart({
  series,
  labels,
  height = 240,
  format = (v: number) => num(Math.round(v)),
}: {
  series: { name: string; color: string; values: number[] }[];
  labels: string[];
  height?: number;
  format?: (v: number) => string;
}) {
  const W = 720;
  const H = height;
  const pad = { l: 46, r: 14, t: 16, b: 26 };
  const all = series.flatMap((s) => s.values);
  const { ticks, lo, hi } = niceScale(Math.min(...all), Math.max(...all), 4);
  const [hover, setHover] = useState<number | null>(null);

  const count = Math.max(...series.map((s) => s.values.length));
  const x = (i: number) => pad.l + (i / Math.max(1, count - 1)) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - (v - lo) / (hi - lo || 1)) * (H - pad.t - pad.b);

  const track = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const raw = (e.clientX - rect.left) / rect.width;
    /* In Arabic the time axis runs the other way, so a pointer at the left edge is the
     * newest point, not the oldest. */
    const ratio = isRTL() ? 1 - raw : raw;
    const px = ratio * W;
    const i = Math.round(((px - pad.l) / (W - pad.l - pad.r)) * (count - 1));
    setHover(Math.min(count - 1, Math.max(0, i)));
  };

  return (
    <div className="lc-wrap" style={{ height }} onMouseMove={track} onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} className="line-chart chart-svg" preserveAspectRatio="none" role="img" aria-label={tp('{series} over time', { series: series.map((s) => s.name).join(', ') })}>
        <defs>
          {series.map((s, i) => (
            <linearGradient key={s.name} id={`lc${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity="0.22" />
              <stop offset="100%" stopColor={s.color} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>

        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="var(--grid)" strokeWidth="1" strokeDasharray="2 6" />
            <text x={pad.l - 10} y={y(t) + 3} textAnchor="end" className="axis">
              {axisLabel(t)}
            </text>
          </g>
        ))}

        {series.map((s, i) => {
          const pts = s.values.map((v, j) => ({ x: x(j), y: y(v) }));
          const d = smooth(pts);
          return (
            <g key={s.name}>
              <path d={`${d} L ${pts[pts.length - 1].x} ${H - pad.b} L ${pad.l} ${H - pad.b} Z`} fill={`url(#lc${i})`} className="lc-fill" />
              <path d={d} className="lc-line" fill="none" stroke={s.color} strokeWidth="2.2" strokeLinecap="round" pathLength={1} />
            </g>
          );
        })}

        {labels.map((l, i) =>
          l ? (
            <text key={l + i} x={x(i)} y={H - 6} textAnchor="middle" className="axis">
              {l}
            </text>
          ) : null,
        )}

        {hover !== null && (
          <g pointerEvents="none">
            <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={H - pad.b} stroke="var(--ink)" strokeOpacity="0.18" strokeWidth="1" />
            {series.map((s) => (
              <circle key={s.name} cx={x(hover)} cy={y(s.values[hover])} r="4" fill={s.color} stroke="var(--surface)" strokeWidth="2" />
            ))}
          </g>
        )}
      </svg>

      {hover !== null && (
        <div className="lc-tip" style={{ left: `${(x(hover) / W) * 100}%` }}>
          <span className="lc-tip-date">{labels[hover] || ''}</span>
          {series.map((s) => (
            <span key={s.name} className="lc-tip-row">
              <i style={{ background: s.color }} />
              {s.name}
              <strong>{format(s.values[hover])}</strong>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export function Donut({
  slices,
  size = 200,
  thickness = 26,
  centerLabel,
  centerValue,
}: {
  slices: { label: string; value: number; color: string }[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
  centerValue?: string;
}) {
  const total = slices.reduce((a, s) => a + s.value, 0);
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="donut-wrap" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="donut chart-svg">
        <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
          {slices.map((s) => {
            const len = (s.value / total) * c;
            const el = (
              <circle
                key={s.label}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={s.color}
                strokeWidth={thickness}
                strokeDasharray={`${len - 2} ${c - len + 2}`}
                strokeDashoffset={-offset}
                strokeLinecap="round"
              />
            );
            offset += len;
            return el;
          })}
        </g>
      </svg>
      <div className="donut-center">
        <div className="donut-value">{centerValue}</div>
        <div className="donut-label">{centerLabel}</div>
      </div>
    </div>
  );
}

export function Bars({
  data,
  height = 220,
}: {
  data: { label: string; value: number; color?: string }[];
  height?: number;
}) {
  const max = Math.max(...data.map((d) => d.value)) * 1.05;
  return (
    <div className="bars" style={{ height }}>
      {data.map((d) => (
        <div className="bar-col" key={d.label}>
          <div className="bar-track">
            <div
              className="bar"
              style={{ height: `${(d.value / max) * 100}%`, background: d.color ?? 'var(--accent)' }}
              title={`${d.label}: ${num(d.value)}`}
            />
          </div>
          <span className="bar-label">{d.label}</span>
        </div>
      ))}
    </div>
  );
}
