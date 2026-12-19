import { useState } from 'react';
import { Card, Chip, EmptyState, Segmented, Skeleton, Stat } from '../components/ui';
import { num, t } from '../i18n';

const TONES = ['active', 'trialing', 'past_due', 'churned', 'paid', 'pending', 'refunded', 'failed'];

export default function UiKit() {
  const [tab, setTab] = useState<'Preview' | 'Code' | 'Tokens'>('Preview');
  const [range, setRange] = useState<'7' | '30' | '90'>('30');

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('UI kit')}</h1>
          <p className="page-sub">{t('Every control in one place, built from the same primitives the app uses.')}</p>
        </div>
      </div>

      <div className="kit-grid">
        <Card title={t('Buttons')}>
          <div className="kit-row">
            <button className="btn primary">{t('Primary')}</button>
            <button className="btn">{t('Secondary')}</button>
            <button className="btn small">{t('Small')}</button>
            <button className="btn danger">{t('Danger')}</button>
            <button className="btn" disabled>{t('Disabled')}</button>
          </div>
        </Card>

        <Card title={t('Status chips')}>
          <div className="kit-row">
            {TONES.map((tone) => (
              <Chip key={tone} tone={tone}>{t(tone).replace('_', ' ')}</Chip>
            ))}
          </div>
        </Card>

        <Card title={t('Stat cards')}>
          <div className="kit-stats">
            <div className="stat tone-sage"><Stat label={t('Monthly revenue')} value="$18,420" delta={{ value: '12.4%', up: true }} /></div>
            <div className="stat tone-peach"><Stat label={t('Churn')} value="1.8%" delta={{ value: '0.4%', up: false }} /></div>
          </div>
        </Card>

        <Card title={t('Tabs and segmented control')}>
          <div className="kit-row">
            <div className="segmented tabs" role="tablist">
              {(['Preview', 'Code', 'Tokens'] as const).map((key) => (
                <button key={key} role="tab" aria-selected={tab === key} className={tab === key ? 'on' : ''} onClick={() => setTab(key)}>
                  {t(key)}
                </button>
              ))}
            </div>
            <Segmented
              value={range}
              onChange={setRange}
              options={[
                { value: '7', label: t('7d') },
                { value: '30', label: t('30d') },
                { value: '90', label: t('90d') },
              ]}
            />
          </div>
          <p className="muted-note">{t('Selected:')} {t(tab)} · {num(Number(range))} {t('days')}</p>
        </Card>

        <Card title={t('Form fields')}>
          <div className="kit-form">
            <label className="field">
              <span>{t('Name')}</span>
              <input defaultValue="Noor Haddad" />
            </label>
            <label className="field">
              <span>{t('Plan')}</span>
              <select defaultValue="Plus">
                <option>{t('Free')}</option>
                <option>{t('Plus')}</option>
                <option>{t('Pro')}</option>
              </select>
            </label>
            <label className="field">
              <span>{t('Note')}</span>
              <textarea rows={2} defaultValue={t('Renewal agreed for January.')} />
            </label>
            <label className="field">
              <span>{t('Email')}</span>
              <input defaultValue="not-an-email" aria-invalid="true" />
              <small className="field-error">{t('Enter a valid email address.')}</small>
            </label>
          </div>
        </Card>

        <Card title={t('Table')}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t('Invoice')}</th>
                  <th>{t('Customer')}</th>
                  <th className="num">{t('Amount')}</th>
                  <th>{t('Status')}</th>
                </tr>
              </thead>
              <tbody>
                <tr><td className="mono">{t('INV-7301')}</td><td>{t('Noor Haddad')}</td><td className="num">$5.24</td><td><Chip tone="paid">{t('paid')}</Chip></td></tr>
                <tr><td className="mono">{t('INV-7302')}</td><td>{t('Amara Novak')}</td><td className="num">$9.45</td><td><Chip tone="pending">{t('pending')}</Chip></td></tr>
                <tr><td className="mono">{t('INV-7303')}</td><td>{t('Kofi Lindqvist')}</td><td className="num">$13.13</td><td><Chip tone="failed">{t('failed')}</Chip></td></tr>
              </tbody>
            </table>
          </div>
        </Card>

        <Card title={t('Empty state')}>
          <EmptyState title={t('Nothing here yet')} body={t('Empty states say what happened and what to do next, never just a blank panel.')} action={<button className="btn">{t('Create the first one')}</button>} />
        </Card>

        <Card title={t('System pages')}>
          <div className="kit-row">
            <a className="btn" href="#/error">{t('500 error')}</a>
            <a className="btn" href="#/maintenance">{t('Maintenance')}</a>
            <a className="btn" href="#/coming-soon">{t('Coming soon')}</a>
            <a className="btn" href="#/nope">404</a>
          </div>
          <p className="muted-note">{t('Reached by URL, kept out of the sidebar.')}</p>
        </Card>

        <Card title={t('Loading')}>
          <Skeleton rows={4} />
        </Card>
      </div>
    </div>
  );
}
