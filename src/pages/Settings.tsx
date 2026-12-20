import { useMemo, useState } from 'react';
import { PLANS } from '../data/plans';
import { DEMO_PASSWORD, hashPassword, useStore } from '../store';
import { fmtDay, fmtTime, money, t, tp } from '../i18n';

const SECTIONS = [
  { id: 'account', label: t('Account'), note: t('Your profile and the regional settings reports use') },
  { id: 'security', label: t('Security'), note: t('The password this browser checks, and the devices signed in') },
  { id: 'billing', label: t('Billing'), note: t('Plan, seats and payment method, read from the same catalogue as Pricing') },
  { id: 'notifications', label: t('Notifications'), note: t('The same three switches the notification centre reads') },
  { id: 'connections', label: t('Connections'), note: t('Apps that receive data from this workspace') },
] as const;

type SectionId = (typeof SECTIONS)[number]['id'];


const DEVICES = [
  { id: 'D-1', where: t('This device · Riyadh'), what: t('Chrome on macOS'), last: t('Active now'), current: true },
  { id: 'D-2', where: t('iPhone · Safari'), what: 'iOS 18', last: t('2 hours ago'), current: false },
  { id: 'D-3', where: t('Office iMac'), what: 'Safari 18', last: t('4 days ago'), current: false },
];

const APPS = [
  {
    id: 'stripe',
    name: t('Stripe'),
    does: t('Payouts and invoices'),
    start: t('Payouts and invoices start syncing as soon as it is connected.'),
    stop: t('Invoice sync stops and the Billing tab keeps the last total it saw.'),
  },
  {
    id: 'slack',
    name: t('Slack'),
    does: t('Alerts to #growth'),
    start: t('Alerts start posting to #growth as soon as it is connected.'),
    stop: t('Alerts stop posting to #growth.'),
  },
  {
    id: 'zapier',
    name: t('Zapier'),
    does: t('Two zaps, new orders to a sheet'),
    start: t('New orders start reaching the sheet as soon as it is connected.'),
    stop: t('New orders stop reaching the sheet.'),
  },
];

const TIMEZONES: { id: string; label: string }[] = [
  { id: 'Asia/Riyadh', label: 'Riyadh' },
  { id: 'Africa/Cairo', label: 'Cairo' },
  { id: 'Europe/Berlin', label: 'Berlin' },
  { id: 'Europe/Lisbon', label: 'Lisbon' },
  { id: 'America/New_York', label: 'New York' },
  { id: 'Asia/Tokyo', label: 'Tokyo' },
];
const CURRENCIES = ['USD', 'EUR', 'SAR', 'EGP', 'GBP'];

const field =
  'w-full rounded-[10px] border border-line bg-surface px-3 py-2 text-[13px] text-ink outline-none focus:border-ink';

export default function Settings({ section }: { section: string }) {
  const active: SectionId = (SECTIONS.some((s) => s.id === section) ? section : 'account') as SectionId;
  const meta = SECTIONS.find((s) => s.id === active)!;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('Settings')}</h1>
          <p className="page-sub">{meta.note} · {t('everything on these pages is saved in this browser')}</p>
        </div>
      </div>

      <nav aria-label={t('Settings sections')} className="mb-3 flex flex-wrap gap-1.5">
        {SECTIONS.map((s) => {
          const on = s.id === active;
          return (
            <a
              key={s.id}
              href={`#/settings/${s.id}`}
              aria-current={on ? 'page' : undefined}
              className="rounded-full px-3 py-1.5 text-[12px] font-semibold no-underline"
              style={
                on
                  ? { background: 'var(--ink)', color: 'var(--surface)' }
                  : { background: 'var(--surface-2)', color: 'var(--ink-soft)' }
              }
            >
              {s.label}
            </a>
          );
        })}
      </nav>

      {active === 'account' && <AccountSection />}
      {active === 'security' && <SecuritySection />}
      {active === 'billing' && <BillingSection />}
      {active === 'notifications' && <NotificationsSection />}
      {active === 'connections' && <ConnectionsSection />}
    </div>
  );
}

