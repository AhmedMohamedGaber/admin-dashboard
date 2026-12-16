import { useMemo, useState } from 'react';
import { Card, EmptyState } from '../components/ui';
import { relativeTime } from '../components/panels';
import { useStore } from '../store';

const TABS = ['All', 'Unread', 'Read'] as const;

export default function Notifications() {
  const { notifs, unread, markRead, markAllRead } = useStore();
  const [tab, setTab] = useState<(typeof TABS)[number]>('All');
  const now = Date.now();

  const rows = useMemo(() => {
    if (tab === 'Unread') return notifs.filter((n) => !n.read);
    if (tab === 'Read') return notifs.filter((n) => n.read);
    return notifs;
  }, [notifs, tab]);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-sub">{unread} unread of {notifs.length}</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <div className="segmented" role="tablist">
            {TABS.map((t) => (
              <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
                {t}
              </button>
            ))}
          </div>
          <button className="btn" onClick={markAllRead} disabled={unread === 0}>Mark all read</button>
        </div>
      </div>

      <Card>
        {rows.length === 0 && (
          <EmptyState title="Nothing here" body="You are all caught up. New alerts will appear here." />
        )}
        {rows.length > 0 && (
          <div className="notif-page-list">
            {rows.map((n) => (
              <button key={n.id} className={`notif-row ${n.read ? '' : 'unread'}`} onClick={() => markRead(n.id)}>
                <span className="notif-dot" aria-hidden />
                <span className="notif-body">
                  <strong>{n.title}</strong>
                  <span>{n.body}</span>
                </span>
                <span className="notif-when">{relativeTime(n.at, now)}</span>
              </button>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
