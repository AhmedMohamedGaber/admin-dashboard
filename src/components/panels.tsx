import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useStore } from '../store';
import { EASE } from './motion';
import { fmtDayMonth, num, t, tp } from '../i18n';

function useNow(intervalMs: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}

/** Renders a timestamp as a relative time that stays current. */
export function relativeTime(iso: string, now: number) {
  const at = Date.parse(iso);
  if (Number.isNaN(at)) return '';
  const secs = Math.round((now - at) / 1000);
  if (secs < 45) return t('just now');
  const mins = Math.round(secs / 60);
  if (mins < 60) return tp('{n}m ago', { n: num(mins) });
  const hours = Math.round(mins / 60);
  if (hours < 24) return tp('{n}h ago', { n: num(hours) });
  const days = Math.round(hours / 24);
  if (days < 7) return tp('{n}d ago', { n: num(days) });
  return fmtDayMonth(new Date(at));
}

function useOutside(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close]);
  return ref;
}

export function NotificationsPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { notifs, unread, markRead, markAllRead } = useStore();
  const ref = useOutside(open, onClose);
  const now = useNow(30_000);

  return (
    <div className="pop-wrap" ref={ref}>
      <AnimatePresence>
        {open && (
          <motion.div
            className="pop"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.99 }}
            transition={{ duration: 0.2, ease: EASE }}
          >
            <header className="pop-head">
              <h3>{t('Notifications')}</h3>
              <button className="link-btn" onClick={markAllRead} disabled={unread === 0}>{t('Mark all read')}</button>
            </header>
            <div className="pop-list">
              {notifs.map((n) => (
                <button
                  key={n.id}
                  className={`notif ${n.read ? '' : 'unread'}`}
                  onClick={() => markRead(n.id)}
                >
                  <span className="notif-dot" aria-hidden />
                  <span className="notif-body">
                    <strong>{n.title}</strong>
                    <span>{n.body}</span>
                  </span>
                  <span className="notif-when">{relativeTime(n.at, now)}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function ProfileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { session, signOut } = useStore();
  const ref = useOutside(open, onClose);

  return (
    <div className="pop-wrap" ref={ref}>
      <AnimatePresence>
        {open && (
          <motion.div
            className="pop pop-right"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.99 }}
            transition={{ duration: 0.2, ease: EASE }}
          >
            <div className="profile-card">
              <div className="avatar avatar-lg">{(session?.name ?? 'GaberX').slice(0, 2).toUpperCase()}</div>
              <div>
                <strong>{session?.name ?? 'GaberX admin'}</strong>
                <span>{session?.email ?? 'admin@gaberx.app'}</span>
              </div>
            </div>
            <div className="profile-meta">
              <div>
                <span>{t('Plan')}</span>
                <strong>{t('Pro')}</strong>
              </div>
              <div>
                <span>{t('Seats')}</span>
                <strong>{t('4 of 10')}</strong>
              </div>
              <div>
                <span>{t('Renews')}</span>
                <strong>{t('12 Jan 2027')}</strong>
              </div>
            </div>
            <button className="btn profile-signout" onClick={signOut}>{t('Sign out')}</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
