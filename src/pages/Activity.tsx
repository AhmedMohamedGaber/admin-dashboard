import { Card, Chip } from '../components/ui';
import { activity } from '../data/mock';

const KIND_TONE: Record<string, string> = {
  upgrade: 'active',
  signup: 'trialing',
  refund: 'past_due',
  payout: 'churned',
  playlist: 'active',
};

export default function Activity() {
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Activity</h1>
          <p className="page-sub">Everything that moved across the workspace</p>
        </div>
      </div>

      <div className="grid-2">
        <Card title="Timeline" subtitle="Today">
          <ol className="timeline">
            {activity.map((a) => (
              <li key={a.id}>
                <span className="timeline-dot" aria-hidden />
                <div className="timeline-body">
                  <div className="timeline-top">
                    <strong>{a.who}</strong>
                    <Chip tone={KIND_TONE[a.kind] ?? 'churned'}>{a.kind}</Chip>
                  </div>
                  <p>{a.what}</p>
                  <span className="timeline-when">{a.when}</span>
                </div>
              </li>
            ))}
          </ol>
        </Card>

        <Card title="By type" subtitle="Last 24 hours">
          <div className="kv-list">
            {['signup', 'upgrade', 'playlist', 'refund', 'payout'].map((kind) => (
              <div className="kv" key={kind}>
                <span style={{ textTransform: 'capitalize' }}>{kind}</span>
                <strong>{activity.filter((a) => a.kind === kind).length}</strong>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
