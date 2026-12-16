import type { Route } from '../App';

export default function NotFound({ onNavigate }: { onNavigate: (r: Route) => void }) {
  return (
    <div className="page">
      <div className="state-page">
        <p className="state-code">404</p>
        <h1 className="page-title">This page does not exist</h1>
        <p className="page-sub">The link may be old, or the page may have moved. Nothing is broken.</p>
        <div className="state-actions">
          <button className="btn primary" onClick={() => onNavigate('overview')}>Back to overview</button>
          <button className="btn" onClick={() => onNavigate('customers')}>Open customers</button>
        </div>
      </div>
    </div>
  );
}
