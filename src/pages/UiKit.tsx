import { useState } from 'react';
import { Card, Chip, EmptyState, Segmented, Skeleton, Stat } from '../components/ui';

const TONES = ['active', 'trialing', 'past_due', 'churned', 'paid', 'pending', 'refunded', 'failed'];

export default function UiKit() {
  const [tab, setTab] = useState<'Preview' | 'Code' | 'Tokens'>('Preview');
  const [range, setRange] = useState<'7' | '30' | '90'>('30');

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">UI kit</h1>
          <p className="page-sub">Every control in one place, built from the same primitives the app uses.</p>
        </div>
      </div>

      <div className="kit-grid">
        <Card title="Buttons">
          <div className="kit-row">
            <button className="btn primary">Primary</button>
            <button className="btn">Secondary</button>
            <button className="btn small">Small</button>
            <button className="btn danger">Danger</button>
            <button className="btn" disabled>Disabled</button>
          </div>
        </Card>

        <Card title="Status chips">
          <div className="kit-row">
            {TONES.map((t) => (
              <Chip key={t} tone={t}>{t.replace('_', ' ')}</Chip>
            ))}
          </div>
        </Card>

        <Card title="Stat cards">
          <div className="kit-stats">
            <div className="stat tone-sage"><Stat label="Monthly revenue" value="$18,420" delta={{ value: '12.4%', up: true }} /></div>
            <div className="stat tone-peach"><Stat label="Churn" value="1.8%" delta={{ value: '0.4%', up: false }} /></div>
          </div>
        </Card>

        <Card title="Tabs and segmented control">
          <div className="kit-row">
            <div className="segmented tabs" role="tablist">
              {(['Preview', 'Code', 'Tokens'] as const).map((t) => (
                <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
                  {t}
                </button>
              ))}
            </div>
            <Segmented
              value={range}
              onChange={setRange}
              options={[
                { value: '7', label: '7d' },
                { value: '30', label: '30d' },
                { value: '90', label: '90d' },
              ]}
            />
          </div>
          <p className="muted-note">Selected: {tab} · {range} days</p>
        </Card>

        <Card title="Form fields">
          <div className="kit-form">
            <label className="field">
              <span>Name</span>
              <input defaultValue="Noor Haddad" />
            </label>
            <label className="field">
              <span>Plan</span>
              <select defaultValue="Plus">
                <option>Free</option>
                <option>Plus</option>
                <option>Studio</option>
              </select>
            </label>
            <label className="field">
              <span>Note</span>
              <textarea rows={2} defaultValue="Renewal agreed for January." />
            </label>
            <label className="field">
              <span>Email</span>
              <input defaultValue="not-an-email" aria-invalid="true" />
              <small className="field-error">Enter a valid email address.</small>
            </label>
          </div>
        </Card>

        <Card title="Table">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Customer</th>
                  <th className="num">Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr><td className="mono">INV-7301</td><td>Noor Haddad</td><td className="num">$5.24</td><td><Chip tone="paid">paid</Chip></td></tr>
                <tr><td className="mono">INV-7302</td><td>Amara Novak</td><td className="num">$9.45</td><td><Chip tone="pending">pending</Chip></td></tr>
                <tr><td className="mono">INV-7303</td><td>Kofi Lindqvist</td><td className="num">$13.13</td><td><Chip tone="failed">failed</Chip></td></tr>
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="Empty state">
          <EmptyState title="Nothing here yet" body="Empty states say what happened and what to do next, never just a blank panel." action={<button className="btn">Create the first one</button>} />
        </Card>

        <Card title="System pages">
          <div className="kit-row">
            <a className="btn" href="#/error">500 error</a>
            <a className="btn" href="#/maintenance">Maintenance</a>
            <a className="btn" href="#/coming-soon">Coming soon</a>
            <a className="btn" href="#/nope">404</a>
          </div>
          <p className="muted-note">Reached by URL, kept out of the sidebar.</p>
        </Card>

        <Card title="Loading">
          <Skeleton rows={4} />
        </Card>
      </div>
    </div>
  );
}
