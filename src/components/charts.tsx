/** Hand-rolled SVG charts. No chart library, no images. */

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
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="spark" preserveAspectRatio="none">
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

export function LineChart({
  series,
  labels,
  height = 240,
}: {
  series: { name: string; color: string; values: number[] }[];
  labels: string[];
  height?: number;
}) {
  const W = 720;
  const H = height;
  const pad = { l: 44, r: 12, t: 14, b: 26 };
  const all = series.flatMap((s) => s.values);
  const max = Math.max(...all) * 1.08;
  const min = Math.min(...all) * 0.85;

  const x = (i: number, n: number) => pad.l + (i / (n - 1)) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - (v - min) / (max - min)) * (H - pad.t - pad.b);

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => min + f * (max - min));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="line-chart" preserveAspectRatio="none">
      <defs>
        {series.map((s, i) => (
          <linearGradient key={s.name} id={`lc${i}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={s.color} stopOpacity="0.24" />
            <stop offset="100%" stopColor={s.color} stopOpacity="0" />
          </linearGradient>
        ))}
      </defs>

      {ticks.map((t) => (
        <g key={t}>
          <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="var(--grid)" strokeWidth="1" strokeDasharray="2 6" />
          <text x={pad.l - 10} y={y(t) + 3} textAnchor="end" className="axis">
            {t >= 10000 ? `${Math.round(t / 1000)}k` : `${(t / 1000).toFixed(1)}k`}
          </text>
        </g>
      ))}

      {series.map((s, i) => {
        const pts = s.values.map((v, j) => ({ x: x(j, s.values.length), y: y(v) }));
        const d = smooth(pts);
        return (
          <g key={s.name}>
            <path d={`${d} L ${pts[pts.length - 1].x} ${H - pad.b} L ${pad.l} ${H - pad.b} Z`} fill={`url(#lc${i})`} />
            <path d={d} fill="none" stroke={s.color} strokeWidth="2.2" strokeLinecap="round" />
          </g>
        );
      })}

      {labels.map((l, i) =>
        l ? (
          <text key={l + i} x={x(i, labels.length)} y={H - 6} textAnchor="middle" className="axis">
            {l}
          </text>
        ) : null,
      )}
    </svg>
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
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="donut">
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
              title={`${d.label}: ${d.value.toLocaleString('en-US')}`}
            />
          </div>
          <span className="bar-label">{d.label}</span>
        </div>
      ))}
    </div>
  );
}
