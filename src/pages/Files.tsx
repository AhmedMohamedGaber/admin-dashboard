import { deniedReason } from '../lib/access';
import { useMemo, useState } from 'react';
import { useStore, type FileItem, type FileKind } from '../store';
import { count, fmtDay, t, tp } from '../i18n';

const ICON: Record<FileKind, string> = {
  folder: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  doc: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h6',
  image: 'M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4',
  sheet: 'M4 5h16v14H4zM4 10h16M10 5v14',
  pdf: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5',
  zip: 'M4 5h16v14H4zM10 5v2M12 7v2M10 9v2M12 11v2M10 13h4v4h-4z',
};

const TINT: Record<FileKind, string> = {
  folder: 'var(--accent-soft)',
  doc: 'var(--surface-2)',
  image: 'var(--surface-2)',
  sheet: 'var(--surface-2)',
  pdf: 'var(--accent-soft)',
  zip: 'var(--surface-2)',
};

const size = (bytes: number) => {
  if (!bytes) return '—';
  const say = (n: number, unit: string) => `\u2066${n} ${unit}\u2069`;
  if (bytes >= 1_000_000) return say(Number((bytes / 1_000_000).toFixed(1)), 'MB');
  if (bytes >= 1000) return say(Math.round(bytes / 1000), 'KB');
  return say(bytes, 'B');
};

const FILE_NOUN = { en: ['file', 'files'], ar: ['ملف', 'ملفان', 'ملفات', 'ملفاً'] } as const;
const FOLDER_NOUN = { en: ['folder', 'folders'], ar: ['مجلد', 'مجلدان', 'مجلدات', 'مجلداً'] } as const;
const ITEM_NOUN = { en: ['item', 'items'], ar: ['عنصر', 'عنصران', 'عناصر', 'عنصراً'] } as const;

