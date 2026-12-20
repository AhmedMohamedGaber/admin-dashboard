import { deniedReason } from '../lib/access';
import { useMemo, useState } from 'react';
import { useStore } from '../store';
import { calendarSeed } from '../data/mock';
import type { Route } from '../App';
import { fmtDay, fmtDayMonth, fmtMonthYear, fmtWeekdayShort, money, num, t, tp } from '../i18n';

type Kind = 'payment' | 'delivery' | 'refund' | 'team' | 'review' | 'launch' | 'call';

type Event = {
  id: string;
  /** yyyy-mm-dd */
  day: string;
  time: string;
  label: string;
  kind: Kind;
  amount?: number;
};

const DAY_MS = 86400000;
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const startOfWeek = (d: Date) => {
  const c = new Date(d);
  c.setDate(c.getDate() - ((c.getDay() + 6) % 7));
  c.setHours(0, 0, 0, 0);
  return c;
};

const KIND: Record<Kind, { label: string; dot: string; chip: string }> = {
  payment: { label: t('Payment'), dot: 'bg-accent', chip: 'bg-accent-soft/60 text-ink' },
  delivery: { label: t('Delivery'), dot: 'bg-mint', chip: 'bg-mint/70 text-ink' },
  refund: { label: t('Refund'), dot: 'bg-sky', chip: 'bg-sky/70 text-ink' },
  team: { label: t('Team'), dot: 'bg-butter', chip: 'bg-butter/70 text-ink' },
  review: { label: t('Review'), dot: 'bg-sage', chip: 'bg-sage/70 text-ink' },
  launch: { label: t('Launch'), dot: 'bg-peach', chip: 'bg-peach/70 text-ink' },
  call: { label: t('Call'), dot: 'bg-sidebar', chip: 'bg-sidebar/50 text-ink' },
};


