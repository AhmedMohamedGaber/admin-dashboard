import { deniedReason } from '../lib/access';
import { useMemo, useState } from 'react';
import { useStore, type Mail } from '../store';
import { count, fmtDay, fmtDayMonth, t, tp, type CountForms } from '../i18n';

const FOLDERS = [
  { id: 'inbox', label: t('Inbox') },
  { id: 'sent', label: t('Sent') },
  { id: 'archive', label: t('Archive') },
] as const;

const initials = (name: string) =>
  name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

const MESSAGE_NOUN: CountForms = { en: ['message', 'messages'], ar: ['رسالة', 'رسالتان', 'رسائل', 'رسالة'] };

export default function Inbox() {
  const { mail, markMailRead, toggleStar, sendMail, can, role } = useStore();
  const canWrite = can('workspace.write');
  const [folder, setFolder] = useState<'inbox' | 'sent' | 'archive'>('inbox');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [composing, setComposing] = useState(false);
  const [to, setTo] = useState('');
  const [subject, setSubject] = useState('');
  const [draftBody, setDraftBody] = useState('');
  const [error, setError] = useState('');

  const list = useMemo(
    () =>
      mail
        .filter((m) => m.folder === folder)
        .filter((m) => {
          const q = query.trim().toLowerCase();
          if (!q) return true;
          return `${m.from} ${m.subject} ${m.preview}`.toLowerCase().includes(q);
        })
        .sort((a, b) => (b.day + b.time).localeCompare(a.day + a.time)),
    [mail, folder, query],
  );

  const open: Mail | undefined = mail.find((m) => m.id === openId) ?? list[0];
  const unreadInbox = mail.filter((m) => m.folder === 'inbox' && m.unread).length;

  const select = (m: Mail) => {
    setOpenId(m.id);
    if (m.unread) markMailRead(m.id);
  };

  const send = () => {
    const addr = to.trim();
    if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(addr)) {
      setError(t('Enter the email address to send to.'));
      return;
    }
    if (!draftBody.trim()) {
      setError(t('Write something in the message.'));
      return;
    }
    const id = sendMail({ to: addr, subject, body: draftBody });
    setComposing(false);
    setTo('');
    setSubject('');
    setDraftBody('');
    setError('');
    setFolder('sent');
    setOpenId(id);
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('Inbox')}</h1>
          <p className="page-sub">
            {tp('{n} in the inbox · seeded mail plus what you send, all saved in this browser', {
              n: count(unreadInbox, MESSAGE_NOUN),
            })}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => { setComposing((c) => !c); setError(''); }}
            disabled={!canWrite}
            title={canWrite ? undefined : deniedReason(role, 'workspace.write', 'compose mail')}
            className="btn-ink rounded-full px-3 py-1.5 text-[12px] font-semibold disabled:cursor-not-allowed disabled:opacity-50"
          >
            {composing ? t('Close') : t('Compose')}
          </button>
          <div className="flex items-center gap-1 rounded-full bg-surface-2 p-1">
            {FOLDERS.map((f) => (
              <button
                key={f.id}
                onClick={() => { setFolder(f.id); setOpenId(null); }}
                className={`border-0 rounded-full px-3 py-1 text-[12px] font-semibold ${folder === f.id ? 'bg-surface text-ink shadow-soft' : 'bg-transparent text-muted'}`}
                aria-pressed={folder === f.id}
              >
                {f.label}
              </button>
            ))}
          </div>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('Search mail')}
            className="w-[190px] rounded-full border border-line bg-surface px-3 py-1.5 text-[12px] text-ink outline-none focus:border-accent/60"
          />
        </div>
      </div>

      {composing && (
        <div className="mb-3 rounded-card border border-line bg-surface p-3 shadow-card">
          <div className="grid gap-2 sm:grid-cols-2">
            <input
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder={t('To, for example sam@acme.com')}
              aria-label={t('To')}
              className="rounded-full border border-line bg-surface-2 px-3 py-1.5 text-[12.5px] text-ink outline-none focus:border-accent"
            />
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={t('Subject')}
              aria-label={t('Subject')}
              className="rounded-full border border-line bg-surface-2 px-3 py-1.5 text-[12.5px] text-ink outline-none focus:border-accent"
            />
          </div>
          <textarea
            value={draftBody}
            onChange={(e) => setDraftBody(e.target.value)}
            rows={4}
            placeholder={t('Write the message. A blank line starts a new paragraph.')}
            aria-label={t('Message')}
            className="mt-2 w-full rounded-[14px] border border-line bg-surface-2 px-3 py-2 text-[12.5px] text-ink outline-none focus:border-accent"
          />
          {error && <p className="mt-1 text-[12px] font-semibold text-accent">{error}</p>}
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button onClick={send} className="btn-ink rounded-full px-3 py-1.5 text-[12px] font-semibold">{t('Send')}</button>
            <button onClick={() => { setComposing(false); setError(''); }} className="rounded-full border-0 bg-surface-2 px-3 py-1.5 text-[12px] font-semibold text-ink">{t('Cancel')}</button>
            <span className="text-[11.5px] text-muted">{t('Filed under Sent in this browser. Nothing leaves the page.')}</span>
          </div>
        </div>
      )}

      <div className="grid gap-3 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        <div className={`overflow-hidden rounded-card border border-line bg-surface shadow-card ${openId ? 'hidden lg:block' : ''}`}>
          <div className="max-h-[620px] overflow-y-auto">
            {list.length === 0 && <p className="px-4 py-6 text-[12.5px] text-muted">{tp('Nothing in {folder} matches that search.', { folder: t(folder) })}</p>}
            {list.map((m) => {
              const active = open?.id === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => select(m)}
                  className={`flex w-full items-start gap-2.5 border-0 border-b border-line bg-transparent px-3 py-2.5 text-left last:border-b-0 ${active ? 'bg-surface-2/70' : 'hover:bg-surface-2/40'}`}
                >
                  <span className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-sidebar/70 text-[10px] font-bold text-ink">{initials(m.from)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className={`truncate text-[12.5px] ${m.unread ? 'font-bold text-ink' : 'font-medium text-ink-soft'}`}>{m.from}</span>
                      <span className="shrink-0 text-[10.5px] text-muted">{fmtDayMonth(new Date(m.day))} · {m.time}</span>
                    </span>
                    <span className={`mt-0.5 block truncate text-[12px] ${m.unread ? 'font-semibold text-ink' : 'text-ink-soft'}`}>{m.subject}</span>
                    <span className="mt-0.5 block truncate text-[11.5px] text-muted">{m.preview}</span>
                  </span>
                  <span className="flex shrink-0 flex-col items-center gap-1.5">
                    {m.unread && <i className="h-2 w-2 rounded-full bg-accent" aria-label={t('unread')} />}
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => { e.stopPropagation(); toggleStar(m.id); }}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); toggleStar(m.id); } }}
                      className={`text-[13px] leading-none ${m.starred ? 'text-accent' : 'text-muted'}`}
                      aria-label={m.starred ? t('Unstar') : t('Star')}
                    >
                      {m.starred ? '★' : '☆'}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <article className={`rounded-card border border-line bg-surface p-4 shadow-card ${openId ? '' : 'hidden lg:block'}`}>
          {open ? (
            <>
              <button onClick={() => setOpenId(null)} className="mb-3 border-0 bg-transparent text-[12px] font-semibold text-muted lg:hidden">{t('← Back to list')}</button>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-[17px] font-semibold leading-snug text-ink">{open.subject}</h2>
                  <p className="mt-1 text-[12px] text-muted">
                    {open.folder === 'sent' && open.to ? tp('To {name} · ', { name: open.to }) : ''}
                {open.from} · {open.email} · {fmtDay(new Date(open.day))} · {open.time}
                  </p>
                </div>
                <button
                  onClick={() => toggleStar(open.id)}
                  className={`border-0 rounded-full px-2.5 py-1 text-[13px] ${open.starred ? 'bg-accent-soft/60 text-ink' : 'bg-surface-2 text-muted'}`}
                >
                  {open.starred ? t('★ Starred') : t('☆ Star')}
                </button>
              </div>
              <div className="mt-4 space-y-2.5">
                {open.body.map((p, i) => (
                  <p key={i} className="text-[13px] leading-relaxed text-ink-soft">{p}</p>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                <span className="rounded-full bg-surface-2 px-2.5 py-1 text-[11px] font-semibold text-muted">{t(open.folder)}</span>
                {open.unread ? (
                  <span className="rounded-full bg-accent-soft/60 px-2.5 py-1 text-[11px] font-semibold text-ink">{t('unread')}</span>
                ) : (
                  <span className="rounded-full bg-mint/60 px-2.5 py-1 text-[11px] font-semibold text-ink">{t('read')}</span>
                )}
                <span className="text-[11px] text-muted">{open.id}</span>
              </div>
            </>
          ) : (
            <p className="text-[12.5px] text-muted">{t('Select a message.')}</p>
          )}
        </article>
      </div>
    </div>
  );
}