export default function Files() {
  const { files, addFolder, deleteFile, can, role } = useStore();
  const canWrite = can('workspace.write');
  const [folder, setFolder] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [openId, setOpenId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);

  const trail = useMemo(() => {
    const path: FileItem[] = [];
    let cur = files.find((f) => f.id === folder);
    while (cur) {
      path.unshift(cur);
      const parentId: string | null = cur.parent;
      cur = parentId ? files.find((f) => f.id === parentId) : undefined;
    }
    return path;
  }, [files, folder]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const here = files.filter((f) => (q ? f.name.toLowerCase().includes(q) : f.parent === folder));
    return here.sort((a, b) => {
      if (a.kind === 'folder' && b.kind !== 'folder') return -1;
      if (b.kind === 'folder' && a.kind !== 'folder') return 1;
      return a.name.localeCompare(b.name);
    });
  }, [files, folder, query]);

  const open = files.find((f) => f.id === openId);
  const totalSize = files.filter((f) => f.kind !== 'folder').reduce((n, f) => n + f.size, 0);

  const enter = (item: FileItem) => {
    if (item.kind === 'folder') {
      setFolder(item.id);
      setOpenId(null);
      setQuery('');
    } else {
      setOpenId(item.id);
    }
  };

  const submitFolder = () => {
    if (!newName.trim()) return;
    addFolder(newName, folder);
    setNewName('');
    setCreating(false);
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('File manager')}</h1>
          <p className="page-sub">
            {tp('{f} in {d} · {size} used · what you add is saved in this browser', {
              f: count(files.filter((f) => f.kind !== 'folder').length, FILE_NOUN),
              d: count(files.filter((f) => f.kind === 'folder').length, FOLDER_NOUN),
              size: size(totalSize),
            })}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-full bg-surface-2 p-1">
            {(['grid', 'list'] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                aria-pressed={view === v}
                className={`border-0 rounded-full px-3 py-1 text-[12px] font-semibold ${view === v ? 'bg-surface text-ink shadow-soft' : 'bg-transparent text-muted'}`}
              >
                {v === 'grid' ? t('Grid') : t('List')}
              </button>
            ))}
          </div>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('Search files')}
            aria-label={t('Search files')}
            className="w-[150px] rounded-full border border-line bg-surface px-3 py-1.5 text-[12.5px] text-ink outline-none focus:border-accent"
          />
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCreating((c) => !c)}
              disabled={!canWrite}
              title={canWrite ? undefined : deniedReason(role, 'workspace.write', 'add folders or delete files')}
              className="btn-ink rounded-full px-3 py-1.5 text-[12px] font-semibold disabled:cursor-not-allowed disabled:opacity-50"
            >{t('New folder')}</button>
            <button
              disabled
              aria-disabled="true"
              title={t('Upload is not wired: this demo has no file storage behind it')}
              className="cursor-not-allowed rounded-full border border-line bg-surface-2 px-3 py-1.5 text-[12px] font-semibold text-muted"
            >{t('Upload')}</button>
          </div>
        </div>
      </div>

      <p className="mb-3 text-[11.5px] text-muted">{t('Upload is not wired. Everything here lives in this browser, so a file would have nowhere to go until the demo is given real storage.')}</p>

      {creating && (
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-[14px] border border-line bg-surface p-2">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submitFolder();
            }}
            placeholder={t('Folder name')}
            aria-label={t('Folder name')}
            className="min-w-0 flex-1 rounded-full border border-line bg-surface-2 px-3 py-1.5 text-[12.5px] text-ink outline-none focus:border-accent"
          />
          <button onClick={submitFolder} className="btn-ink rounded-full px-3 py-1.5 text-[12px] font-semibold">{t('Create')}</button>
          <button onClick={() => setCreating(false)} className="rounded-full border-0 bg-surface-2 px-3 py-1.5 text-[12px] font-semibold text-ink">{t('Cancel')}</button>
        </div>
      )}

      <div className="mb-3 flex flex-wrap items-center gap-1 text-[12.5px] text-muted">
        <button onClick={() => { setFolder(null); setOpenId(null); }} className="border-0 bg-transparent p-0 font-semibold text-ink">{t('Home')}</button>
        {trail.map((t) => (
          <span key={t.id} className="flex items-center gap-1">
            <span aria-hidden="true">/</span>
            <button onClick={() => { setFolder(t.id); setOpenId(null); }} className="border-0 bg-transparent p-0 font-semibold text-ink">
              {t.name}
            </button>
          </span>
        ))}
        <span className="ml-2 text-[11.5px]">{tp('{n} in this folder', { n: count(visible.length, ITEM_NOUN) })}</span>
      </div>

      <div className="grid gap-3 lg:grid-cols-[1fr_280px]">
        {view === 'grid' ? (
          <div className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {visible.map((f) => (
              <button
                key={f.id}
                onClick={() => enter(f)}
                className={`flex flex-col items-start gap-2 rounded-[16px] border p-3 text-left transition ${
                  openId === f.id ? 'border-accent bg-surface' : 'border-line bg-surface hover:border-accent-soft'
                }`}
              >
                <span className="grid h-9 w-9 place-items-center rounded-[10px]" style={{ background: TINT[f.kind] }}>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="text-ink">
                    <path d={ICON[f.kind]} />
                  </svg>
                </span>
                <span className="w-full truncate text-[12.5px] font-semibold text-ink">{f.name}</span>
                <span className="text-[11px] text-muted">
                  {f.kind === 'folder'
                    ? tp('{n}', { n: count(files.filter((x) => x.parent === f.id).length, ITEM_NOUN) })
                    : size(f.size)}{' '}
                  · {fmtDay(new Date(f.modified))}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="min-w-0 overflow-hidden rounded-[16px] border border-line bg-surface">
            {visible.map((f) => (
              <button
                key={f.id}
                onClick={() => enter(f)}
                className={`flex w-full items-center gap-2 border-0 border-b border-line bg-transparent px-3 py-2 text-left last:border-b-0 hover:bg-surface-2 ${
                  openId === f.id ? 'bg-surface-2' : ''
                }`}
              >
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-[8px]" style={{ background: TINT[f.kind] }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="text-ink">
                    <path d={ICON[f.kind]} />
                  </svg>
                </span>
                <span className="min-w-0 flex-1 truncate text-[12.5px] font-semibold text-ink">{f.name}</span>
                <span className="shrink-0 text-[11px] text-muted">{f.kind === 'folder' ? t('Folder') : size(f.size)}</span>
                <span className="hidden shrink-0 text-[11px] text-muted sm:block">{fmtDay(new Date(f.modified))}</span>
              </button>
            ))}
          </div>
        )}

        <div className="min-w-0 rounded-[16px] border border-line bg-surface p-3">
          {open && open.kind !== 'folder' ? (
            <>
              <div className="mb-2 flex items-center gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-[10px]" style={{ background: TINT[open.kind] }}>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="text-ink">
                    <path d={ICON[open.kind]} />
                  </svg>
                </span>
                <div className="min-w-0">
                  <div className="truncate text-[13px] font-semibold text-ink">{open.name}</div>
                  <div className="text-[11.5px] text-muted">{open.kind.toUpperCase()}</div>
                </div>
              </div>
              <dl className="m-0 grid gap-1.5 text-[12px]">
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">{t('Size')}</dt>
                  <dd className="m-0 font-semibold text-ink">{size(open.size)}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">{t('Modified')}</dt>
                  <dd className="m-0 font-semibold text-ink">{fmtDay(new Date(open.modified))}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">{t('Folder')}</dt>
                  <dd className="m-0 font-semibold text-ink">{files.find((f) => f.id === open.parent)?.name ?? t('Home')}</dd>
                </div>
              </dl>
              <button
                onClick={() => { deleteFile(open.id); setOpenId(null); }}
                className="mt-3 w-full rounded-full border-0 bg-surface-2 px-3 py-1.5 text-[12px] font-semibold text-ink"
              >{t('Delete file')}</button>
            </>
          ) : (
            <p className="m-0 text-[12px] text-muted">{t('Select a file to see its size, when it changed and where it lives. Folders open when you click them.')}</p>
          )}
        </div>
      </div>
    </div>
  );
}
