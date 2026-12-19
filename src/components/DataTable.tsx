import { useMemo, useState, type ReactNode } from 'react';
import { num, t, tp } from '../i18n';

export type Column<T> = {
  key: string;
  header: string;
  value: (row: T) => string | number;
  render?: (row: T) => ReactNode;
  align?: 'start' | 'end';
  hideable?: boolean;
  mobileHide?: boolean;
};

type Props<T> = {
  rows: T[];
  columns: Column<T>[];
  rowId: (row: T) => string;
  searchFields: (row: T) => string;
  searchPlaceholder?: string;
  pageSize?: number;
  onRowClick?: (row: T) => void;
  toolbar?: ReactNode;
  csvName?: string;
  emptyTitle?: string;
  emptyBody?: string;
  bulkActions?: (ids: string[], clear: () => void) => ReactNode;
};

export default function DataTable<T>({
  rows,
  columns,
  rowId,
  searchFields,
  searchPlaceholder = 'Search',
  pageSize = 8,
  onRowClick,
  toolbar,
  csvName = 'export.csv',
  emptyTitle = t('Nothing to show'),
  emptyBody = 'Try a different search or clear the filters.',
  bulkActions,
}: Props<T>) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<{ key: string; dir: 'asc' | 'desc' } | null>(null);
  const [page, setPage] = useState(1);
  const [hidden, setHidden] = useState<string[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [dense, setDense] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const visible = columns.filter((c) => !hidden.includes(c.key));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = q ? rows.filter((r) => searchFields(r).toLowerCase().includes(q)) : rows;
    if (!sort) return base;
    const col = columns.find((c) => c.key === sort.key);
    if (!col) return base;
    const dir = sort.dir === 'asc' ? 1 : -1;
    return [...base].sort((a, b) => {
      const av = col.value(a);
      const bv = col.value(b);
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
      return String(av).localeCompare(String(bv)) * dir;
    });
  }, [rows, query, sort, columns, searchFields]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages);
  const start = (current - 1) * pageSize;
  const pageRows = filtered.slice(start, start + pageSize);

  const toggleSort = (key: string) => {
    setSort((s) => (s && s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }));
    setPage(1);
  };

  const toggleSelected = (id: string) => {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  };

  const allOnPage = pageRows.length > 0 && pageRows.every((r) => selected.includes(rowId(r)));
  const toggleAll = () => {
    const ids = pageRows.map(rowId);
    setSelected((s) => (allOnPage ? s.filter((x) => !ids.includes(x)) : [...new Set([...s, ...ids])]));
  };

  const exportCsv = () => {
    const cols = visible;
    const head = cols.map((c) => `"${c.header.replace(/"/g, '""')}"`).join(',');
    const body = filtered
      .map((r) => cols.map((c) => `"${String(c.value(r)).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([`${head}\n${body}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = csvName;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={`dt ${dense ? 'dt-dense' : ''}`}>
      <div className="dt-toolbar">
        <div className="search dt-search">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4 4" />
          </svg>
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
          />
        </div>

        {toolbar}

        <div className="dt-actions">
          <button className="btn dt-btn" onClick={() => setDense((d) => !d)} aria-pressed={dense} title={t('Toggle row density')}>
            {dense ? t('Comfortable') : t('Compact')}
          </button>
          <div className="dt-menu-anchor">
            <button className="btn dt-btn" onClick={() => setMenuOpen((v) => !v)} aria-expanded={menuOpen}>{t('Columns')}</button>
            {menuOpen && (
              <div className="dt-menu" role="menu">
                {columns
                  .filter((c) => c.hideable !== false)
                  .map((c) => (
                    <label key={c.key} className="dt-check">
                      <input
                        type="checkbox"
                        checked={!hidden.includes(c.key)}
                        onChange={() =>
                          setHidden((h) => (h.includes(c.key) ? h.filter((k) => k !== c.key) : [...h, c.key]))
                        }
                      />
                      {c.header}
                    </label>
                  ))}
              </div>
            )}
          </div>
          <button className="btn dt-btn" onClick={exportCsv}>{t('Export CSV')}</button>
        </div>
      </div>

      {bulkActions && selected.length > 0 && (
        <div className="dt-bulk">
          <span>{selected.length} selected</span>
          {bulkActions(selected, () => setSelected([]))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="dt-empty">
          <h3>{emptyTitle}</h3>
          <p>{emptyBody}</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th className="dt-sel">
                  <input type="checkbox" checked={allOnPage} onChange={toggleAll} aria-label={t('Select all rows on this page')} />
                </th>
                {visible.map((c) => (
                  <th
                    key={c.key}
                    className={`${c.align === 'end' ? 'num' : ''} ${c.mobileHide ? 'hide-sm' : ''} sortable`}
                    aria-sort={sort?.key === c.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}
                  >
                    <button type="button" onClick={() => toggleSort(c.key)}>
                      {c.header}
                      {sort?.key === c.key ? (sort.dir === 'asc' ? ' ↑' : ' ↓') : ''}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pageRows.map((row) => {
                const id = rowId(row);
                return (
                  <tr
                    key={id}
                    tabIndex={0}
                    onClick={() => onRowClick?.(row)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') onRowClick?.(row);
                    }}
                  >
                    <td className="dt-sel" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selected.includes(id)}
                        onChange={() => toggleSelected(id)}
                        aria-label={tp('Select row {id}', { id })}
                      />
                    </td>
                    {visible.map((c) => (
                      <td key={c.key} data-label={c.header} className={`${c.align === 'end' ? 'num' : ''} ${c.mobileHide ? 'hide-sm' : ''}`}>
                        {c.render ? c.render(row) : c.value(row)}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="dt-foot">
        <span>
          {filtered.length === 0
            ? t('No rows')
            : tp('{from}–{to} of {total}', {
                from: num(start + 1),
                to: num(Math.min(start + pageSize, filtered.length)),
                total: num(filtered.length),
              })}
        </span>
        <div className="pager">
          <button onClick={() => setPage(Math.max(1, current - 1))} disabled={current === 1} aria-label={t('Previous page')}>‹</button>
          {Array.from({ length: pages }).slice(0, 7).map((_, i) => (
            <button key={i} className={current === i + 1 ? 'on' : ''} onClick={() => setPage(i + 1)}>
              {i + 1}
            </button>
          ))}
          <button onClick={() => setPage(Math.min(pages, current + 1))} disabled={current === pages} aria-label={t('Next page')}>›</button>
        </div>
      </div>
    </div>
  );
}
