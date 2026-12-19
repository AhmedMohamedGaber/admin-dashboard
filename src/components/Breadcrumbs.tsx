import type { Route } from '../App';
import { t } from '../i18n';

export default function Breadcrumbs({
  trail,
  onNavigate,
}: {
  trail: { label: string; route?: Route }[];
  onNavigate: (r: Route) => void;
}) {
  return (
    <nav className="crumbs" aria-label={t('Breadcrumb')}>
      <ol>
        {trail.map((item, i) => {
          const last = i === trail.length - 1;
          return (
            <li key={`${item.label}-${i}`}>
              {last || !item.route ? (
                <span aria-current={last ? 'page' : undefined}>{item.label}</span>
              ) : (
                <button type="button" onClick={() => onNavigate(item.route as Route)}>
                  {item.label}
                </button>
              )}
              {!last && <i aria-hidden>/</i>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
