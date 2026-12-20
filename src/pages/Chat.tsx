import { deniedReason } from '../lib/access';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore, type ChatThread } from '../store';
import { count, num, t, tp } from '../i18n';

const initials = (name: string) =>
  name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

const CONVERSATION_NOUN = { en: ['conversation', 'conversations'], ar: ['محادثة', 'محادثتان', 'محادثات', 'محادثة'] } as const;

export default function Chat() {
  const { chat, sendChat, markChatRead, can, role } = useStore();
  const canWrite = can('workspace.write');
  const [openId, setOpenId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  const threads = useMemo(
    () =>
      [...chat].sort((a, b) => {
        const la = a.messages[a.messages.length - 1];
        const lb = b.messages[b.messages.length - 1];
        return (lb?.time ?? '').localeCompare(la?.time ?? '');
      }),
    [chat],
  );

  const active: ChatThread | undefined = threads.find((t) => t.id === openId) ?? threads[0];
  const unread = chat.reduce((n, t) => n + t.unread, 0);

  useEffect(() => {
    if (active && active.unread) markChatRead(active.id);
  }, [active, markChatRead]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [active?.id, active?.messages.length]);

  const send = () => {
    if (!active || !draft.trim()) return;
    sendChat(active.id, draft);
    setDraft('');
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('Chat')}</h1>
          <p className="page-sub">
            {tp('{n} · {u} unread · messages you send are saved in this browser', {
              n: count(threads.length, CONVERSATION_NOUN),
              u: num(unread),
            })}
          </p>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-[300px_1fr]">
        <div className={`${openId ? 'hidden lg:block' : 'block'} min-w-0 rounded-[18px] border border-line bg-surface p-2 lg:h-[404px] lg:overflow-y-auto`}>
          {threads.map((thread) => {
            const last = thread.messages[thread.messages.length - 1];
            const isActive = active?.id === thread.id;
            return (
              <button
                key={thread.id}
                onClick={() => setOpenId(thread.id)}
                aria-current={isActive ? 'true' : undefined}
                className={`mb-1 flex w-full items-start gap-2 rounded-[14px] border-0 px-2 py-2 text-left transition ${
                  isActive ? 'bg-surface-2' : 'bg-transparent hover:bg-surface-2'
                }`}
              >
                <span className="relative mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent-soft text-[11px] font-bold text-ink">
                  {initials(thread.name)}
                  {thread.online && (
                    <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-surface bg-[#3f9d6b]" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-[13px] font-semibold text-ink">{thread.name}</span>
                    <span className="shrink-0 text-[11px] text-muted">{last?.time}</span>
                  </span>
                  <span className="mt-0.5 flex items-center justify-between gap-2">
                    <span className="truncate text-[12px] text-muted">
                      {last?.from === 'me' ? t('You: ') : ''}
                      {last?.text}
                    </span>
                    {thread.unread > 0 && (
                      <span className="shrink-0 rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-bold text-white">
                        {thread.unread}
                      </span>
                    )}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {active && (
          <div className={`${openId ? 'block' : 'hidden lg:block'} min-w-0 flex flex-col rounded-[18px] border border-line bg-surface`}>
            <div className="flex items-center gap-2 border-b border-line px-3 py-2.5">
              <button
                onClick={() => setOpenId(null)}
                className="mr-1 rounded-full border-0 bg-surface-2 px-2 py-1 text-[12px] font-semibold text-ink lg:hidden"
                aria-label={t('Back to conversations')}
              >{t('Back')}</button>
              <span className="grid h-8 w-8 place-items-center rounded-full bg-accent-soft text-[11px] font-bold text-ink">
                {initials(active.name)}
              </span>
              <div className="min-w-0">
                <div className="truncate text-[13px] font-semibold text-ink">{active.name}</div>
                <div className="truncate text-[11.5px] text-muted">
                  {active.role} · {active.online ? t('online') : t('last seen today')}
                </div>
              </div>
            </div>

            <div className="flex min-h-[300px] flex-1 flex-col gap-2 overflow-y-auto px-3 py-3">
              <div className="mx-auto rounded-full bg-surface-2 px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide text-muted">{t('Today')}</div>
              {active.messages.map((m) => (
                <div key={m.id} className={`flex ${m.from === 'me' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] rounded-[14px] px-3 py-2 text-[12.5px] leading-relaxed ${
                      m.from === 'me' ? 'bg-accent text-white' : 'bg-surface-2 text-ink'
                    }`}
                  >
                    {m.text}
                    <span className={`ml-2 align-baseline text-[10px] ${m.from === 'me' ? 'text-white/70' : 'text-muted'}`}>
                      {m.time}
                    </span>
                  </div>
                </div>
              ))}
              <div ref={endRef} />
            </div>

            <div className="flex items-center gap-2 border-t border-line p-2.5">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') send();
                }}
                placeholder={tp('Message {name}', { name: active.name.split(' ')[0] })}
                aria-label={t('Message')}
                className="min-w-0 flex-1 rounded-full border border-line bg-surface-2 px-3 py-2 text-[12.5px] text-ink outline-none focus:border-accent"
              />
              <button
                onClick={send}
                disabled={!draft.trim() || !canWrite}
                title={canWrite ? undefined : deniedReason(role, 'workspace.write', 'send messages')}
                aria-label={t('Send message')}
                style={
                  draft.trim()
                    ? { background: 'var(--ink)', color: 'var(--surface)' }
                    : { background: 'var(--surface-2)', color: 'var(--muted)' }
                }
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-0 transition"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M22 2 11 13" />
                  <path d="M22 2 15 22l-4-9-9-4 20-7z" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
