import { deniedReason, roleKey } from '../lib/access';
import { useMemo, useState } from 'react';
import { useStore } from '../store';
import { count, num, t, tp } from '../i18n';

const GROUPS: { area: string; perms: { key: string; label: string }[] }[] = [
  {
    area: 'Orders',
    perms: [
      { key: 'orders.view', label: t('View orders') },
      { key: 'orders.edit', label: t('Create and edit') },
      { key: 'orders.delete', label: t('Delete') },
    ],
  },
  {
    area: 'Customers',
    perms: [
      { key: 'customers.view', label: t('View customers') },
      { key: 'customers.edit', label: t('Edit details') },
    ],
  },
  {
    area: 'Products',
    perms: [
      { key: 'products.view', label: t('View catalogue') },
      { key: 'products.edit', label: t('Edit catalogue') },
    ],
  },
  {
    area: 'Invoices',
    perms: [
      { key: 'invoices.view', label: t('View invoices') },
      { key: 'invoices.refund', label: t('Issue refunds') },
    ],
  },
  {
    area: t('Team'),
    perms: [
      { key: 'team.view', label: t('View the team') },
      { key: 'team.edit', label: t('Invite and remove') },
    ],
  },
  {
    area: t('Workspace'),
    perms: [{ key: 'workspace.write', label: t('Board, files, inbox, chat and calendar') }],
  },
  {
    area: 'Settings',
    perms: [
      { key: 'settings.view', label: t('View settings') },
      { key: 'settings.edit', label: t('Change settings') },
    ],
  },
];

const ALL_PERMS = GROUPS.flatMap((g) => g.perms.map((p) => p.key));

const ROLE_NOUN = { en: ['role', 'roles'], ar: ['دور', 'دوران', 'أدوار', 'دوراً'] } as const;
const PERSON_NOUN = { en: ['person', 'people'], ar: ['شخص', 'شخصان', 'أشخاص', 'شخصاً'] } as const;

export default function Roles() {
  const { roles, togglePerm, addRole, can, role } = useStore();
  const canEdit = can('team.edit');
  const [openId, setOpenId] = useState<string>(roles[1]?.id ?? roles[0]?.id ?? '');
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);

  const active = roles.find((r) => r.id === openId) ?? roles[0];
  const covered = useMemo(() => new Set(roles.flatMap((r) => r.perms)), [roles]);

  const submit = () => {
    if (!newName.trim()) return;
    addRole(newName);
    setNewName('');
    setCreating(false);
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('Roles and permissions')}</h1>
          <p className="page-sub">
            {tp('{roles} · {people} · {used} of {total} permissions in use · changes are saved in this browser', {
              roles: count(roles.length, ROLE_NOUN),
              people: count(roles.reduce((n, r) => n + r.members, 0), PERSON_NOUN),
              used: num(covered.size),
              total: num(ALL_PERMS.length),
            })}
          </p>
        </div>
        <button
          onClick={() => setCreating((c) => !c)}
          disabled={!canEdit}
          title={canEdit ? undefined : deniedReason(role, 'team.edit', t('change roles or permissions'))}
          className="btn-ink rounded-full px-3 py-1.5 text-[12px] font-semibold disabled:cursor-not-allowed disabled:opacity-50"
        >{t('New role')}</button>
      </div>

      {creating && (
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-[14px] border border-line bg-surface p-2">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submit();
            }}
            placeholder={t('Role name')}
            aria-label={t('Role name')}
            className="min-w-0 flex-1 rounded-full border border-line bg-surface-2 px-3 py-1.5 text-[12.5px] text-ink outline-none focus:border-accent"
          />
          <button onClick={submit} className="btn-ink rounded-full px-3 py-1.5 text-[12px] font-semibold">{t('Create')}</button>
          <button onClick={() => setCreating(false)} className="rounded-full border-0 bg-surface-2 px-3 py-1.5 text-[12px] font-semibold text-ink">{t('Cancel')}</button>
        </div>
      )}

      <div className="grid items-start gap-3 lg:grid-cols-[300px_1fr]">
        <div className="min-w-0 grid gap-2">
          {roles.map((r) => (
            <button
              key={r.id}
              onClick={() => setOpenId(r.id)}
              aria-pressed={active?.id === r.id}
              className={`rounded-[14px] border p-2.5 text-left transition ${
                active?.id === r.id ? 'border-accent bg-surface-2' : 'border-line bg-surface hover:border-accent-soft'
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[13px] font-semibold text-ink">
                  {t(roleKey(r.name))}
                  {r.locked && <span className="ml-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-muted">{t('locked')}</span>}
                </span>
                <span className="shrink-0 text-[11.5px] text-muted">
                  {count(r.members, PERSON_NOUN)}
                </span>
              </div>
              <div className="mt-0.5 text-[11.5px] text-muted">{t(r.description)}</div>
              <div className="mt-1 text-[11px] font-semibold text-accent">
                {tp('{n} of {total} permissions', { n: num(r.perms.length), total: num(ALL_PERMS.length) })}
              </div>
            </button>
          ))}
        </div>

        {active && (
          <div className="min-w-0 rounded-[18px] border border-line bg-surface p-3">
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <div className="text-[15px] font-bold text-ink">{t(roleKey(active.name))}</div>
                <div className="text-[11.5px] text-muted">{t(active.description)}</div>
              </div>
              <div className="text-[11.5px] text-muted">
                {active.locked ? t('Locked: the owner always holds every permission') : t('Click a permission to grant or remove it')}
              </div>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {GROUPS.map((g) => (
                <div key={t(g.area)} className="rounded-[14px] border border-line p-2.5">
                  <div className="mb-1.5 text-[11.5px] font-semibold uppercase tracking-wide text-muted">{t(g.area)}</div>
                  <div className="grid gap-1">
                    {g.perms.map((p) => {
                      const on = active.perms.includes(p.key);
                      return (
                        <label
                          key={p.key}
                          className={`flex items-center gap-2 rounded-[8px] px-1.5 py-1 text-[12.5px] ${
                            active.locked ? 'cursor-default' : 'cursor-pointer hover:bg-surface-2'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={on}
                            disabled={active.locked}
                            onChange={() => togglePerm(active.id, p.key)}
                            className="h-3.5 w-3.5 accent-[var(--accent)]"
                          />
                          <span className={on ? 'text-ink' : 'text-muted'}>{p.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 rounded-[12px] bg-surface-2 p-2 text-[11.5px] text-muted">
              <span className="font-semibold text-ink">{num(active.perms.length)}</span> {t('granted')} ·
              <span className="font-semibold text-ink">{num(ALL_PERMS.length - active.perms.length)}</span> {t('withheld')} ·
              {active.perms.length === 0
                ? t('this role can see nothing yet')
                : tp('covers {n} areas', { n: num(new Set(active.perms.map((p) => p.split('.')[0])).size) })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