export default function Calendar({ onNavigate }: { onNavigate?: (r: Route) => void } = {}) {
  const { orders, events: storedEvents, addEvent, can, role } = useStore();
  const canWrite = can('workspace.write');
  const today = useMemo(() => new Date(), []);
  const [view, setView] = useState<'month' | 'week'>('month');
  const [anchor, setAnchor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [creating, setCreating] = useState(false);
  const [eventTitle, setEventTitle] = useState('');
  const [day, setDay] = useState(() => iso(new Date()));
  const [time, setTime] = useState('10:00');
  const [error, setError] = useState('');

  const events = useMemo<Event[]>(() => {
    const out: Event[] = [];
    orders.slice(0, 90).forEach((o, i) => {
      const paid = new Date(o.date);
      const kind: Kind = o.status === 'refunded' ? 'refund' : 'payment';
      out.push({
        id: `${o.id}-pay`,
        day: iso(paid),
        time: `${String(8 + (i % 10)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`,
        label: tp('{kind} · {customer}', { kind: t(kind === 'refund' ? 'Refund' : 'Payment'), customer: o.customer }),
        kind,
        amount: o.amount,
      });
      const ship = new Date(paid.getTime() + 3 * DAY_MS);
      out.push({
        id: `${o.id}-ship`,
        day: iso(ship),
        time: '11:00',
        label: tp('{kind} · {customer}', { kind: t('Delivery'), customer: o.customer }),
        kind: 'delivery',
        amount: o.amount,
      });
    });
    calendarSeed.forEach((e) => out.push({ ...e }));
    storedEvents.forEach((e) => out.push({ ...e }));
    return out.sort((a, b) => (a.day + a.time).localeCompare(b.day + b.time));
  }, [orders, today, storedEvents]);

  const add = () => {
    if (eventTitle.trim().length < 2) {
      setError(t('Give the event a name.'));
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) {
      setError(t('Use a date like 2026-12-20.'));
      return;
    }
    addEvent({ day, time, label: eventTitle.trim(), kind: 'team' });
    setAnchor(new Date(`${day}T00:00:00`));
    setEventTitle('');
    setError('');
    setCreating(false);
  };

  const byDay = useMemo(() => {
    const map = new Map<string, Event[]>();
    events.forEach((e) => {
      const list = map.get(e.day) ?? [];
      list.push(e);
      map.set(e.day, list);
    });
    return map;
  }, [events]);

  const monthCells = useMemo(() => {
    const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
    const gridStart = startOfWeek(first);
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(gridStart.getTime() + i * DAY_MS);
      return { date: d, key: iso(d), inMonth: d.getMonth() === anchor.getMonth() };
    });
  }, [anchor]);

  const weekCells = useMemo(() => {
    const start = startOfWeek(anchor);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start.getTime() + i * DAY_MS);
      return { date: d, key: iso(d) };
    });
  }, [anchor]);

  const todayKey = iso(today);
  const step = (dir: number) => {
    setAnchor((a) =>
      view === 'month'
        ? new Date(a.getFullYear(), a.getMonth() + dir, 1)
        : new Date(a.getTime() + dir * 7 * DAY_MS),
    );
  };
  const title = fmtMonthYear(anchor);
  const weekTitle = `${fmtDayMonth(weekCells[0].date)} – ${fmtDayMonth(weekCells[6].date)}`;
  const upcoming = useMemo(() => {
    const seen = new Set<string>();
    const out: Event[] = [];
    events
      .filter((e) => e.day >= todayKey)
      .forEach((e) => {
        const key = e.kind === 'team' ? 'team' : e.label;
        if (seen.has(key) || out.length >= 6) return;
        seen.add(key);
        out.push(e);
      });
    return out;
  }, [events, todayKey]);
  const thisMonth = events.filter((e) => e.day.startsWith(`${anchor.getFullYear()}-${String(anchor.getMonth() + 1).padStart(2, '0')}`));
  const monthValue = thisMonth.filter((e) => e.kind === 'payment').reduce((a, e) => a + (e.amount ?? 0), 0);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('Calendar')}</h1>
          <p className="page-sub">{t('Payments and deliveries built from the orders, plus the events you add here, saved in this browser')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => { setCreating((c) => !c); setError(''); }}
            disabled={!canWrite}
            title={canWrite ? undefined : deniedReason(role, 'workspace.write', 'add events')}
            className="btn-ink rounded-full px-3 py-1.5 text-[12px] font-semibold disabled:cursor-not-allowed disabled:opacity-50"
          >
            {creating ? t('Close') : t('New event')}
          </button>
          <div className="flex items-center gap-1 rounded-full bg-surface-2 p-1">
            {([['month', 'Month'], ['week', 'Week']] as const).map(([v, label]) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`border-0 rounded-full px-3 py-1 text-[12px] font-semibold capitalize ${view === v ? 'bg-surface text-ink shadow-soft' : 'text-muted'}`}
                aria-pressed={view === v}
              >
                {t(label)}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            <button className="btn" onClick={() => step(-1)} aria-label={t('Previous')}>‹</button>
            <button className="btn" onClick={() => setAnchor(new Date(today.getFullYear(), today.getMonth(), 1))}>{t('Today')}</button>
            <button className="btn" onClick={() => step(1)} aria-label={t('Next')}>›</button>
          </div>
        </div>
      </div>

      {creating && (
        <div className="mb-3 flex flex-wrap items-end gap-2 rounded-card border border-line bg-surface p-3 shadow-card">
          <label className="flex min-w-[200px] flex-1 flex-col gap-1 text-[11px] font-semibold uppercase tracking-wide text-muted">{t('Event')}<input
              value={eventTitle}
              onChange={(e) => setEventTitle(e.target.value)}
              placeholder={t('Design review')}
              className="rounded-full border border-line bg-surface-2 px-3 py-1.5 text-[12.5px] font-normal normal-case tracking-normal text-ink outline-none focus:border-accent"
            />
          </label>
          <label className="flex flex-col gap-1 text-[11px] font-semibold uppercase tracking-wide text-muted">{t('Date')}<input
              value={day}
              onChange={(e) => setDay(e.target.value)}
              placeholder="2026-12-20"
              className="rounded-full border border-line bg-surface-2 px-3 py-1.5 text-[12.5px] font-normal normal-case tracking-normal text-ink outline-none focus:border-accent"
            />
          </label>
          <label className="flex flex-col gap-1 text-[11px] font-semibold uppercase tracking-wide text-muted">{t('Time')}<input
              value={time}
              onChange={(e) => setTime(e.target.value)}
              placeholder="10:00"
              className="w-[90px] rounded-full border border-line bg-surface-2 px-3 py-1.5 text-[12.5px] font-normal normal-case tracking-normal text-ink outline-none focus:border-accent"
            />
          </label>
          <button onClick={add} className="btn-ink rounded-full px-3 py-1.5 text-[12px] font-semibold">{t('Add event')}</button>
          {error && <span className="text-[12px] font-semibold text-accent">{error}</span>}
        </div>
      )}

      <div className="mb-4 grid gap-4 sm:grid-cols-3">
        <div className="rounded-card border border-line bg-surface p-4 shadow-soft">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-muted">{t('Payments this month')}</div>
          <div className="mt-1 text-[26px] font-semibold tracking-tight text-ink">{money(monthValue)}</div>
          <div className="mt-1 text-[12px] text-muted">
            {tp(t('{n} payments'), { n: num(thisMonth.filter((e) => e.kind === 'payment').length) })}
          </div>
        </div>
        <div className="rounded-card border border-line bg-surface p-4 shadow-soft">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-muted">{t('Deliveries')}</div>
          <div className="mt-1 text-[26px] font-semibold tracking-tight text-ink">{thisMonth.filter((e) => e.kind === 'delivery').length}</div>
          <div className="mt-1 text-[12px] text-muted">{tp('scheduled in {month}', { month: title })}</div>
        </div>
        <div className="rounded-card border border-line bg-surface p-4 shadow-soft">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-muted">{t('Next up')}</div>
          <div className="mt-1 truncate text-[15px] font-semibold text-ink">{t(upcoming[0]?.label ?? 'Nothing scheduled')}</div>
          <div className="mt-1 text-[12px] text-muted">{upcoming[0] ? `${upcoming[0].day} · ${upcoming[0].time}` : '—'}</div>
        </div>
      </div>

      {view === 'month' ? (
        <div className="overflow-hidden rounded-card border border-line bg-surface shadow-card">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
            <div className="flex items-center gap-3 text-[11px] text-muted">
              {(['payment', 'delivery', 'refund', 'team'] as Kind[]).map((k) => (
                <span key={k} className="flex items-center gap-1.5">
                  <i className={`inline-block h-2 w-2 rounded-full ${KIND[k].dot}`} />
                  {KIND[k].label}
                </span>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-7 border-b border-line bg-surface-2/60">
            {[t('Mon'), t('Tue'), t('Wed'), t('Thu'), t('Fri'), t('Sat'), t('Sun')].map((d) => (
              <div key={d} className="px-2 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {monthCells.map((cell) => {
              const list = byDay.get(cell.key) ?? [];
              const isToday = cell.key === todayKey;
              return (
                <div
                  key={cell.key}
                  className={`min-h-[52px] border-b border-r border-line p-1 sm:min-h-[92px] sm:p-1.5 last:border-r-0 ${cell.inMonth ? '' : 'bg-surface-2/40'}`}
                >
                  <div className={`mb-1 flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold ${isToday ? 'bg-accent text-white' : cell.inMonth ? 'text-ink-soft' : 'text-muted'}`}>
                    {cell.date.getDate()}
                  </div>
                  <div className="flex flex-wrap gap-1 sm:hidden">
                    {list.slice(0, 4).map((e) => (
                      <i key={e.id} className={`h-1.5 w-1.5 rounded-full ${KIND[e.kind].dot}`} />
                    ))}
                  </div>
                  <div className="hidden flex-col gap-1 sm:flex">
                    {list.slice(0, 2).map((e) => (
                      <button
                        key={e.id}
                        onClick={() => e.kind !== 'team' && onNavigate?.('orders')}
                        className={`truncate border-0 rounded-md px-1.5 py-0.5 text-left text-[10.5px] font-medium ${KIND[e.kind].chip}`}
                        title={`${e.time} ${t(e.label)}`}
                      >
                        {e.time} {t(e.label)}
                      </button>
                    ))}
                    {list.length > 2 && <span className="px-1 text-[10px] font-semibold text-muted">{list.length - 2} {t('more')}</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
          {weekCells.map((cell) => {
            const list = byDay.get(cell.key) ?? [];
            const isToday = cell.key === todayKey;
            return (
              <div key={cell.key} className={`rounded-card border border-line bg-surface p-3 shadow-soft ${isToday ? 'ring-2 ring-accent/40' : ''}`}>
                <div className="flex items-baseline justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-muted">{fmtWeekdayShort(cell.date)}</span>
                  <span className={`text-[13px] font-semibold ${isToday ? 'text-accent' : 'text-ink'}`}>{cell.date.getDate()}</span>
                </div>
                <div className="mt-2 flex flex-col gap-1.5">
                  {list.length === 0 && <span className="text-[11px] text-muted">—</span>}
                  {list.map((e) => (
                    <div key={e.id} className={`rounded-md px-2 py-1 text-[11px] ${KIND[e.kind].chip}`}>
                      <div className="font-semibold">{e.time}</div>
                      <div className="truncate">{t(e.label)}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-4 rounded-card border border-line bg-surface p-4 shadow-soft">
        <h2 className="mb-3 text-[15px] font-semibold text-ink">{t('Coming up')}</h2>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {upcoming.map((e) => (
            <div key={e.id} className="flex items-center gap-2 rounded-tile border border-line px-3 py-2">
              <i className={`h-2 w-2 shrink-0 rounded-full ${KIND[e.kind].dot}`} />
              <div className="min-w-0">
                <div className="truncate text-[12.5px] font-medium text-ink">{t(e.label)}</div>
                <div className="text-[11px] text-muted">{fmtDay(new Date(e.day))} · {e.time}{e.amount ? ` · ${money(e.amount)}` : ''}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-3 text-[11.5px] text-muted">
        {view === 'week' ? weekTitle : title} · {tp(t('{e} events seeded from {o} orders'), { e: num(events.length), o: num(orders.length) })}
      </p>
    </div>
  );
}
