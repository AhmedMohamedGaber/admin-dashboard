import { deniedReason } from '../lib/access';
import { useMemo, useState } from 'react';
import { Card, Chip, Modal, Stat, useToast } from '../components/ui';
import DataTable, { type Column } from '../components/DataTable';
import Thumb from '../components/Thumb';
import BestSellers from '../components/BestSellers';
import { useStore, type Product, type ProductStatus } from '../store';
import { count, money, num, t, tp, type CountForms } from '../i18n';

const PRODUCT_NOUN: CountForms = { en: ['product', 'products'], ar: ['منتج', 'منتجان', 'منتجات', 'منتجاً'] };

const STATUSES = ['all', 'active', 'draft', 'archived'] as const;
type StatusFilter = (typeof STATUSES)[number];

type Draft = {
  name: string;
  category: string;
  price: number;
  stock: number;
  status: ProductStatus;
  image?: string;
};

const emptyDraft: Draft = { name: '', category: 'Home', price: 0, stock: 0, status: 'draft' };

export default function Products() {
  const { products, orders, addProduct, updateProduct, deleteProduct, can, role } = useStore();
  const canEdit = can('products.edit');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [editing, setEditing] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  const rows = status === 'all' ? products : products.filter((p) => p.status === status);
  /* The three cards partition the catalogue: in stock, low but not empty, empty.
   * They used to count overlapping sets, so a buyer adding them got more items than the
   * catalogue holds. Status is the filter row's job, not these numbers'. */
  const inStock = products.filter((p) => p.stock >= 10).length;
  const lowStock = products.filter((p) => p.stock > 0 && p.stock < 10).length;
  const outOfStock = products.filter((p) => p.stock === 0).length;

  /* Ranked from the order book, by catalogue id, so renaming a product renames it here too
   * and the tiles can never quote a number that came from somewhere else. */
  const topSellers = useMemo(() => {
    const map = new Map<string, number>();
    orders.forEach((o) => map.set(o.productId, (map.get(o.productId) ?? 0) + o.amount));
    return [...map.entries()]
      .map(([id, value]) => {
        const p = products.find((x) => x.id === id);
        return { id, name: p?.name ?? t('Removed product'), image: p?.image, value: Math.round(value * 100) / 100 };
      })
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [orders, products]);
  const topTotal = topSellers.reduce((a, s) => a + s.value, 0);

  const openCreate = () => {
    setDraft(emptyDraft);
    setError(null);
    setCreating(true);
  };

  const openEdit = (p: Product) => {
    setDraft({ name: p.name, category: p.category, price: p.price, stock: p.stock, status: p.status, image: p.image });
    setError(null);
    setEditing(p);
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (draft.name.trim().length < 2) return setError(t('A product needs a name.'));
    if (!(draft.price >= 0)) return setError(t('Price cannot be negative.'));
    const payload = { ...draft, name: draft.name.trim(), category: draft.category.trim() || t('Uncategorised') };
    if (editing) {
      updateProduct(editing.id, payload);
      toast(tp('{name} updated. Orders and invoices that sell it now read the new details.', { name: payload.name }));
      setEditing(null);
    } else {
      addProduct(payload);
      toast(tp('{name} added to the catalogue.', { name: payload.name }));
      setCreating(false);
    }
  };

  const columns: Column<Product>[] = [
    {
      key: 'name',
      header: t('Product'),
      value: (p) => p.name,
      render: (p) => (
        <span className="cell-with-thumb">
          <Thumb src={p.image} label={p.name} />
          <span className="cell-stack">
            <strong>{p.name}</strong>
            <small className="muted mono">{p.id}</small>
          </span>
        </span>
      ),
    },
    { key: 'category', header: t('Category'), value: (p) => p.category },
    { key: 'price', header: t('Price'), value: (p) => p.price, align: 'end', render: (p) => money(p.price) },
    {
      key: 'stock',
      header: t('Stock'),
      value: (p) => p.stock,
      align: 'end',
      render: (p) => (p.stock === 0 ? <span className="stock-out">{t('Out of stock')}</span> : num(p.stock)),
    },
    { key: 'status', header: t('Status'), value: (p) => p.status, render: (p) => <Chip tone={p.status}>{t(p.status)}</Chip> },
    {
      key: 'actions',
      header: '',
      value: () => '',
      render: (p) => (
        <span className="row-actions">
          <button
            className="link-btn"
            onClick={() => openEdit(p)}
            aria-label={tp('Edit {name}', { name: p.name })}
            disabled={!canEdit}
            title={canEdit ? undefined : deniedReason(role, 'products.edit', 'edit products')}
          >{t('Edit')}</button>
          <button
            className="link-btn"
            onClick={() => setPendingDelete(p)}
            aria-label={tp('Delete {name}', { name: p.name })}
            disabled={!canEdit}
            title={canEdit ? undefined : deniedReason(role, 'products.edit', 'delete products')}
          >{t('Delete')}</button>
        </span>
      ),
    },
  ];

  const form = (
    <form onSubmit={save} noValidate className="order-form">
      <label className="field">
        <span>{t('Name')}</span>
        <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder={t('Aurora Headphones')} />
      </label>
      <div className="field-row">
        <label className="field">
          <span>{t('Category')}</span>
          <input value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} placeholder={t('Audio')} />
        </label>
        <label className="field">
          <span>{t('Price (USD)')}</span>
          <input
            type="number"
            min={0}
            step="0.01"
            value={draft.price}
            onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) })}
          />
        </label>
      </div>
      <div className="field-row">
        <label className="field">
          <span>{t('Stock')}</span>
          <input
            type="number"
            min={0}
            value={draft.stock}
            onChange={(e) => setDraft({ ...draft, stock: Number(e.target.value) })}
          />
        </label>
        <label className="field">
          <span>{t('Status')}</span>
          <select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as ProductStatus })}>
            {(['active', 'draft', 'archived'] as const).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>
      {error && <p className="field-error">{error}</p>}
      <div className="confirm-actions">
        <button
          type="button"
          className="btn"
          onClick={() => {
            setCreating(false);
            setEditing(null);
          }}
        >{t('Cancel')}</button>
        <button type="submit" className="btn primary">
          {editing ? t('Save product') : t('Add product')}
        </button>
      </div>
    </form>
  );

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('Products')}</h1>
          <p className="page-sub">
            {tp('{shown} of {total} items in the catalogue', { shown: num(rows.length), total: num(products.length) })}
          </p>
        </div>
        <button
          className="btn primary"
          onClick={openCreate}
          disabled={!canEdit}
          title={canEdit ? undefined : deniedReason(role, 'products.edit', 'create or edit products')}
        >{t('New product')}</button>
      </div>

      <div className="stat-grid three">
        <div className="stat tone-sage"><Stat label={t('In stock')} value={inStock} /></div>
        <div className="stat tone-butter"><Stat label={t('Low stock')} value={lowStock} /></div>
        <div className="stat tone-peach"><Stat label={t('Out of stock')} value={outOfStock} /></div>
      </div>

      <BestSellers
        title={t('Best sellers')}
        finding={t('Ranked by what the orders in this browser actually sold.')}
        total={topTotal}
        totalLabel={t('from five products')}
        items={topSellers}
        tone="tone-peach"
      />

      <Card>
        <DataTable
          rows={rows}
          columns={columns}
          rowId={(p) => p.id}
          searchFields={(p) => `${p.name} ${p.id} ${p.category} ${p.status}`}
          searchPlaceholder={t('Search product, ID or category')}
          pageSize={10}
          csvName="gaberx-products.csv"
          emptyTitle={t('No products match that filter')}
          emptyBody={t('Switch the status filter back to All, or clear the search.')}
          toolbar={
            <div className="segmented">
              {STATUSES.map((s) => (
                <button key={s} className={status === s ? 'on' : ''} onClick={() => setStatus(s)}>
                  {s === 'all' ? t('All') : t(s)}
                </button>
              ))}
            </div>
          }
          bulkActions={(ids, clear) => (
            <>
              <button
                className="btn small"
                onClick={() => {
                  ids.forEach((id) => updateProduct(id, { status: 'draft' }));
                  toast(tp('{n} products set to draft.', { n: count(ids.length, PRODUCT_NOUN) }));
                  clear();
                }}
              >{t('Move to draft')}</button>
              <button className="btn small" onClick={clear}>{t('Clear')}</button>
            </>
          )}
        />
      </Card>

      <Modal
        open={creating || !!editing}
        title={editing ? tp('Edit {name}', { name: editing.name }) : t('New product')}
        onClose={() => {
          setCreating(false);
          setEditing(null);
        }}
      >
        {form}
      </Modal>

      <Modal
        open={!!pendingDelete}
        title={t('Delete this product?')}
        onClose={() => setPendingDelete(null)}
        footer={
          <div className="confirm-actions">
            <button className="btn" onClick={() => setPendingDelete(null)}>{t('Keep it')}</button>
            <button
              className="btn primary"
              onClick={() => {
                if (!pendingDelete) return;
                deleteProduct(pendingDelete.id);
                toast(tp('{name} removed from the catalogue. Orders that sold it keep their total.', { name: pendingDelete.name }));
                setPendingDelete(null);
              }}
            >{t('Delete product')}</button>
          </div>
        }
      >
        <p>
          {tp('{name} leaves the catalogue. Orders and invoices that already sold it stay, and the invoice line reads “Removed product” from then on.', { name: pendingDelete?.name ?? '' })}
        </p>
      </Modal>
    </div>
  );
}
