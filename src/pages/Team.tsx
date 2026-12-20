import { deniedReason } from '../lib/access';
import { useState } from 'react';
import { Card, Chip, Stat, useToast } from '../components/ui';
import DataTable, { type Column } from '../components/DataTable';
import Thumb from '../components/Thumb';
import { type Role as TeamRole, type TeamUser } from '../data/mock';
import { useStore } from '../store';
import { count, fmtDay, num, t, tp } from '../i18n';

const PEOPLE = { en: ['person', 'people'], ar: ['شخص', 'شخصين', 'أشخاص', 'شخصاً'] } as const;

const ROLES = ['all', 'Owner', 'Admin', 'Editor', 'Viewer'] as const;
type RoleFilter = (typeof ROLES)[number];

const ROLE_NOTES: { role: string; tone: string; can: string }[] = [
  { role: 'Owner', tone: 'peach', can: t('Billing, plan changes, deleting the workspace') },
  { role: 'Admin', tone: 'sage', can: t('Everything except billing and deleting the workspace') },
  { role: 'Editor', tone: 'sky', can: t('Customers, orders, products and invoices') },
  { role: 'Viewer', tone: 'butter', can: t('Read-only access to every page') },
];

const fmtDate = (iso: string) =>
  iso ? fmtDay(new Date(iso)) : t('Not yet');

export default function Team() {
  const [role, setRole] = useState<RoleFilter>('all');
  const toast = useToast();
  const { settings, team, inviteMember, can, role: myRole } = useStore();
  const canInvite = can('team.edit');
  const [inviting, setInviting] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<TeamRole>('Viewer');
  const [inviteError, setInviteError] = useState('');
  const inviteLink = `https://gaberx.app/join/${(settings.workspace || 'gaberx').toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  const copyToClipboard = (text: string, done: string) => {
    const fail = tp('Clipboard is blocked here. Copy this link yourself: {link}', { link: text });
    if (!navigator.clipboard?.writeText) { toast(fail); return; }
    navigator.clipboard.writeText(text).then(() => toast(done)).catch(() => toast(fail));
  };


  const rows = role === 'all' ? team : team.filter((u) => u.role === role);

  const sendInvite = () => {
    const email = inviteEmail.trim();
    if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email)) {
      setInviteError(t('Enter an email address to invite.'));
      return;
    }
    inviteMember({ email, role: inviteRole });
    toast(tp('{email} is invited as {role}. They stay pending until they accept.', { email, role: t(inviteRole) }));
    setInviteEmail('');
    setInviteError('');
    setInviting(false);
  };

  const columns: Column<TeamUser>[] = [
    {
      key: 'name',
      header: t('Person'),
      value: (u) => u.name,
      render: (u) => (
        <span className="cell-with-thumb">
          <Thumb src={u.image} label={u.name} size={34} radius={999} />
          <span className="cell-stack">
            <strong>{u.name}</strong>
            <small className="muted trunc" title={u.email}>{u.email}</small>
          </span>
        </span>
      ),
    },
    { key: 'role', header: t('Role'), value: (u) => u.role, render: (u) => <Chip tone={u.role.toLowerCase()}>{t(u.role)}</Chip> },
    { key: 'status', header: t('Status'), value: (u) => u.status, render: (u) => <Chip tone={u.status}>{t(u.status)}</Chip> },
    { key: 'last', header: t('Last active'), value: (u) => u.lastActive, mobileHide: true, render: (u) => fmtDate(u.lastActive) },
  ];

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('Users and roles')}</h1>
          <p className="page-sub">{tp('{shown} of {total} people in the workspace', { shown: num(rows.length), total: num(team.length) })}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button className="btn" onClick={() => copyToClipboard(inviteLink, t('Invite link copied to your clipboard.'))}>{t('Copy invite link')}</button>
          <button
            className="btn primary"
            onClick={() => { setInviting((v) => !v); setInviteError(''); }}
            disabled={!canInvite}
            title={canInvite ? undefined : deniedReason(myRole, 'team.edit', 'invite people')}
          >
            {inviting ? t('Close') : t('Invite person')}
          </button>
        </div>
      </div>

      {inviting && (
        <div className="mb-3 flex flex-wrap items-end gap-2 rounded-card border border-line bg-surface p-3 shadow-card">
          <label className="flex min-w-[220px] flex-1 flex-col gap-1 text-[11px] font-semibold uppercase tracking-wide text-muted">{t('Email')}<input
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') sendInvite(); }}
              placeholder={t('new.person@acme.com')}
              className="rounded-full border border-line bg-surface-2 px-3 py-1.5 text-[12.5px] font-normal normal-case tracking-normal text-ink outline-none focus:border-accent"
            />
          </label>
          <label className="flex flex-col gap-1 text-[11px] font-semibold uppercase tracking-wide text-muted">{t('Role')}<select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as TeamRole)}
              className="rounded-full border border-line bg-surface-2 px-3 py-1.5 text-[12.5px] font-normal normal-case tracking-normal text-ink outline-none focus:border-accent"
            >
              {ROLES.filter((r) => r !== 'all').map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </label>
          <button onClick={sendInvite} className="btn-ink rounded-full px-3 py-1.5 text-[12px] font-semibold">{t('Send invite')}</button>
          {inviteError && <span className="text-[12px] font-semibold text-accent">{inviteError}</span>}
        </div>
      )}

      <div className="stat-grid three">
        <div className="stat tone-sage"><Stat label={t('Seats used')} value={tp('{n} of {max}', { n: num(team.length), max: num(20) })} /></div>
        <div className="stat tone-peach"><Stat label={t('Admins and owners')} value={team.filter((u) => u.role === 'Admin' || u.role === 'Owner').length} /></div>
        <div className="stat tone-butter"><Stat label={t('Invites pending')} value={team.filter((u) => u.status === 'invited').length} /></div>
      </div>

      <Card>
        <DataTable
          rows={rows}
          columns={columns}
          rowId={(u) => u.id}
          searchFields={(u) => `${u.name} ${u.email} ${u.role} ${u.status}`}
          searchPlaceholder={t('Search name, email, role or status')}
          pageSize={8}
          csvName="gaberx-team.csv"
          emptyTitle={t('Nobody matches that filter')}
          emptyBody={t('Switch the role filter back to All, or clear the search.')}
          toolbar={
            <div className="segmented">
              {ROLES.map((r) => (
                <button key={r} className={role === r ? 'on' : ''} onClick={() => setRole(r)}>
                  {r === 'all' ? t('All') : t(r)}
                </button>
              ))}
            </div>
          }
        />
      </Card>

      <div className="role-grid">
        {ROLE_NOTES.map((r) => (
          <Card key={r.role} title={t(r.role)}>
            <p className="muted-note">{r.can}</p>
            <p className="role-count">
              {count(team.filter((u) => u.role === r.role).length, PEOPLE)}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}
