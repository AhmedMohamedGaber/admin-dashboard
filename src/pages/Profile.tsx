import { useState } from 'react';
import { Card, Chip, EmptyState, useToast } from '../components/ui';
import { useStore } from '../store';
import { num, t, tp } from '../i18n';

const TABS = ['Profile', 'Teams', 'Projects', 'Connections'] as const;
type Tab = (typeof TABS)[number];

const TEAMS = [
  { name: t('Growth'), members: 6, role: 'Owner' },
  { name: t('Support'), members: 4, role: t('Member') },
  { name: t('Billing'), members: 2, role: 'Viewer' },
];

const PROJECTS = [
  { name: t('Checkout revamp'), state: t('In review'), due: '18 Dec 2026' },
  { name: t('Retention cohorts'), state: t('Active'), due: '02 Jan 2027' },
  { name: t('Payout reconciliation'), state: t('Paused'), due: '—' },
];

const CONNECTIONS = [
  { name: t('Stripe'), detail: t('Payouts and invoices'), connected: true },
  { name: t('Slack'), detail: t('Alerts to #growth'), connected: true },
  { name: t('Zapier'), detail: t('Not connected'), connected: false },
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
    const fail = tp('Clipboard is blocked here. Copy this link yourself: {link}', { link: text });
    if (!navigator.clipboard?.writeText) { toast(fail); return; }
    navigator.clipboard.writeText(text).then(() => toast(done)).catch(() => toast(fail));
  };


  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('Profile')}</h1>
          <p className="page-sub">{t('Your account, teams, projects and connected apps')}</p>
        </div>
        <button className="btn" onClick={() => copyToClipboard(profileLink, t('Profile link copied.'))}>{t('Copy profile link')}</button>
      </div>

      <Card>
        <div className="profile-head">
          <div className="avatar avatar-lg">{initials}</div>
          <div className="profile-head-text">
            <strong>{name}</strong>
            <span>{email}</span>
          </div>
          <Chip tone="active">{t('Pro')}</Chip>
        </div>

        <div className="segmented tabs" role="tablist">
          {TABS.map((key) => (
            <button key={key} role="tab" aria-selected={tab === key} className={tab === key ? 'on' : ''} onClick={() => setTab(key)}>
              {t(key)}
            </button>
          ))}
        </div>

        {tab === 'Profile' && (
          <div className="kv-list">
            <div className="kv"><span>{t('Role')}</span><strong>{t('Owner')}</strong></div>
            <div className="kv"><span>{t('Workspace')}</span><strong>{t('GaberX')}</strong></div>
            <div className="kv"><span>{t('Timezone')}</span><strong>{t('Asia/Riyadh')}</strong></div>
            <div className="kv"><span>{t('Member since')}</span><strong>{t('March 2026')}</strong></div>
            <div className="kv"><span>{t('Last active')}</span><strong>{t('Just now')}</strong></div>
          </div>
        )}

        {tab === 'Teams' && (
          <div className="kv-list">
            {TEAMS.map((team) => (
              <div className="kv" key={team.name}>
                <span>
                  {team.name} · {tp('{n} members', { n: num(team.members) })}
                </span>
                <strong>{t(team.role)}</strong>
              </div>
            ))}
          </div>
        )}

        {tab === t('Projects') && (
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
                <Chip tone={c.connected ? 'active' : 'churned'}>{c.connected ? t('Connected') : t('Not connected')}</Chip>
              </div>
            ))}
          </div>
        )}

        {tab !== 'Profile' && TEAMS.length === 0 && <EmptyState title={t('Nothing here yet')} body="Invite a teammate to get started." />}
      </Card>
    </div>
  );
}
