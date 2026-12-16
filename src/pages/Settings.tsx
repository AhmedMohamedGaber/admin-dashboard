import { useState } from 'react';
import { Card, useToast } from '../components/ui';

type Form = {
  name: string;
  email: string;
  workspace: string;
  timezone: string;
  currency: string;
  digest: boolean;
  alerts: boolean;
  weekly: boolean;
};

type Errors = Partial<Record<keyof Form, string>>;

const initial: Form = {
  name: 'Noor Haddad',
  email: 'noor@gaberx.app',
  workspace: 'GaberX',
  timezone: 'Asia/Riyadh',
  currency: 'USD',
  digest: true,
  alerts: true,
  weekly: false,
};

const TABS = ['Account', 'Security', 'Billing', 'Notifications', 'Connections'] as const;
type Tab = (typeof TABS)[number];

export default function Settings() {
  const [tab, setTab] = useState<Tab>('Account');
  const [form, setForm] = useState<Form>(initial);
  const [saved, setSaved] = useState<Form>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const toast = useToast();

  const dirty = JSON.stringify(form) !== JSON.stringify(saved);

  const validate = (f: Form): Errors => {
    const e: Errors = {};
    if (!f.name.trim()) e.name = 'Name is required.';
    if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(f.email)) e.email = 'Enter a valid email address.';
    if (f.workspace.trim().length < 3) e.workspace = 'Workspace name needs at least 3 characters.';
    return e;
  };

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = validate(form);
    setErrors(e);
    if (Object.keys(e).length > 0) {
      toast('Check the highlighted fields.');
      return;
    }
    setSaved(form);
    toast('Settings saved.');
  };

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-sub">Workspace profile and notification preferences</p>
        </div>
        <span className={`chip ${dirty ? 'chip-pending' : 'chip-active'}`}>{dirty ? 'Unsaved changes' : 'All changes saved'}</span>
      </div>

      <div className="segmented tabs" role="tablist" style={{ marginBottom: 16 }}>
        {TABS.map((tb) => (
          <button key={tb} role="tab" aria-selected={tab === tb} className={tab === tb ? 'on' : ''} onClick={() => setTab(tb)}>
            {tb}
          </button>
        ))}
      </div>

      {tab === 'Security' && (
        <Card title="Security" subtitle="Password and active sessions">
          <div className="field">
            <label htmlFor="current">Current password</label>
            <input id="current" type="password" placeholder="••••••••" />
          </div>
          <div className="field">
            <label htmlFor="next">New password</label>
            <input id="next" type="password" placeholder="At least 8 characters" />
          </div>
          <div className="kv-list">
            <div className="kv"><span>This device · Riyadh</span><strong>Active now</strong></div>
            <div className="kv"><span>iPhone · Safari</span><strong>2 hours ago</strong></div>
          </div>
        </Card>
      )}

      {tab === 'Billing' && (
        <Card title="Billing" subtitle="Plan, payment method and invoices">
          <div className="kv-list">
            <div className="kv"><span>Plan</span><strong>Studio · 10 seats</strong></div>
            <div className="kv"><span>Renews</span><strong>12 Jan 2027</strong></div>
            <div className="kv"><span>Payment method</span><strong>Visa ending 4242</strong></div>
            <div className="kv"><span>Last invoice</span><strong>$240.00 · paid</strong></div>
          </div>
        </Card>
      )}

      {tab === 'Connections' && (
        <Card title="Connections" subtitle="Apps that receive data from this workspace">
          <div className="kv-list">
            <div className="kv"><span>Stripe · payouts and invoices</span><strong>Connected</strong></div>
            <div className="kv"><span>Slack · alerts to #growth</span><strong>Connected</strong></div>
            <div className="kv"><span>Zapier</span><strong>Not connected</strong></div>
          </div>
        </Card>
      )}

      {tab === 'Notifications' && (
        <Card title="Notification preferences" subtitle="What we send and where">
          <label className="switch">
            <input type="checkbox" checked={form.digest} onChange={(e) => set('digest', e.target.checked)} />
            Daily digest
          </label>
          <label className="switch" style={{ marginTop: 10 }}>
            <input type="checkbox" checked={form.alerts} onChange={(e) => set('alerts', e.target.checked)} />
            Failed payment alerts
          </label>
          <label className="switch" style={{ marginTop: 10 }}>
            <input type="checkbox" checked={form.weekly} onChange={(e) => set('weekly', e.target.checked)} />
            Weekly retention report
          </label>
          <div style={{ marginTop: 16 }}>
            <button type="button" className="btn primary" onClick={() => { setSaved(form); toast('Preferences saved.'); }}>
              Save preferences
            </button>
          </div>
        </Card>
      )}

      {tab === 'Account' && (
      <form onSubmit={submit} className="grid-2-even">
        <Card title="Profile" subtitle="How your name appears to the team">
          <div className="field">
            <label htmlFor="name">Full name</label>
            <input
              id="name"
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              aria-invalid={!!errors.name}
            />
            {errors.name && <span className="error">{errors.name}</span>}
          </div>

          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => set('email', e.target.value)}
              aria-invalid={!!errors.email}
            />
            {errors.email && <span className="error">{errors.email}</span>}
          </div>

          <div className="field">
            <label htmlFor="workspace">Workspace name</label>
            <input
              id="workspace"
              value={form.workspace}
              onChange={(e) => set('workspace', e.target.value)}
              aria-invalid={!!errors.workspace}
            />
            {errors.workspace && <span className="error">{errors.workspace}</span>}
          </div>
        </Card>

        <Card title="Regional" subtitle="Used for reports and invoices">
          <div className="field">
            <label htmlFor="tz">Timezone</label>
            <select id="tz" value={form.timezone} onChange={(e) => set('timezone', e.target.value)}>
              {['Asia/Riyadh', 'Africa/Cairo', 'Europe/Berlin', 'Europe/Lisbon', 'America/New_York', 'Asia/Tokyo'].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="cur">Currency</label>
            <select id="cur" value={form.currency} onChange={(e) => set('currency', e.target.value)}>
              {['USD', 'EUR', 'SAR', 'EGP', 'GBP'].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>Notifications</label>
            <label className="switch">
              <input type="checkbox" checked={form.digest} onChange={(e) => set('digest', e.target.checked)} />
              Daily digest
            </label>
            <label className="switch">
              <input type="checkbox" checked={form.alerts} onChange={(e) => set('alerts', e.target.checked)} />
              Failed payment alerts
            </label>
            <label className="switch">
              <input type="checkbox" checked={form.weekly} onChange={(e) => set('weekly', e.target.checked)} />
              Weekly retention report
            </label>
          </div>
        </Card>

        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setForm(saved);
              setErrors({});
              toast('Changes discarded.');
            }}
            disabled={!dirty}
          >
            Reset
          </button>
          <button type="submit" className="btn primary">
            Save changes
          </button>
        </div>
      </form>
      )}
    </div>
  );
    }
