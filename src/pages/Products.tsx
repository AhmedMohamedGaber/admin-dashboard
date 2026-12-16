import { useState } from 'react';
import { Card, Chip, Stat, useToast } from '../components/ui';
import DataTable, { type Column } from '../components/DataTable';
import { products, type Product } from '../data/mock';

const STATUSES = ['all', 'active', 'draft', 'archived'] as const;
type StatusFilter = (typeof STATUSES)[number];

export default function Products() {
  const [status, setStatus] = useState<StatusFilter>('all');
  const toast = useToast();

  const rows = status === 'all' ? products : products.filter((p) => p.status === status);
  const lowStock = products.filter((p) => p.stock > 0 && p.stock < 10).length;
  const outOfStock = products.filter((p) => p.stock === 0).length;

  const columns: Column<Product>[] = [
    {
      key: 'name',
      header: 'Product',
      value: (p) => p.name,
      render: (p) => (
        <span className="cell-stack">
          <strong>{p.name}</strong>
          <small className="muted mono">{p.id}</small>
        </span>
      ),
    },
    { key: 'category', header: 'Category', value: (p) => p.category },
    { key: 'price', header: 'Price', value: (p) => p.price, align: 'end', render: (p) => `$${p.price.toFixed(2)}` },
    {
      key: 'stock',
      header: 'Stock',
      value: (p) => p.stock,
      align: 'end',
      render: (p) => (p.stock === 0 ? <span className="stock-out">Out of stock</span> : p.stock.toLocaleString()),
    },
    { key: 'status', header: 'Status', value: (p) => p.status, render: (p) => <Chip tone={p.status}>{p.status}</Chip> },
  ];

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="page-sub">{rows.length} of {products.length} items in the catalogue</p>
        </div>
        <button className="btn primary" onClick={() => toast('New product draft created.')}>New product</button>
      </div>

      <div className="stat-grid three">
        <div className="stat tone-sage"><Stat label="Live products" value={products.filter((p) => p.status === 'active').length} /></div>
        <div className="stat tone-butter"><Stat label="Low stock" value={lowStock} /></div>
        <div className="stat tone-peach"><Stat label="Out of stock" value={outOfStock} /></div>
      </div>

      <Card>
        <DataTable
          rows={rows}
          columns={columns}
          rowId={(p) => p.id}
          searchFields={(p) => `${p.name} ${p.id} ${p.category} ${p.status}`}
          searchPlaceholder="Search product, ID or category"
          pageSize={10}
          csvName="gaberx-products.csv"
          emptyTitle="No products match that filter"
          emptyBody="Switch the status filter back to All, or clear the search."
          toolbar={
            <div className="segmented">
              {STATUSES.map((s) => (
                <button key={s} className={status === s ? 'on' : ''} onClick={() => setStatus(s)}>
                  {s === 'all' ? 'All' : s}
                </button>
              ))}
            </div>
          }
          bulkActions={(ids, clear) => (
            <>
              <button className="btn small" onClick={() => { toast(`${ids.length} products set to draft.`); clear(); }}>
                Move to draft
              </button>
              <button className="btn small" onClick={clear}>Clear</button>
            </>
          )}
        />
      </Card>
    </div>
  );
}
