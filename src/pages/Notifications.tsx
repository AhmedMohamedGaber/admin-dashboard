import { useMemo, useState } from 'react';
import { useStore, type Notif, type NotifKind, type NotifPrefs } from '../store';
import { num, t, tp } from '../i18n';

const TABS = ['All', 'Unread', 'Read'] as const;

const KIND_STYLE: Record<NotifKind, { label: string; bg: string }> = {
  payment: { label: 'Payment', bg: 'var(--accent-soft)' },
  account: { label: t('Account'), bg: 'var(--surface-2)' },
  report: { label: t('Report'), bg: 'var(--surface-2)' },
  alert: { label: t('Alert'), bg: 'var(--accent-soft)' },
};

const KINDS: { id: NotifKind | 'all'; label: string }[] = [
  { id: 'all', label: t('Every kind') },
  { id: 'payment', label: 'Payments' },
  { id: 'account', label: t('Account') },
  { id: 'report', label: t('Reports') },
  { id: 'alert', label: t('Alerts') },
];

const PREFS: { key: keyof NotifPrefs; label: string; note: string }[] = [
  { key: 'email', label: t('Email'), note: t('Sent to the account address') },
  { key: 'push', label: 'Push', note: t('Browser notifications, off by default') },
  { key: 'digest', label: t('Weekly digest'), note: t('One summary every Monday morning') },
];

const when = (iso: string) => {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return t('just now');
  if (mins < 60) return tp('{n}m ago', { n: num(mins) });
  const hours = Math.round(mins / 60);
  if (hours < 24) return tp('{n}h ago', { n: num(hours) });
  const days = Math.round(hours / 24);
  return tp('{n}d ago', { n: num(days) });
};

const bucket = (iso: string) => {
  const age = Date.now() - new Date(iso).getTime();
  if (age < 86_400_000) return t('Today');
  if (age < 172_800_000) return t('Yesterday');
  return t('Earlier');
};

export default function Notifications() {
  const { notifs, unread, markRead, markUnread, markAllRead, dismissNotif, notifPrefs, setNotifPref } = useStore();
  const [tab, setTab] = useState<(typeof TABS)[number]>('All');
  const [kind, setKind] = useState<NotifKind | 'all'>('all');

  const rows = useMemo(() => {
    let list = [...notifs].sort((a, b) => b.at.localeCompare(a.at));
    if (tab === t('Unread')) list = list.filter((n) => !n.read);
    if (tab === t('Read')) list = list.filter((n) => n.read);
    if (kind !== 'all') list = list.filter((n) => n.kind === kind);
    return list;
  }, [notifs, tab, kind]);

  const groups = useMemo(() => {
    const map = new Map<string, Notif[]>();
    for (const n of rows) {
      const key = bucket(n.at);
      map.set(key, [...(map.get(key) ?? []), n]);
    }
    return [...map.entries()];
  }, [rows]);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('Notifications')}</h1>
          <p className="page-sub">
            {tp('{n} unread of {total} · read state and channel choices are saved in this browser', {
              n: num(unread),
              total: num(notifs.length),
            })}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-full bg-surface-2 p-1" role="tablist">
            {TABS.map((key) => (
              <button
                key={key}
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={`border-0 rounded-full px-3 py-1 text-[12px] font-semibold ${tab === key ? 'bg-surface text-ink shadow-soft' : 'bg-transparent text-muted'}`}
              >
                {t(key)}
              </button>
            ))}
          </div>
          <button
            onClick={markAllRead}
            disabled={unread === 0}
            className={`rounded-full px-3 py-1.5 text-[12px] font-semibold ${unread === 0 ? 'cursor-default border border-line bg-surface-2 text-muted' : 'btn-ink'}`}
          >{t('Mark all read')}</button>
        </div>
      </div>

      <div className="grid items-start gap-3 lg:grid-cols-[1fr_280px]">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap gap-1.5">
            {KINDS.map((k) => (
              <button
                key={k.id}
                onClick={() => setKind(k.id)}
                aria-pressed={kind === k.id}
                className={`border-0 rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${
                  kind === k.id ? 'bg-ink text-[var(--surface)]' : 'bg-surface-2 text-ink-soft hover:text-ink'
                }`}
                style={kind === k.id ? { background: 'var(--ink)', color: 'var(--surface)' } : undefined}
              >
                {t(k.label)}
              </button>
            ))}
          </div>

          {groups.length === 0 && (
            <div className="rounded-[16px] border border-line bg-surface p-4 text-center">
              <div className="text-[13px] font-semibold text-ink">{t('Nothing here')}</div>
              <p className="m-0 mt-1 text-[12px] text-muted">{t('No notifications match this filter. Change the tab or the kind above.')}</p>
            </div>
          )}

          {groups.map(([label, list]) => (
            <div key={label} className="mb-3">
              <div className="mb-1 text-[11px] font-bold uppercase tracking-wide text-muted">{label}</div>
              <div className="overflow-hidden rounded-[16px] border border-line bg-surface">
                {list.map((n) => {
                  const style = KIND_STYLE[n.kind];
                  return (
                    <div key={n.id} className={`flex items-start gap-2 border-b border-line px-3 py-2 last:border-b-0 ${n.read ? '' : 'bg-surface-2'}`}>
                      <span
                        className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                        style={{ background: n.read ? 'transparent' : 'var(--accent)', border: n.read ? '1px solid var(--line)' : 'none' }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-1.5">
                          <span className="text-[12.5px] font-semibold text-ink">{n.title}</span>
                          <span className="rounded-full px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink" style={{ background: style.bg }}>
                            {style.label}
                          </span>
                          <span className="text-[11px] text-muted">{when(n.at)}</span>
                        </div>
                        <div className="text-[12px] text-muted">{n.body}</div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          onClick={() => (n.read ? markUnread(n.id) : markRead(n.id))}
                          className="rounded-full border border-line bg-surface px-2 py-1 text-[11px] font-semibold text-ink"
                          aria-label={n.read ? tp('Mark {title} unread', { title: n.title }) : tp('Mark {title} read', { title: n.title })}
                        >
                          {n.read ? t('Unread') : t('Read')}
                        </button>
                        <button
                          onClick={() => dismissNotif(n.id)}
                          className="rounded-full border border-line bg-surface px-2 py-1 text-[11px] font-semibold text-muted"
                          aria-label={tp('Dismiss {title}', { title: n.title })}
                        >{t('Dismiss')}</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="min-w-0 grid gap-2 rounded-[16px] border border-line bg-surface p-3">
          <div>
            <div className="text-[13px] font-semibold text-ink">{t('How you hear about it')}</div>
            <div className="text-[11.5px] text-muted">{t('Channel choices are saved in this browser')}</div>
          </div>
          {PREFS.map((p) => (
            <div key={p.key} className="flex items-center justify-between gap-2 border-t border-line pt-2">
              <div className="min-w-0">
                <div className="text-[12.5px] font-semibold text-ink">{t(p.label)}</div>
                <div className="text-[11px] text-muted">{p.note}</div>
              </div>
              <button
                onClick={() => setNotifPref(p.key)}
                aria-pressed={notifPrefs[p.key]}
                aria-label={tp('{label} notifications', { label: t(p.label) })}
                className="relative h-6 w-11 shrink-0 rounded-full border-0"
                style={{ background: notifPrefs[p.key] ? 'var(--accent)' : 'var(--surface-2)' }}
              >
                <span
                  className="absolute top-0.5 h-5 w-5 rounded-full transition-all"
                  style={{ left: notifPrefs[p.key] ? 22 : 2, background: 'var(--surface)' }}
                />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
