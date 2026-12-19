import type { Route } from '../App';
import { t } from '../i18n';

export default function NotFound({ onNavigate }: { onNavigate: (r: Route) => void }) {
  return (
    <div className="page">
      <div className="state-page">
        <p className="state-code">404</p>
        <h1 className="page-title">{t('This page does not exist')}</h1>
        <p className="page-sub">{t('The link may be old, or the page may have moved. Nothing is broken.')}</p>
        <div className="state-actions">
          <button className="btn primary" onClick={() => onNavigate('overview')}>{t('Back to overview')}</button>
          <button className="btn" onClick={() => onNavigate('customers')}>{t('Open customers')}</button>
        </div>
      </div>
    </div>
  );
}