function Card({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section className="min-w-0 rounded-[16px] border border-line bg-surface p-4">
      <h2 className="m-0 text-[14px] font-semibold text-ink">{title}</h2>
      {subtitle && <p className="m-0 mt-0.5 text-[11.5px] text-muted">{subtitle}</p>}
      <div className="mt-3 grid gap-2">{children}</div>
    </section>
  );
}

function AccountSection() {
  const { settings, saveSettings, setRole, roles } = useStore();
  const roleChoices = roles.map((r) => r.name);
  const [draft, setDraft] = useState(settings);
  const [errors, setErrors] = useState<Partial<Record<'name' | 'email' | 'workspace', string>>>({});
  const [saved, setSaved] = useState(false);

  const dirty =
    draft.name !== settings.name ||
    draft.email !== settings.email ||
    draft.workspace !== settings.workspace ||
    draft.timezone !== settings.timezone ||
    draft.currency !== settings.currency;

  const set = <K extends keyof typeof draft>(key: K, value: (typeof draft)[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setSaved(false);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (draft.name.trim().length < 2) next.name = t('A name of at least two characters.');
    if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(draft.email.trim())) next.email = t('A valid email address.');
    if (draft.workspace.trim().length < 2) next.workspace = t('A workspace name of at least two characters.');
    setErrors(next);
    if (Object.keys(next).length) return;
    saveSettings({
      name: draft.name.trim(),
      email: draft.email.trim(),
      workspace: draft.workspace.trim(),
      timezone: draft.timezone,
      currency: draft.currency,
    });
    setSaved(true);
  };

  return (
    <form onSubmit={submit} className="grid items-start gap-3 lg:grid-cols-2">
      <Card title={t('Profile')} subtitle={t('How your name appears to the team')}>
        <label className="grid gap-1 text-[12px] font-semibold text-ink">{t('Full name')}<input
            className={field}
            value={draft.name}
            onChange={(e) => set('name', e.target.value)}
            aria-invalid={!!errors.name}
          />
        </label>
        {errors.name && <span className="text-[11.5px] font-semibold text-[#c0392b]">{errors.name}</span>}
        <label className="grid gap-1 text-[12px] font-semibold text-ink">{t('Email')}<input
            className={field}
            type="email"
            value={draft.email}
            onChange={(e) => set('email', e.target.value)}
            aria-invalid={!!errors.email}
          />
        </label>
        {errors.email && <span className="text-[11.5px] font-semibold text-[#c0392b]">{errors.email}</span>}
        <label className="grid gap-1 text-[12px] font-semibold text-ink">{t('Workspace name')}<input
            className={field}
            value={draft.workspace}
            onChange={(e) => set('workspace', e.target.value)}
            aria-invalid={!!errors.workspace}
          />
        </label>
        {errors.workspace && <span className="text-[11.5px] font-semibold text-[#c0392b]">{errors.workspace}</span>}
        <label className="grid gap-1 text-[12px] font-semibold text-ink">{t('Signed in as')}<select
            className={field}
            value={settings.role}
            onChange={(e) => setRole(e.target.value)}
            aria-describedby="role-note"
          >
            {roleChoices.map((r) => (
              <option key={r} value={r}>{t(r)}</option>
            ))}
          </select>
        </label>
        <p id="role-note" className="m-0 text-[11.5px] text-muted">{t('This demo signs you in as one role at a time so the permission model can be tried. A role only reaches the pages and actions its permissions allow on the Permissions page.')}</p>
      </Card>

      <Card title={t('Regional')} subtitle={t('Used for reports, invoices and every date in the app')}>
        <label className="grid gap-1 text-[12px] font-semibold text-ink">{t('Timezone')}<select className={field} value={draft.timezone} onChange={(e) => set('timezone', e.target.value)}>
            {TIMEZONES.map((z) => (
              <option key={z.id} value={z.id}>{`${t(z.label)} · ${z.id}`}</option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-[12px] font-semibold text-ink">{t('Currency')}<select className={field} value={draft.currency} onChange={(e) => set('currency', e.target.value)}>
            {CURRENCIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <p className="m-0 text-[11.5px] text-muted">
          {tp('Saved with the rest of the store under {key}, so a reload keeps them.', { key: 'gaberx-settings-v1' })}
        </p>
      </Card>

      <div className="flex items-center justify-end gap-2 lg:col-span-2">
        {saved && <span className="mr-auto text-[12px] font-semibold text-[#3f9d6b]">{t('Saved in this browser.')}</span>}
        <button
          type="button"
          className="rounded-full border border-line bg-surface px-3 py-1.5 text-[12px] font-semibold text-ink disabled:opacity-50"
          disabled={!dirty}
          onClick={() => {
            setDraft(settings);
            setErrors({});
            setSaved(false);
          }}
        >{t('Reset')}</button>
        <button
          type="submit"
          className="btn-ink rounded-full px-3 py-1.5 text-[12px] font-semibold disabled:opacity-40"
          disabled={!dirty}
        >{t('Save changes')}</button>
      </div>
    </form>
  );
}

function SecuritySection() {
  const { settings, saveSettings } = useStore();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Partial<Record<'current' | 'next' | 'confirm', string>>>({});
  const [status, setStatus] = useState<string | null>(null);

  const changed = settings.passwordChangedAt;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found: typeof errors = {};
    if (hashPassword(current) !== settings.credential) found.current = t('That is not the password this browser has.');
    if (next.length < 8) found.next = t('At least eight characters.');
    if (next && next === current) found.next = t('Pick something you have not used here.');
    if (confirm !== next) found.confirm = t('The two do not match.');
    setErrors(found);
    if (Object.keys(found).length) {
      setStatus(null);
      return;
    }
    saveSettings({ credential: hashPassword(next), passwordChangedAt: new Date().toISOString() });
    setCurrent('');
    setNext('');
    setConfirm('');
    setStatus(
      tp('Changed at {time}. The sign-in screen in this browser now asks for it.', { time: fmtTime(new Date()) }),
    );
  };

  const live = DEVICES.filter((d) => !settings.revokedSessions.includes(d.id));

  return (
    <div className="grid items-start gap-3 lg:grid-cols-2">
      <Card title={t('Password')} subtitle={t('Checked and stored in this browser, with no server involved')}>
        <p className="m-0 text-[11.5px] text-muted">
          {changed
            ? tp('A password was set here on {date}. The sign-in screen compares against it instead of the demo rule.', {
                date: fmtDay(new Date(changed)),
              })
            : t('No password has been set, so the sign-in screen still accepts any email with a four-character password.')}
        </p>
        <form onSubmit={submit} className="grid gap-2">
          <label className="grid gap-1 text-[12px] font-semibold text-ink">
            {changed ? t('Current password') : tp('Current password (the demo one is {pw})', { pw: DEMO_PASSWORD })}
            <input
              className={field}
              type="password"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              autoComplete="current-password"
              aria-invalid={!!errors.current}
            />
          </label>
          {errors.current && <span className="text-[11.5px] font-semibold text-[#c0392b]">{errors.current}</span>}
          <label className="grid gap-1 text-[12px] font-semibold text-ink">{t('New password')}<input
              className={field}
              type="password"
              value={next}
              onChange={(e) => setNext(e.target.value)}
              autoComplete="new-password"
              aria-invalid={!!errors.next}
            />
          </label>
          {errors.next && <span className="text-[11.5px] font-semibold text-[#c0392b]">{errors.next}</span>}
          <label className="grid gap-1 text-[12px] font-semibold text-ink">{t('Repeat it')}<input
              className={field}
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              aria-invalid={!!errors.confirm}
            />
          </label>
          {errors.confirm && <span className="text-[11.5px] font-semibold text-[#c0392b]">{errors.confirm}</span>}
          <div className="flex flex-wrap items-center gap-2">
            <button type="submit" className="btn-ink rounded-full px-3 py-1.5 text-[12px] font-semibold">{t('Change password')}</button>
            {changed && (
              <button
                type="button"
                className="rounded-full border border-line bg-surface px-3 py-1.5 text-[12px] font-semibold text-ink"
                onClick={() => {
                  saveSettings({ credential: hashPassword(DEMO_PASSWORD), passwordChangedAt: null });
                  setCurrent('');
                  setNext('');
                  setConfirm('');
                  setErrors({});
                  setStatus(tp('Back to the demo password ({pw}).', { pw: DEMO_PASSWORD }));
                }}
              >{t('Reset to the demo password')}</button>
            )}
          </div>
          {status && (
            <p className="m-0 rounded-[10px] bg-surface-2 px-3 py-2 text-[11.5px] text-ink" role="status">
              {status}
            </p>
          )}
        </form>
      </Card>

      <Card title={t('Signed in')} subtitle={t('Revoking a device here removes it from this list and nowhere else')}>
        {live.length === 0 && (
          <p className="m-0 rounded-[10px] bg-surface-2 px-3 py-2 text-[11.5px] text-muted">{t('No devices are signed in. Sign in again to get back to the workspace.')}</p>
        )}
        {live.map((d) => (
          <div key={d.id} className="flex items-center gap-2 rounded-[10px] border border-line px-3 py-2">
            <div className="min-w-0 flex-1">
              <div className="text-[12.5px] font-semibold text-ink">{d.where}</div>
              <div className="text-[11.5px] text-muted">
                {d.what} · {d.last}
              </div>
            </div>
            {d.current ? (
              <span className="rounded-full bg-surface-2 px-2 py-1 text-[11px] font-semibold text-muted">{t('This one')}</span>
            ) : (
              <button
                type="button"
                className="rounded-full border border-line bg-surface px-2 py-1 text-[11px] font-semibold text-ink"
                onClick={() => saveSettings({ revokedSessions: [...settings.revokedSessions, d.id] })}
                aria-label={tp('Revoke {device}', { device: d.where })}
              >{t('Revoke')}</button>
            )}
          </div>
        ))}
        {settings.revokedSessions.length > 0 && (
          <button
            type="button"
            className="justify-self-start rounded-full border border-line bg-surface px-3 py-1.5 text-[11.5px] font-semibold text-muted"
            onClick={() => saveSettings({ revokedSessions: [] })}
          >
            Bring {settings.revokedSessions.length} revoked {settings.revokedSessions.length === 1 ? 'device' : 'devices'} back
          </button>
        )}
      </Card>
    </div>
  );
}

function BillingSection() {
  const { billing } = useStore();
  const plan = useMemo(() => PLANS.find((p) => p.id === billing.plan)!, [billing.plan]);
  const perSeat = billing.cycle === 'annual' ? Math.round(plan.seat * 12 * 0.8) : plan.seat;
  const total = perSeat * billing.seats;
  const renews = useMemo(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + (billing.cycle === 'annual' ? 12 : 1));
    return fmtDay(d);
  }, [billing.cycle]);

  return (
    <div className="grid items-start gap-3 lg:grid-cols-2">
      <Card title={t('Plan')} subtitle={t('Read from the shared catalogue and the billing slice, not typed in here')}>
        <div className="kv-list">
          <div className="kv">
            <span>{t('Plan')}</span>
            <strong>
              {plan.name} · {billing.seats} seats
            </strong>
          </div>
          <div className="kv">
            <span>{t('Billing')}</span>
            <strong>
              {money(perSeat)} per seat / {billing.cycle === 'annual' ? 'year' : 'month'}
            </strong>
          </div>
          <div className="kv">
            <span>{t('Next invoice')}</span>
            <strong>{money(total)}</strong>
          </div>
          <div className="kv">
            <span>{t('Renews')}</span>
            <strong>{renews}</strong>
          </div>
          <div className="kv">
            <span>{t('Autopay')}</span>
            <strong>{billing.autopay ? t('On') : t('Off')}</strong>
          </div>
        </div>
        <p className="m-0 text-[11.5px] text-muted">
          Change the plan or the seat count on{' '}
          <a className="font-semibold text-ink" href="#/billing">{t('Billing')}</a>
          , or compare the three plans on{' '}
          <a className="font-semibold text-ink" href="#/pricing">{t('Pricing and plans')}</a>
          . Both pages read the same catalogue, so the numbers here follow.
        </p>
      </Card>

      <Card title={t('Payment method')} subtitle={t('Handled by the payment provider, never by this page')}>
        <div className="kv-list">
          <div className="kv">
            <span>{t('Card')}</span>
            <strong>{t('Visa ending 4242')}</strong>
          </div>
          <div className="kv">
            <span>{t('Provider')}</span>
            <strong>{t('Stripe')}</strong>
          </div>
          <div className="kv">
            <span>{t('Statements show')}</span>
            <strong>{t('GABERX')}</strong>
          </div>
        </div>
        <p className="m-0 text-[11.5px] text-muted">{t('This template deliberately has no card number field and stores no card details: a real card form belongs in the provider\'s own checkout, which is where the token above comes from.')}</p>
      </Card>
    </div>
  );
}

function NotificationsSection() {
  const { notifPrefs, setNotifPref } = useStore();
  const rows = [
    { key: 'email' as const, label: t('Email'), note: t('Sent to the account address') },
    { key: 'push' as const, label: 'Push', note: t('Browser notifications, off by default') },
    { key: 'digest' as const, label: t('Weekly digest'), note: t('One summary every Monday morning') },
  ];
  return (
    <div className="grid items-start gap-3 lg:grid-cols-2">
      <Card title={t('How you hear about it')} subtitle={t('One set of switches, read by this page and by the notification centre')}>
        {rows.map((r) => (
          <label key={r.key} className="flex items-center gap-2 rounded-[10px] border border-line px-3 py-2">
            <div className="min-w-0 flex-1">
              <div className="text-[12.5px] font-semibold text-ink">{r.label}</div>
              <div className="text-[11.5px] text-muted">{r.note}</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={notifPrefs[r.key]}
              aria-label={r.label}
              onClick={() => setNotifPref(r.key)}
              className="relative h-6 w-11 shrink-0 rounded-full border-0 transition-colors"
              style={{ background: notifPrefs[r.key] ? 'var(--accent)' : 'var(--line)' }}
            >
              <span
                className="absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all"
                style={{ left: notifPrefs[r.key] ? 22 : 2 }}
              />
            </button>
          </label>
        ))}
        <p className="m-0 text-[11.5px] text-muted">
          Flipping one here flips it on{' '}
          <a className="font-semibold text-ink" href="#/notifications">{t('Notifications')}</a>
          , because both read <code>{t('gaberx-notif-prefs-v1')}</code>.
        </p>
      </Card>

      <Card title={t('What arrives')} subtitle={t('The four kinds the centre groups')}>
        <div className="kv-list">
          <div className="kv">
            <span>{t('Payments')}</span>
            <strong>{t('Payouts, failures, refunds')}</strong>
          </div>
          <div className="kv">
            <span>{t('Account')}</span>
            <strong>{t('Sign-ups, plan changes')}</strong>
          </div>
          <div className="kv">
            <span>{t('Reports')}</span>
            <strong>{t('Exports and weekly summaries')}</strong>
          </div>
          <div className="kv">
            <span>{t('Alerts')}</span>
            <strong>{t('Cards expiring, failed charges')}</strong>
          </div>
        </div>
      </Card>
    </div>
  );
}

function ConnectionsSection() {
  const { settings, saveSettings } = useStore();
  const connected = settings.connections;
  return (
    <div className="grid items-start gap-3 lg:grid-cols-2">
      {APPS.map((app) => {
        const on = connected.includes(app.id);
        return (
          <Card key={app.id} title={app.name} subtitle={app.does}>
            <div className="flex items-center gap-2">
              <span
                className="rounded-full px-2 py-1 text-[11px] font-semibold"
                style={{ background: on ? 'var(--accent-soft)' : 'var(--surface-2)', color: 'var(--ink)' }}
              >
                {on ? t('Connected') : t('Not connected')}
              </span>
              <button
                type="button"
                className="ml-auto rounded-full border border-line bg-surface px-3 py-1.5 text-[12px] font-semibold text-ink"
                onClick={() =>
                  saveSettings({
                    connections: on ? connected.filter((c) => c !== app.id) : [...connected, app.id],
                  })
                }
                aria-label={tp('{action} {app}', { action: on ? t('Disconnect') : t('Connect'), app: app.name })}
              >
                {on ? t('Disconnect') : t('Connect')}
              </button>
            </div>
            <p className="m-0 text-[11.5px] text-muted">{on ? app.stop : app.start}</p>
          </Card>
        );
      })}
    </div>
  );
}
