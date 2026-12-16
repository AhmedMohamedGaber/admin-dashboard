import { useMemo, useState } from 'react';
import { useStore, type Mail } from '../store';

const FOLDERS = [
  { id: 'inbox', label: 'Inbox' },
  { id: 'sent', label: 'Sent' },
  { id: 'archive', label: 'Archive' },
] as const;

const initials = (name: string) =>
  name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

export default function Inbox() {
  const { mail, markMailRead, toggleStar } = useStore();
  const [folder, setFolder] = useState<'inbox' | 'sent' | 'archive'>('inbox');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);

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

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Inbox</h1>
          <p className="page-sub">{unreadInbox} unread in the inbox · seeded mail, read state saved in this browser</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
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
            placeholder="Search mail"
            className="w-[190px] rounded-full border border-line bg-surface px-3 py-1.5 text-[12px] text-ink outline-none focus:border-accent/60"
          />
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        <div className={`overflow-hidden rounded-card border border-line bg-surface shadow-card ${openId ? 'hidden lg:block' : ''}`}>
          <div className="max-h-[620px] overflow-y-auto">
            {list.length === 0 && <p className="px-4 py-6 text-[12.5px] text-muted">Nothing in {folder} matches that search.</p>}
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
                      <span className="shrink-0 text-[10.5px] text-muted">{m.day.slice(5)} {m.time}</span>
                    </span>
                    <span className={`mt-0.5 block truncate text-[12px] ${m.unread ? 'font-semibold text-ink' : 'text-ink-soft'}`}>{m.subject}</span>
                    <span className="mt-0.5 block truncate text-[11.5px] text-muted">{m.preview}</span>
                  </span>
                  <span className="flex shrink-0 flex-col items-center gap-1.5">
                    {m.unread && <i className="h-2 w-2 rounded-full bg-accent" aria-label="unread" />}
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => { e.stopPropagation(); toggleStar(m.id); }}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); toggleStar(m.id); } }}
                      className={`text-[13px] leading-none ${m.starred ? 'text-accent' : 'text-muted'}`}
                      aria-label={m.starred ? 'Unstar' : 'Star'}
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
              <button onClick={() => setOpenId(null)} className="mb-3 border-0 bg-transparent text-[12px] font-semibold text-muted lg:hidden">← Back to list</button>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-[17px] font-semibold leading-snug text-ink">{open.subject}</h2>
                  <p className="mt-1 text-[12px] text-muted">{open.from} · {open.email} · {open.day} {open.time}</p>
                </div>
                <button
                  onClick={() => toggleStar(open.id)}
                  className={`border-0 rounded-full px-2.5 py-1 text-[13px] ${open.starred ? 'bg-accent-soft/60 text-ink' : 'bg-surface-2 text-muted'}`}
                >
                  {open.starred ? '★ Starred' : '☆ Star'}
                </button>
              </div>
              <div className="mt-4 space-y-2.5">
                {open.body.map((p, i) => (
                  <p key={i} className="text-[13px] leading-relaxed text-ink-soft">{p}</p>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                <span className="rounded-full bg-surface-2 px-2.5 py-1 text-[11px] font-semibold text-muted">{open.folder}</span>
                {open.unread ? (
                  <span className="rounded-full bg-accent-soft/60 px-2.5 py-1 text-[11px] font-semibold text-ink">unread</span>
                ) : (
                  <span className="rounded-full bg-mint/60 px-2.5 py-1 text-[11px] font-semibold text-ink">read</span>
                )}
                <span className="text-[11px] text-muted">{open.id}</span>
              </div>
            </>
          ) : (
            <p className="text-[12.5px] text-muted">Select a message.</p>
          )}
        </article>
      </div>
    </div>
  );
}
