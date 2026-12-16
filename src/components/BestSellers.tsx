import type { ReactNode } from 'react';

export type Seller = { id: string; name: string; value: number; image?: string };

const money = (n: number) => `$${n.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;

/**
 * Ranked tiles where the tile height encodes the value. A picture fills the tile when
 * one exists, otherwise the product name carries it in type on a tinted tile.
 */
export default function BestSellers({
  title,
  finding,
  items,
  total,
  totalLabel,
  tone = 'tone-peach',
  action,
}: {
  title: string;
  finding: string;
  items: Seller[];
  total: number;
  totalLabel: string;
  tone?: string;
  action?: ReactNode;
}) {
  const ranked = [...items].sort((a, b) => b.value - a.value).slice(0, 5);
  const max = ranked[0]?.value || 1;

  return (
    <section className={`card best-sellers ${tone}`}>
      <header className="best-head">
        <div>
          <h2 className="card-title">{title}</h2>
          <p className="card-sub">{finding}</p>
        </div>
        <div className="best-total">
          <strong>{money(total)}</strong>
          <span>{totalLabel}</span>
        </div>
        {action}
      </header>

      <div className="best-row">
        {ranked.map((item, i) => (
          <figure key={item.id} className="best-item">
            <div
              className="best-tile"
              style={{ height: `${Math.round(150 + (item.value / max) * 110)}px` }}
            >
              <span className="best-rank">#{i + 1}</span>
              {item.image ? (
                <img src={item.image} alt={item.name} loading="lazy" />
              ) : (
                <span className="best-name">{item.name}</span>
              )}
            </div>
            <figcaption>
              <strong>{money(item.value)}</strong>
              <span>{item.name}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
