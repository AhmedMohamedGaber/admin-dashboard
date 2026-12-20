import { deniedReason } from '../lib/access';
import { useState } from 'react';
import { useStore, type BoardCard } from '../store';
import { num, t, tp } from '../i18n';

const TAG: Record<BoardCard['tag'], string> = {
  design: 'bg-peach/70 text-ink',
  build: 'bg-mint/70 text-ink',
  copy: 'bg-butter/70 text-ink',
  research: 'bg-sky/70 text-ink',
  bug: 'bg-accent-soft/70 text-ink',
};

const initials = (name: string) =>
  name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

export default function Kanban() {
  const { board, moveCard, addCard, can, role } = useStore();
  const canWrite = can('workspace.write');
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [draft, setDraft] = useState<{ column: string; title: string } | null>(null);
  const [activeCol, setActiveCol] = useState(board[0]?.id ?? 'backlog');

  const drop = (column: string, index: number) => {
    if (dragging) moveCard(dragging, column, index);
    setDragging(null);
    setOver(null);
  };

  const total = board.reduce((a, c) => a + c.cards.length, 0);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('Board')}</h1>
          <p className="page-sub">{t('Drag a card between columns. The board is saved to this browser through the store')}</p>
        </div>
        <div className="flex items-center gap-2 text-[12px] text-muted">
          <span className="rounded-full bg-surface-2 px-3 py-1 font-semibold text-ink">{tp('{n} cards', { n: num(total) })}</span>
          <span className="rounded-full bg-surface-2 px-3 py-1 font-semibold text-ink">{tp('{n} columns', { n: num(board.length) })}</span>
        </div>
      </div>

      <div className="mb-2 flex flex-wrap gap-1.5 lg:hidden" role="tablist" aria-label={t('Board columns')}>
        {board.map((col) => (
          <button
            key={col.id}
            role="tab"
            aria-selected={activeCol === col.id}
            onClick={() => setActiveCol(col.id)}
            style={activeCol === col.id ? { background: 'var(--ink)', color: 'var(--surface)', boxShadow: '0 2px 6px rgba(0,0,0,0.18)' } : undefined}
            className={`border-0 rounded-full px-3 py-1 text-[12px] font-semibold transition ${activeCol === col.id ? 'bg-ink text-[var(--surface)] shadow-soft' : 'bg-surface-2 text-ink-soft hover:text-ink'}`}
          >
            {t(col.title)} <span className="opacity-70">{num(col.cards.length)}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-3 lg:grid-cols-5">
        {board.map((col) => (
          <section
            key={col.id}
            className={`${activeCol === col.id ? 'flex' : 'hidden'} flex-col rounded-card border bg-surface-2/50 p-2.5 lg:flex ${over === col.id ? 'border-accent/60 ring-2 ring-accent/20' : 'border-line'}`}
            onDragOver={(e) => {
              e.preventDefault();
              setOver(col.id);
            }}
            onDragLeave={() => setOver((v) => (v === col.id ? null : v))}
            onDrop={(e) => {
              e.preventDefault();
              drop(col.id, col.cards.length);
            }}
          >
            <header className="mb-2 flex items-center justify-between px-1">
              <h2 className="text-[12.5px] font-semibold uppercase tracking-wide text-ink-soft">{t(col.title)}</h2>
              <span className="rounded-full bg-surface px-2 py-0.5 text-[11px] font-semibold text-muted">{col.cards.length}</span>
            </header>

            <div className="flex flex-1 flex-col gap-2">
              {col.cards.map((card, index) => (
                <article
                  key={card.id}
                  draggable
                  onDragStart={() => setDragging(card.id)}
                  onDragEnd={() => {
                    setDragging(null);
                    setOver(null);
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    drop(col.id, index);
                  }}
                  className={`cursor-grab rounded-tile border border-line bg-surface p-2.5 shadow-soft transition active:cursor-grabbing ${dragging === card.id ? 'opacity-40' : 'hover:-translate-y-0.5 hover:shadow-card'}`}
                >
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${TAG[card.tag]}`}>{t(card.tag)}</span>
                    <span className="text-[10.5px] font-semibold text-muted">{card.id}</span>
                  </div>
                  <p className="text-[12.5px] font-medium leading-snug text-ink">{t(card.title)}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[11px] text-muted">
                      <span className="grid h-5 w-5 place-items-center rounded-full bg-sidebar/70 text-[9px] font-bold text-ink">{initials(card.assignee)}</span>
                      {card.assignee.split(' ')[0]}
                    </span>
                    {card.due && <span className="text-[10.5px] font-medium text-muted">{card.due.slice(5)}</span>}
                  </div>
                </article>
              ))}
            </div>

            {draft?.column === col.id ? (
              <form
                className="mt-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (draft.title.trim()) addCard(col.id, draft.title.trim());
                  setDraft(null);
                }}
              >
                <input
                  autoFocus
                  value={draft.title}
                  onChange={(e) => setDraft({ column: col.id, title: e.target.value })}
                  onBlur={() => setDraft(null)}
                  placeholder={t('Card title')}
                  className="w-full rounded-tile border border-line bg-surface px-2 py-1.5 text-[12px] text-ink outline-none focus:border-accent/60"
                />
              </form>
            ) : (
              <button
                onClick={() => setDraft({ column: col.id, title: '' })}
                disabled={!canWrite}
                title={canWrite ? undefined : deniedReason(role, 'workspace.write', 'add or move cards')}
                className="mt-2 w-full border-0 bg-transparent rounded-tile px-2 py-1.5 text-left text-[11.5px] font-semibold text-muted hover:bg-surface hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
              >
                + {t('Add card')}
              </button>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
