import type { ReactNode } from 'react';
import { useStore } from '../store';
import { canOpen, routeLabel, ROUTE_CAP } from '../lib/access';
import { t } from '../i18n';

/* The one gate every route passes through. A role that lacks the permission for
 * a page gets this screen instead of the page, whether it arrived by link, by
 * the address bar or by the command palette. */
export default function RouteGuard({
  route,
  onNavigate,
  children,
}: {
  route: string;
  onNavigate: (r: 'overview') => void;
  children: ReactNode;
}) {
  const { role, roles } = useStore();
  if (canOpen(roles, role, route)) return <>{children}</>;

  const cap = ROUTE_CAP[route];
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">{routeLabel(route)} is not open to {role}</h1>
          <p className="page-sub">
            This page needs the <code>{cap}</code> permission. {role} does not have it, so nothing here is
            reachable by link, by the address bar or by a button.
          </p>
        </div>
        <button className="btn primary" onClick={() => onNavigate('overview')}>{t('Back to Overview')}</button>
      </div>
      <div className="rounded-card border border-line bg-surface p-4 shadow-soft">
        <p className="text-[13px] text-ink-soft">
          {t(
            'Permissions are edited on the Permissions page by a role that has team.edit. Switch the signed-in role in Settings to try another one.',
          )}
        </p>
      </div>
    </div>
  );
}
