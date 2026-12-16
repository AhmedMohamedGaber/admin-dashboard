import { useState } from 'react';
import { Card, Chip, EmptyState, useToast } from '../components/ui';
import { useStore } from '../store';

const TABS = ['Profile', 'Teams', 'Projects', 'Connections'] as const;
type Tab = (typeof TABS)[number];

const TEAMS = [
  { name: 'Growth', members: 6, role: 'Owner' },
  { name: 'Support', members: 4, role: 'Member' },
  { name: 'Billing', members: 2, role: 'Viewer' },
];

const PROJECTS = [
  { name: 'Checkout revamp', state: 'In review', due: '18 Dec 2026' },
  { name: 'Retention cohorts', state: 'Active', due: '02 Jan 2027' },
  { name: 'Payout reconciliation', state: 'Paused', due: '—' },
];

const CONNECTIONS = [
  { name: 'Stripe', detail: 'Payouts and invoices', connected: true },
  { name: 'Slack', detail: 'Alerts to #growth', connected: true },
  { name: 'Zapier', detail: 'Not connected', connected: false },
];

export default function Profile() {
  const { session } = useStore();
  const [tab, setTab] = useState<Tab>('Profile');
  const toast = useToast();

  const name = session?.name ?? 'GaberX admin';
  const email = session?.email ?? 'admin@gaberx.app';
  const initials = name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  const profileLink = `https://gaberx.app/u/${name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')}`;

  const copyToClipboard = (text: string, done: string) => {
    const fail = `Clipboard is blocked here. Copy this link yourself: ${text}`;
    if (!navigator.clipboard?.writeText) { toast(fail); return; }
    navigator.clipboard.writeText(text).then(() => toast(done)).catch(() => toast(fail));
  };


  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Profile</h1>
          <p className="page-sub">Your account, teams, projects and connected apps</p>
        </div>
        <button className="btn" onClick={() => copyToClipboard(profileLink, 'Profile link copied.')}>Copy profile link</button>
      </div>

      <Card>
        <div className="profile-head">
          <div className="avatar avatar-lg">{initials}</div>
          <div className="profile-head-text">
            <strong>{name}</strong>
            <span>{email}</span>
          </div>
          <Chip tone="active">Pro</Chip>
        </div>

        <div className="segmented tabs" role="tablist">
          {TABS.map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>

        {tab === 'Profile' && (
          <div className="kv-list">
            <div className="kv"><span>Role</span><strong>Owner</strong></div>
            <div className="kv"><span>Workspace</span><strong>GaberX</strong></div>
            <div className="kv"><span>Timezone</span><strong>Asia/Riyadh</strong></div>
            <div className="kv"><span>Member since</span><strong>March 2026</strong></div>
            <div className="kv"><span>Last active</span><strong>Just now</strong></div>
          </div>
        )}

        {tab === 'Teams' && (
          <div className="kv-list">
            {TEAMS.map((t) => (
              <div className="kv" key={t.name}>
                <span>{t.name} · {t.members} members</span>
                <strong>{t.role}</strong>
              </div>
            ))}
          </div>
        )}

        {tab === 'Projects' && (
          <div className="kv-list">
            {PROJECTS.map((p) => (
              <div className="kv" key={p.name}>
                <span>{p.name}</span>
                <strong>{p.state} · {p.due}</strong>
              </div>
            ))}
          </div>
        )}

        {tab === 'Connections' && (
          <div className="kv-list">
            {CONNECTIONS.map((c) => (
              <div className="kv" key={c.name}>
                <span>{c.name} · {c.detail}</span>
                <Chip tone={c.connected ? 'active' : 'churned'}>{c.connected ? 'Connected' : 'Not connected'}</Chip>
              </div>
            ))}
          </div>
        )}

        {tab !== 'Profile' && TEAMS.length === 0 && <EmptyState title="Nothing here yet" body="Invite a teammate to get started." />}
      </Card>
    </div>
  );
}
